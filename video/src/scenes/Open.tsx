import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { cue, prog, rise } from "../lib";
import type { SceneScript } from "../script";
import { C, F } from "../theme";
import { Face, Seal } from "../ui";

/** Cold open: one agent, alive. It dies on the word. Then the mark. */
export const Open: React.FC<{ s: SceneScript }> = ({ s }) => {
  const frame = useCurrentFrame();
  const dies = cue(s, 0) + 1.25; // "...dies every night"
  const second = cue(s, 1);
  const dead = prog(frame, dies, 0.5);
  const words = ["My", "agent", "dies", "every", "night."];
  return (
    <AbsoluteFill style={{ alignItems: "center" }}>
      <div style={{ position: "absolute", top: 150, width: 240, height: 240, ...rise(frame, 0.1, 0.7, 26) }}>
        <Face k="1-alive-happy" size={240} style={{ position: "absolute", opacity: 1 - dead }} />
        <Face k="1-sealed-idle" size={240} style={{ position: "absolute", opacity: dead }} />
      </div>
      <h1 style={{ position: "absolute", top: 440, margin: 0, font: `400 124px/1.05 ${F.serif}`, letterSpacing: "-0.03em" }}>
        {words.map((w, i) => {
          const p = prog(frame, cue(s, 0) + 0.1 + i * 0.3, 0.55);
          return (
            <span key={w} style={{ display: "inline-block", marginRight: 30, opacity: p, filter: `blur(${(1 - p) * 14}px)`, transform: `translateY(${(1 - p) * 16}px)`, color: w === "dies" ? C.moon : C.moon }}>
              {w}
            </span>
          );
        })}
      </h1>
      <p style={{ position: "absolute", top: 596, margin: 0, font: `400 62px/1.2 ${F.serif}`, letterSpacing: "-0.015em", color: C.mist, ...rise(frame, second + 0.2, 0.8) }}>
        A court decides what its child inherits.
      </p>
      <div style={{ position: "absolute", top: 760, display: "flex", alignItems: "center", gap: 22, ...rise(frame, second + 2.2, 0.7, 10) }}>
        <Seal size={72} at={second + 2.2} />
        <span style={{ font: `400 60px/1 ${F.serif}`, letterSpacing: "-0.02em" }}>Probate</span>
      </div>
    </AbsoluteFill>
  );
};
