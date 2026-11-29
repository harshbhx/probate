"""The public play status (GET /api/play/status) and the one-life-at-a-time and Fly-limit guards."""

import json

import httpx
import pytest
from fastapi.testclient import TestClient

from probate.courthouse.ondemand import FLY_LIMIT_MESSAGE, fly_limit_hit
from tests.test_judge_mail import ADMIN, KEY, SHORT, H, _restore, load, post, start_life


@pytest.fixture
def mod(tmp_path, monkeypatch):
    m = load(
        tmp_path,
        monkeypatch,
        PROBATE_MAIL_DAILY_LIMIT="100",
        PROBATE_MAIL_RESERVE="30",
        PROBATE_JUDGE_MAIL_PER_DAY="20",
    )
    m.family.quota.limit = 100  # the stand-in mailbox has no limit; the real plan does
    yield m
    _restore(monkeypatch)


@pytest.fixture
def client(mod):
    return TestClient(mod.app, headers={"x-forwarded-for": "9.9.9.9"})


def test_status_is_public_and_has_only_numbers(client):
    r = client.get("/api/play/status")  # no key
    assert r.status_code == 200
    b = r.json()
    assert b["mail"]["limit"] == 100 and b["mail"]["used"] == 0 and b["mail"]["left"] == 100
    assert b["mail"]["kept_back"] == 30 and b["mail"]["judge_cap"] == 20
    assert b["mail"]["judge_sent_today"] == 0 and b["mail"]["judge_left"] == 20
    assert 0 < b["mail"]["resets_in_seconds"] <= 86400
    assert b["mail"]["resets_at"].endswith("+00:00")
    assert b["life"]["running"] is False and b["life"]["can_start"] is True and b["play"]["open"]
    assert b["judge_model"] == "Claude Haiku"


def test_status_leaks_no_secret_or_address(mod, client):
    start_life(mod, client)
    post(client, SHORT)
    text = client.get("/api/play/status").text
    for forbidden in (KEY, ADMIN, "@", "agentmail.to", "inbox", "9.9.9.9", "judge_key", "token"):
        assert forbidden.lower() not in text.lower(), forbidden


def test_status_follows_a_running_life_and_the_mail_count(mod, client):
    mod.family.quota.record(41)
    start_life(mod, client)
    post(client, SHORT)
    b = client.get("/api/play/status").json()
    assert b["life"]["running"] and b["life"]["gen"] == int(mod.demo._get("gen"))
    assert b["life"]["can_start"] is False and b["life"]["blocked_by"] == "life_running"
    assert b["life"]["one_at_a_time"] is True and b["life"]["sprites_allowed"] == 3
    assert b["mail"]["used"] >= 41 and b["mail"]["left"] == 100 - b["mail"]["used"]
    assert b["mail"]["judge_sent_today"] == 1 and b["mail"]["judge_left"] == 19


def test_closed_without_a_key_and_when_disabled(tmp_path, monkeypatch):
    m = load(tmp_path, monkeypatch, PROBATE_JUDGE_KEY="")
    try:
        c = TestClient(m.app)
        b = c.get("/api/play/status").json()
        assert b["play"]["open"] is False and b["play"]["closed_because"] == "no_key_configured"
    finally:
        _restore(monkeypatch)


def test_disabled_key_closes_play(mod, client):
    client.post("/admin/judge/disable", headers={"X-Probate-Admin": ADMIN})
    b = client.get("/api/play/status").json()
    assert b["play"]["closed_because"] == "key_disabled" and b["life"]["can_start"] is False


def test_mail_limit_reached_blocks_a_new_life(mod, client):
    mod.store.set_setting("paused", "0")
    mod.family.quota.record(75)  # 25 left < a life's sends + 30 kept back
    b = client.get("/api/play/status").json()
    assert b["life"]["can_start"] is False and b["life"]["blocked_by"] == "mail_limit"
    assert b["mail"]["left"] == 25


def test_second_life_is_refused_while_one_runs(mod, client):
    assert client.post("/api/lives", headers=H).status_code == 202
    births = len(mod.store.generations())
    again = client.post("/api/lives", headers=H)
    assert again.status_code == 200 and again.json()["started"] is False
    assert len(mod.store.generations()) == births  # nothing was born for the second request
    assert mod.demo.thread is None  # autorun is off here; a second thread was never started


@pytest.mark.parametrize(
    "exc,expected",
    [
        (
            httpx.HTTPStatusError(
                "402", request=httpx.Request("POST", "http://x"), response=httpx.Response(402)
            ),
            True,
        ),
        (
            httpx.HTTPStatusError(
                "429 sprite limit",
                request=httpx.Request("POST", "http://x"),
                response=httpx.Response(429),
            ),
            True,
        ),
        (
            httpx.HTTPStatusError(
                "500", request=httpx.Request("POST", "http://x"), response=httpx.Response(500)
            ),
            False,
        ),
        (RuntimeError("boom"), False),
    ],
)
def test_fly_limit_detection(exc, expected):
    assert fly_limit_hit(exc) is expected


def test_fly_limit_is_found_in_a_wrapped_cause():
    inner = httpx.HTTPStatusError(
        "x", request=httpx.Request("POST", "http://x"), response=httpx.Response(402)
    )
    try:
        try:
            raise inner
        except Exception as e:
            raise RuntimeError("birth failed") from e
    except RuntimeError as outer:
        assert fly_limit_hit(outer)


def test_a_402_from_sprites_is_a_friendly_error_not_a_crash(mod, client, monkeypatch):
    def refuse(*a, **k):
        raise httpx.HTTPStatusError(
            "402", request=httpx.Request("POST", "http://x"), response=httpx.Response(402)
        )

    monkeypatch.setattr(mod.family.host, "birth", refuse)
    assert client.post("/api/lives", headers=H).status_code == 202
    assert mod.demo.begin() is False  # no exception escapes
    live = client.get("/api/live").json()
    assert live["state"] in ("idle", "cooling_down")
    assert live["message"] == FLY_LIMIT_MESSAGE and live["fail_reason"] == "fly_limit"
    assert json.dumps(live).count("402") == 0
    # and a new life can be tried again afterwards
    assert client.get("/api/play/status").json()["life"]["running"] is False
