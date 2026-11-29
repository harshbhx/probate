// Run with: npm test -w @probate/web  (node --experimental-strip-types --test)
import assert from "node:assert/strict";
import { test } from "node:test";
import {
  blockedNote,
  duration,
  expectedWaitLine,
  HONEST_LIMIT,
  judgeLine,
  keyProblem,
  lifeLine,
  trialNoteLine,
  looksLikeKey,
  mailHeadline,
  mailPercent,
  normalizeKey,
  shapeNote,
  startRefusal,
  type PlayStatus,
} from "./playstatus.ts";

const base: PlayStatus = {
  mail: { provider: "AgentMail", limit: 100, used: 42, left: 58, kept_back: 30, judge_cap: 20, judge_sent_today: 3, judge_left: 17, resets_at: "2026-11-30T00:00:00+00:00", resets_in_seconds: 15000 },
  life: { running: false, state: "idle", gen: null, seconds_left: null, can_start: true, blocked_by: null, retry_after: null, fail_reason: null, last_failure: null, lifespan_seconds: 120, one_at_a_time: true, sprites_allowed: 3 },
  play: { open: true, closed_because: null, requires_key: true },
  judge_model: "Claude Haiku",
};
const withLife = (l: Partial<PlayStatus["life"]>, p: Partial<PlayStatus["play"]> = {}): PlayStatus => ({
  ...base,
  life: { ...base.life, ...l },
  play: { ...base.play, ...p },
});

test("keys are trimmed, stripped of inner spaces and upper-cased", () => {
  assert.equal(normalizeKey("  judge-abcde-12345-fghij-67890 \n"), "JUDGE-ABCDE-12345-FGHIJ-67890");
  assert.equal(normalizeKey("judge- abcde\t-12345"), "JUDGE-ABCDE-12345");
  assert.equal(normalizeKey(""), "");
});

test("the key shape is JUDGE- plus four groups of five letters or digits", () => {
  assert.ok(looksLikeKey("JUDGE-ABCDE-12345-FGHIJ-67890"));
  assert.ok(!looksLikeKey("JUDGE-ABCDE-12345-FGHIJ"));
  assert.ok(!looksLikeKey("JUDGE-ABCDE-12345-FGHIJ-6789"));
  assert.ok(!looksLikeKey("judge-abcde-12345-fghij-67890")); // normalise first
  assert.equal(shapeNote(""), null);
  assert.equal(shapeNote("JUDGE-ABCDE-12345-FGHIJ-67890"), null);
  assert.match(shapeNote("hello")!, /starts with JUDGE-/);
  assert.match(shapeNote("JUDGE-AB")!, /JUDGE-XXXXX-XXXXX-XXXXX-XXXXX/);
});

test("the mail headline says used, limit and the IST reset", () => {
  assert.equal(mailHeadline(base.mail), "AgentMail emails sent today: 42 of 100 (resets 05:30 IST).");
  assert.equal(judgeLine(base.mail), "Judges may send up to 20 a day (17 left today).");
  assert.equal(mailPercent(base.mail), 42);
  assert.equal(mailPercent({ ...base.mail, used: 130 }), 100);
  assert.equal(mailPercent({ ...base.mail, limit: null }), null);
  assert.match(HONEST_LIMIT, /free plan, which allows 100 emails a day/);
  assert.match(HONEST_LIMIT, /nothing is faked/);
});

test("the life line covers rest, running, waking and trial", () => {
  assert.equal(lifeLine(base.life), "The family is at rest: you can start a life.");
  assert.equal(
    lifeLine(withLife({ running: true, state: "living", gen: 50, seconds_left: 45 }).life),
    "A life is running: generation 50, 45 seconds left. The next judge can start when it ends.",
  );
  assert.match(lifeLine(withLife({ running: true, state: "waking", gen: 50 }).life), /being born/);
  assert.match(lifeLine(withLife({ running: true, state: "on_trial", gen: 50 }).life), /on trial/);
});

test("the life line shows the true stage and an honest expected wait", () => {
  const waking = withLife({ running: true, state: "waking", gen: 50, stage: "waking", stage_label: "waking: installing, about 40 s" }).life;
  assert.match(lifeLine(waking), /being born \(waking: installing, about 40 s\)/);
  const trial = withLife({ running: true, state: "on_trial", gen: 50, stage_label: "on trial, about 90 s" }).life;
  assert.match(lifeLine(trial), /on trial, about 90 s/);
  assert.match(lifeLine(withLife({ stage: "verdict_ready" }).life), /verdict is ready/);
  assert.match(lifeLine(withLife({ stage: "trial_timed_out" }).life), /timed out/);
  const wait = { birth_seconds: 75, life_seconds: 120, trial_seconds: 150, total_seconds: 345 };
  assert.equal(
    expectedWaitLine(withLife({ expected_wait: wait }).life),
    "Expect about 6 minutes in all: about 75 seconds to be born, 2 minutes of life, then about 3 minutes for the court.",
  );
  assert.equal(expectedWaitLine(base.life), null);
});

test("a running life tells the judge how long the trial takes and where the verdict appears", () => {
  const note = "The trial takes about 3 minutes (it is given up to 20 minutes if the court is slow); leave this page open or come back: the verdict appears on the trial page.";
  assert.equal(trialNoteLine(withLife({ running: true, state: "living", trial_note: note }).life), note);
  const wait = { birth_seconds: 75, life_seconds: 120, trial_seconds: 180, total_seconds: 375 };
  assert.match(
    trialNoteLine(withLife({ running: true, state: "on_trial", expected_wait: wait }).life)!,
    /The trial takes about 3 minutes; leave this page open or come back: the verdict appears on the trial page\./,
  );
  assert.equal(trialNoteLine(base.life), null); // at rest: nothing to wait for
});

test("durations read as seconds, minutes and hours", () => {
  assert.equal(duration(1), "1 second");
  assert.equal(duration(45), "45 seconds");
  assert.equal(duration(300), "5 minutes");
  assert.equal(duration(15000), "4 h 10 min");
  assert.equal(duration(7200), "2 h");
});

test("why play can't start is said in plain words", () => {
  assert.equal(blockedNote(base), null);
  assert.equal(blockedNote(withLife({ running: true, state: "living", can_start: false })), null);
  assert.match(blockedNote(withLife({ can_start: false, blocked_by: "mail_limit" }))!, /AgentMail limit is reached.*paused until the reset/);
  assert.match(blockedNote(withLife({ can_start: false, blocked_by: "cooling_down", retry_after: 20 }))!, /20 seconds/);
  assert.match(blockedNote(withLife({ can_start: false }, { open: false, closed_because: "paused" }))!, /paused/);
  assert.match(blockedNote(withLife({ can_start: false }, { open: false, closed_because: "key_disabled" }))!, /switched off/);
});

test("key problems and refused starts have clear messages", () => {
  assert.match(keyProblem("invalid")!, /isn't the judge key/);
  assert.match(keyProblem("throttled")!, /Too many wrong keys/);
  assert.match(keyProblem("disabled")!, /switched off/);
  assert.equal(keyProblem(null), null);
  assert.match(startRefusal({ started: false, state: "living" })!, /already running/);
  assert.match(startRefusal({ error: "budget_exhausted" })!, /limit for today/);
  assert.match(startRefusal({ error: "paused" })!, /closed/);
  assert.match(startRefusal({ error: "rate_limited", retry_after: 600 })!, /10 minutes/);
  assert.equal(startRefusal({ started: true }), null);
});
