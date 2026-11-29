import React from "react";
import { AbsoluteFill, Audio, random, Sequence, staticFile, useCurrentFrame } from "remotion";
import { exit, hasVoice, inOut, lineTimes, out, sceneFrames, starts } from "./lib";
import { SCRIPT, type SceneId, type SceneScript } from "./script";
import { Close } from "./scenes/Close";
import { Docs } from "./scenes/Docs";
import { Hook } from "./scenes/Hook";
import { Instinct } from "./scenes/Instinct";
import { Life } from "./scenes/Life";
import { Built } from "./scenes/Built";
import { Open } from "./scenes/Open";
import { Play } from "./scenes/Play";
import { RedTeam } from "./scenes/RedTeam";
import { Research } from "./scenes/Research";
import { Run } from "./scenes/Run";
import { Title } from "./scenes/Title";
import { Tools } from "./scenes/Tools";
import { Trial } from "./scenes/Trial";
import { Why } from "./scenes/Why";
import { C, F, H, W } from "./theme";
import { Caption, useFonts } from "./ui";

const SCENES: Record<SceneId, React.FC<{ s: SceneScript }>> = {
  hook: Hook, title: Title, why: Why, research: Research, life: Life, trial: Trial, instinct: Instinct, run: Run, redteam: RedTeam, play: Play, tools: Tools, built: Built, open: Open, docs: Docs, close: Close,
};

/**
 * How one scene becomes the next. The film never cuts, and no two neighbouring changes are alike:
 * each is taken from the world of the scene it leads into.
 *   iris    a gilt ring opens from the centre: the seal, for the name
 *   page    the frame turns like a page of the family register
 *   spines  the frame opens in upright slats, like books on a shelf: into the research
 *   pan     the camera swings right: the next thing in a sequence
 *   pixels  the frame comes apart in blocks, as the Sprite just did: into the trial
 *   stamp   the next scene lands like a verdict stamp
 *   doors   two doors close on the gate, and open on what happened next
 *   shutter the frame tears open in uneven bands, left to right: into the scene where I try to break it
 *   tilt    the camera drops: a new chapter
 *   (iris and spines come back once each: the live Courthouse opens like the seal, the open data like shelves)
 *   pull    pull back: stepping away to the whole
 */
type Kind = "iris" | "page" | "spines" | "pan" | "pixels" | "stamp" | "doors" | "shutter" | "tilt" | "pull";
const INTO: Record<SceneId, { kind: Kind; frames: number }> = {
  hook: { kind: "pull", frames: 0 },
  title: { kind: "iris", frames: 20 },
  why: { kind: "page", frames: 24 },
  research: { kind: "spines", frames: 24 },
  life: { kind: "pan", frames: 18 },
  trial: { kind: "pixels", frames: 26 },
  instinct: { kind: "stamp", frames: 13 },
  run: { kind: "doors", frames: 28 },
  redteam: { kind: "shutter", frames: 22 },
  play: { kind: "iris", frames: 22 },
  tools: { kind: "tilt", frames: 18 },
  built: { kind: "pan", frames: 18 },
  open: { kind: "spines", frames: 24 },
  docs: { kind: "page", frames: 24 },
  close: { kind: "pull", frames: 20 },
};
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const SLATS = 14, CELL = 120, GX = W / CELL, GY = H / CELL, BANDS = 9;
/** How far band i of the shutter has torn open: uneven widths, a ragged start. */
const band = (i: number, p: number) => inOut(clamp01((p - 0.35 * random(`sh${i}`)) / 0.65));
const slat = (i: number, p: number) => out(clamp01((p - (i / (SLATS - 1)) * 0.45) / 0.55));
/** How far block j of the pixel change has opened: it runs left to right, raggedly. */
const block = (j: number, p: number) => out(clamp01((p - 0.72 * (0.6 * ((j % GX) / (GX - 1)) + 0.4 * random(`px${j}`))) / 0.24));

type Look = { style: React.CSSProperties; blurX: number; blurY: number };
/** The look of one side of a change at progress p (0 = untouched scene, 1 = fully gone or arrived). */
const side = (kind: Kind, p: number, role: "out" | "in"): Look => {
  const none: Look = { style: {}, blurX: 0, blurY: 0 };
  if (p <= 0 && role === "out") return none;
  if (p >= 1 && role === "in") return none;
  const plain = (style: React.CSSProperties): Look => ({ style, blurX: 0, blurY: 0 });
  const swing = Math.sin(Math.PI * p); // fastest in the middle of a whip
  const e = inOut(p);
  switch (kind) {
    case "pull": {
      const q = role === "out" ? exit(clamp01(p / 0.7)) : out(clamp01((p - 0.3) / 0.7));
      return role === "out"
        ? plain({ opacity: 1 - q, transform: `scale(${1 - 0.3 * q})`, filter: `blur(${q * 14}px)` })
        : plain({ opacity: clamp01(q * 1.5), transform: `scale(${1.3 - 0.3 * q})`, filter: q < 0.98 ? `blur(${(1 - q) * 12}px)` : undefined });
    }
    case "pan":
      return { style: { transform: `translateX(${role === "out" ? -e * W : (1 - e) * W}px)` }, blurX: swing * 46, blurY: 0 };
    case "tilt":
      return { style: { transform: `translateY(${role === "out" ? -e * H : (1 - e) * H}px)` }, blurX: 0, blurY: swing * 34 };
    case "iris":
      return role === "out"
        ? plain({ transform: `scale(${1 - 0.06 * e})`, opacity: 1 - 0.5 * e })
        : plain({ clipPath: `circle(${e * 1150}px at 50% 50%)`, background: C.night });
    case "page":
      // the old scene is the page on top: it turns on its left edge and shows what was under it
      return role === "out"
        ? plain({ background: C.night, transformOrigin: "left center", transform: `perspective(2600px) rotateY(${-e * 97}deg)`, filter: `brightness(${1 - 0.6 * e})`, backfaceVisibility: "hidden", boxShadow: `${40 * e}px 0 80px rgba(0,0,0,${0.6 * swing})` })
        : plain({ transform: `scale(${0.93 + 0.07 * e})`, filter: `brightness(${0.45 + 0.55 * e})` });
    case "spines":
      return role === "out"
        ? plain({ transform: `scale(${1 - 0.04 * e})`, filter: `brightness(${1 - 0.5 * e})` })
        : plain({ background: C.night, clipPath: `path("${Array.from({ length: SLATS }, (_, i) => `M ${(i * W) / SLATS} 0 H ${((i + 1) * W) / SLATS + 1} V ${H * slat(i, p)} H ${(i * W) / SLATS} Z`).join(" ")}")` });
    case "pixels":
      return role === "out"
        ? plain({ transform: `scale(${1 + 0.03 * e})`, filter: `brightness(${1 - 0.35 * e})` })
        : plain({
            background: C.night,
            clipPath: `path("${Array.from({ length: GX * GY }, (_, j) => {
              const f = block(j, p);
              if (f <= 0) return "";
              const cx = (j % GX) * CELL + CELL / 2, cy = Math.floor(j / GX) * CELL + CELL / 2, h = (CELL / 2 + 1) * f;
              return `M ${cx - h} ${cy - h} H ${cx + h} V ${cy + h} H ${cx - h} Z`;
            }).join(" ") || "M 0 0 Z"}")`,
          });
    case "stamp": {
      const q = exit(p);
      return role === "out"
        ? plain({ transform: `scale(${1 - 0.05 * p})`, filter: `brightness(${1 - 0.6 * p})` })
        : plain({ background: C.night, opacity: clamp01(p * 2.5), transform: `scale(${1.75 - 0.75 * q}) rotate(${-3.5 * (1 - q)}deg)` });
    }
    case "doors":
      return plain({ opacity: (role === "out") === p < 0.5 ? 1 : 0 });
    case "shutter": {
      if (role === "out") {
        // the old scene shudders once, as if struck
        const j = Math.sin(p * 40) * 14 * (1 - p);
        return plain({ transform: `translateX(${j}px)`, filter: `brightness(${1 - 0.5 * p})` });
      }
      const h = H / BANDS;
      return plain({ background: C.night, clipPath: `path("${Array.from({ length: BANDS }, (_, i) => `M 0 ${i * h} H ${W * band(i, p)} V ${(i + 1) * h + 1} H 0 Z`).join(" ")}")` });
    }
  }
};

/** What travels with a shape change: the ring of the iris, the edges of the slats, the doors. */
const Edge: React.FC<{ kind: Kind; p: number }> = ({ kind, p }) => {
  if (p <= 0 || p >= 1) return null;
  const e = inOut(p);
  if (kind === "iris") {
    const r = e * 1150;
    return (
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <circle cx={W / 2} cy={H / 2} r={r} fill="none" stroke={C.gilt} strokeWidth={5 * (1 - e) + 1.5} />
        <circle cx={W / 2} cy={H / 2} r={Math.max(0, r - 22)} fill="none" stroke={C.gilt} strokeWidth={1.5} opacity={0.5 * (1 - e)} />
        {Array.from({ length: 24 }, (_, i) => {
          const a = (i / 24) * Math.PI * 2 + e * 0.6, r0 = Math.max(0, r - 40), r1 = Math.max(0, r - 26);
          return <line key={i} x1={W / 2 + r0 * Math.cos(a)} y1={H / 2 + r0 * Math.sin(a)} x2={W / 2 + r1 * Math.cos(a)} y2={H / 2 + r1 * Math.sin(a)} stroke={C.gilt} strokeWidth={2} opacity={0.7 * (1 - e)} />;
        })}
      </svg>
    );
  }
  if (kind === "spines")
    return (
      <>
        {Array.from({ length: SLATS }, (_, i) => {
          const f = slat(i, p);
          return f > 0 && f < 1 ? <div key={i} style={{ position: "absolute", left: (i * W) / SLATS, width: W / SLATS, top: H * f - 2, height: 4, background: C.gilt }} /> : null;
        })}
      </>
    );
  if (kind === "shutter")
    return (
      <>
        {Array.from({ length: BANDS }, (_, i) => {
          const f = band(i, p);
          return f > 0 && f < 1 ? <div key={i} style={{ position: "absolute", top: (i * H) / BANDS, height: H / BANDS, left: W * f - 3, width: 6, background: C.verdict }} /> : null;
        })}
      </>
    );
  if (kind === "doors") {
    const shut = p < 0.5 ? inOut(p / 0.5) : 1 - inOut((p - 0.5) / 0.5);
    return (
      <>
        {[0, 1].map((k) => (
          <div key={k} style={{ position: "absolute", top: 0, bottom: 0, width: W / 2 + 4, background: C.night2, [k ? "right" : "left"]: -(1 - shut) * (W / 2 + 4), [k ? "borderLeft" : "borderRight"]: `5px solid ${C.gilt}` }} />
        ))}
        <i style={{ position: "absolute", left: W / 2 - 22, top: H / 2 - 22, width: 44, height: 44, background: C.gilt, transform: `rotate(45deg) scale(${Math.max(0, shut * 2 - 1)})` }} />
      </>
    );
  }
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

/** Which scene is on top while two overlap: the new one, except in a page turn, where the old page lies over it. */
const Z = SCRIPT.reduce<number[]>((z, sc, k) => [...z, k === 0 ? 100 : z[k - 1] + (INTO[sc.id].kind === "page" ? -1 : 1)], []);

/** Draws above both scenes while a shape change is in flight. */
const EdgeSlot: React.FC<{ kind: Kind; frames: number }> = ({ kind, frames }) => <Edge kind={kind} p={clamp01(useCurrentFrame() / frames)} />;

export const Launch: React.FC<{ music?: boolean }> = ({ music = true }) => {
  useFonts();
  return (
    <AbsoluteFill style={{ background: C.night, color: C.moon, fontFamily: F.sans }}>
      {SCRIPT.map((s, k) => {
        const next = SCRIPT[k + 1] ? INTO[SCRIPT[k + 1].id].frames : 0;
        return (
          <Sequence key={s.id} from={starts[k]} durationInFrames={sceneFrames(s) + next} name={s.id} style={{ zIndex: Z[k] }}>
            <Slot s={s} frames={sceneFrames(s)} index={k} />
          </Sequence>
        );
      })}
      {SCRIPT.map((s, k) =>
        ["iris", "spines", "doors", "shutter"].includes(INTO[s.id].kind) ? (
          <Sequence key={s.id} from={starts[k]} durationInFrames={INTO[s.id].frames} name={`${s.id} edge`} style={{ zIndex: 500 }}>
            <EdgeSlot kind={INTO[s.id].kind} frames={INTO[s.id].frames} />
          </Sequence>
        ) : null,
      )}
      {SCRIPT.map((s, k) => (
        <Sequence key={s.id} from={starts[k]} durationInFrames={sceneFrames(s)} name={`${s.id} caption`} style={{ zIndex: 600 }}>
          <Caption lines={lineTimes(s)} />
        </Sequence>
      ))}
      {music ? <Audio src={staticFile("score.m4a")} /> : null}
    </AbsoluteFill>
  );
};
