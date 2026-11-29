// The line the project hangs on, then the name, where to find it, and who built it.
import React from "react";
import { useCurrentFrame } from "remotion";
import { back, cue, fade, lerp, prog } from "../lib";
import type { SceneScript } from "../script";
import { C, F } from "../theme";
import { box, Label, Pulse, Seal, Stage, Words } from "../ui";

export const Close: React.FC<{ s: SceneScript }> = ({ s }) => {
  const frame = useCurrentFrame();
  const b = cue(s, 1);
  const up = prog(frame, b - 0.2, 0.9);
  const seat = frame < (b + 0.95) * 30 ? 1.1 : lerp(1.1, 1, prog(frame, b + 0.95, 0.4, back));
  return (
    <Stage
      cam={[
        { t: 0, x: 960, y: 420, s: 1.28 },
        { t: b - 0.3, x: 960, y: 430, s: 1.2 },
        { t: b + 1.0, x: 960, y: 540, s: 1 },
      ]}
    >
      <div style={{ ...box(0, 330 - up * 170, 1920), textAlign: "center", font: `400 92px/1.14 ${F.serif}`, letterSpacing: "-0.024em", opacity: 1 - 0.45 * up, transform: `scale(${1 - 0.3 * up})` }}>
        <div><Words text="Persistent enough to remember." at={0.35} mask step={0.09} /></div>
        <div style={{ color: C.gilt }}><Words text="Disposable enough to die." at={2.1} mask step={0.09} /></div>
      </div>

      <div style={{ ...box(0, 446, 1920), display: "flex", alignItems: "center", justifyContent: "center", gap: 30 }}>
        <div style={{ transform: `scale(${seat})` }}><Seal size={132} at={b - 0.1} /></div>
        <span style={{ font: `400 150px/1 ${F.serif}`, letterSpacing: "-0.03em" }}><Words text="Probate" at={b + 0.15} chars mask step={0.05} /></span>
      </div>
      <Pulse x={702} y={521} r={68} at={b + 0.95} grow={1.1} />
      <div style={{ ...box(0, 660, 1920), textAlign: "center", font: `400 58px/1.2 ${F.serif}`, letterSpacing: "-0.015em" }}>
        <Words text="Built by Harsh Bhanushali" at={b + 1.15} mask step={0.1} />
      </div>
      <div style={{ ...box(735, 744, 450, 3), background: C.gilt, transformOrigin: "center", transform: `scaleX(${prog(frame, b + 1.8, 0.8)})` }} />
      <div style={{ ...box(0, 840, 1920), display: "flex", justifyContent: "center", gap: 70, ...fade(frame, b + 2.4) }}>
        <Label color={C.silver} style={{ fontSize: 26 }}>probate.dualmindlab.tech</Label>
        <Label color={C.silver} style={{ fontSize: 26 }}>github.com/harshbhx/probate</Label>
      </div>
    </Stage>
  );
};
