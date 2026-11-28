import React from "react";
import { Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { hasVoice, lineTimes, sceneFrames, starts, TOTAL } from "./lib";
import { SCRIPT, type SceneId, type SceneScript } from "./script";
import { Close } from "./scenes/Close";
import { Instinct } from "./scenes/Instinct";
import { Life } from "./scenes/Life";
import { Open } from "./scenes/Open";
import { Problem } from "./scenes/Problem";
import { Run } from "./scenes/Run";
import { Sprites } from "./scenes/Sprites";
import { Trial } from "./scenes/Trial";
import { Verify } from "./scenes/Verify";
import { FPS } from "./theme";
import { Caption, Frame, useFonts } from "./ui";

const SCENES: Record<SceneId, React.FC<{ s: SceneScript }>> = {
  open: Open, problem: Problem, life: Life, trial: Trial, instinct: Instinct, run: Run, verify: Verify, sprites: Sprites, close: Close,
};

/** Each scene fades in and out inside its own slot, so files never need to be cross-faded. */
const Slot: React.FC<{ s: SceneScript; frames: number }> = ({ s, frames }) => {
  const frame = useCurrentFrame();
  const Scene = SCENES[s.id];
  const edge = 0.35 * FPS;
  const opacity = Math.min(1, frame / edge, (frames - frame) / edge);
  return (
    <div style={{ position: "absolute", inset: 0, opacity }}>
      <Scene s={s} />
      <Caption lines={lineTimes(s)} />
      {hasVoice(s.id) ? <Audio src={staticFile(`vo/${s.id}.wav`)} /> : null}
    </div>
  );
};

export const Launch: React.FC = () => {
  useFonts();
  const frame = useCurrentFrame();
  const i = Math.max(0, starts.findIndex((st, k) => frame >= st && frame < st + sceneFrames(SCRIPT[k])));
  return (
    <Frame section={SCRIPT[i].section} progress={frame / TOTAL}>
      {SCRIPT.map((s, k) => (
        <Sequence key={s.id} from={starts[k]} durationInFrames={sceneFrames(s)} name={s.id}>
          <Slot s={s} frames={sceneFrames(s)} />
        </Sequence>
      ))}
    </Frame>
  );
};
