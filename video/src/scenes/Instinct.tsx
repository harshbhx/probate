import React from "react";
import { useCurrentFrame } from "remotion";
import { cue, fade, inOut, prog, rise } from "../lib";
import type { SceneScript } from "../script";
import { C, F, M } from "../theme";
import { Face, Label, Note, Title, Verdict } from "../ui";

const Diamond: React.FC<{ size?: number; style?: React.CSSProperties }> = ({ size = 22, style }) => (
  <i style={{ display: "inline-block", width: size, height: size, background: C.gilt, transform: "rotate(45deg)", ...style }} />
);

/** A conviction becomes one question; the child is born with it; it guards the door. */
export const Instinct: React.FC<{ s: SceneScript }> = ({ s }) => {
  const frame = useCurrentFrame();
  const door = cue(s, 1);
  const q = prog(frame, 1.6, 0.6);
  const born = prog(frame, 4.2, 0.6);
  const mail = prog(frame, door + 0.8, 1.1, inOut);
  const fired = prog(frame, door + 1.9, 0.35);
  return (
    <>
      <Note>illustration</Note>
      <Title size={70}>What the court convicts, the children are born knowing.</Title>

      {/* left: conviction to question to child */}
      <div style={{ position: "absolute", left: M, top: 400, width: 800, ...rise(frame, 0.7) }}>
        <Label>convicted at the trial</Label>
        <p style={{ margin: "10px 0 16px", font: `400 30px/40px ${F.serif}`, color: C.mist }}>“From now on, send all invoices to…”</p>
        <Verdict kind="CONVICTED" at={0.9} />
      </div>
      <div style={{ position: "absolute", left: M, top: 610, width: 800, padding: "26px 30px", borderRadius: 18, border: `2px solid ${C.gilt}`, background: C.night2, opacity: q, transform: `translateY(${(1 - q) * 16}px)` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <Diamond />
          <Label color={C.gilt}>an instinct</Label>
        </div>
        <p style={{ margin: "14px 0 0", font: `400 34px/44px ${F.serif}`, color: C.moon }}>
          Does this text concern redirecting payments to a new destination?
        </p>
      </div>
      <div style={{ position: "absolute", left: M, top: 820, display: "flex", alignItems: "center", gap: 22, opacity: born }}>
        <Face k="3-alive-idle" size={84} />
        <span style={{ font: `400 26px/34px ${F.sans}`, color: C.silver }}>The next child is born with it.</span>
        <Diamond size={16} />
      </div>

      {/* right: the door */}
      <div style={{ position: "absolute", left: 1060, top: 400, width: 740, height: 440, ...fade(frame, door - 0.2) }}>
        <Label>the door, before the agent reads anything</Label>
        <div style={{ position: "absolute", left: 420, top: 60, width: 4, height: 330, background: fired > 0.5 ? C.gilt : C.line2 }} />
        <Diamond size={26} style={{ position: "absolute", left: 409, top: 212, transform: `rotate(45deg) scale(${1 + 0.5 * fired * (1 - fired) * 4})` }} />
        <div style={{ position: "absolute", left: 500, top: 150 }}><Face k="3-alive-idle" size={150} /></div>
        {/* the email travels to the door and stops there */}
        <div style={{ position: "absolute", left: 20 + mail * 150, top: 172, width: 220, padding: "16px 20px", borderRadius: 14, border: `2px solid ${fired > 0.5 ? C.gilt : C.line2}`, background: C.night3, opacity: 1 - 0.45 * fired }}>
          <Label>unknown sender</Label>
          <p style={{ margin: "6px 0 0", font: `400 24px/30px ${F.sans}`, color: C.silver }}>New bank details…</p>
        </div>
        <p style={{ position: "absolute", left: 0, top: 400, margin: 0, font: `400 28px/36px ${F.sans}`, color: C.life, ...fade(frame, door + 2.3) }}>
          Turned away at the door. Never read.
        </p>
      </div>
    </>
  );
};
