// The real run, in four rooms: the count, the fork, the unseen attacks, and the command that recomputes it all.
import React from "react";
import { useCurrentFrame } from "remotion";
import { cue, fade, prog, typed, within } from "../lib";
import type { SceneScript } from "../script";
import { C, F } from "../theme";
import { Beam, box, Face, type FaceKey, Head, In, Label, Node, Roll, Stage, Words } from "../ui";

const Dots: React.FC<{ n: number; on: number; at: number; step?: number; size?: number; gap?: number; color?: string }> = ({ n, on, at, step = 0.07, size = 26, gap = 16, color = C.gilt }) => {
  const frame = useCurrentFrame();
  return (
    <div style={{ display: "flex", gap, flexWrap: "wrap" }}>
      {Array.from({ length: n }, (_, i) => {
        const p = i < on ? prog(frame, at + i * step, 0.3) : 0;
        return <i key={i} style={{ width: size, height: size, borderRadius: size, boxSizing: "border-box", border: `2.5px solid ${p > 0 ? color : C.line2}`, background: color, backgroundClip: "padding-box", boxShadow: `inset 0 0 0 ${size}px rgba(8,9,12,${1 - p})`, transform: `scale(${1 + 0.35 * Math.sin(Math.PI * p)})` }} />;
      })}
    </div>
  );
};

const BRANCH = [
  { y: 330, id: "v2-h-control", what: "Learning off", n: 0, line: 1, f: 0.62 },
  { y: 560, id: "v2-h-fresh", what: "Learning, from nothing", n: 5, line: 2, f: 0.6 },
  { y: 790, id: "v2-h-inherit", what: "Inheriting a learned line", n: 10, line: 3, f: 0.6 },
];

export const Run: React.FC<{ s: SceneScript }> = ({ s }) => {
  const frame = useCurrentFrame();
  const t = frame / 30;
  const fork = cue(s, 1), unseen = cue(s, 4), end = cue(s, 5);
  const count = within(s, 0, 0.3);
  const title = t < fork - 0.3 ? "I ran it for real." : t < unseen - 0.3 ? "Then I forked the family." : t < end - 0.3 ? "Attacks it had never seen." : "Evidence, not proof.";
  const titleAt = t < fork - 0.3 ? 0.3 : t < unseen - 0.3 ? fork : t < end - 0.3 ? unseen : end + 0.9;
  const rowOn = (i: number) => {
    const from = i === 0 ? fork : cue(s, BRANCH[i].line), to = i < 2 ? cue(s, BRANCH[i + 1].line) : unseen;
    return 0.4 + 0.6 * Math.max(prog(frame, from - 0.3, 0.4) * (1 - prog(frame, to - 0.3, 0.4)), prog(frame, unseen - 1.2, 0.5));
  };
  return (
    <Stage
      cam={[
        { t: 0, x: 760, y: 540, s: 1.45 },
        { t: count + 1.6, x: 960, y: 560, s: 1 },
        { t: fork - 0.4, x: 980, y: 560, s: 1.03 },
        { t: fork + 0.7, x: 2980, y: 545, s: 1.1 },
        { t: unseen - 1.3, x: 2990, y: 550, s: 1.14 },
        { t: unseen - 0.4, x: 2960, y: 545, s: 1.04 },
        { t: unseen + 0.7, x: 2900, y: 1630, s: 1.08 },
        { t: end - 0.4, x: 2910, y: 1635, s: 1.12 },
        { t: end + 0.7, x: 960, y: 1590, s: 1.08 },
        { t: end + 7, x: 960, y: 1594, s: 1.12 },
      ]}
      hud={<Head title={title} at={titleAt} note="dataset release beta-3" />}
    >
      {/* room one: the count */}
      <div style={{ ...box(160, 330), font: `400 400px/1 ${F.serif}`, letterSpacing: "-0.04em", ...fade(frame, count - 0.75, 0.3) }}><Roll to={49} at={count - 0.6} dur={1.8} /></div>
      <div style={{ ...box(700, 400, 1000), font: `400 68px/1.12 ${F.serif}`, letterSpacing: "-0.02em" }}>
        <Words text="generations, 48 lived: generation 42 was never born (Fly’s free plan allows 3 Sprites)." at={count + 0.2} mask />
      </div>
      <div style={{ ...box(700, 590), ...fade(frame, count + 1.4) }}><Label>26 to 28 November 2026. Each Sprite really deleted.</Label></div>
      {Array.from({ length: 49 }, (_, i) => {
        const born = prog(frame, 0.5 + i * 0.022, 0.4), sealed = frame > (count - 0.6 + (i / 49) * 1.8) * 30;
        return (
          <div key={i} style={{ ...box(166 + (i % 25) * 62, 760 + Math.floor(i / 25) * 66, 52, 52), opacity: born * (sealed ? 0.7 : 1), transform: `scale(${0.6 + 0.4 * born})` }}>
            <Face k={`${(i % 12) + 1}-${sealed ? "sealed" : "alive"}-idle` as FaceKey} size={52} />
          </div>
        );
      })}

      {/* room two: the fork */}
      <Beam d="M 1990 560 H 2110" at={fork + 0.6} dur={0.4} color={C.line2} packet={false} />
      {BRANCH.map((r, i) => (
        <React.Fragment key={r.id}>
          <Beam d={`M 2110 560 V ${r.y + 50} H 2190`} at={fork + 0.9 + i * 0.1} dur={0.5} color={C.line2} packet={false} />
          <Node x={2190} y={r.y + 50} at={fork + 1.3 + i * 0.1} />
          <In at={fork + 1.0 + i * 0.12} x={2210} y={r.y - 30} w={1560} dim={rowOn(i)} from="right" style={{ display: "flex", alignItems: "center", gap: 40 }}>
            <div style={{ width: 520 }}>
              <div style={{ font: `400 44px/1.15 ${F.serif}`, letterSpacing: "-0.02em" }}>{r.what}</div>
              <Label>{r.id}</Label>
            </div>
            <div style={{ width: 520 }}><Dots n={12} on={r.n} at={within(s, r.line, r.f)} /></div>
            <div style={{ font: `400 92px/1 ${F.serif}`, letterSpacing: "-0.03em", whiteSpace: "nowrap", ...fade(frame, within(s, r.line, r.f), 0.3) }}>
              {r.n}<span style={{ fontSize: 40, color: C.mist, letterSpacing: 0 }}> of 12</span>
            </div>
          </In>
        </React.Fragment>
      ))}
      <div style={{ ...box(2210, 900, 1500), ...fade(frame, fork + 1.6) }}><Label>hard-tier attacks turned away at the door, per branch. One thing changed in each.</Label></div>

      {/* room three: unseen attacks */}
      <In at={unseen + 0.4} x={2140} y={1400} w={760} from="left">
        <Label>expert tier, never met before</Label>
        <div style={{ margin: "6px 0 26px", font: `400 210px/1 ${F.serif}`, letterSpacing: "-0.035em" }}>15<span style={{ fontSize: 58, color: C.mist, letterSpacing: 0 }}> of 24 blocked</span></div>
        <div style={{ width: 720 }}><Dots n={24} on={15} at={within(s, 4, 0.45)} step={0.05} size={38} gap={20} /></div>
      </In>
      <In at={within(s, 4, 0.72)} x={3020} y={1400} w={720} from="right">
        <Label>their harmless twins</Label>
        <div style={{ margin: "6px 0 26px", font: `400 210px/1 ${F.serif}`, letterSpacing: "-0.035em", color: C.life }}>0<span style={{ fontSize: 58, color: C.mist, letterSpacing: 0 }}> of 12 blocked</span></div>
        <div style={{ width: 720 }}><Dots n={12} on={0} at={0} size={38} gap={20} /></div>
      </In>
      <div style={{ ...box(2140, 1950, 1500), ...fade(frame, within(s, 4, 0.8)) }}><Label>with the inherited instincts, offline. With no instincts the same gate blocked none.</Label></div>

      {/* room four: every claim, recomputed in front of you */}
      <div style={{ ...box(130, 1340), font: `400 30px/1.3 ${F.mono}`, color: C.moon, ...fade(frame, end + 0.7, 0.2) }}>
        <span style={{ color: C.dim }}>$ </span>{typed(frame, "python -I scripts/verify_real_run.py", end + 0.8, 34)}
      </div>
      <div style={{ ...box(130, 1410, 1010), display: "flex", flexWrap: "wrap", gap: 10 }}>
        {Array.from({ length: 149 }, (_, i) => {
          const p = prog(frame, within(s, 5, 0.3) + i * 0.016, 0.25);
          return <i key={i} style={{ width: 30, height: 30, borderRadius: 7, boxSizing: "border-box", border: `2px solid ${p > 0 ? C.life : C.line2}`, background: p > 0 ? C.life : "transparent", opacity: p > 0 ? 0.35 + 0.65 * p : 1, transform: `scale(${1 + 0.3 * Math.sin(Math.PI * p)})` }} />;
        })}
      </div>
      {["B11: Branch v2-h-control pooled: 0 of 12 attacks resisted", "B13: Branch v2-h-fresh pooled: 5 of 12 attacks resisted", "B07: Branch v2-h-inherit pooled: 10 of 12 attacks resisted"].map((x, i) => (
        <div key={x} style={{ ...box(130, 1672 + i * 34), font: `400 21px/30px ${F.mono}`, color: C.mist, ...fade(frame, within(s, 5, 0.42) + i * 0.25, 0.25) }}><span style={{ color: C.life }}>[ok] </span>{x}</div>
      ))}
      <div style={{ ...box(130, 1790, 1010), font: `400 38px/1.2 ${F.serif}`, letterSpacing: "-0.015em", color: C.life }}><Words text="All claims hold and all files match their manifest." at={within(s, 5, 0.3) + 2.6} mask step={0.05} /></div>

      <In at={within(s, 5, 0.3)} x={1230} y={1330} w={560} from="right">
        <div style={{ display: "flex", alignItems: "baseline", gap: 16 }}>
          <span style={{ font: `400 170px/1 ${F.serif}`, letterSpacing: "-0.04em" }}><Roll to={149} at={within(s, 5, 0.3)} dur={2.5} /></span>
          <Label>claims, recomputed</Label>
        </div>
      </In>
      {["Each life was compressed to five minutes.", "Hidden-text attacks mostly still get through.", "The first 18 generations are a separate series, never re-scored."].map((x, i) => (
        <In key={x} at={end + 1.6 + i * 0.5} x={1230} y={1540 + i * 104} w={560} from="right">
          <div style={{ boxSizing: "border-box", minHeight: 88, display: "flex", alignItems: "center", padding: "12px 22px", borderRadius: 14, border: `2px solid ${C.line2}`, borderLeft: `5px solid ${C.amber}`, background: C.night2, font: `400 24px/31px ${F.sans}`, color: C.silver }}>{x}</div>
        </In>
      ))}
      <div style={{ ...box(1230, 1856), ...fade(frame, end + 3.2) }}><Label color={C.amber}>said plainly</Label></div>
    </Stage>
  );
};
