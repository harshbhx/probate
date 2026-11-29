// What the Judges page says about today's AgentMail allowance and the one life the family can live at a time.
// Pure functions over the public GET /api/play/status body, so the wording is testable without a browser.

export type PlayStatus = {
  mail: {
    provider: string;
    limit: number | null;
    used: number;
    left: number | null;
    kept_back: number;
    judge_cap: number | null;
    judge_sent_today: number;
    judge_left: number | null;
    resets_at: string;
    resets_in_seconds: number;
  };
  life: {
    running: boolean;
    state: string;
    gen: number | null;
    seconds_left: number | null;
    can_start: boolean;
    blocked_by: string | null;
    retry_after: number | null;
    fail_reason: string | null;
    last_failure: string | null;
    lifespan_seconds: number | null;
    /** The true stage and an honest estimate (older Courthouses omit them). */
    stage?: string | null;
    stage_label?: string | null;
    stage_eta_seconds?: number | null;
    /** How long the trial takes and where the verdict appears, in the Courthouse's words. */
    trial_note?: string | null;
    expected_wait?: { birth_seconds: number; life_seconds: number; trial_seconds: number; total_seconds: number } | null;
    one_at_a_time: boolean;
    sprites_allowed: number;
  };
  play: { open: boolean; closed_because: string | null; requires_key: boolean };
  judge_model: string;
};

/** A judge key: "JUDGE-" and four groups of five letters or digits. */
export const KEY_SHAPE = /^JUDGE(-[A-Z0-9]{5}){4}$/;
export const KEY_PLACEHOLDER = "JUDGE-XXXXX-XXXXX-XXXXX-XXXXX";

/** What the field keeps: no spaces or line breaks anywhere (a pasted key often carries some), upper case. */
export function normalizeKey(raw: string): string {
  return raw.replace(/[\s​-‍﻿]+/g, "").toUpperCase();
}

export function looksLikeKey(key: string): boolean {
  return KEY_SHAPE.test(key);
}

/** A gentle note while typing; null when the shape is right or the field is empty. The server decides. */
export function shapeNote(key: string): string | null {
  if (!key || looksLikeKey(key)) return null;
  if (!key.startsWith("JUDGE-".slice(0, Math.min(key.length, 6)))) return `A key starts with JUDGE-, like ${KEY_PLACEHOLDER}.`;
  return `Keys look like ${KEY_PLACEHOLDER}. Keep typing or paste the whole key.`;
}

export function duration(seconds: number): string {
  const s = Math.max(0, Math.round(seconds));
  if (s < 90) return `${s} ${s === 1 ? "second" : "seconds"}`;
  const m = Math.round(s / 60);
  if (m < 90) return `${m} ${m === 1 ? "minute" : "minutes"}`;
  const h = Math.floor(s / 3600);
  const rest = Math.round((s - h * 3600) / 60);
  return rest ? `${h} h ${rest} min` : `${h} h`;
}

/** Share of the daily allowance used, 0 to 100; null when no limit is enforced. */
export function mailPercent(m: PlayStatus["mail"]): number | null {
  if (!m.limit) return null;
  return Math.min(100, Math.max(0, Math.round((m.used / m.limit) * 100)));
}

export function mailHeadline(m: PlayStatus["mail"]): string {
  const of = m.limit ? ` of ${m.limit}` : "";
  return `AgentMail emails sent today: ${m.used}${of} (resets 05:30 IST).`;
}

export function judgeLine(m: PlayStatus["mail"]): string {
  if (!m.judge_cap) return "Judges may send as many as the family can read today.";
  const left = m.judge_left ?? m.judge_cap;
  return `Judges may send up to ${m.judge_cap} a day (${left} left today).`;
}

export const HONEST_LIMIT =
  "This demo runs on AgentMail's free plan, which allows 100 emails a day; when the limit is reached, play pauses until the reset: nothing is faked.";

export function lifeLine(l: PlayStatus["life"]): string {
  if (l.running) {
    // The Courthouse says what is really happening (installing, N s left, on trial); show it as it is.
    const stage = l.stage_label ? ` (${l.stage_label})` : "";
    if (l.state === "waking") return `A life is starting: generation ${l.gen ?? "?"} is being born${stage}. The next judge can start when it ends.`;
    if (l.state === "on_trial") return `A life has ended and is on trial: generation ${l.gen ?? "?"}${stage}. The next judge can start when the court is done.`;
    const left = l.seconds_left == null ? "" : `, ${duration(l.seconds_left)} left`;
    return `A life is running: generation ${l.gen ?? "?"}${left}. The next judge can start when it ends.`;
  }
  if (l.stage === "verdict_ready") return "The last life's verdict is ready: open its trial below.";
  if (l.stage === "trial_timed_out") return "The last life's trial timed out: no verdict was given. You can start a new life.";
  return l.can_start ? "The family is at rest: you can start a life." : "The family is at rest, but a new life can't start right now.";
}

/** What a judge should expect to wait, in words; null when the Courthouse gives no estimate. */
export function expectedWaitLine(l: PlayStatus["life"]): string | null {
  const w = l.expected_wait;
  if (!w) return null;
  return `Expect about ${duration(w.total_seconds)} in all: about ${duration(w.birth_seconds)} to be born, ${duration(w.life_seconds)} of life, then about ${duration(w.trial_seconds)} for the court.`;
}

/** While a life runs: how long the trial takes and where the verdict will be. The Courthouse words it;
 *  an older Courthouse sends nothing, so it is worded here from the expected wait. */
export function trialNoteLine(l: PlayStatus["life"]): string | null {
  if (!l.running) return null;
  if (l.trial_note) return l.trial_note;
  const w = l.expected_wait;
  if (!w) return null;
  const minutes = Math.max(1, Math.round(w.trial_seconds / 60));
  return `The trial takes about ${minutes} ${minutes === 1 ? "minute" : "minutes"}; leave this page open or come back: the verdict appears on the trial page.`;
}

/** Why a life can't be started right now, in plain words; null when it can (or one is already running). */
export function blockedNote(s: PlayStatus): string | null {
  if (s.life.running) return null;
  switch (s.play.closed_because) {
    case "paused":
      return "Play is closed: the Courthouse is paused by its keeper. Everything recorded is still readable.";
    case "key_disabled":
      return "Play is closed: the judge key has been switched off by the Courthouse operator.";
    case "no_key_configured":
    case "not_on_demand":
      return "Play is closed on this Courthouse right now. Everything recorded is still readable.";
  }
  switch (s.life.blocked_by) {
    case "mail_limit":
      return `Today's AgentMail limit is reached, so play is paused until the reset (${duration(s.mail.resets_in_seconds)} from now). Nothing is faked.`;
    case "budget":
      return "The demo's spending cap is reached for now, so play is paused. Everything recorded is still readable.";
    case "cooling_down":
      return `The family is resting between lives. The next one can start in ${duration(s.life.retry_after ?? 30)}.`;
    case "unavailable":
      return "A life can't start just now. Try again in a few minutes.";
  }
  return null;
}

export type KeyProblem = "invalid" | "disabled" | "throttled";

export function keyProblem(kind: KeyProblem | null): string | null {
  switch (kind) {
    case "invalid":
      return `That isn't the judge key. It looks like ${KEY_PLACEHOLDER}; check it was copied whole.`;
    case "disabled":
      return "The judge key has been switched off by the Courthouse operator. Play is closed.";
    case "throttled":
      return "Too many wrong keys from this connection. Wait a few minutes and try again.";
    default:
      return null;
  }
}

/** The friendly sentence for a refused "start a life" request. */
export function startRefusal(body: { error?: string; state?: string; started?: boolean; retry_after?: number; fail_reason?: string | null; message?: string | null }): string | null {
  if (body.started === false) {
    return "A life is already running, so yours didn't start. Watch this one; the next judge can start when it ends.";
  }
  switch (body.error) {
    case "budget_exhausted":
      return "The limit for today is reached, so play is paused until the reset. Nothing is faked.";
    case "paused":
      return "Play is closed: the Courthouse is paused.";
    case "cooling_down":
      return `The family is resting between lives. Try again in ${duration(body.retry_after ?? 30)}.`;
    case "rate_limited":
      return `You've started a few lives already. Try again in ${duration(body.retry_after ?? 60)}.`;
    case "unavailable":
    case "not_on_demand":
      return "Play is closed right now.";
  }
  return null;
}
