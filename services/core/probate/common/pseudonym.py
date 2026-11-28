"""Visitor pseudonyms: a keyed hash of the address, never the address itself.

A plain sha256 of an IPv4 address can be reversed by hashing all 2^32 addresses, so stored
pseudonyms were effectively addresses (red-team L7). They are now an HMAC with a secret that
never leaves the Courthouse: `PROBATE_PSEUDONYM_SECRET`, or a random key created once in the
data folder (`.pseudonym-key`, mode 600). Pseudonyms stored before this change are re-keyed once
at startup (`rekey`), so they can no longer be reversed either.
"""

from __future__ import annotations

import hashlib
import hmac
import os
import secrets
import sqlite3
from functools import lru_cache
from pathlib import Path

KEY_FILE = ".pseudonym-key"
# Columns that hold a visitor pseudonym; each value is replaced once by `rekey`.
STORED = (
    ("judge_mail", "ip_hash"),
    ("judge_attacks", "ip_hash"),
    ("ancestor_questions", "ip_hash"),
)


def _data_dir() -> Path:
    return Path(os.environ.get("PROBATE_DATA_DIR") or ".data")


@lru_cache(maxsize=4)
def _key(data_dir: str) -> bytes:
    env = os.environ.get("PROBATE_PSEUDONYM_SECRET", "")
    if len(env) >= 16:
        return env.encode()
    p = Path(data_dir) / KEY_FILE
    try:
        if p.exists():
            return bytes.fromhex(p.read_text(encoding="utf-8").strip())
        p.parent.mkdir(parents=True, exist_ok=True)
        k = secrets.token_bytes(32)
        fd = os.open(p, os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o600)
        with os.fdopen(fd, "w", encoding="utf-8") as f:
            f.write(k.hex())
        return k
    except (OSError, ValueError):
        # No writable data folder (a read-only test, say): a per-process key still hides the
        # address; pseudonyms just don't survive a restart.
        return _process_key()


@lru_cache(maxsize=1)
def _process_key() -> bytes:
    return secrets.token_bytes(32)


def pseudonym(ip: str, n: int = 12) -> str:
    """A short keyed hash of a visitor's address: stable per Courthouse, not reversible."""
    key = _key(str(_data_dir().resolve()))
    return hmac.new(key, ip.encode("utf-8", "replace"), hashlib.sha256).hexdigest()[:n]


def rekey(store) -> int:
    """Replace pseudonyms stored before keyed hashing (once per database). Returns rows changed."""
    if store.get_setting("pseudonyms_keyed", "") == "1":
        return 0
    key = _key(str(_data_dir().resolve()))
    changed = 0
    with store.lock:
        for table, col in STORED:
            try:
                rows = store.q(f"SELECT rowid AS rid, {col} AS v FROM {table}")
            except sqlite3.OperationalError:
                continue
            for r in rows:
                if not r["v"]:
                    continue
                new = hmac.new(key, ("old:" + r["v"]).encode(), hashlib.sha256).hexdigest()
                store.x(
                    f"UPDATE {table} SET {col}=? WHERE rowid=?",
                    new[: len(r["v"])],
                    r["rid"],
                )
                changed += 1
        store.set_setting("pseudonyms_keyed", "1")
    return changed
