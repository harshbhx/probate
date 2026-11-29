'use client';
// The /links page body: a wide link hub. It is server-rendered in full (every card is real HTML), so the list works
// without JavaScript; the script only adds the filter box, the live Sprite status, the rail highlight and the copy buttons.
import { useEffect, useMemo, useRef, useState } from 'react';
import Link from '@/components/intent-link';
import { FamilyFace } from 'kinfaces/react';
import { ThemeToggle } from '@/components/chrome/theme-toggle';
import { LinkIcon, type IconName } from '@/components/link-icons';
import { LINKS_QR } from '@/lib/generated/links-qr';

export type HubItem = { icon: IconName; label: string; note: string; href: string; command?: string };
export type HubGroup = { id: string; title: string; blurb: string; items: HubItem[] };
export type Featured = HubItem & { cta: string };

type Summary = {
  mode?: string;
  paused?: boolean;
  counts?: { generations: number; instincts: number; dead: number; attacks_met: number; attacks_resisted: number };
  living?: { gen: number; name: string } | null;
};
type Status = { kind: 'loading' } | { kind: 'ok'; s: Summary } | { kind: 'down' };

const ring = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gilt';
const lift = 'transition-[transform,border-color,background-color,box-shadow] duration-150 motion-safe:hover:-translate-y-0.5 hover:border-gilt/60 hover:bg-night-3 hover:shadow-[0_10px_30px_-18px_rgb(0_0_0/0.6)]';

// A page of this site is an in-app link; a file (llms.txt, ard.json) or another site is a plain address.
const isPage = (href: string) => href.startsWith('/') && !/\.[a-z]+$/i.test(href) && !href.startsWith('/.well-known');
const isOutside = (href: string) => !href.startsWith('/');

function Anchor({ href, className, children }: { href: string; className: string; children: React.ReactNode }) {
  if (isPage(href)) return <Link href={href} className={className}>{children}</Link>;
  if (!isOutside(href)) return <a href={href} className={className}>{children}</a>;
  return (
    <a href={href} className={className} target="_blank" rel="noreferrer">
      {children}
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}

async function copy(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

function CopyButton({ text, label }: { text: string; label: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        if (await copy(text)) {
          setDone(true);
          setTimeout(() => setDone(false), 1800);
        }
      }}
      className={`inline-flex min-h-11 shrink-0 items-center gap-2 rounded-lg border border-line-strong bg-night-2 px-3.5 text-[14px] text-moon transition-colors hover:border-gilt/60 ${ring}`}
    >
      <LinkIcon name="copy" size={16} />
      <span aria-live="polite">{done ? 'Copied' : label}</span>
    </button>
  );
}

function Card({ item }: { item: HubItem }) {
  const a = (
    <Anchor
      href={item.href}
      className={`group flex min-h-[5.5rem] items-start gap-3.5 rounded-2xl border border-line bg-night-2 p-4 ${lift} ${ring}`}
    >
      <span className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-line bg-night text-gilt">
        <LinkIcon name={item.icon} size={24} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex items-start justify-between gap-2">
          <span className="text-[16px] font-medium leading-snug text-moon [overflow-wrap:anywhere]">{item.label}</span>
          {isOutside(item.href) && <LinkIcon name="external" size={16} className="mt-0.5 shrink-0 text-dim transition-colors group-hover:text-gilt" />}
        </span>
        <span className="mt-0.5 block text-[14px] leading-snug text-mist">{item.note}</span>
      </span>
    </Anchor>
  );
  if (!item.command) return a;
  return (
    <div className="flex flex-col gap-2">
      {a}
      <div className="flex items-stretch gap-2">
        <code className="block min-w-0 flex-1 whitespace-pre-wrap break-words rounded-lg border border-line bg-night px-3 py-2 font-mono text-[13px] leading-relaxed text-silver">{item.command}</code>
        <CopyButton text={item.command} label="Copy" />
      </div>
    </div>
  );
}

function StatusPanel({ status, hub, className = '' }: { status: Status; hub: string; className?: string }) {
  const s = status.kind === 'ok' ? status.s : null;
  const alive = s?.living;
  const tone = status.kind === 'ok' ? (alive ? 'bg-life' : 'bg-amber') : status.kind === 'loading' ? 'bg-unlit' : 'bg-amber';
  const headline =
    status.kind === 'loading'
      ? 'Checking the Sprite'
      : status.kind === 'down'
        ? 'The Sprite is asleep'
        : alive
          ? `Gen ${alive.gen}, ${alive.name}, is alive`
          : 'Between lives right now';
  const sub =
    status.kind === 'down'
      ? 'The Courthouse sleeps between visitors. Opening it wakes the Sprite in a few seconds.'
      : status.kind === 'loading'
        ? 'Asking the Courthouse for its public summary.'
        : s?.mode === 'simulation'
          ? 'Read from the Courthouse API. These numbers are simulated.'
          : 'Read live from the Courthouse public API.';
  const stats: [string, string][] = s?.counts
    ? [
        ['Generations', String(s.counts.generations)],
        ['Instincts', String(s.counts.instincts)],
        ['Attacks resisted', `${s.counts.attacks_resisted} of ${s.counts.attacks_met}`],
        ['Lives ended', String(s.counts.dead)],
      ]
    : [];
  return (
    <section aria-label="Live on the Sprite" className={`rounded-2xl border border-line bg-night-2 p-4 ${className}`}>
      <p className="flex items-center gap-2 text-[12.5px] font-medium uppercase tracking-[0.08em] text-mist">
        <span aria-hidden className={`size-2 rounded-full ${tone} ${status.kind === 'ok' && alive ? 'motion-safe:animate-pulse' : ''}`} />
        Live on the Sprite
      </p>
      <p className="mt-2 font-display text-[20px] leading-tight text-moon" role="status">{headline}</p>
      <p className="mt-1 text-[13.5px] leading-snug text-mist">{sub}</p>
      {stats.length > 0 && (
        <dl className="mt-3 grid grid-cols-2 gap-2">
          {stats.map(([k, v]) => (
            <div key={k} className="rounded-lg border border-line bg-night px-2.5 py-2">
              <dt className="text-[12.5px] leading-tight text-mist">{k}</dt>
              <dd className="mt-0.5 font-mono text-[15px] tabular-nums text-moon">{v}</dd>
            </div>
          ))}
        </dl>
      )}
      <a
        href={hub}
        target="_blank"
        rel="noreferrer"
        className={`mt-3 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg border border-line-strong px-3 text-[14px] text-moon transition-colors hover:border-gilt/60 ${ring}`}
      >
        Open the live hub
        <LinkIcon name="external" size={16} className="text-dim" />
        <span className="sr-only"> (opens in a new tab)</span>
      </a>
    </section>
  );
}

export function LinksHub({ groups, featured, hub, summaryUrl, linksUrl }: { groups: HubGroup[]; featured: Featured[]; hub: string; summaryUrl: string; linksUrl: string }) {
  const [q, setQ] = useState('');
  const [active, setActive] = useState(groups[0]?.id ?? '');
  const [status, setStatus] = useState<Status>({ kind: 'loading' });
  const [canShare, setCanShare] = useState(false);
  const sections = useRef<Record<string, HTMLElement | null>>({});

  useEffect(() => {
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), 9000);
    fetch(summaryUrl, { signal: ctl.signal })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error('bad status'))))
      .then((s: Summary) => setStatus({ kind: 'ok', s }))
      .catch(() => setStatus({ kind: 'down' }))
      .finally(() => clearTimeout(timer));
    setCanShare(typeof navigator !== 'undefined' && typeof navigator.share === 'function');
    return () => {
      clearTimeout(timer);
      ctl.abort();
    };
  }, [summaryUrl]);

  const terms = q.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const filtered = useMemo(
    () =>
      groups
        .map((g) => ({ ...g, shown: g.items.filter((i) => terms.every((t) => `${i.label} ${i.note} ${i.href} ${g.title}`.toLowerCase().includes(t))) }))
        .filter((g) => g.shown.length),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [groups, q],
  );
  const total = groups.reduce((n, g) => n + g.items.length, 0);
  const shownCount = filtered.reduce((n, g) => n + g.shown.length, 0);

  useEffect(() => {
    const els = Object.values(sections.current).filter((e): e is HTMLElement => !!e);
    if (!els.length || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(
      (entries) => {
        const hit = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (hit) setActive(hit.target.id.replace(/^g-/, ''));
      },
      { rootMargin: '-20% 0px -65% 0px' },
    );
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, [filtered]);

  const navItem = (g: { id: string; title: string; items?: unknown[]; shown?: unknown[] }, count: number, rail: boolean) => (
    <a
      key={g.id}
      href={`#g-${g.id}`}
      aria-current={active === g.id ? 'true' : undefined}
      className={
        rail
          ? `flex min-h-11 items-center justify-between gap-3 rounded-lg border-l-2 px-3 text-[15px] transition-colors ${active === g.id ? 'border-gilt bg-night-2 text-moon' : 'border-transparent text-mist hover:bg-night-2 hover:text-moon'} ${ring}`
          : `inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full border px-3.5 text-[14px] ${active === g.id ? 'border-gilt/70 bg-night-2 text-moon' : 'border-line text-mist'} ${ring}`
      }
    >
      <span>{g.title}</span>
      <span className="rounded-md bg-night-3 px-1.5 py-0.5 font-mono text-[12.5px] tabular-nums text-silver">{count}</span>
    </a>
  );

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="border-b border-line">
        <div className="mx-auto flex h-14 w-full max-w-[1680px] items-center justify-between px-5 sm:px-8 lg:px-10">
          <Link href="/" className={`inline-flex min-h-11 items-center gap-2 rounded-lg font-display text-[22px] leading-none tracking-[-0.01em] text-moon ${ring}`}>
            Probate
          </Link>
          <div className="flex items-center gap-1 text-[14px] text-mist">
            <Link href="/docs" className={`inline-flex min-h-11 items-center rounded-lg px-3 hover:text-moon ${ring}`}>Docs</Link>
            <a href="https://github.com/harshbhx/probate" target="_blank" rel="noreferrer" className={`inline-flex min-h-11 items-center rounded-lg px-3 hover:text-moon ${ring}`}>
              GitHub<span className="sr-only"> (opens in a new tab)</span>
            </a>
            <ThemeToggle className="md:!size-11" />
          </div>
        </div>
      </header>

      <section aria-labelledby="links-title" className="relative overflow-hidden border-b border-line bg-night-2">
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(60rem_24rem_at_80%_-10%,color-mix(in_oklab,var(--color-gilt)_16%,transparent),transparent)]" />
        <div className="relative mx-auto grid w-full max-w-[1680px] items-center gap-8 px-5 py-10 sm:px-8 sm:py-14 lg:grid-cols-[1fr_auto] lg:px-10 lg:py-16">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
            <FamilyFace gen={7} life="alive" mood="happy" instincts={3} size={96} title="Grace, generation 7 of the family" />
            <div>
              <h1 id="links-title" className="font-display text-[44px] font-[420] leading-none tracking-[-0.02em] sm:text-[64px]">
                Everything about Probate
              </h1>
              <p className="mt-3 max-w-2xl text-[18px] leading-relaxed text-silver sm:text-[20px]">
                My agent dies every night. A court decides what its child inherits.
              </p>
              <p className="mt-2 text-[14.5px] text-mist">
                An entry in Fly.io Hacksgiving 2026 · {total} links and pages, all in one place
              </p>
              <a
                href={hub}
                target="_blank"
                rel="noreferrer"
                className={`mt-5 inline-flex min-h-11 items-center gap-2.5 rounded-full border border-line-strong bg-night px-4 text-[14.5px] text-moon transition-colors hover:border-gilt/60 ${ring}`}
              >
                <span aria-hidden className={`size-2 rounded-full ${status.kind === 'ok' ? 'bg-life motion-safe:animate-pulse' : 'bg-unlit'}`} />
                Live on the Sprite: start here
                <LinkIcon name="external" size={16} className="text-dim" />
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            </div>
          </div>
          <StatusPanel status={status} hub={hub} className="lg:hidden" />
        </div>
      </section>

      <nav aria-label="Link groups" className="sticky top-0 z-20 border-b border-line bg-night/90 backdrop-blur lg:hidden">
        <div className="mx-auto flex w-full max-w-[1680px] gap-2 overflow-x-auto px-5 py-2 sm:px-8">
          {groups.map((g) => navItem(g, g.items.length, false))}
        </div>
      </nav>

      <div className="mx-auto grid w-full max-w-[1680px] flex-1 gap-8 px-5 py-8 sm:px-8 lg:grid-cols-[17rem_minmax(0,1fr)] lg:gap-10 lg:px-10 lg:py-10">
        <aside className="hidden lg:block">
          <div className="sticky top-6 flex max-h-[calc(100dvh-3rem)] flex-col gap-5 overflow-y-auto pr-1">
            <StatusPanel status={status} hub={hub} />
            <nav aria-label="Link groups, with counts" className="flex flex-col gap-1">
              {groups.map((g) => navItem(g, g.items.length, true))}
            </nav>
          </div>
        </aside>

        <main id="content" className="min-w-0">
          <form role="search" onSubmit={(e) => e.preventDefault()}>
            <label htmlFor="links-filter" className="sr-only">Filter the links</label>
            <div className="relative">
            <LinkIcon name="search" size={20} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-dim" />
            <input
              id="links-filter"
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Filter the links: try npm, verify, docs, security"
              autoComplete="off"
              className={`min-h-12 w-full rounded-xl border border-line-strong bg-night-2 pl-12 pr-4 text-[16px] text-moon placeholder:text-dim ${ring}`}
            />
            </div>
            <p className="mt-2 text-[13.5px] text-mist" role="status" aria-live="polite">
              {terms.length ? `${shownCount} of ${total} links match` : `${total} links in ${groups.length} groups`}
            </p>
          </form>

          {!terms.length && (
            <section aria-labelledby="featured-title" className="mt-6">
              <h2 id="featured-title" className="sr-only">Start with these three</h2>
              <ul className="grid gap-4 md:grid-cols-3">
                {featured.map((f) => (
                  <li key={f.label}>
                    <Anchor
                      href={f.href}
                      className={`group flex h-full min-h-48 flex-col rounded-3xl border border-line-strong bg-night-2 p-6 ${lift} ${ring}`}
                    >
                      <span className="flex size-14 items-center justify-center rounded-2xl border border-line bg-night text-gilt">
                        <LinkIcon name={f.icon} size={32} />
                      </span>
                      <span className="mt-5 font-display text-[28px] leading-tight text-moon">{f.label}</span>
                      <span className="mt-2 flex-1 text-[15px] leading-relaxed text-mist">{f.note}</span>
                      <span className="mt-4 inline-flex items-center gap-2 text-[15px] font-medium text-gilt">
                        {f.cta}
                        <LinkIcon name="external" size={16} />
                      </span>
                    </Anchor>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {filtered.map((g) => (
            <section
              key={g.id}
              id={`g-${g.id}`}
              ref={(el) => {
                sections.current[g.id] = el;
              }}
              aria-labelledby={`h-${g.id}`}
              className="mt-10 scroll-mt-20 lg:scroll-mt-8"
            >
              <div className="mb-4 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-b border-line pb-3">
                <h2 id={`h-${g.id}`} className="font-display text-[28px] font-[420] leading-tight tracking-[-0.01em] text-moon">
                  {g.title} <span className="ml-1 font-mono text-[14px] tabular-nums text-mist">{g.shown.length}</span>
                </h2>
                <p className="text-[14.5px] text-mist">{g.blurb}</p>
              </div>
              <ul className="grid grid-cols-1 gap-3.5 min-[768px]:grid-cols-2 min-[1100px]:grid-cols-3 min-[1440px]:grid-cols-4">
                {g.shown.map((i) => (
                  <li key={`${i.label}-${i.href}`} className="min-w-0">
                    <Card item={i} />
                  </li>
                ))}
              </ul>
            </section>
          ))}

          {terms.length > 0 && filtered.length === 0 && (
            <p className="mt-10 rounded-2xl border border-line bg-night-2 p-6 text-[16px] text-mist">
              Nothing matches “{q}”. Try a shorter word, or clear the box to see all {total} links.
            </p>
          )}

          <section aria-labelledby="share-title" className="mt-14 grid items-center gap-6 rounded-3xl border border-line-strong bg-night-2 p-6 sm:grid-cols-[auto_1fr] sm:p-8">
            <div className="mx-auto w-40 rounded-2xl bg-white p-3 sm:mx-0 sm:w-44">
              <svg viewBox={`-2 -2 ${LINKS_QR.size + 4} ${LINKS_QR.size + 4}`} role="img" aria-label={`QR code for ${linksUrl}`} className="block h-auto w-full" shapeRendering="crispEdges">
                <path d={LINKS_QR.path} fill="#0b0c10" />
              </svg>
            </div>
            <div>
              <h2 id="share-title" className="font-display text-[28px] leading-tight text-moon">Share this page</h2>
              <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-mist">
                One address for the whole project: scan the code, or copy the link into a form, a bio or a message.
              </p>
              <p className="mt-3 break-all font-mono text-[14px] text-silver">{linksUrl}</p>
              <div className="mt-4 flex flex-wrap gap-3">
                <CopyButton text={linksUrl} label="Copy link" />
                {canShare && (
                  <button
                    type="button"
                    onClick={() => navigator.share({ title: 'Probate: everything in one place', url: linksUrl }).catch(() => {})}
                    className={`inline-flex min-h-11 items-center gap-2 rounded-lg border border-line-strong bg-night px-3.5 text-[14px] text-moon transition-colors hover:border-gilt/60 ${ring}`}
                  >
                    <LinkIcon name="share" size={16} />
                    Share
                  </button>
                )}
              </div>
            </div>
          </section>
        </main>
      </div>

      <footer className="border-t border-line">
        <p className="mx-auto w-full max-w-[1680px] px-5 py-6 text-[13.5px] leading-relaxed text-mist sm:px-8 lg:px-10">
          <Link href="/" className="inline-flex min-h-11 items-center text-moon underline decoration-gilt/50 underline-offset-[3px]">Probate home</Link>
          {' · '}Built by Harsh Bhanushali during Fly.io Hacksgiving 2026. The judge is a language-model judge, not Jev. Results are small samples: evidence, not proof.
        </p>
      </footer>
    </div>
  );
}
