'use client';
import { SiteFooter } from '@/components/chrome/site-footer';
import { SiteHeader } from '@/components/chrome/site-header';
import { Trouble } from '@/components/absence';

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <>
      <SiteHeader />
      <main id="content" className="flex flex-1 flex-col items-center justify-center px-5 py-16 sm:py-24">
        <Trouble reset={reset} />
      </main>
      <SiteFooter />
    </>
  );
}
