'use client';
// Last resort: the root layout itself failed, so this page brings its own html and body.
import { Trouble } from '@/components/absence';
import './global.css';

export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en" className="dark">
      <head>
        <title>Something went wrong · Probate</title>
        <meta name="robots" content="noindex" />
      </head>
      <body className="flex min-h-screen flex-col items-center justify-center bg-night px-5 py-16 text-moon antialiased">
        <main id="content" className="w-full">
          <Trouble reset={reset} />
        </main>
      </body>
    </html>
  );
}
