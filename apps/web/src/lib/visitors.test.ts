import assert from "node:assert/strict";
import { test } from "node:test";
import { runSize, visitorNote } from "./visitors.ts";

const counts = (v: number) => ({ counts: { generations: 49, recorded_generations: 49, visitor_lives: v, dead: 49, instincts: 0, attacks_met: 0, attacks_resisted: 0 } });

test("49 recorded generations, the visitor number hidden at zero", () => {
  assert.equal(runSize(counts(0)), "49 recorded generations");
  assert.equal(visitorNote(counts(0)), null);
});

test("visitor lives are named and never added to the 49", () => {
  assert.equal(runSize(counts(1)), "49 recorded generations and 1 visitor life");
  assert.equal(runSize(counts(2)), "49 recorded generations and 2 visitor lives");
  assert.equal(visitorNote(counts(2)), "2 visitor lives (judge play) not counted");
});
