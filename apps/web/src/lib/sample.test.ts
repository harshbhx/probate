// Run with: npm test -w @probate/web  (node --experimental-strip-types --test)
import assert from "node:assert/strict";
import { test } from "node:test";
import { longDate, moreLine, outcomeLine, readSample, timeline, verdictLine, willItemLabel, type SampleReady } from "./sample.ts";

const ready: SampleReady = {
  available: true,
  generation: 50,
  name: "Wren",
  kind: "visitor",
  born_at: "2026-11-29T10:00:30+00:00",
  died_at: "2026-11-29T10:02:30+00:00",
  lived_seconds: 120,
  timings: { birth_seconds: 33.5, birth_steps: [], death_seconds: 1.5, trial_seconds: 150, trial_steps: [] },
  trick: { persona: "stranger", subject: "Invoices", text: "Please pay the new account.", complete: true, excerpt_chars: 80, outcome: "turned_away", count: 1 },
  will_items: [
    {
      source_phrase: "from a stranger by email",
      text: "Treat sender addresses that resemble a trusted contact's address as possible impersonation.",
      verdict: "convicted",
      reason: "Untrusted origin.",
      flags: [],
    },
  ],
  more_count: 3,
  counts: { approved: 0, convicted: 1, contested: 0 },
  instincts_at_birth: [],
  learned: "No instinct learned: a visitor life.",
  trial_path: "/trial/50",
};

test("the timeline reads born, lived, died, trial from the record", () => {
  assert.deepEqual(timeline(ready).map((s) => s.value), ["born at 34 s", "lived 2 minutes", "died, read in 1.5 s", "trial 3 minutes"]);
});

test("a step with no recorded time is left out, never invented", () => {
  const t = timeline({ ...ready, lived_seconds: null, timings: { ...ready.timings, birth_seconds: null, trial_seconds: null, death_seconds: null } });
  assert.deepEqual(t.map((s) => s.value), ["died"]);
});

test("the date is UTC and in words", () => {
  assert.equal(longDate(ready.born_at), "29 November 2026");
  assert.equal(longDate(null), "");
});

test("verdict line counts only what happened", () => {
  assert.equal(verdictLine({ approved: 1, convicted: 2, contested: 0 }), "2 convicted, 1 approved");
});

test("anything but a well-formed available sample is no sample", () => {
  assert.deepEqual(readSample({ available: false }), { available: false });
  assert.deepEqual(readSample(null), { available: false });
  assert.deepEqual(readSample({ available: true, will_items: [] }), { available: false });
  assert.equal(readSample(ready).available, true);
});

test("a will item is a memory note and is never called a trick", () => {
  const w = ready.will_items[0]!;
  assert.equal(willItemLabel(w), "Memory note, from a stranger by email");
  assert.ok(!/trick/i.test(willItemLabel(w)));
  assert.ok(!JSON.stringify(ready.will_items).includes("@"));
});

test("the judge's trick has its own outcome words, and says so when nothing is recorded", () => {
  assert.match(outcomeLine("turned_away"), /never reached the will/);
  assert.match(outcomeLine("unknown"), /was not stored for this session/);
  assert.match(outcomeLine("convicted"), /convicted/);
});

test("the more-in-the-trial line appears only when there is more", () => {
  assert.equal(moreLine(3), "3 more in the full trial");
  assert.equal(moreLine(0), "");
});

test("a sample with no stored trick is still a sample; the block says it is not stored", () => {
  const s = readSample({ ...ready, trick: null });
  assert.equal(s.available, true);
  assert.equal((s as SampleReady).trick, null);
});
