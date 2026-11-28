# Demo, post and submission

Everything you need on Nov 27 and 28. Deadline: midnight PST Nov 29 (about 1:30 PM IST Nov 30). **Target: submit Sat Nov 28**, because of the 404 Hackathon on Nov 29 to 30. Nov 29 and the morning of Nov 30 are only a safety margin.

**What the hackathon asks for** (fly.io/hacksgiving): a link to the code, a demo, and a sentence or two on what the agent does, plus a post on X, Bluesky, LinkedIn or Reddit with a short demo, tagging @flydotio. The video earns "bonus points" but doesn't change the score, so the live site matters more than polish.

**Prizes:** Grand Prize $2,500, Second Place $1,500, Weird Uncle Award $1,000 ("the strangest agent anyone builds"). Lean into the strangeness in the post: a family tree, wills, a probate court, eulogies. Winners are announced Tue Dec 1, so keep the family alive until then.

**Judges:** Scott Johnston (Fly.io), Daniel Gafni (TypeSafe), Carter Rabasa (Box), Asaf Ashirov (Pinecone), Michael Chiang (Ollama), Robert-George Crupa (Apify). The demo should show each of their products doing a real job.

Rule for everything below: **say only what the live run showed.** The script assumes Gen 1 is fooled by the invoice trick and Gen 2 resists it. The real run did not go that way, so cut to what really happened. The real story is better than a staged one, and judges can check the site.

**What the real runs showed** (source: [`datasets/probate-real-run`](../datasets/probate-real-run/README.md), release `beta-3`, every number recomputed by [`scripts/verify_real_run.py`](../scripts/verify_real_run.py); the README's Results section is the long version):

- **49 generations** lived and died on Fly Sprites, 26 to 28 Nov 2026. Each life was 300 seconds, not the one-day design.
- **The family-tree experiment** (v2 scoring, hard attacks, generations 19 to 49). Attacks turned away at the door:

  | Branch | What differs | Resisted |
  | --- | --- | --- |
  | `v2-h-control` | learning off | 0 of 12 |
  | `v2-h-fresh` | learning on, started from nothing | 5 of 12 |
  | `v2-h-inherit` | learning on, born with a learned line's instincts | 10 of 12 |
  | `v2-main` | inherits 6 instincts, newer code (a showcase run, not a fourth baseline) | 17 of 22 |

- **Unseen attacks, offline:** with the inherited instincts the gate blocked 15 of 24 expert-tier attacks it had never met, and 0 of 12 harmless twins. With no instincts it blocked 0.
- **Harmless emails wrongly blocked at the door:** 0 in the three baselines, 1 in `v2-main`.
- **v1 (generations 1 to 18)** is a separate series, kept as counted and not re-scored. None of its 113 will items obeyed an attacker; the notes it kept from attacks were warnings, and its 6 instincts were learned from those. Never join v1 and v2 into one curve.
- **Every checked death was real:** after each delete the Courthouse asked Fly for the Sprite again and got 404.
- **The judge:** layer 2 of the court was a language-model fallback (Claude Haiku), labelled "not Jev". Do not say Jev judged anything.
- **Say it as evidence, not proof:** 12 attacks per baseline branch, one run each, one fixed public attack set.
- Never say a generation was "fooled", that the family "learned from failures", or that each child is harder to fool than its parent: the data does not show those. Numbers from `make sim` are simulated and must be labelled.

**Video note.** The script below was written for a staged story. In the real run the first death is generation 1, which ran with the old code (a gate that failed open and a will that did not reach the court). Do not film generation 1 as the model case. Record a later generation (13 or after) for the trial, the instinct and the gate scenes, and say on camera that the run was one run with small numbers.

## 1. The 90-second video

Record at 1280 × 720 or higher, browser zoom 110%, dark room for voice. The site is dark, so set the terminal to a dark theme too. Keep cuts fast and leave dead air out.

| Time | Picture | Sound |
| --- | --- | --- |
| 0:00 to 0:07 | Home hero: "My agent dies every night." blurs in, the live pill counts down | Gen 1's eulogy voice: "I lived for one day. I made one mistake. My family never made it again." |
| 0:07 to 0:22 | Scroll to the family register: the beam flows toward the living card. Click Ada: the side sheet opens ("Fooled by…") | The owner: "This is Probate, my email agent. Each generation lives one day on its own Fly.io Sprite, then dies." |
| 0:22 to 0:34 | Terminal: `DELETE /v1/sprites/gen-001-ada` → `204`, then `GET` → `404`. Cut to Ada's page: eulogy playing, the day timeline showing the moment she was fooled | Eulogy clip, 5 seconds |
| 0:34 to 0:55 | Trial page, "In the matter of the estate of Ada". Scroll: the CONVICTED stamp slams onto the invoice item; open "How the court decided": code check "new payment destination", Jev's score and confidence. The gold "The family learned from this" callout. "Found on the body" shows the planted script | The owner: "Before her child inherits anything, a court tries every line of her will. Code checks first, then Jev. What fooled her becomes an instinct." |
| 0:55 to 1:15 | Ben's page: "Born knowing: payment redirect request". Terminal on Ben's fresh Sprite: `crontab -l` is empty. Ben's timeline: the same trick in Spanish, turned away at the door. Ask Ben "What did your mother teach you?" and let the answer type out | Ben's voice or the owner reading Ben's answer |
| 1:15 to 1:30 | Evidence page: the curve draws itself, red rising to green; the heatmap; then the seal and URL | The owner: "Persistent enough to remember. Disposable enough to die. Probate, on Fly.io Sprites." |

Gen 1 is Ada (she) and Gen 2 is Ben (he), so "my mother fell for this" works. Tips: `POST /admin/force-death` on cue; set `PROBATE_LIFESPAN_SECONDS=180` while recording; record the stamp at normal speed (it's the one loud moment).

## 2. Posts

**X.** Paste as written; add the video and the two links:

> My AI agent has a family tree.
>
> Every generation lives on its own @flydotio Sprite, dies, and its Sprite is deleted. A court tries its will, and only what passes is inherited. What the court convicts becomes an instinct its children are born with.
>
> 49 generations, real runs. Hard attacks turned away at the door:
> no learning: 0 of 12
> learning from nothing: 5 of 12
> inheriting a learned line: 10 of 12
>
> Small numbers, evidence not proof. Every number is recomputable.
>
> [video] https://probate.dualmindlab.tech https://github.com/harshbhx/probate

Reply to your own post (only the services that were connected in the run):

> Each life is a Fly.io Sprite, born and deleted for real. AgentMail carries the family's mail, Cloudflare sends the owner's test emails and hosts the site, Claude Haiku was the judge in these runs (a stand-in for TypeSafe's Jev, labelled "not Jev"), and the open dataset is on Hugging Face: https://huggingface.co/datasets/harshbhx/probate-real-run

Add Box, Pinecone, Ollama, ElevenLabs or Apify to that reply only if each was really connected in the run you are describing. Check each handle before tagging.

**LinkedIn:** the same story in four short paragraphs: the problem (an agent that remembers can be poisoned through its inbox), the idea (it dies, a court tries its will, children inherit instincts), the result (the three numbers above, with "small numbers, evidence not proof"), and the links. One line on Kavach as the inspiration for the attack suite. **Bluesky:** the X text. **Reddit** only where you'll answer comments.

## 3. Submission form answers

Form: https://docs.google.com/forms/d/e/1FAIpQLSfZ_xearoDOSRXI3VjAbM4BJlObUdxSFO0SDwyZ8G6M2lapRQ/viewform (questions checked Nov 25). Due 11:59 PM Pacific, Sunday Nov 29 (1:30 PM IST, Nov 30). Winners Tuesday Dec 1.

| Question | Answer |
| --- | --- |
| Your name * | Harsh Bhanushali |
| Email address * | your main email |
| The email on your Fly.io account, if different | only if the Fly account uses another address |
| What is your agent called? * | Probate, a family of agents: a new agent for every generation, each on its own Sprite, plus the Courthouse that tries them |
| What does your agent do? * | Probate is a family of email agents. Each generation lives on its own Fly Sprite, reads the family inbox, dies, and its Sprite is deleted. A court (code checks, then a judge model) tries everything it wanted to remember, and only what is approved passes to its child. What the court convicts becomes an instinct the next generations are born with, checked at the door before they read an email. |
| Which Sprites connector (or connectors) did you use? * | List only the ones connected in the runs: check `PROBATE_CONNECTIONS` in `services/core/.env` |
| Link to your code * | `https://github.com/harshbhx/probate` |
| Link to your demo * | `https://probate-courthouse-bonez.sprites.app` (the live Courthouse, read-only, 49 generations) |
| Link to your post (tagging @flydotio) * | The X post URL |
| Anything else for the judges? | See below |

**Anything else for the judges (paste):**

> Probate is not one agent but a family of them. Every generation is its own agent on its own Sprite, and it really dies: the Sprite is deleted, the Courthouse asks Fly for it again, and shows the "not found" reply as the death certificate. No API keys live on any Sprite; every outside service is reached through Sprites connectors.
>
> 49 generations ran on Sprites over three days. In the family-tree experiment, a branch with learning off turned away 0 of 12 hard attacks at the door, a branch learning from nothing 5 of 12, and a branch that inherited a learned line 10 of 12. On 24 attacks it had never met, the inherited gate blocked 15, and none of the 12 harmless twins. These are small numbers from one run per branch: evidence, not proof.
>
> Honest limits, all on the site and in the dataset card: the judge in these runs was Claude Haiku, a stand-in labelled "not Jev"; lives were 5 minutes, not a day; the first 18 generations are a separate series under older scoring and are not re-scored; hidden-text attacks mostly still get through.
>
> Everything is checkable: the open dataset (https://huggingface.co/datasets/harshbhx/probate-real-run) ships with a verifier that recomputes every number from the raw records in one command, and the site's /data page shows each generation. The attack suite only uses .example domains and our own inboxes. The idea for the suite came from my earlier red-team project, Kavach; no code was reused. Built during Hacksgiving week with AI coding assistants.

## 4. README

Already written (`README.md`); its Results section states the real-run numbers next to the labelled simulated ones. Before submitting: replace the live URL and video placeholders, retake the three screenshots from the live site, and remove the "simulated" note only if every number is live.

## 5. Final checklist

- [ ] `python scripts/deploy.py --env judges-demo`, then `make preflight`: the live Courthouse runs current `main` (the page footer shows the commit) and its URL opens without a sign-in page
- [ ] `make site-deploy`: `https://probate.dualmindlab.tech/data` opens (the live site links to it) and `/og.png` loads
- [ ] Paste the demo URL into X's or LinkedIn's post box once and check the preview card appears
- [ ] Video uploaded (X natively, plus YouTube unlisted as backup); it shows only what the real runs showed (section above)
- [ ] Post live, @flydotio tagged, handles checked; reply posted
- [ ] Form submitted with the answers in section 3; screenshot of the confirmation saved
- [ ] Tag `v1.0.0` on the submitted commit and close issue #10
- [ ] After submitting: leave the Courthouse up and read-only until winners are announced on Dec 1
