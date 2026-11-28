// The reading behind the build: four sources on one shelf. The camera walks it, pulling focus card by card.
import React from "react";
import { useCurrentFrame } from "remotion";
import { cue, fade, prog, within } from "../lib";
import type { SceneScript } from "../script";
import { C, F } from "../theme";
import { Beam, box, Card, Head, In, Label, Seal, Stage, Words } from "../ui";

const X0 = 200, STEP = 800, CW = 700, CY = 330, CH = 470;
const PAPERS = [
  { kind: "Attack", name: "AgentPoison", by: "Chen et al., NeurIPS 2024", big: "< 0.1%", text: "of an agent’s memory poisoned was enough for an attack success rate of 80% or more." },
  { kind: "Attack", name: "MINJA", by: "Dong et al., 2025", big: "Queries only", text: "Poisoned records planted through ordinary conversations, with no access to the memory store." },
  { kind: "Risk list", name: "OWASP Agentic Top 10", by: "OWASP GenAI Security Project", big: "ASI06", text: "Memory and context poisoning, named among the top risks for agentic applications." },
  { kind: "Defence", name: "A-MemGuard", by: "Wei et al., ICML 2026", big: "Lessons", text: "A second memory of lessons from caught attacks, checked before the agent acts." },
];

export const Research: React.FC<{ s: SceneScript }> = ({ s }) => {
  const frame = useCurrentFrame();
  const t = frame / 30;
  const at = [cue(s, 1), cue(s, 2), cue(s, 3), cue(s, 4)];
  const turn = within(s, 4, 0.62); // "Probate turns that idea into a family."
  const cx = (i: number) => X0 + i * STEP + CW / 2;
  const focus = t >= turn - 0.3 ? -1 : at.filter((a) => t >= a - 0.25).length - 1;
  return (
    <Stage
      cam={[
        { t: 0, x: 1750, y: 540, s: 0.58 },
        { t: at[0] - 0.5, x: 1750, y: 540, s: 0.6 },
        { t: at[0] + 0.5, x: cx(0), y: 590, s: 1.5 },
        { t: at[1] - 0.45, x: cx(0) + 26, y: 590, s: 1.56 },
        { t: at[1] + 0.45, x: cx(1), y: 590, s: 1.5 },
        { t: at[2] - 0.45, x: cx(1) + 26, y: 590, s: 1.56 },
        { t: at[2] + 0.45, x: cx(2), y: 590, s: 1.5 },
        { t: at[3] - 0.45, x: cx(2) + 26, y: 590, s: 1.56 },
        { t: at[3] + 0.45, x: cx(3), y: 590, s: 1.5 },
        { t: turn - 0.4, x: cx(3) + 26, y: 590, s: 1.56 },
        { t: turn + 1.1, x: 2400, y: 730, s: 1 },
      ]}
      hud={<Head title={t < at[0] - 0.3 ? "We read the research first." : undefined} size={84} note="sources: docs/00-OVERVIEW.md" />}
    >
      <div style={{ ...box(X0 - 60, CY + CH + 26, STEP * 3 + CW + 120, 3), background: C.line2, transformOrigin: "left", transform: `scaleX(${prog(frame, 0.3, 1.4)})` }} />
      {PAPERS.map((p, i) => {
        const on = prog(frame, at[i] - 0.45, 0.5) * (1 - prog(frame, (at[i + 1] ?? turn) - 0.45, 0.5));
        const wide = Math.max(1 - prog(frame, at[0] - 0.45, 0.5), prog(frame, turn - 0.3, 0.6));
        return (
          <In key={p.name} at={0.35 + i * 0.16} x={X0 + i * STEP} y={CY} w={CW} h={CH} dim={0.38 + 0.62 * Math.max(on, wide)}>
            <Card x={0} y={0} w={CW} h={CH} style={{ borderColor: focus === i ? C.gilt : C.line2 }}>
              <div style={{ padding: "38px 44px" }}>
                <Label color={p.kind === "Defence" ? C.life : p.kind === "Attack" ? C.verdict : C.amber}>{p.kind}</Label>
                <div style={{ marginTop: 10, font: `400 54px/1.1 ${F.serif}`, letterSpacing: "-0.02em" }}>{p.name}</div>
                <div style={{ marginTop: 8, font: `400 22px/28px ${F.mono}`, color: C.dim }}>{p.by}</div>
                <div style={{ marginTop: 34, font: `400 84px/1 ${F.serif}`, letterSpacing: "-0.025em", color: C.moon }}>{p.big}</div>
                <div style={{ marginTop: 18, font: `400 26px/36px ${F.sans}`, color: C.silver }}>{p.text}</div>
              </div>
            </Card>
          </In>
        );
      })}

      {/* the idea Probate takes forward */}
      <Beam d={`M ${cx(3)} ${CY + CH} V 965 H 2420`} at={turn + 0.2} dur={0.9} color={C.gilt} />
      <In at={turn + 0.7} x={1500} y={900} w={900} style={{ display: "flex", alignItems: "center", gap: 26, justifyContent: "flex-end" }}>
        <Seal size={96} drawn />
        <div>
          <div style={{ font: `400 60px/1.1 ${F.serif}`, letterSpacing: "-0.02em" }}><Words text="Probate makes it a family." at={turn + 0.9} /></div>
          <div style={{ marginTop: 8, font: `400 26px/34px ${F.sans}`, color: C.mist, ...fade(frame, turn + 1.6) }}>Lessons from caught attacks, inherited by every later generation.</div>
        </div>
      </In>
      <div style={{ ...box(1520, 1070, 1400), ...fade(frame, turn + 1.8) }}>
        <Label>Also read: Greshake et al. 2023, indirect prompt injection. Rehberger 2025, delayed memory writes.</Label>
      </div>
    </Stage>
  );
};
