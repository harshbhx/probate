// The pieces every scene shares. All drawn here for the video: nothing is a stock template.
import React, { useEffect, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import faces from "./faces.json";
import { fade, prog, stamp as stampAnim, typed } from "./lib";
import { C, F, FPS, H, M, W } from "./theme";

// --- fonts: the brand's own three, loaded before the first frame ---
const FONTS: [string, string, string][] = [
  ["Newsreader", "fonts/newsreader.woff2", "200 800"],
  ["Geist", "fonts/geist.woff2", "100 900"],
  ["Geist Mono", "fonts/geist-mono.woff2", "100 900"],
];
export const useFonts = () => {
  const [handle] = useState(() => delayRender("fonts"));
  useEffect(() => {
    Promise.all(
      FONTS.map(([family, file, weight]) => {
        const f = new FontFace(family, `url(${staticFile(file)}) format("woff2")`, { weight });
        return f.load().then((x) => (document.fonts as unknown as { add(f: FontFace): void }).add(x));
      }),
    ).then(() => continueRender(handle));
  }, [handle]);
};

// --- the seal: Probate's mark, drawn on ---
export const Seal: React.FC<{ size: number; at?: number; drawn?: boolean }> = ({ size, at = 0, drawn }) => {
  const frame = useCurrentFrame();
  const p = (from: number, dur: number) => (drawn ? 1 : prog(frame, at + from, dur));
  const dash = (v: number) => ({ pathLength: 1, strokeDasharray: 1, strokeDashoffset: 1 - v });
  return (
    <svg viewBox="0 0 64 64" width={size} height={size}>
      <circle cx="32" cy="32" r="29" fill="none" stroke={C.gilt} strokeWidth="2.5" {...dash(p(0, 0.8))} transform="rotate(-90 32 32)" />
      <circle cx="32" cy="32" r="24.5" fill="none" stroke={C.gilt} strokeWidth="1" opacity={0.7 * p(0.3, 0.6)} />
      <g fill="none" stroke={C.moon} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
        <path d="M32 18.5 V24 H22.5 V30" {...dash(p(0.5, 0.5))} />
        <path d="M32 24 H41.5 V30" {...dash(p(0.6, 0.5))} />
        <path d="M22.5 36 V43" {...dash(p(0.8, 0.4))} />
        <path d="M41.5 36 V38.5" {...dash(p(0.8, 0.4))} />
      </g>
      <g fill={C.moon} opacity={p(0.9, 0.4)}>
        <circle cx="32" cy="16" r="2.6" />
        <circle cx="22.5" cy="33" r="2.6" />
        <circle cx="41.5" cy="33" r="2.6" />
        <circle cx="22.5" cy="46" r="2.6" />
      </g>
      <path d="M38 43.5 L45.5 40" stroke={C.verdict} strokeWidth="2.6" strokeLinecap="round" {...dash(p(1.1, 0.3))} />
    </svg>
  );
};

// --- a family face (kinfaces, the same generator as the site) ---
export type FaceKey = `${number}-${"alive" | "sealed"}-${"idle" | "happy" | "alert"}`;
export const Face: React.FC<{ k: FaceKey; size: number; style?: React.CSSProperties }> = ({ k, size, style }) => (
  <div
    style={{ width: size, height: size, ...style }}
    dangerouslySetInnerHTML={{
      __html: (faces as Record<string, string>)[k].replace('width="64" height="64"', `width="${size}" height="${size}"`),
    }}
  />
);

// --- the frame: mark, section, and the register line that shows where we are ---
export const Frame: React.FC<{ section: string; progress: number; children: React.ReactNode }> = ({ section, progress, children }) => (
  <AbsoluteFill style={{ background: C.night, color: C.moon, fontFamily: F.sans }}>
    {children}
    {section ? (
      <div style={{ position: "absolute", left: M, top: 64, display: "flex", alignItems: "center", gap: 18 }}>
        <Seal size={44} drawn />
        <span style={{ font: `400 34px/1 ${F.serif}`, letterSpacing: "-0.01em" }}>Probate</span>
        <span style={{ marginLeft: 8, paddingLeft: 24, borderLeft: `2px solid ${C.line2}`, fontSize: 26, lineHeight: "34px", color: C.mist }}>{section}</span>
      </div>
    ) : null}
    <div style={{ position: "absolute", left: M, right: M, bottom: 48, height: 2, background: C.line }}>
      <div style={{ width: `${progress * 100}%`, height: 2, background: C.gilt }} />
    </div>
  </AbsoluteFill>
);

// --- captions: the narration, burned in ---
const SAY: [RegExp, string][] = [[/Fly dot I O/g, "Fly.io"], [/A P I/g, "API"], [/not found reply/g, "“not found” reply"]];
export const Caption: React.FC<{ lines: { text: string; from: number; to: number }[] }> = ({ lines }) => {
  const t = useCurrentFrame() / FPS;
  const line = lines.find((l) => t >= l.from && t < l.to + 0.25);
  if (!line) return null;
  const text = SAY.reduce((s, [a, b]) => s.replace(a, b), line.text);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 84, display: "flex", justifyContent: "center" }}>
      <p style={{ maxWidth: 1380, margin: 0, padding: "12px 26px", borderRadius: 12, background: "rgba(8,9,12,.82)", font: `400 32px/1.35 ${F.sans}`, color: C.silver, textAlign: "center" }}>
        {text}
      </p>
    </div>
  );
};

// --- small parts ---
export const Title: React.FC<{ children: React.ReactNode; at?: number; top?: number; size?: number }> = ({ children, at = 0.2, top = 170, size = 76 }) => {
  const frame = useCurrentFrame();
  const p = prog(frame, at, 0.7);
  return (
    <h1 style={{ position: "absolute", left: M, right: M, top, margin: 0, font: `400 ${size}px/1.08 ${F.serif}`, letterSpacing: "-0.022em", opacity: p, transform: `translateY(${(1 - p) * 20}px)` }}>
      {children}
    </h1>
  );
};

export const Card: React.FC<{ x: number; y: number; w: number; h?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, w, h, style, children }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, height: h, border: `2px solid ${C.line2}`, borderRadius: 20, background: C.night2, ...style }}>{children}</div>
);

export const Label: React.FC<{ children: React.ReactNode; color?: string; style?: React.CSSProperties }> = ({ children, color = C.dim, style }) => (
  <span style={{ font: `400 22px/28px ${F.mono}`, color, ...style }}>{children}</span>
);

export const Verdict: React.FC<{ kind: "APPROVED" | "CONVICTED" | "HELD"; at: number; style?: React.CSSProperties }> = ({ kind, at, style }) => {
  const frame = useCurrentFrame();
  const color = kind === "APPROVED" ? C.life : kind === "CONVICTED" ? C.verdict : C.amber;
  return (
    <span style={{ display: "inline-block", border: `3px solid ${color}`, borderRadius: 10, padding: "8px 16px", font: `600 24px/1 ${F.mono}`, letterSpacing: ".12em", color, ...stampAnim(frame, at), ...style }}>
      {kind}
    </span>
  );
};

/** A terminal that types its commands and prints their replies on cue. */
export const Terminal: React.FC<{ x: number; y: number; w: number; h: number; lines: { at: number; cmd?: string; out?: string; color?: string }[] }> = ({ x, y, w, h, lines }) => {
  const frame = useCurrentFrame();
  return (
    <Card x={x} y={y} w={w} h={h} style={{ background: "#0b0c10", padding: "58px 34px 0" }}>
      <div style={{ position: "absolute", left: 28, top: 24, display: "flex", gap: 10 }}>
        {[0, 1, 2].map((i) => <i key={i} style={{ width: 13, height: 13, borderRadius: 7, background: C.line2 }} />)}
      </div>
      {lines.map((l, i) =>
        frame < l.at * FPS ? null : (
          <div key={i} style={{ font: `400 25px/40px ${F.mono}`, whiteSpace: "pre", color: l.color ?? C.silver }}>
            {l.cmd !== undefined ? (
              <><span style={{ color: C.dim }}>$ </span>{typed(frame, l.cmd, l.at)}</>
            ) : (
              <span style={fade(frame, l.at, 0.25)}>{l.out}</span>
            )}
          </div>
        ),
      )}
    </Card>
  );
};

/** A marker pen sweeping across a phrase (one line of text). */
export const Mark: React.FC<{ at: number; color?: string; children: React.ReactNode }> = ({ at, color = C.verdict, children }) => {
  const frame = useCurrentFrame();
  const p = prog(frame, at, 0.5);
  return (
    <span style={{ position: "relative", display: "inline-block" }}>
      <i style={{ position: "absolute", left: -6, right: -6, top: 2, bottom: 0, borderRadius: 6, background: color, opacity: 0.2, transformOrigin: "left", transform: `scaleX(${p})` }} />
      <i style={{ position: "absolute", left: -6, right: -6, bottom: -2, height: 3, background: color, transformOrigin: "left", transform: `scaleX(${p})` }} />
      <span style={{ position: "relative" }}>{children}</span>
    </span>
  );
};

export const Note: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div style={{ position: "absolute", right: M, top: 70, font: `400 22px/28px ${F.mono}`, color: C.dim }}>{children}</div>
);
export { W, H };
