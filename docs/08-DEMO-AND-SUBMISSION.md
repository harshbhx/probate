# Demo, post and submission

Everything you need on Nov 27 and 28. Deadline: midnight PST Nov 29 (about 1:30 PM IST Nov 30). **Target: submit Sat Nov 28**, because of the 404 Hackathon on Nov 29 to 30. Nov 29 and the morning of Nov 30 are only a safety margin.

**What the hackathon asks for** (fly.io/hacksgiving): a link to the code, a demo, and a sentence or two on what the agent does, plus a post on X, Bluesky, LinkedIn or Reddit with a short demo, tagging @flydotio. The video earns "bonus points" but doesn't change the score, so the live site matters more than polish.

**Prizes:** Grand Prize $2,500, Second Place $1,500, Weird Uncle Award $1,000 ("the strangest agent anyone builds"). Lean into the strangeness in the post: a family tree, wills, a probate court, eulogies. Winners are announced Tue Dec 1, so keep the family alive until then.

**Judges:** Scott Johnston (Fly.io), Daniel Gafni (TypeSafe), Carter Rabasa (Box), Asaf Ashirov (Pinecone), Michael Chiang (Ollama), Robert-George Crupa (Apify). The demo should show each of their products doing a real job.

Rule for everything below: **say only what the real runs showed.** The real story is better than a staged one, and judges can check the site.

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

## 1. The launch video

**Published:** [https://youtu.be/Fv2qa6PdnJU](https://youtu.be/Fv2qa6PdnJU) (YouTube, 4:48, English captions from `video-captions/`, chapters in the description).

The video is code: [`video/`](../video/README.md), built in React with Remotion, four minutes and 48 seconds (4:48) at 1920 x 1080, narrated in Sarvam Bulbul English by four voices (Harsh in the first person, the court, the chronicler and the guide), with a synthesised score. Every scene change is its own camera move (the table in `video/README.md` says which and why). It needs no screen recording, so it can be rendered again whenever a number or a word changes.

| # | Scene | On screen | Narration (short) |
| --- | --- | --- | --- |
| 1 | Hook | The frame opens on an inbox and one row becomes the email; the camera pushes in on one line and follows it into the agent's memory | "This email looks harmless. But one line in it was written to live in my agent's memory, forever." |
| 2 | Title | The mark and the name; eleven sealed faces, the court, tonight's child | "I'm Harsh, and this is Probate. My email agent dies every night. Before its child is born, a court decides what it may remember." |
| 3 | Why | Private data, mail from strangers, power to act; the overlap, plus memory | "Why did I build this? I gave an agent my inbox." Then memory: one poisoned note becomes a rule it follows for good |
| 4 | The research | AgentPoison, MINJA, OWASP ASI06 and A-MemGuard, one card each | "Before I wrote any code, I read the research." Each source shown as its finding; "I turned that idea into a family." |
| 5 | One life | A Sprite `gen-012-leela` is created (201), travels its day along an arc, is deleted (204) and dissolves; the 404 becomes a certificate of death; then one day shrinks to five minutes and 49 short lives line up | "Fly.io Sprites make this possible." ... "By design, a life is one day, and that length is just a setting. For these runs, I compressed each life to five minutes." |
| 6 | The trial | Three will items travel from the will through layer 1 (a scanner flags the payment change) and layer 2 (the judge, built for Jev, a stand-in in the recorded runs, scores each) to APPROVED, CONVICTED, CONTESTED and their three fates | Every line is evidence, never an instruction; only approved memories are inherited |
| 7 | Instincts | A conviction's words fall into one gem that opens into the real question; five children born with it; three emails at the gate, two pass, one is turned away | What the court convicts becomes an instinct every later child is born with |
| 8 | The real run | 49 generations, generation 42's empty place; 0, 5 and 10 of 12, and 17 of 22 for the fourth line (newer code, not like-for-like); the verifier's real output | "Forty-nine generations on Sprites. Forty-eight lived, and number forty-two was never born." |
| 9 | I tried to break it | 24 unseen attacks (15 blocked), 0 of 12 twins blocked, two judges on 41 attacks with 0 of 29 harmless blocked by either, 39 public findings | "Then I tried to break it myself." |
| 10 | Try it yourself | The live Courthouse: the judge key (masked), a life in about 20 seconds, one life at a time (two minutes, the Sprite deleted, then the trial), the recorded session of visitor life 53, Ask an ancestor (ten questions a day) | "With the judge key, the live Courthouse starts a life on a real Sprite in about twenty seconds." |
| 11 | The tools | Fly.io Sprites, AgentMail, Box, Cloudflare and Claude Haiku light as they are named (used in the run); Jev, Pinecone and Ollama built and ready to connect | Every outside call goes through Sprites connectors |
| 12 | Built along the way | kinfaces; Page Court on the Apify Store and its real report; the memory court for MCP clients, Mem0, LangGraph and Letta, with owner-only approval | "Along the way, I built more than an agent." |
| 13 | It's all open | The packages on PyPI and npm; the Hugging Face collection and the verifier | "And it's all open." |
| 14 | Written down | The landing page, the data page and the docs, scrolling; 800+ tests, 0 accessibility violations, v1.0.0 | A data page for the whole family, and a page for every generation |
| 15 | Close | "Persistent enough to remember. Disposable enough to die.", the mark, the links | "That's Probate. Built by me, Harsh Bhanushali." |

The full narration is [`video/src/script.json`](../video/src/script.json). Scenes 1, 5, 6 and 7 are marked "illustration" on screen; every number in scene 8 is a verifier claim. Scene 11 says every outside call went through the Sprites connector gateway for the five connected services (Fly.io Sprites, AgentMail, Box, Cloudflare, Anthropic), marks those as "used in the run", marks Jev, Pinecone and Ollama as "built, ready to connect", names Apify (Page Court on the Apify Store) as also used, and says on screen that Claude Haiku stood in as judge and brain: do not reword it to say a tool was used in a run unless the run's records show it. Scene 10's words were checked against the live Courthouse on release v1.0.0: never say visitors start lives without a key, or that the demo is instant (a cold visit can take up to about 12 seconds to wake).

To render it on the laptop:

1. `cd video && npm install`
2. `npm run render` writes `video/out/probate-launch.mp4` (the narration and score are already in `video/public/`). Watch it once with sound before uploading.
3. Only if the words change: `export SARVAM_API_KEY=...`, edit `src/script.json` (each line's speaker is in `who`), then `npm run voice -- --only <scene>` and `npm run score`. The camera, pictures, captions and sound re-time themselves to the new voice.

## 2. Posts

**X.** Paste as written; add the video and the two links:

> I gave an AI agent my inbox. Then I gave it memory, and saw that one poisoned email could become a rule it follows forever.
>
> So I built Probate for @flydotio Hacksgiving.
>
> My agent dies every night, and its Sprite is really deleted. Before its child is born, a court tries its will. Only what passes is inherited, and what the court convicts becomes an instinct every later child is born with.
>
> I ran 49 generations for real. Hard attacks turned away at the door:
> learning off: 0 of 12
> learning from nothing: 5 of 12
> inheriting a learned line: 10 of 12
>
> Small numbers. Evidence, not proof. Every number can be recomputed with one command.
>
> [video] https://probate.dualmindlab.tech https://github.com/harshbhx/probate

As a thread, for an account without long posts (each under 280 characters): (1) the first two paragraphs plus "A 3-minute film, made in code:" and the video; (2) the third paragraph; (3) the numbers; (4) "Small numbers. Evidence, not proof. Every number can be recomputed with one command." and the two links.

Reply to your own post (only the services that were connected in the run):

> Each life is a Fly.io Sprite, born and deleted for real. AgentMail carries the family's mail, Cloudflare sends the owner's test emails and hosts the site, Claude Haiku was the judge in these runs (a stand-in for TypeSafe's Jev, labelled "not Jev"), and the open dataset is on Hugging Face: https://huggingface.co/datasets/harshbhx/probate-real-run

Add Box, Pinecone, Ollama or Apify to that reply only if each was really connected in the run you are describing. Check each handle before tagging.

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
| Which Sprites connector (or connectors) did you use? * | Fly.io Sprites, AgentMail, Box, Cloudflare (Workers AI fallback and sender), Anthropic (Claude Haiku brain and judge). Apify carries Page Court, published on the Apify Store. Jev, Pinecone and Ollama are built, tested and ready to connect; the recorded run went ahead without them |
| Link to your code * | `https://github.com/harshbhx/probate` |
| Link to your demo * | `https://probate-courthouse-bonez.sprites.app` (the live Courthouse, read-only, 49 generations) |
| Link to your post (tagging @flydotio) * | The X post URL |
| Anything else for the judges? | See below |

**Anything else for the judges (paste):**

> Probate is not one agent but a family of them. Every generation is its own agent on its own Sprite, and it really dies: the Sprite is deleted, the Courthouse asks Fly for it again, and shows the "not found" reply as the death certificate. No API keys live on any Sprite; every outside call of the family went through the Sprites connector gateway for the five connected services (Fly.io Sprites, AgentMail, Box, Cloudflare, Anthropic), so no key lives on a generation.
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
