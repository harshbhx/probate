// The narration, scene by scene. One source for the voice-over (scripts/voice-sarvam.mjs reads
// this file's JSON twin, script.json), the captions and the scene lengths.
//
// Every number is from dataset release beta-3 and is recomputed by scripts/verify_real_run.py.
// Nothing here says a generation was "fooled" or that Jev judged anything: the data shows neither.
import data from "./script.json";

export type SceneId =
  | "hook" | "title" | "why" | "research" | "life" | "trial" | "instinct" | "run" | "redteam" | "play" | "tools" | "built" | "open" | "docs" | "close";

export interface SceneScript {
  id: SceneId;
  /** Narration, one caption per entry. */
  vo: string[];
  /** Seconds the pictures need even with no narration. */
  min: number;
  /** Speaking pace for this scene, when it differs from the film's. */
  pace?: number;
  /** Who says each line: a role in the cast (script.json "voice.cast"); Harsh when missing. */
  who?: string[];
}

export const SCRIPT = data.scenes as SceneScript[];
