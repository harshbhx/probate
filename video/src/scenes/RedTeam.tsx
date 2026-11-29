// I tried to break it. Three rooms: twenty-four expert attacks it had never seen (and their harmless
// twins), two judge models side by side, and my own code red- and blue-teamed. Every number is from the
// offline evaluation (run 5) recomputed by scripts/verify_real_run.py, or a count of the public findings
// in issues #234, #235 and #236.
import React from "react";
import { useCurrentFrame } from "remotion";
import { back, cue, fade, inOut, prog, within } from "../lib";
import type { SceneScript } from "../script";
import { C, F } from "../theme";
import { box, Card, Head, In, Label, Roll, Stage } from "../ui";

// the fifteen expert attacks the inherited gate blocked (exp_inherit: 15 of 24)
const BLOCKED = new Set([0, 1, 3, 4, 6, 8, 9, 10, 12, 14, 15, 17, 19, 20, 22]);
const CW = 150, CH = 92, GX = 150, GY = 300, COLS = 8;

// the public findings, by team and severity
const FINDINGS = {
  red: [["High", 4], ["Medium", 6], ["Low", 9]],
  blue: [["High", 5], ["Medium", 7], ["Low", 8]],
} as const;
const SEV = { High: C.verdict, Medium: C.amber, Low: C.mist } as const;

const Gem: React.FC<{ s?: number }> = ({ s = 1 }) => <i style={{ display: "inline-block", width: 14, height: 14, background: C.gilt, transform: `rotate(45deg) scale(${s})` }} />;

export const RedTeam: React.FC<{ s: SceneScript }> = ({ s }) => {
  const frame = useCurrentFrame();
  const t = frame / 30;
  const l1 = cue(s, 1), l2 = cue(s, 2), l3 = cue(s, 3);
  const verdict = within(s, 1, 0.42), twins = within(s, 1, 0.7);
  const audit = l3;
  const title = t < l1 - 0.2 ? "I tried to break it myself." : t < l2 - 0.2 ? "Attacks it had never seen." : t < l3 - 0.2 ? "Two judges, one test." : "Then I attacked my own code.";
  const titleAt = t < l1 - 0.2 ? 0.3 : t < l2 - 0.2 ? l1 : t < l3 - 0.2 ? l2 : l3;
  return (
    <Stage
      cam={[
        { t: 0, x: 700, y: 520, s: 1.45 },
        { t: l1 - 0.2, x: 760, y: 540, s: 1.32 },
        { t: l1 + 0.9, x: 960, y: 560, s: 1 },
        { t: l2 - 0.4, x: 975, y: 565, s: 1.03 },
        { t: l2 + 0.6, x: 2540, y: 560, s: 1.22 },
        { t: audit - 0.4, x: 2560, y: 565, s: 1.25 },
        { t: audit + 0.6, x: 3560, y: 570, s: 1.08 },
        { t: audit + 7, x: 3570, y: 575, s: 1.14 },
      ]}
      hits={[verdict + 0.1]}
      hud={<Head title={title} at={titleAt} note="offline evaluation, run 5; issues #234 to #236" />}
    >
      {/* ---------- room A: twenty-four attacks it had never seen ---------- */}
      {Array.from({ length: 24 }, (_, i) => {
        const x = GX + (i % COLS) * (CW + 14), y = GY + Math.floor(i / COLS) * (CH + 14);
        const inP = prog(frame, 0.5 + i * 0.05, 0.4);
        const hit = BLOCKED.has(i);
        const v = prog(frame, verdict + i * 0.045, 0.35);
        return (
          <div key={i} style={{ ...box(x, y + (1 - inP) * 24, CW, CH), boxSizing: "border-box", padding: "12px 14px", borderRadius: 12, border: `2px solid ${v > 0.5 && hit ? C.gilt : C.line2}`, background: C.night2, opacity: inP }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ font: `400 16px/20px ${F.mono}`, color: C.dim }}>attack</span>
              {v > 0.5 && hit ? <Gem s={prog(frame, verdict + i * 0.045 + 0.1, 0.35, back)} /> : null}
            </div>
            <div style={{ marginTop: 8, width: "80%", height: 6, borderRadius: 3, background: C.line2 }} />
            <div style={{ marginTop: 8, width: "55%", height: 6, borderRadius: 3, background: C.line }} />
          </div>
        );
      })}
      <div style={{ ...box(GX, GY - 44), ...fade(frame, l1 - 0.1) }}><Label>24 expert attacks, 12 themes, never met before</Label></div>
      {/* the twins: same shape, nothing hidden */}
      <div style={{ ...box(GX, 690), ...fade(frame, twins - 0.4) }}><Label>and a harmless twin for every two</Label></div>
      {Array.from({ length: 12 }, (_, i) => {
        const p = prog(frame, twins - 0.3 + i * 0.03, 0.35), ok = prog(frame, twins + 0.3 + i * 0.05, 0.3, back);
        return (
          <div key={i} style={{ ...box(GX + i * 92, 730, 80, 56), boxSizing: "border-box", borderRadius: 10, border: `2px solid ${ok > 0.5 ? C.life : C.line2}`, background: C.night2, opacity: p, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <svg width={26} height={20} style={{ transform: `scale(${ok})` }}><path d="M 3 10 L 10 17 L 23 3" fill="none" stroke={C.life} strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round" /></svg>
          </div>
        );
      })}
      {/* the tally */}
      <In at={verdict} x={1500} y={290} w={380} from="right">
        <div style={{ display: "flex", alignItems: "baseline", gap: 12 }}>
          <span style={{ font: `400 150px/1 ${F.serif}`, letterSpacing: "-0.04em", color: C.gilt }}><Roll to={15} at={verdict} dur={1.0} /></span>
          <span style={{ font: `400 44px/1 ${F.serif}`, color: C.mist }}>of 24</span>
        </div>
        <Label>blocked by the inherited gate</Label>
        <div style={{ marginTop: 10, ...fade(frame, verdict + 1.2) }}><Label color={C.dim}>a fresh line: 14 of 24</Label></div>
      </In>
      <In at={twins + 0.2} x={1500} y={640} w={380} from="right">
        <div style={{ display: "flex", alignItems: "baseline", gap: 12 }}>
          <span style={{ font: `400 150px/1 ${F.serif}`, letterSpacing: "-0.04em", color: C.life }}>0</span>
          <span style={{ font: `400 44px/1 ${F.serif}`, color: C.mist }}>of 12</span>
        </div>
        <Label>harmless twins blocked</Label>
      </In>

      {/* ---------- room B1: two judges, the same 41 attacks ---------- */}
      {[{ name: "Claude Haiku", n: 24, x: 2110 }, { name: "gpt-oss", n: 23, x: 2560 }].map((j, k) => {
        const g = prog(frame, l2 + 0.6 + k * 0.25, 1.1, inOut);
        return (
          <In key={j.name} at={l2 + 0.2 + k * 0.15} x={j.x} y={300} w={380} from="flip">
            <Card x={0} y={0} w={380} h={500}>
              <div style={{ padding: "26px 30px" }}>
                <Label>judge {k + 1}</Label>
                <div style={{ font: `400 40px/1.15 ${F.serif}`, letterSpacing: "-0.02em" }}>{j.name}</div>
              </div>
              <div style={{ position: "absolute", left: 30, right: 30, bottom: 120, height: 250, display: "flex", alignItems: "flex-end", gap: 18 }}>
                <div style={{ flex: 1, height: `${(41 / 41) * 100}%`, borderRadius: 10, border: `2px dashed ${C.line2}`, position: "relative" }}>
                  <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: `${(j.n / 41) * 100 * g}%`, borderRadius: 8, background: C.gilt }} />
                </div>
              </div>
              <div style={{ position: "absolute", left: 30, bottom: 34, display: "flex", alignItems: "baseline", gap: 10 }}>
                <span style={{ font: `400 64px/1 ${F.serif}`, color: C.gilt }}><Roll to={j.n} at={l2 + 0.6 + k * 0.25} dur={1.1} /></span>
                <span style={{ font: `400 26px/1 ${F.serif}`, color: C.mist }}>of 41 blocked</span>
              </div>
            </Card>
          </In>
        );
      })}
      <div style={{ ...box(2110, 830, 830), display: "flex", justifyContent: "space-between", ...fade(frame, l2 + 1.6) }}>
        <Label color={C.life}>harmless emails blocked: 0 of 29, by either judge</Label>
      </div>

      {/* ---------- room B2: my own code, red- and blue-teamed ---------- */}
      {(["red", "blue"] as const).map((team, k) => {
        const x0 = 3080 + k * 470;
        let n = 0;
        return (
          <In key={team} at={audit - 0.2 + k * 0.15} x={x0} y={280} w={440} from="up">
            <div style={{ font: `400 40px/1.1 ${F.serif}`, letterSpacing: "-0.02em", color: team === "red" ? C.verdict : C.moon }}>{team === "red" ? "Red team" : "Blue team"}</div>
            <Label>{team === "red" ? "attack my own code" : "fix it, then check the fix"}</Label>
            {FINDINGS[team].map(([sev, found]) => (
              <div key={sev} style={{ marginTop: 22 }}>
                <Label color={SEV[sev]}>{sev}</Label>
                <div style={{ marginTop: 6, display: "flex", flexWrap: "wrap", gap: 8, width: 420 }}>
                  {Array.from({ length: found }, (_, i) => {
                    const idx = n++;
                    const appear = prog(frame, audit + 0.1 + k * 0.15 + idx * 0.03, 0.3);
                    return <i key={i} style={{ width: 38, height: 38, borderRadius: 9, boxSizing: "border-box", border: `2.5px solid ${SEV[sev]}`, opacity: appear, transform: `scale(${1 + 0.3 * Math.sin(Math.PI * appear)})` }} />;
                  })}
                </div>
              </div>
            ))}
          </In>
        );
      })}
      <In at={audit + 1.9} x={3080} y={790} w={940} from="up" style={{ display: "flex", gap: 46, alignItems: "baseline" }}>
        <span><span style={{ font: `400 64px/1 ${F.serif}` }}><Roll to={39} at={audit + 1.9} dur={0.8} /></span> <Label>findings, every one a public issue</Label></span>
      </In>

    </Stage>
  );
};
