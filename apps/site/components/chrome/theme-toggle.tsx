'use client';
// A visible light/dark switch. The first visit follows the system setting (prefers-color-scheme); pressing the button
// sets the other theme, and next-themes keeps the choice in localStorage (it wraps every read and write in try/catch,
// so the toggle still works when storage is blocked; it just forgets on reload).
import { Moon, Sun } from 'lucide-react';
import { useTheme } from 'fumadocs-ui/provider/base';
import { useEffect, useState } from 'react';

export function ThemeToggle({ className = '' }: { className?: string }) {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  // Until hydrated the real theme is unknown, so assume dark (the server-rendered default).
  const dark = mounted ? resolvedTheme !== 'light' : true;
  const next = dark ? 'light' : 'dark';
  return (
    <button
      type="button"
      onClick={() => {
        try {
          setTheme(next);
        } catch {
          /* storage blocked: the theme still changes for this visit */
        }
      }}
      aria-label={`Switch to ${next} theme`}
      title={`Switch to ${next} theme`}
      className={`touch-44 inline-flex size-11 items-center justify-center rounded-full text-mist transition-colors hover:bg-night-3 hover:text-moon md:size-10 ${className}`}
    >
      {dark ? <Sun size={17} aria-hidden /> : <Moon size={17} aria-hidden />}
    </button>
  );
}
