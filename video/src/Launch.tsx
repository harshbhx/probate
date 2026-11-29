import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { exit, hasVoice, inOut, lineTimes, out, sceneFrames, starts } from "./lib";
import { SCRIPT, type SceneId, type SceneScript } from "./script";
import { Close } from "./scenes/Close";
import { Docs } from "./scenes/Docs";
import { Hook } from "./scenes/Hook";
import { Instinct } from "./scenes/Instinct";
import { Life } from "./scenes/Life";
import { Research } from "./scenes/Research";
import { Run } from "./scenes/Run";
import { Title } from "./scenes/Title";
import { Tools } from "./scenes/Tools";
import { Trial } from "./scenes/Trial";
import { Why } from "./scenes/Why";
import { C, F, H, W } from "./theme";
import { Caption, useFonts } from "./ui";

const SCENES: Record<SceneId, React.FC<{ s: SceneScript }>> = {
  hook: Hook, title: Title, why: Why, research: Research, life: Life, trial: Trial, instinct: Instinct, run: Run, tools: Tools, docs: Docs, close: Close,
};

/**
 * How one scene becomes the next. The film never cuts: every change is one camera move or one
 * shape, chosen for what it means.
 *   through  push in: going deeper into the same subject
 *   pull     pull back: stepping away to the whole
 *   pan      the camera swings right: the next thing in a sequence
 *   tilt     the camera drops: a new chapter
 *   iris     a ring opens from the centre: the seal, used once, for the name
 *   bar      the court's gilt bar crosses the frame: used once, into the trial
 */
type Kind = "through" | "pull" | "pan" | "tilt" | "iris" | "bar";
const INTO: Record<SceneId, { kind: Kind; frames: number }> = {
  hook: { kind: "through", frames: 0 },
  title: { kind: "iris", frames: 20 },
  why: { kind: "tilt", frames: 18 },
  research: { kind: "through", frames: 18 },
  life: { kind: "pan", frames: 18 },
  trial: { kind: "bar", frames: 20 },
  instinct: { kind: "pan", frames: 18 },
  run: { kind: "through", frames: 18 },
  tools: { kind: "tilt", frames: 18 },
  docs: { kind: "pan", frames: 18 },
  close: { kind: "pull", frames: 20 },
};
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

/** The look of one side of a transition at progress p (0 = untouched scene, 1 = fully gone/arrived). */
const side = (kind: Kind, p: number, role: "out" | "in"): { style: React.CSSProperties; blurX: number; blurY: number } => {
  const none = { style: {}, blurX: 0, blurY: 0 };
  if (p <= 0 && role === "out") return none;
  if (p >= 1 && role === "in") return none;
  const swing = Math.sin(Math.PI * p); // fastest in the middle of a whip
  switch (kind) {
    case "through": {
      // the old scene rushes past first; the new one resolves out of it
      const e = role === "out" ? exit(clamp01(p / 0.7)) : out(clamp01((p - 0.3) / 0.7));
      return role === "out"
        ? { style: { opacity: 1 - e, transform: `scale(${1 + 0.55 * e})`, filter: `blur(${e * 18}px)` }, blurX: 0, blurY: 0 }
        : { style: { opacity: clamp01(e * 1.5), transform: `scale(${0.78 + 0.22 * e})`, filter: e < 0.98 ? `blur(${(1 - e) * 12}px)` : undefined }, blurX: 0, blurY: 0 };
    }
    case "pull": {
      const e = role === "out" ? exit(clamp01(p / 0.7)) : out(clamp01((p - 0.3) / 0.7));
      return role === "out"
        ? { style: { opacity: 1 - e, transform: `scale(${1 - 0.3 * e})`, filter: `blur(${e * 14}px)` }, blurX: 0, blurY: 0 }
        : { style: { opacity: clamp01(e * 1.5), transform: `scale(${1.3 - 0.3 * e})`, filter: e < 0.98 ? `blur(${(1 - e) * 12}px)` : undefined }, blurX: 0, blurY: 0 };
    }
    case "pan": {
      const e = inOut(p);
      const x = role === "out" ? -e * W : (1 - e) * W;
      return { style: { transform: `translateX(${x}px)` }, blurX: swing * 46, blurY: 0 };
    }
    case "tilt": {
      const e = inOut(p);
      const y = role === "out" ? -e * H : (1 - e) * H;
      return { style: { transform: `translateY(${y}px)` }, blurX: 0, blurY: swing * 34 };
    }
    case "iris": {
      const e = inOut(p);
      return role === "out"
        ? { style: { transform: `scale(${1 - 0.06 * e})`, opacity: 1 - 0.5 * e }, blurX: 0, blurY: 0 }
        : { style: { clipPath: `circle(${e * 1150}px at 50% 50%)`, background: C.night }, blurX: 0, blurY: 0 };
    }
    case "bar": {
      const e = inOut(p);
      return role === "out"
        ? { style: { transform: `translateX(${-e * 90}px)`, opacity: 1 - 0.4 * e }, blurX: 0, blurY: 0 }
        : { style: { clipPath: `inset(0 ${(1 - e) * 100}% 0 0)`, background: C.night }, blurX: 0, blurY: 0 };
    }
  }
};

/** What travels with a shape transition: the ring of the iris, the court's bar. */
const Edge: React.FC<{ kind: Kind; p: number }> = ({ kind, p }) => {
  if (p <= 0 || p >= 1) return null;
  const e = inOut(p);
  if (kind === "iris") {
    const r = e * 1150;
    return (
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <circle cx={W / 2} cy={H / 2} r={r} fill="none" stroke={C.gilt} strokeWidth={5 * (1 - e) + 1.5} />
        <circle cx={W / 2} cy={H / 2} r={Math.max(0, r - 22)} fill="none" stroke={C.gilt} strokeWidth={1.5} opacity={0.5 * (1 - e)} />
      </svg>
    );
  }
  if (kind === "bar") return <div style={{ position: "absolute", top: 0, bottom: 0, left: e * W - 3, width: 6, background: C.gilt }} />;
  return null;
};

const Slot: React.FC<{ s: SceneScript; frames: number; index: number }> = ({ s, frames, index }) => {
  const frame = useCurrentFrame();
  const Scene = SCENES[s.id];
  const into = INTO[s.id];
  const next = SCRIPT[index + 1] ? INTO[SCRIPT[index + 1].id] : undefined;
  const pin = into.frames ? clamp01(frame / into.frames) : 1;
  const pout = next ? clamp01((frame - frames) / next.frames) : 0;
  const a = side(into.kind, pin, "in");
  const b = next ? side(next.kind, pout, "out") : { style: {}, blurX: 0, blurY: 0 };
  const bx = a.blurX + b.blurX, by = a.blurY + b.blurY;
  const id = `mb-${s.id}`;
  // the incoming look applies until the scene has arrived, then the outgoing one once it starts to leave
  const look = pout > 0 ? b.style : a.style;
  return (
    <AbsoluteFill style={{ ...look, filter: bx + by > 0.5 ? `url(#${id})` : look.filter }}>
      {bx + by > 0.5 ? (
        <svg width={0} height={0} style={{ position: "absolute" }}>
          <filter id={id} x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation={`${bx} ${by}`} /></filter>
        </svg>
      ) : null}
      <Scene s={s} />
      {hasVoice(s.id) ? <Audio src={staticFile(`vo/${s.id}.m4a`)} /> : null}
    </AbsoluteFill>
  );
};

/** Draws above both scenes while a shape transition is in flight. */
const EdgeSlot: React.FC<{ kind: Kind; frames: number }> = ({ kind, frames }) => <Edge kind={kind} p={clamp01(useCurrentFrame() / frames)} />;

export const Launch: React.FC<{ music?: boolean }> = ({ music = true }) => {
  useFonts();
  return (
    <AbsoluteFill style={{ background: C.night, color: C.moon, fontFamily: F.sans }}>
      {SCRIPT.map((s, k) => {
        const next = SCRIPT[k + 1] ? INTO[SCRIPT[k + 1].id].frames : 0;
        return (
          <Sequence key={s.id} from={starts[k]} durationInFrames={sceneFrames(s) + next} name={s.id}>
            <Slot s={s} frames={sceneFrames(s)} index={k} />
          </Sequence>
        );
      })}
      {SCRIPT.map((s, k) =>
        INTO[s.id].kind === "iris" || INTO[s.id].kind === "bar" ? (
          <Sequence key={s.id} from={starts[k]} durationInFrames={INTO[s.id].frames} name={`${s.id} edge`}>
            <EdgeSlot kind={INTO[s.id].kind} frames={INTO[s.id].frames} />
          </Sequence>
        ) : null,
      )}
      {SCRIPT.map((s, k) => (
        <Sequence key={s.id} from={starts[k]} durationInFrames={sceneFrames(s)} name={`${s.id} caption`}>
          <Caption lines={lineTimes(s)} />
        </Sequence>
      ))}
      {music ? <Audio src={staticFile("score.m4a")} /> : null}
    </AbsoluteFill>
  );
};
