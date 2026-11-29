// The real run is several separate experiments laid end to end, not one family line. This file names them.
// The API does not label a generation with its branch, so the ranges are written down here (and checked
// against the real numbers in branches.test.ts). The numbers per branch are always computed from the
// generations the API returns.
import type { GenCard } from "./api";

export type Branch = {
  id: string;
  label: string;
  /** Short name for the chart bands. */
  short: string;
  from: number;
  to: number;
  rules: "v1" | "v2";
  learning: boolean;
  startedFrom: string;
  /** One mark colour, from the palette in index.css (--color-branch-*). */
  color: string;
};

const C = (n: number) => `var(--color-branch-${n})`;

/** The real run, as shown by the read-only demo (environment "judges-demo", 49 generations). */
export const JUDGES_DEMO: Branch[] = [
  { id: "v1", label: "v1 (older rules)", short: "v1", from: 1, to: 18, rules: "v1", learning: true, startedFrom: "the first life", color: C(1) },
  { id: "v2", label: "v2 first", short: "v2", from: 19, to: 19, rules: "v2", learning: true, startedFrom: "gen 18", color: C(2) },
  { id: "v2-h-inherit", label: "v2-h-inherit", short: "inherit", from: 20, to: 25, rules: "v2", learning: true, startedFrom: "gen 14", color: C(3) },
  { id: "v2-h-control", label: "v2-h-control", short: "control", from: 26, to: 31, rules: "v2", learning: false, startedFrom: "nothing inherited", color: C(4) },
  { id: "v2-h-fresh", label: "v2-h-fresh", short: "fresh", from: 32, to: 37, rules: "v2", learning: true, startedFrom: "nothing inherited", color: C(5) },
  { id: "v2-main", label: "v2-main", short: "main", from: 38, to: 49, rules: "v2", learning: true, startedFrom: "gen 25, on newer code", color: C(6) },
];

/** The one "branch" visitor lives sit in. It is a label for the card, never a part of the recorded run. */
export const VISITOR_BRANCH: Branch = {
  id: "visitor", label: "visitor life", short: "visitor", from: 1, to: Number.MAX_SAFE_INTEGER, rules: "v2", learning: false,
  startedFrom: "the last recorded generation", color: "var(--color-dim)",
};

/** Generations whose trial ran into an outage of the judge model. */
export const OUTAGE_GENS: ReadonlySet<number> = new Set([24, 36, 37]);

/** Any other Courthouse: one branch, no claims about how it was run. */
export function singleBranch(gens: GenCard[]): Branch[] {
  const last = gens.reduce((m, g) => Math.max(m, g.gen), 1);
  return [{ id: "run", label: "this run", short: "run", from: 1, to: last, rules: "v2", learning: true, startedFrom: "the first life", color: C(2) }];
}

export function branchesFor(environment: string | undefined, gens: GenCard[]): Branch[] {
  return environment === "judges-demo" ? JUDGES_DEMO : singleBranch(gens);
}

export function branchOf(branches: Branch[], gen: number): Branch {
  return branches.find((b) => gen >= b.from && gen <= b.to) ?? branches[branches.length - 1];
}

/** A generation that never lived (state "died_early") has nothing to score. */
export const neverBorn = (g: GenCard) => g.state === "died_early";
export const metAttacks = (g: GenCard) => g.attacks_met > 0;

export type BranchTotals = Branch & { gens: GenCard[]; resisted: number; attacks: number; lived: number };

export function branchTotals(branches: Branch[], gens: GenCard[]): BranchTotals[] {
  return branches.map((b) => {
    const mine = gens.filter((g) => g.gen >= b.from && g.gen <= b.to);
    return {
      ...b,
      gens: mine,
      resisted: mine.reduce((n, g) => n + g.attacks_resisted, 0),
      attacks: mine.reduce((n, g) => n + g.attacks_met, 0),
      lived: mine.filter((g) => !neverBorn(g)).length,
    };
  });
}

export const sumBy = (totals: BranchTotals[], rules: "v1" | "v2") =>
  totals
    .filter((t) => t.rules === rules)
    .reduce((a, t) => ({ resisted: a.resisted + t.resisted, attacks: a.attacks + t.attacks }), { resisted: 0, attacks: 0 });

export const share = (resisted: number, attacks: number) => (attacks ? `${Math.round((100 * resisted) / attacks)}%` : "n/a");
