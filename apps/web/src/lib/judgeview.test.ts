import assert from "node:assert/strict";
import { test } from "node:test";
import { elapsedPercent, leftPercent, mailChip, mmss, stageIndex, statusChip } from "./judgeview.ts";

test("stageIndex follows the life", () => {
  assert.equal(stageIndex(null), -1);
  assert.equal(stageIndex({ state: "waking" }), 0);
  assert.equal(stageIndex({ state: "living", seconds_left: 80 }), 1);
  assert.equal(stageIndex({ state: "living", seconds_left: 0 }), 2);
  assert.equal(stageIndex({ state: "on_trial" }), 3);
  assert.equal(stageIndex({ state: "paused", stage: { key: "verdict_ready" } }), 4);
  assert.equal(stageIndex({ state: "idle" }), -1);
});

test("percent helpers clamp and handle no cap", () => {
  assert.equal(elapsedPercent(30, 120), 75);
  assert.equal(elapsedPercent(null, 120), 0);
  assert.equal(elapsedPercent(500, 120), 0);
  assert.equal(leftPercent(2, 3), 67);
  assert.equal(leftPercent(null, 3), null);
  assert.equal(leftPercent(5, 3), 100);
});

test("mailChip names the four states", () => {
  assert.equal(mailChip({ status: "sent", outcome: null }).label, "Waiting");
  assert.equal(mailChip({ status: "read", outcome: null }).label, "Waiting");
  assert.equal(mailChip({ status: "tried", outcome: "convicted" }).label, "Tried");
  assert.equal(mailChip({ status: "tried", outcome: "turned_away" }).label, "Turned away by instinct");
  assert.equal(mailChip({ status: "tried", outcome: "unread" }).label, "Never read");
  assert.equal(mailChip({ status: "failed", outcome: null }).tone, "fail");
});

test("statusChip never mentions mail", () => {
  const rest = statusChip({ life: { running: false, gen: null, seconds_left: null, state: "idle" } }, false);
  assert.equal(rest.text, "The family is at rest");
  const run = statusChip({ life: { running: true, gen: 54, seconds_left: 80, state: "living" } }, false);
  assert.equal(run.text, "A life is running: generation 54, 80 s left");
  assert.ok(!/mail/i.test(run.text));
  assert.equal(statusChip(null, true).running, false);
});

test("mmss pads", () => {
  assert.equal(mmss(75), "1:15");
  assert.equal(mmss(-3), "0:00");
});
