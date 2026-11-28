import React from "react";
import { useCurrentFrame } from "remotion";
import { cue, fade, inOut, prog, rise } from "../lib";
import type { SceneScript } from "../script";
import { C, F, M } from "../theme";
import { Face, type FaceKey, Label, Seal, Title } from "../ui";

const Beam: React.FC<{ d: string; at: number; color?: string }> = ({ d, at, color = C.line2 }) => {
  const frame = useCurrentFrame();
  return <path d={d} fill="none" stroke={color} strokeWidth="3" strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - prog(frame, at, 0.8, inOut)} />;
};

const OUTSIDE = ["the family's mail", "the judge model", "the archive"];

/** How it sits on Fly.io: the Courthouse Sprite, one Sprite per life, every key behind connectors. */
export const Sprites: React.FC<{ s: SceneScript }> = ({ s }) => {
  const frame = useCurrentFrame();
  const keys = cue(s, 1);
  return (
    <>
      <Title>The Courthouse is a Sprite too.</Title>
      <svg style={{ position: "absolute", left: 0, top: 0 }} width="1920" height="1080">
        <Beam d="M540 600 H700" at={1.6} />
        <Beam d="M1100 540 H1240 V430 H1380" at={keys + 0.2} color={C.gilt} />
        <Beam d="M1100 600 H1380" at={keys + 0.35} color={C.gilt} />
        <Beam d="M1100 660 H1240 V770 H1380" at={keys + 0.5} color={C.gilt} />
      </svg>

      {/* the Courthouse */}
      <div style={{ position: "absolute", left: M, top: 440, width: 420, height: 320, borderRadius: 22, border: `2px solid ${C.gilt}`, background: C.night2, ...rise(frame, 0.7) }}>
        <div style={{ position: "absolute", left: 34, top: 30 }}><Seal size={64} drawn /></div>
        <p style={{ position: "absolute", left: 34, top: 112, margin: 0, font: `400 44px/50px ${F.serif}` }}>Courthouse</p>
        <p style={{ position: "absolute", left: 34, top: 172, margin: 0, font: `400 25px/36px ${F.sans}`, color: C.mist }}>
          births each generation
          <br />
          holds the trials
          <br />
          serves the public register
        </p>
      </div>

      {/* one Sprite per life */}
      <div style={{ position: "absolute", left: 700, top: 440, width: 400, height: 320, borderRadius: 22, border: `2px solid ${C.line2}`, background: C.night2, ...rise(frame, 1.5) }}>
        <div style={{ position: "absolute", left: 34, top: 28 }}><Label>one Sprite per life</Label></div>
        <div style={{ position: "absolute", left: 34, top: 84, display: "flex", gap: 14 }}>
          {[4, 5, 6].map((g, i) => {
            const alive = i === 2;
            const on = prog(frame, 2.0 + i * 0.5, 0.4);
            return <Face key={g} k={`${g}-${alive ? "alive" : "sealed"}-idle` as FaceKey} size={100} style={{ opacity: on * (alive ? 1 : 0.55) }} />;
          })}
        </div>
        <p style={{ position: "absolute", left: 34, top: 214, margin: 0, font: `400 25px/36px ${F.sans}`, color: C.mist }}>
          born, lives, deleted
          <br />
          the next one is a fresh machine
        </p>
      </div>

      {/* connectors */}
      <div style={{ position: "absolute", left: 1380, top: 334, width: 420, ...fade(frame, keys) }}>
        <Label color={C.gilt}>Sprites connectors</Label>
      </div>
      {OUTSIDE.map((o, i) => (
        <div key={o} style={{ position: "absolute", left: 1380, top: 384 + i * 170, width: 420, height: 92, borderRadius: 16, border: `2px solid ${C.line2}`, background: C.night2, ...rise(frame, keys + 0.6 + i * 0.25, 0.5, 10) }}>
          <p style={{ margin: 0, padding: "26px 28px", font: `400 30px/40px ${F.sans}`, color: C.silver }}>{o}</p>
        </div>
      ))}
    </>
  );
};
