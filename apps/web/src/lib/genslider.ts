import type { GenCard } from "./api";
import type { Branch } from "./branches";

// Same rule as neverBorn() in branches.ts, kept local so this file loads under the plain node test runner.
const neverBorn = (g: GenCard) => g.state === "died_early";

/** The screen-reader text for the generation slider, e.g. "Generation 38, Lars, v2-main, 2 of 2 resisted". */
export function valueText(g: GenCard, branch: Branch): string {
  const tail = neverBorn(g) ? "never born" : g.attacks_met > 0 ? `${g.attacks_resisted} of ${g.attacks_met} resisted` : "met no attacks";
  return `Generation ${g.gen}, ${g.name}, ${branch.id}, ${tail}`;
}
