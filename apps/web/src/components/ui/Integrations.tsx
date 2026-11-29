// "What the family runs on": every service the project is built to use, in two honest groups.
import type { ReactNode } from "react";
import { CircleCheck, Plug } from "lucide-react";

type Part = { name: string; role: string; truth: string; calls?: string };

export const USED: Part[] = [
  { name: "Fly.io Sprites", role: "a computer for each life", truth: "Every generation lived on its own Sprite.", calls: "about 912 API calls" },
  { name: "Claude Haiku (Anthropic)", role: "the brain and the language-model judge", truth: "Labelled \"not Jev\" in every verdict.", calls: "about 983 calls" },
  { name: "AgentMail", role: "each generation's inbox", truth: "Real mail in and out of every life.", calls: "649 calls" },
  { name: "Box", role: "the family archive", truth: "Wills, verdicts and obituaries are kept there.", calls: "98 uploads" },
  { name: "Cloudflare", role: "Workers AI gpt-oss fallback and the owner-domain sender", truth: "The fallback brain and the sender for the owner's own test mail." },
];

export const READY: Part[] = [
  { name: "Jev by TypeSafe", role: "the intended court judge, with confidence scores", truth: "Claude Haiku is the ready fallback judge and stays on as the fallback; connect Jev and it takes over." },
  { name: "Pinecone", role: "inherited memory", truth: "Ready to use." },
  { name: "ElevenLabs", role: "the eulogy voice", truth: "Ready to use. The recorded run used a placeholder voice." },
  { name: "Ollama", role: "a local fallback brain", truth: "Ready to use." },
  { name: "Apify", role: "reads the pages linked in an email", truth: "Ready to use. Links per mail were 0 in the recorded run." },
];

function Group({ id, title, sub, children }: { id: string; title: string; sub: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id}>
      <h3 id={id} className="font-display text-[24px] leading-tight">{title}</h3>
      <p className="mt-1 text-[14px] text-mist">{sub}</p>
      <ul className="mt-4 grid gap-3">{children}</ul>
    </section>
  );
}

function Card({ p, used }: { p: Part; used: boolean }) {
  const Icon = used ? CircleCheck : Plug;
  return (
    <li className="card p-4">
      <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-2">
        <div className="text-[17px] text-moon">{p.name}</div>
        <span
          className={
            "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[12px] " +
            (used ? "border-life/40 bg-life/[0.06] text-life" : "border-line-strong text-silver")
          }
        >
          <Icon size={13} aria-hidden />
          {used ? "used in the real run" : "ready to use"}
        </span>
      </div>
      <p className="mt-1 text-[14px] text-silver">{p.role}</p>
      <p className="mt-1 text-[13px] leading-snug text-mist">{p.truth}</p>
      {p.calls && <p className="mt-2 font-mono text-[12px] text-dim tabular">{p.calls}</p>}
    </li>
  );
}

export function Integrations() {
  return (
    <section className="mt-32" aria-labelledby="built">
      <h2 id="built" className="font-display text-[32px] leading-tight">What the family runs on</h2>
      <p className="mt-2 text-mist">Every outside call of the family went through the Sprites connector gateway. No keys live on a generation.</p>
      <div className="mt-8 grid gap-10 lg:grid-cols-2 lg:gap-8">
        <Group id="used" title="Used in the recorded run" sub="Connected through the Sprites connector gateway, with no key on any generation.">
          {USED.map((p) => <Card key={p.name} p={p} used />)}
        </Group>
        <Group id="ready" title="Ready to use" sub="Built and tested: connect the account and it runs. The recorded run did not use these.">
          {READY.map((p) => <Card key={p.name} p={p} used={false} />)}
        </Group>
      </div>
    </section>
  );
}
