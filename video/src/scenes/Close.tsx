import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { cue, fade, prog, rise } from "../lib";
import type { SceneScript } from "../script";
import { C, F } from "../theme";
import { Face, type FaceKey, Seal } from "../ui";

/** The family on its line, the two sentences, the mark and where to find it. */
export const Close: React.FC<{ s: SceneScript }> = ({ s }) => {
  const frame = useCurrentFrame();
  const name = cue(s, 1);
  return (
    <AbsoluteFill style={{ alignItems: "center" }}>
      <div style={{ position: "absolute", top: 150, display: "flex", gap: 22 }}>
        {Array.from({ length: 9 }, (_, i) => {
          const last = i === 8;
          return <Face key={i} k={`${i + 1}-${last ? "alive" : "sealed"}-${last ? "happy" : "idle"}` as FaceKey} size={96} style={{ opacity: prog(frame, 0.2 + i * 0.12, 0.35) * (last ? 1 : 0.7) }} />;
        })}
      </div>
      <h1 style={{ position: "absolute", top: 330, margin: 0, font: `400 92px/1.12 ${F.serif}`, letterSpacing: "-0.025em", textAlign: "center" }}>
        <span style={{ display: "block", ...rise(frame, cue(s, 0)) }}>Persistent enough to remember.</span>
        <span style={{ display: "block", color: C.mist, ...rise(frame, cue(s, 0) + 1.5) }}>Disposable enough to die.</span>
      </h1>
      <div style={{ position: "absolute", top: 610, display: "flex", alignItems: "center", gap: 26, ...rise(frame, name, 0.7, 12) }}>
        <Seal size={96} at={name} />
        <span style={{ font: `400 96px/1 ${F.serif}`, letterSpacing: "-0.03em" }}>Probate</span>
      </div>
      <p style={{ position: "absolute", top: 760, margin: 0, font: `400 32px/44px ${F.mono}`, color: C.silver, textAlign: "center", ...fade(frame, name + 1.2) }}>
        probate.dualmindlab.tech
        <span style={{ color: C.faint }}>  ·  </span>
        github.com/harshbhx/probate
      </p>
      <p style={{ position: "absolute", top: 826, margin: 0, font: `400 26px/36px ${F.sans}`, color: C.dim, ...fade(frame, name + 1.8) }}>
        A family of agents on Fly.io Sprites. Built for Hacksgiving 2026.
      </p>
    </AbsoluteFill>
  );
};
