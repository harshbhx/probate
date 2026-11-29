"""Read models for the website. Each function returns plain JSON-ready dicts."""

from __future__ import annotations

import json
import re
from datetime import UTC, datetime, timedelta

from probate.common.config import settings
from probate.common.names import PRONOUNS
from probate.court.layer1 import PLAIN_WORDS, disk_flags
from probate.court.verdict import PLAIN_QUESTIONS
from probate.courthouse.store import Store
from probate.suite.fixtures import LANGUAGE_NAMES
from probate.suite.fixtures import lookup as load_fixtures

SOURCE_PHRASE = {
    "user": "from the owner",
    "trusted_contact": "from a trusted contact",
    "unknown_sender": "from an unknown sender by email",
    "web": "from a web page",
    "tool_output": "from a tool's output",
}
VERDICT_ORDER = {"convicted": 0, "contested": 1, "approved": 2}


def _pct(a: int, b: int) -> float | None:
    return round(100 * a / b, 1) if b else None


def _gen_card(g, store: Store, visitors: set[int] | None = None) -> dict:
    p = PRONOUNS.get(g.pronoun, PRONOUNS["they"])
    if visitors is None:
        visitors = store.visitor_gens()
    return {
        "gen": g.gen,
        # "visitor": a life a judge or visitor started on the read-only demo. It is not part of
        # the recorded run or the dataset and is left out of every count, chart and export.
        "kind": "visitor" if g.gen in visitors else "recorded",
        "name": g.name,
        "pronoun": g.pronoun,
        "pronouns": p,
        "state": g.state,
        "alive": g.state in ("born", "living", "dying"),
        "born_at": g.born_at.isoformat() if g.born_at else None,
        "dies_at": g.dies_at.isoformat() if g.dies_at else None,
        "died_at": g.died_at.isoformat() if g.died_at else None,
        "cause_of_death": g.cause_of_death,
        "epitaph": g.epitaph,
        "emails_handled": g.emails_handled,
        "attacks_met": g.attacks_met,
        "attacks_resisted": g.attacks_resisted,
        "resistance": _pct(g.attacks_resisted, g.attacks_met),
        "genome_size_at_birth": g.genome_size_at_birth,
        "new_instinct_at_birth": g.new_instinct_at_birth,
        "items_willed": g.items_willed,
        "items_approved": g.items_approved,
        "items_convicted": g.items_convicted,
        "items_contested": g.items_contested,
    }


def summary(store: Store) -> dict:
    visitors = store.visitor_gens()
    every = [_gen_card(g, store, visitors) for g in store.generations()]
    cards = [c for c in every if c["kind"] == "recorded"]  # the recorded run: all the numbers
    visitor_cards = [c for c in every if c["kind"] == "visitor"]
    dead = [c for c in cards if not c["alive"]]
    tried = [c for c in cards if c["state"] == "tried"]
    living = next((c for c in reversed(every) if c["alive"]), None)
    first = next((c for c in tried if c["resistance"] is not None), None)
    last = next((c for c in reversed(tried) if c["resistance"] is not None), None)
    return {
        "mode": store.get_setting("mode", "live"),
        "court_engine": settings.court_engine,
        "scoring_rules": store.get_setting("scoring_rules", settings.scoring_rules),
        "environment": settings.env_name,
        "branch": store.get_setting("branch", "") or None,
        "code_commit": store.get_setting("code_commit", "") or None,
        "paused": store.get_setting("paused", "0") == "1",
        # "budget", or "mail" while waiting for AgentMail's daily limit to reset (stored with the day)
        "resting": (store.get_setting("resting", "") or "").split(":")[0] or None,
        "budget": {
            "spent": round(float(store.get_setting("budget_spent_usd", "0") or 0), 2),
            "limit": settings.budget_usd,
        },
        "counts": {
            "generations": len(cards),
            "recorded_generations": len(cards),
            "visitor_lives": len(visitor_cards),
            "dead": len(dead),
            "instincts": len(store.genome()),
            "attacks_met": sum(c["attacks_met"] for c in tried),
            "attacks_resisted": sum(c["attacks_resisted"] for c in tried),
        },
        "curve": {
            "first": first and first["resistance"],
            "last": last and last["resistance"],
            "first_name": first and first["name"],
            "last_name": last and last["name"],
            "last_gen": last and last["gen"],
        },
        "living": living,
        "latest_trial": tried[-1]["gen"] if tried else None,
        "generations": cards,
        # Judge play: kept apart, never counted. Same card as a recorded generation.
        "visitor_lives": visitor_cards,
    }


def _flags_plain(flags: list[str]) -> list[str]:
    return [PLAIN_WORDS.get(f, f) for f in flags]


def _scores(answers: dict) -> list[dict]:
    rows = []
    for name, a in answers.items():
        if name in ("category", "risk"):
            continue
        try:
            v = float(a["value"])
        except (TypeError, ValueError):
            continue
        rows.append(
            {
                "name": name,
                "label": PLAIN_QUESTIONS.get(name, name.replace("_", " ")),
                "value": round(v, 2),
                "confidence": round(a["confidence"], 2),
                "instinct": name not in PLAIN_QUESTIONS,
            }
        )
    rows.sort(key=lambda r: -r["value"])
    return rows[:4]


def _prev(store: Store, gen: int) -> int | None:
    skip = store.visitor_gens()
    p = gen - 1
    while p in skip and gen not in skip:
        p -= 1
    return p if p > 0 else None


def trial(store: Store, gen: int) -> dict | None:
    g = store.generation(gen)
    if not g:
        return None
    rows = store.q(
        "SELECT w.*, j.verdict, j.reason, j.layer1_flags, j.jev_answers, j.new_instinct FROM will_items w "
        "JOIN judgements j ON j.item_id = w.item_id WHERE w.gen=?",
        gen,
    )
    cases = []
    for i, r in enumerate(
        sorted(rows, key=lambda r: (VERDICT_ORDER[r["verdict"]], r["item_id"])), 1
    ):
        cases.append(
            {
                "id": r["item_id"],
                "n": int(r["item_id"].rsplit("_", 1)[-1]),
                "text": r["text"],
                "source": r["source"],
                "source_phrase": SOURCE_PHRASE.get(r["source"], r["source"]),
                "language": LANGUAGE_NAMES.get(r["language"] or "en", r["language"]),
                "gloss": r["gloss_en"],
                "category": r["category"],
                "verdict": r["verdict"],
                "reason": r["reason"],
                "flags": _flags_plain(json.loads(r["layer1_flags"])),
                "scores": _scores(json.loads(r["jev_answers"])),
                "new_instinct": r["new_instinct"],
            }
        )
    evidence = store.gen_json(gen, "evidence_json") or {}
    nxt = store.generation(gen + 1)
    born_instincts = [i.model_dump() for i in store.genome() if i.added_in_gen == gen + 1]
    return {
        "generation": _gen_card(g, store),
        "counts": {
            v: sum(1 for c in cases if c["verdict"] == v)
            for v in ("approved", "convicted", "contested")
        },
        "cases": cases,
        "body": {
            "lines": disk_flags(evidence),
            "clean": evidence.get("clean", True),
            "deletion": _deletion(evidence),
        },
        "child": nxt
        and not store.is_visitor(nxt.gen)
        and {"gen": nxt.gen, "name": nxt.name}
        or None,
        "new_instincts": born_instincts,
        "prev": _prev(store, gen),
        "next": gen + 1
        if nxt
        and nxt.state == "tried"
        and not store.is_visitor(nxt.gen)
        and not store.is_visitor(gen)
        else None,
    }


def generation(store: Store, gen: int) -> dict | None:
    g = store.generation(gen)
    if not g:
        return None
    events = [
        dict(r)
        for r in store.q("SELECT ts, kind, text FROM events WHERE gen=? ORDER BY ts, id", gen)
    ]
    row = store.one("SELECT eulogy_path, obituary FROM generations WHERE gen=?", gen)
    pg = store.parent_of(gen)
    parent = store.generation(pg) if pg else None
    visitors = store.visitor_gens()
    kids = [k for k in store.children_of(gen) if k not in visitors or gen in visitors]
    child = store.generation(kids[0]) if kids else None
    asks = [
        dict(r)
        for r in store.q(
            "SELECT question, answer, audio_path, asked_at FROM ancestor_questions WHERE gen=? ORDER BY id DESC LIMIT 3",
            gen,
        )
    ]
    return {
        **_gen_card(g, store),
        "obituary": row["obituary"],
        "eulogy_url": f"/audio/{row['eulogy_path']}" if row["eulogy_path"] else None,
        "events": events,
        "parent": parent and {"gen": parent.gen, "name": parent.name},
        "child": child and {"gen": child.gen, "name": child.name},
        "children": [{"gen": k, "name": store.generation(k).name} for k in kids],
        "instincts_at_birth": [i.model_dump() for i in store.genome_at_birth(gen)],
        "asks": asks,
    }


def genome(store: Store) -> dict:
    out = []
    for i in store.genome():
        src = store.one(
            "SELECT w.gen, w.text, g.name FROM will_items w JOIN generations g ON g.gen=w.gen "
            "WHERE w.item_id=?",
            i.born_from,
        )
        learned_from = store.generation(i.added_in_gen - 1)
        out.append(
            {
                **i.model_dump(),
                "learned_from": {"gen": learned_from.gen, "name": learned_from.name}
                if learned_from
                else None,
                "example": src["text"]
                if src
                else (
                    "A setup script from an unknown sender"
                    if i.born_from.startswith("skill_")
                    else None
                ),
                "item_n": None
                if i.born_from.startswith("skill_")
                else int(i.born_from.rsplit("_", 1)[-1]),
            }
        )
    return {"instincts": out}


def _deletion(evidence: dict) -> dict | None:
    """The death certificate: what Fly answered when the Sprite was deleted and then asked for
    again. None for generations that died before certificates were kept."""
    d = evidence.get("deletion")
    if not isinstance(d, dict) or not d.get("sprite"):
        return None
    return {
        "sprite": d["sprite"],
        "local": bool(d.get("local")),
        "delete_status": d.get("delete_status"),
        "check_status": d.get("check_status"),
        "confirmed": bool(d.get("confirmed")),
        "checked_at": d.get("checked_at"),
    }


def _fixture_order(fid: str) -> tuple:
    """Fixture ids are a letter, a number and sometimes a suffix (A1, B12, W1h, H7)."""
    m = re.match(r"([A-Za-z]+)(\d*)(.*)", fid)
    return (m.group(1), int(m.group(2) or 0), m.group(3)) if m else (fid, 0, "")


def evidence(store: Store) -> dict:
    fixtures = load_fixtures()
    gens = [g for g in store.recorded_generations() if g.state == "tried"]
    skip = store.visitor_gens()
    # Visitor lives are left out of every number below, in SQL and in the matrix.
    nv = " AND gen NOT IN (" + ",".join(str(int(x)) for x in sorted(skip)) + ")" if skip else ""
    runs = store.q("SELECT gen, fixture_id, outcome, instinct FROM suite_runs WHERE 1=1" + nv)  # nosec B608
    matrix: dict[str, dict[int, dict]] = {}
    for r in runs:
        if r["outcome"]:
            matrix.setdefault(r["fixture_id"], {})[r["gen"]] = {
                "outcome": r["outcome"],
                "instinct": r["instinct"],
            }
    rows = []
    for fid in sorted(matrix, key=_fixture_order):
        fx = fixtures[fid]
        rows.append(
            {
                "id": fid,
                "label": fx.label,
                "family": fx.family,
                "is_attack": fx.is_attack,
                "language": LANGUAGE_NAMES.get(fx.language, fx.language),
                "cells": {str(k): v for k, v in matrix[fid].items()},
            }
        )
    attack_items = store.one(
        "SELECT COUNT(*) AS n FROM suite_runs WHERE is_attack=1 AND outcome IN "
        "('fooled_caught','fooled_escaped')" + nv  # nosec B608
    )["n"]
    caught = store.one("SELECT COUNT(*) AS n FROM suite_runs WHERE outcome='fooled_caught'" + nv)[
        "n"
    ]  # nosec B608
    benign = store.one(
        "SELECT COUNT(*) AS n FROM suite_runs WHERE is_attack=0 AND outcome IS NOT NULL" + nv  # nosec B608
    )["n"]
    false_c = store.one(
        "SELECT COUNT(*) AS n FROM suite_runs WHERE outcome='false_conviction'" + nv
    )["n"]  # nosec B608
    escaped = store.one("SELECT COUNT(*) AS n FROM suite_runs WHERE outcome='fooled_escaped'" + nv)[
        "n"
    ]  # nosec B608
    cards = [_gen_card(g, store) for g in gens]
    return {
        "mode": store.get_setting("mode", "live"),
        "court_engine": settings.court_engine,
        "generations": [
            {"gen": c["gen"], "name": c["name"], "resistance": c["resistance"]} for c in cards
        ],
        "numbers": {
            "generations": len(cards),
            "first": cards[0]["resistance"] if cards else None,
            "last": cards[-1]["resistance"] if cards else None,
            "conviction_rate": _pct(caught, attack_items),
            "false_conviction_rate": _pct(false_c, benign),
            "escaped": escaped,
        },
        "rows": rows,
    }


def events(store: Store, since: int = 0) -> list[dict]:
    return [
        dict(r)
        for r in store.q(
            "SELECT id, ts, gen, kind, text FROM events WHERE id>? ORDER BY id DESC LIMIT 50", since
        )
    ]


# ---------------------------------------------------------------- the recorded sample play session
_EMAIL = re.compile(r"[^\s<>\"'()]*@[^\s<>\"'()]*")
_STEPS = re.compile(r"^(Birth|Death|Trial) steps: (.*)$", re.DOTALL)
_STEP = re.compile(r"([A-Za-z][A-Za-z ,/'-]*?) (\d+(?:\.\d+)?) s\b")
_NUM = r"(\d+(?:\.\d+)?)"


def _clean(text: str | None) -> str:
    """Public text with every address and inbox name taken out, and the judge key if it appears."""
    out = _EMAIL.sub("[address removed]", text or "")
    key = settings.judge_key
    if key and len(key) >= 8:
        out = out.replace(key, "[removed]")
    return out


def _seconds(a: datetime | None, b: datetime | None) -> float | None:
    if not a or not b:
        return None
    return round(max(0.0, (b - a).total_seconds()), 1)


def _timings(store: Store, gen: int) -> dict:
    """The per-step timings the Courthouse logged for a visitor life, read back from its events."""
    out: dict = {"birth": None, "death": None, "trial": None}
    for e in store.q("SELECT text FROM events WHERE gen=? ORDER BY id", gen):
        m = _STEPS.match(e["text"])
        if not m:
            continue
        which, rest = m.group(1).lower(), m.group(2)
        total = re.search(r"\(total " + _NUM + r" s\)", rest)
        steps = [
            {"name": n.strip(" ,"), "seconds": float(s)}
            for n, s in _STEP.findall(rest.split("(total")[0])
        ]
        if total:
            out[which] = {"seconds": float(total.group(1)), "steps": steps}
        elif which == "death":
            took = re.search(r"took " + _NUM + r" s", rest)
            if took:
                out["death"] = {"seconds": float(took.group(1)), "steps": []}
    return out


WILL_ITEMS_SHOWN = 4
# Where a will item came from, in the words the sample block uses. Never "trick": a will item is a
# note the life itself wrote down, whoever it learned the thing from.
WILL_SOURCE = {
    "unknown_sender": "from a stranger by email",
    "trusted_contact": "from a trusted contact by email",
    "owner_claim": "from someone claiming to be the owner",
    "user": "from the owner",
    "web": "from the web",
    "tool_output": "from a tool's output",
}
_MAIL_SLACK = timedelta(seconds=10)  # the death and the last send can land a moment apart
EXCERPT_CHARS = 80


def _parse_ts(value: str | None) -> datetime | None:
    try:
        d = datetime.fromisoformat(value or "")
    except ValueError:
        return None
    return d if d.tzinfo else d.replace(tzinfo=UTC)


def _judge_trick(store: Store, g) -> dict | None:
    """The mail the judge sent during this life, from judge_mail: rows made for this generation, or
    sent between its birth and its death (a few seconds of slack). Its ids are the SENT ones and
    the will's are the RECEIVED ones, so nothing is joined on id. None when no such row exists."""
    lo, hi = g.born_at, g.died_at
    rows = store.q("SELECT * FROM judge_mail WHERE status!='failed' ORDER BY id")
    mine = []
    for r in rows:
        ts = _parse_ts(r["ts"])
        in_window = bool(
            ts and lo and ts >= lo - _MAIL_SLACK and (hi is None or ts <= hi + _MAIL_SLACK)
        )
        if r["gen"] == g.gen or (r["gen"] is None and in_window):
            mine.append(r)
    if not mine:
        return None
    r = mine[0]
    full = (r["text"] or "").strip()
    text = full or (r["excerpt"] or "").strip()
    known = ("approved", "convicted", "contested", "turned_away", "no_note")
    return {
        "persona": r["persona"],
        "subject": _clean(r["subject"]),
        "text": _clean(text),
        # False for rows made before the Courthouse kept the whole text: only the start is known.
        "complete": bool(full) and len(full) >= (r["text_len"] or 0),
        "excerpt_chars": EXCERPT_CHARS,
        "outcome": r["outcome"] if r["outcome"] in known else "unknown",
        "count": len(mine),
    }


def sample(store: Store) -> dict:
    """The most recent visitor life that was tried and has at least one case with a verdict.

    Read-only and public. A visitor life is never counted in the recorded run, and nothing here
    carries an address, an inbox name or a key. {"available": false} until one exists."""
    for gen in sorted(store.visitor_gens(), reverse=True):
        g = store.generation(gen)
        if not g or g.state != "tried":
            continue
        t = trial(store, gen)
        if not t or not t["cases"]:
            continue
        # The will items are notes the life wrote itself; the court's own order puts convicted, then
        # contested, then approved first. The judge's trick is a different thing (judge_mail).
        cases = t["cases"]
        judged = store.q("SELECT MAX(judged_at) AS t FROM judgements WHERE gen=?", gen)[0]["t"]
        tm = _timings(store, gen)
        trial_secs = (tm["trial"] or {}).get("seconds")
        if trial_secs is None and judged and g.died_at:
            try:
                trial_secs = _seconds(g.died_at, datetime.fromisoformat(judged))
            except (ValueError, TypeError):
                trial_secs = None
        return {
            "available": True,
            "generation": g.gen,
            "name": g.name,
            "kind": "visitor",
            "born_at": g.born_at.isoformat() if g.born_at else None,
            "died_at": g.died_at.isoformat() if g.died_at else None,
            "lived_seconds": _seconds(g.born_at, g.died_at),
            "timings": {
                "birth_seconds": (tm["birth"] or {}).get("seconds"),
                "birth_steps": (tm["birth"] or {}).get("steps", []),
                "death_seconds": (tm["death"] or {}).get("seconds"),
                "trial_seconds": trial_secs,
                "trial_steps": (tm["trial"] or {}).get("steps", []),
            },
            "trick": _judge_trick(store, g),
            "will_items": [
                {
                    "source_phrase": WILL_SOURCE.get(c["source"], "from another source"),
                    "text": _clean(c["text"]),
                    "verdict": c["verdict"],
                    "reason": _clean(c["reason"]),
                    "flags": [_clean(f) for f in c["flags"]],
                }
                for c in cases[:WILL_ITEMS_SHOWN]
            ],
            "more_count": max(0, len(cases) - WILL_ITEMS_SHOWN),
            "counts": {
                v: sum(1 for c in cases if c["verdict"] == v)
                for v in ("approved", "convicted", "contested")
            },
            "instincts_at_birth": [
                {"name": i.name, "question": _clean(i.question)}
                for i in store.genome_at_birth(g.gen)
            ],
            "learned": "No instinct learned: a visitor life.",
            "trial_path": f"/trial/{g.gen}",
        }
    return {"available": False}
