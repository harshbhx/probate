'use client';
// The article's contents: a sticky list on wide screens, a collapsible one on phones. A scroll-spy marks the section
// being read (one IntersectionObserver, no scroll handler) and a small figure of the family grows with the reader:
// the face you see is the generation whose number matches how far through the article you are.
import { useEffect, useState } from 'react';
import { FamilyFace } from 'kinfaces/react';

export type TocItem = { id: string; title: string };

function useSpy(items: TocItem[]) {
  const [active, setActive] = useState(items[0]?.id ?? '');
  useEffect(() => {
    const els = items.map((i) => document.getElementById(i.id)).filter((e): e is HTMLElement => !!e);
    if (!els.length || !('IntersectionObserver' in window)) return;
    const seen = new Map<string, boolean>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) seen.set(e.target.id, e.isIntersecting);
        // The last heading that has crossed the upper third of the screen is the one being read.
        const above = els.filter((el) => el.getBoundingClientRect().top < window.innerHeight * 0.35);
        const cur = above[above.length - 1] ?? els[0];
        setActive(cur.id);
      },
      { rootMargin: '0px 0px -65% 0px', threshold: [0, 1] },
    );
    els.forEach((el) => io.observe(el));
    const onScroll = () => {
      const above = els.filter((el) => el.getBoundingClientRect().top < window.innerHeight * 0.35);
      setActive((above[above.length - 1] ?? els[0]).id);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => {
      io.disconnect();
      window.removeEventListener('scroll', onScroll);
    };
  }, [items]);
  return active;
}

function List({ items, active, onPick }: { items: TocItem[]; active: string; onPick?: () => void }) {
  return (
    <ol className="grid gap-0.5 border-l border-line">
      {items.map((t, i) => {
        const on = t.id === active;
        return (
          <li key={t.id}>
            <a
              href={`#${t.id}`}
              onClick={onPick}
              aria-current={on ? 'location' : undefined}
              className={`-ml-px flex min-h-9 items-baseline gap-3 border-l py-1.5 pl-4 text-[14px] leading-snug transition-colors ${
                on ? 'border-gilt text-moon' : 'border-transparent text-mist hover:border-line-strong hover:text-moon'
              }`}
            >
              <span className={`font-mono text-[11px] tabular-nums ${on ? 'text-gilt' : 'text-dim'}`}>{String(i + 1).padStart(2, '0')}</span>
              <span>{t.title}</span>
            </a>
          </li>
        );
      })}
    </ol>
  );
}

function Grower({ index, total }: { index: number; total: number }) {
  const gen = 1 + Math.round((index / Math.max(1, total - 1)) * 48);
  return (
    <div className="flex items-center gap-3">
      <FamilyFace gen={gen} life="alive" mood="idle" instincts={Math.min(6, Math.round(index / 2))} size={36} />
      <p className="text-[12.5px] leading-tight text-mist">
        <span className="block font-mono text-[11px] uppercase tracking-[0.12em] text-dim">Generation</span>
        <span className="tabular text-silver">{gen} of 49</span>
      </p>
    </div>
  );
}

export function ArticleNavMobile({ items }: { items: TocItem[] }) {
  const active = useSpy(items);
  const [open, setOpen] = useState(false);
  const current = items.find((i) => i.id === active) ?? items[0];
  return (
    <>
      {/* Phones and tablets: a bar under the header that opens the list. */}
      <nav aria-label="In this article" className="sticky top-[4.5rem] z-30 -mx-5 mb-8 mt-10 border-y border-line bg-night/90 px-5 backdrop-blur-xl sm:-mx-6 sm:px-6 lg:hidden print:hidden">
        <button
          type="button"
          aria-expanded={open}
          aria-controls="toc-mobile"
          onClick={() => setOpen((o) => !o)}
          className="flex min-h-12 w-full items-center gap-3 text-left text-[14px]"
        >
          <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-dim">Contents</span>
          <span className="min-w-0 flex-1 truncate text-silver">{current?.title}</span>
          <svg aria-hidden width="14" height="14" viewBox="0 0 14 14" className={`shrink-0 text-mist transition-transform ${open ? 'rotate-180' : ''}`}>
            <path d="M2 5l5 5 5-5" fill="none" stroke="currentColor" strokeWidth="1.6" />
          </svg>
        </button>
        {open && (
          <div id="toc-mobile" className="max-h-[60vh] overflow-y-auto pb-4">
            <List items={items} active={active} onPick={() => setOpen(false)} />
          </div>
        )}
      </nav>
    </>
  );
}

export function ArticleNavDesktop({ items }: { items: TocItem[] }) {
  const active = useSpy(items);
  const index = Math.max(0, items.findIndex((i) => i.id === active));
  return (
    <>
      {/* Wide screens: sticky beside the text. */}
      <div className="hidden lg:block print:hidden">
        <nav aria-label="In this article" className="sticky top-28">
          <Grower index={index} total={items.length} />
          <p className="mb-3 mt-6 font-mono text-[11px] uppercase tracking-[0.12em] text-dim">In this article</p>
          <List items={items} active={active} />
        </nav>
      </div>
    </>
  );
}
