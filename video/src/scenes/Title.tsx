// The name, the premise, and the family: one face a night, and a court between each parent and child.
import React from "react";
import { useCurrentFrame } from "remotion";
import { cue, fade, prog, within } from "../lib";
import type { SceneScript } from "../script";
import { C, F } from "../theme";
import { box, Face, type FaceKey, In, Label, Seal, Stage, Words } from "../ui";

export const Title: React.FC<{ s: SceneScript }> = ({ s }) => {
  const frame = useCurrentFrame();
  const b = cue(s, 1);
  const court = within(s, 1, 0.42); // "before its child is born"
  const born = within(s, 1, 0.9);
  return (
    <Stage
      cam={[
        { t: 0, x: 960, y: 330, s: 1.7 },
        { t: b - 0.1, x: 960, y: 338, s: 1.6 },
        { t: b + 1.3, x: 960, y: 540, s: 1 },
        { t: court, x: 960, y: 540, s: 1 },
        { t: court + 1.4, x: 1130, y: 630, s: 1.26 },
        { t: born + 0.6, x: 1150, y: 640, s: 1.3 },
      ]}
    >
      <div style={{ ...box(0, 210, 1920), display: "flex", alignItems: "center", justifyContent: "center", gap: 34 }}>
        <Seal size={150} at={0.15} />
        <span style={{ font: `400 176px/1 ${F.serif}`, letterSpacing: "-0.03em" }}><Words text="Probate" at={0.35} /></span>
      </div>
      <div style={{ ...box(0, 440, 1920), textAlign: "center", font: `400 62px/1.2 ${F.serif}`, letterSpacing: "-0.018em" }}>
        <Words text="My agent dies every night." at={b + 0.5} />
      </div>
      <div style={{ ...box(0, 522, 1920), textAlign: "center", font: `400 62px/1.2 ${F.serif}`, letterSpacing: "-0.018em", color: C.gilt }}>
        <Words text="A court decides what its child inherits." at={court - 0.5} />
      </div>

      {/* eleven lives, sealed; the court; then the child */}
      <div style={{ ...box(250, 716, 1250, 3), background: C.line2, transformOrigin: "left", transform: `scaleX(${prog(frame, b + 1.2, 1.6)})` }} />
      {Array.from({ length: 11 }, (_, i) => (
        <In key={i} at={b + 1.3 + i * 0.13} x={236 + i * 100} y={652} w={76} h={76} dim={0.8}>
          <Face k={`${i + 1}-sealed-idle` as FaceKey} size={76} />
        </In>
      ))}
      <div style={{ ...box(1378, 618, 4, 150), background: C.gilt, transformOrigin: "top", transform: `scaleY(${prog(frame, court, 0.5)})` }} />
      <div style={{ ...box(1290, 782, 180), textAlign: "center", ...fade(frame, court + 0.3) }}><Label color={C.gilt}>the court</Label></div>
      <In at={born} x={1500} y={618} w={150} h={150}>
        <Face k="12-alive-happy" size={150} />
      </In>
      <div style={{ ...box(1465, 782, 220), textAlign: "center", ...fade(frame, born + 0.3) }}><Label color={C.life}>tonight’s child</Label></div>
      <div style={{ ...box(636, 782, 700), ...fade(frame, b + 2.6) }}><Label>each one lived a single day, then was deleted</Label></div>
    </Stage>
  );
};
