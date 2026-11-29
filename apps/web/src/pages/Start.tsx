import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  Accessibility, ArrowUpRight, BookOpen, Braces, Check, Code2, Container, Copy, Database, FileDown, FileText, Film, FlaskConical,
  Gavel, Globe, Library, ListChecks, LockKeyhole, NotebookPen, Package, Play, Plug, Quote, Radio, Rocket, ShieldCheck, Table2, Tag, Terminal,
  type LucideIcon,
} from "lucide-react";
import { Seal } from "../components/ui/Seal";
import { Skeleton } from "../components/ui/States";
import { useTitle } from "../lib/hooks";
import { cx } from "../lib/format";
import { familyState, startFacts, type StartFacts } from "../lib/startStatus";
import {
  absolute, FOOTER_NOTE, GROUPS, HUB_URL, isInternal, LINKS_JSON_PATH, PRIMARY, type IconName, type StartLink,
} from "../lib/startLinks";
import { HUB_QR } from "../generated/hubQr";

const ICONS: Record<IconName, LucideIcon> = {
  film: Film, article: FileText, data: Table2, sheet: FileDown, access: Accessibility, live: Radio, judges: Gavel, terminal: Terminal,
  colab: NotebookPen, codespaces: Code2, dataset: Database, verify: ShieldCheck, collection: Library, suite: FlaskConical, space: Rocket,
  package: Package, mcp: Plug, apify: Globe, docker: Container, code: Code2, release: Tag, docs: BookOpen, gavel: Gavel,
  security: LockKeyhole, cite: Quote, changelog: ListChecks,
};

/** The two public answers. A slow first request (a cold Sprite) shows "waking", never an error; it retries quietly. */
function useSpriteStatus() {
  const [facts, setFacts] = useState<StartFacts | null>(null);
  const [slow, setSlow] = useState(false);
  const running = !!facts?.life?.running;

  const load = useCallback(async () => {
    const get = async (path: string) => {
      const r = await fetch(path, { cache: "no-store", signal: AbortSignal.timeout(20000) });
      if (!r.ok) throw new Error(String(r.status));
      return r.json();
    };
    try {
      const [summary, play] = await Promise.all([get("/api/summary"), get("/api/play/status").catch(() => null)]);
      const f = startFacts(summary, play);
      if (f) setFacts(f);
    } catch {
      /* still waking, or offline: the strip keeps saying so and we try again */
    }
  }, []);

  useEffect(() => {
    const t = setTimeout(() => setSlow(true), 2500);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    void load();
    const id = setInterval(() => {
      if (!document.hidden) void load();
    }, facts ? (running ? 3000 : 15000) : 4000);
    return () => clearInterval(id);
  }, [load, facts, running]);

  return { facts, waking: !facts && slow };
}

function SpriteStrip() {
  const { facts, waking } = useSpriteStatus();
  const state = facts ? familyState(facts.life) : "";
  return (
    <div
      className="card mx-auto mt-9 flex max-w-3xl flex-col gap-3 p-4 sm:p-5 md:flex-row md:items-center md:gap-6"
      role="status"
      aria-live="polite"
      aria-busy={!facts}
      data-testid="sprite-strip"
      data-state={facts ? "warm" : waking ? "waking" : "loading"}
    >
      <div className="flex items-center gap-3">
        <span
          aria-hidden
          className={cx(
            "inline-block size-2.5 shrink-0 rounded-full",
            facts ? "bg-life motion-safe:animate-pulse-life" : "bg-amber motion-safe:animate-pulse",
          )}
        />
        <span className="text-[15px] font-medium text-moon">{facts ? "Running on a Fly Sprite" : "Waking the Sprite (about 10 seconds)..."}</span>
      </div>
      {facts ? (
        <dl className="grid flex-1 grid-cols-3 gap-x-4 gap-y-1 text-[13.5px] md:ml-2 md:border-l md:border-line md:pl-6">
          <Fact term="recorded generations" value={String(facts.generations)} />
          <Fact term="instincts" value={String(facts.instincts)} />
          <Fact term="the family" value={state} wide />
        </dl>
      ) : (
        <div className="flex flex-1 gap-3 md:ml-2 md:border-l md:border-line md:pl-6" aria-hidden>
          <Skeleton className="h-10 w-24 !bg-night-4" />
          <Skeleton className="h-10 w-20 !bg-night-4" />
          <Skeleton className="h-10 flex-1 !bg-night-4" />
        </div>
      )}
    </div>
  );
}

function Fact({ term, value, wide }: { term: string; value: string; wide?: boolean }) {
  return (
    <div className={cx("min-w-0", wide && "col-span-3 mt-1 md:col-span-1 md:mt-0 md:flex-1")}>
      <dd className="text-[15px] leading-snug text-moon [font-variant-numeric:tabular-nums]">{value}</dd>
      <dt className="text-dim">{term}</dt>
    </div>
  );
}

/** Copies text; falls back to a hidden textarea where the clipboard API is blocked. Returns whether it worked. */
async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand("copy");
      ta.remove();
      return ok;
    } catch {
      return false;
    }
  }
}

function CopyButton({ text, label, name, className }: { text: string; label: string; name: string; className?: string }) {
  const [done, setDone] = useState<"idle" | "ok" | "fail">("idle");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);
  return (
    <button
      type="button"
      aria-label={done === "idle" ? name : done === "ok" ? "Copied" : "Copy failed, select the text and copy it"}
      onClick={async () => {
        setDone((await copyText(text)) ? "ok" : "fail");
        if (timer.current) clearTimeout(timer.current);
        timer.current = setTimeout(() => setDone("idle"), 1800);
      }}
      className={cx(
        "inline-flex min-h-11 items-center gap-2 rounded-lg border border-line-strong px-3.5 text-[14px] text-silver transition-colors",
        "hover:border-gilt/50 hover:text-moon focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gilt",
        className,
      )}
    >
      {done === "ok" ? <Check size={15} aria-hidden className="text-life" /> : <Copy size={15} aria-hidden />}
      {done === "ok" ? "Copied" : done === "fail" ? "Copy failed" : label}
    </button>
  );
}

function OpenLink({ link, className, children }: { link: StartLink; className: string; children: React.ReactNode }) {
  const label = `${link.open ?? "Open"}: ${link.title}`;
  return isInternal(link.href) ? (
    <Link to={link.href} className={className} aria-label={label}>{children}</Link>
  ) : (
    <a href={link.href} className={className} target="_blank" rel="noopener noreferrer" aria-label={`${label} (opens in a new tab)`}>{children}</a>
  );
}

const FOCUS = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gilt";

function PrimaryAction({ link, first }: { link: StartLink; first?: boolean }) {
  const Icon = ICONS[link.icon];
  const label = `${link.title}: ${link.note}`;
  const cls = cx(
    "group flex min-h-36 flex-col justify-between rounded-2xl border p-5 transition-[transform,border-color,background-color] duration-200 sm:p-6",
    "motion-safe:hover:-translate-y-0.5",
    first ? "border-transparent bg-moon text-night hover:bg-white" : "border-line-strong bg-night-3 text-moon hover:border-gilt/60 hover:bg-night-4",
    FOCUS,
  );
  const inner = (
    <>
      <span className="flex items-center justify-between">
        <span className={cx("flex size-11 items-center justify-center rounded-xl", first ? "bg-night text-moon" : "border border-line-strong bg-night text-gilt")}>
          <Icon size={20} aria-hidden />
        </span>
        <ArrowUpRight size={20} aria-hidden className={first ? "text-night/70" : "text-dim transition-colors group-hover:text-gilt"} />
      </span>
      <span className="mt-6 block">
        <span className="block font-display text-[26px] leading-tight tracking-[-0.01em]">{link.title}</span>
        <span className={cx("mt-1.5 block min-h-[2.6em] text-[14.5px] leading-snug", first ? "text-night/75" : "text-mist")}>{link.note}</span>
      </span>
    </>
  );
  return isInternal(link.href) ? (
    <Link to={link.href} className={cls} aria-label={label}>{inner}</Link>
  ) : (
    <a href={link.href} className={cls} target="_blank" rel="noopener noreferrer" aria-label={`${label} (opens in a new tab)`}>{inner}</a>
  );
}

function LinkCard({ link }: { link: StartLink }) {
  const Icon = ICONS[link.icon];
  const full = absolute(link.href);
  const btn = cx(
    "inline-flex min-h-11 items-center gap-1.5 rounded-lg bg-night-4 px-3.5 text-[14px] text-moon transition-colors hover:bg-line-strong",
    FOCUS,
  );
  return (
    <li className="flex">
      <article
        className={cx(
          "card flex w-full flex-col p-5 transition-[transform,border-color,background-color] duration-200",
          "motion-safe:hover:-translate-y-0.5 hover:border-line-strong hover:bg-night-3",
        )}
      >
        <div className="flex items-start gap-3.5">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-line-strong bg-night text-gilt">
            <Icon size={18} aria-hidden />
          </span>
          <div className="min-w-0">
            <h3 className="text-[16px] font-medium leading-snug text-moon">{link.title}</h3>
            <p className="mt-1 text-[14px] leading-snug text-mist">{link.note}</p>
          </div>
        </div>
        {link.command && (
          <pre className="mt-4 rounded-lg border border-line bg-night px-3 py-2.5 font-mono text-[12.5px] leading-relaxed text-silver">
            <code>{link.command}</code>
          </pre>
        )}
        <div className="mt-auto flex flex-wrap gap-2 pt-5">
          {link.command ? (
            <CopyButton text={link.command} label="Copy command" name={`Copy command: ${link.title}`} />
          ) : (
            <CopyButton text={full} label="Copy link" name={`Copy link to ${link.title}`} />
          )}
          <OpenLink link={link} className={btn}>
            {link.open ?? "Open"}
            <ArrowUpRight size={15} aria-hidden />
          </OpenLink>
        </div>
      </article>
    </li>
  );
}

function ShareStrip() {
  const pad = 3;
  const box = HUB_QR.size + pad * 2;
  return (
    <section aria-labelledby="share-h" className="mt-20">
      <div className="card flex flex-col gap-7 p-6 sm:p-8 md:flex-row md:items-center md:gap-10">
        <svg
          role="img"
          aria-label={`QR code for ${HUB_URL}`}
          viewBox={`0 0 ${box} ${box}`}
          className="size-40 shrink-0 rounded-xl bg-moon"
          shapeRendering="crispEdges"
        >
          <rect width={box} height={box} fill="#edeff3" />
          <path transform={`translate(${pad} ${pad})`} d={HUB_QR.path} fill="#08090c" />
        </svg>
        <div className="min-w-0">
          <h2 id="share-h" className="font-display text-[28px] leading-tight tracking-[-0.01em]">Share this page</h2>
          <p className="mt-2 max-w-prose text-[15px] leading-relaxed text-mist">
            One address for everything above. Scan it, copy it, or hand the list to a script.
          </p>
          <p className="mt-3 font-mono text-[13px] text-silver [overflow-wrap:anywhere]">{HUB_URL}</p>
          <div className="mt-5 flex flex-wrap gap-2.5">
            <CopyButton text={HUB_URL} label="Copy hub link" name="Copy hub link" className="bg-moon !text-night hover:!border-transparent hover:bg-white" />
            <a
              href={LINKS_JSON_PATH}
              className={cx("inline-flex min-h-11 items-center gap-2 rounded-lg border border-line-strong px-3.5 text-[14px] text-silver hover:border-gilt/50 hover:text-moon", FOCUS)}
            >
              <Braces size={15} aria-hidden /> links.json
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

export function Start() {
  useTitle("Start here");
  const [first, ...rest] = PRIMARY;
  return (
    <main id="main" className="mx-auto max-w-6xl px-4 pb-28 pt-12 sm:px-6 md:pt-20">
      <header className="text-center">
        <p className="inline-flex items-center gap-2 text-[13.5px] text-mist">
          <Seal size={18} /> Fly.io Hacksgiving 2026
        </p>
        <h1 className="mx-auto mt-5 max-w-3xl font-display text-[44px] font-[420] leading-[1.04] tracking-[-0.025em] sm:text-[64px]">
          Probate: start here
        </h1>
        <p className="mx-auto mt-5 max-w-xl text-[17px] leading-relaxed text-silver">
          My agent dies every night. A court decides what its child inherits. Every important link is on this page.
        </p>
        <SpriteStrip />
      </header>

      <section aria-label="Three ways to begin" className="mt-12 grid gap-3.5 md:grid-cols-3 md:gap-4">
        <PrimaryAction link={first} first />
        {rest.map((l) => (
          <PrimaryAction key={l.id} link={l} />
        ))}
      </section>

      {GROUPS.map((g) => (
        <section key={g.id} aria-labelledby={`g-${g.id}`} className="mt-16">
          <h2 id={`g-${g.id}`} className="mb-5 flex items-center gap-3 text-[13px] font-medium uppercase tracking-[0.12em] text-mist">
            <Play size={10} aria-hidden className="text-gilt" fill="currentColor" />
            {g.title}
          </h2>
          <ul className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-4">
            {g.links.map((l) => (
              <LinkCard key={l.id} link={l} />
            ))}
          </ul>
        </section>
      ))}

      <ShareStrip />

      <p className="mx-auto mt-14 max-w-2xl text-center text-[14px] leading-relaxed text-dim">{FOOTER_NOTE}</p>
    </main>
  );
}
