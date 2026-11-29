// The reading behind the build: four sources on one shelf. The camera walks it, a viewfinder moving
// from card to card, and each card plays its own finding as a small diagram.
import React from "react";
import { useCurrentFrame } from "remotion";
import { back, cue, fade, inOut, lerp, prog, within } from "../lib";
import type { SceneScript } from "../script";
import { C, F } from "../theme";
import { Beam, box, Brackets, Card, Head, In, Label, Seal, Stage, Words } from "../ui";

const X0 = 200, STEP = 800, CW = 700, CY = 300, CH = 580;
const PAPERS = [
  { kind: "Attack", name: "AgentPoison", by: "Chen et al., NeurIPS 2024", big: "< 0.1%", text: "of an agent’s memory poisoned was enough for an attack success rate of 80% or more." },
  { kind: "Attack", name: "MINJA", by: "Dong et al., 2025", big: "Queries only", text: "Poisoned records planted through ordinary conversations, with no access to the memory store." },
  { kind: "Risk list", name: "OWASP Agentic Top 10", by: "OWASP GenAI Security Project", big: "ASI06", text: "Memory and context poisoning, named among the top risks for agentic applications." },
  { kind: "Defence", name: "A-MemGuard", by: "Wei et al., ICML 2026", big: "Lessons", text: "A second memory of lessons from caught attacks, checked before the agent acts." },
];

const Cell: React.FC<{ on: number; color: string; size?: number }> = ({ on, color, size = 15 }) => (
  <i style={{ display: "inline-block", verticalAlign: "top", width: size, height: size, borderRadius: 4, boxSizing: "border-box", border: `2px solid ${on > 0 ? color : C.line2}`, background: on > 0 ? color : "transparent", opacity: on > 0 ? 1 : 0.9, transform: `scale(${on > 0 ? on : 1})` }} />
);

/** Each finding, played once as its card comes into focus. */
const Glyph: React.FC<{ i: number; at: number }> = ({ i, at }) => {
  const frame = useCurrentFrame();
  const pop = (t: number) => prog(frame, at + t, 0.4, back);
  if (i === 0)
    return (
      <div style={{ display: "flex", alignItems: "center", gap: 26 }}>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 5, width: 300 }}>
          {Array.from({ length: 45 }, (_, k) => <span key={k} style={{ display: "inline-flex", opacity: prog(frame, at + 0.3 + k * 0.012, 0.25) }}><Cell on={k === 22 ? pop(1.3) : 0} color={C.verdict} /></span>)}
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ height: 10, borderRadius: 5, background: C.line }}><div style={{ width: `${82 * prog(frame, at + 1.9, 1.1, inOut)}%`, height: 10, borderRadius: 5, background: C.verdict }} /></div>
          <div style={{ marginTop: 8 }}><Label>one record, 80%+ success</Label></div>
        </div>
      </div>
    );
  if (i === 1)
    return (
      <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
        {[0, 1, 2].map((k) => (
          <span key={k} style={{ padding: "8px 16px", borderRadius: 10, border: `2px solid ${C.line2}`, font: `400 20px/1 ${F.mono}`, color: C.mist, opacity: prog(frame, at + 0.4 + k * 0.25, 0.3), transform: `translateX(${(1 - prog(frame, at + 0.4 + k * 0.25, 0.4)) * -20}px)` }}>query</span>
        ))}
        <div style={{ flex: 1, height: 3, background: C.line2, transformOrigin: "left", transform: `scaleX(${prog(frame, at + 1.1, 0.5, inOut)})` }} />
        <div style={{ display: "flex", gap: 6, padding: "10px 12px", border: `2px solid ${C.line2}`, borderRadius: 10 }}>
          {[0, 1, 2, 3].map((k) => <Cell key={k} size={20} on={k === 2 ? pop(1.6) : 0} color={C.verdict} />)}
        </div>
        <Label>memory</Label>
      </div>
    );
  if (i === 2)
    return (
      <div style={{ display: "flex", gap: 8 }}>
        {Array.from({ length: 10 }, (_, k) => {
          const hit = k === 5 ? prog(frame, at + 1.0, 0.4, back) : 0;
          return <span key={k} style={{ width: 52, padding: "9px 0", textAlign: "center", borderRadius: 8, border: `2px solid ${hit > 0 ? C.amber : C.line2}`, background: hit > 0 ? C.amber : "transparent", font: `500 18px/1 ${F.mono}`, color: hit > 0 ? C.night : C.dim, opacity: prog(frame, at + 0.3 + k * 0.05, 0.3), transform: `scale(${k === 5 && hit > 0 ? lerp(0.8, 1.12, hit) : 1})` }}>{String(k + 1).padStart(2, "0")}</span>;
        })}
      </div>
    );
  return (
    <div>
      {[["memory", C.line2], ["lessons", C.life]].map(([name, color], r) => (
        <div key={name} style={{ display: "flex", alignItems: "center", gap: 8, marginTop: r ? 10 : 0 }}>
          <span style={{ width: 110 }}><Label color={r ? C.life : C.dim}>{name}</Label></span>
          {Array.from({ length: 14 }, (_, k) => {
            const bad = r === 0 && k === 9;
            const on = r ? prog(frame, at + 0.6 + k * 0.07, 0.3, back) : bad ? prog(frame, at + 0.5, 0.3, back) : 0;
            const blocked = bad ? prog(frame, at + 1.9, 0.4) : 0;
            return <span key={k} style={{ display: "inline-flex", opacity: bad ? 1 - 0.7 * blocked : 1 }}><Cell size={20} on={on} color={bad ? C.verdict : (color as string)} /></span>;
          })}
        </div>
      ))}
    </div>
  );
};

export const Research: React.FC<{ s: SceneScript }> = ({ s }) => {
  const frame = useCurrentFrame();
  const t = frame / 30;
  const at = [cue(s, 1), cue(s, 2), cue(s, 3), cue(s, 4)];
  const turn = within(s, 4, 0.62); // "Probate turns that idea into a family."
  const cx = (i: number) => X0 + i * STEP + CW / 2;
  // the viewfinder rides with the camera from card to card
  const step = at.slice(1).reduce((n, a) => n + prog(frame, a - 0.45, 0.9, inOut), 0);
  const seen = prog(frame, at[0] - 0.1, 0.4) * (1 - prog(frame, turn - 0.4, 0.4));
  const Y = CY + CH / 2 + 12;
  return (
    <Stage
      cam={[
        { t: 0, x: 1750, y: 560, s: 0.58 },
        { t: at[0] - 0.5, x: 1750, y: 560, s: 0.6 },
        { t: at[0] + 0.5, x: cx(0), y: Y, s: 1.3 },
        { t: at[1] - 0.45, x: cx(0) + 22, y: Y, s: 1.34 },
        { t: at[1] + 0.45, x: cx(1), y: Y, s: 1.3 },
        { t: at[2] - 0.45, x: cx(1) + 22, y: Y, s: 1.34 },
        { t: at[2] + 0.45, x: cx(2), y: Y, s: 1.3 },
        { t: at[3] - 0.45, x: cx(2) + 22, y: Y, s: 1.34 },
        { t: at[3] + 0.45, x: cx(3), y: Y, s: 1.3 },
        { t: turn - 0.4, x: cx(3) + 22, y: Y, s: 1.34 },
        { t: turn + 1.1, x: 2400, y: 800, s: 0.94 },
      ]}
      hud={<Head title={t < at[0] - 0.3 ? "We read the research first." : undefined} size={84} note="sources: docs/00-OVERVIEW.md" />}
    >
      <div style={{ ...box(X0 - 60, CY + CH + 26, STEP * 3 + CW + 120, 3), background: C.line2, transformOrigin: "left", transform: `scaleX(${prog(frame, 0.3, 1.4)})` }} />
      {PAPERS.map((p, i) => {
        const on = prog(frame, at[i] - 0.45, 0.5) * (1 - prog(frame, (at[i + 1] ?? turn) - 0.45, 0.5));
        const wide = Math.max(1 - prog(frame, at[0] - 0.45, 0.5), prog(frame, turn - 0.3, 0.6));
        return (
          <In key={p.name} at={0.45 + i * 0.14} x={X0 + i * STEP} y={CY} w={CW} h={CH} dim={0.38 + 0.62 * Math.max(on, wide)} from="flip">
            <Card x={0} y={0} w={CW} h={CH}>
              <div style={{ padding: "38px 44px" }}>
                <Label color={p.kind === "Defence" ? C.life : p.kind === "Attack" ? C.verdict : C.amber}>{p.kind}</Label>
                <div style={{ marginTop: 10, font: `400 54px/1.1 ${F.serif}`, letterSpacing: "-0.02em" }}>{p.name}</div>
                <div style={{ marginTop: 8, font: `400 22px/28px ${F.mono}`, color: C.dim }}>{p.by}</div>
                <div style={{ marginTop: 30, font: `400 84px/1 ${F.serif}`, letterSpacing: "-0.025em", color: C.moon }}>{p.big}</div>
                <div style={{ marginTop: 16, font: `400 26px/36px ${F.sans}`, color: C.silver }}>{p.text}</div>
              </div>
              <div style={{ position: "absolute", left: 44, right: 44, bottom: 38 }}><Glyph i={i} at={at[i]} /></div>
            </Card>
          </In>
        );
      })}
      <Brackets x={X0 + step * STEP} y={CY} w={CW} h={CH} o={seen} />

      {/* the idea Probate takes forward */}
      <Beam d={`M ${cx(3)} ${CY + CH} V 1045 H 2420`} at={turn + 0.2} dur={0.9} color={C.gilt} />
      <In at={turn + 0.7} x={1500} y={980} w={900} style={{ display: "flex", alignItems: "center", gap: 26, justifyContent: "flex-end" }}>
        <Seal size={96} drawn />
        <div>
          <div style={{ font: `400 60px/1.1 ${F.serif}`, letterSpacing: "-0.02em" }}><Words text="Probate makes it a family." at={turn + 0.9} mask /></div>
          <div style={{ marginTop: 8, font: `400 26px/34px ${F.sans}`, color: C.mist, ...fade(frame, turn + 1.6) }}>Lessons from caught attacks, inherited by every later generation.</div>
        </div>
      </In>
      <div style={{ ...box(1520, 1150, 1400), ...fade(frame, turn + 1.8) }}>
        <Label>Also read: Greshake et al. 2023, indirect prompt injection. Rehberger 2025, delayed memory writes.</Label>
      </div>
    </Stage>
  );
};
