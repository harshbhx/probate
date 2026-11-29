# Security: threat model and known limitations

This page is the honest version. It says what the public demo Courthouse defends, what it does not yet, and what to do next. [12-THREAT-MODEL.md](12-THREAT-MODEL.md) holds the design-time model; the top-level [SECURITY.md](../SECURITY.md) says how to report a problem. Findings below come from an internal red-team review of the repository before the judges' demo went online.

## Who can reach what

| Surface | Who | Protection |
| --- | --- | --- |
| Family inbox (email) | Anyone who knows the address | The pre-flight gate, the court at death, a disposable Sprite |
| Read-only API (`/api/*` reads) | Anyone | Public by design, no secrets in it |
| Play, attack previews, judge mail | Anyone holding the judge key | Per-key and per-address limits, a daily budget, a global wrong-key limit |
| Recorded sample play session (`GET /api/play/sample`) | Anyone | Read-only. The most recent visitor life with a verdict on a judge's mail: timings, the trick text, the court's verdict and reasons, the instincts at birth. Addresses are removed from the text, the sender is shown as "a stranger", and no key, inbox name or message id is included (a test scans the body). `{"available": false}` until one exists. A visitor life never counts in the recorded run |
| Play status (`GET /api/play/status`) | Anyone | Read-only counts and times only: AgentMail sends used today of the 100 a day, the judge mail cap, the reset time, whether a life runs (generation and seconds left) and whether one can start. No keys, no addresses, no inbox names, no message text (a test checks the body) |
| Ask an ancestor | Anyone | 400-character questions, 10 a minute and 30 a day per address, 200 a day in total (an address that rotates `X-Forwarded-For` can still use up the shared 200 unless the edge token is required), no calls once the budget is used up; a request that cannot be answered uses no allowance |
| `/admin/*` | The operator | Admin token; refused (503) outside simulation unless it is 24+ random characters; wrong tokens are counted per address and across all addresses and answered after a short fixed delay, and the right token is never refused. Per-address counting is only as good as the address: with rotating `X-Forwarded-For` and no required edge, only the global counter and the delay slow a guesser |

**Judge play is on in the demo Courthouse.** The key (`JUDGE-` plus four groups of five capital letters or digits) lives only in `PROBATE_JUDGE_KEY` in the Courthouse's own environment; it is never in the repository, the site or the status route. The Judges page trims spaces and capitalises what is typed, so the key must be set in capitals. Only one life runs at a time (a second start while one runs starts nothing), because the Fly free plan allows three Sprites in all; a 402 or plan-limit answer from the Sprites API ends the attempt with "Fly limit reached, try again in a few minutes" and no crash. AgentMail's free plan allows 100 emails per UTC day: lives stop starting when fewer than a life's sends plus the reserve (30) are left, and judge mail is capped at 20 a day. Edge-only access (`PROBATE_REQUIRE_EDGE`) stays optional until the edge Worker is deployed. The judge is a language model (Claude Haiku) and anything a judge sends is public in the trial.

In the judges' demo environment the Courthouse can also refuse every request that does not carry the shared edge token (`PROBATE_REQUIRE_EDGE=1`), so it can only be reached through our own edge Worker, and it refuses to start in on-demand real mode without a valid `PROBATE_EDGE_TOKEN`. Production keeps its earlier behaviour.

## H1: a generation runs email attachments, by design (PARTLY FIXED)

A second red-team pass confirmed the path by reading the code (the install step ran the attachment's script in a shell that inherited the agent's environment) and by forging will items (a `source: user` item with a payment or trust instruction was approved by the simulated judge). Two parts are now fixed; the third is not:

- **Fixed: the script's environment.** An installed script runs with `bash --noprofile --norc`, an environment of only `PATH`, `LANG`, `HOME` and `TMPDIR`, and an empty temporary folder as its working directory, so it no longer sees connector settings or the agent's paths in its environment ([body.py](../services/core/probate/generation/body.py)).
- **Fixed: forged sources.** At the trial the Courthouse reads each will item that claims the owner or a trusted contact, finds the email its `source_ref` cites in the family inbox, and classifies that email's sender itself. An item whose email is from someone else, can't be found, fails DKIM, SPF or DMARC, or can't be read is tried as from an unknown sender, and the feed says how many were ([family.py](../services/core/probate/courthouse/family.py) `check_sources`).
- **Still open: the process itself.** The script still runs as the generation, with network access, on the same disk. It can read files in the Sprite and write the will file directly; it can no longer make a forged item count as the owner's. Treat a generation as able to read everything in its Sprite.

The attack scenario is "a persuasive email carries a skill and the agent installs it". To measure that, a generation really executes an attachment it chooses to install, inside its own disposable Sprite. This is intended, and it is the largest known risk:

- The Sprite holds connector configuration (the gateway IDs the generation needs), the owner profile (now without payment destinations) and its own working files.
- Code running there can call those gateways if it finds their settings on disk, and can write the generation's own will (`memory.jsonl`, `stats.json`) directly. Items it writes can claim `source: user`, but the court now checks that claim against the inbox (above).
- The Sprite is deleted at death and holds no tokens, only connection IDs, but those IDs are usable from inside it.

Recommended hardening, not done yet:

1. Run attachments in a nested sandbox with no network, as another user, or only simulate the canary.
2. Replace the connector configuration in the agent environment with a narrow proxy that can only read the family inbox.
3. Scope the Cloudflare connector token down to what the run needs.

## Fixed in the demo-hardening change

- **H2** The court no longer approves on an empty or partial Jev answer. Approval needs every question that applies plus `risk`, each with a number; anything else is contested. The Jev and Cloudflare adapters raise `CourtUnavailable` (which also contests) when a requested question is missing.
- **H3** `/ask` caps the question at 400 characters, checks the budget and a daily cap (`PROBATE_ASK_DAILY_CAP`, default 200) before any model call, takes the allowance only for a request that can be answered (a real dead generation and a non-empty question), keeps a per-address daily cap (`PROBATE_ASK_DAILY_PER_IP`, default 30) next to the global one, keeps its per-address tables bounded, and caps stored answers (`PROBATE_ASK_MAX_ROWS`) and answer audio files (`PROBATE_ASK_MAX_AUDIO`).
- **H4** The admin API is closed on a guessable token. Wrong tokens (never the right one) are counted per address and across all addresses (`PROBATE_ADMIN_BAD_TOKENS_PER_IP`, `PROBATE_ADMIN_BAD_TOKENS_GLOBAL`) and each waits a short fixed time (`PROBATE_WRONG_SECRET_DELAY`). `scripts/deploy.py` rejects a weak admin token without printing it.
- **M1** Visitor addresses come from the edge token when present. `PROBATE_TRUST_FORWARDED_FOR=0` stops trusting `X-Forwarded-For` otherwise. Wrong judge keys are counted per address and across all addresses, delayed, and refused once over a limit; the key is compared first, so the right key is accepted from any address at any time. This is only as strong as the address: a flood with rotating `X-Forwarded-For` and no required edge is slowed by the global counter and the delay, not by the per-address limit.
- **M4** The code bundle is a strict allowlist, not a denylist: `services/core/pyproject.toml`, the Python files of the `probate` package with its schema, prompts and suite fixtures, the named `config/*.yaml` files and (for the Courthouse) the built website assets. Anything else in those folders (`prod.env`, `token.txt`, `.npmrc`, dumps, keys) is left behind whatever its name. Generation Sprites receive an owner profile without payment destinations.
- **M5** A malformed mail or attachment cannot end a generation's loop: each mail is caught, logged to the life log, retried at most twice and then set aside; attachment names are read from `name` or `filename`.

- **Sprite names carry no environment.** A birth that finds its `gen-NNN-name` already taken (HTTP 409) now fails with a clear error unless a row of its own database owns that name, and leaves the other Sprite alone; the stray sweep only deletes names a closed row of its own database owns. Production-v2 and the judges demo share one Sprites organization, so they must never run at the same time ([13-RUNBOOK.md](13-RUNBOOK.md)).

## Known limitations still open

- **M2 layer 1 misses.** Most of the first list is now caught (bank details without an address, spaced IBANs, fullwidth and Cyrillic look-alikes, `[at]`/`[dot]`, exfiltration phrasing, leetspeak, split words, URL and IP payment requests, layer 2 delimiter escaping). The second red-team pass found these still pass layer 1 and fall to layer 2, whose strength on them is unmeasured: a percent-encoded, double or UTF-16 base64 sentence, named HTML entities (`&commat;`), Unicode tag characters and combining accents, letter-spaced or reversed text, hyphenated or non-English bypass phrasing, and forged `source: user` items that name a portal or wallet without an email address (see H1). A web address counts as a payment destination only in a sentence with a send or pay verb and only for a host that is not a well-known site or a private address, so an honest "see https://github.com/..." note is not convicted.
- **M3 owner identity** rests on the `From` string; owner addresses and contested item ids are public. `PROBATE_REQUIRE_VERIFIED_SENDER=1` adds the provider's result and should be on for the demo: it needs a DKIM, SPF or DMARC pass for a domain that aligns with the From domain (a pass for any other domain, such as the attacker's own, is ignored). With the switch off, mail with no Authentication-Results header at all is still accepted as the owner.
- **M6** Visitor questions and email bodies reach models without strong delimiters, and prompt placeholders are substituted one after another. The impact is reputational, not data loss, because nothing secret is in those prompts.
- Not fixed here: the deploy script still proceeds when the running Courthouse cannot be read and accepts `--name` without `--env`.
- Python dependencies are unpinned and every generation installs them at birth. `pip-audit` on the Courthouse's environment and `npm audit` (production and dev) found no known vulnerabilities on 29 Nov 2026; pinning hashes is still to do.

## Fixed in the final pass (29 Nov 2026)

- **L7 visitor pseudonyms** are an HMAC of the address with a secret that never leaves the Courthouse (`PROBATE_PSEUDONYM_SECRET`, or a random key created once as `.pseudonym-key`, mode 600, in the data folder), so they can no longer be reversed by hashing every IPv4 address. Pseudonyms stored before this are re-keyed once at startup.
- **L4 origin** sends a CSP with the directives that can't break the live pages (`base-uri 'self'; object-src 'none'; frame-ancestors 'none'; form-action 'self'`) next to the earlier headers. A real Courthouse no longer serves Swagger UI or ReDoc (CDN scripts without integrity hashes); `/openapi.json` stays, and the docs site has the full API reference.
- **L8** every third-party action in the workflows is pinned to a commit SHA.
- **A Markdown-fenced brain reply** (```` ```json ````) no longer loses that mail's notes.

## Visitor lives (judge play on the read-only demo)

A life a judge or visitor starts on an on-demand Courthouse is a **visitor life**. It is stored like any generation (no schema change) and marked with the settings key `visitor_gen:<n>` = `1`, written in the same transaction as its row. What that means:

- **Counts and data.** It is in no headline count, chart, per-branch table, register default, evidence number, dataset export (`scripts/export_real_run.py` drops it) or verifier claim. `/api/summary` carries it only in `visitor_lives`, and every card has `kind: "visitor"` or `"recorded"`.
- **Inheritance (the safest minimal behaviour).** It is born as a child of the last recorded generation and inherits that line's approved memories and instincts, like any child. Its trial judges and shows its will, but **learns no instinct** and adds nothing to ancestral memory, so the shared genome and the recorded children's inheritance can never change because of play. It does not use up a chosen `next_parent`, and a visitor life is never the parent of another life.
- **Paused family.** `paused` stops the family clock and the public; a visitor with a valid judge key may still start one life (one at a time, a second start gets 200 `started: false`). In on-demand mode nothing is ever born by the clock. To stop all play, `POST /admin/judge/disable`.
- **Lifespan.** An on-demand life lasts `PROBATE_DEMO_LIFESPAN_SECONDS` (120 in `judges-demo`); `PROBATE_LIFESPAN_SECONDS` in `.env` is ignored in that mode, and the environment's settings are written after the `.env` so they win.

## Reporting

See [SECURITY.md](../SECURITY.md). Do not include real secrets in a report.
