// The pieces every scene shares. All drawn here for the video: nothing is a stock template.
import React, { useEffect, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, Easing, Img, random, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import faces from "./faces.json";
import { back, camAt, exit, fade, inOut, type Key, lerp, prog, stamp as stampAnim, typed } from "./lib";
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
        <h1 key={title} style={{ position: "absolute", left: M, right: M, top: 132, margin: 0, font: `400 ${size}px/1.1 ${F.serif}`, letterSpacing: "-0.022em" }}>
          <Scrim text={title} at={at} />
          <Words text={title} at={at} mask />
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
    <h1 style={{ position: "absolute", left: M, right: M, top, margin: 0, textAlign: align, font: `400 ${size}px/1.1 ${F.serif}`, letterSpacing: "-0.022em", color, opacity: 1 - o, filter: o > 0 ? `blur(${o * 10}px)` : undefined, transform: `translateY(${-o * 22}px)` }}>
      <Scrim text={text} at={from} />
      <Words text={text} at={from} mask />
    </h1>
  );
};

/** Absolute placement in world coordinates. */
export const box = (x: number, y: number, w?: number, h?: number): React.CSSProperties => ({ position: "absolute", left: x, top: y, width: w, height: h });

/** Something that arrives: fades, rises and comes into focus. */
export type From = "up" | "left" | "right" | "pop" | "flip";
export const In: React.FC<{ at: number; x: number; y: number; w?: number; h?: number; dim?: number; from?: From; style?: React.CSSProperties; children: React.ReactNode }> = ({ at, x, y, w, h, dim = 1, from = "up", style, children }) => {
  const frame = useCurrentFrame();
  const p = prog(frame, at, from === "flip" ? 0.8 : 0.6);
  if (p <= 0) return null;
  const q = 1 - p;
  const move =
    from === "left" ? `translateX(${-q * 60}px)` :
    from === "right" ? `translateX(${q * 60}px)` :
    from === "pop" ? `scale(${lerp(0.5, 1, prog(frame, at, 0.45, back))})` :
    from === "flip" ? `perspective(1800px) rotateY(${q * 38}deg) translateX(${q * 90}px) scale(${1 - q * 0.08})` :
    `translateY(${q * 26}px)`;
  return <div style={{ ...box(x, y, w, h), opacity: Math.min(1, p * 1.6) * dim, filter: q > 0.02 && from !== "pop" ? `blur(${q * 8}px)` : undefined, transform: move, transformOrigin: from === "flip" ? "left center" : "center", ...style }}>{children}</div>;
};

/** The dark halo that keeps a headline legible over whatever the camera is passing. */
const Scrim: React.FC<{ text: string; at: number }> = ({ text, at }) => {
  const frame = useCurrentFrame();
  return <span aria-hidden style={{ position: "absolute", left: 0, right: 0, top: 0, color: "transparent", textShadow: `0 0 30px ${C.night}, 0 0 14px ${C.night}, 0 0 4px ${C.night}`, textAlign: "inherit", ...fade(frame, at, 0.4) }}>{text}</span>;
};

/** One ring that opens outward and is gone: the mark of something landing. Never loops. */
export const Pulse: React.FC<{ x: number; y: number; r: number; at: number; color?: string; grow?: number }> = ({ x, y, r, at, color = C.gilt, grow = 1.5 }) => {
  const frame = useCurrentFrame();
  const p = prog(frame, at, 0.9);
  if (p <= 0 || p >= 1) return null;
  const R = r * (1 + grow * p);
  return (
    <svg style={{ position: "absolute", left: x - R - 4, top: y - R - 4, overflow: "visible" }} width={2 * R + 8} height={2 * R + 8}>
      <circle cx={R + 4} cy={R + 4} r={R} fill="none" stroke={color} strokeWidth={2.5} opacity={(1 - p) * 0.9} />
    </svg>
  );
};

/** Viewfinder corners around whatever is in focus. Give it the rectangle; it draws the four corners. */
export const Brackets: React.FC<{ x: number; y: number; w: number; h: number; o?: number; color?: string; len?: number; pad?: number }> = ({ x, y, w, h, o = 1, color = C.gilt, len = 38, pad = 18 }) => {
  if (o <= 0) return null;
  const X = x - pad, Y = y - pad, Wd = w + 2 * pad, Hd = h + 2 * pad;
  const c = (cx: number, cy: number, dx: number, dy: number) => `M ${cx + dx * len} ${cy} H ${cx} V ${cy + dy * len}`;
  return (
    <svg style={{ position: "absolute", left: 0, top: 0, overflow: "visible", opacity: o }} width={W} height={H}>
      <path d={`${c(X, Y, 1, 1)} ${c(X + Wd, Y, -1, 1)} ${c(X, Y + Hd, 1, -1)} ${c(X + Wd, Y + Hd, -1, -1)}`} fill="none" stroke={color} strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

/** One pass of light around a card's edge as it becomes the subject. It runs once and is gone. */
export const Lit: React.FC<{ x: number; y: number; w: number; h: number; at: number; r?: number; color?: string; dur?: number }> = ({ x, y, w, h, at, r = 20, color = C.gilt, dur = 1.3 }) => {
  const frame = useCurrentFrame();
  const p = prog(frame, at, dur, inOut);
  if (p <= 0 || p >= 1) return null;
  return (
    <svg style={{ position: "absolute", left: x, top: y, overflow: "visible", pointerEvents: "none" }} width={w} height={h}>
      <rect x={1} y={1} width={w - 2} height={h - 2} rx={r - 1} fill="none" stroke={color} strokeWidth={4} strokeLinecap="round" pathLength={1} strokeDasharray="0.16 0.84" strokeDashoffset={1 - p * 1.16} opacity={Math.sin(Math.PI * p)} />
    </svg>
  );
};

/** Something falls apart into its own pixels and drifts off: the picture of a deletion. */
export const Dissolve: React.FC<{ x: number; y: number; w: number; h: number; at: number; cell?: number; dur?: number }> = ({ x, y, w, h, at, cell = 28, dur = 1.5 }) => {
  const frame = useCurrentFrame();
  const t = frame / FPS - at;
  if (t < 0 || t > dur + 0.5) return null;
  const cols = Math.floor(w / cell), rows = Math.floor(h / cell);
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, pointerEvents: "none" }}>
      {Array.from({ length: cols * rows }, (_, i) => {
        const cx = i % cols, cy = Math.floor(i / cols);
        const r1 = random(`d${i}`), r2 = random(`e${i}`), r3 = random(`f${i}`);
        if (r3 < 0.45) return null; // not every pixel: it should read as dust, not a grid
        const start = (cx / cols) * 0.5 + r1 * 0.35; // it goes from the left edge across
        const p = Math.min(1, Math.max(0, (t - start) / (dur - 0.6)));
        if (p <= 0 || p >= 1) return null;
        const e = 1 - (1 - p) * (1 - p);
        return <i key={i} style={{ position: "absolute", left: cx * cell + e * (60 + r2 * 150), top: cy * cell - e * (40 + r1 * 170), width: cell * (0.3 + 0.3 * r2) * (1 - 0.6 * p), height: cell * (0.3 + 0.3 * r2) * (1 - 0.6 * p), background: r2 > 0.82 ? C.gilt : r2 > 0.4 ? C.line2 : C.mist, opacity: Math.sin(Math.PI * Math.min(1, p * 1.15)) * 0.9 }} />;
      })}
    </div>
  );
};

/** Text that resolves out of noise, left to right. */
export const Scramble: React.FC<{ text: string; at: number; dur?: number }> = ({ text, at, dur = 0.7 }) => {
  const frame = useCurrentFrame();
  const p = prog(frame, at, dur, (x) => x);
  const GLYPHS = "01<>/#=+*:";
  return <>{[...text].map((ch, i) => (i / text.length < p || ch === " " ? ch : GLYPHS[Math.floor(random(`s${i}-${Math.floor(frame / 2)}`) * GLYPHS.length)])).join("")}</>;
};

/** A small joint on a line: it lands with a little overshoot. */
export const Node: React.FC<{ x: number; y: number; at: number; size?: number; color?: string }> = ({ x, y, at, size = 16, color = C.gilt }) => {
  const frame = useCurrentFrame();
  const p = prog(frame, at, 0.45, back);
  if (frame < at * FPS) return null;
  return <i style={{ position: "absolute", left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: size, background: color, transform: `scale(${p})` }} />;
};

/** Words arriving one after another: blur clears, each rises a little. */
export const Words: React.FC<{ text: string; at: number; step?: number; mask?: boolean; chars?: boolean; style?: React.CSSProperties }> = ({ text, at, step, mask, chars, style }) => {
  const frame = useCurrentFrame();
  const parts = chars ? [...text] : text.split(" ");
  const gap = step ?? (chars ? 0.035 : mask ? 0.06 : 0.09);
  return (
    <>
      {parts.map((w, i) => {
        const p = prog(frame, at + i * gap, mask ? 0.6 : 0.5);
        if (mask)
          return (
            // each piece rises from behind its own baseline: the headline reveal
            <span key={i} style={{ position: "relative", display: "inline-block", overflow: "hidden", verticalAlign: "bottom", whiteSpace: "pre", padding: "0.08em 0 0.16em", margin: "-0.08em 0 -0.16em" }}>
              <span style={{ display: "inline-block", transform: `translateY(${(1 - p) * 112}%)`, ...style }}>{chars ? w : w + " "}</span>
            </span>
          );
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
export const SAY: [RegExp, string][] = [[/Fly dot I O/g, "Fly.io"], [/Agent Poison/g, "AgentPoison"], [/Minja/g, "MINJA"], [/Oh-wasp/g, "OWASP"], [/A Mem Guard/g, "A-MemGuard"], [/Olaama/g, "Ollama"], [/Agent Mail/g, "AgentMail"], [/reply, not found,/g, "reply, “not found”,"], [/Kin faces/g, "Kinfaces"], [/M C P/g, "MCP"], [/Mem Zero/g, "Mem0"], [/pie P I/g, "PyPI"], [/N P M/g, "npm"], [/Dispozable/g, "Disposable"]];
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
/** A card. Give it `at` and its outline draws itself, then the surface and what it holds settle in. */
export const Card: React.FC<{ x: number; y: number; w: number; h?: number; at?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, w, h, at, style, children }) => {
  const frame = useCurrentFrame();
  const base: React.CSSProperties = { position: "absolute", left: x, top: y, width: w, height: h, boxSizing: "border-box", border: `2px solid ${C.line2}`, borderRadius: 20, background: C.night2, ...style };
  if (at === undefined || h === undefined) return <div style={base}>{children}</div>;
  if (frame < at * FPS) return null;
  const draw = prog(frame, at, 0.9, inOut), f = prog(frame, at + 0.2, 0.6);
  const stroke = (style?.borderColor as string | undefined) ?? C.line2;
  return (
    <>
      <div style={{ ...base, borderColor: "transparent", opacity: f * Number(style?.opacity ?? 1), transform: `translateY(${(1 - f) * 14}px)` }}>{children}</div>
      <svg style={{ position: "absolute", left: x, top: y, overflow: "visible", pointerEvents: "none", opacity: Number(style?.opacity ?? 1) }} width={w} height={h}>
        <rect x={1} y={1} width={w - 2} height={h - 2} rx={19} fill="none" stroke={stroke} strokeWidth={2} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} />
      </svg>
    </>
  );
};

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
export const Terminal: React.FC<{ x: number; y: number; w: number; h: number; lines: { at: number; cmd?: string; out?: string; color?: string; scramble?: boolean }[] }> = ({ x, y, w, h, lines }) => {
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
              <span style={fade(frame, l.at, 0.25)}>{l.scramble && l.out ? <Scramble text={l.out} at={l.at} /> : l.out}</span>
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
