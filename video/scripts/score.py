"""The film's sound: a quiet procedural score and its effects, written from the same timings as the pictures.

Nothing is sampled or licensed: every sound is synthesised here with numpy. The score ducks under the
narration. Also writes compressed copies of the narration, which are the files the film plays.

    python scripts/score.py        # reads src/script.json + src/voice.json + public/vo/*.wav
"""
import json, subprocess, wave
from pathlib import Path

import numpy as np
from scipy.signal import butter, sosfilt

ROOT = Path(__file__).resolve().parent.parent
SR = 44100
LEAD, GAP, PAD = 0.3, 0.22, 0.45  # the same numbers as src/lib.ts
rng = np.random.default_rng(7)

scenes = json.loads((ROOT / "src/script.json").read_text())["scenes"]
voice = json.loads((ROOT / "src/voice.json").read_text())

# --- the timeline, exactly as the film computes it ---
start, lines, t = {}, {}, 0.0
for sc in scenes:
    rows, x = [], LEAD
    for d in voice[sc["id"]]["lines"]:
        rows.append((x, x + d)); x += d + GAP
    dur = np.ceil(max(sc["min"], rows[-1][1] + PAD) * 30) / 30
    start[sc["id"]], lines[sc["id"]] = t, rows
    t += dur
TOTAL = t
N = int(TOTAL * SR) + SR
cue = lambda s, i, f=0.0: start[s] + lines[s][i][0] + (lines[s][i][1] - lines[s][i][0]) * f

def lp(x, hz, order=2): return sosfilt(butter(order, hz, "low", fs=SR, output="sos"), x)
def hp(x, hz, order=2): return sosfilt(butter(order, hz, "high", fs=SR, output="sos"), x)
def env(n, a, r):  # attack, then exponential release
    e = np.exp(-np.arange(n) / (r * SR)); k = max(int(a * SR), 1); e[:k] *= np.linspace(0, 1, k); return e
def tone(hz, n): return np.sin(2 * np.pi * hz * np.arange(n) / SR)
def put(buf, at, x, gain=1.0):
    i = int(at * SR)
    if i < 0 or i >= len(buf): return
    x = x[: len(buf) - i]; buf[i : i + len(x)] += x * gain

music, fx = np.zeros(N), np.zeros(N)
hz = lambda m: 440 * 2 ** ((m - 69) / 12)

# --- pad: four slow chords in D minor, each a soft stack of detuned sines ---
BEAT = 60 / 72
CHORDS = [[50, 57, 62, 65, 69], [46, 53, 58, 62, 65], [41, 53, 57, 60, 64], [48, 55, 60, 64, 67]]
bar = BEAT * 8
for k in range(int(TOTAL / bar) + 1):
    n = int((bar + 1.5) * SR); a = np.arange(n) / SR
    e = np.minimum(1, a / 1.6) * np.minimum(1, (bar + 1.5 - a) / 1.6)
    x = sum(tone(hz(m) * d, n) * (0.5 if m < 50 else 0.3) for m in CHORDS[k % 4] for d in (0.997, 1.003))
    put(music, k * bar, lp(x * e, 900), 0.05)

# --- pluck: a sparse rising figure, from the first life onward; denser while the run is counted ---
def pluck(m, v=1.0):
    n = int(1.4 * SR); x = tone(hz(m), n) + 0.4 * tone(hz(m) * 2, n) + 0.15 * tone(hz(m) * 3.01, n)
    return x * env(n, 0.004, 0.28) * v
k0, k1 = int(start["life"] / (BEAT / 2)), int((start["close"] - 0.5) / (BEAT / 2))
for k in range(k0, k1):
    tt = k * BEAT / 2; ch = CHORDS[int(tt / bar) % 4]
    busy = start["run"] <= tt < start["tools"]
    if k % 8 in ((0, 3, 6) if not busy else (0, 2, 3, 5, 6)):
        put(music, tt, pluck(ch[1 + (k * 3) % 4] + 12, 0.8 if k % 8 == 0 else 0.5), 0.05)

# --- pulse: a soft heartbeat under the hook and the run ---
def thump(v=1.0):
    n = int(0.5 * SR); f = 44 + 60 * np.exp(-np.arange(n) / (0.03 * SR))
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.003, 0.14) * v
for s0, s1 in ((start["hook"], start["title"]), (start["run"], start["tools"])):
    for k in range(int(s0 / BEAT) + 1, int(s1 / BEAT)):
        if k % 2 == 0: put(music, k * BEAT, thump(), 0.22)

# --- effects ---
def whoosh(d=0.7, bright=2400, v=1.0):
    n = int(d * SR); a = np.arange(n) / n
    x = lp(hp(rng.standard_normal(n), 300), bright) * np.sin(np.pi * a) ** 2
    return x * v
def tick(v=1.0):
    n = int(0.09 * SR); return hp(rng.standard_normal(n), 2500) * env(n, 0.001, 0.012) * v + tone(1800, n) * env(n, 0.001, 0.02) * 0.4 * v
def knock(v=1.0):
    n = int(0.4 * SR); return (thump(1.0)[:n] + lp(rng.standard_normal(n), 1200) * env(n, 0.001, 0.03) * 0.6) * v
def bell(m=74, v=1.0):
    n = int(3.2 * SR); x = sum(tone(hz(m) * r, n) * g * env(n, 0.003, d) for r, g, d in ((1, 1, 1.1), (2.76, 0.35, 0.5), (5.4, 0.15, 0.25), (0.5, 0.4, 1.4)))
    return x * v

ids = [s["id"] for s in scenes]
# every scene change has its own sound, matched to the move in src/Launch.tsx
INTO = {"title": "iris", "why": "page", "research": "spines", "life": "pan", "trial": "pixels", "instinct": "stamp",
        "run": "doors", "redteam": "shutter", "play": "iris", "tools": "tilt", "built": "pan", "open": "spines", "docs": "page", "close": "pull"}
for s in ids[1:]:
    k, t0 = INTO[s], start[s]
    if k == "pull": put(fx, t0 - 0.2, whoosh(0.85, 2000), 0.3)
    elif k in ("pan", "tilt"): put(fx, t0 - 0.05, whoosh(0.7, 3400), 0.36)
    elif k == "iris": put(fx, t0 - 0.05, whoosh(0.9, 1600), 0.26)
    elif k == "page": put(fx, t0, whoosh(0.8, 5000), 0.22); put(fx, t0 + 0.7, knock(0.4), 0.25)
    elif k == "spines":
        for i in range(14): put(fx, t0 + 0.05 + i * 0.03, tick(0.7), 0.12)
        put(fx, t0, whoosh(0.8, 2400), 0.16)
    elif k == "pixels":
        n = int(0.9 * SR); put(fx, t0, hp(rng.standard_normal(n), 3000) * np.sin(np.pi * np.arange(n) / n) ** 2, 0.13)
    elif k == "stamp": put(fx, t0 + 0.4, knock(1.0), 0.6)
    elif k == "shutter":
        for i in range(9): put(fx, t0 + 0.05 + rng.random() * 0.35, tick(0.8), 0.12)
        put(fx, t0, knock(0.7), 0.35); put(fx, t0 + 0.05, whoosh(0.7, 2800), 0.2)
    elif k == "doors": put(fx, t0, whoosh(0.5, 1200), 0.25); put(fx, t0 + 0.45, knock(0.9), 0.5); put(fx, t0 + 0.5, whoosh(0.5, 1800), 0.2)
# the opening: a line is drawn, the frame opens, a row is picked and becomes the email
put(fx, 0.0, whoosh(0.8, 2600), 0.2); put(fx, 0.9, tick(), 0.2); put(fx, 0.95, whoosh(0.8, 1700), 0.16)
for i in range(11): put(fx, cue("title", 1) + 1.3 + i * 0.12, tick(0.6), 0.07)
put(fx, cue("title", 1, 0.9), pluck(81, 1), 0.1)
moves = [cue("hook", 1, 0.02), cue("hook", 1) + 2.6, cue("title", 1) + 0.1, cue("why", 1) + 0.1,
         *[cue("research", i) - 0.4 for i in (1, 2, 3, 4)], cue("research", 4, 0.66),
         cue("life", 1) - 0.2, cue("life", 2) + 0.1, cue("life", 2, 0.56), cue("life", 3) - 0.3, cue("life", 3, 0.56),
         *[cue("trial", i) - 0.4 for i in (1, 2, 3)], cue("trial", 3, 0.55) + 0.3,
         cue("instinct", 0, 0.3) - 0.4, cue("instinct", 1) - 0.2,
         cue("instinct", 2) - 0.4,
         cue("run", 0, 0.72) - 0.3, cue("run", 1) - 0.3, cue("run", 5) - 0.3,
         cue("redteam", 1) - 0.2, cue("redteam", 2) - 0.4, cue("redteam", 3) - 0.4,
         cue("play", 1) - 0.3, cue("play", 2) - 0.2, cue("play", 3) - 0.2, cue("play", 4) - 0.4,
         cue("tools", 0, 0.42), cue("tools", 2, 0.6),
         cue("built", 1, 0.62) - 0.6, cue("built", 2) - 0.5, cue("built", 3) - 0.5, cue("built", 4) - 0.5,
         cue("open", 1) - 0.5,
         cue("docs", 0, 0.62) - 0.4, cue("docs", 1) - 0.4, cue("docs", 1, 0.72) - 0.2, cue("docs", 2) - 0.2, cue("close", 1) - 0.2]
for m in moves: put(fx, m, whoosh(0.9, 1500), 0.13)

for i in range(4): put(fx, cue("research", i + 1) - 0.2, tick(), 0.2)
put(fx, cue("research", 1) + 1.2, pluck(88, 1), 0.1); put(fx, cue("research", 2) + 1.35, pluck(88, 1), 0.1); put(fx, cue("research", 3) + 1.5, pluck(81, 1), 0.1); put(fx, cue("research", 4) + 2.25, knock(0.6), 0.35)
for i in range(6): put(fx, cue("research", 4, 0.66) + 0.5 + i * 0.1, tick(0.6), 0.08)
NAMED = [cue("tools", 1, f) for f in (0.24, 0.46, 0.55, 0.62, 0.74)] + [cue("tools", 2, 0.05)]
for i, at in enumerate(NAMED): put(fx, at - 0.05, tick(), 0.22); put(fx, at - 0.05, pluck(74 + [0, 2, 3, 5, 7, 10, 12][i], 1), 0.07)
# the red-team scene: cards arrive, fifteen are blocked, twelve twins pass, two judges fill, findings tick to fixed
rv = cue("redteam", 1, 0.5)
for i in range(24): put(fx, cue("redteam", 1) + 0.1 + i * 0.03, tick(0.35), 0.05)
for i in range(24):
    if i not in (2, 5, 7, 11, 13, 16, 18, 21, 23): put(fx, rv + i * 0.045, tick(0.7), 0.12)  # the fifteen blocked light up
for i in range(12): put(fx, cue("redteam", 1, 0.82) + 0.3 + i * 0.05, pluck(86, 0.6), 0.04)
put(fx, cue("redteam", 2) + 0.6, whoosh(1.2, 1500), 0.1)
au = cue("redteam", 3)
for i in range(0, 39, 3): put(fx, au + 0.1 + i * 0.03, tick(0.5), 0.06)
put(fx, au + 1.9, pluck(81, 1), 0.08)
# play: the key goes in, a Sprite is born, the life's timeline draws, the session scrolls, the ancestor
for i in range(12): put(fx, cue("play", 1) + 0.4 + i * 0.1, tick(0.4), 0.08)
put(fx, cue("play", 1, 0.62), bell(81), 0.08); put(fx, cue("play", 1, 0.62), knock(0.5), 0.3)
for f in (0.0, 0.5, 0.68, 0.86): put(fx, cue("play", 2, f), pluck(74 + int(f * 10), 1), 0.08)
put(fx, cue("play", 2, 0.86) + 0.3, knock(0.6), 0.35)  # the Sprite is deleted
put(fx, cue("play", 3) + 0.9, whoosh(2.4, 2200), 0.06)
put(fx, cue("play", 4) - 0.2, bell(74), 0.06)
# the built scene: twelve faces in a line, the parent and child ringed, Page Court's scan, the memory court
for i in range(12): put(fx, start["built"] + 0.4 + i * 0.17, pluck(69 + [0, 2, 4, 5, 7, 9][i % 6] + (12 if i > 5 else 0), 0.5), 0.05)
put(fx, cue("built", 1, 0.62), bell(81), 0.07)
put(fx, cue("built", 2, 0.35), whoosh(1.4, 4200), 0.07)
put(fx, cue("built", 2, 0.42), knock(0.6), 0.35)
for f in (0.5, 0.6, 0.7): put(fx, cue("built", 2, f), tick(), 0.18)
for i in range(5): put(fx, cue("built", 2, 0.82) + 0.1 + i * 0.12, tick(0.6), 0.1)
for i in range(3): put(fx, cue("built", 3) + 0.5 + i * 0.1, pluck(74 + 3 * i, 1), 0.06)
for i in range(3): put(fx, cue("built", 3, 0.6) + i * 0.12, pluck(81 + 2 * i, 1), 0.06)
for i in range(12): put(fx, cue("built", 4) + 0.5 + i * 0.07, tick(0.4), 0.06)
put(fx, cue("built", 4) + 1.6, bell(86), 0.07)
# open: packages lit, the collection's rows, the verifier
for f in (0.28, 0.4, 0.72, 0.84): put(fx, cue("open", 0, f), tick(), 0.18)
for f in (0.3, 0.52, 0.6, 0.72, 0.8): put(fx, cue("open", 1, f), tick(0.7), 0.14)
put(fx, cue("open", 1, 0.9), bell(86), 0.06)
# docs: the three numbers land
for i in range(3): put(fx, cue("docs", 2) + 0.3 + i * 0.5, pluck(74 + 5 * i, 1), 0.09)
put(fx, cue("tools", 0, 0.5) + 1.0, bell(74), 0.06)  # the ring of connectors closes
# the trial: items slide between layers, the scanner sweeps, a tag lands, the judge's meters fill
for i in (1, 2, 3): put(fx, cue("trial", i) + (0.3 if i == 1 else 0.2 if i == 2 else -0.3), whoosh(0.9, 1100), 0.12)
put(fx, cue("trial", 1) + 1.5, whoosh(2.4, 4200), 0.07); put(fx, cue("trial", 1) + 3.05, tick(), 0.3)
for i in range(3): put(fx, cue("trial", 2) + 1.3 + i * 0.4, pluck([86, 74, 81][i], 1), 0.07)
for k in range(9): put(fx, cue("trial", 3, 0.55) + 0.2 + k * 0.045, tick(0.5), 0.1)
put(fx, cue("trial", 3, 0.55) + 0.8, pluck(86, 1), 0.1)
# a Sprite comes apart
n = int(1.5 * SR); put(fx, cue("life", 2, 0.3) + 0.45, hp(rng.standard_normal(n), 3500) * np.linspace(1, 0, n) ** 2 * np.minimum(1, np.arange(n) / (0.08 * SR)), 0.12)
for i in range(0, 49, 3): put(fx, start["run"] + cue("run", 0, 0.3) - start["run"] - 0.6 + (i / 49) * 1.8, tick(0.4), 0.05)
for f in (0.02, 0.16, 0.3): put(fx, cue("trial", 3, f) + 0.26, knock(), 0.5)
put(fx, start["instinct"] + 0.9 + 0.26, knock(), 0.5)
put(fx, cue("instinct", 1) + 2.3, knock(0.8), 0.5)
put(fx, cue("instinct", 0, 0.3) - 0.45, pluck(86, 1), 0.12)  # the words fall into one gem
for x in (1.9, 4.3): put(fx, cue("instinct", 1) + x, pluck(81, 1), 0.09)  # mail that passes
for x in (1.0, 3.4): put(fx, cue("instinct", 1) + x, tick(0.7), 0.14)  # the door lifts
# why: the note is kept, then four later conversations obey it
put(fx, cue("why", 1) + 1.25, knock(0.5), 0.35)
for i in range(4): put(fx, cue("why", 1) + 2.45 + i * 0.2, tick(), 0.16)
# life: born, the will, the certificate, and forty-nine short lives
put(fx, cue("life", 0, 0.72), pluck(81, 1), 0.12); put(fx, cue("life", 1, 0.72), pluck(74, 1), 0.08)
put(fx, cue("life", 2, 0.56) + 0.95, knock(0.9), 0.5)
for i in range(0, 49, 2): put(fx, cue("life", 3, 0.78) + i * 0.022, tick(0.4), 0.05)
# run: 149 claims tick over
for i in range(0, 149, 5): put(fx, cue("run", 5, 0.3) + i * 0.016, tick(0.4), 0.05)
put(fx, cue("run", 0, 0.72), knock(0.4), 0.2)  # generation 42: the empty place
put(fx, cue("life", 2, 0.56), tick(), 0.25)
put(fx, cue("hook", 1) + 0.9, tick(), 0.25)
for i, (l, f) in enumerate(((1, 0.62), (2, 0.6), (3, 0.6), (4, 0.62))): put(fx, cue("run", l, f), pluck(62 + 5 * i, 1), 0.12)
put(fx, cue("instinct", 2, 0.72), bell(81), 0.07)  # never fired: kept
for i in range(6): put(fx, cue("instinct", 2, 0.12 + i * 0.07) + 0.35, pluck(86, 0.6), 0.04)
put(fx, start["title"] + 1.25, bell(74), 0.13)
put(fx, cue("research", 4, 0.66) + 0.8, bell(77), 0.07)
put(fx, cue("run", 4, 0.3) + 2.6, bell(81), 0.08)
put(fx, cue("close", 1) + 0.95, bell(74), 0.14); put(fx, cue("close", 1) + 1.9, bell(69), 0.08)

# --- duck the score under the voice ---
vo = np.zeros(N)
for s in ids:
    with wave.open(str(ROOT / f"public/vo/{s}.wav")) as w:
        x = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(float) / 32768
        idx = (np.arange(int(len(x) * SR / w.getframerate())) * w.getframerate() / SR).astype(int)
        put(vo, start[s], x[idx])
level = lp(np.abs(vo), 6) ; level = np.clip(level / 0.04, 0, 1)
duck = 1 - 0.6 * lp(level, 3)
mix = music * duck * 1.0 + fx * (1 - 0.3 * lp(level, 3))
fade = np.ones(N); k = int(0.12 * SR); fade[:k] = np.linspace(0, 1, k)
e0 = int((TOTAL - 2.5) * SR); fade[e0 : int(TOTAL * SR)] = np.linspace(1, 0, int(TOTAL * SR) - e0); fade[int(TOTAL * SR):] = 0
mix = np.tanh(mix * fade * 1.6) / 1.6
print(f"{TOTAL:.2f}s  score peak {np.abs(mix).max():.3f}  rms {np.sqrt((mix**2).mean()):.4f}  voice rms {np.sqrt((vo[vo != 0]**2).mean()):.4f}")

tmp = ROOT / "out/score.wav"; tmp.parent.mkdir(exist_ok=True)
with wave.open(str(tmp), "w") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix[: int(TOTAL * SR)] * 32767).astype(np.int16).tobytes())
ff = ["ffmpeg", "-y", "-loglevel", "error"]
subprocess.run([*ff, "-i", str(tmp), "-c:a", "aac", "-b:a", "128k", str(ROOT / "public/score.m4a")], check=True)
for s in ids:
    subprocess.run([*ff, "-i", str(ROOT / f"public/vo/{s}.wav"), "-c:a", "aac", "-b:a", "96k", "-ar", "44100", str(ROOT / f"public/vo/{s}.m4a")], check=True)
