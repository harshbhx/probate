// Everything is written down: the landing page, the data page and the docs, as they really look.
import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { cue, fade, inOut, prog, within } from "../lib";
import type { SceneScript } from "../script";
import { C, F } from "../theme";
import { box, Browser, Head, Stage } from "../ui";

const PAGES = [
  { x: 210, src: "shots/landing.jpg", url: "probate.dualmindlab.tech", name: "The landing page", sub: "What it is, shown with real court output." },
  { x: 1810, src: "shots/data.jpg", url: "probate.dualmindlab.tech/data", name: "The data page", sub: "All 49 generations (48 lived; generation 42 was never born), drawn from the dataset." },
  { x: 3410, src: "shots/docs.jpg", url: "probate.dualmindlab.tech/docs/for-judges", name: "The docs", sub: "The court, the threat model, the limits, a guide for judges." },
];

export const Docs: React.FC<{ s: SceneScript }> = ({ s }) => {
  const frame = useCurrentFrame();
  const t = frame / 30;
  const a = within(s, 0, 0.62), b = cue(s, 1), wide = within(s, 1, 0.72);
  const sc = (from: number, dur: number, px: number) => interpolate(prog(frame, from, dur, inOut), [0, 1], [0, px]);
  const arrive = 1 - prog(frame, 0.1, 1.1, inOut);
  return (
    <Stage
      cam={[
        { t: 0, x: 960, y: 610, s: 0.92 },
        { t: 1.2, x: 960, y: 610, s: 1 },
        { t: a - 0.5, x: 980, y: 610, s: 1.03 },
        { t: a + 0.6, x: 2560, y: 610, s: 1 },
        { t: b - 0.5, x: 2580, y: 610, s: 1.03 },
        { t: b + 0.6, x: 4160, y: 610, s: 1 },
        { t: wide - 0.3, x: 4180, y: 610, s: 1.03 },
        { t: wide + 1.3, x: 2560, y: 690, s: 0.355 },
      ]}
      hud={<Head title={t < wide ? (t < a - 0.3 ? "I wrote everything down." : t < b - 0.3 ? "A data page for every generation." : "And full docs.") : undefined} at={t < a - 0.3 ? 0.3 : t < b - 0.3 ? a : b} />}
    >
      <Browser x={PAGES[0].x} y={290} w={1500} h={740} src={PAGES[0].src} url={PAGES[0].url} scroll={sc(1.6, a - 2.0, 760)} tilt={arrive} />
      <Browser x={PAGES[1].x} y={290} w={1500} h={740} src={PAGES[1].src} url={PAGES[1].url} scroll={sc(a + 0.7, b - a - 1.0, 1000)} tilt={(1 - prog(frame, a - 0.4, 1.0, inOut)) * 0.8} />
      <Browser x={PAGES[2].x} y={290} w={1500} h={740} src={PAGES[2].src} url={PAGES[2].url} scroll={sc(b + 0.8, wide - b - 1.0, 640)} tilt={(1 - prog(frame, b - 0.4, 1.0, inOut)) * 0.8} />
      {PAGES.map((p, i) => (
        <div key={p.name} style={{ ...box(p.x, 1090, 1500), ...fade(frame, wide + 0.5 + i * 0.15) }}>
          <div style={{ font: `400 120px/1.1 ${F.serif}`, letterSpacing: "-0.02em" }}>{p.name}</div>
          <div style={{ marginTop: 16, font: `400 62px/1.25 ${F.sans}`, color: C.mist }}>{p.sub}</div>
        </div>
      ))}
      <div style={{ ...box(210, -60, 4700), ...fade(frame, wide + 0.6) }}>
        <span style={{ font: `400 190px/1 ${F.serif}`, letterSpacing: "-0.025em" }}>Nothing asks to be taken on trust.</span>
      </div>
    </Stage>
  );
};
