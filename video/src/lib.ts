import { Easing, interpolate } from "remotion";
import { FPS } from "./theme";
import { SCRIPT, type SceneScript } from "./script";
import voice from "./voice.json";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
// enters decelerate into rest, exits accelerate away, moves that stay on screen are symmetric
export const out = Easing.bezier(0.16, 1, 0.3, 1);
export const exit = Easing.bezier(0.7, 0, 0.84, 0);
export const inOut = Easing.bezier(0.65, 0, 0.35, 1);
/** A small overshoot, for marks that land: stamps, nodes, dots. Never for text. */
export const back = Easing.bezier(0.34, 1.56, 0.64, 1);
export const lerp = (a: number, b: number, p: number) => a + (b - a) * p;

/** 0 to 1 between two moments (seconds), eased. */
export const prog = (frame: number, from: number, dur: number, easing = out) =>
  interpolate(frame, [from * FPS, (from + dur) * FPS], [0, 1], { ...clamp, easing });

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
const PAD = 0.45; // air after the last word
const LEAD = 0.3; // quiet before the first word
const GAP = 0.22; // quiet between lines; scripts/voice-sarvam.mjs uses the same number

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

// --- the camera: keyframes in seconds; x, y are the world point at the centre of the frame ---
export type Key = { t: number; x: number; y: number; s: number };
export const camAt = (frame: number, keys: Key[]): Key => {
  const t = frame / FPS;
  if (t <= keys[0].t) return keys[0];
  for (let i = 1; i < keys.length; i++) {
    const a = keys[i - 1], b = keys[i];
    if (t <= b.t) {
      const p = inOut((t - a.t) / Math.max(b.t - a.t, 1e-6));
      // zoom is eased in log space so a pull-back feels even
      return { t, x: a.x + (b.x - a.x) * p, y: a.y + (b.y - a.y) * p, s: Math.exp(Math.log(a.s) + (Math.log(b.s) - Math.log(a.s)) * p) };
    }
  }
  return keys[keys.length - 1];
};
/** A fraction of the way through a narration line (0 = its first word, 1 = its last). */
export const within = (s: SceneScript, line: number, f: number) => {
  const l = lineTimes(s)[line];
  return l.from + (l.to - l.from) * f;
};
