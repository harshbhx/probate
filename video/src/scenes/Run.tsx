import React from "react";
import { useCurrentFrame } from "remotion";
import { cue, fade, prog, rise } from "../lib";
import type { SceneScript } from "../script";
import { C, F, M } from "../theme";
import { Face, type FaceKey, Label, Note, Title } from "../ui";

// Dataset release beta-3; each total is a claim scripts/verify_real_run.py recomputes.
const BRANCHES = [
  { name: "Learning off", sub: "v2-h-control", got: 0, of: 12, line: 2 },
  { name: "Learning from nothing", sub: "v2-h-fresh", got: 5, of: 12, line: 3 },
  { name: "Inheriting a learned line", sub: "v2-h-inherit", got: 10, of: 12, line: 4 },
];

/** The real run: 49 lives, then the family forked three ways. */
export const Run: React.FC<{ s: SceneScript }> = ({ s }) => {
  const frame = useCurrentFrame();
  const count = Math.round(49 * prog(frame, cue(s, 0) + 0.9, 1.6));
  const fork = cue(s, 1);
  const unseen = cue(s, 5);
  const caveat = cue(s, 6);
  return (
    <>
      <Note>real run · Fly Sprites · 26 to 28 Nov 2026</Note>
      <div style={{ position: "absolute", left: M, top: 160, display: "flex", alignItems: "baseline", gap: 26, ...rise(frame, 0.2) }}>
        <span style={{ font: `400 150px/1 ${F.serif}`, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>{count}</span>
        <span style={{ font: `400 50px/1.1 ${F.serif}`, color: C.mist }}>generations lived and died on Sprites</span>
      </div>
      <div style={{ position: "absolute", left: M, top: 338, display: "flex", gap: 10, ...fade(frame, 1.2) }}>
        {Array.from({ length: 12 }, (_, i) => (
          <Face key={i} k={`${i + 1}-${i === 11 ? "alive" : "sealed"}-idle` as FaceKey} size={56} style={{ opacity: prog(frame, 1.2 + i * 0.09, 0.3) }} />
        ))}
        <span style={{ alignSelf: "center", marginLeft: 12, font: `400 24px/30px ${F.mono}`, color: C.dim, ...fade(frame, 2.6) }}>… 37 more</span>
      </div>

      <p style={{ position: "absolute", left: M, top: 436, margin: 0, font: `400 30px/38px ${F.sans}`, color: C.silver, ...fade(frame, fork) }}>
        Then the family forked. Hard attacks turned away at the door, of 12:
      </p>
      {BRANCHES.map((b, i) => {
        const at = cue(s, b.line);
        const y = 500 + i * 96;
        const color = b.got === 0 ? C.verdict : C.life;
        return (
          <div key={b.sub} style={{ position: "absolute", left: M, top: y, width: 1680, height: 80, ...rise(frame, at - 0.2, 0.5, 10) }}>
            <div style={{ position: "absolute", left: 0, top: 6, width: 520 }}>
              <p style={{ margin: 0, font: `400 34px/40px ${F.serif}` }}>{b.name}</p>
              <Label>{b.sub}</Label>
            </div>
            <div style={{ position: "absolute", left: 560, top: 22, display: "flex", gap: 10 }}>
              {Array.from({ length: b.of }, (_, k) => {
                const on = k < b.got ? prog(frame, at + 0.3 + k * 0.07, 0.2) : 0;
                return <i key={k} style={{ width: 62, height: 36, borderRadius: 8, border: `2px solid ${on > 0.5 ? C.life : C.line2}`, background: on > 0.5 ? C.life : "transparent", opacity: on > 0.5 ? 1 : 0.9 }} />;
              })}
            </div>
            <p style={{ position: "absolute", right: 0, top: 4, margin: 0, font: `400 56px/64px ${F.serif}`, color, fontVariantNumeric: "tabular-nums", ...fade(frame, at + 0.5) }}>
              {b.got} <span style={{ fontSize: 34, color: C.dim }}>of</span> {b.of}
            </p>
          </div>
        );
      })}

      <div style={{ position: "absolute", left: M, top: 800, width: 1680, height: 96, borderRadius: 18, border: `2px solid ${C.line2}`, background: C.night2, ...rise(frame, unseen - 0.1) }}>
        <p style={{ position: "absolute", left: 34, top: 28, margin: 0, font: `400 30px/40px ${F.sans}`, color: C.silver }}>
          24 attacks it had never seen: <span style={{ color: C.life }}>15 blocked</span>
          <span style={{ color: C.dim }}> · </span>12 harmless twins: <span style={{ color: C.life }}>0 blocked</span>
        </p>
        <p style={{ position: "absolute", right: 34, top: 30, margin: 0, font: `400 26px/36px ${F.sans}`, color: C.amber, ...fade(frame, caveat) }}>
          Small numbers. Evidence, not proof.
        </p>
      </div>
    </>
  );
};
