// Writes ../../video-captions/{probate-launch.en.srt,.vtt,transcript.md,chapters.txt} from the
// film's own sources: src/script.json (narration, scene minimums) and src/voice.json (real length
// of each spoken line). The timing rules are the ones in src/lib.ts (lineTimes, sceneFrames).
// Run after `npm run voice` or any narration edit:  node scripts/captions.mjs
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
// how a spoken word is written (the same list as src/ui.tsx)
const SAY = [[/Fly dot I O/g, "Fly.io"], [/Agent Poison/g, "AgentPoison"], [/Minja/g, "MINJA"], [/Oh-wasp/g, "OWASP"], [/A Mem Guard/g, "A-MemGuard"], [/Olaama/g, "Ollama"], [/Agent Mail/g, "AgentMail"], [/reply, not found,/g, "reply, “not found”,"], [/Kin faces/g, "Kinfaces"], [/M C P/g, "MCP"], [/Mem Zero/g, "Mem0"], [/pie P I/g, "PyPI"], [/N P M/g, "npm"], [/Dispozable/g, "Disposable"]];
const src = (f) => JSON.parse(readFileSync(join(here, "..", "src", f), "utf8"));
const script = src("script.json").scenes;
const voice = src("voice.json");
const FPS = 30, PAD = 0.45, LEAD = 0.3, GAP = 0.22, WPS = 2.45;
const MAXCH = 42, MAXDUR = 6.5, MINDUR = 1.0;

const lineTimes = (s) => {
  let t = LEAD;
  return s.vo.map((spoken, i) => {
    const text = SAY.reduce((x, [a, b]) => x.replace(a, b), spoken);
    const d = voice[s.id]?.lines?.[i] ?? text.split(/\s+/).length / WPS;
    const row = { text, from: t, to: t + d };
    t += d + GAP;
    return row;
  });
};
const frames = (s) => Math.ceil(Math.max(s.min, lineTimes(s).at(-1).to + PAD) * FPS);

// wrap into at most two lines of at most MAXCH characters, as balanced as possible
const wrap = (text) => {
  if (text.length <= MAXCH) return [text];
  const w = text.split(" ");
  let best = null;
  for (let i = 1; i < w.length; i++) {
    const a = w.slice(0, i).join(" "), b = w.slice(i).join(" ");
    const d = Math.abs(a.length - b.length);
    if (a.length <= MAXCH && b.length <= MAXCH && (!best || d < best.d)) best = { l: [a, b], d };
  }
  return best ? best.l : null;
};
// split one narration line into cues that each wrap and last at most MAXDUR
const cuesFor = (text, from, to) => {
  const words = text.split(" ");
  for (let n = Math.max(Math.ceil((to - from) / MAXDUR), 1); ; n++) {
    const per = Math.ceil(words.length / n), parts = [];
    for (let i = 0; i < words.length; i += per) parts.push(words.slice(i, i + per).join(" "));
    if (parts.every((p) => wrap(p))) {
      const total = parts.reduce((a, p) => a + p.length, 0);
      let t = from;
      return parts.map((p) => {
        const d = ((to - from) * p.length) / total;
        const c = { text: p, from: t, to: t + d };
        t += d;
        return c;
      });
    }
  }
};

let offset = 0;
const cues = [], scenes = [];
for (const s of script) {
  scenes.push({ id: s.id, start: offset / FPS });
  for (const l of lineTimes(s)) cues.push(...cuesFor(l.text, offset / FPS + l.from, offset / FPS + l.to));
  offset += frames(s);
}
const total = offset / FPS;
const bad = cues.filter((c) => c.to - c.from < MINDUR || c.to - c.from > 7);
if (bad.length) {
  console.error("cue length outside 1 to 7 s:", bad);
  process.exit(1);
}

const ts = (t, sep) => {
  const ms = Math.round(t * 1000);
  const p = (n, w = 2) => String(n).padStart(w, "0");
  return `${p(Math.floor(ms / 3600000))}:${p(Math.floor(ms / 60000) % 60)}:${p(Math.floor(ms / 1000) % 60)}${sep}${p(ms % 1000, 3)}`;
};
const mmss = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, "0")}`;
const body = (sep, numbered) =>
  cues.map((c, i) => `${numbered ? `${i + 1}\n` : ""}${ts(c.from, sep)} --> ${ts(c.to, sep)}\n${wrap(c.text).join("\n")}\n`).join("\n");

const out = join(here, "..", "..", "video-captions");
mkdirSync(out, { recursive: true });
writeFileSync(join(out, "probate-launch.en.srt"), body(",", true));
writeFileSync(join(out, "probate-launch.en.vtt"), "WEBVTT\n\n" + body(".", false));

const lines = [
  "# Probate launch film: transcript",
  "",
  `Length ${mmss(total)}. Narration by Sarvam Bulbul, in four voices: Harsh, the court, the chronicler and the guide. The text is the film's own script (video/src/script.json).`,
  "",
];
for (const s of script) {
  const sc = scenes.find((x) => x.id === s.id);
  for (const l of lineTimes(s)) lines.push(`[${mmss(sc.start + l.from)}] ${l.text}`);
}
writeFileSync(join(out, "transcript.md"), lines.join("\n") + "\n");

// YouTube chapters: the first at 0:00, each at least 10 s long, so a short scene joins the one before it
const name = { hook: "Intro", why: "Why I built it", research: "The research", life: "A life on a Sprite", trial: "The two-layer court", instinct: "Instincts", run: "The real run", redteam: "I tried to break it", play: "Try it yourself", tools: "Connectors", built: "Built along the way", open: "Open data and packages", docs: "Docs and data" };
const ch = [];
scenes.forEach((s, i) => {
  if (!name[s.id]) return;
  const nextStart = (i + 1 < scenes.length ? scenes[i + 1].start : total);
  const end = s.id === "hook" ? scenes[i + 2].start : nextStart;
  if (ch.length === 0 || end - s.start >= 10) ch.push(`${mmss(s.start)} ${name[s.id]}`);
});
writeFileSync(join(out, "chapters.txt"), ch.join("\n") + "\n");
console.log(`${cues.length} cues, ${mmss(total)} (${total.toFixed(1)} s)`);
