"""Visitor lives: a life a judge or visitor starts on the read-only demo is kept apart from the
recorded run (issue: "Visitor lives must be separate from the 49 recorded generations").

No schema change: the mark is the settings key `visitor_gen:<n>`."""

import importlib
import importlib.util
import json
import sys
from datetime import UTC, datetime, timedelta
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

from probate.adapters import world
from probate.common.config import Settings
from probate.courthouse import views
from probate.courthouse.family import Family
from probate.courthouse.hosts import LocalHost
from probate.courthouse.ondemand import OnDemand
from probate.courthouse.scheduler import Scheduler
from probate.courthouse.store import Store

REPO = Path(__file__).resolve().parents[3]
T0 = datetime(2026, 11, 20, 9, tzinfo=UTC)


def _script(name: str):
    spec = importlib.util.spec_from_file_location(name, REPO / "scripts" / f"{name}.py")
    mod = importlib.util.module_from_spec(spec)
    sys.modules[name] = mod
    spec.loader.exec_module(mod)
    return mod


class KeyHolder:
    """What app.py passes to OnDemand.start after a valid judge key."""

    def lives_wait(self, now):
        return 0

    def record_life(self, now, cost):
        pass

    def daily_block(self, now, est):
        return None


class Rig:
    """An on-demand Courthouse (fake world) with `recorded` finished generations already in it."""

    def __init__(self, tmp_path, monkeypatch, recorded=3):
        monkeypatch.setenv("PROBATE_DATA_DIR", str(tmp_path))
        monkeypatch.setenv("PROBATE_MODE", "on_demand")
        monkeypatch.setenv("PROBATE_DEMO_LIFESPAN_SECONDS", "60")
        monkeypatch.setenv("PROBATE_DEMO_COOLDOWN_SECONDS", "0")
        self.cfg = Settings(fake=True)
        self.w = world(self.cfg, fresh=True)
        self.store = Store(self.cfg.db_path)
        self.host = LocalHost(self.cfg, self.w)
        self.family = Family(self.cfg, self.store, self.w, self.host)
        self.scheduler = Scheduler(self.family)
        self.od = OnDemand(self.family, self.scheduler, autorun=False)
        for i in range(recorded):  # the recorded run: born by the family clock, not on demand
            self.family.live_fast(T0 - timedelta(days=recorded - i))

    def visitor_life(self, start=T0):
        assert self.od.begin(start)
        t = start
        for _ in range(200):
            t += timedelta(seconds=15)
            if not self.od.advance(t):
                return t
        raise AssertionError("the life never finished")


@pytest.fixture
def rig(tmp_path, monkeypatch):
    return Rig(tmp_path, monkeypatch)


# ------------------------------------------------------------------ (A) the mark
def test_a_visitor_life_is_marked_in_settings_without_a_schema_change(rig):
    before = {r["name"] for r in rig.store.q("SELECT name FROM sqlite_master")}
    rig.visitor_life()
    assert rig.store.get_setting("visitor_gen:4") == "1"
    assert rig.store.is_visitor(4) and not rig.store.is_visitor(3)
    assert rig.store.visitor_gens() == {4}
    assert before == {r["name"] for r in rig.store.q("SELECT name FROM sqlite_master")}


def test_the_mark_and_the_row_are_written_together(rig):
    g = rig.family.birth(T0, visitor=True)
    assert rig.store.generation(g.gen) is not None and rig.store.is_visitor(g.gen)
    assert views._gen_card(g, rig.store)["kind"] == "visitor"
    assert views._gen_card(rig.store.generation(1), rig.store)["kind"] == "recorded"


def test_a_failed_birth_still_leaves_its_row_marked(rig, monkeypatch):
    def boom(*a, **k):
        raise RuntimeError("no sprite")

    monkeypatch.setattr(rig.host, "birth", boom)
    assert rig.od.begin(T0) is False
    assert rig.store.is_visitor(4)  # the stillborn row is a visitor row, never a recorded one


# ------------------------------------------------------------------ (B) counts
def test_summary_counts_only_the_recorded_generations(rig):
    plain = views.summary(rig.store)
    rig.visitor_life()
    rig.visitor_life(T0 + timedelta(hours=1))
    s = views.summary(rig.store)
    assert s["counts"]["generations"] == 3 == plain["counts"]["generations"]
    assert s["counts"]["recorded_generations"] == 3 and s["counts"]["visitor_lives"] == 2
    assert [c["gen"] for c in s["generations"]] == [1, 2, 3]
    assert {c["kind"] for c in s["generations"]} == {"recorded"}
    assert [c["gen"] for c in s["visitor_lives"]] == [4, 5]
    assert {c["kind"] for c in s["visitor_lives"]} == {"visitor"}
    for key in ("attacks_met", "attacks_resisted", "dead", "instincts"):
        assert s["counts"][key] == plain["counts"][key]
    assert s["curve"] == plain["curve"]
    assert s["latest_trial"] == plain["latest_trial"] == 3


def test_a_visitor_life_while_alive_is_shown_as_living_but_not_counted(rig):
    rig.od.begin(T0)
    s = views.summary(rig.store)
    assert s["living"]["kind"] == "visitor" and s["living"]["gen"] == 4
    assert s["counts"]["generations"] == 3 and s["counts"]["dead"] == 3


def test_evidence_numbers_leave_visitor_lives_out(rig):
    plain = views.evidence(rig.store)
    rig.visitor_life()
    ev = views.evidence(rig.store)
    assert ev["numbers"] == plain["numbers"]
    assert [g["gen"] for g in ev["generations"]] == [1, 2, 3]
    assert all("4" not in row["cells"] for row in ev["rows"])
    assert ev["rows"] == plain["rows"]


def test_a_recorded_trial_does_not_link_to_a_visitor_child(rig):
    rig.visitor_life()
    t3 = views.trial(rig.store, 3)
    assert t3["child"] is None and t3["next"] is None
    g3 = views.generation(rig.store, 3)
    assert g3["child"] is None and g3["children"] == []
    g4 = views.generation(rig.store, 4)
    assert g4["kind"] == "visitor" and g4["parent"]["gen"] == 3


# ------------------------------------------------------------------ (C) inheritance
def test_a_visitor_life_inherits_the_last_recorded_line_and_learns_nothing(rig):
    genome = [i.model_dump() for i in rig.store.genome()]
    line = rig.store.line_of(4)  # what a child born next in the recorded line would inherit from
    assert line == [3, 2, 1]
    items = [i.id for i in rig.family.inheritance_items(line)]
    rig.visitor_life()
    assert rig.store.parent_of(4) == 3
    assert rig.store.generation(4).state == "tried"
    # no instinct was stored: the shared genome is exactly what it was
    assert [i.model_dump() for i in rig.store.genome()] == genome
    assert not any(i.added_in_gen == 5 for i in rig.store.genome())
    # its will items are judged and shown, but never inherited
    assert [i.id for i in rig.family.inheritance_items(line)] == items
    assert not any(i.gen == 4 for i in rig.family.inheritance_items(rig.store.line_of(6)))
    assert rig.store.one("SELECT COUNT(*) AS n FROM will_items WHERE gen=4")["n"] > 0


def test_a_recorded_child_after_visitor_lives_is_not_their_child(rig):
    rig.visitor_life()
    rig.visitor_life(T0 + timedelta(hours=1))
    assert rig.store.parent_of(5) == 3  # a visitor is never the parent of the next visitor
    child = rig.family.live_fast(T0 + timedelta(hours=3))  # gen 6, born by the clock
    assert child.gen == 6 and rig.store.parent_of(6) == 3
    assert rig.store.line_of(6) == [3, 2, 1]
    assert not rig.store.is_visitor(6)


def test_a_visitor_life_does_not_use_up_a_chosen_next_parent(rig):
    rig.family.start_line(2)
    rig.visitor_life()
    assert rig.store.get_setting("next_parent") == "2"
    assert rig.store.parent_of(4) == 3


# ------------------------------------------------------------------ the exporter and verifier
def test_the_dataset_exporter_skips_visitor_lives():
    export = _script("export_real_run")
    fixture = Path(__file__).parent / "fixtures" / "real_run" / "snapshot-tables.json"
    snap = json.loads(fixture.read_text(encoding="utf-8"))
    plain = export.build(json.loads(json.dumps(snap)), export.Api(), "2026-11-29T00:00:00Z")
    last = max(g["gen"] for g in snap["generations"])
    assert last in {r["generation"] for r in plain["generations"]}
    snap["settings"].append({"key": f"visitor_gen:{last}", "value": "1"})
    out = export.build(snap, export.Api(), "2026-11-29T00:00:00Z")
    for name, rows in out.items():
        for r in rows:
            gen = r.get("generation", r.get("gen"))
            assert gen != last, f"{name} still has visitor life {last}"
    assert len(out["generations"]) == len(plain["generations"]) - 1


def test_the_verifier_refuses_a_dataset_with_a_visitor_life():
    verify = _script("verify_real_run")
    row = {"generation": 50, "state": "died_early", "kind": "visitor"}
    tables = {"generations": [row], "emails": [], "judgements": [], "memories": [], "instincts": []}
    assert any("visitor life" in e for e in verify.consistency(tables))


# ------------------------------------------------------------------ (D) paused, one at a time, no clock
def test_paused_blocks_the_public_but_a_key_holder_may_start_one_life(rig):
    rig.store.set_setting("paused", "1")
    code, body = rig.od.start("1.1.1.1", T0)
    assert code == 423 and body["error"] == "paused"
    assert rig.od.status(T0)["state"] == "paused" and not rig.od.status(T0)["can_start"]
    holder = rig.od.status(T0, key_holder=True)
    assert holder["state"] == "idle" and holder["can_start"]

    code, body = rig.od.start("2.2.2.2", T0, judge=KeyHolder())
    assert code == 202 and body["started"]
    # the paused family does not cut a judge's life short, and the clock still births nothing
    assert rig.od.begin(T0)
    assert rig.od.advance(T0 + timedelta(seconds=15))
    assert rig.store.generation(4).state == "living"


def test_a_second_start_is_refused_politely_while_a_life_runs(rig):
    rig.store.set_setting("paused", "1")
    assert rig.od.start("1.1.1.1", T0, judge=KeyHolder())[0] == 202
    code, body = rig.od.start("3.3.3.3", T0 + timedelta(seconds=1), judge=KeyHolder())
    assert code == 200 and body["started"] is False and body["state"] == "waking"
    rig.od.begin(T0)
    code, body = rig.od.start("3.3.3.3", T0 + timedelta(seconds=5), judge=KeyHolder())
    assert code == 200 and body["started"] is False and body["state"] == "living"
    assert len(rig.store.visitor_gens()) == 1


def test_the_clock_never_births_by_itself_in_on_demand_mode(rig):
    n = len(rig.store.generations())
    for paused in ("0", "1"):
        rig.store.set_setting("paused", paused)
        for i in range(10):
            now = T0 + timedelta(hours=i * 8)
            assert rig.scheduler.step(now, allow_birth=False) == "idle"
            assert rig.od.advance(now) is False  # no life: nothing to tick, nothing born
        assert len(rig.store.generations()) == n
    assert rig.host.list_sprites() == []


def test_the_app_starts_no_free_running_clock_in_on_demand_mode():
    src = (REPO / "services/core/probate/courthouse/app.py").read_text(encoding="utf-8")
    life = src.split("async def lifespan", 1)[1].split("yield", 1)[0]
    # the clock task is only created in the branch after `elif`, never under on_demand
    assert life.index("if settings.on_demand:") < life.index("elif") < life.index("scheduler.run()")


def test_play_status_is_open_for_a_key_holder_while_paused(tmp_path, monkeypatch):
    from test_judge import ADMIN, KEY, load

    m = load(tmp_path, monkeypatch)
    try:
        c = TestClient(m.app, headers={"x-forwarded-for": "9.9.9.9"})
        c.post("/admin/pause", headers={"X-Probate-Admin": ADMIN})
        body = c.get("/api/play/status").json()
        assert body["play"]["open"] and body["life"]["can_start"], body
        assert body["life"]["state"] == "idle" and not body["life"]["running"]
        r = c.post("/api/lives", headers={"X-Probate-Key": KEY})
        assert r.status_code == 202
        again = c.post("/api/lives", headers={"X-Probate-Key": KEY})
        assert again.status_code == 200 and again.json()["started"] is False
        assert m.store.generations() == []  # begin() has not run (autorun off): still no birth
    finally:
        monkeypatch.undo()
        importlib.reload(importlib.import_module("probate.common.config"))
        importlib.reload(m)
