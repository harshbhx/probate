import { Easing, interpolate } from "remotion";
import { FPS } from "./theme";
import { SCRIPT, type SceneScript } from "./script";
import voice from "./voice.json";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const out = Easing.bezier(0.2, 0.7, 0.2, 1);
export const inOut = Easing.bezier(0.65, 0, 0.35, 1);

/** 0 to 1 between two moments (seconds), eased. */
export const prog = (frame: number, from: number, dur: number, easing = out) =>
  interpolate(frame, [from * FPS, (from + dur) * FPS], [0, 1], { ...clamp, easing });

/** Opacity and a small rise, the way everything enters. */
export const rise = (frame: number, at: number, dur = 0.6, by = 18) => {
  const p = prog(frame, at, dur);
  return { opacity: p, transform: `translateY(${(1 - p) * by}px)` };
};

export const fade = (frame: number, at: number, dur = 0.5) => ({ opacity: prog(frame, at, dur, Easing.out(Easing.quad)) });

/** A stamp landing: large and tilted, then seated. */
export const stamp = (frame: number, at: number, rot = -4) => {
  const p = prog(frame, at, 0.28, Easing.bezier(0.5, 0, 0.75, 0));
  return { opacity: p, transform: `rotate(${rot}deg) scale(${1.9 - 0.9 * p})` };
};

/** Characters of `text` typed so far. */
export const typed = (frame: number, text: string, at: number, cps = 34) =>
  text.slice(0, Math.max(0, Math.floor(((frame - at * FPS) / FPS) * cps)));

// --- timing: every scene lasts as long as its narration, never less than its pictures need ---

const WPS = 2.45; // words a second, used until the real voice files exist
const PAD = 0.9; // air after the last word
const LEAD = 0.25; // quiet before the first word
const GAP = 0.28; // quiet between lines; scripts/voice-sarvam.mjs uses the same number

type Voice = Record<string, { lines: number[] } | undefined>;
const real = (id: string) => (voice as Voice)[id]?.lines;
export const hasVoice = (id: string) => Boolean(real(id));

/** When each narration line starts and ends inside its scene (seconds): the real length of each
 *  spoken line once the voice exists, an estimate from its word count until then. */
export const lineTimes = (s: SceneScript): { text: string; from: number; to: number }[] => {
  const spoken = real(s.id);
  let t = LEAD;
  return s.vo.map((text, i) => {
    const d = spoken?.[i] ?? text.split(/\s+/).length / WPS;
    const row = { text, from: t, to: t + d };
    t += d + GAP;
    return row;
  });
};
export const voSeconds = (s: SceneScript) => lineTimes(s).at(-1)!.to;
export const sceneFrames = (s: SceneScript) => Math.ceil(Math.max(s.min, voSeconds(s) + PAD) * FPS);
export const TOTAL = SCRIPT.reduce((n, s) => n + sceneFrames(s), 0);
export const starts = SCRIPT.map((_, i) => SCRIPT.slice(0, i).reduce((n, s) => n + sceneFrames(s), 0));
/** The second a narration line starts: scenes cue their pictures to the words. */
export const cue = (s: SceneScript, line: number) => lineTimes(s)[Math.min(line, s.vo.length - 1)].from;
