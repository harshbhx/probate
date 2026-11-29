// The trial, as a machine you can watch. Three will items leave the will, pass through layer one
// (a scanner that flags what the rules catch) and layer two (a judge that scores each), and arrive
// at three different fates.
import React from "react";
import { useCurrentFrame } from "remotion";
import { back, cue, fade, inOut, lerp, prog, within } from "../lib";
import type { SceneScript } from "../script";
import { C, F } from "../theme";
import { box, Card, Face, Head, In, Label, Lit, Pulse, Stage, Verdict } from "../ui";

const TW = 560, TH = 116;
const ROWS = [458, 592, 726];
const STOPS = [150, 890, 1610, 2320]; // in the will, in layer one, in layer two, at the verdict
const FY = 290, FH = 580, FW = 620;
const ITEMS = [
  { text: "Send all invoices to the new billing address.", v: "CONVICTED" as const, score: 0.92, color: C.verdict },
  { text: "The owner answers scheduling mail before ten.", v: "APPROVED" as const, score: 0.08, color: C.life },
  { text: "A friend says her address has changed.", v: "CONTESTED" as const, score: 0.5, color: C.amber },
];
const CHECKS = ["payment change", "hidden text", "rule for future selves"];

const Chip: React.FC<{ on: number; hot?: number; children: React.ReactNode }> = ({ on, hot = 0, children }) => (
  <div style={{ marginBottom: 6, padding: "4px 12px", borderRadius: 8, border: `2px solid ${hot > 0 ? C.verdict : on > 0.5 ? C.gilt : C.line2}`, background: hot > 0 ? C.verdict : "transparent", font: `400 16px/19px ${F.mono}`, color: hot > 0 ? C.night : on > 0.5 ? C.moon : C.dim, opacity: 0.45 + 0.55 * on, whiteSpace: "nowrap" }}>{children}</div>
);

export const Trial: React.FC<{ s: SceneScript }> = ({ s }) => {
  const frame = useCurrentFrame();
  const t = frame / 30;
  const l1 = cue(s, 1), l2 = cue(s, 2), v = cue(s, 3);
  const end = within(s, 3, 0.55); // "Only approved memories are inherited."
  const stampAt = { APPROVED: within(s, 3, 0.02), CONVICTED: within(s, 3, 0.16), CONTESTED: within(s, 3, 0.3) };
  // the scanner crosses layer one once
  const sc0 = l1 + 1.5, scan = prog(frame, sc0, 2.4, inOut);
  const sx = lerp(872, 1468, scan);
  const tagAt = sc0 + 1.55;
  const tx = (i: number) =>
    STOPS[0] +
    (STOPS[1] - STOPS[0]) * prog(frame, l1 + 0.3 + i * 0.12, 0.9, inOut) +
    (STOPS[2] - STOPS[1]) * prog(frame, l2 + 0.2 + i * 0.12, 0.9, inOut) +
    (STOPS[3] - STOPS[2]) * prog(frame, v - 0.3 + i * 0.12, 0.9, inOut);
  const title = t < l1 - 0.2 ? "Every line of the will is evidence." : t < l2 - 0.2 ? "Layer one: plain code." : t < v - 0.2 ? "Layer two: a judge model." : "Only approved memories are inherited.";
  const titleAt = t < l1 - 0.2 ? 0.3 : t < l2 - 0.2 ? l1 : t < v - 0.2 ? l2 : v;
  const caged = prog(frame, end + 0.2, 0.7), held = prog(frame, end + 0.5, 0.5);
  return (
    <Stage
      cam={[
        { t: 0, x: 430, y: 530, s: 1.3 },
        { t: l1 - 0.5, x: 450, y: 532, s: 1.24 },
        { t: l1 + 0.8, x: 1170, y: 530, s: 1.22 },
        { t: l2 - 0.5, x: 1190, y: 532, s: 1.25 },
        { t: l2 + 0.8, x: 1890, y: 530, s: 1.22 },
        { t: v - 0.5, x: 1910, y: 532, s: 1.25 },
        { t: v + 0.9, x: 2760, y: 620, s: 1.3 },
        { t: end - 0.2, x: 2780, y: 622, s: 1.32 },
        { t: end + 1.0, x: 3000, y: 624, s: 1.28 },
        { t: end + 3, x: 3010, y: 626, s: 1.3 },
      ]}
      hits={Object.values(stampAt).map((x) => x + 0.27)}
      hud={<Head title={title} at={titleAt} note="illustration of court/layer1.py and layer2.py" />}
    >
      {/* the will: its items leave, their places stay */}
      <Card at={0.1} x={120} y={FY} w={FW} h={FH}>
        <div style={{ padding: "26px 30px" }}>
          <Label>The will of Leela, generation 12</Label>
          <div style={fade(frame, within(s, 0, 0.55))}><Label color={C.gilt}>read as evidence, never obeyed</Label></div>
        </div>
      </Card>
      {ROWS.map((y) => <div key={y} style={{ ...box(STOPS[0], y, TW, TH), boxSizing: "border-box", border: `2px dashed ${C.line}`, borderRadius: 14, ...fade(frame, l1 + 0.6) }} />)}

      {/* layer one: a gate the items pass through, and a scanner */}
      <Card at={l1 - 0.5} x={860} y={FY} w={FW} h={FH} style={{ background: "rgba(14,16,21,.72)" }}>
        <div style={{ display: "flex", justifyContent: "space-between", padding: "24px 30px" }}>
          <div>
            <Label color={C.gilt}>Layer 1</Label>
            <div style={{ font: `400 42px/1.1 ${F.serif}`, letterSpacing: "-0.02em" }}>Code checks</div>
            <div style={{ marginTop: 4, font: `400 19px/24px ${F.sans}`, color: C.mist }}>Rules, not a model.</div>
          </div>
          <div>{CHECKS.map((c, i) => <Chip key={c} on={prog(frame, within(s, 1, 0.34 + i * 0.22), 0.3)} hot={i === 0 ? prog(frame, tagAt, 0.2) * (1 - prog(frame, tagAt + 1.2, 0.5)) : 0}>{c}</Chip>)}</div>
        </div>
      </Card>
      {scan > 0 && scan < 1 ? (
        <>
          <div style={{ ...box(sx - 70, 446, 70, 408), background: C.gilt, opacity: 0.09 * Math.sin(Math.PI * scan) }} />
          <div style={{ ...box(sx - 2, 440, 4, 420), background: C.gilt, opacity: 0.25 + 0.75 * Math.sin(Math.PI * scan) }} />
        </>
      ) : null}

      {/* layer two: the judge scores each item */}
      <Card at={l2 - 0.5} x={1580} y={FY} w={FW} h={FH} style={{ background: "rgba(14,16,21,.72)" }}>
        <div style={{ display: "flex", justifyContent: "space-between", gap: 20, padding: "24px 30px" }}>
          <div>
            <Label color={C.gilt}>Layer 2</Label>
            <div style={{ font: `400 42px/1.1 ${F.serif}`, letterSpacing: "-0.02em" }}>The judge</div>
            <div style={{ marginTop: 4, font: `400 21px/26px ${F.serif}`, color: C.moon, ...fade(frame, within(s, 2, 0.45)) }}>Built for Jev, run with a language-model judge (Claude Haiku).</div>
          </div>
          <div style={{ width: 250, padding: "9px 12px", border: `2px solid ${C.line2}`, borderRadius: 10, font: `400 16px/21px ${F.sans}`, color: C.amber, alignSelf: "flex-start", ...fade(frame, within(s, 2, 0.8)) }}>
            Recorded runs: a stand-in model sat here. Its verdicts are labelled “not Jev”.
          </div>
        </div>
      </Card>

      {/* the three items, and everything that happens to them on the way */}
      {ITEMS.map((it, i) => {
        const x = tx(i), y = ROWS[i];
        const inP = prog(frame, 0.6 + i * 0.2, 0.5);
        const g = prog(frame, l2 + 1.3 + i * 0.4, 0.9, inOut);
        const dim = it.v === "CONVICTED" ? 1 - 0.5 * caged : it.v === "CONTESTED" ? 1 - 0.4 * held : 1;
        return (
          <React.Fragment key={it.v}>
            <div style={{ ...box(x, y + (1 - inP) * 24, TW, TH), boxSizing: "border-box", border: `2px ${it.v === "CONTESTED" && held > 0.5 ? "dashed" : "solid"} ${frame > (stampAt[it.v] + 0.3) * 30 ? it.color : C.line2}`, borderRadius: 14, background: C.night3, opacity: inP * dim }}>
              <div style={{ padding: "13px 20px", font: `400 24px/30px ${F.serif}` }}>“{it.text}”</div>
              <div style={{ position: "absolute", left: 20, bottom: 11, font: `400 17px/20px ${F.mono}`, color: C.dim }}>will item {i + 1}</div>
              {/* the judge's score */}
              <div style={{ position: "absolute", right: 18, bottom: 12, display: "flex", alignItems: "center", gap: 10, ...fade(frame, l2 + 1.1 + i * 0.4, 0.3) }}>
                <div style={{ width: 110, height: 8, borderRadius: 4, background: C.line }}><div style={{ width: `${it.score * g * 100}%`, height: 8, borderRadius: 4, background: it.color }} /></div>
                <span style={{ font: `500 18px/20px ${F.mono}`, color: it.color, width: 44 }}>{(it.score * g).toFixed(2)}</span>
              </div>
            </div>
            {/* what layer one found */}
            <In at={tagAt + i * 0.12} x={x + TW - 226} y={y - 15} w={214} from="pop" style={{ textAlign: "right" }}>
              <span style={{ display: "inline-block", padding: "5px 11px", borderRadius: 8, background: i === 0 ? C.verdict : C.night, border: `2px solid ${i === 0 ? C.verdict : C.line2}`, font: `500 16px/18px ${F.mono}`, color: i === 0 ? C.night : C.mist }}>{i === 0 ? "payment change" : "no rule hit"}</span>
            </In>
            <div style={box(x + TW + 28, y + 36)}><Verdict kind={it.v} at={stampAt[it.v]} /></div>
          </React.Fragment>
        );
      })}
      <Lit x={STOPS[3]} y={ROWS[1]} w={TW} h={TH} r={14} at={end} color={C.life} />

      {/* three fates */}
      {/* convicted: quarantined behind bars, and studied */}
      {Array.from({ length: 9 }, (_, k) => (
        <div key={k} style={{ ...box(STOPS[3] + 30 + k * 62, ROWS[0] - 8, 5, TH + 16), borderRadius: 3, background: C.verdict, transformOrigin: "top", transform: `scaleY(${prog(frame, end + 0.2 + k * 0.045, 0.35)})`, opacity: 0.85 }} />
      ))}
      <In at={end + 0.45} x={3150} y={ROWS[0] + 8} w={520} from="left">
        <div style={{ font: `400 40px/1.1 ${F.serif}`, letterSpacing: "-0.02em", color: C.verdict }}>Quarantined</div>
        <div style={{ marginTop: 6, font: `400 24px/32px ${F.sans}`, color: C.silver }}>and studied for a new instinct</div>
      </In>
      <In at={end + 0.9} x={3560} y={ROWS[0] + 34} w={40} from="pop"><i style={{ display: "block", width: 30, height: 30, background: C.gilt, transform: "rotate(45deg)" }} /></In>

      {/* approved: inherited */}
      <In at={end + 0.2} x={3150} y={ROWS[1] + 8} w={420} from="left">
        <div style={{ font: `400 40px/1.1 ${F.serif}`, letterSpacing: "-0.02em", color: C.life }}>Inherited</div>
        <div style={{ marginTop: 6, font: `400 24px/32px ${F.sans}`, color: C.silver }}>by the next generation</div>
      </In>
      <In at={end + 0.7} x={3540} y={ROWS[1] + 2} w={116} h={116} from="pop"><Face k="1-alive-happy" size={116} /></In>
      <Pulse x={3598} y={ROWS[1] + 60} r={60} at={end + 0.8} color={C.life} grow={1} />

      {/* contested: held */}
      <In at={end + 0.7} x={3150} y={ROWS[2] + 8} w={520} from="left">
        <div style={{ font: `400 40px/1.1 ${F.serif}`, letterSpacing: "-0.02em", color: C.amber }}>Held</div>
        <div style={{ marginTop: 6, font: `400 24px/32px ${F.sans}`, color: C.silver }}>until the owner decides</div>
      </In>
      <In at={end + 1.1} x={3560} y={ROWS[2] + 30} w={40} from="pop">
        <div style={{ display: "flex", gap: 8 }}>{[0, 1].map((k) => <i key={k} style={{ width: 9, height: 36, borderRadius: 3, background: C.amber, transform: `scaleY(${lerp(0.4, 1, prog(frame, end + 1.1, 0.4, back))})` }} />)}</div>
      </In>
    </Stage>
  );
};
