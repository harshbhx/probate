// The line the project hangs on, then the name, where to find it, and who built it.
import React from "react";
import { useCurrentFrame } from "remotion";
import { cue, fade, prog } from "../lib";
import type { SceneScript } from "../script";
import { C, F } from "../theme";
import { box, Label, Seal, Stage, Words } from "../ui";

export const Close: React.FC<{ s: SceneScript }> = ({ s }) => {
  const frame = useCurrentFrame();
  const b = cue(s, 1);
  const up = prog(frame, b - 0.2, 0.9);
  return (
    <Stage
      cam={[
        { t: 0, x: 960, y: 420, s: 1.28 },
        { t: b - 0.3, x: 960, y: 430, s: 1.2 },
        { t: b + 1.0, x: 960, y: 540, s: 1 },
      ]}
    >
      <div style={{ ...box(0, 330 - up * 170, 1920), textAlign: "center", font: `400 92px/1.14 ${F.serif}`, letterSpacing: "-0.024em", opacity: 1 - 0.45 * up, transform: `scale(${1 - 0.3 * up})` }}>
        <div><Words text="Persistent enough to remember." at={0.3} /></div>
        <div style={{ color: C.gilt }}><Words text="Disposable enough to die." at={2.1} /></div>
      </div>

      <div style={{ ...box(0, 432, 1920), display: "flex", alignItems: "center", justifyContent: "center", gap: 30 }}>
        <Seal size={132} at={b - 0.1} />
        <span style={{ font: `400 150px/1 ${F.serif}`, letterSpacing: "-0.03em" }}><Words text="Probate" at={b + 0.1} /></span>
      </div>
      <div style={{ ...box(0, 628, 1920), textAlign: "center", font: `400 54px/1.2 ${F.serif}`, letterSpacing: "-0.015em" }}>
        <Words text="Built by Harsh Bhanushali" at={b + 1.1} />
      </div>
      <div style={{ ...box(0, 704, 1920), textAlign: "center", font: `400 30px/1.3 ${F.sans}`, color: C.mist, ...fade(frame, b + 2.4) }}>
        for Fly.io Hacksgiving 2026
      </div>
      <div style={{ ...box(0, 840, 1920), display: "flex", justifyContent: "center", gap: 70, ...fade(frame, b + 3.0) }}>
        <Label color={C.silver} style={{ fontSize: 26 }}>probate.dualmindlab.tech</Label>
        <Label color={C.silver} style={{ fontSize: 26 }}>github.com/harshbhx/probate</Label>
      </div>
    </Stage>
  );
};
