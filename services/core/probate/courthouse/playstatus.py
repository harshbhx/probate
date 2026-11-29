"""The public, read-only numbers behind the Judges page: how much of today's AgentMail allowance is
used, whether a life is running, and whether play is open.

Only counts and times. No keys, no addresses, no inbox names, no message text. AgentMail's free plan
allows 100 emails per UTC day (00:00 UTC is 05:30 IST); the Courthouse counts every send.
"""

from __future__ import annotations

from datetime import UTC, datetime, timedelta
from typing import Any

# The Fly free plan allows three Sprites in all: the evaluation agent, the Courthouse and one life.
SPRITES_ALLOWED = 3


def _midnight_utc(now: datetime) -> datetime:
    return now.astimezone(UTC).replace(hour=0, minute=0, second=0, microsecond=0) + timedelta(
        days=1
    )


def build(
    cfg: Any, demo: Any, family: Any, judge: Any, mailroom: Any, now: datetime | None = None
) -> dict:
    now = (now or datetime.now(UTC)).astimezone(UTC)
    reset = _midnight_utc(now)
    quota = getattr(family, "quota", None)
    limit = quota.limit if quota is not None and quota.limit else None
    used = quota.used(now) if quota is not None else 0
    left = quota.left(now) if quota is not None else None
    cap = max(int(cfg.judge_mail_per_day), 0)
    sent = mailroom.sent_today(now)
    judge_left = max(cap - sent, 0) if cap else None
    if judge_left is not None and left is not None:
        judge_left = min(judge_left, left)

    # Play needs the judge key. A paused family blocks visitors without a key, not a judge: the
    # clock stays off either way, so a key holder's life may start while it is paused.
    live = demo.status(now, key_holder=bool(cfg.require_key_for_play))
    state = live.get("state")
    gen = live.get("gen") or {}
    running = state in ("waking", "living", "on_trial")
    budget = live.get("budget") or {}
    reason = budget.get("reason")
    if running:
        why = "life_running"
    elif state == "cooling_down":
        why = "cooling_down"
    elif state == "paused":
        why = "paused"
    elif state == "budget_exhausted":
        why = "mail_limit" if reason == "mail" else "budget"
    elif not live.get("can_start"):
        why = "unavailable"
    else:
        why = None

    if not cfg.on_demand:
        closed = "not_on_demand"
    elif demo.misconfigured or (cfg.require_key_for_play and not judge.configured):
        closed = "no_key_configured"
    elif judge.disabled:
        closed = "key_disabled"
    elif state == "paused":
        closed = "paused"
    else:
        closed = None

    return {
        "mail": {
            "provider": "AgentMail",
            "limit": limit,
            "used": used,
            "left": left,
            "kept_back": quota.reserve if quota is not None else 0,
            "judge_cap": cap or None,
            "judge_sent_today": sent,
            "judge_left": judge_left,
            "resets_at": reset.isoformat(),
            "resets_in_seconds": max(0, int((reset - now).total_seconds())),
        },
        "life": {
            "running": running,
            "state": state,
            "gen": gen.get("gen"),
            "seconds_left": live.get("seconds_left"),
            "can_start": bool(live.get("can_start")) and closed is None,
            "blocked_by": why,
            "retry_after": live.get("retry_after"),
            "fail_reason": live.get("fail_reason"),
            "last_failure": live.get("message") if live.get("fail_reason") else None,
            "stage": (live.get("stage") or {}).get("key"),
            "stage_label": (live.get("stage") or {}).get("label"),
            "stage_eta_seconds": (live.get("stage") or {}).get("eta_seconds"),
            "expected_wait": live.get("expected_wait"),
            "trial_note": live.get("trial_note"),
            "lifespan_seconds": live.get("lifespan_seconds"),
            "one_at_a_time": True,
            "sprites_allowed": SPRITES_ALLOWED,
        },
        "play": {
            "open": closed is None,
            "closed_because": closed,
            "requires_key": bool(cfg.require_key_for_play),
        },
        "judge_model": "Claude Haiku",
    }
