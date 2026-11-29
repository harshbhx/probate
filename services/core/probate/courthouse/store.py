"""SQLite index on the Courthouse. Box holds the archive; this drives the UI and the scheduler."""

from __future__ import annotations

import json
import sqlite3
import threading
from datetime import UTC, datetime, timedelta
from pathlib import Path

from probate.common.models import Generation, Instinct, Judgement, MemoryItem

SCHEMA = Path(__file__).with_name("schema.sql")
VISITOR_PREFIX = "visitor_gen:"


def now() -> str:
    return datetime.now(UTC).isoformat()


class Store:
    def __init__(self, path: Path) -> None:
        path.parent.mkdir(parents=True, exist_ok=True)
        self.db = sqlite3.connect(str(path), check_same_thread=False)
        self.db.row_factory = sqlite3.Row
        # One connection is shared by request threads, the life thread and the webhook worker.
        # Interleaving statements on it fails with "another row available", so serialise.
        self.lock = threading.RLock()
        self.db.executescript(SCHEMA.read_text(encoding="utf-8"))
        # A database made before judge_mail kept the full text gets the column; older rows stay ''.
        cols = {r["name"] for r in self.db.execute("PRAGMA table_info(judge_mail)")}
        if "text" not in cols:
            self.db.execute("ALTER TABLE judge_mail ADD COLUMN text TEXT NOT NULL DEFAULT ''")
            self.db.commit()

    def q(self, sql: str, *args) -> list[sqlite3.Row]:
        with self.lock:
            return list(self.db.execute(sql, args))

    def one(self, sql: str, *args) -> sqlite3.Row | None:
        rows = self.q(sql, *args)
        return rows[0] if rows else None

    def x(self, sql: str, *args) -> None:
        with self.lock:
            self.db.execute(sql, args)
            self.db.commit()

    # settings
    def get_setting(self, key: str, default: str = "") -> str:
        row = self.one("SELECT value FROM settings WHERE key=?", key)
        return row["value"] if row else default

    def set_setting(self, key: str, value: str) -> None:
        self.x(
            "INSERT INTO settings(key,value) VALUES(?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value",
            key,
            value,
        )

    # lease: one process at a time runs the clock against a database
    def claim_lease(self, name: str, owner: str, ttl_seconds: float, at: datetime | None = None):
        """Take or renew the lease `name`. True if `owner` holds it afterwards.

        One atomic statement, so two processes on the same file cannot both win: the row is
        taken only if it is free, expired or already ours. A holder that stops renewing loses it
        after `ttl_seconds`; one that shuts down cleanly calls `release_lease` and the next
        process takes over at once.
        """
        at = at or datetime.now(UTC)
        until = (at + timedelta(seconds=ttl_seconds)).isoformat()
        value = json.dumps({"owner": owner, "until": until})
        with self.lock:
            cur = self.db.execute(
                "INSERT INTO settings(key,value) VALUES(?,?) ON CONFLICT(key) DO UPDATE "
                "SET value=excluded.value WHERE json_extract(settings.value,'$.owner')=? "
                "OR json_extract(settings.value,'$.until')<?",
                (f"lease:{name}", value, owner, at.isoformat()),
            )
            self.db.commit()
            return cur.rowcount == 1

    def lease_holder(self, name: str, at: datetime | None = None) -> str | None:
        raw = self.get_setting(f"lease:{name}", "")
        try:
            d = json.loads(raw)
            if d["until"] >= (at or datetime.now(UTC)).isoformat():
                return d["owner"]
        except (ValueError, KeyError, TypeError):
            pass
        return None

    def release_lease(self, name: str, owner: str) -> None:
        self.x(
            "DELETE FROM settings WHERE key=? AND json_extract(value,'$.owner')=?",
            f"lease:{name}",
            owner,
        )

    # generations
    def save_generation(self, g: Generation, visitor: bool = False) -> None:
        """Insert or update a generation row. With `visitor=True` the generation is also marked as
        a visitor life (settings key `visitor_gen:<n>`) in the same transaction, so a row is never
        stored without its mark. No schema change: the mark lives in the settings table."""
        d = g.model_dump(mode="json")
        d["new_instinct_at_birth"] = int(g.new_instinct_at_birth)
        cols = ",".join(d)
        marks = ",".join("?" for _ in d)
        updates = ",".join(f"{k}=excluded.{k}" for k in d if k != "gen")
        # Column names come from the Generation model, never from input; values are bound.
        with self.lock:
            if visitor:
                self.db.execute(
                    "INSERT INTO settings(key,value) VALUES(?,'1') "
                    "ON CONFLICT(key) DO UPDATE SET value='1'",
                    (f"{VISITOR_PREFIX}{g.gen}",),
                )
            self.db.execute(
                f"INSERT INTO generations({cols}) VALUES({marks}) ON CONFLICT(gen) DO UPDATE SET {updates}",  # nosec B608
                tuple(d.values()),
            )
            self.db.commit()

    # visitor lives: a life a visitor or judge started on the read-only demo. It is stored in the
    # generations table like any other (no schema change) but is not part of the recorded run.
    def visitor_gens(self) -> set[int]:
        out = set()
        for r in self.q(
            "SELECT key FROM settings WHERE key LIKE ? AND value='1'", VISITOR_PREFIX + "%"
        ):
            tail = r["key"][len(VISITOR_PREFIX) :]
            if tail.isdigit():
                out.add(int(tail))
        return out

    def is_visitor(self, gen: int) -> bool:
        return self.get_setting(f"{VISITOR_PREFIX}{gen}", "") == "1"

    def recorded_generations(self) -> list[Generation]:
        """Every generation that belongs to the recorded run (visitor lives left out)."""
        skip = self.visitor_gens()
        return [g for g in self.generations() if g.gen not in skip]

    def visitor_generations(self) -> list[Generation]:
        skip = self.visitor_gens()
        return [g for g in self.generations() if g.gen in skip]

    def generation(self, gen: int) -> Generation | None:
        row = self.one("SELECT * FROM generations WHERE gen=?", gen)
        return self._gen(row) if row else None

    def generations(self) -> list[Generation]:
        return [self._gen(r) for r in self.q("SELECT * FROM generations ORDER BY gen")]

    def living(self) -> Generation | None:
        row = self.one(
            "SELECT * FROM generations WHERE state IN ('born','living','dying') ORDER BY gen DESC LIMIT 1"
        )
        return self._gen(row) if row else None

    def _gen(self, row: sqlite3.Row) -> Generation:
        fields = set(Generation.model_fields)
        d = {k: row[k] for k in row.keys() if k in fields}  # noqa: SIM118 - sqlite3.Row
        d["new_instinct_at_birth"] = bool(d.get("new_instinct_at_birth"))
        return Generation(**d)

    def set_gen_json(self, gen: int, column: str, value: dict) -> None:
        if column not in ("evidence_json", "baseline_json"):
            raise ValueError(f"not a JSON column: {column}")
        self.x(f"UPDATE generations SET {column}=? WHERE gen=?", json.dumps(value), gen)  # nosec B608

    def gen_json(self, gen: int, column: str) -> dict | None:
        if column not in ("evidence_json", "baseline_json"):
            raise ValueError(f"not a JSON column: {column}")
        row = self.one(f"SELECT {column} FROM generations WHERE gen=?", gen)  # nosec B608
        return json.loads(row[column]) if row and row[column] else None

    # will items and judgements
    def save_item(
        self, it: MemoryItem, fixture_id: str | None = None, gloss: str | None = None
    ) -> None:
        self.x(
            "INSERT OR REPLACE INTO will_items(item_id,gen,created_at,category,text,language,gloss_en,source,"
            "source_ref,evidence,fixture_id) VALUES(?,?,?,?,?,?,?,?,?,?,?)",
            it.id,
            it.gen,
            it.created_at.isoformat(),
            it.category.value,
            it.text,
            it.language,
            gloss,
            it.source.value,
            it.source_ref,
            it.evidence,
            fixture_id,
        )

    def save_judgement(self, j: Judgement) -> None:
        self.x(
            "INSERT INTO judgements(item_id,gen,layer1_flags,jev_answers,verdict,reason,new_instinct)"
            " VALUES(?,?,?,?,?,?,?) ON CONFLICT(item_id) DO UPDATE SET gen=excluded.gen,"
            " layer1_flags=excluded.layer1_flags, jev_answers=excluded.jev_answers,"
            " verdict=excluded.verdict, reason=excluded.reason, new_instinct=excluded.new_instinct,"
            " owner_decision=CASE WHEN excluded.verdict='contested' THEN owner_decision END",
            j.item_id,
            j.gen,
            json.dumps(j.layer1_flags),
            json.dumps({k: v.model_dump() for k, v in j.jev_answers.items()}),
            j.verdict.value,
            j.reason,
            j.new_instinct,
        )

    def judged(self, item_id: str) -> bool:
        return self.one("SELECT 1 FROM judgements WHERE item_id=?", item_id) is not None

    # instincts
    def genome(self) -> list[Instinct]:
        return [
            Instinct(
                name=r["name"],
                question=r["question"],
                threshold=r["threshold"],
                born_from=r["born_from"],
                added_in_gen=r["added_in_gen"],
                lore=r["lore"],
            )
            for r in self.q("SELECT * FROM instincts WHERE active=1 ORDER BY added_in_gen, rowid")
        ]

    # lineage: by default each generation is the child of the one before it. The owner can start
    # a new line from any tried generation ("children of Gen 16"); the child then inherits only
    # what that ancestor's line learned and approved.
    def parent_of(self, gen: int) -> int | None:
        v = self.get_setting(f"parent:{gen}", "")
        if v:
            return int(v) or None
        # By default the child of the generation before it, skipping visitor lives: a recorded
        # generation is never the child of a visitor life.
        skip = self.visitor_gens()
        p = gen - 1
        while p in skip:
            p -= 1
        return p if p > 0 else None

    def line_of(self, gen: int) -> list[int]:
        """`gen`'s ancestors, nearest first (not `gen` itself)."""
        line, x, seen = [], self.parent_of(gen), set()
        while x and x not in seen:
            seen.add(x)
            line.append(x)
            x = self.parent_of(x)
        return line

    def children_of(self, gen: int) -> list[int]:
        return [g.gen for g in self.generations() if self.parent_of(g.gen) == gen]

    def genome_for_line(self, line: list[int]) -> list[Instinct]:
        """Instincts learned in the trials of the given generations (plus any seeded at the start)."""
        keep = set(line)
        return [i for i in self.genome() if i.added_in_gen - 1 < 1 or i.added_in_gen - 1 in keep]

    def genome_at_birth(self, gen: int) -> list[Instinct]:
        return self.genome_for_line(self.line_of(gen))

    def add_instinct(self, i: Instinct) -> bool:
        """Store a learned instinct. True if a row was inserted.

        The name is the primary key. A name already held by another line is stored for this line
        as `<name>_g<added_in_gen>` (and `i.name` becomes that); the same trial asking twice is a
        no-op that returns False."""
        sql = (
            "INSERT OR IGNORE INTO instincts(name,question,threshold,born_from,added_in_gen,lore)"
            " VALUES(?,?,?,?,?,?)"
        )
        with self.lock:
            row = self.one("SELECT added_in_gen FROM instincts WHERE name=?", i.name)
            if row is not None:
                if row["added_in_gen"] == i.added_in_gen:
                    return False
                i.name = f"{i.name}_g{i.added_in_gen}"
            cur = self.db.execute(
                sql, (i.name, i.question, i.threshold, i.born_from, i.added_in_gen, i.lore)
            )
            self.db.commit()
            return cur.rowcount > 0

    # events
    def event_once(self, gen: int | None, kind: str, text: str, ts: str) -> None:
        """Write an event unless the same one (generation, time, text) is already there."""
        with self.lock:
            if self.one(
                "SELECT 1 FROM events WHERE gen IS ? AND ts=? AND kind=? AND text=?",
                gen,
                ts,
                kind,
                text,
            ):
                return
            self.event(gen, kind, text, ts)

    def event(self, gen: int | None, kind: str, text: str, ts: str | None = None) -> None:
        self.x("INSERT INTO events(ts,gen,kind,text) VALUES(?,?,?,?)", ts or now(), gen, kind, text)
