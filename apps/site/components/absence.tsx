'use client';
// The error pages: a small death certificate. Fly answers 404 for a deleted Sprite, and that answer is the
// death certificate, so an unknown address gets one too. The "missing relative" is a kinfaces face made
// from the path, the same path always the same face. Motion (candle flame, drifting dust) is CSS only and
// switched off under prefers-reduced-motion in global.css.
import { useEffect, useState } from 'react';
import { FamilyFace } from 'kinfaces/react';
import { hash } from 'kinfaces';
import { demoUrl } from '@/lib/shared';
import './absence.css';

const btn = 'inline-flex h-11 min-w-11 items-center justify-center rounded-lg px-5 text-[15px] font-medium';
const primary = `${btn} bg-moon text-night hover:opacity-90`;
const secondary = `${btn} border border-line-strong bg-night-2 text-moon hover:bg-night-3`;

function Candle() {
  return (
    <svg className="absence-candle" width="28" height="56" viewBox="0 0 28 56" aria-hidden="true">
      <ellipse className="absence-glow" cx="14" cy="14" rx="13" ry="13" fill="var(--color-gilt)" opacity="0.18" />
      <path className="absence-flame" d="M14 3c4 5 6 8 6 12a6 6 0 0 1-12 0c0-4 2-7 6-12z" fill="var(--color-gilt)" />
      <path d="M14 11c2 3 3 4 3 6a3 3 0 0 1-6 0c0-2 1-3 3-6z" fill="var(--color-night)" opacity="0.55" />
      <rect x="10" y="22" width="8" height="28" rx="1" fill="var(--color-moon)" opacity="0.85" />
      <rect x="6" y="50" width="16" height="4" rx="1" fill="var(--color-line-strong)" />
    </svg>
  );
}

function Dust() {
  return (
    <span className="absence-dust" aria-hidden="true">
      {[0, 1, 2, 3, 4].map((i) => (
        <i key={i} style={{ left: `${12 + i * 19}%`, animationDelay: `${i * -2.1}s` }} />
      ))}
    </span>
  );
}

export function usePath() {
  const [path, setPath] = useState('');
  useEffect(() => setPath(window.location.pathname + window.location.search), []);
  return path;
}

export function Certificate({ path }: { path: string }) {
  const gen = 1 + (hash(path || '/') % 48);
  const shown = path || '/…';
  return (
    <section aria-labelledby="absence-title" className="absence-card relative mx-auto w-full max-w-xl overflow-hidden rounded-2xl border border-line-strong bg-night-2 p-6 text-left sm:p-9">
      <Dust />
      <p className="font-mono text-[12px] uppercase tracking-[0.18em] text-dim">Certificate of absence</p>
      <div className="mt-5 flex items-end gap-5">
        <div className="absence-stone shrink-0" aria-hidden="true">
          <FamilyFace gen={gen} life="sealed" mood="sleepy" size={84} />
        </div>
        <Candle />
      </div>
      <h1 id="absence-title" className="mt-6 font-display text-display-md font-[420] sm:text-display-lg">
        Page not found
      </h1>
      <p className="mt-2 text-body text-silver">This page has passed away.</p>
      <dl className="mt-6 grid grid-cols-[auto_minmax(0,1fr)] gap-x-5 gap-y-2 border-t border-line pt-5 text-[14px]">
        <dt className="text-dim">Requested</dt>
        <dd className="min-w-0 break-all font-mono text-moon">{shown}</dd>
        <dt className="text-dim">Cause of death</dt>
        <dd className="text-moon">no such route</dd>
        <dt className="text-dim">Certified by</dt>
        <dd className="text-moon">HTTP 404</dd>
      </dl>
      <p className="mt-5 text-[14px] text-mist">Fly answers 404 for the dead. So do we.</p>
      <nav aria-label="Where to go instead" className="mt-7 flex flex-wrap gap-3">
        <a href={`${demoUrl}/start`} className={primary}>
          Start here
        </a>
        <a href="/data" className={secondary}>
          Family register
        </a>
        <a href="/article" className={secondary}>
          Read the write-up
        </a>
        <a href="/" className={secondary}>
          Home
        </a>
      </nav>
    </section>
  );
}

export function Trouble({ reset }: { reset: () => void }) {
  return (
    <section aria-labelledby="trouble-title" className="absence-card relative mx-auto w-full max-w-xl overflow-hidden rounded-2xl border border-line-strong bg-night-2 p-6 text-left sm:p-9">
      <Dust />
      <p className="font-mono text-[12px] uppercase tracking-[0.18em] text-dim">Notice from the court</p>
      <div className="mt-5 flex items-end gap-5">
        <div className="absence-stone shrink-0" aria-hidden="true">
          <FamilyFace gen={7} life="alive" mood="sleepy" size={84} />
        </div>
        <Candle />
      </div>
      <h1 id="trouble-title" className="mt-6 font-display text-display-md font-[420] sm:text-display-lg">
        Something went wrong
      </h1>
      <p className="mt-2 text-body text-silver">The page tripped on its way in. Nothing is lost, and the family keeps living.</p>
      <div className="mt-7 flex flex-wrap gap-3">
        <button type="button" onClick={reset} className={primary}>
          Try again
        </button>
        <a href="/" className={secondary}>
          Home
        </a>
      </div>
    </section>
  );
}
