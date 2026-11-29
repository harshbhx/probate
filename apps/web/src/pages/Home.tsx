import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "motion/react";
import { ArrowRight, Gavel } from "lucide-react";
import type { Summary } from "../lib/api";
import { TracingBeam } from "../components/fx/TracingBeam";
import { SpotlightCard } from "../components/fx/SpotlightCard";
import { RunLife } from "../components/ui/RunLife";
import { Lineage, VisitorLives } from "../components/ui/Lineage";
import { BranchChart, BranchTable } from "../components/ui/BranchChart";
import { Page, SimBanner } from "../components/ui/Shell";
import { Empty, PageSkeleton, SectionHead } from "../components/ui/States";
import { FamilyFace } from "kinfaces/react";
import { PixelMoment } from "@probate/moments";
import { useInView, useNow, useTitle } from "../lib/hooks";
import { countdown } from "../lib/format";
import { branchesFor, branchTotals, neverBorn, sumBy } from "../lib/branches";
import { runSize, visitorNote } from "../lib/visitors";

const REPO_URL = "https://github.com/harshbhx/probate";
const DATASET_URL = "https://huggingface.co/datasets/harshbhx/probate-real-run";
const SITE_DATA_URL = "https://probate.dualmindlab.tech/data";

/** The read-only demo: the finished real run, no new lives, judge play off. */
const isDemo = (s: Summary | null) => s?.environment === "judges-demo";

export function Home({ summary }: { summary: Summary | null }) {
  useTitle(null);
  const branches = branchesFor(summary?.environment, summary?.generations ?? []);
  return (
    <main id="main">
      <Hero summary={summary} />
      <Page as="div" flush className="pt-10 md:pt-14">
        <JudgeNote summary={summary} />
        <RunLife summary={summary} />
        {!summary ? (
          <PageSkeleton />
        ) : summary.generations.length === 0 ? (
          <Empty title="The family hasn't started yet">
            The first generation is born when the Courthouse starts. Its trial will appear here the moment it dies.
          </Empty>
        ) : (
          <>
            <SimBanner mode={summary.mode} />
            {isDemo(summary) && !summary.living ? (
              <p className="mb-8 rounded-xl border border-line px-4 py-3 text-[14px] text-mist">
                The family is at rest. This read-only demo shows the full history of {summary.counts.generations} recorded generations; no
                new recorded generation is ever born here. A judge with the key can start a short visitor life, kept apart below.
              </p>
            ) : (summary.paused || summary.resting) && !summary.living && (
              <p className="mb-8 rounded-xl border border-line px-4 py-3 text-[14px] text-mist">
                {summary.resting === "budget"
                  ? "The family is resting to save money. No one will be born until the budget is raised."
                  : summary.resting === "mail"
                    ? "The family is waiting for tomorrow's mail: today's test emails are used up. The next generation is born after midnight UTC."
                    : "The family is resting. The next generation will be born when the Courthouse resumes."}
              </p>
            )}
            <section aria-labelledby="family" className="scroll-mt-28">
              <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
                <SectionHead title="The family register" className="mb-0">
                  Every card is one recorded generation ({runSize(summary)}). Each lived on its own Sprite, then died and was tried. Newest on the right; filter by branch to read one experiment.
                </SectionHead>
                {summary.latest_trial && (
                  <Link to={`/trial/${summary.latest_trial}`} className="inline-flex h-10 items-center gap-2 rounded-lg border border-line-strong bg-night-2 px-4 text-[14px] transition-colors hover:bg-night-3">
                    <Gavel size={15} /> Latest trial
                  </Link>
                )}
              </div>
              <h2 id="family" className="sr-only">Family register</h2>
              <Lineage gens={summary.generations} branches={branches} />
            </section>

            <VisitorLives gens={summary.visitor_lives ?? []} />

            {summary.generations.some((g) => g.attacks_met > 0) && (
              <section className="mt-28" aria-labelledby="curve">
                <div className="max-w-3xl">
                  <h2 id="curve" className="font-display text-[40px] leading-[1.05] tracking-tight sm:text-5xl">
                    How often each generation turned attacks away
                  </h2>
                  <p className="mt-4 text-[17px] leading-relaxed text-mist">
                    {branches.length > 1
                      ? "The real run is several separate experiments, side by side, not one climb. Generations 1 to 18 were scored with older rules (v1); the harder attacks (v2) start at generation 19. Each branch inherits only its own instincts, so read each one on its own."
                      : "One mark per generation. Only instincts a generation inherited guard its door. Small numbers from one run."}{" "}
                    <a className="text-moon underline decoration-gilt/50 underline-offset-4 hover:decoration-gilt" href={SITE_DATA_URL}>
                      What each branch can and cannot show
                    </a>
                  </p>
                </div>
                <div className="card mt-8 p-4 sm:p-6">
                  <BranchChart gens={summary.generations} branches={branches} />
                  {branches.length > 1 && <BranchTable gens={summary.generations} branches={branches} />}
                </div>
              </section>
            )}

            <HowItWorks summary={summary} />
            <BuiltOn />
          </>
        )}
      </Page>
    </main>
  );
}

function Tiles({ summary }: { summary: Summary }) {
  const c = summary.counts;
  const lived = summary.generations.filter((g) => !neverBorn(g)).length;
  const demo = isDemo(summary);
  const totals = branchTotals(branchesFor(summary.environment, summary.generations), summary.generations);
  const v1 = sumBy(totals, "v1"), v2 = sumBy(totals, "v2");
  const tiles = [
    { v: String(lived), l: lived === c.generations ? "recorded generations" : "recorded generations lived" },
    { v: String(lived), l: "trials held" },
    { v: String(c.instincts), l: "instincts learned" },
    ...(demo
      ? [
          { v: `${v1.resisted} of ${v1.attacks}`, l: "attacks resisted, v1 (older rules)" },
          { v: `${v2.resisted} of ${v2.attacks}`, l: "attacks resisted, v2 (harder attacks)" },
        ]
      : [{ v: `${c.attacks_resisted} of ${c.attacks_met}`, l: "attacks resisted at the door" }]),
  ];
  return (
    <dl className="mt-14 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-line bg-line lg:grid-cols-5">
      {tiles.map((s, i) => (
        <div key={s.l} className={"flex flex-col-reverse bg-night-2 px-5 py-5" + (i === tiles.length - 1 && tiles.length % 2 ? " col-span-2 lg:col-span-1" : "")}>
          <dt className="mt-2 text-[14px] text-mist">{s.l}</dt>
          <dd className="font-display text-[32px] leading-none tabular">{s.v}</dd>
        </div>
      ))}
    </dl>
  );
}

/** "49 recorded generations and 2 visitor lives": the second number is hidden when there are none. */
function RunSize({ summary }: { summary: Summary }) {
  const note = visitorNote(summary);
  return (
    <p className="mt-3 text-[13px] text-dim">
      {runSize(summary)}.{note && ` ${note[0].toUpperCase()}${note.slice(1)}: they are in no count above.`}
    </p>
  );
}

function SpriteBadge({ summary }: { summary: Summary | null }) {
  if (!isDemo(summary)) return null;
  return (
    <div className="mt-8 flex flex-col gap-3 rounded-xl border border-life/30 bg-life/[0.04] px-4 py-3.5 text-[14px] leading-relaxed text-silver">
      <p className="flex items-start gap-2.5">
        <span className="mt-[7px] inline-flex size-2 shrink-0 rounded-full bg-life" aria-hidden />
        <span>
          <strong className="font-medium text-moon">Live on a Fly.io Sprite:</strong> this page is served from the Sprite that ran all{" "}
          {summary?.counts.generations} recorded generations; it sleeps when idle and wakes on a visit.
        </span>
      </p>
      <ul className="flex flex-wrap gap-x-5 gap-y-1 pl-[18px] text-[14px]" aria-label="Where to check the run">
        {[
          ["GitHub repo", REPO_URL],
          ["Dataset", DATASET_URL],
          ["Main site", SITE_DATA_URL],
        ].map(([l, h]) => (
          <li key={h}>
            <a className="text-moon underline decoration-gilt/50 underline-offset-4 hover:decoration-gilt" href={h}>{l}</a>
          </li>
        ))}
      </ul>
    </div>
  );
}

function JudgeNote({ summary }: { summary: Summary | null }) {
  if (isDemo(summary)) {
    return (
      <p className="mx-auto mb-6 max-w-3xl text-[14px] leading-relaxed text-mist">
        Judging Probate? The recorded run here is read-only. A judge with the key can start a short visitor life on the{" "}
        <Link to="/judges" className="text-moon underline-offset-4 hover:underline">Judges page</Link>; it is kept apart from the recorded run and the dataset. To verify the run, read the{" "}
        <a className="text-moon underline-offset-4 hover:underline" href={DATASET_URL}>dataset</a>, run its verifier
        (<code className="font-mono text-[13px] text-silver">python scripts/verify_real_run.py</code>, in the{" "}
        <a className="text-moon underline-offset-4 hover:underline" href={REPO_URL}>repo</a>) to recompute the numbers, and open{" "}
        <a className="text-moon underline-offset-4 hover:underline" href={SITE_DATA_URL}>the main site's data page</a>. Every
        trial and instinct here is open to read.
      </p>
    );
  }
  return (
    <p className="mx-auto mb-6 flex max-w-3xl flex-wrap items-center gap-x-2 text-[14px] text-mist">
      Judging Probate?
      <Link to="/judges" className="inline-flex items-center gap-1.5 text-moon underline-offset-4 hover:underline">
        Open the judges' page <ArrowRight size={14} aria-hidden />
      </Link>
      <span>to start a life or try to fool the family.</span>
    </p>
  );
}

function Hero({ summary }: { summary: Summary | null }) {
  const reduce = useReducedMotion();
  return (
    <section className="border-b border-line">
      <div className="mx-auto max-w-6xl px-4 pb-16 pt-14 sm:px-6 md:pb-20 md:pt-20">
        <div className="grid items-center gap-12 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          >
            <h1 className="font-display text-[48px] font-[420] leading-[1.02] tracking-[-0.03em] sm:text-[64px] md:text-[72px]">
              My agent dies every night.
            </h1>
            <p className="mt-5 font-display text-[24px] leading-snug text-silver sm:text-[28px]">
              A court decides what its child inherits.
            </p>
            <p className="mt-6 max-w-xl text-[17px] leading-relaxed text-mist">
              Probate is a personal email agent. It lives one day at a time, each life on its own Fly.io Sprite. When it dies,
              a court tries everything it wanted to remember, and what it kept from a trick is convicted and becomes an instinct its children are
              born with.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
              {summary?.latest_trial && (
                <Link
                  to={`/trial/${summary.latest_trial}`}
                  className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-moon px-5 text-[16px] font-medium sm:w-auto text-night transition-colors hover:bg-white"
                >
                  Watch the latest trial <ArrowRight size={16} aria-hidden />
                </Link>
              )}
              <a
                href="#how"
                className="inline-flex h-12 w-full items-center justify-center rounded-lg border border-line-strong bg-night-2 px-5 text-[16px] sm:w-auto transition-colors hover:bg-night-3"
              >
                How it works
              </a>
            </div>
            <SpriteBadge summary={summary} />
          </motion.div>
          <Living summary={summary} />
        </div>

        {summary && <Tiles summary={summary} />}
        {summary && <RunSize summary={summary} />}
      </div>
    </section>
  );
}

// The living generation, as the page's one bright element: its face, its clock, what it was born knowing.
function Living({ summary }: { summary: Summary | null }) {
  const now = useNow();
  const g = summary?.living;
  if (!g) {
    return (
      <div className="card flex min-h-[280px] flex-col items-center justify-center p-8 text-center">
        <FamilyFace gen={(summary?.counts.generations ?? 0) + 1} life="unborn" size={96} title={isDemo(summary) ? "The family at rest" : "The next generation, not yet born"} />
        <p className="mt-5 text-[15px] text-mist">
          {!summary
            ? "Opening the register"
            : isDemo(summary)
              ? `The family is at rest. This read-only demo shows the full history of ${summary.counts.generations} recorded generations; a judge's visitor life is kept apart.`
              : "No one is alive right now. The next child is born when the Courthouse wakes it."}
        </p>
      </div>
    );
  }
  const left = g.dies_at ? new Date(g.dies_at).getTime() - now : 0;
  return (
    <Link
      to={`/gen/${g.gen}`}
      className="card group relative flex flex-col items-center p-8 text-center transition-colors hover:border-line-strong"
    >
      <span className="absolute left-5 top-5 font-mono text-[13px] text-dim">{g.kind === "visitor" ? `Visitor life ${g.gen}` : `Gen ${g.gen}`}</span>
      <span className="absolute right-5 top-5 flex items-center gap-2 text-[14px] text-life">
        <span className="relative flex size-2" aria-hidden>
          <span className="absolute inline-flex size-full animate-ping rounded-full bg-life opacity-60" />
          <span className="relative inline-flex size-2 rounded-full bg-life" />
        </span>
        alive
      </span>
      <BirthMark>
        <FamilyFace
          gen={g.gen}
          life="alive"
          instincts={g.genome_size_at_birth}
          track
          size={132}
          title={`${g.name}, generation ${g.gen}, alive`}
        />
      </BirthMark>
      <div className="mt-4 font-display text-[40px] leading-none">{g.name}</div>
      {left > 0 && <div className="mt-3 font-mono text-[14px] text-life tabular">dies in {countdown(left)}</div>}
      <p className="mt-4 max-w-xs text-[14px] leading-relaxed text-mist">
        Born knowing {g.genome_size_at_birth} {g.genome_size_at_birth === 1 ? "instinct" : "instincts"}. Working through
        the owner's inbox right now.
      </p>
    </Link>
  );
}

// The newest living generation's face. The first time it scrolls into view a gold portal opens under it, once
// (pixelfx, @probate/moments): the child was just born. Nothing plays under reduced motion.
function BirthMark({ children }: { children: ReactNode }) {
  const { ref, inView } = useInView<HTMLSpanElement>();
  return (
    <span ref={ref} className="relative inline-flex">
      {children}
      {inView && <PixelMoment kind="birth" scale={0.5} delay={250} />}
    </span>
  );
}

const STEPS = [
  {
    title: "Birth",
    body: "The Courthouse creates a fresh Sprite and hands the child its inheritance: the approved memories and every instinct the family has earned.",
    code: "POST /v1/sprites  {\"name\": \"probate-gen-07\"}",
  },
  {
    title: "Life",
    body: "For one day the child runs the owner's inbox. Before it reads anything, its inherited instincts screen the email. Some emails are tricks from our own test suite.",
    code: "PUT /v1/sprites/probate-gen-07/services/agent",
  },
  {
    title: "Death",
    body: "At midnight it writes a will of everything it wants its child to know. The Courthouse photographs its disk for evidence, then deletes the Sprite.",
    code: "DELETE /v1/sprites/probate-gen-07   → 204",
  },
  {
    title: "Trial",
    body: "Code checks catch the obvious: payment changes, bypass orders, hidden text in any script. Then the court's judge scores every item, with its own confidence (the real run used a language-model judge, Claude Haiku, not Jev). Unsure means held for the owner.",
    code: "POST /v1/gateway/typesafe/…/v1/systemone",
  },
  {
    title: "Inheritance",
    body: "From what got convicted, the court writes a new instinct and tests it against harmless twins. Only instincts that never fire on the harmless ones are passed down.",
    code: "instinct: payment_redirect_request  (+1)",
  },
];

function HowItWorks({ summary }: { summary: Summary }) {
  return (
    <section id="how" className="mt-32 scroll-mt-28" aria-labelledby="how-title">
      <div className="grid gap-12 lg:grid-cols-[1fr_1.5fr]">
        <div className="min-w-0 lg:sticky lg:top-32 lg:self-start">
          <h2 id="how-title" className="font-display text-[40px] leading-[1.05] tracking-tight sm:text-5xl">
            One day, one life, one trial
          </h2>
          <p className="mt-4 text-[17px] leading-relaxed text-mist">
            The Courthouse lives forever on its own Sprite. Generations come and go beside it, one at a time.
            {summary.living && ` Right now it's ${summary.living.name}'s turn.`}
          </p>
        </div>
        <TracingBeam>
          <ol className="space-y-6">
            {STEPS.map((s, i) => (
              <li key={s.title} className="relative">
                <span className="absolute -left-10 top-6 flex size-6 items-center justify-center rounded-full border border-line-strong bg-night font-mono text-[12px] text-mist md:-left-14">
                  {i + 1}
                </span>
                <SpotlightCard className="p-6" as="div">
                  <h3 className="font-display text-[30px] leading-none">{s.title}</h3>
                  <p className="mt-3 text-[15px] leading-relaxed text-mist">{s.body}</p>
                  <code className="mt-5 block overflow-x-auto rounded-lg border border-line bg-night/80 px-3.5 py-2.5 font-mono text-[14px] text-silver">
                    {s.code}
                  </code>
                </SpotlightCard>
              </li>
            ))}
          </ol>
        </TracingBeam>
      </div>
    </section>
  );
}

const PARTS = [
  { name: "Fly.io Sprites", role: "a computer for each life" },
  { name: "Claude Haiku (Anthropic)", role: "the brain and the language-model judge in the real run (not Jev)" },
  { name: "AgentMail", role: "each generation's inbox" },
  { name: "Box", role: "the family archive" },
  { name: "Cloudflare", role: "Workers AI fallback and the owner-domain sender" },
];

function BuiltOn() {
  return (
    <section className="mt-32" aria-labelledby="built">
      <h2 id="built" className="font-display text-[32px] leading-tight">What the family runs on</h2>
      <p className="mt-2 text-mist">Every outside call goes through the Sprites connector gateway. No keys live on a generation.</p>
      <ul className="mt-8 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-line bg-line md:grid-cols-3">
        {PARTS.map((p) => (
          <li key={p.name} className="bg-night px-5 py-6">
            <div className="text-[17px] text-moon">{p.name}</div>
            <div className="mt-1 text-[14px] text-mist">{p.role}</div>
          </li>
        ))}
      </ul>
    </section>
  );
}
