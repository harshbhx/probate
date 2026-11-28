# The Probate launch video

Three minutes, 1920 x 1080, built in React with [Remotion](https://www.remotion.dev). Every picture is a component in `src/` drawn for this video with the site's own tokens (Night Court v3), fonts (Newsreader, Geist) and family faces (kinfaces). Each scene is a small world that a camera moves through: it pushes in on the detail being spoken about, travels to the next thing, and flies through into the next scene. The narration is one file, and the camera, pictures, captions and sound are all cued to it.

This folder is not an npm workspace: it has its own `npm install`, so the sites' lockfile and CI do not carry Remotion.

## Make it

```bash
cd video
npm install
npm run studio          # scrub the timeline in the browser
npm run draft           # out/probate-draft.mp4 at 768 x 432, for checking (about six minutes)
npm run render          # out/probate-launch.mp4 at 1920 x 1080
```

Remotion downloads its own headless browser on first use. On a machine that already has a Chromium, point at it instead: `PROBATE_CHROME=/path/to/chrome npm run draft`.

## The voice (Sarvam Bulbul, English)

```bash
export SARVAM_API_KEY=...                       # dashboard.sarvam.ai; never commit it
npm run voice -- --audition shubh_en_narration,simran_en_narration   # the first and last scene in each voice, in out/
# pick one, set "speaker" in src/script.json, then:
npm run voice                                   # every line; writes public/vo/*.wav and src/voice.json
npm run score                                   # the score, the effects and the compressed narration
npm run render
```

The script asks Sarvam for one narration line at a time and records how long each really is (`src/voice.json`). The camera, captions and pictures are cued to those lengths, and each scene lasts as long as its narration (never less than its pictures need). `--only run,close` redoes some scenes. `SARVAM_MODEL`, `SARVAM_SPEAKER` and `SARVAM_PACE` override `src/script.json` (now `bulbul:v4-flash`, `shubh_en_narration`, pace 1.18).

Words are spelled for the ear in `src/script.json` ("Fly dot I O", "Oh-wasp", "A Mem Guard"); the captions show them as written (`SAY` in `src/ui.tsx`).

## The sound

`npm run score` runs `scripts/score.py` (Python with numpy and scipy, and ffmpeg). Nothing is sampled or licensed: a quiet pad, a plucked figure, a soft pulse, and the effects (a whoosh on every camera move, a tick as each source or tool is named, a knock under each stamp, a bell on the seal) are synthesised from the same timings as the pictures, and the score ducks under the voice. It writes `public/score.m4a` and the compressed narration `public/vo/*.m4a`, which are the files the film plays. Run it again whenever the voice changes.

## The scenes

| # | Scene | What it shows | File |
| --- | --- | --- | --- |
| 1 | Hook | An ordinary email; the camera finds the one line written for the agent and follows it into memory | `scenes/Hook.tsx` |
| 2 | Title | The mark, the name, the premise; eleven sealed faces, the court, tonight's child | `scenes/Title.tsx` |
| 3 | Why | Private data, mail from strangers, power to act; then what memory adds | `scenes/Why.tsx` |
| 4 | The research | AgentPoison, MINJA, OWASP ASI06, A-MemGuard on one shelf; the idea Probate takes forward | `scenes/Research.tsx` |
| 5 | One life | A Sprite is born, works, writes a will and is deleted; Fly's 404 is the death certificate | `scenes/Life.tsx` |
| 6 | The trial | A will crosses layer one (code) and layer two (the judge); three verdicts | `scenes/Trial.tsx` |
| 7 | Instincts | A conviction becomes one question, every later child is born with it, it stops mail at the door | `scenes/Instinct.tsx` |
| 8 | The real run | 49 generations; 0, 5 and 10 of 12; 15 of 24 unseen and 0 of 12 twins; the verifier; the limits | `scenes/Run.tsx` |
| 9 | The judges' tools | Fly.io Sprites, Jev by TypeSafe, Box, Pinecone, Ollama and Apify, each reached through Sprites connectors | `scenes/Tools.tsx` |
| 10 | Written down | The landing page, the data page and the docs, as they really look | `scenes/Docs.tsx` |
| 11 | Close | The two sentences, the mark, "Built by Harsh Bhanushali", the links | `scenes/Close.tsx` |

Shared pieces are in `src/ui.tsx`: the stage and its camera, the headline that stays on screen while the camera moves, words that arrive one at a time, the rolling number, beams with a travelling packet, the browser window, the seal that draws itself, faces, captions, the terminal, verdict stamps and the marker. Timing and the camera's keyframes are in `src/lib.ts`; the fly-through between scenes is in `src/Launch.tsx`. The page pictures in scene 10 are screenshots of the built site (`public/shots/`); retake them when the site changes.

## Rules this video keeps

- **Only what the data shows.** Every number in scene 8 is from dataset release `beta-3` and is recomputed by `scripts/verify_real_run.py`. Scenes 1, 5, 6 and 7 are marked "illustration" on screen (the instinct question in scene 7 is the real published wording). The judge is named as built for Jev and, in the recorded runs, a stand-in model labelled "not Jev". Scene 9 says the tools are wired in through Sprites connectors and says on screen that Claude Haiku stood in as judge and brain in the recorded runs. No generation is called "fooled".
- **The research is cited as published.** Scene 4 names each source and its authors; change a card only with the paper open.
- **No one else's logo.** Every product is named in type.
- **One accent.** Gilt is the brand; green, red and amber only ever mean alive or approved, convicted, and held.
- **Motion plays once and explains.** Nothing loops. Every camera move goes to the thing being said, and there is no progress bar or timer on screen.
- **Captions are burned in**, so the video works with the sound off.

To change a number, change it in the scene file and check it against `datasets/probate-real-run/claims.json`. To change the words, edit `src/script.json` and run `npm run voice -- --only <scene>`.
