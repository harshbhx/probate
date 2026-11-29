// The narration, spoken by Sarvam's Bulbul (English, en-IN), by a cast of four voices. Each role has
// its own speaker and pace in src/script.json ("voice.cast"), and each scene says who speaks each
// line ("who"): Harsh for everything said as "I", the court, the chronicler and the guide.
//
//   SARVAM_API_KEY=...  node scripts/voice-sarvam.mjs                 # every line of every scene
//   SARVAM_API_KEY=...  node scripts/voice-sarvam.mjs --audition shubh,aditya,priya,ritu
//   SARVAM_API_KEY=...  node scripts/voice-sarvam.mjs --only run,close   # redo some scenes
//
// One request per narration line, so the captions and the pictures are cued to the real length
// of each line, not to a guess. Writes public/vo/<scene>.wav and src/voice.json (seconds per
// line); the video picks both up on the next render. The key is read from the environment and
// is never printed or written anywhere.
//
// Voice, model and pace come from src/script.json ("voice"), or SARVAM_SPEAKER / SARVAM_MODEL /
// SARVAM_PACE. API: POST https://api.sarvam.ai/text-to-speech (docs.sarvam.ai).
import { mkdirSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const script = JSON.parse(readFileSync(join(ROOT, "src/script.json"), "utf8"));
const KEY = process.env.SARVAM_API_KEY;
if (!KEY) {
  console.error("Set SARVAM_API_KEY (dashboard.sarvam.ai). Nothing was generated.");
  process.exit(1);
}
const arg = (name) => {
  const i = process.argv.indexOf(name);
  return i > -1 ? process.argv[i + 1] : undefined;
};
const voice = {
  model: process.env.SARVAM_MODEL ?? script.voice.model,
  speaker: process.env.SARVAM_SPEAKER ?? script.voice.speaker,
  language: script.voice.language,
  pace: Number(process.env.SARVAM_PACE ?? script.voice.pace),
};
const GAP = 0.22; // seconds of quiet between lines; lib.ts uses the same number
const RATE = 24000;

async function speak(text, speaker = voice.speaker, pace = voice.pace) {
  for (let attempt = 1; ; attempt++) {
    const r = await fetch("https://api.sarvam.ai/text-to-speech", {
      method: "POST",
      headers: { "api-subscription-key": KEY, "Content-Type": "application/json" },
      body: JSON.stringify({
        text,
        target_language_code: voice.language,
        model: voice.model,
        speaker,
        pace,
        speech_sample_rate: RATE,
      }),
    });
    if (r.ok) {
      const { audios } = await r.json();
      return pcm(Buffer.from(audios.join(""), "base64"));
    }
    const detail = (await r.text()).slice(0, 300);
    if (attempt >= 3 || (r.status < 500 && r.status !== 429)) {
      throw new Error(`Sarvam answered ${r.status} for speaker "${speaker}", model "${voice.model}": ${detail}`);
    }
    await new Promise((ok) => setTimeout(ok, 1500 * attempt));
  }
}

/** Bring a line to the same loudness as every other, whoever speaks it (RMS -20 dBFS, peaks kept
 *  under -1 dBFS), so the voices sit evenly in the mix. 16-bit PCM only. */
function level(a, target = 0.1, ceiling = 0.89) {
  if (a.bits !== 16) return a;
  const n = a.data.length / 2;
  let sum = 0, peak = 1;
  for (let i = 0; i < n; i++) { const v = a.data.readInt16LE(i * 2); sum += v * v; peak = Math.max(peak, Math.abs(v)); }
  const rms = Math.sqrt(sum / n) / 32768;
  const gain = Math.min(target / Math.max(rms, 1e-4), (ceiling * 32768) / peak);
  const out = Buffer.alloc(a.data.length);
  for (let i = 0; i < n; i++) out.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(a.data.readInt16LE(i * 2) * gain))), i * 2);
  return { ...a, data: out };
}

/** The samples of a WAV file and its format. */
function pcm(wav) {
  let at = 12, fmt, data;
  while (at + 8 <= wav.length) {
    const id = wav.toString("ascii", at, at + 4), size = wav.readUInt32LE(at + 4);
    if (id === "fmt ") fmt = { channels: wav.readUInt16LE(at + 10), rate: wav.readUInt32LE(at + 12), bits: wav.readUInt16LE(at + 22) };
    if (id === "data") { data = wav.subarray(at + 8, Math.min(at + 8 + size, wav.length)); break; }
    at += 8 + size + (size % 2);
  }
  if (!fmt || !data) throw new Error("Sarvam's reply was not a WAV file");
  return { ...fmt, data, seconds: data.length / (fmt.rate * fmt.channels * (fmt.bits / 8)) };
}

function wav(parts, fmt) {
  const block = fmt.channels * (fmt.bits / 8);
  const quiet = Buffer.alloc(Math.round(GAP * fmt.rate) * block);
  const lead = Buffer.alloc(Math.round(0.3 * fmt.rate) * block);
  const body = Buffer.concat([lead, ...parts.flatMap((p, i) => (i ? [quiet, p] : [p]))]);
  const head = Buffer.alloc(44);
  head.write("RIFF", 0); head.writeUInt32LE(36 + body.length, 4); head.write("WAVEfmt ", 8);
  head.writeUInt32LE(16, 16); head.writeUInt16LE(1, 20); head.writeUInt16LE(fmt.channels, 22);
  head.writeUInt32LE(fmt.rate, 24); head.writeUInt32LE(fmt.rate * block, 28); head.writeUInt16LE(block, 32);
  head.writeUInt16LE(fmt.bits, 34); head.write("data", 36); head.writeUInt32LE(body.length, 40);
  return Buffer.concat([head, body]);
}

const audition = arg("--audition");
if (audition) {
  mkdirSync(join(ROOT, "out"), { recursive: true });
  const text = script.scenes[0].vo.join(" ") + " " + script.scenes.at(-1).vo.join(" ");
  for (const speaker of audition.split(",")) {
    try {
      const a = await speak(text, speaker.trim());
      writeFileSync(join(ROOT, `out/audition-${speaker.trim()}.wav`), wav([a.data], a));
      console.log(`out/audition-${speaker.trim()}.wav  ${a.seconds.toFixed(1)} s`);
    } catch (e) {
      console.log(`${speaker.trim()}: ${e.message}`);
    }
  }
  console.log('Pick one, set it as "speaker" in src/script.json, then run this again without --audition.');
  process.exit(0);
}

const only = arg("--only")?.split(",");
const voicePath = join(ROOT, "src/voice.json");
const timings = existsSync(voicePath) ? JSON.parse(readFileSync(voicePath, "utf8")) : {};
mkdirSync(join(ROOT, "public/vo"), { recursive: true });
let total = 0;
for (const scene of script.scenes) {
  if (only && !only.includes(scene.id)) continue;
  const lines = [];
  // each line is spoken by its role in the cast; a scene may still set its own "pace"
  for (const [i, text] of scene.vo.entries()) {
    const role = script.voice.cast?.[scene.who?.[i] ?? "harsh"] ?? { speaker: voice.speaker, pace: voice.pace };
    const a = await speak(text, role.speaker, process.env.SARVAM_PACE ? voice.pace : scene.pace ?? role.pace);
    lines.push(level(a));
  }
  writeFileSync(join(ROOT, `public/vo/${scene.id}.wav`), wav(lines.map((l) => l.data), lines[0]));
  timings[scene.id] = { lines: lines.map((l) => Number(l.seconds.toFixed(3))) };
  const secs = lines.reduce((n, l) => n + l.seconds, 0);
  total += secs;
  console.log(`${scene.id.padEnd(9)} ${scene.vo.length} lines  ${secs.toFixed(1)} s`);
}
writeFileSync(voicePath, JSON.stringify(timings, null, 2) + "\n");
const cast = Object.entries(script.voice.cast ?? {}).map(([k, v]) => `${k} ${v.speaker}`).join(", ");
console.log(`\n${voice.model}, cast: ${cast}. ${total.toFixed(1)} s of narration. Now: npm run draft`);
