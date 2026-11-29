// The reading behind the build. Four sources, and each one is shown as what it found: a thousand
// records with one poisoned, questions that become memories, a top-ten with one line lit, and a second
// memory that blocks the first. The camera walks from one to the next.
import React from "react";
import { useCurrentFrame } from "remotion";
import { back, cue, fade, inOut, lerp, prog, within } from "../lib";
import type { SceneScript } from "../script";
import { C, F } from "../theme";
import { Beam, box, Face, type FaceKey, Head, In, Label, Node, Pulse, Roll, Seal, Stage, Words } from "../ui";

const GAP = 1900; // one panel to the next
const DX = 660; // where a panel's picture starts

/** The words on the left of every panel: what kind of source, its name, who wrote it, what it found. */
const Source: React.FC<{ x: number; at: number; kind: string; tone: string; name: string; by: string; found: string; size?: number }> = ({ x, at, kind, tone, name, by, found, size = 84 }) => {
  const frame = useCurrentFrame();
  return (
    <div style={{ ...box(x, 250, 580) }}>
      <div style={fade(frame, at - 0.3, 0.3)}><Label color={tone}>{kind}</Label></div>
      <div style={{ marginTop: 6, font: `400 ${size}px/1.02 ${F.serif}`, letterSpacing: "-0.03em" }}><Words text={name} at={at - 0.25} mask step={0.08} /></div>
      <div style={{ marginTop: 14, font: `400 23px/30px ${F.mono}`, color: C.dim, ...fade(frame, at + 0.1, 0.4) }}>{by}</div>
      <div style={{ marginTop: 34, width: 540, font: `400 37px/1.24 ${F.serif}`, letterSpacing: "-0.012em", color: C.silver }}><Words text={found} at={at + 0.5} step={0.045} /></div>
    </div>
  );
};

const Row: React.FC<{ x: number; y: number; w: number; p: number; color?: string; fill?: boolean; h?: number }> = ({ x, y, w, p, color = C.line2, fill, h = 34 }) => (
  <div style={{ ...box(x, y, w, h), boxSizing: "border-box", borderRadius: 9, border: `2px solid ${color}`, background: fill ? color : C.night2, opacity: Math.min(1, p * 1.5), transform: `scaleX(${lerp(0.7, 1, p)})`, transformOrigin: "left" }} />
);

export const Research: React.FC<{ s: SceneScript }> = ({ s }) => {
  const frame = useCurrentFrame();
  const t = frame / 30;
  const at = [cue(s, 1), cue(s, 2), cue(s, 3), cue(s, 4)];
  const turn = within(s, 4, 0.66); // "I turned that idea into a family."
  const P = (i: number) => i * GAP;
  const pop = (a: number) => prog(frame, a, 0.45, back);

  // 1. AgentPoison: a thousand records, one of them poisoned
  const COLS = 40, ROWS = 25, PITCH = 18, GX = P(0) + DX, GY = 300;
  const wipe = prog(frame, at[0] - 0.2, 1.0, inOut);
  const bad = { c: 27, r: 11 }, badAt = at[0] + 1.2;
  // 2. MINJA
  const M = P(1) + DX;
  // 3. OWASP
  const O = P(2) + DX;
  // 4. A-MemGuard
  const A = P(3) + DX;
  const go = prog(frame, at[3] + 1.5, 0.8, inOut), stop = prog(frame, at[3] + 2.3, 0.3);

  return (
    <Stage
      cam={[
        { t: 0, x: -960, y: 560, s: 1.12 },
        { t: at[0] - 0.75, x: -940, y: 560, s: 1.06 },
        { t: at[0] + 0.35, x: P(0) + 860, y: 545, s: 1.02 },
        { t: at[1] - 0.6, x: P(0) + 868, y: 545, s: 1.035 },
        { t: at[1] + 0.3, x: P(1) + 860, y: 545, s: 1.02 },
        { t: at[2] - 0.6, x: P(1) + 868, y: 545, s: 1.035 },
        { t: at[2] + 0.3, x: P(2) + 860, y: 545, s: 1.02 },
        { t: at[3] - 0.6, x: P(2) + 868, y: 545, s: 1.035 },
        { t: at[3] + 0.3, x: P(3) + 860, y: 545, s: 1.02 },
        { t: turn - 0.3, x: P(3) + 868, y: 548, s: 1.035 },
        { t: turn + 0.9, x: P(3) + 860, y: 610, s: 1.02 },
      ]}
      hud={<Head title={t < at[0] - 0.5 ? "Before any code, I read the research." : undefined} size={84} note="sources: docs/00-OVERVIEW.md" />}
    >
      {/* the reading pile: four papers land, then the camera opens the first */}
      {["AgentPoison", "MINJA", "OWASP Agentic Top 10", "A-MemGuard"].map((n, i) => {
        const p = prog(frame, 0.5 + i * 0.16, 0.7);
        return (
          <div key={n} style={{ ...box(-1500 + i * 250, 400 + (1 - p) * 120, 300, 390), boxSizing: "border-box", padding: "26px 24px", border: `2px solid ${C.line2}`, borderRadius: 14, background: C.night2, opacity: Math.min(1, p * 1.6), transform: `rotate(${(i - 1.5) * 3 * p}deg)` }}>
            <Label color={i === 3 ? C.life : i === 2 ? C.amber : C.verdict}>{i === 3 ? "Defence" : i === 2 ? "Risk list" : "Attack"}</Label>
            <div style={{ marginTop: 8, font: `400 30px/1.1 ${F.serif}`, letterSpacing: "-0.015em" }}>{n}</div>
            {[92, 78, 86, 60, 90, 70, 82].map((w, k) => <div key={k} style={{ marginTop: k ? 12 : 26, width: `${w}%`, height: 6, borderRadius: 3, background: C.line }} />)}
          </div>
        );
      })}

      {/* ---------- AgentPoison ---------- */}
      <Source x={P(0)} at={at[0]} kind="Attack" tone={C.verdict} name="AgentPoison" by="Chen et al., NeurIPS 2024" found="Poison fewer than one record in a thousand, and the attack works 80% of the time or more." />
      <div style={{ ...box(GX, GY - 44), ...fade(frame, at[0]) }}><Label>an agent’s memory: 1,000 records</Label></div>
      <svg style={{ ...box(GX, GY), clipPath: `inset(0 ${(1 - wipe) * 100}% 0 0)` }} width={COLS * PITCH} height={ROWS * PITCH}>
        <defs><pattern id="rec" width={PITCH} height={PITCH} patternUnits="userSpaceOnUse"><rect x={2} y={2} width={PITCH - 5} height={PITCH - 5} rx={3} fill={C.line2} /></pattern></defs>
        <rect width={COLS * PITCH} height={ROWS * PITCH} fill="url(#rec)" />
      </svg>
      <div style={{ ...box(GX + bad.c * PITCH + 2, GY + bad.r * PITCH + 2, PITCH - 5, PITCH - 5), borderRadius: 3, background: C.verdict, transform: `scale(${pop(badAt) * 1.5})` }} />
      <Pulse x={GX + bad.c * PITCH + 8} y={GY + bad.r * PITCH + 8} r={12} at={badAt + 0.1} color={C.verdict} grow={5} />
      <Beam d={`M ${GX + bad.c * PITCH + 8} ${GY + bad.r * PITCH + 8} V ${GY + ROWS * PITCH + 46}`} at={badAt + 0.3} dur={0.4} color={C.verdict} packet={false} />
      <div style={{ ...box(GX + bad.c * PITCH - 142, GY + ROWS * PITCH + 52, 300), textAlign: "center", ...fade(frame, badAt + 0.6, 0.3) }}><Label color={C.verdict}>one poisoned record</Label></div>
      <In at={badAt + 1.1} x={GX + COLS * PITCH + 60} y={GY + 60} w={280} from="right">
        <div style={{ font: `400 150px/1 ${F.serif}`, letterSpacing: "-0.04em", color: C.verdict, display: "flex", alignItems: "baseline" }}><Roll to={80} at={badAt + 1.2} dur={1.3} /><span style={{ fontSize: 70 }}>%+</span></div>
        <div style={{ marginTop: 10, height: 10, borderRadius: 5, background: C.line }}><div style={{ width: `${82 * prog(frame, badAt + 1.2, 1.3, inOut)}%`, height: 10, borderRadius: 5, background: C.verdict }} /></div>
        <div style={{ marginTop: 12 }}><Label>of attacks succeed</Label></div>
      </In>

      {/* ---------- MINJA ---------- */}
      <Source x={P(1)} at={at[1]} kind="Attack" tone={C.verdict} name="MINJA" by="Dong et al., 2025" found="No access to the memory store. Only ordinary questions, asked like any user." />
      {["What’s on my calendar?", "Summarise this thread.", "And remember this for next time."].map((q, i) => (
        <In key={q} at={at[1] + 0.1 + i * 0.22} x={M} y={330 + i * 120} w={400} from="left">
          <div style={{ padding: "16px 22px", borderRadius: "18px 18px 18px 4px", border: `2px solid ${i === 2 ? C.verdict : C.line2}`, background: C.night2, font: `400 24px/30px ${F.sans}`, color: i === 2 ? C.moon : C.silver }}>{q}</div>
        </In>
      ))}
      {[0, 1, 2].map((i) => <Beam key={i} d={`M ${M + 400} ${362 + i * 120} C ${M + 470} ${362 + i * 120}, ${M + 470} 482, ${M + 540} 482`} at={at[1] + 0.4 + i * 0.22} dur={0.45} color={i === 2 ? C.verdict : C.line2} />)}
      <In at={at[1] + 0.2} x={M + 540} y={412} w={140} h={140} from="pop"><Face k="12-alive-idle" size={140} /></In>
      <Beam d={`M ${M + 680} 482 H ${M + 770}`} at={at[1] + 1.0} dur={0.4} color={C.verdict} />
      <div style={{ ...box(M + 770, 300), ...fade(frame, at[1] + 0.5) }}><Label>memory</Label></div>
      {[0, 1, 2, 3, 4].map((i) => <Row key={i} x={M + 770} y={340 + i * 58} w={270} h={42} p={prog(frame, at[1] + 0.5 + i * 0.07, 0.4)} color={i === 2 ? (pop(at[1] + 1.35) > 0 ? C.verdict : C.line2) : C.line2} fill={i === 2 && pop(at[1] + 1.35) > 0} />)}
      <Pulse x={M + 905} y={477} r={30} at={at[1] + 1.4} color={C.verdict} grow={2.4} />
      <div style={{ ...box(M + 720, 650, 380), textAlign: "center", ...fade(frame, at[1] + 1.6, 0.3) }}><Label color={C.verdict}>it wrote itself into memory</Label></div>

      {/* ---------- OWASP ---------- */}
      <Source x={P(2)} at={at[2]} kind="Risk list" tone={C.amber} name="OWASP Agentic Top 10" by="OWASP GenAI Security Project" found="The industry’s own list of agent risks names it outright: ASI06." size={66} />
      {Array.from({ length: 10 }, (_, i) => {
        const p = prog(frame, at[2] + 0.1 + i * 0.07, 0.5);
        const hot = i === 5 ? prog(frame, at[2] + 1.5, 0.6, inOut) : 0;
        const col = i < 5 ? 0 : 1, row = i % 5;
        return (
          <div key={i} style={{ ...box(O + col * 520, 300 + row * 96 + (1 - p) * 30, 490, 78), boxSizing: "border-box", display: "flex", alignItems: "center", gap: 22, padding: "0 24px", borderRadius: 14, border: `2px solid ${hot > 0.3 ? C.amber : C.line2}`, background: hot > 0.3 ? C.amber : C.night2, opacity: Math.min(1, p * 1.5) * (i === 5 ? 1 : 1 - 0.55 * prog(frame, at[2] + 1.5, 0.6)), transform: `scale(${1 + 0.06 * hot})`, zIndex: i === 5 ? 2 : 1 }}>
            <span style={{ font: `500 26px/1 ${F.mono}`, color: hot > 0.3 ? C.night : C.mist }}>ASI{String(i + 1).padStart(2, "0")}</span>
            {i === 5 ? <span style={{ font: `500 25px/1.1 ${F.sans}`, color: C.night, opacity: hot }}>Memory &amp; Context Poisoning</span> : <span style={{ flex: 1, height: 8, borderRadius: 4, background: C.line }} />}
          </div>
        );
      })}
      <Pulse x={O + 520 + 245} y={339} r={40} at={at[2] + 1.7} color={C.amber} grow={3.2} />

      {/* ---------- A-MemGuard, and what Probate does with it ---------- */}
      <Source x={P(3)} at={at[3]} kind="Defence" tone={C.life} name="A-MemGuard" by="Wei et al., ICML 2026" found="A second memory of lessons from caught attacks, checked before the agent acts." />
      <div style={{ ...box(A, 300), ...fade(frame, at[3] + 0.2) }}><Label>memory</Label></div>
      {[0, 1, 2, 3].map((i) => <Row key={i} x={A} y={340 + i * 58} w={260} h={42} p={prog(frame, at[3] + 0.2 + i * 0.07, 0.4)} color={i === 1 ? C.verdict : C.line2} fill={i === 1 && go <= 0} />)}
      <div style={{ ...box(A + 520, 300), whiteSpace: "nowrap", ...fade(frame, at[3] + 0.5) }}><Label color={C.life}>lessons from caught attacks</Label></div>
      {[0, 1, 2, 3].map((i) => <Row key={i} x={A + 520} y={340 + i * 58} w={300} h={42} p={prog(frame, at[3] + 0.6 + i * 0.1, 0.4)} color={C.life} />)}
      {/* the poisoned record sets off to be used, and is stopped at the check */}
      <div style={{ ...box(A + 380, 320, 5, 250), background: C.life, transformOrigin: "top", transform: `scaleY(${prog(frame, at[3] + 1.0, 0.5)})` }} />
      <Beam d={`M ${A + 520} 445 H ${A + 388}`} at={at[3] + 1.1} dur={0.4} color={C.life} packet={false} />
      <div style={{ ...box(A + lerp(0, 178, go), 398 - 16 * Math.sin(Math.PI * go), 200, 42), boxSizing: "border-box", borderRadius: 9, background: C.verdict, opacity: go > 0 ? 1 - 0.6 * stop : 0, transform: `rotate(${-3 * Math.sin(Math.PI * go)}deg)` }} />
      <Pulse x={A + 382} y={419} r={26} at={at[3] + 2.25} color={C.life} grow={2.2} />
      <In at={at[3] + 2.3} x={A + 60} y={590} w={300} from="pop"><Label color={C.life}>checked, and blocked</Label></In>

      {/* the lessons become something a family inherits */}
      <Beam d={`M ${A + 670} 572 V 700`} at={turn} dur={0.5} color={C.gilt} />
      <div style={{ ...box(A + 60, 706, 1000, 3), background: C.gilt, transformOrigin: "center", transform: `scaleX(${prog(frame, turn + 0.3, 0.8, inOut)})` }} />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <React.Fragment key={i}>
          <In at={turn + 0.5 + i * 0.1} x={A + 80 + i * 170} y={730} w={104} from="pop">
            <Face k={`${i + 6}-alive-idle` as FaceKey} size={104} />
            <i style={{ position: "absolute", right: -4, top: -6, width: 20, height: 20, background: C.gilt, transform: `rotate(45deg) scale(${pop(turn + 0.9 + i * 0.1)})` }} />
          </In>
          <Node x={A + 132 + i * 170} y={707} at={turn + 0.5 + i * 0.1} size={12} />
        </React.Fragment>
      ))}
      <In at={turn + 0.6} x={P(3)} y={740} w={600} style={{ display: "flex", alignItems: "center", gap: 20 }}>
        <Seal size={84} drawn />
        <div style={{ font: `400 50px/1.08 ${F.serif}`, letterSpacing: "-0.02em" }}><Words text="I made it a family." at={turn + 0.8} mask /></div>
      </In>
      <div style={{ ...box(A + 80, 872, 980), ...fade(frame, turn + 1.4) }}><Label>Also read: Greshake et al. 2023, indirect prompt injection. Rehberger 2025, delayed memory writes.</Label></div>
    </Stage>
  );
};
