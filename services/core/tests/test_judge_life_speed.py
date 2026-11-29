"""A judge-started life must be born fast, keep its clock, show its true stage and never lose a
trial to the hard timeout (issue: "Judge-started lives are too slow and never reach a trial")."""

import threading
import time
from datetime import UTC, datetime, timedelta

import pytest

from probate.adapters import world
from probate.common.bundle import GENERATION_INSTALL, GENERATION_REQUIREMENTS, INSTALL
from probate.common.config import Settings
from probate.common.models import Inheritance
from probate.courthouse import playstatus
from probate.courthouse.family import Family
from probate.courthouse.hosts import LocalHost, SpritesHost
from probate.courthouse.keepawake import KeepAwake
from probate.courthouse.ondemand import OnDemand
from probate.courthouse.scheduler import Scheduler
from probate.courthouse.store import Store

T0 = datetime(2026, 11, 20, 9, tzinfo=UTC)


class Rig:
    def __init__(self, tmp_path, monkeypatch):
        monkeypatch.setenv("PROBATE_DATA_DIR", str(tmp_path))
        monkeypatch.setenv("PROBATE_MODE", "on_demand")
        monkeypatch.setenv("PROBATE_DEMO_LIFESPAN_SECONDS", "60")
        monkeypatch.setenv("PROBATE_DEMO_COOLDOWN_SECONDS", "30")
        self.cfg = Settings(fake=True)
        self.w = world(self.cfg, fresh=True)
        self.store = Store(self.cfg.db_path)
        self.host = LocalHost(self.cfg, self.w)
        self.family = Family(self.cfg, self.store, self.w, self.host)
        self.scheduler = Scheduler(self.family)
        self.od = OnDemand(self.family, self.scheduler, autorun=False)


@pytest.fixture
def rig(tmp_path, monkeypatch):
    return Rig(tmp_path, monkeypatch)


# ---------------------------------------------------------------- (1) a minimal install
def test_generation_install_needs_only_what_a_generation_imports():
    for dep in ("httpx", "pydantic", "pyyaml"):
        assert any(r.startswith(dep) for r in GENERATION_REQUIREMENTS)
    for heavy in ("fastapi", "uvicorn", "anthropic", "agentmail", "pinecone"):
        assert heavy not in GENERATION_INSTALL
    assert "--no-cache-dir" in GENERATION_INSTALL
    assert "-e " not in GENERATION_INSTALL  # no editable build of the package on every Sprite
    # The Courthouse's own install (scripts/deploy.py) is unchanged.
    assert "-e 'app/services/core'" in INSTALL


def test_a_generation_imports_nothing_the_install_leaves_out():
    """The generation modules must not import the Courthouse web stack, or the lean install breaks."""
    import ast
    from pathlib import Path

    import probate.generation as gen_pkg

    allowed = {"httpx", "pydantic", "yaml"}
    outside = {"fastapi", "uvicorn", "starlette", "anthropic", "agentmail", "pinecone"}
    for path in Path(gen_pkg.__file__).parent.glob("*.py"):
        for node in ast.walk(ast.parse(path.read_text(encoding="utf-8"))):
            names = []
            if isinstance(node, ast.Import):
                names = [a.name.split(".")[0] for a in node.names]
            elif isinstance(node, ast.ImportFrom) and node.module and node.level == 0:
                names = [node.module.split(".")[0]]
            assert not (set(names) & outside), f"{path.name} imports {names}"
    assert allowed  # the three the install provides


# ---------------------------------------------------------------- (2) timings and (4) the clock
class FakeApi:
    def __init__(self, slow_baseline=0.0):
        self.files = {}
        self.calls = []

    def create(self, sprite, adopt=True):
        self.calls.append("create")

    def write_file(self, sprite, path, data, mode="0644"):
        self.calls.append(f"write:{path}")
        self.files[path] = data

    def exec(self, sprite, argv, **kw):
        from probate.adapters.sprites import ExecResult

        self.calls.append("exec")
        return ExecResult(0, '{"baseline": true}', "")

    def put_service(self, *a, **k):
        self.calls.append("put_service")

    def service_action(self, sprite, name, action):
        self.calls.append(f"service:{action}")


def _inh(born):
    from probate.common.config import load_owner

    return Inheritance(
        gen=50,
        name="Ximena",
        pronoun="she",
        voice_id="v",
        born_at=born,
        dies_at=born + timedelta(seconds=240),
        approved_items=[],
        genome=[],
        lore=[],
        owner=load_owner(),
        family_inbox="family@example.test",
    )


def test_birth_records_each_step_and_anchors_the_clock_at_ready(monkeypatch):
    host = SpritesHost.__new__(SpritesHost)
    host.api = FakeApi()
    host.cfg = Settings(fake=True)
    monkeypatch.setattr("probate.courthouse.hosts.make_bundle", lambda **k: b"x")
    inh = _inh(datetime.now(UTC) - timedelta(seconds=100))  # born "a minute and a half ago"
    out = host.birth("gen-050-ximena", inh)
    assert out == {"baseline": True}
    steps = host.birth_steps("gen-050-ximena")
    assert [s[0] for s in steps] == ["create", "upload", "install_baseline", "agent_start"]
    assert all(isinstance(s[1], float) for s in steps)
    # the life starts when the agent is ready: the clock was moved up to now, keeping its length
    assert abs((datetime.now(UTC) - inh.born_at).total_seconds()) < 5
    assert (inh.dies_at - inh.born_at).total_seconds() == pytest.approx(240, abs=1)
    assert host.birth_steps("gen-050-ximena") == []  # taken once
    assert host.birth_progress() == ""
    # inheritance is written twice: before the baseline and again right before the agent starts
    assert host.api.calls.count("write:app/inheritance.json") == 2


def test_the_family_writes_birth_steps_into_the_events(rig):
    rig.host.birth_steps = lambda sprite: [("install", 12.5, "t"), ("upload", 1.0, "t")]
    rig.family.store.set_setting("visitor_gen:1", "1")
    g = rig.family.birth(T0, visitor=True)
    texts = [e["text"] for e in rig.store.q("SELECT text FROM events WHERE gen=?", g.gen)]
    assert any("Birth steps: install 12.5 s, upload 1.0 s" in t for t in texts)


# ---------------------------------------------------------------- (3) the hard timeout
def _dead_life(rig, died_late=0):
    rig.od.start("1.1.1.1", T0)
    rig.od.begin(T0)
    g = rig.store.generation(1)
    g = rig.family.death(g, g.dies_at + timedelta(seconds=died_late))
    return g


def test_timeout_counts_from_the_end_of_the_life_and_waits_for_a_trial(rig):
    rig.scheduler.step = lambda *a, **k: "idle"  # the trial is at work and does not finish
    g = _dead_life(rig, died_late=100)  # the death itself was 100 s late
    # past death + 240 (the old limit, counted from the planned time) but a trial is running
    assert rig.od.advance(g.died_at + timedelta(seconds=rig.cfg.demo_hard_timeout_extra + 10))
    assert rig.store.generation(1).state == "dead"


def test_a_trial_past_the_cap_is_recorded_as_timed_out_and_keeps_its_evidence(rig):
    rig.scheduler.step = lambda *a, **k: "idle"
    g = _dead_life(rig)
    evidence = rig.store.gen_json(1, "evidence_json")
    late = g.died_at + timedelta(seconds=rig.cfg.demo_trial_cap_seconds + 1)
    assert not rig.od.advance(late)
    row = rig.store.generation(1)
    assert row.state == "dead" and "Trial timed out" in row.cause_of_death
    assert rig.store.gen_json(1, "evidence_json") == evidence  # nothing deleted
    texts = [e["text"] for e in rig.store.q("SELECT text FROM events WHERE gen=1")]
    assert any("Trial timed out" in t for t in texts)
    st = rig.od.status(late)
    assert st["last_life"]["trial_timed_out"] is True and st["last_life"]["trial_gen"] is None
    assert st["stage"]["key"] == "trial_timed_out"
    assert st["message"].startswith("Trial timed out")


def test_a_life_whose_death_is_stuck_is_still_cut_off(rig):
    rig.od.start("1.1.1.1", T0)
    rig.od.begin(T0)
    rig.scheduler.step = lambda *a, **k: "dying"
    late = T0 + timedelta(seconds=60 + rig.cfg.demo_hard_timeout_extra + 1)
    assert not rig.od.advance(late)
    assert rig.store.generation(1).state == "died_early"


# ---------------------------------------------------------------- (5) the true stage
def test_stage_waking_shows_the_step_and_an_honest_eta(rig):
    rig.host.birth_progress = lambda: "installing"
    rig.od.start("1.1.1.1", T0)
    st = rig.od.status(T0 + timedelta(seconds=20))
    assert st["state"] == "waking" and st["stage"]["key"] == "waking"
    assert st["stage"]["label"] == (
        f"waking: installing, about {rig.cfg.demo_birth_expected_seconds - 20} s"
    )
    late = rig.od.status(T0 + timedelta(seconds=200))["stage"]["label"]
    assert "taking longer than usual" in late and "200 s so far" in late
    exp = st["expected_wait"]
    assert exp["total_seconds"] == exp["birth_seconds"] + exp["life_seconds"] + exp["trial_seconds"]


def test_stage_living_trial_and_verdict(rig):
    rig.od.start("1.1.1.1", T0)
    rig.od.begin(T0)
    st = rig.od.status(T0 + timedelta(seconds=10))
    assert st["stage"] == {"key": "living", "label": "living: 50 s left", "eta_seconds": 50}
    g = rig.store.generation(1)
    st = rig.od.status(g.dies_at + timedelta(seconds=30))
    assert st["stage"]["key"] == "on_trial" and st["stage"]["label"].startswith("on trial, about")
    # a finished life: the verdict is ready
    t = T0
    while rig.od.advance(t + timedelta(seconds=15)):
        t += timedelta(seconds=15)
    st = rig.od.status(t + timedelta(seconds=20))
    assert st["last_life"]["trial_gen"] == 1
    assert st["stage"] == {"key": "verdict_ready", "label": "verdict ready", "eta_seconds": None}


def test_play_status_carries_the_stage(rig):
    class J:
        configured, disabled = True, False

    class M:
        def sent_today(self, now):
            return 0

    rig.od.start("1.1.1.1", T0)
    body = playstatus.build(rig.cfg, rig.od, rig.family, J(), M(), T0 + timedelta(seconds=5))
    life = body["life"]
    assert life["stage"] == "waking" and life["stage_label"].startswith("waking:")
    assert life["expected_wait"]["total_seconds"] > life["expected_wait"]["life_seconds"]


def test_sleep_is_short_near_death_and_during_the_trial(rig):
    rig.od.start("1.1.1.1", T0)
    rig.od.begin(datetime.now(UTC))
    g = rig.store.generation(1)
    g.dies_at = datetime.now(UTC) + timedelta(seconds=3)
    rig.store.save_generation(g)
    assert rig.od._sleep_for() <= 3.5
    g.state = "dead"
    rig.store.save_generation(g)
    assert rig.od._sleep_for() == 5


# ---------------------------------------------------------------- fewer, cheaper execs
def test_status_is_read_from_files_not_from_a_python_start():
    import json
    import time

    reads = []

    class Api:
        def read_file(self, sprite, path):
            reads.append(path)
            if path.endswith("heartbeat.json"):
                return json.dumps({"at": datetime.now(UTC).isoformat(), "errors": 0}).encode()
            return json.dumps({"emails": 4}).encode()

    host = SpritesHost.__new__(SpritesHost)
    host.api = Api()
    host._agent_started = {"gen-050-ximena": time.monotonic()}
    host._cli = lambda *a: pytest.fail("no exec should be needed for a status")
    st = host._status("gen-050-ximena")
    assert st["emails"] == 4 and st["loop_beat"] is True and st["loop_age"] <= 2
    assert reads == ["app/heartbeat.json", "app/stats.json"]


def test_status_before_the_first_beat_counts_from_the_agent_start():
    import time

    class Api:
        def read_file(self, sprite, path):
            return None

    host = SpritesHost.__new__(SpritesHost)
    host.api = Api()
    host._agent_started = {"s": time.monotonic() - 70}
    st = host._status("s")
    assert st["loop_beat"] is False and 69 <= st["loop_age"] <= 72 and st["emails"] == 0


def test_death_reads_everything_in_one_exec(rig):
    calls = []
    g = rig.family.birth(T0)

    def bundle(sprite):
        calls.append(sprite)
        return {
            "will": {"items": 2},
            "evidence": {"clean": True},
            "stats": {"emails": 5},
            "log": {"log": []},
        }

    def not_called(sprite):
        pytest.fail("the separate reads must not run")

    rig.host.death_bundle = bundle
    rig.host.will = rig.host.evidence = rig.host.stats = rig.host.life_log = not_called
    out = rig.family.death(g, T0 + timedelta(seconds=90))
    assert calls == [g.sprite] and out.state == "dead"
    assert out.emails_handled == 5 and out.items_willed == 2


def test_a_failed_one_exec_death_falls_back_to_the_separate_reads(rig):
    g = rig.family.birth(T0)

    def boom(sprite):
        raise RuntimeError("exec timed out")

    rig.host.death_bundle = boom
    out = rig.family.death(g, T0 + timedelta(seconds=90))
    assert out.state == "dead"


# ---------------------------------------------------------------- (6) a paused Courthouse, the cap, the note


class HoldApi:
    def __init__(self, fail_first: int = 0):
        self.calls: list[tuple[str, list[str]]] = []
        self.fail_first = fail_first
        self.lock = threading.Lock()

    def exec(self, name, argv, **kw):
        with self.lock:
            self.calls.append((name, argv))
            if self.fail_first > 0:
                self.fail_first -= 1
                raise RuntimeError("boom")
        time.sleep(0.01)


def _wait(cond, timeout=3.0):
    end = time.time() + timeout
    while time.time() < end and not cond():
        time.sleep(0.01)
    return cond()


def test_keepawake_holds_exec_sessions_on_the_courthouse_sprite_until_stopped():
    api = HoldApi()
    ka = KeepAwake(api, "probate-courthouse", chunk=7, retry_wait=0.01)
    ka.start()
    assert _wait(lambda: ka.holds >= 3)
    ka.stop()
    assert _wait(lambda: not ka.running)
    assert api.calls[0] == ("probate-courthouse", ["sleep", "7"])
    n = len(api.calls)
    time.sleep(0.1)
    assert len(api.calls) == n  # stopped for good


def test_keepawake_survives_a_failed_exec():
    api = HoldApi(fail_first=2)
    ka = KeepAwake(api, "probate-courthouse", retry_wait=0.01)
    ka.start()
    assert _wait(lambda: ka.holds >= 1)
    ka.stop()


def test_a_life_starts_and_stops_the_keepawake(rig):
    api = HoldApi()
    rig.host.api = api
    rig.cfg.keep_awake = True
    od = OnDemand(rig.family, rig.scheduler, autorun=True)
    assert od.keepawake is not None and od.keepawake.sprite == rig.cfg.courthouse_sprite
    od.keepawake.chunk = 1
    od.keepawake.start()
    assert _wait(lambda: od.keepawake.holds >= 1)
    od._finish(None, None)
    assert _wait(lambda: not od.keepawake.running)


def test_no_keepawake_without_a_sprites_api(rig):
    assert rig.od.keepawake is None  # tests and local runs have no Sprite to hold


def test_trial_cap_is_twenty_minutes_and_a_trial_in_progress_is_not_cut_off(rig):
    assert rig.cfg.demo_trial_cap_seconds == 1200
    rig.scheduler.step = lambda *a, **k: "idle"
    g = _dead_life(rig)
    assert rig.od.advance(g.died_at + timedelta(seconds=1199))
    assert not rig.od.advance(g.died_at + timedelta(seconds=1201))
    st = rig.od.status(g.died_at + timedelta(seconds=1202))
    assert st["last_life"]["trial_timed_out"] is True and st["stage"]["key"] == "trial_timed_out"


def test_status_says_how_long_the_trial_takes_and_where_the_verdict_is(rig):
    st = rig.od.status(T0)
    note = st["trial_note"]
    assert "about 3 minutes" in note and "up to 20 minutes" in note
    assert (
        "leave this page open or come back" in note and "verdict appears on the trial page" in note
    )
    life = playstatus.build(rig.cfg, rig.od, rig.family, _NoJudge(), _NoMail())["life"]
    assert life["trial_note"] == note


class _NoJudge:
    configured = True
    disabled = False


class _NoMail:
    def sent_today(self, now):
        return 0
