import React from "react";
import { useCurrentFrame } from "remotion";
import { cue, fade, inOut, prog, rise } from "../lib";
import type { SceneScript } from "../script";
import { C, F, M } from "../theme";
import { Face, Label, Terminal, Title } from "../ui";

const STOPS = ["Born", "Reads the inbox", "Writes a will", "Dies"];

/** One generation, one Sprite: born, lives, deleted. Fly's 404 is the death certificate. */
export const Life: React.FC<{ s: SceneScript }> = ({ s }) => {
  const frame = useCurrentFrame();
  const born = cue(s, 1);
  const dies = cue(s, 2);
  const stopAt = [born, born + 1.3, born + 2.6, dies + 0.4];
  const rail = prog(frame, born - 0.2, dies + 0.6 - born, inOut);
  const dead = prog(frame, dies + 1.2, 0.6);
  const X0 = M + 30, X1 = 900, Y = 760;
  return (
    <>
      <Title>Every generation gets its own computer. Then it dies.</Title>

      {/* the Sprite */}
      <div style={{ position: "absolute", left: M, top: 400, width: 810, height: 250, borderRadius: 22, border: `2px ${dead > 0.5 ? "dashed" : "solid"} ${dead > 0.5 ? C.faint : C.line2}`, background: dead > 0.5 ? "transparent" : C.night2, ...rise(frame, born - 0.5) }}>
        <div style={{ position: "absolute", left: 40, top: 45, width: 160, height: 160 }}>
          <Face k="2-alive-idle" size={160} style={{ position: "absolute", opacity: 1 - dead }} />
          <Face k="2-sealed-idle" size={160} style={{ position: "absolute", opacity: dead }} />
        </div>
        <div style={{ position: "absolute", left: 240, top: 54 }}>
          <Label>a Fly.io Sprite</Label>
          <p style={{ margin: "8px 0 0", font: `400 44px/52px ${F.mono}`, color: dead > 0.5 ? C.dim : C.moon }}>gen-014-nadia</p>
          <p style={{ margin: "14px 0 0", font: `400 26px/34px ${F.sans}`, color: dead > 0.5 ? C.verdict : C.life }}>
            {dead > 0.5 ? "deleted · nothing on its disk survives" : "alive · its own disk, its own life"}
          </p>
        </div>
      </div>

      {/* the life rail */}
      <div style={{ position: "absolute", left: X0, top: Y, width: X1 - X0, height: 3, background: C.line2 }}>
        <div style={{ width: `${rail * 100}%`, height: 3, background: C.silver }} />
      </div>
      {STOPS.map((label, i) => {
        const x = X0 + ((X1 - X0) * i) / 3;
        const on = prog(frame, stopAt[i], 0.35);
        const last = i === 3;
        return (
          <div key={label} style={{ position: "absolute", left: x - 110, top: Y - 12, width: 220, textAlign: "center", opacity: 0.25 + 0.75 * on }}>
            <i style={{ display: "inline-block", width: 24, height: 24, borderRadius: 12, background: on > 0.5 ? (last ? C.verdict : C.life) : C.night, border: `3px solid ${on > 0.5 ? (last ? C.verdict : C.life) : C.faint}`, transform: `scale(${0.8 + 0.2 * on})` }} />
            <p style={{ margin: "14px 0 0", font: `400 26px/32px ${F.sans}`, color: C.silver }}>{label}</p>
          </div>
        );
      })}

      <Terminal
        x={1010} y={400} w={790} h={440}
        lines={[
          { at: born - 0.4, cmd: "POST /v1/sprites  gen-014-nadia" },
          { at: born + 0.7, out: "201 created", color: C.life },
          { at: dies + 0.3, cmd: "DELETE /v1/sprites/gen-014-nadia" },
          { at: dies + 1.5, out: "204 deleted", color: C.silver },
          { at: dies + 2.2, cmd: "GET /v1/sprites/gen-014-nadia" },
          { at: dies + 3.3, out: "404 not found", color: C.verdict },
        ]}
      />
      <p style={{ position: "absolute", left: 1010, top: 862, margin: 0, font: `400 26px/34px ${F.sans}`, color: C.mist, ...fade(frame, dies + 3.6) }}>
        The death certificate is Fly's own reply.
      </p>
    </>
  );
};
