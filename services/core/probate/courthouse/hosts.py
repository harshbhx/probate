"""Where a generation lives. `SpritesHost` uses real Fly.io Sprites; `LocalHost` runs the
agent in-process with a folder as its "computer" (deleted at death, just like a Sprite)."""

from __future__ import annotations

import json
import logging
import shlex
import shutil
import threading
import time
from datetime import UTC, datetime, timedelta

from probate.adapters.sprites import ExecResult, ForeignSprite, SpriteExists, SpritesAPI
from probate.common.bundle import GENERATION_INSTALL, make_bundle
from probate.common.config import Settings
from probate.common.models import Inheritance
from probate.generation.agent import GenerationAgent

APP = "/home/sprite/app"
log = logging.getLogger("probate.hosts")
# The agent polls every 20 s; a loop silent this long has stopped and is restarted.
STALE_LOOP_SECONDS = 150
# An agent whose loop has never gone round once is given this long, not 150 s: staging lives are
# 120 s, and a first life whose agent never started would be over before the watchdog looked.
FIRST_BEAT_SECONDS = 60
RESTART_EVERY_SECONDS = 300


class LocalHost:
    def __init__(self, cfg: Settings, w) -> None:
        self.root = cfg.data_dir / "sprites"
        self.w = w
        self.agents: dict[str, GenerationAgent] = {}

    def birth(self, sprite: str, inh: Inheritance) -> dict:
        workdir = self.root / sprite
        if workdir.exists():
            shutil.rmtree(workdir)
        workdir.mkdir(parents=True)
        (workdir / "inheritance.json").write_text(inh.model_dump_json(indent=2), encoding="utf-8")
        agent = GenerationAgent(inh, workdir, self.w)
        self.agents[sprite] = agent
        baseline = agent.body.baseline()
        (workdir / "baseline.json").write_text(json.dumps(baseline), encoding="utf-8")
        return baseline

    def alive(self, sprite: str) -> bool:
        return (self.root / sprite).exists()

    def _agent(self, sprite: str) -> GenerationAgent:
        """The agent for a sprite folder; rebuilt from disk after a restart of the API."""
        agent = self.agents.get(sprite)
        if agent is None:
            workdir = self.root / sprite
            inh = Inheritance.model_validate_json(
                (workdir / "inheritance.json").read_text(encoding="utf-8")
            )
            agent = self.agents[sprite] = GenerationAgent(inh, workdir, self.w)
        return agent

    def tick(self, sprite: str) -> None:
        self._agent(sprite).tick()

    def will(self, sprite: str) -> dict:
        return self._agent(sprite).write_will()

    def evidence(self, sprite: str) -> dict:
        agent = self._agent(sprite)
        base = json.loads((agent.workdir / "baseline.json").read_text(encoding="utf-8"))
        return agent.body.evidence(base)

    def stats(self, sprite: str) -> dict:
        return self._agent(sprite).stats

    def life_log(self, sprite: str) -> list[dict]:
        return self._agent(sprite).life_log()

    def destroy(self, sprite: str) -> dict:
        shutil.rmtree(self.root / sprite, ignore_errors=True)
        self.agents.pop(sprite, None)
        # No Sprite was involved: the "computer" was a folder, and this says so.
        return {
            "sprite": sprite,
            "local": True,
            "confirmed": not (self.root / sprite).exists(),
            "checked_at": None,  # a simulated life runs on its own clock; no real time to give
        }

    def force_destroy(self, sprite: str) -> dict:
        return self.destroy(sprite)

    def list_sprites(self) -> list[str]:
        return sorted(p.name for p in self.root.glob("gen-*") if p.is_dir())


class SpritesHost:
    """Controls generations through the Sprites REST API only (exec, fs, services)."""

    owns = None

    def __init__(self, cfg: Settings, w, owns=None) -> None:
        # owns(name): does a row of this Courthouse's database own that Sprite name?
        self.owns = owns
        self.api = SpritesAPI(cfg.sprites_token)
        self.cfg = cfg
        self.w = w
        self._restarted: dict[str, float] = {}  # sprite -> monotonic time of the last restart
        # Where each birth spent its time: sprite -> [(step, seconds, UTC time it ended)]. The
        # family copies it into the Courthouse events, so a slow birth shows where it went.
        self._init_steps()

    def _init_steps(self) -> None:
        self._steps: dict[str, list[tuple[str, float, str]]] = {}
        # What the Sprite being born is doing right now: read by the public status ("installing").
        self._progress: dict[str, str] = {}
        self._steps_lock = threading.Lock()
        self._agent_started: dict[str, float] = {}  # sprite -> monotonic time the agent started

    def _step_done(self, sprite: str, step: str, started: float, next_step: str = "") -> float:
        """Record how long `step` took (monotonic seconds since `started`) and what comes next."""
        took = time.monotonic() - started
        with self._steps_lock:
            self._steps.setdefault(sprite, []).append(
                (step, round(took, 1), datetime.now(UTC).isoformat())
            )
            self._progress[sprite] = next_step
        return time.monotonic()

    def birth_steps(self, sprite: str, clear: bool = True) -> list[tuple[str, float, str]]:
        if not hasattr(self, "_steps_lock"):
            return []
        with self._steps_lock:
            out = list(self._steps.get(sprite, []))
            if clear:
                self._steps.pop(sprite, None)
                self._progress.pop(sprite, None)
        return out

    def birth_progress(self) -> str:
        """The step a Sprite is being born through right now ("" when none is)."""
        if not hasattr(self, "_steps_lock"):
            return ""
        with self._steps_lock:
            for step in self._progress.values():
                if step:
                    return step
        return ""

    def _run(
        self, sprite: str, argv: list[str], cwd: str = "/home/sprite", env: dict | None = None
    ) -> ExecResult:
        res = self.api.exec(sprite, argv, cwd=cwd, env=env)
        if res.exit_code != 0:
            raise RuntimeError(f"{sprite}: {argv[0]} failed ({res.exit_code}): {res.stderr[-400:]}")
        return res

    def _cli(self, sprite: str, command: str) -> dict:
        # A login shell, like the install step: a bare `python3` is a different interpreter from
        # the one the packages were installed into, and fails with "No module named httpx".
        res = self.api.exec(
            sprite,
            ["bash", "-lc", f"exec python3 -m probate.generation.cli {shlex.quote(command)}"],
            cwd=f"{APP}/services/core",
            env=self._env(),
        )
        line = (res.stdout.strip().splitlines() or ["{}"])[-1]
        try:
            return json.loads(line)
        except json.JSONDecodeError as exc:
            raise RuntimeError(
                f"{sprite}: the generation CLI ({command}) did not answer with JSON: "
                f"{res.stdout.strip()[-400:]}"
            ) from exc

    def _env(self) -> dict:
        return {
            "PROBATE_FAKE": "0",
            "PROBATE_CONNECTIONS": json.dumps(self.cfg.connections),
            "PROBATE_BRAIN": self.cfg.brain,
            "PROBATE_BRAIN_FALLBACKS": ",".join(self.cfg.brain_fallbacks),
            "PROBATE_CF_ACCOUNT_ID": self.cfg.cf_account_id,
            # Which judge answers the gate. Without this a generation defaults to TypeSafe Jev, which
            # may not be connected, and its gate fails open: instincts are learned but never used.
            "PROBATE_JEV": self.cfg.jev_provider,
            "PROBATE_OWNER_SENDER": self.cfg.owner_sender,
            "TYPESAFE_BASE_URL": self.cfg.gateway("typesafe"),
            "TYPESAFE_API_KEY": "sprites",
            "PROBATE_CONFIG_DIR": f"{APP}/config",
            # Card P1: how many linked pages each email may have read by Apify, and with which actor.
            "PROBATE_LINKS_PER_MAIL": str(self.cfg.links_per_mail),
            "PROBATE_APIFY_ACTOR": self.cfg.apify_actor,
        }

    def birth(self, sprite: str, inh: Inheritance) -> dict:
        if not hasattr(self, "_steps_lock"):  # a host built without __init__ (some tests)
            self._init_steps()
        t0 = time.monotonic()
        with self._steps_lock:
            self._progress[sprite] = "creating"
        try:
            self.api.create(sprite, adopt=False)
        except SpriteExists:
            # Sprite names carry no environment. A name this database does not own belongs to
            # another environment's live Sprite: fail, never adopt, install over or delete it.
            if not (self.owns and self.owns(sprite)):
                raise ForeignSprite(
                    f"The Sprite name {sprite} is already taken by a Sprite this Courthouse did "
                    "not create (another environment in the same Sprites organization?). The "
                    "birth was refused and that Sprite was left alone. Production and the judges "
                    "demo must never run at the same time (docs/13-RUNBOOK.md)."
                ) from None
        self._step_done(sprite, "create", t0, "uploading")
        try:
            return self._birth_body(sprite, inh)
        except Exception:
            # A half-born Sprite would bill forever and nothing else knows it exists.
            try:
                self.force_destroy(sprite)
            except Exception:
                log.warning("could not clean up the half-born Sprite %s", sprite, exc_info=True)
            raise

    def _birth_body(self, sprite: str, inh: Inheritance) -> dict:
        t = time.monotonic()
        # The child gets the Courthouse's own code, not whatever is on GitHub right now.
        self.api.write_file(sprite, "bundle.tgz", make_bundle(redact_owner=True))
        t = self._step_done(sprite, "upload", t, "installing")
        # The generation only needs to know who the owner is; payment destinations stay with the court.
        owner = inh.owner.model_copy(update={"payment_destinations": []})

        def write_inheritance() -> None:
            # The life starts when the Sprite is ready, not when birth began: installing can take
            # minutes, and a life clock that ran during it would leave the generation almost no
            # time.
            late = (datetime.now(UTC) - inh.born_at).total_seconds()
            if late > 5:
                shift = timedelta(seconds=late)
                inh.born_at += shift
                inh.dies_at += shift
            safe = inh.model_copy(update={"owner": owner})
            self.api.write_file(
                sprite, "app/inheritance.json", safe.model_dump_json(indent=2).encode()
            )

        write_inheritance()
        # Install and baseline in ONE exec: every exec on a fresh Sprite pays a login shell and a
        # Python start-up (about 20 s in the 29 Nov test), so two separate ones cost twice.
        # Only what a generation imports is installed (httpx, pydantic, pyyaml): GENERATION_INSTALL.
        res = self._run(
            sprite,
            [
                "bash",
                "-lc",
                GENERATION_INSTALL
                + "; cd app/services/core && exec python3 -m probate.generation.cli baseline",
            ],
            env=self._env(),
        )
        try:
            baseline = json.loads((res.stdout.strip().splitlines() or ["{}"])[-1])
        except json.JSONDecodeError as exc:
            raise RuntimeError(
                f"{sprite}: the baseline did not answer with JSON: {res.stdout.strip()[-400:]}"
            ) from exc
        t = self._step_done(sprite, "install_baseline", t, "starting")
        # That took seconds too: anchor the clock once more, right before the agent starts, so the
        # life has its full length from the moment the agent is ready.
        write_inheritance()
        self._register_agent(sprite)
        self.api.service_action(sprite, "agent", "start")
        self._agent_started[sprite] = time.monotonic()
        self._step_done(sprite, "agent_start", t, "")
        return baseline

    def _register_agent(self, sprite: str) -> None:
        """(Re)define the agent service. Idempotent: a restart of a service that was never created
        would otherwise be a 404 that the API client ignores, and the agent would never run."""
        env_args = " ".join(f"{k}={shlex.quote(v)}" for k, v in self._env().items())
        self.api.put_service(
            sprite,
            "agent",
            "bash",
            [
                "-lc",
                f"cd {APP}/services/core && exec env {env_args} python3 -m probate.generation.agent",
            ],
        )

    def restart_agent(self, sprite: str) -> None:
        """Restart the agent; if its service was never created or never started, create and start
        it. Covers a birth that was cut short as well as a loop that stopped."""
        self._register_agent(sprite)
        if hasattr(self, "_agent_started"):
            self._agent_started[sprite] = time.monotonic()
        self.api.service_action(sprite, "agent", "restart")
        try:
            self.api.service_action(sprite, "agent", "start")  # for a restart that did not start it
        except Exception:  # noqa: BLE001 - already running is fine
            log.info("%s: agent start after restart was refused (already running?)", sprite)

    def alive(self, sprite: str) -> bool:
        return self.api.get(sprite) is not None

    def _status(self, sprite: str) -> dict:
        """The agent's status from two small files over the file API. The old `cli status` exec
        started a whole Python process (about 20 s on a small Sprite) every tick, which made each
        tick slow and took CPU from the agent itself. Falls back to the exec if the files cannot
        be read."""
        read = getattr(self.api, "read_file", None)
        started = getattr(self, "_agent_started", {}).get(sprite)
        if read is None or started is None:
            return self._cli(sprite, "status")
        try:
            beat_raw = read(sprite, "app/heartbeat.json")
            stats_raw = read(sprite, "app/stats.json")
            emails = json.loads(stats_raw).get("emails", 0) if stats_raw else 0
            if beat_raw:
                beat = json.loads(beat_raw)
                age = (datetime.now(UTC) - datetime.fromisoformat(beat["at"])).total_seconds()
                return {
                    "state": "living",
                    "emails": emails,
                    "loop_age": round(age),
                    "loop_errors": beat.get("errors", 0),
                    "loop_beat": True,
                }
            # the loop has not gone round once: count from when the agent was started
            return {
                "state": "living",
                "emails": emails,
                "loop_age": round(time.monotonic() - started),
                "loop_errors": 0,
                "loop_beat": False,
            }
        except Exception:  # noqa: BLE001 - any trouble reading: ask the agent itself
            log.info("%s: could not read the status files; asking the agent instead", sprite)
            return self._cli(sprite, "status")

    def death_bundle(self, sprite: str) -> dict:
        """The will, the body evidence, the stats and the life log in one exec."""
        out = self._cli(sprite, "death")
        if not isinstance(out, dict) or "will" not in out:
            raise RuntimeError(f"{sprite}: the death command answered without a will")
        return out

    def tick(self, sprite: str) -> dict:
        """Health check that also keeps the Sprite awake. An agent loop that has not gone round
        for STALE_LOOP_SECONDS, or that never went round once in FIRST_BEAT_SECONDS, is restarted
        (at most every RESTART_EVERY_SECONDS)."""
        st = self._status(sprite)
        age = st.get("loop_age") if isinstance(st, dict) else None
        now = time.monotonic()
        never_started = isinstance(st, dict) and st.get("loop_beat") is False
        limit = FIRST_BEAT_SECONDS if never_started else STALE_LOOP_SECONDS
        if (
            isinstance(age, (int, float))
            and age > limit
            and now - self._restarted.get(sprite, -1e9) > RESTART_EVERY_SECONDS
        ):
            self._restarted[sprite] = now
            log.warning(
                "%s: agent loop silent for %s s (never started: %s); restarting",
                sprite,
                age,
                never_started,
            )
            self.restart_agent(sprite)
            st["restarted"] = True
        return st

    def will(self, sprite: str) -> dict:
        return self._cli(sprite, "will")

    def evidence(self, sprite: str) -> dict:
        return self._cli(sprite, "evidence")

    def stats(self, sprite: str) -> dict:
        return self._cli(sprite, "stats")

    def life_log(self, sprite: str) -> list[dict]:
        return self._cli(sprite, "log").get("log", [])

    def destroy(self, sprite: str) -> dict:
        # The agent service may never have been created (a failed birth): that must not stop the
        # delete, or the Sprite is leaked.
        return self.force_destroy(sprite)

    def list_sprites(self) -> list[str]:
        return sorted(s["name"] for s in self.api.list("gen-") if s.get("name"))

    def force_destroy(self, sprite: str) -> dict:
        """Delete a Sprite even if its service is already gone (cleanup after a crash).

        Returns the death certificate: what Fly answered to the delete, and what it answered when
        we asked for the same Sprite again."""
        try:
            self.api.service_action(sprite, "agent", "stop")
        except Exception:  # noqa: BLE001 - the service may not exist; the delete is what matters
            log.info("no agent service to stop on %s; deleting it anyway", sprite)
        deleted = self.api.delete(sprite)
        return self._certificate(sprite, deleted)

    def _certificate(self, sprite: str, deleted: object) -> dict:
        """Ask for the Sprite once more and record the answer. Never raises: the delete already
        happened, and a failed check must not make the death fail."""
        # A GET straight after the delete returns 404: confirmed in the real run on 26 Nov 2026
        # (8 of 8 deaths, generations 11 to 18). If Fly ever answers anything else, the
        # certificate says so and is shown as unconfirmed; nothing depends on it.
        try:
            check = int(self.api.status(sprite))
        except Exception as exc:  # noqa: BLE001
            log.info("could not confirm that %s is gone: %s", sprite, exc)
            check = None
        return {
            "sprite": sprite,
            "delete_status": deleted if isinstance(deleted, int) else None,
            "check_status": check,
            "confirmed": check == 404,
            "checked_at": datetime.now(UTC).isoformat(),
        }
