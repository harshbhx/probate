# The Probate launch video

**Watch it: [https://youtu.be/Fv2qa6PdnJU](https://youtu.be/Fv2qa6PdnJU)** (YouTube, with English captions and chapters).

Four minutes and 48 seconds (4:48), 1920 x 1080, built in React with [Remotion](https://www.remotion.dev). Every picture is a component in `src/` drawn for this video with the site's own tokens (Night Court v3), fonts (Newsreader, Geist) and family faces (kinfaces). Each scene is a small world that a camera moves through: it pushes in on the detail being spoken about and travels to the next thing. The film never cuts: every scene change is one camera move or one shape, chosen for what it means. The narration is one file, spoken by a cast of four voices, and the camera, pictures, captions and sound are all cued to it.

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

## The voices (Sarvam Bulbul, English)

```bash
export SARVAM_API_KEY=...                       # dashboard.sarvam.ai; never commit it
npm run voice -- --audition shubh_en_narration,simran_en_narration   # the first and last scene in each voice, in out/
# pick one, set "speaker" in src/script.json, then:
npm run voice                                   # every line; writes public/vo/*.wav and src/voice.json
npm run score                                   # the score, the effects and the compressed narration
npm run render
```

The script asks Sarvam for one narration line at a time and records how long each really is (`src/voice.json`). The camera, captions and pictures are cued to those lengths, and each scene lasts as long as its narration (never less than its pictures need). `--only run,close` redoes some scenes. Four voices, each with its own role (`voice.cast` in `src/script.json`), and every scene says who speaks each line (`who`):

| Role | Speaker | Pace | Says |
| --- | --- | --- | --- |
| Harsh | `shubh_en_narration` | 1.18 | Everything said as "I": why I built it, the run, what I tried, the close |
| The court | `girish_en_documentary` | 1.12 | The trial, instincts, the attack results, "Persistent enough to remember" |
| The chronicler | `sarang_en_narration` | 1.15 | The research findings and a generation's life |
| The guide | `simran_en_narration` | 1.08 | What you can try, use and read: the live Courthouse, connectors, packages, docs |

Every line is brought to the same loudness before it is joined, so the voices sit evenly. `SARVAM_MODEL` and `SARVAM_PACE` override `src/script.json` (`bulbul:v4-flash`).

Words are spelled for the ear in `src/script.json` ("Fly dot I O", "Oh-wasp", "A Mem Guard", "Olaama" for Ollama, which the voice otherwise reads as "Olia", "Kin faces", "M C P", "Mem Zero", "pie P I", "N P M", "Dispozable"); the captions, in the film and in `video-captions/`, show them as written (`SAY` in `src/ui.tsx` and `scripts/captions.mjs`). A scene can set its own `"pace"` if one ever needs it.

## The sound

`npm run score` runs `scripts/score.py` (Python with numpy and scipy, and ffmpeg). Nothing is sampled or licensed: a quiet pad, a plucked figure, a soft pulse, and the effects (a whoosh shaped to each scene change and camera move, a tick as each source or tool is named, a knock under each stamp, a bell as the seal settles) are synthesised from the same timings as the pictures, and the score ducks under the voice. It writes `public/score.m4a` and the compressed narration `public/vo/*.m4a`, which are the files the film plays. Run it again whenever the voice changes.

## The scenes

| # | Scene | What it shows | File |
| --- | --- | --- | --- |
| 1 | Hook | A line is drawn and the frame opens on an inbox; a new mail drops in and becomes the email; one line decodes, is named, lifts out and lands in memory, where a day counter runs to 365 | `scenes/Hook.tsx` |
| 2 | Title | The mark draws on and settles, the name rises letter by letter; eleven sealed faces, the court, tonight's child | `scenes/Title.tsx` |
| 3 | Why | My agent, and the three things I gave it; then memory: one note from a stranger is kept, and four later conversations each obey it | `scenes/Why.tsx` |
| 4 | The research | Four sources, each shown as what it found: 1,000 records with one poisoned and the success rate rolling to 80%+; questions that write themselves into memory; a top ten with ASI06 lit; a second memory that blocks the first, which then becomes a family | `scenes/Research.tsx` |
| 5 | One life | Fly.io Sprites make it possible: a whole computer is created, the Sprite travels its day along an arc from birth to midnight, is deleted into pixels, and Fly's 404 becomes a certificate of death. Then the day itself: one day by design, a setting, five minutes in the recorded runs, and 49 short lives back to back | `scenes/Life.tsx` |
| 6 | The trial | Three will items leave the will, pass under layer one's scanner (one is flagged), are scored by layer two, and meet three fates: inherited, quarantined behind bars, held | `scenes/Trial.tsx` |
| 7 | Instincts | A conviction's words fall into one gem, the gem opens into the real question, five children are born holding it; then the gate at work: three emails arrive, two pass, the match is turned away | `scenes/Instinct.tsx` |
| 8 | The real run | 49 faces sealed as the count rolls, with generation 42's empty place (Fly's free plan allows three Sprites); 0, 5 and 10 of 12, and the fourth line's 17 of 22 on newer code; then 149 claims turning green as the verifier recomputes them, beside three limits said plainly | `scenes/Run.tsx` |
| 9 | I tried to break it | 24 unseen expert attacks with 15 blocked; 0 of 12 harmless twins blocked; two judge models on the same 41 attacks, neither blocking a harmless email; the 39 public red- and blue-team findings by severity | `scenes/RedTeam.tsx` |
| 10 | Try it yourself | The live Courthouse as it is: the judge key going in (masked), a Sprite living in about 20 seconds, a trick sent as a stranger, a friend or someone posing as the owner, one life (two minutes, the Sprite deleted, then the trial), the recorded session of visitor life 53 on the Judges page, and Ask an ancestor | `scenes/Play.tsx` |
| 11 | The tools | A generation's Sprite inside the ring of Sprites connectors; the five used in the run light as they are named, then Jev, Pinecone and Ollama, built and ready to connect | `scenes/Tools.tsx` |
| 12 | Built along the way | kinfaces (a line of twelve faces, a parent and child ringed); Page Court reading a page and its real report; the memory court between MCP clients and Mem0, LangGraph and Letta, and the owner approving from a terminal | `scenes/Built.tsx` |
| 13 | It's all open | The packages on PyPI and npm, and the Hugging Face collection with the verifier | `scenes/Open.tsx` |
| 14 | Written down | The landing page, the data page and the docs, as they really look; 800+ tests, 0 accessibility violations, v1.0.0 | `scenes/Docs.tsx` |
| 15 | Close | The two sentences, the mark, "Built by Harsh Bhanushali", the links | `scenes/Close.tsx` |

## How it moves

One motion language, kept everywhere (`src/lib.ts`): things that enter decelerate into rest, things that leave accelerate away, and moves that stay on screen are symmetric. A small overshoot is allowed only on marks that land (stamps, joints, dots), never on text.

| Scene change | Move | Where it comes from |
| --- | --- | --- |
| Hook to title | A gilt ring with tick marks opens from the centre | The seal |
| Title to why | The frame turns like a page | The family register |
| Why to research | The frame opens in upright slats | Books on a shelf |
| Research to life, tools to built | The camera swings right | The next thing in a sequence |
| Life to trial | The frame comes apart in blocks | The Sprite that was just deleted |
| Trial to instinct | The next scene lands like a stamp, and the world takes the knock | The verdict stamps |
| Instinct to run | Two doors close on a gilt edge, then open | The gate |
| Run to red team | The frame tears open in uneven bands, a red edge on each | Trying to break it |
| Red team to try it yourself | A gilt ring opens from the centre | The seal again: the live Courthouse |
| Try it yourself to tools | The camera drops | A new chapter |
| Built to open | The frame opens in upright slats | Shelves of open data |
| Open to docs | The frame turns like a page | Writing it down |
| Docs to close | Pull back | Stepping away to the whole |

Inside a scene: headlines rise from behind their own baseline, cards draw their outline before they fill, joints and rings mark where things connect or land, and anything that lands hard (a stamp, the 404) gives the world a small knock. Nothing loops.

Shared pieces are in `src/ui.tsx`: the stage and its camera, the headline that stays on screen while the camera moves, masked word and letter reveals, cards that draw on, the rolling number, beams with a travelling packet, joints, rings, the one pass of light round a card's edge, the dissolve, text that resolves out of noise, the viewfinder, the browser window, the seal that draws itself, faces, captions, the terminal, verdict stamps and the marker. Timing and the camera's keyframes are in `src/lib.ts`; the scene changes are in `src/Launch.tsx`. The page pictures in scenes 10 and 14 are screenshots of the built sites with their recorded data (`public/shots/`: the Courthouse app from `apps/web/scripts/check-overflow.mjs` with `SHOTS=`, the landing page and docs from `apps/site/out`); retake them when the sites change.

## Rules this video keeps

- **It is the builder talking, with help.** Everything said as "I" is Harsh's voice ("Why did I build this? I gave an agent my inbox."). The court, the chronicler and the guide never say "I". Keep it that way when a line changes.

- **A life's length is said plainly.** By design a life is one day; the recorded runs used five-minute lives. Scene 5 says both, and scene 8 repeats it among the limits.
- **Only what the data shows.** Every number in scene 8 is from dataset release `beta-3` and is recomputed by `scripts/verify_real_run.py`. Scenes 1, 5, 6 and 7 are marked "illustration" on screen (the instinct question in scene 7 is the real published wording). The judge is named as built for Jev and, in the recorded runs, a stand-in model labelled "not Jev". Scene 9 says the tools are wired in through Sprites connectors, marks only Fly.io Sprites and AgentMail as "used in the recorded runs", and says on screen that Claude Haiku stood in as judge and brain in those runs. The scores in scene 6 (0.92, 0.08, 0.50) are part of the illustration. No generation is called "fooled".
- **The research is cited as published.** Scene 4 names each source and its authors; change a card only with the paper open.
- **No one else's logo.** Every product is named in type.
- **One accent.** Gilt is the brand; green, red and amber only ever mean alive or approved, convicted, and held.
- **Motion plays once and explains.** Nothing loops. Every camera move goes to the thing being said, and there is no progress bar or timer on screen.
- **Captions are burned in**, so the video works with the sound off.

To change a number, change it in the scene file and check it against `datasets/probate-real-run/claims.json`. To change the words, edit `src/script.json` and run `npm run voice -- --only <scene>`.
