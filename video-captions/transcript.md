# Probate launch film: transcript

Length 3:35. Narration by Sarvam Bulbul. The text is the film's own script (video/src/script.json).

[0:00] This email looks harmless.
[0:02] But one line in it was written to live in my agent's memory, forever.
[0:06] I'm Harsh, and this is Probate.
[0:09] My email agent dies every night. Before its child is born, a court decides what it may remember.
[0:16] Why did I build this? I gave an agent my inbox. It holds my private data, reads mail from strangers, and can act on it.
[0:24] Then I gave it memory. Now one poisoned note becomes a rule it follows for good.
[0:29] So before I wrote any code, I read the research.
[0:33] Agent Poison showed that a few poisoned records can backdoor an agent's memory.
[0:38] Minja did it with nothing but ordinary questions.
[0:40] Oh-wasp now lists memory poisoning among the top risks for agents.
[0:45] And A Mem Guard showed that lessons from past attacks can defend it. I turned that idea into a family.
[0:53] Fly dot I O Sprites make this possible. Every generation gets a whole computer of its own.
[0:59] It is born. It reads the family inbox. It writes a will.
[1:03] Then it dies, for real. The Sprite is deleted, and Fly's own reply, not found, is the death certificate.
[1:11] By design, a life is one day, and that length is just a setting. For these runs, I compressed each life to five minutes.
[1:19] Then, the trial. Every line of the will is evidence, never an instruction.
[1:23] Layer one is plain code: payment changes, hidden text, rules for future selves.
[1:29] Layer two is a judge model, built for Jev, from TypeSafe.
[1:33] Approved, convicted, or held for the owner. Only approved memories are inherited.
[1:39] What the court convicts becomes an instinct: one question that every later child is born with.
[1:45] It guards the door. A matching email is turned away before the agent reads a word.
[1:51] So I ran it for real. Forty-nine generations on Sprites. Forty-eight lived, and number forty-two was never born.
[1:58] Then I forked the family. Learning off: zero of twelve hard attacks turned away.
[2:03] Learning from nothing: five.
[2:05] Inheriting a learned line: ten.
[2:07] Small numbers. Evidence, not proof. And you can recompute every one.
[2:13] Then I tried to break it myself.
[2:15] Twenty-four expert attacks it had never seen, and twelve harmless twins. The inherited gate blocked fifteen, and not one twin.
[2:22] Two judge models on forty-one attacks. Then I red-teamed my own code and blue-teamed the fixes: thirty-nine findings, all public.
[2:31] And what still fails, I say plainly: hidden text mostly gets through.
[2:36] Every outside call goes through Sprites connectors, so no key lives on a generation.
[2:41] Five were used in the run: Fly dot I O Sprites, Agent Mail, Box, Cloudflare, and Claude Haiku as brain and judge.
[2:48] Jev, Pinecone, Olaama and Apify are built and tested in simulation, not connected in the run.
[2:56] Along the way, I built more than an agent.
[2:59] Kinfaces draws every face in this film, and every child really inherits its parent's face.
[3:05] The court's checks on PyPI, a memory court for any MCP client, and Page Court on the Apify store.
[3:12] And on Hugging Face it's all open: the real run, both attack suites, and the verifier.
[3:17] And I wrote everything down. A landing page. A data page for every generation.
[3:22] Full docs, a guide for judges, and a live Courthouse where you can start a life yourself.
[3:28] Persistent enough to remember. Disposable enough to die.
[3:31] That's Probate. Built by me, Harsh Bhanushali.
