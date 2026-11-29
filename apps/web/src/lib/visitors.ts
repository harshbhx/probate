// Visitor lives (judge play) are kept apart from the recorded run. These are the words the site uses for both.
import type { Summary } from "./api";

export const VISITOR_HEADING = "Visitor lives (judge play)";
export const VISITOR_NOTE = "Visitor lives (judge play): not part of the recorded run or the dataset.";

/** "49 recorded generations", plus ", 2 visitor lives" only when there are some. */
export function runSize(s: Pick<Summary, "counts">): string {
  const rec = s.counts.recorded_generations ?? s.counts.generations;
  const n = s.counts.visitor_lives ?? 0;
  const base = `${rec} recorded ${rec === 1 ? "generation" : "generations"}`;
  return n > 0 ? `${base} and ${n} visitor ${n === 1 ? "life" : "lives"}` : base;
}

/** Same, for a sentence about the record itself: visitor lives are named as not part of it. */
export function visitorNote(s: Pick<Summary, "counts">): string | null {
  const n = s.counts.visitor_lives ?? 0;
  return n > 0 ? `${n} visitor ${n === 1 ? "life" : "lives"} (judge play) not counted` : null;
}
