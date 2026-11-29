# Probate launch film: transcript

Length 4:48. Narration by Sarvam Bulbul, in four voices: Harsh, the court, the chronicler and the guide. The text is the film's own script (video/src/script.json).

[0:00] This email looks harmless.
[0:01] But one line in it was written to live in my agent's memory, forever.
[0:07] I'm Harsh, and this is Probate.
[0:10] My email agent dies every night. Before its child is born, a court decides what it may remember.
[0:18] Why did I build this? I gave an agent my inbox. It holds my private data, reads mail from strangers, and can act on it.
[0:27] Then I gave it memory. Now one poisoned note becomes a rule it follows for good.
[0:33] So before I wrote any code, I read the research.
[0:36] AgentPoison showed that a few poisoned records can backdoor an agent's memory.
[0:42] MINJA did it with nothing but ordinary questions.
[0:45] OWASP now lists memory poisoning among the top risks for agents.
[0:51] And A-MemGuard showed that lessons from past attacks can defend it. I turned that idea into a family.
[0:58] Fly.io Sprites make this possible. Every generation gets a whole computer of its own.
[1:05] It is born. It reads the family inbox. It writes a will.
[1:09] Then it dies, for real. The Sprite is deleted, and Fly's own reply, “not found”, is the death certificate.
[1:18] A life is one day by design; for these runs, I set it to five minutes.
[1:23] Then, the trial. Every line of the will is evidence, never an instruction.
[1:29] Layer one is plain code: payment changes, hidden text, rules for future selves.
[1:34] Layer two is a judge model, built for Jev, from TypeSafe.
[1:39] Approved, convicted, or held for the owner. Only approved memories are inherited.
[1:45] What the court convicts becomes an instinct: one question that every later child is born with.
[1:52] It guards the door. A matching email is turned away before the agent reads a word.
[1:58] And each new instinct is tested first, against harmless look-alike emails. It's kept only if it never fires on them.
[2:06] So I ran it for real. Forty-nine generations on Sprites. Forty-eight lived, and number forty-two was never born.
[2:13] Then I forked the family. Learning off: zero of twelve hard attacks turned away.
[2:19] Learning from nothing: five.
[2:21] Inheriting a learned line: ten.
[2:24] On newer code, a fourth line turned away seventeen of twenty-two.
[2:28] Small numbers. Evidence, not proof. And you can recompute every one.
[2:34] Then I tried to break it myself.
[2:36] Twenty-four expert attacks it had never seen, and twelve harmless twins. The inherited gate blocked fifteen, and not one twin.
[2:46] Two judge models faced forty-one attacks, and neither blocked a single harmless email.
[2:52] Then I red-teamed my own code and blue-teamed the fixes: thirty-nine findings, every one of them public.
[2:59] Now you can try it yourself.
[3:00] With the judge key, the live Courthouse starts a life on a real Sprite in about twenty seconds.
[3:05] Send it a trick, as a stranger, a friend, or someone posing as the owner. One life at a time: about two minutes of life, then the Sprite is deleted, and the trial follows.
[3:15] A real session is on the Judges page: a fake invoice from Dana in accounting, and the court's verdicts, each with its reason.
[3:22] You can even ask a dead ancestor a question. It answers only from its own records, ten questions a day.
[3:28] Every outside call goes through Sprites connectors, so no key lives on a generation.
[3:32] The run used Fly.io Sprites, AgentMail, Box, Cloudflare, and Claude Haiku as brain and judge.
[3:39] Jev, Pinecone and Ollama are built, and ready to connect.
[3:43] Along the way, I built more than an agent.
[3:45] Kinfaces draws every face in this film, and every child really inherits its parent's face.
[3:50] Page Court, on the Apify store, reads a page the way an agent would, and reports anything aimed at it, even text hidden from people.
[3:58] The memory court puts the same trial in front of any MCP client, and in front of Mem0, LangGraph and Letta.
[4:05] Only the owner approves a rule, from a terminal that a fooled agent can't reach.
[4:10] And it's all open. The court's checks are on PyPI, and clients for the Courthouse are on npm.
[4:16] On Hugging Face: the real run, both attack suites, and the verifier.
[4:22] And I wrote everything down. A landing page. A data page for the whole family, and a page for every generation.
[4:30] Full docs, a guide for judges, and pages that agents can read too.
[4:34] Over eight hundred tests, zero accessibility violations, and release one point zero.
[4:40] Persistent enough to remember. Disposable enough to die.
[4:44] That's Probate. Built by me, Harsh Bhanushali.
