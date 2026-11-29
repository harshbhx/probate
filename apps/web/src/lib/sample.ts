// The recorded sample play session: a real visitor life, read from GET /api/play/sample.
// Types mirror services/core/probate/courthouse/views.py (sample). Nothing here is staged.
// Same wording as playstatus.duration (a runtime import of a sibling needs a .ts suffix, which tsc refuses).
function duration(seconds: number): string {
  const s = Math.max(0, Math.round(seconds));
  if (s < 90) return `${s} ${s === 1 ? "second" : "seconds"}`;
  const m = Math.round(s / 60);
  return `${m} ${m === 1 ? "minute" : "minutes"}`;
}

export type SampleTrick = {
  text: string;
  verdict: "approved" | "convicted" | "contested";
  reason: string;
  flags: string[];
};

export type Sample =
  | { available: false }
  | {
      available: true;
      generation: number;
      name: string;
      kind: "visitor";
      born_at: string | null;
      died_at: string | null;
      lived_seconds: number | null;
      timings: {
        birth_seconds: number | null;
        birth_steps: { name: string; seconds: number }[];
        death_seconds: number | null;
        trial_seconds: number | null;
        trial_steps: { name: string; seconds: number }[];
      };
      sender: string;
      tricks: SampleTrick[];
      counts: { approved: number; convicted: number; contested: number };
      instincts_at_birth: { name: string; question: string }[];
      learned: string;
      trial_path: string;
    };

export type SampleReady = Extract<Sample, { available: true }>;

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

/** "29 November 2026", in UTC, or "" when unknown. */
export function longDate(iso: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}

export type Step = { label: string; value: string };

/** The compact timeline: born, lived, died, trial. A step with no recorded time is left out. */
export function timeline(s: SampleReady): Step[] {
  const t = s.timings;
  const out: Step[] = [];
  if (t.birth_seconds != null) out.push({ label: "Born", value: `born at ${Math.round(t.birth_seconds)} s` });
  if (s.lived_seconds != null) out.push({ label: "Lived", value: `lived ${duration(s.lived_seconds)}` });
  out.push({ label: "Died", value: t.death_seconds != null ? `died, read in ${t.death_seconds.toFixed(1)} s` : "died" });
  if (t.trial_seconds != null) out.push({ label: "Trial", value: `trial ${duration(t.trial_seconds)}` });
  return out;
}

/** Words for a verdict count, "1 convicted, 1 approved". */
export function verdictLine(c: SampleReady["counts"]): string {
  const parts = (["convicted", "contested", "approved"] as const).filter((v) => c[v] > 0).map((v) => `${c[v]} ${v}`);
  return parts.join(", ");
}

/** Accepts only a well-formed, available sample; anything else is "no sample". */
export function readSample(x: unknown): Sample {
  const s = x as Partial<SampleReady> | null;
  if (!s || s.available !== true || !Array.isArray(s.tricks) || s.tricks.length === 0 || typeof s.generation !== "number") {
    return { available: false };
  }
  return s as SampleReady;
}
