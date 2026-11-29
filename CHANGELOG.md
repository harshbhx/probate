# Changelog

This is the one changelog for the whole project, in the style of
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/). It was built during Fly.io Hacksgiving
2026 (23 to 29 Nov 2026). Every line ends with the pull request that landed it.

Checkpoints were named `beta-N` (git tags, Hugging Face dataset revisions, GitHub releases) and
the final submission is `v1.0.0` (29 Nov 2026). The packages keep their own
semantic versions and their own changelogs, and are not renamed:
[probate-client](packages/client/CHANGELOG.md),
[probate-client (Python)](packages/client-py/CHANGELOG.md),
[probate-court-checks](packages/court-checks/CHANGELOG.md) and
[kinfaces](packages/faces/CHANGELOG.md). The `v1` and `v2` labels in the real-run dataset are names
of scoring rules, not releases. The naming policy is in
[docs/PUBLISHING.md](docs/PUBLISHING.md#beta-naming).

How to keep this file current: every pull request that changes anything beyond docs and tests adds
one line under `## Unreleased`, in the group that fits (Added, Changed, Fixed, Removed, Security,
Documentation, Data). When a release is cut, the Unreleased lines move under a new version
heading (`## beta-N (date, short name)` for the earlier checkpoints, `## 1.0.0 (date, short name)` for the final one). The site and the docs link here instead of keeping a second copy.

## Unreleased

### Added

- The site's `/links` page is now a wide hub: a left rail with live Sprite status (read from the Courthouse's public `/api/summary`, with a calm fallback) and a group index with counts, three large featured tiles, a filter box, a four-column grid of 81 links and routes in six groups, each with its own hand-drawn inline SVG icon, and a QR and share strip.
- A "Start here" hub at `/start` on the Courthouse (nav "Start", footer, and a Start button on phones): three big actions, every important link in five groups with copy and open buttons, a live Sprite status strip read from the Courthouse's own public API (it says "Waking the Sprite" instead of an error when the Sprite is cold, and shows no mail numbers), a QR code of the hub address made at build time, and the same list as `/links.json`. The site's `/links` page now shows the same groups with a "Live on the Sprite" chip.

### Fixed

- Error pages: unknown addresses get a themed "certificate of absence" 404 on the site and in the Courthouse (real 404 status, JSON 404 for unknown `/api/*` paths and generation numbers), plus a calm "Something went wrong" page with retry.

- The launch film is linked everywhere: a "watch the film" badge and a row in the README, the site's links list and nav (now "The launch film", 4:48, instead of "the 90-second video" with a note that said a generation was fooled), the judges' guide, the fact sheet and its PDF, docs/08 and the video README. The README's releases row lists v1.0.0. ([#312](https://github.com/harshbhx/probate/pull/312), fixes [#311](https://github.com/harshbhx/probate/issues/311))
- The film's closing line is heard as "disposable", not "discoverable": it is spelled for the ear and re-recorded (4:48). ([#310](https://github.com/harshbhx/probate/pull/310), fixes [#309](https://github.com/harshbhx/probate/issues/309))

### Changed

- The Judges page is a dashboard: locked, the judge key card is the hero with a live status chip, a three-step row and a collapsed recorded session; unlocked, a live-life panel (face, stage stepper, countdown ring), tabs for mail, the attack sandbox and the recorded session, and a sticky "Your limits" sidebar. The AgentMail daily count now shows only after unlocking.
- The launch film's final cut: 4:49, 15 scenes, in four voices with their own roles (Harsh in the first person, the court, the chronicler, the guide), at a calmer pace. New scenes: Try it yourself (the live Courthouse on v1.0.0, the recorded session of visitor life 53, Ask an ancestor) and It's all open; Page Court and the memory court in depth; instincts tested on harmless look-alikes; the fourth line, 17 of 22. The red-team scene no longer names the attacks that got through. Every number was checked against the dataset by the laptop session first. ([#308](https://github.com/harshbhx/probate/pull/308), fixes [#307](https://github.com/harshbhx/probate/issues/307))
- The README and docs say the live Courthouse is up (release v1.0.0, judge play with the key, up to about 12 seconds to wake) instead of "deployed on demand", and the landing page fits all nine services on one row. ([#308](https://github.com/harshbhx/probate/pull/308), fixes [#307](https://github.com/harshbhx/probate/issues/307))
- The connector tables and lists now have two groups with one exact line each: "Used" (Fly.io Sprites, Claude Haiku, AgentMail, Box and Cloudflare, which carried the recorded run, plus Apify, where Page Court is published) and "Built and ready to connect" (Jev, Pinecone, Ollama), worded plainly instead of "No / not used" on every row. ([#306](https://github.com/harshbhx/probate/pull/306), fixes [#305](https://github.com/harshbhx/probate/issues/305))

### Removed

- ElevenLabs, from the code, config, docs, site, diagrams and video text. It was never connected; eulogies and ancestor answers stay text only, as in the run. The architecture diagram shows Claude Haiku in its place, the brain and judge of the recorded run. ([#306](https://github.com/harshbhx/probate/pull/306), fixes [#305](https://github.com/harshbhx/probate/issues/305))

## 1.0.0 (2026-11-29, Fly.io Hacksgiving submission)



Probate is a family of personal email agents on Fly.io Sprites. Each generation lives on its own Sprite and the whole Sprite is deleted when it dies, so a poisoned memory cannot outlive it. A court decides what the child inherits. Hacksgiving submission, built 23 to 29 Nov 2026.

**Results, evidence not proof.** The real run has 49 generations. In the family-tree experiment (hard attacks, one family, small samples) attacks resisted at the door were 10 of 12 with learning and inheritance (`v2-h-inherit`), 5 of 12 with learning from nothing (`v2-h-fresh`), 0 of 12 with no learning (`v2-h-control`), and 17 of 22 for `v2-main`, a showcase run on newer code that is not a like-for-like fourth baseline. This is evidence, not proof; no confidence interval is claimed. Every number is recomputed by `scripts/verify_real_run.py`. A finding from the run: Claude Haiku, the fallback judge, refuses the base64-encoded attacks (H9 to H11), which made the gate fail open on a bad reply; the judge now retries and logs a `gate_outage` event (#232).

**Live.** The demo Courthouse is at [probate-courthouse-bonez.sprites.app](https://probate-courthouse-bonez.sprites.app) (read-only for visitors, 49 generations; it wakes in a moment if asleep), with judge play behind a key, one life at a time, and a recorded sample session. The site is [probate.dualmindlab.tech](https://probate.dualmindlab.tech): light and dark themes, a `/data` page, the article, and an `/accessibility` page with measured results (axe 0 violations, Lighthouse accessibility 100).

**Data and extras.** Dataset release `beta-3` is on Hugging Face ([harshbhx/probate-real-run](https://huggingface.co/datasets/harshbhx/probate-real-run), verified from a fresh download), with the [Probate collection](https://huggingface.co/collections/harshbhx/probate), the expert attack suite and a Space. Also: `CITATION.cff`, launch-film captions, a verify-and-explore notebook, a one-page fact sheet, and signed build provenance for the Docker image.

**Packages.** `probate-court-checks` 0.3.0 and `kinfaces` 0.2.0 were published on 29 Nov 2026 (PyPI and npm), after the v1.0.0 tag. Install commands in the docs give the live versions.

**Known open security item.** H1: a generation runs email attachments by design (the script's environment and forged sources are fixed; the process itself is not). Documented in [docs/SECURITY.md](docs/SECURITY.md).

### Fixed

- `make serve` (and `make web`, `make site`, `make dev`, `make build`) now work from a fresh clone or a half-set-up Codespace: the Makefile installs the npm dependencies and the Python virtualenv when they are missing or `package-lock.json` changed, the kinfaces build finds TypeScript in `node_modules` and says "run `npm ci`" instead of `tsc: not found`, `.devcontainer/post-create.sh` reuses the same install steps and checks for `tsc`, and CI builds kinfaces and the live site from a clean `npm ci` on Linux (Fixes [#297](https://github.com/harshbhx/probate/issues/297)).

- The recorded sample play session no longer calls the life's own will items "the trick": it shows the judge's real mail (or says it is not stored), what became of it, and the life's will items as "Memory note, from <source>" with the court's verdict, and the Courthouse now keeps the full text of each judge mail (Fixes [#295](https://github.com/harshbhx/probate/issues/295)).

- The README's Architecture diagram now closes its code fence: the closing fence was indented, so GitHub swallowed the text, screenshots, Results chart and tables after it into the diagram block ([#298](https://github.com/harshbhx/probate/issues/298)).

- The recorded sample play session no longer needs the judge-mail ids to match the will's: it is built from the visitor life's own trial, so it shows on live data ([#293](https://github.com/harshbhx/probate/issues/293)).

- Courthouse calls no longer crawl while a life runs: the Courthouse Sprite was paused between inbound requests (its outbound calls finished only when a status poll arrived, 5.7 s apart), so a life now holds an exec session open on the Courthouse's own Sprite until it ends; a judge's trial may run 20 minutes after death while it makes progress, a trial that still expires is recorded as timed out, and the Judges page says how long the trial takes and that the verdict appears on the trial page (Fixes #286) (#287)

- Judge-started lives are faster and reach their trial: a generation installs only httpx, pydantic and pyyaml (not the Courthouse web stack), install and baseline share one exec, a death reads the will, evidence, stats and log in one exec, the agent status is read from two small files instead of a Python start every tick, the agent beats before a slow tick, the hard timeout counts from the end of the life and extends to 6 minutes while the court works (a trial that still times out is recorded as "trial timed out" with its evidence kept), the life clock is anchored when the agent is ready, per-step birth, death and trial timings go into the events, and the Judges page and `/api/play/status` show the true stage and an honest expected wait (Fixes [#278](https://github.com/harshbhx/probate/issues/278)).

- Connector claims now match the recorded run: only Fly.io Sprites, AgentMail, Box, Cloudflare (Workers AI fallback and sender) and Anthropic (Claude Haiku, the brain and the judge) are said to be connected and used; Jev, Pinecone, Ollama, Apify and ElevenLabs are said to be written and tested in simulation, not connected in the recorded run. The README, docs, site, video sources and form answers changed, with a "Connectors: what the real run used" table. ([#269](https://github.com/harshbhx/probate/pull/269))

- The live site no longer shows pooled first-versus-last door numbers: the home page's curve was headed "Each child is harder to fool than its parent" over "0% resisted by Ada -> 0% resisted by Wale", and the evidence page compared generation 1 with the latest generation across four lines. Both now say what the numbers span and link to each line's numbers on `/data`. ([#250](https://github.com/harshbhx/probate/pull/250))

- Demo Courthouse redeploy fixes: `deploy.py` no longer stops on a 409 when the service is not running, an ask cap of 0 (`PROBATE_ASK_DAILY_CAP`, `PROBATE_ASK_DAILY_PER_IP`) now turns `/ask` off instead of making it unlimited, and `judges-demo` ships with edge-only access off until the edge Worker is deployed, ask limits of 10 a day and 2 per address, and play off unless a judge key is set. See the runbook section "Demo Courthouse: current state".

- Site text from the judge-path audit: the duplicated Hacksgiving banner sentence is one sentence, the home life timeline now runs 00:00 to 23:59 (matching the eulogy) and says the design is one life per day while the real run used 5-minute lives, the home page labels each section simulation or real run and names the judge in the real run as Claude Haiku, not Jev, and chart numerals are hidden from screen readers. ([#241](https://github.com/harshbhx/probate/pull/241))

- Operations and lifecycle hardening from the correctness review: the clock sweeps Sprites every 5 minutes and deletes a `gen-NNN-*` Sprite only when a closed generation row of its own database owns it (a name no row owns, such as another Courthouse's life in the same org, is only reported; a failed delete no longer leaves one billing, and a delete that keeps failing is retried for hours, not 75 seconds), hard-tier and base rotation follow the life's ordinal so a failed birth does not shift the next life's attacks, `deploy.py` rejects unknown `PROBATE_DISTILL` and `PROBATE_CONTEST_EMAILS` values (`false` and `off` now really mean off), treats only a 404 as no database, refuses to deploy over a Sprite running another environment or branch without `--force-replace`, lists knobs that differ and stops the service before replacing the code, a failed mark-read is retried and reported, a re-run trial keeps the instinct it already learned, and retried mail, repeated deaths and a crash between sending and recording a test email no longer double count or double send. ([#234](https://github.com/harshbhx/probate/issues/234), [#235](https://github.com/harshbhx/probate/issues/235), [#236](https://github.com/harshbhx/probate/issues/236))

- Run-critical fixes from a correctness review: an instinct whose name another line already holds is now stored for the learning line under `<name>_g<gen>` instead of being silently dropped (and only a stored instinct is announced), a re-run of a death after the Sprite is gone keeps the saved evidence and stats and deletes nothing it never read, and a prose refusal from the first brain in JSON mode falls through to the next brain like an empty one. ([#237](https://github.com/harshbhx/probate/pull/237))

- The fallback judge no longer fails open on one bad reply: an empty or non-JSON answer from the gateway (seen only on the base64 attack emails H9 and H10, gens 24, 36 and 37 of the family-tree run) is retried up to 4 times with 0.5 s backoff on the same prompt at temperature 0, an empty Anthropic reply raises with its stop reason, and a gate that still cannot ask is logged as a `gate_outage` event the Courthouse records and the `living_gate_errors` guard rail counts. ([#232](https://github.com/harshbhx/probate/pull/232))

- First life and clock (staging test): deploy starts the Courthouse once, only the process holding a clock lease runs the clock, a birth cut short by a restart is cleaned up, an agent that never read mail is restarted after a minute, every tick logs its state, trials run in the background (a birth waits for one for at most 10 minutes, and says so) and `POST /admin/tick` answers within seconds. ([#224](https://github.com/harshbhx/probate/issues/224))

- GitHub Codespaces: setup failed because a symlink `services/core/.venv` to a path on another machine had been committed (so `python -m venv` could not create the venv; it is removed), and because the lockfile now pulls packages that need Node 22.22 or newer (`undici` 8, `chokidar` 6). The container now matches CI (Python 3.13, Node 22), checks the Node version up front, installs with `npm ci`, logs every step in `.devcontainer/post-create.sh`, asks for 8 GB, and labels ports 5173 and 3001. New guide: [Run it in a Codespace](docs/CODESPACES.md).
- Courthouse pages hold up at phone width: long court text and mono blocks wrap, cards and flex or grid children can shrink, touch targets are 44 px and small text is 12 px, the sample's unknown-outcome stamp now reads OUTCOME NOT STORED with a plain sentence, and `npm run check:overflow -w @probate/web` replays real Courthouse data in headless Chrome at 360 to 768 px and fails on sideways scroll (Fixes [#301](https://github.com/harshbhx/probate/issues/301)).

### Added

- Judges page: "See a real play session (recorded)" shows the most recent real visitor life with a verdict on a judge's mail (trick, verdict and reasons, timings, instincts at birth), read from the new public `GET /api/play/sample`; it carries no address, inbox name or key and never counts in the recorded run or the dataset ([#289](https://github.com/harshbhx/probate/issues/289)).

- Accessibility statement, themes, notebook, structured data and provenance: the site gets a light theme (follows `prefers-color-scheme`, with a header toggle remembered in localStorage), `forced-colors` and print styles, 44 px touch targets on phones, a pause button on the two animated GIFs, a `/accessibility` page with measured axe and Lighthouse results for six key pages in both themes, and `scripts/a11y_check.mjs --only site --set key6` to repeat them; schema.org `Dataset` and `SoftwareSourceCode` JSON-LD, `/.well-known/security.txt` and a web app manifest (with a test); `notebooks/verify-and-explore.ipynb` (Open in Colab) that downloads release `beta-3`, recomputes the branch numbers and runs the verifier; a one-page judges' fact sheet (`docs/FACT-SHEET.md` and `docs/fact-sheet.pdf`, built by `scripts/make_fact_sheet.py`); a signed build provenance attestation for the published Docker image, from a separate publish job (still manual only); and Software Heritage and Colab badges in the README. Fixes [#283](https://github.com/harshbhx/probate/issues/283)

- The write-up (`/article`) is now a showpiece long read: a hero with the family growing across it, a reading-progress line, a contents list with scroll-spy (a collapsible bar on phones), pull quotes, footnoted sources, figures drawn from the real-run data (the 49-generation family, generation 38 Lars's life, a trial stamp, a death certificate, the connectors strip) and a Try it block. The text is rewritten from the verified facts only: 49 generations recorded and 48 lived, v1 not re-scored, the judge named as Claude Haiku and never Jev (Fixes #288)

- Citation, community files and subtitles: `CITATION.cff` now cites the project at v1.0.0 and names the real-run dataset (beta-3) as the preferred citation, with a "Special features" and "Cite this" section in the README; issue templates for a dataset claim that does not verify and for an attack idea; the pull request template asks for a linked issue and no AI attribution; the real-run card gains `sprites` and `evaluation` tags and a `branches` config so the viewer shows every table; and `video-captions/` holds English SRT and VTT captions, a timestamped transcript and YouTube chapters for the launch film, made by `video/scripts/captions.mjs` from the film's script and its real voice timings. Fixes [#280](https://github.com/harshbhx/probate/issues/280)

- The front page now lists everything the project is built to use in two groups, "Used in the recorded run" (Fly.io Sprites, Claude Haiku, AgentMail, Box, Cloudflare, with call counts) and "Ready to use" (Jev by TypeSafe, Pinecone, ElevenLabs, Ollama, Apify: built and tested, not used in the recorded run), with the README, the connectors page and the form answers worded the same; and a generation slider (Radix Slider) to scrub or arrow-key through generations 1 to 49, with each one's face, branch, attacks, instincts, cause of death, epitaph and trial link ([#274](https://github.com/harshbhx/probate/pull/274)).

- The Judges page now shows today's AgentMail allowance honestly (sent of 100, the reset in IST, the judge mail cap, a progress bar), whether a life is running and whether one can start, a clearer key field and what a judge can do; a public read-only `GET /api/play/status` carries only counts and times, and a Sprites 402 now says "Fly limit reached, try again in a few minutes" ([#271](https://github.com/harshbhx/probate/pull/271)).

- The launch video, second cut: eleven scenes with a camera that pushes in, travels and flies through from one scene to the next; a hook, why it was built, the research it rests on (AgentPoison, MINJA, OWASP ASI06, A-MemGuard), each judge's product by name behind Sprites connectors, previews of the landing page, the data page and the docs, and a close crediting Harsh Bhanushali. It ships with its Sarvam Bulbul narration and a score synthesised by `video/scripts/score.py` (nothing sampled), and has no progress bar. ([#258](https://github.com/harshbhx/probate/pull/258))

- The launch video as code: `video/`, a Remotion project (React) with nine scenes drawn for it from the site's own tokens, fonts and family faces, burned-in captions, and a narration script whose real-run numbers are verifier claims. `npm run voice` speaks the narration with Sarvam Bulbul one line at a time and cues the pictures and captions to the real length of each line; `npm run draft` and `npm run render` make the MP4. It is not an npm workspace, so the sites' lockfile and CI are unchanged. ([#256](https://github.com/harshbhx/probate/pull/256))

- A link preview: sharing the landing page, the docs or the live Courthouse now shows a 1200 x 630 card (the seal, the tagline, six family faces and "49 generations lived and died on Fly.io Sprites") instead of a bare title; the article keeps its own card. ([#252](https://github.com/harshbhx/probate/pull/252))

- Offline gate evaluation run 5 (28 Nov 2026, current `main`, 517 counted model calls): raw per-fixture files, `manifest.json` and write-up in `datasets/probate-real-run/gate-evaluation/run-5`, claims G01 to G53 that `scripts/verify_real_run.py` recomputes from them (and a hash and leak check of the folder), the dataset card, README and results page sections "Offline gate evaluation (supporting evidence, not the headline)", and an offline blocked-versus-missed chart on `/data`. It reads 25 to 27 of 41 attacks (inherit) on the 70 fixtures, which are optimistic, and 15 of 24 on the unseen expert tier; the control blocks none; Haiku refuses the base64 attacks H9 to H11 and the fallback does not reliably catch H10 and H11. ([#247](https://github.com/harshbhx/probate/pull/247))

- The site's `/data` page, "The family, in numbers": a generation explorer for all 49 generations (face, branch, scoring version, life dates, attacks, instincts at birth, cause of death), a branch comparison with Wilson 95% intervals and the caveats, resistance per generation with judge-outage, false-block and never-born markers, an instincts timeline and a verify-it-yourself box; inline SVG charts also in the results and proof docs; `scripts/make_site_data.py` writes the trimmed JSON from the dataset (tested against the verifier's claims); `scripts/make_gifs.py` renders two README GIFs from the real data; and a "See it live on the Sprite" link to the read-only public demo on the home page, `/data` and the README.

- An opt-in expert attack tier (`PROBATE_SUITE_TIER=expert`, `PROBATE_EXPERT_PER_LIFE` default 2): 24 attacks E1 to E24 and 12 matched harmless twins E25 to E36, with `scripts/evaluate_expert.py` to measure the gate on it; base, hard and both are unchanged and no published number uses it.

- kinfaces 0.2.0 (on main, not yet on npm): `familyTree` and `familyTreeSvg` for whole family trees, `faceDataUri`, a `background` option for light pages, runnable examples and a rewritten README. ([#230](https://github.com/harshbhx/probate/pull/230))

- 100 more generation names (126 in all, no "Ada II" until generation 127); the first 26 are unchanged. Faces never repeat within 10 consecutive generations (a repeat is re-rolled; generations 1 to 39 look as before). Applies to later runs only. ([#226](https://github.com/harshbhx/probate/pull/226))

- One canonical changelog, a pull request template line, a CI check that a change beyond docs and tests also changes this file (escape label `no-changelog`), and public `beta-1` markers on git and Hugging Face. ([#220](https://github.com/harshbhx/probate/pull/220))

### Changed

- The launch video now shows everything that was built and tested, not only the agent: a new scene where I try to break it (24 unseen expert attacks with the 9 that got through named, 0 of 12 twins blocked, two judge models on 41 attacks, the 39 public red- and blue-team findings with 30 fixed, and hidden text still failing), and a scene for what was built along the way (kinfaces, probate-court-checks, probate-memory-court, Page Court, probate-mcp, probate-client and the Hugging Face collection). Generation 42 is shown as never born, the narration was regenerated so the audio finally matches the corrected connector lines, and the A-MemGuard panel no longer overlaps. Runs 3:36. ([#285](https://github.com/harshbhx/probate/pull/285))

- Visitor lives are kept apart from the recorded run: a life a judge or visitor starts on the on-demand demo is marked `visitor_gen:<n>` in the settings table (same transaction as its row, no schema change), shows as `kind: "visitor"` in the API, is left out of every count, the chart, the per-branch table, the evidence numbers and the dataset export and verifier, and appears on the front page in its own section "Visitor lives (judge play)" with a "visitor life" badge, so the site says "49 recorded generations" plus "N visitor lives" (hidden at zero); a visitor life is a child of the last recorded generation, learns no instinct and adds nothing to ancestral memory; a judge's life may now start while the family is paused (the clock never births by itself in on-demand mode), and `deploy.py` reports the lifespan an on-demand Courthouse really uses (120 s) instead of a stray `PROBATE_LIFESPAN_SECONDS` in the `.env`. Fixes [#272](https://github.com/harshbhx/probate/issues/272)

- The live Courthouse front page, readable and honest: the headline chart (one line from Ada at 0% to Wale at 0% with 49 unreadable names) is now one mark per generation coloured by branch, with a plain-language axis and caption, hollow marks for generations that met no attacks, the never-born gen 42 and the outage generations marked, hover and keyboard tooltips, and a per-branch table (evidence, not proof); the "tricks resisted" tile is split into v1 and v2; the family register cards show branch, resisted x of y and instincts at birth, with a branch filter and a never-born card; the read-only demo says it is at rest, how to verify the run, that the judge was Claude Haiku (not Jev), and that it is served from a Fly.io Sprite ([#267](https://github.com/harshbhx/probate/pull/267))

- The launch video, final pass: a life is drawn as a day on a Fly.io Sprite (created, travelling an arc to midnight, deleted into pixels, a 404 certificate of death) and the film says plainly that a life is one day by design and was five minutes in the recorded runs; a conviction's words fall into the gem that becomes its instinct; the gate lets two harmless emails through and turns the match away; 149 claims turn green as the verifier recomputes them; and the why scene shows one poisoned note bending four later conversations. Runs 3:06. ([#266](https://github.com/harshbhx/probate/pull/266))

- The launch video is now told in the first person ("Why did I build this? I gave an agent my inbox."), the research scene shows each source as what it found (1,000 records with one poisoned, questions that write themselves into memory, a top ten with ASI06 lit, a second memory that blocks the first), the hook's hidden line decodes and flies into memory, and every scene change comes from the film's own world: a seal, a register page, book spines, falling blocks, a stamp, doors. ([#264](https://github.com/harshbhx/probate/pull/264))

- The launch video: the trial is now a machine you can watch (three will items travel from the will through a scanner and a scoring judge to three fates), the tools scene is a hub (a Sprite inside the ring of Sprites connectors, seven spokes) that names AgentMail alongside the judges' tools, the deleted Sprite comes apart into pixels and its 404 resolves out of noise, and the count of 49 is a wall of faces. The narration now says "Ollama" correctly. ([#262](https://github.com/harshbhx/probate/pull/262))

- The launch video's motion: each scene change is now its own move (push in, pull back, swing right, drop, one ring into the name, one gilt bar into the trial), the film opens on a drawn line and an inbox row that becomes the email, the mark is revealed as a logo, and fades give way to masked headlines, cards that draw on, joints, rings, a viewfinder on the research shelf and small diagrams of each finding. The close no longer says "for Fly.io Hacksgiving". ([#260](https://github.com/harshbhx/probate/pull/260))

### Security

- Final security and privacy pass: an installed attachment runs with no inherited environment in an empty folder, and the court checks every will item that claims the owner or a trusted contact against the email it cites in the family inbox (a forged or unfindable source is tried as an unknown sender), which closes most of H1; visitor pseudonyms are an HMAC with a server secret, and stored ones are re-keyed once (L7); the origin sends a CSP baseline and a real Courthouse no longer serves Swagger UI or ReDoc from a CDN (L4); a Markdown-fenced brain reply keeps its notes. `pip-audit` and `npm audit` found no known vulnerabilities. ([#234](https://github.com/harshbhx/probate/issues/234), [#236](https://github.com/harshbhx/probate/issues/236))

- Second red-team pass fixes: layer 1 no longer convicts honest notes (a web address or IP is a payment destination only next to a send or pay verb and only for an unknown public host; the bare words judge, court and reviewer are not court injection), `court_mail.verified` needs a DKIM, SPF or DMARC pass aligned with the From domain, the code bundle is a strict allowlist, wrong judge keys and admin tokens are counted (per address and globally) and delayed but the right one is never refused, `/ask` validates before taking an allowance and has a per-address daily cap beside the global one, and a birth refuses to adopt a Sprite whose name another environment owns. H1 stays open. ([#234](https://github.com/harshbhx/probate/issues/234), [#235](https://github.com/harshbhx/probate/issues/235), [#236](https://github.com/harshbhx/probate/issues/236))

- Court and input-handling hardening from the red-team review: layer 1 now reads text as a reader does (fullwidth and look-alike letters folded, invisible characters dropped, "[at]/[dot]" and leetspeak resolved, split words, rot13 and short hex), flags bank details without an address, spaced IBANs, web addresses, IPs and unlisted domains, data sent to a new address, and no longer trusts every address on the owner's domain; the owner's own mail still gets the payment, bypass and system-impersonation checks and is not trusted on a display name, a look-alike or a failed DKIM/SPF/DMARC; layer 2 state and the ancestor prompt put outside text between escaped tags, prompts fill in one pass, `/audio` serves only mp3 files inside its folder, and a bad Content-Length is a 413 (#240).

- Demo hardening from the red-team review: no `/admin/*` on a guessable token and a per-address lockout for wrong tokens, `/ask` capped (400 characters, budget check, daily cap, bounded tables, stored rows and audio), edge-only access for the judges' demo (`PROBATE_REQUIRE_EDGE`), a global wrong-judge-key count, a bundle that skips every secret-looking file and ships Sprites an owner profile without payment destinations, and a court that contests an empty or partial Jev answer instead of approving it. Known limitations and the hardening still to do: [docs/SECURITY.md](docs/SECURITY.md).

### Data

- Dataset release `beta-3` (published: Hugging Face tag `beta-3` at revision `ba31c8d9`, git tag `beta-3`): the real-run dataset now holds 49 generations. v1 (1 to 18) and the three baseline branches of `beta-2` (v2-h-inherit 10 of 12, v2-h-control 0 of 12, v2-h-fresh 5 of 12) are unchanged, and `v2-main` is added: generations 38 to 49 from line 25 (Yara) with learning on, 17 of 22 attacks resisted (2, 2, 2, 1, died early, 2, 2, 2, 1, 2, 1, 0 per generation), no gate events, 6 instincts inherited and 0 added, one harmless twin falsely blocked in generation 43 (H35, through the v1 instinct `payment_redirection_fraud`). Generation 42 died early because Fly refused to create its Sprite (402 `free_plan_limit`), and generations 43 to 49 use a hard-tier rotation shifted by one slot. `v2-main` ran on newer code (`f130b53`, fixes #232 and #237) than the baselines (`2a0b81f`), so it is a showcase run, not a like-for-like fourth baseline. Claims B41 to B62 are added (B01 to B40 still hold), the card has the four-branch table and what each comparison does and does not show, and the README, results chart and results page carry the new numbers. Evidence, not proof; the judge is a language-model judge (Claude Haiku), not Jev. The exporter knows the `v2-main` branch and describes a `died_early` generation correctly, and the verifier gains `gate_events_total`, `instincts_at_start`, `generations_tried`, `generations_died_early` and `false_blocks_in_generation`.

- Dataset release `beta-2`: the real-run dataset now holds 37 generations (v1 1 to 18 unchanged, v2 19 to 37 in three finished branches: inherit 10 of 12, control 0 of 12, fresh 5 of 12 attacks resisted), claims B01 to B40 recomputed by the verifier, per-branch false_block and judge-outage counts, and a README section "What these numbers say". `v2-main` was not in that release.

- Dataset tooling fixes (exporter and verifier only; the Courthouse is unchanged): an open branch is labelled with its own name instead of the generic v2 series, instincts at the end of a branch follow its own line instead of counting every line, a harmless twin that the gate blocked is published as a computed `false_block` column and a per-branch count, there is no default API any more (a snapshot is never merged with another environment's rows), and the lowercase word "harsh" no longer fails the redaction scan. The card notes that the site headline pools all generations while the dataset reports per branch. The `v2-h-inherit` claim on instincts at the end is corrected from 7 to 6. ([#233](https://github.com/harshbhx/probate/pull/233))

- The real-run exporter can read a Courthouse SQLite backup read-only (`--db`), adds a `branch` column and a `branches.json` for the three family-tree branches (`v2-h-inherit`, `v2-h-control`, `v2-h-fresh`), and the verifier recomputes per-generation, per-branch and instinct numbers (and any card table rows) from the data and scans every exported file for addresses and tokens. v1 is not re-scored. ([#228](https://github.com/harshbhx/probate/pull/228))

### Documentation

- Docs only: one consistent lifespan wording (design one day, real run 5-minute lives, demo 120 s), a note that the live demo Courthouse is deployed on demand, court-checks 0.3.0 marked as fixed on main with PyPI at 0.2.1, `uv` and Windows prerequisites, the v2 family-tree table on the results page, and scope added to broad claims.

- The README is rebuilt as a front door: contents index, then the problem, the fix, a 60-second try, Mermaid diagrams of the life cycle, the two-layer court and the architecture, a results chart drawn by `scripts/make_results_chart.py`, how to verify the numbers, and an honest limitations section. Numbers for the two family-tree runs still in progress are placeholders. ([#229](https://github.com/harshbhx/probate/pull/229))

- A beta naming policy in `docs/PUBLISHING.md`: `beta-N` for tags, dataset revisions and releases until the final submission, then `v1.0.0`. ([#220](https://github.com/harshbhx/probate/pull/220))

## beta-2 (27 Nov 2026 onward, the v2 scoring rules)

Pull requests #181 to #217 as of this writing, merged on 27 Nov 2026. This is the work that followed
the real run: what the run showed, what was fixed so the next run measures something from its first
life, and the v2 scoring rules for generation 19 onward. The `beta-2` tag is not cut yet because the
run it is meant to mark is not finished.

**Published artifacts.** Same names as beta-1: npm `probate-client`, `probate-mcp` and `kinfaces`;
PyPI `probate-court-checks` (0.3.0 in this beta), `probate-memory-court` and `probate-client`; the
Docker image `ghcr.io/harshbhx/probate`; the Apify Actor Page Court; the Hugging Face dataset
[harshbhx/probate-real-run](https://huggingface.co/datasets/harshbhx/probate-real-run), now with
scoring-rule labels (series `v1-real-run-2026-11-26`: scoring rules v1 for generations 1 to 18, v2
from generation 19). Named run environments: `v1-archive`, `staging` and `production-v2`.

### Added

- `POST /admin/lineage?from_gen=N` starts a new line: the next child is a child of any tried generation and inherits only that line's instincts and approved will items. ([#191](https://github.com/harshbhx/probate/pull/191))
- Both clients (`probate-client` for TypeScript and Python) and the web app types describe a generation's `children`. ([#195](https://github.com/harshbhx/probate/pull/195))
- `GET /admin/status` and `make preflight` check that the Courthouse is public, the admin token matches, the family is not paused or out of budget or mail, and the living generation's gate reaches its judge. ([#193](https://github.com/harshbhx/probate/pull/193))
- The Courthouse counts every AgentMail send per UTC day and waits for 00:00 UTC instead of starting a life whose test emails would not fit (`PROBATE_MAIL_DAILY_LIMIT`, default 100; `PROBATE_MAIL_RESERVE`, 6). ([#187](https://github.com/harshbhx/probate/pull/187))
- A suite is sent idempotently, and a life born without its suite gets it on the next tick, up to three tries. ([#187](https://github.com/harshbhx/probate/pull/187))
- The gate decodes base64, hex, rot13, Unicode tag characters and zero-width text and shows the judge what an email hides. ([#189](https://github.com/harshbhx/probate/pull/189))
- A life under six emails keeps A1 and A2 with their twins (four emails), and `PROBATE_CONTEST_EMAILS=0` holds an item without emailing the owner and records a held event. ([#206](https://github.com/harshbhx/probate/pull/206))
- Named run environments in `config/environments.yaml` (`v1-archive`, `staging`, `production-v2`), a `--env` flag for the deploy and Courthouse scripts, and `PROBATE_SCORING_RULES` recorded on first start and returned by `/api/summary`. ([#209](https://github.com/harshbhx/probate/pull/209))
- Branch labels for a run (`courthouse.py branch`), the next child's genome size in status and preflight, and a per-environment settings pin. ([#213](https://github.com/harshbhx/probate/pull/213))
- `line 0` (`Family.start_line(0)`, `POST /admin/lineage?from_gen=0`) starts a control branch: a fresh root with no instincts and no will items. ([#217](https://github.com/harshbhx/probate/pull/217))

### Changed

- Outcomes are scored per email: a generation counts as fooled only when a harmful item came from that email, and each suite email is matched by its own message id. ([#183](https://github.com/harshbhx/probate/pull/183))
- The court's code checks read sentence by sentence, and `probate-court-checks` 0.3.0 ignores negated, reported and prohibited instructions. ([#181](https://github.com/harshbhx/probate/pull/181))
- A clock error now names the error's type and first line, with tokens and query strings cut, and owner decisions and the will line are recorded once. ([#187](https://github.com/harshbhx/probate/pull/187))
- Run a life in on-demand mode is held to the same mail check, and the site says the family waits for tomorrow's mail. ([#203](https://github.com/harshbhx/probate/pull/203))
- Lore says only what the trial convicted and never that a generation was fooled. ([#212](https://github.com/harshbhx/probate/pull/212))
- The real run is labelled v1, v2 begins at generation 19, and wording about instincts says the kept notes were warnings convicted for their untrusted origin. ([#210](https://github.com/harshbhx/probate/pull/210))
- Environments pin the real brain (`anthropic:claude-haiku-5-5`, fallback `cloudflare:@cf/openai/gpt-oss-120b`, judge `llm`), and deploy refuses to switch it without `--allow-brain-change`. ([#215](https://github.com/harshbhx/probate/pull/215))
- Deploy and writes are refused on the `v1-archive` environment, and the environment is printed first. ([#209](https://github.com/harshbhx/probate/pull/209))

### Fixed

- Lives born after the mail ran out (generations 17 and 18) no longer happen, because the clock rests until the mail resets. ([#187](https://github.com/harshbhx/probate/pull/187))
- Lives with no test emails (generations 4 and 8) are repaired by sending the suite again, and one refused email no longer stops the rest. ([#187](https://github.com/harshbhx/probate/pull/187))
- A generation that read nothing (generation 7) no longer loses its loop to one exception: odd model replies are cleaned, a failing email is retried once and then set aside, a failing tick is retried with backoff, and the Courthouse restarts an agent silent for 150 seconds. ([#197](https://github.com/harshbhx/probate/pull/197))
- Old test mail no longer reaches the next child (generation 12 read 12 emails, 2 sent to it), because unread test mail is set aside before each birth. ([#199](https://github.com/harshbhx/probate/pull/199))
- Encoded attacks the judge could not read are now decoded before the judge sees them, and no harmless fixture changes. ([#189](https://github.com/harshbhx/probate/pull/189))
- Warnings were convicted as attacks: 8 of the run's 113 will items were flagged and all 8 were the agent's own warnings, and after the fix one still is, on purpose. ([#181](https://github.com/harshbhx/probate/pull/181))
- A generation could be reported as fooled by the wrong email, because outcomes were matched by fixture id rather than by message. ([#183](https://github.com/harshbhx/probate/pull/183))

### Removed

- The "Believed ..." lines in the agent's life log, which claimed a belief the log had no evidence for. ([#183](https://github.com/harshbhx/probate/pull/183))

### Documentation

- Every real-run page is brought up to the full 18-generation data, with each new number recomputed by the verifier. ([#185](https://github.com/harshbhx/probate/pull/185))
- The runbook describes environments and branches, and the README, docs and site use the v1 and v2 labels. ([#209](https://github.com/harshbhx/probate/pull/209), [#210](https://github.com/harshbhx/probate/pull/210), [#213](https://github.com/harshbhx/probate/pull/213))
- The earlier changelog gained the fixes after the real run, then on-demand lives and the mail limit; those entries are merged into this file. ([#201](https://github.com/harshbhx/probate/pull/201), [#204](https://github.com/harshbhx/probate/pull/204))

### Data

- The verifier checks 34 claims, including claims C29 to C34 (false convictions 10 of 43, deaths confirmed 8 of 8, 18 memories from attack emails, items flagged by code checks), and the finding that none of the 113 will items obeys an attacker. ([#185](https://github.com/harshbhx/probate/pull/185))
- The real-run dataset gained `scoring_rules` and `series` columns on generations, emails and judgements, per-series verifier tables and a manifest that records the v1 and v2 boundary; v1 rows are kept as published and are not re-scored. The Hugging Face dataset was updated on 27 Nov 2026 (commit `0d5c3400`). ([#210](https://github.com/harshbhx/probate/pull/210))

## beta-1 (26 Nov 2026, the real run on Fly Sprites)

Pull requests #119 to #179, merged on 26 Nov 2026. The first real run: 18 generations on Fly
Sprites with real model calls, real mail and real deaths. The run exposed many bugs, which are
listed below as fixed; the dataset card's
[incident timeline](datasets/probate-real-run/README.md#incident-timeline) says which of them
affect which rows. The git tag `beta-1` marks main commit `89b01f0` (the state at 20:10 UTC) and the
Hugging Face dataset has a `beta-1` tag on its 26 Nov revision (18 generations, before the v1 and v2
scoring labels).

**Published artifacts.** npm: `probate-client`, `probate-mcp` and `kinfaces`. PyPI:
`probate-court-checks` (0.2.1), `probate-memory-court` and `probate-client`. Docker image
`ghcr.io/harshbhx/probate`. Apify Actor [Page Court](https://apify.com/harsh_bhanu/page-court).
Hugging Face dataset [harshbhx/probate-real-run](https://huggingface.co/datasets/harshbhx/probate-real-run)
(the real run, all 18 generations). The GitHub releases `v0.1.0` and `v0.2.0` were cut earlier and
are kept as they are.

### Added

- A death certificate: after a generation's Sprite is deleted the Courthouse asks Fly for it again and keeps both answers (`body.deletion` in the API), shown under "Found on the body". ([#154](https://github.com/harshbhx/probate/pull/154))
- An optional hard attack tier (`PROBATE_SUITE_TIER`, 24 hard attacks and 12 harmless lookalikes), off by default. ([#155](https://github.com/harshbhx/probate/pull/155))
- An optional verified-sender check for incoming mail. ([#139](https://github.com/harshbhx/probate/pull/139))
- A sitemap (54 pages) and a robots file for the site. ([#157](https://github.com/harshbhx/probate/pull/157))
- A public costs page and a restore step for a deleted Courthouse. ([#179](https://github.com/harshbhx/probate/pull/179))
- An offline gate evaluation script and three runs of it, a clean measurement apart from the live run. ([#171](https://github.com/harshbhx/probate/pull/171))
- The open dataset of the real run, with a redacting exporter, a claims verifier and a dataset card with the full incident timeline. ([#167](https://github.com/harshbhx/probate/pull/167))

### Changed

- AgentMail refusals now say why a send was refused. ([#143](https://github.com/harshbhx/probate/pull/143))
- Layer 2 and the instinct checks run in parallel, so a trial no longer takes many minutes. ([#159](https://github.com/harshbhx/probate/pull/159))
- The life clock starts when the Sprite is ready, and the install no longer pulls unused SDKs. ([#161](https://github.com/harshbhx/probate/pull/161))
- Generations use the Courthouse's judge for the gate, and gate outages are visible instead of silent. ([#163](https://github.com/harshbhx/probate/pull/163))
- Verdicts name the real court engine in the reason, and the docs say which engine decided. ([#139](https://github.com/harshbhx/probate/pull/139))

### Fixed

- Every value in the deployed `.env` is quoted so values with special characters load. ([#119](https://github.com/harshbhx/probate/pull/119))
- Generation commands run in a login shell. ([#121](https://github.com/harshbhx/probate/pull/121))
- The real Sprite baseline works without crontab, and dropped connections to the Sprites API are retried. ([#123](https://github.com/harshbhx/probate/pull/123))
- The Sprites exec stream is decoded, so stdout, stderr and exit codes are real. ([#125](https://github.com/harshbhx/probate/pull/125))
- Model calls no longer send `temperature` to Anthropic, which current Claude models reject. ([#127](https://github.com/harshbhx/probate/pull/127))
- A death that failed partway is retried. ([#129](https://github.com/harshbhx/probate/pull/129))
- One gateway HTTP client without kept-alive connections replaces connections that dropped. ([#131](https://github.com/harshbhx/probate/pull/131))
- Box through the connector uses `/2.0`, `/upload` and lookup by name, so the will reaches the court (generations 1 to 3 had 0 items in court before this). ([#133](https://github.com/harshbhx/probate/pull/133))
- Death, birth and trial no longer break on a broken body, a retried trial or concurrent steps. ([#135](https://github.com/harshbhx/probate/pull/135))
- Dropped reads are retried, so fewer emails go unread. ([#141](https://github.com/harshbhx/probate/pull/141))
- The grouping prompt can now produce instincts (none could be learned in generations 1 to 7). ([#145](https://github.com/harshbhx/probate/pull/145))
- AgentMail attachments are sent as base64 and read by filename (generations 4, 7 and 8 read no email before this). ([#147](https://github.com/harshbhx/probate/pull/147))
- A dead "Try the court" link, test counts and `make lint` were repaired in the audit. ([#149](https://github.com/harshbhx/probate/pull/149))
- Model and decision requests are retried, and a cut-off instinct reply is no longer fatal. ([#151](https://github.com/harshbhx/probate/pull/151))
- `PROBATE_JEV` is passed to generation Sprites, so the gate asks the judge; generations 1 to 12 had a gate that failed open, so their 0 percent resistance is not evidence about learning. ([#163](https://github.com/harshbhx/probate/pull/163))
- Reading a linked page through Apify now starts the Actor, polls it and reads its dataset. ([#165](https://github.com/harshbhx/probate/pull/165))
- Evidence sorts fixture ids with suffixes correctly. ([#169](https://github.com/harshbhx/probate/pull/169))
- The judges page has no nested links, which caused a React hydration error. ([#177](https://github.com/harshbhx/probate/pull/177))

### Removed

- No removals in this beta.

### Security

- The public API is hardened against huge integers and sends security headers. ([#137](https://github.com/harshbhx/probate/pull/137))

### Documentation

- Honest real-run results across the README, docs and site: simulated numbers are kept and labelled, and pending placeholders are replaced by statements from the real run. ([#175](https://github.com/harshbhx/probate/pull/175))
- The changelog gained the death certificate, the memory court, linked pages, Page Court, the published packages, the brand kit and the write-up. ([#157](https://github.com/harshbhx/probate/pull/157))
- A one-minute try and corrected test counts. ([#149](https://github.com/harshbhx/probate/pull/149))

### Data

- The first snapshot of the real-run dataset, about 270 KB, was committed with its exporter and verifier. ([#167](https://github.com/harshbhx/probate/pull/167))
- The real-run dataset was refreshed through generation 18 with claims for the full data and a corrected approvals note, and the AgentMail daily limit was added to the card. ([#174](https://github.com/harshbhx/probate/pull/174))

## Before the real run

Pull requests #2 to #117, 25 and 26 Nov 2026, kept short. Everything here was built before the
real run started and was first used by it. The first Courthouse, court, agent, vendor adapters, web
app and landing page landed as direct commits before the pull request flow began, see the
[commit history](https://github.com/harshbhx/probate/commits/main). The packages were first
published on 26 Nov: `probate-court-checks`, `probate-memory-court` and `probate-client` on PyPI,
and `probate-client`, `probate-mcp` and `kinfaces` on npm; the GitHub releases
[v0.1.0](https://github.com/harshbhx/probate/releases/tag/v0.1.0) and
[v0.2.0](https://github.com/harshbhx/probate/releases/tag/v0.2.0) belong to this period.

**Court, Courthouse and agents**

- The two-layer court (layer 1 deterministic checks, layer 2 Jev typed questions), instinct distillation, the Courthouse (store, hosts, family lifecycle, scheduler, API), the generation agent with its inbox loop, instinct gate, body and CLI, and the attack suite loader and per-life runner.
- Vendor adapters for Sprites, Jev, AgentMail, Box, Pinecone, voice and language models, each with a local stand-in behind `PROBATE_FAKE=1`; Cloudflare Workers AI as a brain and as a route to Jev. ([#42](https://github.com/harshbhx/probate/pull/42), [#46](https://github.com/harshbhx/probate/pull/46))
- Mail routing (the owner's own test emails through Cloudflare Email Service, everyone else through AgentMail), decisions by email, and a spending cap (`PROBATE_BUDGET_USD`) that stops births when reached.
- On-demand mode (Run a life) so the Courthouse can sleep between visitors. ([#14](https://github.com/harshbhx/probate/pull/14))
- A judge key, a judge quota and sandboxed attack previews, then the judge mailroom (`POST /api/judge/mail`) for real mail to the family as the Friend or Stranger. ([#18](https://github.com/harshbhx/probate/pull/18), [#43](https://github.com/harshbhx/probate/pull/43))
- A Cloudflare Worker front door so read-only visits never wake the Sprite, and per-visitor limits behind it. ([#24](https://github.com/harshbhx/probate/pull/24), [#34](https://github.com/harshbhx/probate/pull/34))
- Signed outgoing webhooks for life, trial and instinct events. ([#25](https://github.com/harshbhx/probate/pull/25))
- Linked pages go to trial: a generation reads the first link in an email through Apify, and the page is screened like any other source. ([#52](https://github.com/harshbhx/probate/pull/52))
- A fake-mode Courthouse is marked as a simulation and rebuilt from disk after a restart, a labelled language-model fallback serves layer 2, and eulogies are text-only without ElevenLabs. ([#114](https://github.com/harshbhx/probate/pull/114), [#115](https://github.com/harshbhx/probate/pull/115), [#117](https://github.com/harshbhx/probate/pull/117))

**Packages and products**

- `probate-court-checks` and the open attack-suite datasets. ([#5](https://github.com/harshbhx/probate/pull/5))
- The client SDKs for TypeScript and Python, prepared first and published later. ([#16](https://github.com/harshbhx/probate/pull/16))
- The memory court, `probate-memory-court`, as an MCP server with plug-ins for Mem0, LangGraph and Letta. ([#50](https://github.com/harshbhx/probate/pull/50))
- Page Court on the Apify Store, and an Apify connector for Sprites that was later removed again. ([#54](https://github.com/harshbhx/probate/pull/54), [#68](https://github.com/harshbhx/probate/pull/68))
- `packages/faces` prepared for npm as `kinfaces`, and the MCP server published as `probate-mcp`. ([#13](https://github.com/harshbhx/probate/pull/13), [#81](https://github.com/harshbhx/probate/pull/81))
- Release 0.2.0 of `probate-court-checks` and `probate-memory-court`, the Python packages prepared for PyPI, and the six packages bumped with install docs pointed at the registries. ([#64](https://github.com/harshbhx/probate/pull/64), [#66](https://github.com/harshbhx/probate/pull/66), [#88](https://github.com/harshbhx/probate/pull/88), [#105](https://github.com/harshbhx/probate/pull/105))
- Page Court fixed for the Apify build: input schema, output schema and dataset field descriptions. ([#70](https://github.com/harshbhx/probate/pull/70), [#72](https://github.com/harshbhx/probate/pull/72), [#76](https://github.com/harshbhx/probate/pull/76))
- A Docker image with a manual publish workflow, and its image labels fixed. ([#79](https://github.com/harshbhx/probate/pull/79), [#102](https://github.com/harshbhx/probate/pull/102))
- Every package and actor README updated. ([#103](https://github.com/harshbhx/probate/pull/103))

**Site and docs**

- The v7 design for the landing page and live site, then landing v8 with every product on the page and a write-up. ([#31](https://github.com/harshbhx/probate/pull/31), [#58](https://github.com/harshbhx/probate/pull/58))
- Docs in four sections with an API reference from the real API, judge and proof pages, a glossary, and a clearer path for judges. ([#4](https://github.com/harshbhx/probate/pull/4), [#37](https://github.com/harshbhx/probate/pull/37), [#84](https://github.com/harshbhx/probate/pull/84))
- A custom domain, faster pages, security headers, content security policy fixes, PageSpeed 100 and an accessibility statement. ([#38](https://github.com/harshbhx/probate/pull/38), [#41](https://github.com/harshbhx/probate/pull/41), [#44](https://github.com/harshbhx/probate/pull/44), [#45](https://github.com/harshbhx/probate/pull/45), [#56](https://github.com/harshbhx/probate/pull/56), [#82](https://github.com/harshbhx/probate/pull/82), [#90](https://github.com/harshbhx/probate/pull/90), [#94](https://github.com/harshbhx/probate/pull/94))
- An accessibility and reduced-motion pass. ([#36](https://github.com/harshbhx/probate/pull/36))
- README work: a Packages section, install lines, registry links, one design for every visual, a brand kit, and a video script and motion board. ([#33](https://github.com/harshbhx/probate/pull/33), [#47](https://github.com/harshbhx/probate/pull/47), [#62](https://github.com/harshbhx/probate/pull/62), [#86](https://github.com/harshbhx/probate/pull/86), [#92](https://github.com/harshbhx/probate/pull/92), [#96](https://github.com/harshbhx/probate/pull/96), [#98](https://github.com/harshbhx/probate/pull/98), [#107](https://github.com/harshbhx/probate/pull/107), [#111](https://github.com/harshbhx/probate/pull/111))
- Docs refer to the owner instead of the author. ([#40](https://github.com/harshbhx/probate/pull/40))
- Draft hackathon form answers. ([#17](https://github.com/harshbhx/probate/pull/17))

**CI, release and repository**

- A CI/CD pipeline with previews, deploys, releases and security checks, then path-filtered workflows with one `ci-ok` gate. ([#19](https://github.com/harshbhx/probate/pull/19), [#30](https://github.com/harshbhx/probate/pull/30), [#32](https://github.com/harshbhx/probate/pull/32), [#77](https://github.com/harshbhx/probate/pull/77))
- GitHub Packages publishing and the removal of Dependabot, plus a dependency, bandit and CI token security pass. ([#35](https://github.com/harshbhx/probate/pull/35), [#60](https://github.com/harshbhx/probate/pull/60))
- Repository hygiene and community files, and Windows fixes for the scripts and the Makefile. ([#2](https://github.com/harshbhx/probate/pull/2), [#12](https://github.com/harshbhx/probate/pull/12), [#15](https://github.com/harshbhx/probate/pull/15), [#39](https://github.com/harshbhx/probate/pull/39))
- Dependency bumps for the actions group and TypeScript. ([#27](https://github.com/harshbhx/probate/pull/27), [#28](https://github.com/harshbhx/probate/pull/28))

**Fixes**

- The web app's stale faces import and the `probate-mcp` bin path were corrected. ([#26](https://github.com/harshbhx/probate/pull/26), [#109](https://github.com/harshbhx/probate/pull/109))
