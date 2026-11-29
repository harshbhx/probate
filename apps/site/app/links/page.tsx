// /links: every Probate link on one phone-sized page, for a bio, a QR code or the submission form.
// A link whose address isn't set yet (live site, video, write-up, post) is left out rather than shown broken.
import type { Metadata } from 'next';
import { ArrowUpRight } from 'lucide-react';
import { FamilyFace } from 'kinfaces/react';
import Link from '@/components/intent-link';
import { appName, pageSpeedUrl } from '@/lib/shared';
import { HUB, linkGroups, type Item } from '@/lib/links';

export const metadata: Metadata = {
  title: 'Links',
  description: 'Every Probate link in one place: the film, the write-up, the live family, the verifiers, the packages, the code and the open datasets.',
};

function Row({ icon: Icon, label, note, href, command }: Item) {
  const external = !href.startsWith('/');
  const cls =
    'group flex min-h-16 items-center gap-3.5 rounded-xl border border-line bg-night-2 px-4 py-3 transition-colors hover:border-gilt/60 hover:bg-night-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gilt';
  const inner = (
    <>
      <span className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-line bg-night text-gilt">
        <Icon size={17} aria-hidden />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[16px] leading-snug text-moon">{label}</span>
        <span className="block text-[13.5px] leading-snug text-mist">{note}</span>
      </span>
      <ArrowUpRight size={16} aria-hidden className="shrink-0 text-dim transition-colors group-hover:text-gilt" />
    </>
  );
  const link = external ? (
    <a href={href} className={cls} {...(href.startsWith('mailto:') ? {} : { target: '_blank', rel: 'noreferrer' })}>
      {inner}
      {!href.startsWith('mailto:') && <span className="sr-only"> (opens in a new tab)</span>}
    </a>
  ) : (
    <Link href={href} className={cls}>
      {inner}
    </Link>
  );
  if (!command) return link;
  return (
    <div className="flex flex-col gap-1.5">
      {link}
      <code className="block whitespace-pre-wrap break-words rounded-lg border border-line bg-night px-3 py-2 font-mono text-[12.5px] leading-relaxed text-silver">{command}</code>
    </div>
  );
}

export default function LinksPage() {
  return (
    <main id="content" className="mx-auto w-full max-w-[34rem] flex-1 px-5 pb-16 pt-12 sm:pt-16">
      <header className="flex flex-col items-center text-center">
        <FamilyFace gen={7} life="alive" mood="happy" instincts={3} size={76} title="Grace, generation 7 of the family" />
        <h1 className="mt-4 font-display text-[40px] font-[420] leading-none tracking-[-0.02em]">{appName}</h1>
        <p className="mt-3 max-w-sm text-[16px] leading-relaxed text-silver">
          My agent dies every night. A court decides what its child inherits.
        </p>
        <p className="mt-2 text-[13.5px] text-dim">An entry in Fly.io Hacksgiving 2026</p>
        <a
          href={HUB}
          className="mt-5 inline-flex min-h-11 items-center gap-2.5 rounded-full border border-line-strong bg-night-2 px-4 text-[14px] text-moon transition-colors hover:border-gilt/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gilt"
        >
          <span aria-hidden className="size-2 rounded-full bg-life motion-safe:animate-pulse" />
          Live on the Sprite: start here
          <ArrowUpRight size={15} aria-hidden className="text-dim" />
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      </header>

      {linkGroups().map((g) => {
        const items = g.items;
        const id = `links-${g.title.toLowerCase().replace(/\s+/g, '-')}`;
        return (
          <section key={g.title} aria-labelledby={id} className="mt-9">
            <h2 id={id} className="mb-3 px-1 text-[13.5px] font-medium text-mist">
              {g.title}
            </h2>
            <ul className="flex flex-col gap-2.5">
              {items.map((i) => (
                <li key={i.label}>
                  <Row {...i} />
                </li>
              ))}
            </ul>
          </section>
        );
      })}

      <p className="mt-10 text-center text-[13px] leading-relaxed text-dim">
        <Link href="/" className="text-mist underline decoration-gilt/50 underline-offset-[3px] hover:text-moon">
          probate home
        </Link>
        {' · '}
        <a href={pageSpeedUrl} className="text-mist underline decoration-gilt/50 underline-offset-[3px] hover:text-moon">
          PageSpeed 100 in every category, on mobile and desktop
        </a>
      </p>
    </main>
  );
}
