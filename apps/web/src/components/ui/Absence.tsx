// The error pages: a small death certificate (see lib/absence.ts). The "missing relative" is a kinfaces face
// made from the path, so the same address always gets the same face. The candle and the dust are CSS and stop
// under prefers-reduced-motion.
import { Link, useLocation } from "react-router-dom";
import { FamilyFace } from "kinfaces/react";
import { hash } from "kinfaces";
import { certificate, SITE_URL } from "../../lib/absence";
import "./absence.css";

const btn = "inline-flex h-11 min-w-11 items-center justify-center rounded-lg px-5 text-[15px] font-medium";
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

const card = "absence-card relative mx-auto w-full max-w-xl overflow-hidden rounded-2xl border border-line-strong bg-night-2 p-6 text-left sm:p-9";

/** The "not found" page inside the app, for an unknown route or a generation that never lived. */
export function NotFoundCertificate({ path }: { path?: string }) {
  const here = useLocation().pathname;
  const c = certificate(path ?? here);
  const gen = 1 + (hash(c.requested) % 48);
  return (
    <section aria-labelledby="absence-title" className={card}>
      <Dust />
      <p className="font-mono text-[12px] uppercase tracking-[0.18em] text-dim">Certificate of absence</p>
      <div className="mt-5 flex items-end gap-5">
        <div className="absence-stone shrink-0" aria-hidden="true">
          <FamilyFace gen={gen} life="sealed" mood="sleepy" size={84} />
        </div>
        <Candle />
      </div>
      <h1 id="absence-title" className="mt-6 font-display text-4xl sm:text-5xl">
        {c.title}
      </h1>
      <p className="mt-2 text-[18px] text-silver">{c.line}</p>
      <dl className="mt-6 grid grid-cols-[auto_minmax(0,1fr)] gap-x-5 gap-y-2 border-t border-line pt-5 text-[14px]">
        <dt className="text-dim">Requested</dt>
        <dd className="min-w-0 break-all font-mono text-moon">{c.requested}</dd>
        <dt className="text-dim">Cause of death</dt>
        <dd className="text-moon">{c.cause}</dd>
        <dt className="text-dim">Certified by</dt>
        <dd className="text-moon">{c.certifiedBy}</dd>
      </dl>
      <p className="mt-5 text-[14px] text-mist">{c.footnote}</p>
      <nav aria-label="Where to go instead" className="mt-7 flex flex-wrap gap-3">
        <a href="/start" className={primary}>
          Start here
        </a>
        <Link to="/" className={secondary}>
          Family register
        </Link>
        <a href={`${SITE_URL}/article`} className={secondary}>
          Read the write-up
        </a>
        <a href={SITE_URL} className={secondary}>
          Home
        </a>
      </nav>
    </section>
  );
}

/** "Something went wrong": calm, with a retry button. */
export function TroubleCard({ onRetry }: { onRetry?: () => void }) {
  return (
    <section aria-labelledby="trouble-title" className={card}>
      <Dust />
      <p className="font-mono text-[12px] uppercase tracking-[0.18em] text-dim">Notice from the court</p>
      <div className="mt-5 flex items-end gap-5">
        <div className="absence-stone shrink-0" aria-hidden="true">
          <FamilyFace gen={7} life="alive" mood="sleepy" size={84} />
        </div>
        <Candle />
      </div>
      <h1 id="trouble-title" className="mt-6 font-display text-4xl sm:text-5xl">
        Something went wrong
      </h1>
      <p className="mt-2 text-[18px] text-silver">The Courthouse tripped. Nothing is lost, and the family keeps living.</p>
      <div className="mt-7 flex flex-wrap gap-3">
        <button type="button" onClick={onRetry ?? (() => window.location.reload())} className={primary}>
          Try again
        </button>
        <Link to="/" className={secondary}>
          Family register
        </Link>
      </div>
    </section>
  );
}
