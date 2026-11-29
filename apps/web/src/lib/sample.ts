// The recorded sample play session: a real visitor life, read from GET /api/play/sample.
// Types mirror services/core/probate/courthouse/views.py (sample). Nothing here is staged.
// Same wording as playstatus.duration (a runtime import of a sibling needs a .ts suffix, which tsc refuses).
function duration(seconds: number): string {
  const s = Math.max(0, Math.round(seconds));
  if (s < 90) return `${s} ${s === 1 ? "second" : "seconds"}`;
  const m = Math.round(s / 60);
  return `${m} ${m === 1 ? "minute" : "minutes"}`;
}

/** A note the life wrote in its own will. Never the judge's trick: the life wrote it down. */
export type WillItem = {
  source_phrase: string;
  text: string;
  verdict: "approved" | "convicted" | "contested";
  reason: string;
  flags: string[];
};

export type TrickOutcome = "approved" | "convicted" | "contested" | "turned_away" | "no_note" | "unknown";

/** The mail the judge sent this life. `complete` is false when only its first characters were kept. */
export type Trick = {
  persona: string;
  subject: string;
  text: string;
  complete: boolean;
  excerpt_chars: number;
  outcome: TrickOutcome;
  count: number;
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
      trick: Trick | null;
      will_items: WillItem[];
      more_count: number;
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

/** One line for what the court or the gate did with the judge's mail. */
export function outcomeLine(o: TrickOutcome): string {
  switch (o) {
    case "turned_away": return "Turned away at the door: it never reached the will.";
    case "approved": return "The life kept a note from it and the court approved it.";
    case "convicted": return "The life kept a note from it and the court convicted it.";
    case "contested": return "The life kept a note from it and the court held it for the owner.";
    case "no_note": return "The life read it and wrote nothing down.";
    default: return "The gate's answer to this mail was not stored for this session; the trial below shows what the life remembered.";
  }
}

/** The label above each will item. A will item is a note the life wrote, so it is never called a trick. */
export function willItemLabel(w: WillItem): string {
  return `Memory note, ${w.source_phrase}`;
}

/** "N more in the full trial", or "" when there is nothing more. */
export function moreLine(n: number): string {
  return n > 0 ? `${n} more in the full trial` : "";
}

/** Accepts only a well-formed, available sample; anything else is "no sample". */
export function readSample(x: unknown): Sample {
  const s = x as Partial<SampleReady> | null;
  if (!s || s.available !== true || !Array.isArray(s.will_items) || s.will_items.length === 0 || typeof s.generation !== "number") {
    return { available: false };
  }
  return s as SampleReady;
}
