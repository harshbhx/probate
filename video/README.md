# The Probate launch video

About 2 minutes 40 seconds, 1920 x 1080, built in React with [Remotion](https://www.remotion.dev). Every picture is a component in `src/` drawn for this video with the site's own tokens (Night Court v3), fonts (Newsreader, Geist) and family faces (kinfaces). The narration is one file, and the pictures and captions are cued to it.

This folder is not an npm workspace: it has its own `npm install`, so the sites' lockfile and CI do not carry Remotion.

## Make it

```bash
cd video
npm install
npm run studio          # scrub the timeline in the browser
npm run draft           # out/probate-draft.mp4 at 768 x 432, for checking
npm run render          # out/probate-launch.mp4 at 1920 x 1080
```

Remotion downloads its own headless browser on first use. On a machine that already has a Chromium, point at it instead: `PROBATE_CHROME=/path/to/chrome npm run draft`.

## The voice (Sarvam Bulbul, English)

```bash
export SARVAM_API_KEY=...                       # dashboard.sarvam.ai; never commit it
npm run voice -- --audition shubh,aditya,priya,ritu   # the first and last scene in each voice, in out/
# pick one, set "speaker" in src/script.json, then:
npm run voice                                   # every line; writes public/vo/*.wav and src/voice.json
npm run render
```

The script asks Sarvam for one narration line at a time and records how long each really is (`src/voice.json`). Captions and pictures are cued to those lengths, and each scene lasts as long as its narration (never less than its pictures need). Until the voice exists the video uses an estimate from the word count and renders silent with captions. `--only run,close` redoes some scenes. `SARVAM_MODEL` (for example `bulbul:v4-flash` with one of its English voices), `SARVAM_SPEAKER` and `SARVAM_PACE` override `src/script.json`.

Words are spelled for the ear in `src/script.json` ("Fly dot I O", "A P I"); the captions show them as written (`SAY` in `src/ui.tsx`).

## The scenes

| # | Scene | What it shows | File |
| --- | --- | --- | --- |
| 1 | Cold open | One agent, alive; it dies on the word; the mark | `scenes/Open.tsx` |
| 2 | The problem | One email line becomes a saved note, then a rule | `scenes/Problem.tsx` |
| 3 | One life | A Sprite is born, lives and is deleted; Fly's 404 is the death certificate | `scenes/Life.tsx` |
| 4 | The trial | Three will items, code checks, a judge, three stamps | `scenes/Trial.tsx` |
| 5 | Instincts | A conviction becomes one question that guards the next child's door | `scenes/Instinct.tsx` |
| 6 | The real run | 49 generations; 0, 5 and 10 of 12; 15 of 24 unseen | `scenes/Run.tsx` |
| 7 | Check it yourself | The verifier's real last line, the dataset, the limits | `scenes/Verify.tsx` |
| 8 | On Fly.io Sprites | The Courthouse Sprite, one Sprite per life, connectors | `scenes/Sprites.tsx` |
| 9 | Close | The family, the two sentences, the mark and the links | `scenes/Close.tsx` |

Shared pieces are in `src/ui.tsx` (the seal that draws itself, faces, the frame, captions, the terminal, verdict stamps, the marker); timing is in `src/lib.ts`.

## Rules this video keeps

- **Only what the data shows.** Every number in scene 6 and 7 is from dataset release `beta-3` and is recomputed by `scripts/verify_real_run.py`. Scenes 2, 4 and 5 are marked "illustration". The judge is named as a stand-in model, never as Jev. No generation is called "fooled".
- **One accent.** Gilt is the brand; green, red and amber only ever mean alive or approved, convicted, and held.
- **Motion plays once and explains.** Nothing loops; each scene fades inside its own slot.
- **Captions are burned in**, so the video works with the sound off.

To change a number, change it in the scene file and check it against `datasets/probate-real-run/claims.json`. To change the words, edit `src/script.json` and run `npm run voice -- --only <scene>`.
