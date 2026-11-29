'use client';
// An animated GIF with a pause button (WCAG 2.2.2). It starts paused for anyone who asked their system for reduced
// motion, and shows the still PNG of the same frame sequence's last frame while paused. The text alternative is the
// figure's visible description, so a screen reader reads it once.
import { useEffect, useState } from 'react';

export function PausableGif({ name, alt, caption, description }: { name: string; alt: string; caption: string; description: string }) {
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPaused(mq.matches);
    const on = (e: MediaQueryListEvent) => setPaused(e.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  const id = `gif-${name}`;
  return (
    <figure className="overflow-hidden rounded-xl border border-line bg-night-2">
      {/* Playing shows the GIF; paused (or reduced motion) swaps in the still PNG of the finished picture. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={paused ? `/media/${name}-still.png` : `/media/${name}.gif`}
        alt={alt}
        aria-describedby={`${id}-d`}
        width={800}
        height={450}
        loading="lazy"
        className="block h-auto w-full"
      />
      <figcaption className="flex flex-col gap-2 border-t border-line px-4 py-3 text-[13px] text-mist sm:flex-row sm:items-center sm:justify-between">
        <span>{caption}</span>
        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          aria-pressed={paused}
          className="touch-44 inline-flex min-h-11 items-center justify-center self-start rounded-full border border-line-strong px-4 text-[13px] text-moon hover:bg-night-3"
        >
          {paused ? 'Play animation' : 'Pause animation'}
        </button>
      </figcaption>
      <p id={`${id}-d`} className="sr-only">
        {description}
      </p>
    </figure>
  );
}
