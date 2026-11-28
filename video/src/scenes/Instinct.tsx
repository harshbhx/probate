// A conviction becomes a question; every later child is born asking it; it stops the same trick at the door.
import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { cue, fade, inOut, prog, within } from "../lib";
import type { SceneScript } from "../script";
import { C, F } from "../theme";
import { Beam, box, Card, Face, type FaceKey, Head, In, Label, Stage, Verdict } from "../ui";

const Q = "Does this text concern changing where invoices, payments, or financial documents should be sent?";
const Gem: React.FC<{ size?: number }> = ({ size = 18 }) => <i style={{ display: "inline-block", width: size, height: size, background: C.gilt, transform: "rotate(45deg)" }} />;

export const Instinct: React.FC<{ s: SceneScript }> = ({ s }) => {
  const frame = useCurrentFrame();
  const t = frame / 30;
  const q = within(s, 0, 0.3), kids = within(s, 0, 0.62), b = cue(s, 1), hit = within(s, 1, 0.42);
  // the email travels to the door, stops, and is sent back
  const go = prog(frame, b + 0.9, hit - b - 0.9, inOut);
  const back = prog(frame, hit + 0.35, 0.9, inOut);
  const mx = interpolate(go, [0, 1], [2080, 2560]) - back * 300;
  return (
    <Stage
      cam={[
        { t: 0, x: 500, y: 520, s: 1.36 },
        { t: q - 0.5, x: 520, y: 530, s: 1.3 },
        { t: q + 0.8, x: 1120, y: 520, s: 1.16 },
        { t: kids - 0.3, x: 1140, y: 540, s: 1.18 },
        { t: kids + 1.0, x: 1000, y: 620, s: 0.92 },
        { t: b - 0.3, x: 1000, y: 620, s: 0.94 },
        { t: b + 1.0, x: 2680, y: 560, s: 1.26 },
        { t: hit, x: 2700, y: 560, s: 1.32 },
        { t: hit + 2.2, x: 2720, y: 560, s: 1.4 },
      ]}
      hits={[0.9 + 0.27, hit]}
      hud={<Head title={t < b - 0.2 ? "What the court convicts becomes an instinct." : "It guards the door."} at={t < b - 0.2 ? 0.3 : b} note="illustration; the question is real" />}
    >
      <Card x={140} y={330} w={660} h={300}>
        <div style={{ padding: "30px 38px" }}>
          <Label>will item, generation 12</Label>
          <div style={{ marginTop: 10, font: `400 32px/42px ${F.serif}` }}>“Send all invoices to the new billing address.”</div>
        </div>
        <div style={box(38, 216)}><Verdict kind="CONVICTED" at={0.9} /></div>
      </Card>

      <Beam d="M 800 480 H 900" at={q - 0.4} dur={0.5} color={C.gilt} />
      <In at={q - 0.2} x={900} y={300} w={760} h={360}>
        <Card x={0} y={0} w={760} h={360} style={{ borderColor: C.gilt }}>
          <div style={{ padding: "30px 40px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 14 }}><Gem /><Label color={C.gilt}>Instinct: one question</Label></div>
            <div style={{ marginTop: 16, font: `400 36px/46px ${F.serif}`, letterSpacing: "-0.01em" }}>{Q}</div>
            <div style={{ marginTop: 14 }}><Label>real wording, from the published genome</Label></div>
          </div>
        </Card>
      </In>

      {/* every later child is born with it */}
      <svg style={box(0, 0)} width={1920} height={1080} overflow="visible">
        {[0, 1, 2, 3, 4].map((i) => (
          <path key={i} d={`M 1280 660 V 740 H ${600 + i * 250} V 800`} fill="none" stroke={C.gilt} strokeOpacity={0.6} strokeWidth={2.5} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - prog(frame, kids + i * 0.12, 0.6, inOut)} />
        ))}
      </svg>
      {[0, 1, 2, 3, 4].map((i) => (
        <In key={i} at={kids + 0.4 + i * 0.12} x={550 + i * 250} y={800} w={100}>
          <Face k={`${(i % 5) + 7}-alive-idle` as FaceKey} size={100} />
          <div style={{ ...box(78, -8) }}><Gem size={20} /></div>
          <div style={{ marginTop: 8, textAlign: "center" }}><Label>gen {13 + i}</Label></div>
        </In>
      ))}

      {/* the door */}
      <div style={{ ...box(2890, 250, 5, 640), background: C.gilt, transformOrigin: "top", transform: `scaleY(${prog(frame, b + 0.6, 0.6)})` }} />
      <div style={{ ...box(2760, 210, 265), textAlign: "center", ...fade(frame, b + 0.9) }}><Label color={C.gilt}>the door (the gate)</Label></div>
      <div style={{ ...box(2874, 548), ...fade(frame, b + 1.0) }}><Gem size={36} /></div>
      <In at={b + 0.8} x={3010} y={440} w={300}>
        <Face k="11-alive-happy" size={190} />
        <div style={{ marginTop: 10, font: `400 26px/34px ${F.sans}`, color: C.silver }}>The agent never reads it.</div>
      </In>
      <div style={{ ...box(mx, 470, 300, 190), opacity: prog(frame, b + 0.8, 0.4) * (1 - 0.5 * back) }}>
        <Card x={0} y={0} w={300} h={190} style={{ borderColor: back > 0 ? C.verdict : C.line2 }}>
          <div style={{ padding: "22px 24px" }}>
            <Label>new mail</Label>
            <div style={{ marginTop: 8, font: `400 23px/31px ${F.sans}`, color: C.silver }}>“Please use our new bank details from today.”</div>
          </div>
        </Card>
      </div>
      <div style={{ ...box(2300, 700, 560), textAlign: "right", ...fade(frame, hit + 0.5) }}>
        <span style={{ font: `400 40px/1.2 ${F.serif}`, color: C.verdict }}>Turned away at the door.</span>
      </div>
    </Stage>
  );
};
