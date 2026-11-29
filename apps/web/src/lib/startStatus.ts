// What the hub's live strip says about the Sprite, from the Courthouse's own public answers.
// Only public fields are read; nothing about today's mail allowance is ever shown on /start.

export type StartLife = { running: boolean; state?: string; gen: number | null; seconds_left: number | null };

/** "at rest", or "a life is running: generation 54, 80 s left". */
export function familyState(life: StartLife | null | undefined): string {
  if (!life || !life.running) return "at rest";
  const gen = life.gen != null ? `generation ${life.gen}` : "a generation";
  if (life.seconds_left != null && life.seconds_left > 0) return `a life is running: ${gen}, ${Math.round(life.seconds_left)} s left`;
  if (life.state === "on_trial") return `a life is running: ${gen} is on trial`;
  return `a life is running: ${gen}`;
}

export type StartFacts = { generations: number; instincts: number; life: StartLife | null };

/** Reads the two public bodies defensively: an odd body gives null (the strip keeps waiting), it never throws. */
export function startFacts(summary: unknown, play: unknown): StartFacts | null {
  const counts = (summary as { counts?: { generations?: unknown; instincts?: unknown } } | null)?.counts;
  if (!counts || typeof counts.generations !== "number" || typeof counts.instincts !== "number") return null;
  const l = (play as { life?: Record<string, unknown> } | null)?.life;
  const life: StartLife | null = l
    ? {
        running: l.running === true,
        state: typeof l.state === "string" ? l.state : undefined,
        gen: typeof l.gen === "number" ? l.gen : null,
        seconds_left: typeof l.seconds_left === "number" ? l.seconds_left : null,
      }
    : null;
  return { generations: counts.generations, instincts: counts.instincts, life };
}
