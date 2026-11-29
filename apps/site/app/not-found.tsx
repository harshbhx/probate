import type { Metadata } from 'next';
import { SiteFooter } from '@/components/chrome/site-footer';
import { SiteHeader } from '@/components/chrome/site-header';
import { NotFoundCard } from '@/components/absence-client';

// The export serves this as 404.html with a 404 status; noindex keeps it out of search too.
export const metadata: Metadata = {
  title: 'Page not found',
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main id="content" className="flex flex-1 flex-col items-center justify-center px-5 py-16 sm:py-24">
        <NotFoundCard />
      </main>
      <SiteFooter />
    </>
  );
}
