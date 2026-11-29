// Why this exists: three ordinary powers that are dangerous together, and what memory adds to them.
import React from "react";
import { useCurrentFrame } from "remotion";
import { cue, fade, prog, within } from "../lib";
import type { SceneScript } from "../script";
import { C, F } from "../theme";
import { Beam, box, Face, Head, In, Label, Node, Pulse, Stage, Words } from "../ui";

const RINGS = [
  { cx: 780, cy: 480, name: "Private data", sub: "the owner’s inbox", lx: 500, ly: 350, f: 0.48 },
  { cx: 1140, cy: 480, name: "Mail from strangers", sub: "anyone can write to it", lx: 1100, ly: 350, f: 0.68 },
  { cx: 960, cy: 790, name: "Power to act", sub: "it replies, files, pays", lx: 790, ly: 920, f: 0.86 },
];
const R = 300;

export const Why: React.FC<{ s: SceneScript }> = ({ s }) => {
  const frame = useCurrentFrame();
  const b = cue(s, 1);
  const zoom = prog(frame, b, 1.2);
  return (
    <Stage
      cam={[
        { t: 0, x: 760, y: 470, s: 1.6 },
        { t: within(s, 0, 0.16), x: 900, y: 560, s: 1.5 },
        { t: within(s, 0, 0.42), x: 940, y: 580, s: 1.42 },
        { t: within(s, 0, 0.42) + 1.2, x: 960, y: 640, s: 0.95 },
        { t: b - 0.2, x: 960, y: 640, s: 0.98 },
        { t: b + 1.3, x: 960, y: 590, s: 2.5 },
        { t: b + 5.5, x: 960, y: 590, s: 2.7 },
      ]}
      hud={<Head title={frame < (b - 0.2) * 30 ? "Why I built this." : undefined} size={84} />}
    >
      <svg style={box(0, 0)} width={1920} height={1080} overflow="visible">
        {RINGS.map((r) => {
          const p = prog(frame, within(s, 0, r.f) - 0.5, 0.9);
          return <circle key={r.name} cx={r.cx} cy={r.cy} r={R} fill={C.night3} fillOpacity={0.5 * p} stroke={C.line2} strokeWidth={3} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} transform={`rotate(-90 ${r.cx} ${r.cy})`} />;
        })}
      </svg>
      {RINGS.map((r) => (
        <In key={r.name} at={within(s, 0, r.f) - 0.3} x={r.lx} y={r.ly} w={380} dim={1 - 0.75 * zoom} style={{ textAlign: "center" }}>
          <div style={{ font: `400 48px/1.15 ${F.serif}`, letterSpacing: "-0.015em" }}>{r.name}</div>
          <div style={{ marginTop: 8, font: `400 27px/34px ${F.sans}`, color: C.mist }}>{r.sub}</div>
        </In>
      ))}
      <div style={{ ...box(1300, 1040, 500), textAlign: "right", ...fade(frame, within(s, 0, 0.9)), opacity: (1 - zoom) * prog(frame, within(s, 0, 0.9), 0.5) }}>
        <Label>after the “lethal trifecta”, S. Willison, 2025</Label>
      </div>

      {RINGS.map((r) => <Node key={r.name} x={r.cx} y={r.cy - R} at={within(s, 0, r.f) + 0.35} size={14} color={C.line2} />)}
      <Beam d="M 1560 150 C 1380 260, 1120 420, 968 560" at={b + 0.5} dur={0.9} color={C.verdict} />
      <Pulse x={960} y={590} r={40} at={b + 1.35} color={C.verdict} grow={2.2} />

      {/* my agent, in the middle of all three */}
      <In at={within(s, 0, 0.2)} x={895} y={520} w={130} from="pop" dim={1 - prog(frame, b + 0.2, 0.5)} style={{ textAlign: "center" }}>
        <Face k="12-alive-idle" size={130} />
        <Label>my agent</Label>
      </In>
      <Pulse x={960} y={585} r={70} at={within(s, 0, 0.2) + 0.1} grow={1.2} />

      {/* the overlap: where a poisoned note lands, and what memory makes of it */}
      <In at={b + 0.9} x={860} y={545} w={200} style={{ textAlign: "center" }}>
        <div style={{ font: `400 11px/15px ${F.mono}`, color: C.gilt }}>+ memory</div>
        <div style={{ marginTop: 6, padding: "7px 8px", border: `1.5px solid ${C.verdict}`, borderRadius: 6, background: C.night, font: `400 11px/15px ${F.sans}`, color: C.moon }}>
          <Words text="one poisoned note" at={b + 1.5} step={0.07} />
        </div>
        <div style={{ margin: "5px auto", width: 1.5, height: 16, background: C.verdict, transformOrigin: "top", transform: `scaleY(${prog(frame, b + 2.6, 0.4)})` }} />
        <div style={{ padding: "7px 8px", borderRadius: 6, background: C.verdict, font: `500 11px/15px ${F.sans}`, color: C.night, ...fade(frame, b + 2.9, 0.3) }}>a rule it follows for good</div>
      </In>
    </Stage>
  );
};
