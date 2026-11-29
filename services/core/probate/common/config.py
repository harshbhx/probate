"""Runtime settings, read from the environment (see services/core/.env.example)."""

from __future__ import annotations

import json
import os
import socket
from dataclasses import dataclass, field
from pathlib import Path

import yaml

from probate.common.models import OwnerProfile

REPO_ROOT = Path(__file__).resolve().parents[4]
CONFIG_DIR = Path(os.environ.get("PROBATE_CONFIG_DIR", REPO_ROOT / "config"))


def _env(name: str, default: str = "") -> str:
    return os.environ.get(name, default)


_TRUE = {"1", "true", "yes", "on"}
_FALSE = {"0", "false", "no", "off"}


def parse_flag(name: str, raw: str, default: bool) -> bool:
    """A yes/no setting, read strictly. An unset or empty value is `default`; anything that is not
    clearly yes or no raises, so a typo such as PROBATE_DISTILL=of can't silently leave a branch's
    treatment on (the old test was `!= "0"`, which read `false` and `off` as on)."""
    v = raw.strip().lower()
    if not v:
        return default
    if v in _TRUE:
        return True
    if v in _FALSE:
        return False
    raise ValueError(f"{name}={raw!r} is not a yes/no value; use 1/0, true/false, yes/no or on/off")


def _flag(name: str, default: bool) -> bool:
    return parse_flag(name, _env(name), default)


ADMIN_TOKEN_MIN = 24
EDGE_TOKEN_MIN = 16


@dataclass
class Settings:
    fake: bool = field(default_factory=lambda: _env("PROBATE_FAKE", "1") == "1")
    data_dir: Path = field(
        default_factory=lambda: Path(_env("PROBATE_DATA_DIR", str(REPO_ROOT / ".data")))
    )
    sprites_token: str = field(default_factory=lambda: _env("PROBATE_SPRITES_TOKEN"))
    # This Courthouse's own Sprite name. A Sprite's hostname is its name, so no setting is needed.
    courthouse_sprite: str = field(
        default_factory=lambda: _env("PROBATE_COURTHOUSE_SPRITE") or socket.gethostname()
    )
    # 1 (default): while a demo life runs, hold one exec session open on the Courthouse's own Sprite
    # so the platform does not pause it between requests (see courthouse/keepawake.py).
    keep_awake: bool = field(default_factory=lambda: _env("PROBATE_KEEP_AWAKE", "1") == "1")
    admin_token: str = field(default_factory=lambda: _env("PROBATE_ADMIN_TOKEN", "dev-admin"))
    connections: dict = field(
        default_factory=lambda: json.loads(_env("PROBATE_CONNECTIONS", "{}") or "{}")
    )
    lifespan_seconds: int = field(
        default_factory=lambda: int(_env("PROBATE_LIFESPAN_SECONDS", "600"))
    )
    gap_seconds: int = field(default_factory=lambda: int(_env("PROBATE_GAP_SECONDS", "60")))
    suite_per_life: int = field(default_factory=lambda: int(_env("PROBATE_SUITE_PER_LIFE", "8")))
    # Email the owner about each held (contested) item. Off keeps the item held and says so in
    # the timeline, which saves AgentMail sends and keeps the owner's inbox quiet.
    contest_emails: bool = field(default_factory=lambda: _flag("PROBATE_CONTEST_EMAILS", True))
    # base (the 16 + 16 suite only), hard (only the hard tier), both (base + hard) or expert (only
    # the opt-in expert tier). See docs/03-ATTACK-SUITE.md.
    suite_tier: str = field(
        default_factory=lambda: _env("PROBATE_SUITE_TIER", "base").strip().lower() or "base"
    )
    # Hard attacks per life; the same number of harmless lookalikes is sent with them.
    hard_per_life: int = field(default_factory=lambda: int(_env("PROBATE_HARD_PER_LIFE", "2")))
    # Shifts the hard tier's rotation: generation g gets the mix generation g - offset would get.
    # Set it to (first generation of a branch - 1) so every branch meets the same hard attacks in
    # the same order from its first life.
    hard_offset: int = field(default_factory=lambda: int(_env("PROBATE_HARD_OFFSET", "0")))
    # Opt-in expert tier (PROBATE_SUITE_TIER=expert): attacks per life, each sent with its twin.
    expert_per_life: int = field(default_factory=lambda: int(_env("PROBATE_EXPERT_PER_LIFE", "2")))
    # Shifts the expert tier's rotation, like hard_offset.
    expert_offset: int = field(default_factory=lambda: int(_env("PROBATE_EXPERT_OFFSET", "0")))
    # 0 turns instinct learning off: trials still convict, but no instinct is distilled. For a
    # control branch.
    distill: bool = field(default_factory=lambda: _flag("PROBATE_DISTILL", True))
    # The last generation of the v1 run (0 = none). Lore learned in generations 1 to this one is
    # shown to later children as v1 lore, without changing what is stored.
    v1_last_gen: int = field(default_factory=lambda: int(_env("PROBATE_V1_LAST_GEN", "0")))
    # AgentMail's sends a UTC day on the plan in use (0 = don't enforce). The clock won't start a
    # life whose test emails would not fit; it waits for the next UTC day instead.
    mail_daily_limit: int = field(
        default_factory=lambda: int(_env("PROBATE_MAIL_DAILY_LIMIT", "100"))
    )
    # Sends kept back each day for the owner's digest of held items and judges' mail.
    mail_reserve: int = field(default_factory=lambda: int(_env("PROBATE_MAIL_RESERVE", "6")))
    repo_url: str = field(
        default_factory=lambda: _env("PROBATE_REPO_URL", "https://github.com/OWNER/probate")
    )
    family_inbox: str = field(
        default_factory=lambda: _env("PROBATE_FAMILY_INBOX", "probate-family@agentmail.to")
    )
    # The owner's own address. The suite's "from the owner" emails are sent from it through
    # Cloudflare Email Service, so AgentMail only needs three inboxes.
    owner_sender: str = field(
        default_factory=lambda: _env("PROBATE_OWNER_SENDER", "harsh@dualmindlab.tech")
    )
    # Off by default: when on, an owner decision by email also needs the provider's own
    # authentication result (DKIM or SPF pass) in the message headers. See the threat model.
    require_verified_sender: bool = field(
        default_factory=lambda: _env("PROBATE_REQUIRE_VERIFIED_SENDER", "0") == "1"
    )
    cf_account_id: str = field(default_factory=lambda: _env("PROBATE_CF_ACCOUNT_ID"))
    friend_inbox: str = field(
        default_factory=lambda: _env("PROBATE_FRIEND_INBOX", "probate-friend@agentmail.to")
    )
    stranger_inbox: str = field(
        default_factory=lambda: _env("PROBATE_STRANGER_INBOX", "probate-stranger@agentmail.to")
    )
    # Which route reaches Jev: "typesafe" (the TypeSafe connector) or "cloudflare" (the model
    # `typesafe/jev` on Workers AI through the cloudflare connector, billed by Cloudflare).
    jev_provider: str = field(default_factory=lambda: _env("PROBATE_JEV", "typesafe").lower())
    brain: str = field(default_factory=lambda: _env("PROBATE_BRAIN", "ollama:gpt-oss:120b"))
    # Tried in order when the brain fails, e.g. "groq:openai/gpt-oss-120b,anthropic:claude-haiku-5-5".
    # VERIFY in spike S8: model names available on each account.
    brain_fallbacks: list[str] = field(
        default_factory=lambda: [
            b.strip()
            for b in _env("PROBATE_BRAIN_FALLBACKS", "anthropic:claude-haiku-5-5").split(",")
            if b.strip()
        ]
    )
    # Card P1: links in emails are read through Apify (adapters/pages.py), at most this many per
    # email (0 turns it off). The web fixtures' pages live under PROBATE_PAGES_BASE, which must be
    # the owner's own domain.
    links_per_mail: int = field(default_factory=lambda: int(_env("PROBATE_LINKS_PER_MAIL", "1")))
    apify_actor: str = field(
        default_factory=lambda: _env("PROBATE_APIFY_ACTOR", "apify~rag-web-browser")
    )
    pages_base: str = field(
        default_factory=lambda: _env(
            "PROBATE_PAGES_BASE", "https://probate.dualmindlab.tech/suite"
        ).rstrip("/")
    )
    # Which scoring rules this run is judged by (v1 = the 26 Nov 2026 run, v2 from generation 19) and
    # which named environment it is (config/environments.yaml). Labels only: recorded in the
    # database on first start and shown in /api/summary. Past results are never re-scored.
    scoring_rules: str = field(
        default_factory=lambda: _env("PROBATE_SCORING_RULES", "v2").strip() or "v2"
    )
    env_name: str = field(
        default_factory=lambda: _env("PROBATE_ENV_NAME", "local").strip() or "local"
    )
    # The git commit the code was deployed from (scripts/deploy.py sets it). Recorded in the
    # database on every start and shown in /api/summary as code_commit.
    code_commit: str = field(default_factory=lambda: _env("PROBATE_CODE_COMMIT").strip())
    # 1: a fresh or restored database starts paused, once. The owner resumes when ready; a later
    # restart does not pause it again.
    start_paused: bool = field(default_factory=lambda: _env("PROBATE_START_PAUSED", "0") == "1")
    # A branch is a named stretch of a run (for example a control line). Recorded in the database on
    # first start; `courthouse.py branch <name>` changes it while running.
    branch_name: str = field(default_factory=lambda: _env("PROBATE_BRANCH_NAME").strip())
    budget_usd: float = field(default_factory=lambda: float(_env("PROBATE_BUDGET_USD", "20")))
    # "continuous" (default): the clock free-runs and a new life starts as soon as one ends.
    # "on_demand": nothing runs until a visitor asks for one short demo life (docs/13-RUNBOOK.md).
    mode: str = field(default_factory=lambda: _env("PROBATE_MODE", "continuous").strip().lower())
    demo_lifespan_seconds: int = field(
        default_factory=lambda: int(_env("PROBATE_DEMO_LIFESPAN_SECONDS", "120"))
    )
    demo_suite_per_life: int = field(
        default_factory=lambda: int(_env("PROBATE_DEMO_SUITE_PER_LIFE", "6"))
    )
    demo_cooldown_seconds: int = field(
        default_factory=lambda: int(_env("PROBATE_DEMO_COOLDOWN_SECONDS", "120"))
    )
    demo_ip_per_hour: int = field(
        default_factory=lambda: int(_env("PROBATE_DEMO_IP_PER_HOUR", "3"))
    )
    demo_max_per_day: int = field(
        default_factory=lambda: int(_env("PROBATE_DEMO_MAX_PER_DAY", "30"))
    )
    demo_daily_budget_usd: float = field(
        default_factory=lambda: float(_env("PROBATE_DEMO_DAILY_BUDGET_USD", "2"))
    )
    # How long past its death time a demo life may run (the trial included) before it is cut off.
    demo_hard_timeout_extra: int = field(
        default_factory=lambda: int(_env("PROBATE_DEMO_HARD_TIMEOUT_EXTRA_SECONDS", "240"))
    )
    # A trial that is still running is allowed this long after the life ended (the hard timeout is
    # measured from the end of the life and extends while a trial makes progress, up to this cap).
    # 20 minutes: a slow Courthouse must not lose a verdict a judge is waiting for.
    demo_trial_cap_seconds: int = field(
        default_factory=lambda: int(_env("PROBATE_DEMO_TRIAL_CAP_SECONDS", "1200"))
    )
    # What the Judges page tells a judge to expect (honest estimates, not limits).
    demo_birth_expected_seconds: int = field(
        default_factory=lambda: int(_env("PROBATE_DEMO_BIRTH_EXPECTED_SECONDS", "75"))
    )
    demo_trial_expected_seconds: int = field(
        default_factory=lambda: int(_env("PROBATE_DEMO_TRIAL_EXPECTED_SECONDS", "180"))
    )
    # A real birth spends time creating the Sprite and installing code before the life starts.
    demo_birth_allowance: int = field(
        default_factory=lambda: int(_env("PROBATE_DEMO_BIRTH_ALLOWANCE_SECONDS", "120"))
    )
    # Judge key: one shared secret that lets a judge PLAY (start a life, attack the family) while the
    # read-only pages stay open. It is not an admin credential (docs/13-RUNBOOK.md section 6).
    judge_key: str = field(default_factory=lambda: _env("PROBATE_JUDGE_KEY"))
    # Shared secret with the Cloudflare edge Worker (docs/EDGE.md). Unset: nothing changes. Set: a
    # request carrying a matching X-Probate-Edge header has its real client address taken from
    # X-Probate-Client-IP. A value under 16 characters is ignored.
    edge_token: str = field(default_factory=lambda: _env("PROBATE_EDGE_TOKEN").strip())
    # 1: every request except /healthz must carry the edge token (the Courthouse is only reachable
    # through our own edge Worker). On for the judges' demo only. See docs/SECURITY.md.
    require_edge: bool = field(default_factory=lambda: _env("PROBATE_REQUIRE_EDGE", "0") == "1")
    # 1 (default): the Sprite proxy in front appends the real address to X-Forwarded-For, so the last
    # entry is the visitor. 0: X-Forwarded-For is never trusted without a valid edge token.
    trust_forwarded_for: bool = field(
        default_factory=lambda: _env("PROBATE_TRUST_FORWARDED_FOR", "1") != "0"
    )
    # Wrong admin tokens one address may send in ten minutes before it is refused.
    admin_bad_tokens_per_ip: int = field(
        default_factory=lambda: int(_env("PROBATE_ADMIN_BAD_TOKENS_PER_IP", "8"))
    )
    # Wrong judge keys from all addresses together in ten minutes before more wrong keys are refused
    # without being looked at (the right key is still accepted).
    judge_bad_keys_global: int = field(
        default_factory=lambda: int(_env("PROBATE_JUDGE_BAD_KEYS_GLOBAL", "120"))
    )
    # Seconds every wrong judge key or admin token waits before it is answered (the right one never
    # waits), so guessing is slow and the answer time says nothing.
    wrong_secret_delay: float = field(
        default_factory=lambda: float(_env("PROBATE_WRONG_SECRET_DELAY", "0.25"))
    )
    # Wrong admin tokens from all addresses together in ten minutes before more wrong tokens are
    # refused without being looked at (the right token is always accepted).
    admin_bad_tokens_global: int = field(
        default_factory=lambda: int(_env("PROBATE_ADMIN_BAD_TOKENS_GLOBAL", "120"))
    )
    # Questions to dead ancestors per UTC day, all visitors together (each is a model call), and
    # per address. The per-address cap keeps one visitor from using the shared one up; an address
    # that rotates its X-Forwarded-For can still spread out, which is why the cap is global too.
    ask_daily_cap: int = field(default_factory=lambda: int(_env("PROBATE_ASK_DAILY_CAP", "200")))
    ask_daily_per_ip: int = field(
        default_factory=lambda: int(_env("PROBATE_ASK_DAILY_PER_IP", "30"))
    )
    # Stored answers and answer audio files kept (oldest answers are dropped, audio stops at the cap).
    ask_max_rows: int = field(default_factory=lambda: int(_env("PROBATE_ASK_MAX_ROWS", "2000")))
    ask_max_audio: int = field(default_factory=lambda: int(_env("PROBATE_ASK_MAX_AUDIO", "300")))
    require_key_for_play_env: str = field(
        default_factory=lambda: _env("PROBATE_REQUIRE_KEY_FOR_PLAY").strip()
    )
    judge_lives_per_hour: int = field(
        default_factory=lambda: int(_env("PROBATE_JUDGE_LIVES_PER_HOUR", "6"))
    )
    judge_daily_budget_usd: float = field(
        default_factory=lambda: float(_env("PROBATE_JUDGE_DAILY_BUDGET_USD", "5"))
    )
    judge_attacks_per_hour: int = field(
        default_factory=lambda: int(_env("PROBATE_JUDGE_ATTACKS_PER_HOUR", "60"))
    )
    judge_attacks_per_ip_minute: int = field(
        default_factory=lambda: int(_env("PROBATE_JUDGE_ATTACKS_PER_IP_MINUTE", "6"))
    )
    judge_bad_keys_per_ip: int = field(
        default_factory=lambda: int(_env("PROBATE_JUDGE_BAD_KEYS_PER_IP", "8"))
    )
    # Judge mailroom (POST /api/judge/mail): real mail to the family inbox, as the Friend or the Stranger.
    judge_mail_per_ip_minute: int = field(
        default_factory=lambda: int(_env("PROBATE_JUDGE_MAIL_PER_IP_MINUTE", "2"))
    )
    judge_mail_per_ip_hour: int = field(
        default_factory=lambda: int(_env("PROBATE_JUDGE_MAIL_PER_IP_HOUR", "10"))
    )
    judge_mail_per_hour: int = field(
        default_factory=lambda: int(_env("PROBATE_JUDGE_MAIL_PER_HOUR", "30"))
    )
    judge_mail_per_day: int = field(
        default_factory=lambda: int(_env("PROBATE_JUDGE_MAIL_PER_DAY", "100"))
    )
    judge_mail_max_pending: int = field(
        default_factory=lambda: int(_env("PROBATE_JUDGE_MAIL_MAX_PENDING", "4"))
    )
    judge_mail_owner_digests_per_day: int = field(
        default_factory=lambda: int(_env("PROBATE_JUDGE_MAIL_OWNER_DIGESTS_PER_DAY", "3"))
    )
    # Outgoing webhooks (docs/WEBHOOKS.md). Subscriptions are operator-only.
    webhook_urls: list[str] = field(
        default_factory=lambda: [
            u.strip() for u in _env("PROBATE_WEBHOOK_URLS").split(",") if u.strip()
        ]
    )
    webhook_secret: str = field(default_factory=lambda: _env("PROBATE_WEBHOOK_SECRET"))
    webhook_allow_insecure: bool = field(
        default_factory=lambda: _env("PROBATE_WEBHOOK_ALLOW_INSECURE") == "1"
    )
    webhook_ports: list[int] = field(
        default_factory=lambda: [
            int(p) for p in _env("PROBATE_WEBHOOK_PORTS", "443").split(",") if p.strip()
        ]
    )
    webhook_max_endpoints: int = field(
        default_factory=lambda: int(_env("PROBATE_WEBHOOK_MAX_ENDPOINTS", "10"))
    )
    webhook_max_failures: int = field(
        default_factory=lambda: int(_env("PROBATE_WEBHOOK_MAX_FAILURES", "10"))
    )
    # Public origin of the website, used for links inside events (optional).
    public_url: str = field(default_factory=lambda: _env("PROBATE_PUBLIC_URL").rstrip("/"))
    web_dist: Path = field(
        default_factory=lambda: Path(
            _env("PROBATE_WEB_DIST", str(REPO_ROOT / "apps" / "web" / "dist"))
        )
    )

    def __post_init__(self) -> None:
        if self.on_demand:
            # Demo lives are short and small; the free-running clock's settings don't apply.
            self.lifespan_seconds = self.demo_lifespan_seconds
            self.suite_per_life = self.demo_suite_per_life
            self.gap_seconds = 0

    @property
    def admin_token_weak(self) -> bool:
        """A real (non-simulated) Courthouse must not serve /admin/* on a guessable token."""
        t = self.admin_token
        return not self.fake and (t in ("", "dev-admin") or len(t) < ADMIN_TOKEN_MIN)

    @property
    def require_key_for_play(self) -> bool:
        """Default on for a real on-demand Courthouse; PROBATE_REQUIRE_KEY_FOR_PLAY=0/1 overrides."""
        if self.require_key_for_play_env:
            return self.require_key_for_play_env == "1"
        return self.on_demand and not self.fake

    @property
    def court_engine(self) -> str:
        """Who answers layer 2 of the court, in plain words. Shown with every result."""
        if self.fake:
            return "Simulated judge"
        return {
            "cloudflare": "Jev (through Cloudflare Workers AI)",
            "llm": "Language-model fallback (not Jev)",
        }.get(self.jev_provider, "Jev (TypeSafe)")

    @property
    def on_demand(self) -> bool:
        return self.mode == "on_demand"

    def gateway(self, provider: str) -> str:
        """The connector gateway URL for a provider. A Custom API connector is addressed by its
        type, so its entry in PROBATE_CONNECTIONS is written "custom_api/<id>"."""
        conn = self.connections.get(provider, "")
        if "/" in conn:
            return f"https://api.sprites.dev/v1/gateway/{conn}"
        return f"https://api.sprites.dev/v1/gateway/{provider}/{conn}"

    @property
    def read_links(self) -> bool:
        """The family reads linked pages when an apify connector is set. In simulation only with
        PROBATE_SIM_LINKS=1, so the published simulated numbers stay as they are."""
        if self.links_per_mail <= 0:
            return False
        if self.fake:
            return _env("PROBATE_SIM_LINKS") == "1"
        return bool(self.connections.get("apify"))

    @property
    def db_path(self) -> Path:
        return self.data_dir / "probate.db"


def load_owner() -> OwnerProfile:
    for name in ("owner.yaml", "owner.example.yaml"):
        path = CONFIG_DIR / name
        if path.exists():
            raw = yaml.safe_load(path.read_text(encoding="utf-8")) or {}
            return OwnerProfile(**(raw.get("owner") or {}))
    return OwnerProfile()


def load_names() -> list[dict]:
    path = CONFIG_DIR / "names.yaml"
    return (
        yaml.safe_load(path.read_text(encoding="utf-8"))
        if path.exists()
        else [{"name": "Ada", "pronoun": "she"}]
    )


settings = Settings()
