import type { Metadata } from 'next';
import { FamilyFace } from 'kinfaces/react';
import Link from '@/components/intent-link';
import { getMDXComponents } from '@/components/mdx';
import { ArticleNavDesktop, ArticleNavMobile, type TocItem } from '@/components/article/nav';
import { HeroFacts, HeroFamily } from '@/components/article/kit';
import { theArticle } from '@/lib/article';
import { appName, githubUrl, siteUrl } from '@/lib/shared';

// The write-up, rendered from content/article/my-agent-dies-every-night.md. A long read: a hero with the family
// growing across it, the contents beside the text (a bar on phones), a reading-progress line (the layout's, which
// follows [data-read-region]), and figures drawn from the real run's data.

function fmt(d: Date) {
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
}

// A heading's title arrives as React nodes (it may hold inline code); the contents list wants its text.
function plain(node: unknown): string {
  if (node == null || typeof node === 'boolean') return '';
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(plain).join('');
  const props = (node as { props?: { children?: unknown } }).props;
  return props ? plain(props.children) : '';
}

export default async function ArticlePage() {
  const page = theArticle();
  const { title, description, author } = page.data;
  const date = new Date(page.data.date);
  const MDX = page.data.body;
  const words = (await page.data.getText('processed')).split(/\s+/).filter(Boolean).length;
  const minutes = Math.max(1, Math.round(words / 230));
  const url = `${siteUrl}/article`;
  const share = encodeURIComponent(url);
  const toc: TocItem[] = [
    ...page.data.toc
      .filter((t) => t.depth === 2)
      .map((t) => ({ id: t.url.replace(/^#/, ''), title: plain(t.title) })),
    { id: 'try-h', title: 'Try it' },
    { id: 'sources-h', title: 'Sources' },
  ];
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: title,
    description,
    datePublished: date.toISOString(),
    author: { '@type': 'Person', name: author, url: 'https://github.com/harshbhx' },
    publisher: { '@type': 'Organization', name: appName },
    image: `${siteUrl}/og/article/image.png`,
    mainEntityOfPage: url,
    wordCount: words,
  };

  return (
    <article className="article mx-auto w-full max-w-6xl px-5 pb-24 pt-10 sm:px-6 md:pt-16">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, '\\u003c') }} />
      <header className="article-hero relative">
        <p className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11.5px] uppercase tracking-[0.16em] text-gilt">
          <span>A long read</span>
          <span aria-hidden className="h-px w-8 bg-gilt/60" />
          <span className="text-mist">Fly.io Hacksgiving 2026</span>
        </p>
        <h1 className="mt-6 max-w-4xl font-display text-[clamp(46px,9.5vw,104px)] font-[400] leading-[0.96] tracking-[-0.035em] text-moon text-balance">
          My agent dies <em className="font-[380] italic text-gilt">every night</em>
        </h1>
        <p className="mt-7 max-w-2xl font-display text-[21px] font-[380] leading-[1.45] text-silver text-pretty sm:text-[25px]">{description}</p>
        <div className="mt-9 flex flex-wrap items-center gap-x-5 gap-y-3 border-t border-line pt-5">
          <span className="flex items-center gap-3">
            <FamilyFace gen={7} life="alive" mood="happy" instincts={3} size={44} title="Grace, generation 7" />
            <span className="font-sans text-[15px] text-moon">{author}</span>
          </span>
          <p className="font-mono text-[12.5px] tabular-nums text-mist">
            <time dateTime={date.toISOString().slice(0, 10)}>{fmt(date)}</time>
            <span aria-hidden className="mx-2.5 text-dim">/</span>
            {minutes} min read
          </p>
        </div>
        <HeroFacts />
        <HeroFamily />
        <div aria-hidden className="mt-3 h-px bg-gradient-to-r from-gilt/70 via-line-strong to-transparent" />
        <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.14em] text-dim">The family, generation 1 to 49</p>
      </header>

      <ArticleNavMobile items={toc} />
      <div className="hidden lg:block lg:h-14" aria-hidden />

      <div className="grid gap-12 lg:grid-cols-[13.5rem_minmax(0,1fr)] lg:gap-14">
        <ArticleNavDesktop items={toc} />
        <div data-read-region className="min-w-0">
          <div className="article-body prose min-w-0 max-w-[41rem]">
            <MDX components={getMDXComponents()} />
          </div>

          <footer className="mt-16 grid gap-6 border-t border-line pt-10 md:grid-cols-[1fr_auto] md:items-end">
            <div className="max-w-xl">
              <p className="font-display text-[26px] leading-tight text-moon">Written by {author}</p>
              <p className="mt-2 text-[16px] leading-relaxed text-silver">
                B.Tech student who builds AI agents. Probate was written fresh during Fly.io Hacksgiving 2026.
              </p>
              <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-[15px]">
                <Link href="/docs/for-judges" className="text-moon underline decoration-gilt/50 underline-offset-[4px] hover:decoration-gilt">
                  For judges
                </Link>
                <Link href="/docs/memory-court" className="text-moon underline decoration-gilt/50 underline-offset-[4px] hover:decoration-gilt">
                  The memory court
                </Link>
                <a href={githubUrl || 'https://github.com/harshbhx/probate'} className="text-moon underline decoration-gilt/50 underline-offset-[4px] hover:decoration-gilt">
                  Source code
                </a>
              </div>
            </div>
            <div className="flex flex-wrap gap-3 text-[15px] print:hidden">
              <a
                href={`https://x.com/intent/post?text=${encodeURIComponent(title)}&url=${share}`}
                className="inline-flex min-h-11 items-center rounded-lg border border-line-strong px-4 text-moon hover:bg-night-3"
              >
                Share on X
              </a>
              <a
                href={`https://www.linkedin.com/sharing/share-offsite/?url=${share}`}
                className="inline-flex min-h-11 items-center rounded-lg border border-line-strong px-4 text-moon hover:bg-night-3"
              >
                Share on LinkedIn
              </a>
            </div>
          </footer>
        </div>
      </div>
    </article>
  );
}

export function generateMetadata(): Metadata {
  const page = theArticle();
  const date = new Date(page.data.date).toISOString();
  return {
    title: page.data.title,
    description: page.data.description,
    alternates: { canonical: '/article' },
    authors: [{ name: page.data.author, url: 'https://github.com/harshbhx' }],
    openGraph: {
      type: 'article',
      title: page.data.title,
      description: page.data.description,
      publishedTime: date,
      authors: [page.data.author],
      images: '/og/article/image.png',
    },
    twitter: { card: 'summary_large_image', images: '/og/article/image.png' },
  };
}
