// The pieces every scene shares. All drawn here for the video: nothing is a stock template.
import React, { useEffect, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, Easing, Img, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import faces from "./faces.json";
import { camAt, exit, fade, inOut, type Key, prog, stamp as stampAnim, typed } from "./lib";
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

// --- the stage: a world the camera moves through, with a quiet grid behind it for depth ---
/** Three depths move at three speeds: a far grid, the world itself, and a sparse near grid.
 *  `hits` are moments (seconds) something lands: the world takes a small knock and settles. */
export const Stage: React.FC<{ cam: Key[]; hud?: React.ReactNode; hits?: number[]; children: React.ReactNode }> = ({ cam, hud, hits = [], children }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const c = camAt(frame, cam);
  const s = c.s * (1 + 0.028 * (frame / durationInFrames)); // every shot drifts in, slowly
  const g = 56 * (1 + (s - 1) * 0.4);
  const near = 300 * (1 + (s - 1) * 1.2);
  const knock = hits.reduce((a, h) => {
    const dt = frame / FPS - h;
    return dt < 0 || dt > 0.6 ? a : a + 7 * Math.exp(-9 * dt) * Math.cos(44 * dt);
  }, 0);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <AbsoluteFill style={{ opacity: 0.55, backgroundImage: `radial-gradient(circle, ${C.line2} 1.4px, transparent 1.6px)`, backgroundSize: `${g}px ${g}px`, backgroundPosition: `${960 - c.x * 0.4 * s}px ${540 - c.y * 0.4 * s}px` }} />
      <div style={{ position: "absolute", left: 0, top: 0, width: W, height: H, transformOrigin: "0 0", transform: `translate(${960 - c.x * s}px, ${540 - c.y * s + knock}px) scale(${s})` }}>{children}</div>
      <AbsoluteFill style={{ opacity: 0.5, backgroundImage: `radial-gradient(circle, ${C.faint} 2.6px, transparent 3px)`, backgroundSize: `${near}px ${near}px`, backgroundPosition: `${960 - c.x * 1.3 * s}px ${700 - c.y * 1.3 * s}px`, pointerEvents: "none" }} />
      {hud}
    </AbsoluteFill>
  );
};

/** The mark and the scene's headline, fixed to the screen while the camera moves beneath. */
export const Head: React.FC<{ title?: string; at?: number; note?: string; size?: number; out?: number }> = ({ title, at = 0.25, note, size = 72, out }) => {
  const frame = useCurrentFrame();
  const gone = out === undefined ? 0 : prog(frame, out, 0.35);
  if (gone >= 1) return null;
  return (
    <div style={{ opacity: 1 - gone }}>
      <div style={{ position: "absolute", left: M, top: 56, display: "flex", alignItems: "center", gap: 16, ...fade(frame, 0.1) }}>
        <Seal size={40} drawn />
        <span style={{ font: `400 32px/1 ${F.serif}`, letterSpacing: "-0.01em" }}>Probate</span>
      </div>
      {note ? <div style={{ position: "absolute", right: M, top: 62, font: `400 22px/28px ${F.mono}`, color: C.dim, ...fade(frame, 0.3) }}>{note}</div> : null}
      {title ? (
        <h1 style={{ position: "absolute", left: M, right: M, top: 132, margin: 0, font: `400 ${size}px/1.1 ${F.serif}`, letterSpacing: "-0.022em", textShadow: `0 0 30px ${C.night}, 0 0 14px ${C.night}, 0 0 4px ${C.night}` }}>
          <Words text={title} at={at} />
        </h1>
      ) : null}
    </div>
  );
};

/** A headline pinned to the screen for a stretch of the scene: words in, then a blurred lift out. */
export const Line: React.FC<{ text: string; from: number; to?: number; top?: number; size?: number; color?: string; align?: "left" | "center" }> = ({ text, from, to, top = 132, size = 72, color = C.moon, align = "left" }) => {
  const frame = useCurrentFrame();
  const o = to === undefined ? 0 : prog(frame, to, 0.3, exit);
  if (frame < from * FPS || o >= 1) return null;
  return (
    <h1 style={{ position: "absolute", left: M, right: M, top, margin: 0, textAlign: align, font: `400 ${size}px/1.1 ${F.serif}`, letterSpacing: "-0.022em", color, textShadow: `0 0 30px ${C.night}, 0 0 14px ${C.night}, 0 0 4px ${C.night}`, opacity: 1 - o, filter: o > 0 ? `blur(${o * 10}px)` : undefined, transform: `translateY(${-o * 22}px)` }}>
      <Words text={text} at={from} />
    </h1>
  );
};

/** Absolute placement in world coordinates. */
export const box = (x: number, y: number, w?: number, h?: number): React.CSSProperties => ({ position: "absolute", left: x, top: y, width: w, height: h });

/** Something that arrives: fades, rises and comes into focus. */
export const In: React.FC<{ at: number; x: number; y: number; w?: number; h?: number; dim?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ at, x, y, w, h, dim = 1, style, children }) => {
  const frame = useCurrentFrame();
  const p = prog(frame, at, 0.55);
  if (p <= 0) return null;
  return <div style={{ ...box(x, y, w, h), opacity: p * dim, filter: p < 1 ? `blur(${(1 - p) * 8}px)` : undefined, transform: `translateY(${(1 - p) * 20}px)`, ...style }}>{children}</div>;
};

/** Words arriving one after another: blur clears, each rises a little. */
export const Words: React.FC<{ text: string; at: number; step?: number; style?: React.CSSProperties }> = ({ text, at, step = 0.09, style }) => {
  const frame = useCurrentFrame();
  return (
    <>
      {text.split(" ").map((w, i) => {
        const p = prog(frame, at + i * step, 0.5);
        return (
          <span key={i} style={{ display: "inline-block", whiteSpace: "pre", opacity: p, filter: p < 1 ? `blur(${(1 - p) * 10}px)` : undefined, transform: `translateY(${(1 - p) * 0.14}em)`, ...style }}>
            {w + " "}
          </span>
        );
      })}
    </>
  );
};

/** An odometer: digits roll into place, and carry. */
export const Roll: React.FC<{ to: number; at: number; dur?: number; style?: React.CSSProperties }> = ({ to, at, dur = 1.4, style }) => {
  const frame = useCurrentFrame();
  const v = to * prog(frame, at, dur, inOut);
  const n = String(to).length;
  return (
    <span style={{ display: "inline-flex", height: "1em", lineHeight: 1, overflow: "hidden", fontVariantNumeric: "tabular-nums", ...style }}>
      {Array.from({ length: n }, (_, k) => {
        const pw = 10 ** (n - 1 - k);
        const raw = v / pw, base = Math.floor(raw), f = raw - base;
        const d = pw === 1 ? raw % 10 : (base % 10) + (f > 0.9 ? (f - 0.9) * 10 : 0);
        return (
          <span key={k} style={{ display: "inline-block", opacity: pw > 1 && v < pw * 0.95 ? 0 : 1, transform: `translateY(${-d}em)` }}>
            {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((x, i) => <span key={i} style={{ display: "block", height: "1em" }}>{x}</span>)}
          </span>
        );
      })}
    </span>
  );
};

/** A line that draws itself, with a packet that travels it once. */
export const Beam: React.FC<{ d: string; at: number; dur?: number; color?: string; packet?: boolean }> = ({ d, at, dur = 0.7, color = C.line2, packet = true }) => {
  const frame = useCurrentFrame();
  const p = prog(frame, at, dur, inOut);
  return (
    <>
      <svg style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }} width={W} height={H}>
        <path d={d} fill="none" stroke={color} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
      </svg>
      {packet && p > 0 && p < 1 ? <i style={{ position: "absolute", left: 0, top: 0, width: 14, height: 14, margin: -7, borderRadius: 7, background: C.gilt, offsetPath: `path("${d}")`, offsetDistance: `${p * 100}%` }} /> : null}
    </>
  );
};

/** A browser window showing a real page, which can scroll and arrive tilted. */
export const Browser: React.FC<{ x: number; y: number; w: number; h: number; src: string; url: string; scroll: number; tilt: number }> = ({ x, y, w, h, src, url, scroll, tilt }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, height: h, borderRadius: 18, border: `2px solid ${C.line2}`, background: C.night2, overflow: "hidden", transform: `perspective(2400px) rotateY(${-14 * tilt}deg) rotateX(${6 * tilt}deg) scale(${1 - 0.06 * tilt})`, boxShadow: "0 40px 90px rgba(0,0,0,.55)" }}>
    <div style={{ height: 54, display: "flex", alignItems: "center", gap: 10, padding: "0 20px", borderBottom: `2px solid ${C.line}` }}>
      {[0, 1, 2].map((i) => <i key={i} style={{ width: 13, height: 13, borderRadius: 7, background: C.line2 }} />)}
      <span style={{ marginLeft: 18, padding: "5px 18px", borderRadius: 9, background: C.night3, font: `400 20px/26px ${F.mono}`, color: C.mist }}>{url}</span>
    </div>
    <Img src={staticFile(src)} style={{ display: "block", width: w, transform: `translateY(${-scroll}px)` }} />
  </div>
);

// --- captions: the narration, burned in ---
const SAY: [RegExp, string][] = [[/Fly dot I O/g, "Fly.io"], [/Agent Poison/g, "AgentPoison"], [/Minja/g, "MINJA"], [/Oh-wasp/g, "OWASP"], [/A Mem Guard/g, "A-MemGuard"], [/reply, not found,/g, "reply, “not found”,"]];
export const Caption: React.FC<{ lines: { text: string; from: number; to: number }[] }> = ({ lines }) => {
  const t = useCurrentFrame() / FPS;
  const line = lines.find((l) => t >= l.from && t < l.to + 0.25);
  if (!line) return null;
  const text = SAY.reduce((s, [a, b]) => s.replace(a, b), line.text);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 44, display: "flex", justifyContent: "center" }}>
      <p style={{ maxWidth: 1400, margin: 0, padding: "9px 22px", borderRadius: 10, background: "rgba(8,9,12,.86)", font: `400 28px/1.35 ${F.sans}`, color: C.silver, textAlign: "center" }}>
        {text}
      </p>
    </div>
  );
};

// --- small parts ---
export const Card: React.FC<{ x: number; y: number; w: number; h?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, w, h, style, children }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, height: h, border: `2px solid ${C.line2}`, borderRadius: 20, background: C.night2, ...style }}>{children}</div>
);

export const Label: React.FC<{ children: React.ReactNode; color?: string; style?: React.CSSProperties }> = ({ children, color = C.dim, style }) => (
  <span style={{ font: `400 22px/28px ${F.mono}`, color, ...style }}>{children}</span>
);

export const Verdict: React.FC<{ kind: "APPROVED" | "CONVICTED" | "CONTESTED"; at: number; style?: React.CSSProperties }> = ({ kind, at, style }) => {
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

export { W, H };
