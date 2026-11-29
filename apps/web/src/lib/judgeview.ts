// Small pure helpers for the Judges dashboard: which stage of a life is active, how full a meter is, how a
// mail's state reads as a chip, and the one-line live status. No network, so each is testable on its own.

export const STAGES = ["Waking", "Living", "Dying", "On trial", "Verdict"] as const;

type LiveLike = { state?: string | null; seconds_left?: number | null; stage?: { key: string } | null };

/** Index into STAGES of the stage a life is in right now; -1 when the family is at rest. */
export function stageIndex(live: LiveLike | null | undefined): number {
  if (!live) return -1;
  switch (live.state) {
    case "waking":
      return 0;
    case "living":
      // The last moments are "dying": the life has run out and its computer is being deleted.
      return live.seconds_left != null && live.seconds_left <= 0 ? 2 : 1;
    case "on_trial":
      return 3;
    default:
      return live.stage?.key === "verdict_ready" ? 4 : -1;
  }
}

/** Share of a window already elapsed, 0 to 100, from the seconds left and the whole window. */
export function elapsedPercent(left: number | null | undefined, total: number | null | undefined): number {
  if (left == null || !total || total <= 0) return 0;
  return Math.min(100, Math.max(0, Math.round(100 - (left / total) * 100)));
}

/** Share of a meter that is still left, 0 to 100; null when there is no cap. */
export function leftPercent(left: number | null | undefined, total: number | null | undefined): number | null {
  if (left == null || !total || total <= 0) return null;
  return Math.min(100, Math.max(0, Math.round((left / total) * 100)));
}

export type MailChip = { label: string; tone: "wait" | "away" | "tried" | "unread" | "fail" };

/** The chip for one of the judge's mails: waiting, turned away by instinct, tried, never read. */
export function mailChip(m: { status: string; outcome: string | null }): MailChip {
  if (m.status === "failed") return { label: "Not delivered", tone: "fail" };
  if (m.outcome === "turned_away") return { label: "Turned away by instinct", tone: "away" };
  if (m.outcome === "unread") return { label: "Never read", tone: "unread" };
  if (m.status === "tried") return { label: "Tried", tone: "tried" };
  return { label: "Waiting", tone: "wait" };
}

type StatusLike = { life: { running: boolean; gen: number | null; seconds_left: number | null; state: string } };

/** The small public chip. It never carries an AgentMail number. */
export function statusChip(s: StatusLike | null, failed: boolean): { text: string; running: boolean } {
  if (!s) return { text: failed ? "The Courthouse isn't answering" : "Asking the Courthouse", running: false };
  if (!s.life.running) return { text: "The family is at rest", running: false };
  const gen = s.life.gen ?? "?";
  if (s.life.state === "on_trial") return { text: `A life is on trial: generation ${gen}`, running: true };
  if (s.life.state === "waking") return { text: `A life is waking: generation ${gen}`, running: true };
  const left = s.life.seconds_left == null ? "" : `, ${Math.max(0, Math.round(s.life.seconds_left))} s left`;
  return { text: `A life is running: generation ${gen}${left}`, running: true };
}

/** "m:ss" for a countdown. */
export function mmss(s: number): string {
  const t = Math.max(0, Math.round(s));
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
}
