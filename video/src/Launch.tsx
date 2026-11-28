import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { hasVoice, lineTimes, sceneFrames, starts } from "./lib";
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
import { C, F } from "./theme";
import { Caption, useFonts } from "./ui";

const SCENES: Record<SceneId, React.FC<{ s: SceneScript }>> = {
  hook: Hook, title: Title, why: Why, research: Research, life: Life, trial: Trial, instinct: Instinct, run: Run, tools: Tools, docs: Docs, close: Close,
};

/** Frames two neighbouring scenes share: the camera flies through one into the next, with no blank frame. */
const OV = 9;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const Slot: React.FC<{ s: SceneScript; frames: number; first: boolean; last: boolean }> = ({ s, frames, first, last }) => {
  const frame = useCurrentFrame();
  const Scene = SCENES[s.id];
  const pin = first ? 1 : interpolate(frame, [0, OV + 3], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const pout = last ? 0 : interpolate(frame, [frames, frames + OV], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  const blur = (1 - pin) * 10 + pout * 16;
  return (
    <AbsoluteFill style={{ opacity: Math.min(1, pin * 1.4) * (1 - pout), transform: `scale(${(0.9 + 0.1 * pin) * (1 + 0.22 * pout)})`, filter: blur > 0.05 ? `blur(${blur}px)` : undefined }}>
      <Scene s={s} />
      {hasVoice(s.id) ? <Audio src={staticFile(`vo/${s.id}.m4a`)} /> : null}
    </AbsoluteFill>
  );
};

export const Launch: React.FC<{ music?: boolean }> = ({ music = true }) => {
  useFonts();
  return (
    <AbsoluteFill style={{ background: C.night, color: C.moon, fontFamily: F.sans }}>
      {SCRIPT.map((s, k) => (
        <Sequence key={s.id} from={starts[k]} durationInFrames={sceneFrames(s) + (k < SCRIPT.length - 1 ? OV : 0)} name={s.id}>
          <Slot s={s} frames={sceneFrames(s)} first={k === 0} last={k === SCRIPT.length - 1} />
        </Sequence>
      ))}
      {SCRIPT.map((s, k) => (
        <Sequence key={s.id} from={starts[k]} durationInFrames={sceneFrames(s)} name={`${s.id} caption`}>
          <Caption lines={lineTimes(s)} />
        </Sequence>
      ))}
      {music ? <Audio src={staticFile("score.m4a")} /> : null}
    </AbsoluteFill>
  );
};
