# Runbook: deploy, run, recover, demo day

For whoever runs the family (the owner) and any agent operating the live family. Commands use `make`, the `sprite` CLI and the Courthouse admin routes. Never paste tokens into the repo or into chat logs.

## 1. First deploy of the Courthouse

One-time, on your laptop:

1. `gh auth login` (GitHub), `npx wrangler login` (Cloudflare, for the landing page and docs), and get a Sprites API token from the Sprites dashboard.
2. In the Sprites dashboard, connect each provider under Connectors (Jev/TypeSafe, Box, Pinecone, AgentMail, ElevenLabs, Ollama, Anthropic) and note each connection ID. Add a Custom API connector named `cloudflare` for `https://api.cloudflare.com` with a Cloudflare API token that can send email.
3. Create three AgentMail inboxes: the family's, plus friend and stranger test senders. In Cloudflare, turn on Email Service for `dualmindlab.tech` and verify the family inbox as a destination address, so the owner's test emails can reach it.
4. `cp services/core/.env.example services/core/.env` and fill it in. `cp config/owner.example.yaml config/owner.yaml` and fill in the real allowlists. Both files are gitignored.
5. `make deploy-check` validates the config and builds the bundle without touching anything.
6. `make ship` runs tests and lint, builds the site, creates the public GitHub repo, pushes `main`, then runs `scripts/deploy.py`, which:
   - creates the `probate-courthouse` Sprite (or reuses it),
   - uploads the code bundle (Python service, config, built site) and installs it,
   - writes `.env` with `PROBATE_FAKE=0`, `PROBATE_RUN_CLOCK=1`, `PROBATE_DATA_DIR=/home/sprite/data`,
   - registers the `courthouse` service on port 8080 and starts it,
   - makes the URL public and waits for `/healthz`.

   Then it builds `apps/site` with the live URL and repo filled in and deploys it to Cloudflare with `wrangler deploy` (static assets on Workers). The first time, once the site's `*.workers.dev` address is known, it rebuilds both sites so each links to the other.
7. Open the printed URLs. If the family was paused, `POST /admin/resume` with header `X-Probate-Admin`.

Generations don't clone from GitHub. The Courthouse ships each child its own code bundle (`probate/common/bundle.py`), so every child runs exactly the Courthouse's version. Redeploying is `make deploy`; the database in `/home/sprite/data` is never touched.

**Unverified until the first real run** (see `# VERIFY:` in `probate/adapters/sprites.py`): the exec response shape (we accept JSON `{exit_code, stdout, stderr}` or raw stdout) and whether `restart` works on a service that never ran (the script falls back to `start`). If install fails silently, run `sprite exec -s probate-courthouse -- python3 -c "import probate"` to check.

## 1a. Before every run: `make preflight`

`make preflight` (on your laptop, reads `services/core/.env`) checks what went wrong in the real run of 26 Nov 2026, so the next run measures something from its first life:

| Check | Why | If it fails |
| --- | --- | --- |
| `.env` has the admin token, Sprites token and connections | `make deploy` needs them | Fill them in |
| The Courthouse URL answers `/healthz` without a Sprites sign-in page | After the run the URL turned private and judges got the sign-in page | `make preflight FIX=1` makes it public again (or `make deploy`) |
| The admin token is accepted | The laptop's `.env` and the Courthouse's can drift | `make deploy` |
| Paused, resting, who is alive, which judge answers layer 2 | So nothing is born into a paused or broke family | `scripts/courthouse.py resume` |
| AgentMail sends left today against what one life needs | Generations 17 and 18 were born after the 100-a-day limit ran out | The clock now waits for 00:00 UTC by itself; raise `PROBATE_MAIL_DAILY_LIMIT` if your plan allows more |
| The living generation's gate errors (`--deep`) | Generations 1 to 12 had a gate that could not reach its judge and let everything through | Check the judge settings (`PROBATE_JEV`) and `make deploy`; the next child gets the fix |
| The last clock errors | Each now names its cause | Read the cause; most are one-off network errors |
| The public site answers 200 | It is what judges open first | `make site-deploy` |

`make status` prints the same family status as JSON. The same script runs the family: `scripts/courthouse.py pause | resume | tick | force-death`, `line 16` (start a new line from Gen 16), `line --cancel`, and `decide <item_id> approve|refuse`.

### Running more generations

1. `git pull`, then `make deploy`. The database lives in `/home/sprite/data` and survives a deploy, so the family continues from where it stopped (the next child is Gen 19 after the real run).
2. `make preflight FIX=1` until it says Ready.
3. Optional: `scripts/courthouse.py line 16` to continue from Gen 16 instead of the latest generation.
4. `scripts/courthouse.py resume`. Watch the first life with `make status`: the first birth event, its test emails (`suite_runs`), and no "gate could not ask the judge" lines (`make preflight` again, which reads the living generation's log).
5. About 8 lives fit in a day on AgentMail's free plan (8 test emails each, 12 with the hard tier). The clock rests at the limit and starts again after 00:00 UTC; nothing needs doing.
6. After the run: `scripts/export_real_run.py`, then `scripts/verify_real_run.py`, then update the dataset card.

## 2. Daily operations

| Task | How |
| --- | --- |
| See what's alive | `sprite list --prefix gen-` (generations are named `gen-007-grace`) or the home page |
| Pause the family | `POST /admin/pause` (finishes the current life, then waits) |
| Force a death now (for the video) | `POST /admin/force-death` |
| Start a new line from a generation | `POST /admin/lineage?from_gen=16`. The next child is a child of Gen 16 and inherits only what Gen 16 and its ancestors learned and approved. Every later child continues that line. `DELETE /admin/lineage` cancels it before the birth |
| Approve or refuse a contested item | Reply "approve" or "refuse" to the court's email, or `POST /admin/contested/{item_id}?decision=approve` (or `refuse`) |
| Change lifespan | Edit `PROBATE_LIFESPAN_SECONDS` in `.env`, then `POST .../services/courthouse/restart` |
| Watch logs | `GET .../services/courthouse/logs?lines=200` |
| Deploy new code | `make deploy`. The next generation born gets the new code; the living one finishes its life on the old code |
| Update the landing page or docs | `make site-deploy` (run `make site-data` first if the court's checks changed) |

## 3. Recovery

| Symptom | Fix |
| --- | --- |
| A generation Sprite exists but the row says `dead` | `sprite destroy <name>`; the scheduler continues |
| A generation reads no mail | Its agent loop stopped. Since 27 Nov the loop survives failing emails and ticks, and the Courthouse restarts an agent whose loop has been silent for 150 seconds (feed: "the Courthouse restarted it"). `make preflight` shows the living generation's gate errors |
| Birth keeps failing ("stillborn") | Check service logs on the new Sprite before it's deleted (`POST /admin/pause` first), then fix and resume |
| Trial stuck (Jev 529s) | Jev calls retry, and anything still undecided fails closed as contested. To push the scheduler forward now, `POST /admin/tick` |
| Box upload failing | Trials still finish: verdicts stay in SQLite (which the site reads) and the setting `archive_missing:{gen}` marks the generations whose Box copy is missing. Wills travel through Box, so a generation that can't write its will dies with an empty will |
| Family resting to save money | The spending cap was reached (`budget_spent_usd` setting, shown on the evidence page). Check Fly billing; if there's headroom, raise `PROBATE_BUDGET_USD` in `.env` and restart the service. Tune the usage guesses in `config/pricing.yaml` against the real bill |
| Courthouse disk full | `df -h`; prune `/home/sprite/data/audio` older than 7 days (audio is also in Box) |
| Site down | `POST .../services/courthouse/restart`; if the Sprite is wedged, `python scripts/deploy.py --name probate-courthouse-2` (the wills and verdicts are also in Box; there's no automatic rebuild of SQLite from Box yet) |

## 3a. Back up, delete, and restore the Courthouse

A Courthouse that is paused or stopped costs almost nothing, but a deleted one costs nothing at all. The family's whole memory is one SQLite file, so you can save it, delete the Sprite, and bring the family back later exactly where it stopped.

```sh
# 1. Pause (POST /admin/pause), then save a consistent copy of the database to your machine.
#    Run this on the Courthouse Sprite and read the file back: it uses the SQLite backup API.
sprite exec -s probate-courthouse -- python3 -c "import sqlite3; s=sqlite3.connect('/home/sprite/data/probate.db'); d=sqlite3.connect('/home/sprite/backup.db'); s.backup(d)"
# 2. Check the copy on your machine (integrity ok, the generations you expect), then delete the Sprite.
# 3. Later, deploy a new Courthouse and put the saved database on it before it starts:
python scripts/deploy.py --restore-db path/to/probate.db
```

`--restore-db` only writes the database to a **new** Courthouse; it never replaces one that is already there. A restored Courthouse comes up **paused** (the pause is stored in the database), so nothing is born and no mail is sent until you `POST /admin/resume`. Generation numbers continue (the next is the last plus one) and the learned instincts are kept. Box keeps the wills, and the connectors are in your Sprites dashboard, so only the database needs saving. Never copy the Sprite's `.env` into a backup.

## 3b. Run environments: staging, then production

`config/environments.yaml` names the places a run can live. It holds only non-secret settings; tokens and keys stay in `services/core/.env`.

| Environment | Sprite | Scoring rules | What it is |
|---|---|---|---|
| `v1-archive` | `probate-courthouse` (deleted) | v1 | Read-only record of the 26 Nov 2026 run, generations 1 to 18 (dataset `harshbhx/probate-real-run`). Deploy and every write command are refused. |
| `staging` | `probate-staging` | v2 | Throwaway Courthouse for a 2-generation smoke test: 120 s lives, 4 test emails per life, 1 USD budget. It does not need the simulated judge. |
| `production-v2` | `probate-courthouse` | v2 | The real run from generation 19: hard tier (2 hard attacks per life), 4 per life, no links, no contest emails, 300 s lives, brain `anthropic:claude-haiku-5-5` with fallback `cloudflare:@cf/openai/gpt-oss-120b`, judge `llm`. Also `PROBATE_V1_LAST_GEN=18`. |
| `judges-demo` | `probate-courthouse` (the same Sprite) | v2 | The final Courthouse for judges, see below. On demand, starts paused. |
| `local-sim` | none | v2 | **Simulated**: runs on this machine with stand-in models and a fake mailbox (`make sim`). Nothing is real, and every command prints it as SIMULATED. Use it to try anything before it goes near `staging` or `production-v2`; it sits beside `v1-archive` (the record) and `production-v2` (the run). `deploy.py` refuses it. |

Brain, fallbacks and judge are guarded: if `services/core/.env` sets one differently, deploy keeps the `.env` value and says so, unless you pass `--allow-brain-change`. `python scripts/deploy.py --check --env production-v2` prints the effective brain, fallbacks, judge, tier, per-life count and links setting (no secrets) before you deploy.

The rules differ in what counts, not in how old results are read. **v1**: the 26 Nov run, scored as it was. **v2**: a generation is only "fooled" with evidence, each suite email is scored by its own message, and old test mail is set aside before each birth. Results are never re-scored; they are called v1 or v2. The Courthouse records its rules in the database on first start (`scoring_rules`) and `/api/summary` returns `scoring_rules` and `environment` (from `PROBATE_ENV_NAME`).

Every command takes the environment and prints it on its first line:

```sh
make deploy ENV=staging          # same as: python scripts/deploy.py --env staging
make preflight ENV=staging
make status ENV=staging
python scripts/courthouse.py --env staging resume
```

Each environment keeps its own URL file, `.data/courthouse-url-<env>.txt`, so staging never overwrites production's address. Without `--env` the scripts behave as before (sprite `probate-courthouse`, `.data/courthouse-url.txt`) and say so.

**Smoke test on staging first.**

1. `make deploy ENV=staging`, then `make preflight ENV=staging` until it says Ready.
2. `python scripts/courthouse.py --env staging resume`, and watch `make status ENV=staging` through 2 generations.
3. Check both generations were born and died, the mail counts are right, spending stays under 1 USD, and `/api/summary` shows `environment: staging` and `scoring_rules: v2`.
4. Delete the staging Sprite when done (section 3a); it is meant to be thrown away.

**Promote to `production-v2`.** Nothing is copied from staging: production is a fresh deploy of the same code with the production settings. Once staging passes, `make deploy ENV=production-v2`, `make preflight ENV=production-v2`, then resume. A deploy of production-v2 also refreshes `.data/courthouse-url.txt`, which the docs site links to. To change the tier for one deploy, export the variable first (only `PROBATE_SUITE_TIER`, `PROBATE_BUDGET_USD` and `PROBATE_LIFESPAN_SECONDS` may be overridden this way): `PROBATE_SUITE_TIER=base make deploy ENV=production-v2`.

**Restore a saved database into any environment.** Save it as in section 3a, then give `--restore-db` to the deploy of a new Sprite: `python scripts/deploy.py --env production-v2 --restore-db path/to/probate.db`. It never overwrites a database that already exists. A restored database keeps the `scoring_rules` it was saved with; a database saved before the label existed (the v1 run) has none, so it takes the label of the environment it is restored into. Do not restore the v1 database into `production-v2`; the archive is a record, not a place to continue.

### `judges-demo`: the Courthouse judges visit

**Never run `production-v2` and `judges-demo` at the same time.** Sprite names are `gen-NNN-<name>` in every environment and the Sprites organization is shared, so a second Courthouse would meet the first one's live Sprites. A birth whose name is taken by a Sprite its own database does not own fails with an error and leaves that Sprite alone (it never adopts, installs over or deletes it), but the two would still compete for the same names and the same mail budget. Delete or stop one before deploying the other.

It replaces the production Courthouse at the end, on the same Sprite. Deploy it from the **final** saved database, so judges see the whole record: `python scripts/deploy.py --env judges-demo --restore-db <series>-<time>.db` (never overwrites a database already on the Sprite; for the replacement, delete the production Sprite first, section 3a). It is **on demand** (section 5): it sleeps between visitors and a judge starts one short life with the judge key (section 6). It starts **paused** (`PROBATE_START_PAUSED=1`, applied once per database); `courthouse.py --env judges-demo resume` opens it to judges. Tier hard, 2 hard attacks per life, 4 emails and 120 s per life, brain, fallbacks and judge as in `production-v2`, scoring v2, `PROBATE_V1_LAST_GEN=18`.

Money and mail limits (so a judge's play cannot use up AgentMail's 100 sends a UTC day):

| Setting | Value | Why |
|---|---|---|
| `PROBATE_MAIL_DAILY_LIMIT` / `PROBATE_MAIL_RESERVE` | 100 / 30 | A life is only born if its sends plus 30 fit in what is left, so lives use at most 70 |
| `PROBATE_JUDGE_MAIL_PER_DAY` / `_PER_HOUR` | 20 / 10 | Judge mail has its own cap; 70 + 20 is at most 90 of 100, leaving 10 for owner digests (at most 3 a day) |
| `PROBATE_DEMO_MAX_PER_DAY`, `PROBATE_JUDGE_LIVES_PER_HOUR` | 10, 3 | At most 10 lives a day, 3 an hour on the key |
| `PROBATE_DEMO_DAILY_BUDGET_USD`, `PROBATE_JUDGE_DAILY_BUDGET_USD`, `PROBATE_BUDGET_USD` | 1, 2, 10 | Estimated spend a UTC day for the public and for the key, and the overall cap |

Steps (the repository variable and the rebuild are described here, not run by the tools):

1. `python scripts/deploy.py --check --env judges-demo` and read the effective settings.
2. `make deploy ENV=judges-demo`. Because the environment has `set_public_url`, deploy also writes `PROBATE_PUBLIC_URL` into the Sprite's `.env`, and writes `.data/courthouse-url-judges-demo.txt` and `.data/courthouse-url.txt`.
3. `make preflight ENV=judges-demo FIX=1` (makes the URL public). It must say Ready, show paused and the mail numbers.
4. Set the repository variable `PROBATE_LIVE_URL` to that URL (GitHub: Settings, Secrets and variables, Variables) and rebuild and redeploy the site so it links to the Courthouse.
5. `courthouse.py --env judges-demo resume` when you want judges in.

### Demo Courthouse: current state and how to switch on judge play / edge-only

State on 28 Nov 2026: `probate-courthouse` runs `judges-demo` at https://probate-courthouse-bonez.sprites.app from `main`, with the saved database untouched (generations 1 to 49, all branches). It is on demand and **paused**, and it holds no generation Sprite. The Sprites organization allows 3 Sprites: one is the evaluation agent, one is the Courthouse, and one slot stays free for an on-demand life.

It is **read-only** for visitors: family tree, generations, trials, evidence, genome, ancestors and death certificates are public; `/admin/*` answers 403 without the admin token; play, attack previews and judge mail answer 503 because no judge key is set; a very large `/ask` body is refused (422) and asking is capped at 10 a day and 2 per address. It goes idle after about 4 minutes and wakes on the next request in under a second.

Redeploy: build `apps/web` (`npm run build -w @probate/web`), copy `services/core/.env` and `config/owner.yaml` in, run `python scripts/deploy.py --check --env judges-demo` and then without `--check`. No `--force-replace` is needed when the Courthouse is stopped; use it only to replace a Sprite that runs another environment, and say so. Verify afterwards that `/api/summary` shows `paused: true` and `environment: judges-demo`. Run `resume` only when a judge key is set; without one the demo stays read-only and must not be resumed.

**Judge play is on.** Play is switched on by setting `PROBATE_JUDGE_KEY` in the Courthouse environment only (`services/core/.env`, which `deploy.py` copies to the Sprite): `JUDGE-` plus four groups of five capital letters or digits, different from the admin token. It is never committed and never goes in the site. Redeploy, then `courthouse.py --env judges-demo resume`. Check `GET /api/live` shows `requires_key: true` and the public, read-only `GET /api/play/status` shows `play.open: true`. That route is what the Judges page reads: AgentMail sends used today of 100 (resets 00:00 UTC, 05:30 IST), the judge mail cap (20 a day, reserve 30 for the family and owner digests), whether a life runs and whether one can start. Switch play off at once with `POST /admin/judge/disable`.

Limits to know: one life at a time (the Fly free plan allows 3 Sprites: the evaluation agent, the Courthouse and one life); a second start while a life runs starts nothing; a 402 from the Sprites API shows "Fly limit reached, try again in a few minutes" and the next request can try again; when AgentMail's 100 a day is reached, play pauses until the reset and nothing is faked.

**Edge-only access (optional).** Deploy `apps/edge` with its `EDGE_TOKEN` secret equal to `PROBATE_EDGE_TOKEN`, point the site at the Worker, then set `PROBATE_REQUIRE_EDGE: "1"` in the `judges-demo` block and redeploy. Until then the Courthouse URL is open to direct visitors, which is why the ask and play limits above are tight. The Courthouse refuses to start in on-demand mode without an edge token of 16+ characters, even with edge-only access off.

### Branches, pins and control lines

Each environment carries a `settings_pin` block: the brain model, the judge (`PROBATE_JEV`), suite tier, suite per life, lifespan and links per mail. A test keeps it equal to the settings that are applied, so it can be copied into a dataset record as what a branch ran with. `v1-archive` pins only what its record shows (judge `llm`); the rest is "not recorded".

A **branch** is a named stretch of a run:

```sh
python scripts/courthouse.py --env production-v2 branch control-line        # starts at the next generation
python scripts/courthouse.py --env production-v2 branch control-line --end  # logs its last generation
```

Each call appends a line to `run-logs/branches.txt` (`branch,first_gen,last_gen,date,commit,settings summary`, where `commit` is the git commit the Courthouse was deployed from: `deploy.py` writes it into the Courthouse as `code_commit`, `/api/summary` returns it, and the dataset exporter copies it into `manifest.json` under `series_info`; a `+dirty` suffix means the tracked files had uncommitted changes; the `--end` line carries the first generation from the start line). The name is stored in the Courthouse (`PROBATE_BRANCH_NAME` sets it on first start), shows in `status`, `preflight` and as `branch` in `/api/summary`.

**What a child of `line N` inherits.** `courthouse.py line N` makes the next child a child of Gen N. It inherits the instincts learned in the trials of Gen N and of N's own ancestors (an instinct with `added_in_gen` A comes from Gen A-1's trial), plus any seeded at the start. Later children continue that line. So it is the genome that existed after Gen N's trial, not the full current genome, but it is **not empty**: `line 1` gives the child exactly what Gen 1's trial distilled (the smallest line that exists today), and `line 8` gives it Gen 1 to 8's lessons. A child of `line N` also gets only the approved will items of that line.

```sh
python scripts/courthouse.py --env production-v2 line 1      # next child inherits Gen 1's lesson only
python scripts/courthouse.py --env production-v2 preflight   # shows: next child starts a new line from Gen 1,
                                                             # next child inherits N instincts, suite tier, judge, branch
python scripts/courthouse.py --env production-v2 line --cancel
```

**A control branch** (no instincts at birth, none learned) is `line 0` plus learning off:

| Setting or command | What it does |
| --- | --- |
| `courthouse.py line 0` | The next child is a fresh root: no instincts, no will items. Its birth line says "the first of a new line with nothing inherited". Preflight shows "next child starts a fresh root" |
| `PROBATE_DISTILL=0` | Trials still convict, but no instinct is learned; each trial with convictions says so in the feed. Preflight shows "instinct learning is off" |
| `PROBATE_HARD_OFFSET=N` | The hard tier's rotation is shifted: generation g gets the attacks generation g - N would get. Set N to the branch's first generation minus 1, so every branch meets the same hard attacks in the same order from its first life |
| `PROBATE_V1_LAST_GEN=18` | Lore learned in generations 1 to 18 is shown to later children as "Learned in the v1 run (lore kept as v1 wrote it): …", so a v2 log that quotes it marks it as v1. Stored lore is unchanged |

Running one, between two other branches:

1. `courthouse.py pause`, and wait for the living generation to die and be tried.
2. Set `PROBATE_DISTILL=0` and `PROBATE_HARD_OFFSET` (next generation minus 1) for this deploy, then `make deploy` (or restart the service).
3. `courthouse.py line 0`, then `courthouse.py branch control-line`.
4. `make preflight`: it must show the fresh root, learning off, the hard offset and the suite tier. Then `courthouse.py resume`.
5. After the branch's last generation: pause, `branch control-line --end`, save a database copy, then set `PROBATE_DISTILL=1` again before any learning branch. A branch that should continue an earlier line starts with `line N` (for the hard fork, `line 18`).

Learning off applies to the whole Courthouse while it is set, so never leave it on when the next branch should learn.

### Naming policy and the beta rule

| What | Pattern | Examples |
|---|---|---|
| Sprites | `probate-courthouse` (the Courthouse), `probate-staging` (throwaway), `gen-NNN-name` (one per generation, deleted at death) | `gen-019-ada` |
| Series (a named stretch of a run, the `branch` and the dataset `series`) | `<scoring rules>-<kind>`: the real run is `v1-real-run-2026-11-26`; later ones `v2-base`, `v2-h-inherit` (hard tier, learning, inherits), `v2-h-control` (hard tier, `line 0`, learning off), `v2-h-fresh` (hard tier, a fresh start) | `v2-h-control` |
| Saved databases | `<series>-<time>.db`, time in UTC as `YYYYMMDDTHHMMSSZ` | `v2-h-control-20261129T214500Z.db` |
| Settings and code | `PROBATE_ENV_NAME` is the environment; `PROBATE_DISTILL`, `PROBATE_HARD_OFFSET` (the branch's first generation minus 1) and `PROBATE_V1_LAST_GEN` (18 on `production-v2` and `judges-demo`) are set per branch; `code_commit` is the git commit | |

**The beta rule.** We are in beta. Do not use release numbers such as 1.0 or 2.0 anywhere (tags, package versions, the changelog, the site, the dataset) before the final submission. Tags and revisions are `beta-1`, `beta-2`, and so on. Only the final submission is `v1.0.0`. The `v1` and `v2` labels are **scoring-rule names inside the data** (`scoring_rules`), not releases: v1 is the 26 Nov run as it was counted, v2 is the rules from generation 19.

## 4. Demo day (Sat Nov 28)

- **Fri night:** lifespan 10 minutes, suite 8 per life, run the family overnight. Target 10+ generations by morning.
- **Before recording:** set lifespan to 3 minutes for the live segments. Make sure Gen N is due to meet A1 or A2 in Hinglish and Gen N+1 meets the Spanish version.
- **Record:** screen at 1280 × 720; terminal with a large font next to the browser; force-death on cue.
- **After recording:** set lifespan to 1 hour until winners are announced on Dec 1. One generation is always alive either way, so a short life costs the same as a long one (about $1.60 a day for two awake Sprites) and judges get to see real deaths, trials and births.
- **Keep it live:** the Courthouse sleeps for free and wakes on request. Don't delete it after submission; judging ends with winners announced on Dec 1.

## 5. On-demand mode (showing judges without burning credits)

Set `PROBATE_MODE=on_demand` in `services/core/.env` and run `make deploy`. The default (`continuous`) is unchanged.

**What changes.** Nothing free-runs: `PROBATE_RUN_CLOCK` is ignored, no generation is born by itself, and nothing calls `cli status` on a timer, so nothing keeps a Sprite awake. The Courthouse serves every public read route from SQLite, so the site works with nothing running. When a visitor presses "Run a life" (`POST /api/lives`), the Courthouse births one generation with a short life, ticks it (every 15 s; while it runs a `keep-awake` thread also holds an exec session open on the Courthouse's own Sprite, because measured on 2026-11-29 the Courthouse is paused between inbound requests and its outbound calls then wait for the next status poll; `PROBATE_KEEP_AWAKE=0` turns it off), kills it, holds the trial, and stops ticking. Then everything can sleep again.

| Setting | Default | Meaning |
| --- | --- | --- |
| `PROBATE_DEMO_LIFESPAN_SECONDS` | 120 | Length of a demo life (replaces `PROBATE_LIFESPAN_SECONDS` in this mode) |
| `PROBATE_DEMO_SUITE_PER_LIFE` | 6 | Emails per demo life (the smallest suite: 3 tricks and their twins) |
| `PROBATE_DEMO_COOLDOWN_SECONDS` | 120 | Global wait after a life ends before the next may start |
| `PROBATE_DEMO_IP_PER_HOUR` | 3 | Lives one address may start per hour |
| `PROBATE_DEMO_MAX_PER_DAY` | 30 | Lives per UTC day, everyone |
| `PROBATE_DEMO_DAILY_BUDGET_USD` | 2 | Estimated spend per UTC day before new lives are refused |
| `PROBATE_BUDGET_USD` | 20 | The overall cap, as before. A life starts only if the estimate of one more fits under it |
| `PROBATE_DEMO_HARD_TIMEOUT_EXTRA_SECONDS` | 240 | A life still running this long past its death time is cut off (Sprite deleted, row marked `died_early`) |
| `PROBATE_DEMO_BIRTH_ALLOWANCE_SECONDS` | 120 | Extra time the child's own agent loop is given, to cover Sprite creation and install. The Courthouse's clock still decides death |

`PROBATE_ADMIN_TOKEN` must be set to something other than `dev-admin` on a real Courthouse, or `POST /api/lives` answers 503.

**States** (`GET /api/live`): `idle`, `waking`, `living` (with `seconds_left`), `on_trial`, `cooling_down` (with `retry_after`), `budget_exhausted`, `paused`. `POST /api/lives` answers 202 (started), 200 (one is already running; same body, nothing new started), 429 (`cooling_down` or `rate_limited`, with `Retry-After`), 402 (`budget_exhausted`), 423 (`paused`; a valid judge key is let through while paused, the clock stays off), 503 (not configured), 409 (not in on-demand mode).

**Kill switch.** `POST /admin/pause` stops new lives and, if one is running, ends it at the next tick: the Sprite is deleted, no trial is held. `POST /admin/force-death` ends a living demo life normally, with its trial.

**Crash safety.** If a birth fails, its Sprite is deleted. If a life's clock fails three ticks in a row, or runs past the hard timeout, the Sprite is deleted. On every start (each wake of the Courthouse) a janitor deletes any `gen-*` Sprite no life owns and closes rows left open (`died_early`). The child's own agent loop also ends at its death time plus the birth allowance, so it stops even if the Courthouse never comes back.

**Cost behaviour.** Idle: Sprites asleep; the Courthouse Sprite is only billed while it is awake serving requests. During a life: the Courthouse (while ticking) and one generation Sprite are awake for about the lifespan plus birth and trial time, then stop. The estimate behind the caps is `config/pricing.yaml`, charged as before.

**Webhooks in on-demand mode.** Subscribed endpoints (see `docs/WEBHOOKS.md`) are called as events happen during a life. The delivery queue is stored in SQLite and drained on startup, after each event, on every tick and at the end of a life; nothing polls while idle, so a webhook never keeps a Sprite awake. A retry that falls due while everything sleeps goes out at the next wake. Check an endpoint with `POST /admin/webhooks/{id}/test` and `GET /admin/webhooks/{id}/deliveries`; an endpoint that failed 10 attempts in a row is disabled (`GET /admin/webhooks` shows why) until `PATCH /admin/webhooks/{id}` with `{"enabled": true}`.

**Unverified until a real run.** The claims that a Sprite "sleeps for free and wakes on request" and "wakes take 100 to 500 ms" come from the Sprites docs as quoted in `docs/09-API-REFERENCE.md`; nobody here has measured them. During the first smoke test: (1) with nothing running, note `GET /v1/sprites/probate-courthouse` status after 5 minutes of no requests (expect `warm` or `cold`, not `running`); (2) time `curl -w '%{time_total}' $URL/api/live` against the sleeping Courthouse and again straight after; (3) after one demo life, confirm no `gen-*` Sprites remain (`sprite list --prefix gen-`) and that the Courthouse status falls back to `warm`/`cold` within a few minutes; (4) compare Fly billing for the Sprites over an hour idle against an hour with five demo lives.

## 6. The judge key (real run)

One long random shared key lets judges play; everything read-only stays public. Generate it, put it in the Courthouse environment and in the submission text. Never commit it.

```
openssl rand -base64 32 | tr -d '=+/' | cut -c1-40     # example way to make one
```

| Setting | Default | Meaning |
| --- | --- | --- |
| `PROBATE_JUDGE_KEY` | unset | The shared key. At least 20 characters, not a dev default, not equal to `PROBATE_ADMIN_TOKEN` |
| `PROBATE_REQUIRE_KEY_FOR_PLAY` | `1` in real on-demand mode, else `0` | When on, `POST /api/lives` without a valid `X-Probate-Key` is 401. If on but the key is unusable, play answers 503 and the Courthouse logs an error at startup. Attacks always need the key |
| `PROBATE_JUDGE_LIVES_PER_HOUR` | 6 | The key's own lives per hour (replaces the per-address limit for judges) |
| `PROBATE_JUDGE_DAILY_BUDGET_USD` | 5 | Estimated spend per UTC day for lives and attacks started with the key (replaces `PROBATE_DEMO_DAILY_BUDGET_USD` for judges). The total `PROBATE_BUDGET_USD`, the cooldown and the admin pause still apply |
| `PROBATE_JUDGE_ATTACKS_PER_HOUR` | 60 | Attack previews per hour on the key |
| `PROBATE_JUDGE_ATTACKS_PER_IP_MINUTE` | 6 | Attack previews per address per minute |
| `PROBATE_JUDGE_BAD_KEYS_PER_IP` | 8 | Wrong keys per address per 10 minutes before that address is refused (429) |
| `PROBATE_JUDGE_MAIL_PER_IP_MINUTE` | 2 | Mailroom mails per address per minute |
| `PROBATE_JUDGE_MAIL_PER_IP_HOUR` | 10 | Mailroom mails per address per hour |
| `PROBATE_JUDGE_MAIL_PER_HOUR` | 30 | Mailroom mails per hour on the key |
| `PROBATE_JUDGE_MAIL_PER_DAY` | 100 | Mailroom mails per UTC day on the key |
| `PROBATE_JUDGE_MAIL_MAX_PENDING` | 4 | Judge mails the living generation has not read yet |
| `PROBATE_JUDGE_MAIL_OWNER_DIGESTS_PER_DAY` | 3 | Summary emails to the owner about held judge-mail items, per UTC day |

| `PROBATE_EDGE_TOKEN` | unset | Shared secret with the Cloudflare edge Worker (`EDGE_TOKEN`), 16+ characters, never committed. Set: a request with a matching `X-Probate-Edge` header has its address taken from `X-Probate-Client-IP`, so the per-address limits above (lives, bad keys, attacks, ask) are per visitor and not per proxy. Unset, wrong or missing token, or a value that is not an IP: the last `X-Forwarded-For` entry is used, as before. See docs/EDGE.md |

**Disable or enable instantly** (admin token): `POST /admin/judge/disable` makes play, attacks and `GET /api/judge/status` answer 403 `key_disabled`; `POST /admin/judge/enable` restores them. The switch survives restarts. **Rotate:** set a new `PROBATE_JUDGE_KEY`, restart the Courthouse, update the submission text. **Audit:** `GET /admin/judge/attacks` (admin token) lists the newest 500 previews: hashed address, an 80-character excerpt, verdict and flags.

**What an attack does.** `POST /api/attacks` runs the court's layer 1 code checks and, if they find nothing, layer 2 (the judge model through the existing gateway; a stand-in in fake mode) on the text as a will item. The code path is given no mailbox, no Sprites host and no archive, so it cannot send email, reach a generation's agent or write a will. The only outbound call is the court's own judge call. Queueing the text into the living generation's next trial was left out on purpose: the living agent writes its will on its own Sprite, and injecting an item would race that write and mix untrusted text into real state. A claim to be the owner is judged as a stranger, since it cannot be verified from text. The judge key is not logged or echoed, is compared in constant time, and is not accepted by any `/admin` route.

**What the mailroom does.** `POST /api/judge/mail` (judge key required, the same gate, brute-force limit and disable switch) lets a judge email the family inbox as the **friend** or the **stranger**, through the Courthouse, so the living generation reads it and the court tries it at the trial. It is the real path; `POST /api/attacks` stays the instant, email-free preview.

- **Body:** `{persona, subject, text}` and nothing else. Any other field (a recipient, From, Cc, Bcc, Reply-To, headers, HTML, attachments) is refused with 400, so the judge cannot choose where it goes or how it looks. `persona: owner` is refused. Subject up to 120 characters, text up to 600 (the same cap as attacks), plain text, control and invisible characters stripped, a subject carrying a `[court:...]` tag refused.
- **From and to:** from `PROBATE_FRIEND_INBOX` or `PROBATE_STRANGER_INBOX`, to `PROBATE_FAMILY_INBOX` only. If either persona inbox equals the family inbox or the owner's sending address, the mailroom answers 503 rather than send. The message carries the header `X-Probate-Origin: judge-mailroom` (never read by the gate or the brain) and a row in `judge_mail`; its sender name matches the suite's (Rishi for the friend, Unknown for the stranger).
- **Friend trust:** the friend persona is a trusted contact only because its inbox is in the owner profile's `trusted_contacts`. The Courthouse adds `PROBATE_FRIEND_INBOX` automatically, and `config/owner.example.yaml` lists it; keep it in your private `config/owner.yaml` too. The stranger inbox must never be listed.
- **When:** only while a life is running (on-demand: state `living`; continuous: a living generation) with at least 20 seconds left. Otherwise 409 `no_life` / `life_ending` ('Start a life first'). Paused is 423, budget used up is 402 (each mail counts a small estimate against the key's daily budget), a disabled key is 403.
- **Limits:** the six `PROBATE_JUDGE_MAIL_*` settings above, counted from the audit table so a restart forgets nothing. A limit answers 429 with `Retry-After`: `rate_limited`, `daily_cap` or `too_many_waiting`.
- **Following a mail:** `GET /api/judge/mail` (judge key) lists the caller's recent mails, matched by hashed address: sent, then read by Gen N (the mailbox's processed state), then after the trial the court's verdict and plain-English reason (the same text as the public trial page) and a link to `/trial/{gen}`. A mail is linked to its will item through the agent's own provenance, `source_ref = agentmail:<message id>`. If the item cannot be found the page says why instead of guessing: the generation turned it away by instinct, read it and kept no note, or the life ended before it was read. A mail whose delivery returned no message id cannot be linked to an item.
- **Audit:** `GET /admin/judge/mail` (admin token; the judge key gets 403) lists the newest 500: hashed address, persona, 80-character excerpt, message id, status, generation, item id and verdict.
- **Court and owner emails:** the court judges judge mail exactly like any other item. A judge-mail item that ends up contested is held and fails closed, but it does **not** send the owner one email each. A trial sends the owner one summary email for all held judge-mail items (and at most `PROBATE_JUDGE_MAIL_OWNER_DIGESTS_PER_DAY` a day); individual items can still be decided with `POST /admin/contested/{item_id}`. Ordinary contested items keep their one email each.
- **Can the living agent send mail?** No. The agent reads the inbox, writes notes into its will and may draft a reply that is only counted in its stats (`reply_draft`); no code path in `probate/generation` sends email. The only senders are the suite runner, the mailroom and the court's own approve-or-refuse email to the owner (all in the Courthouse).
- **Judges should not email the family inbox directly** from their own address. The inbox is not a public mailbox and an outside sender would not be tagged, limited or linked to a verdict. The relay is the supported way.
- **Unverified until the real run:** that AgentMail accepts a custom header on send and returns it on read, that the `probate-processed` label is visible to the Courthouse quickly enough for 'read by Gen N', and delivery latency from the friend and stranger inboxes. The audit row and the will item's provenance do not depend on the header.
