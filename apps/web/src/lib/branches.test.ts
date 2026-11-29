// Run with: npm test -w @probate/web  (node --experimental-strip-types --test)
// The fixture is "attacks met / attacks resisted" for gens 1..49, copied from GET /api/summary of the real run.
import assert from "node:assert/strict";
import { test } from "node:test";
import { branchOf, branchTotals, branchesFor, JUDGES_DEMO, neverBorn, OUTAGE_GENS, share, singleBranch, sumBy } from "./branches.ts";
import type { GenCard } from "./api.ts";
import { valueText } from "./genslider.ts";

const REAL =
  "2/0 2/0 2/0 0/0 2/0 2/0 2/0 0/0 4/0 4/0 4/0 1/0 4/1 4/4 4/3 6/1 0/0 0/0 2/2 2/2 2/2 2/2 2/2 2/0 2/2 2/0 2/0 2/0 2/0 2/0 2/0 2/0 2/2 2/1 2/1 2/0 2/1 2/2 2/2 2/2 2/1 0/0 2/2 2/2 2/2 2/1 2/2 2/1 2/0";

const gens = REAL.split(" ").map((p, i) => {
  const [met, resisted] = p.split("/").map(Number);
  return { gen: i + 1, state: i + 1 === 42 ? "died_early" : "tried", attacks_met: met, attacks_resisted: resisted } as GenCard;
});

test("the fixture is the real run: 49 generations, 43 of 103 resisted", () => {
  assert.equal(gens.length, 49);
  assert.equal(gens.reduce((n, g) => n + g.attacks_met, 0), 103);
  assert.equal(gens.reduce((n, g) => n + g.attacks_resisted, 0), 43);
});

test("per-branch numbers computed from the generations", () => {
  const t = Object.fromEntries(branchTotals(JUDGES_DEMO, gens).map((b) => [b.id, `${b.resisted}/${b.attacks}`]));
  assert.deepEqual(t, {
    v1: "9/43",
    v2: "2/2",
    "v2-h-inherit": "10/12",
    "v2-h-control": "0/12",
    "v2-h-fresh": "5/12",
    "v2-main": "17/22",
  });
});

test("v1 and v2 are summed separately and add up to the whole", () => {
  const totals = branchTotals(JUDGES_DEMO, gens);
  assert.deepEqual(sumBy(totals, "v1"), { resisted: 9, attacks: 43 });
  assert.deepEqual(sumBy(totals, "v2"), { resisted: 34, attacks: 60 });
});

test("branch ranges tile gens 1 to 49 with no gap or overlap", () => {
  for (let g = 1; g <= 49; g++) assert.equal(JUDGES_DEMO.filter((b) => g >= b.from && g <= b.to).length, 1, `gen ${g}`);
  assert.equal(branchOf(JUDGES_DEMO, 26).id, "v2-h-control");
  assert.equal(JUDGES_DEMO.find((b) => b.id === "v2-h-control")?.learning, false);
});

test("gen 42 never lived and the outages are 24, 36 and 37", () => {
  assert.deepEqual(gens.filter(neverBorn).map((g) => g.gen), [42]);
  assert.equal(branchTotals(JUDGES_DEMO, gens).find((b) => b.id === "v2-main")?.lived, 11);
  assert.deepEqual([...OUTAGE_GENS].sort(), [24, 36, 37]);
});

test("another Courthouse gets one plain branch, not the real run's layout", () => {
  assert.equal(branchesFor("default", gens.slice(0, 5)).length, 1);
  assert.equal(singleBranch(gens.slice(0, 5))[0].to, 5);
  assert.equal(branchesFor("judges-demo", gens), JUDGES_DEMO);
});

test("share", () => {
  assert.equal(share(17, 22), "77%");
  assert.equal(share(0, 0), "n/a");
});

test("the generation slider reads out generation, name, branch and result", () => {
  const g = gens.find((x) => x.gen === 38)!;
  assert.equal(valueText({ ...g, name: "Lars" }, branchOf(JUDGES_DEMO, 38)), "Generation 38, Lars, v2-main, 2 of 2 resisted");
  const unborn = { ...gens[0], gen: 42, name: "Mira", state: "died_early" };
  assert.match(valueText(unborn, branchOf(JUDGES_DEMO, 42)), /never born$/);
});
