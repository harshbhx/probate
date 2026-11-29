import type { BaseLayoutProps } from 'fumadocs-ui/layouts/shared';
import { Seal } from '@/components/seal';
import { ThemeToggle } from '@/components/chrome/theme-toggle';
import { githubUrl, liveUrl } from './shared';

export function baseOptions(): BaseLayoutProps {
  return {
    nav: {
      title: (
        <span className="flex items-center gap-2.5">
          <Seal size={26} />
          <span className="font-display text-[22px] leading-none tracking-tight">Probate</span>
        </span>
      ),
    },
    // Our own switch (light or dark), with a 44 px target on phones.
    themeSwitch: { component: <ThemeToggle /> },
    githubUrl: githubUrl || undefined,
    links: [
      { text: 'Docs', url: '/docs', active: 'nested-url' },
      ...(liveUrl ? [{ text: 'Live family', url: liveUrl, external: true }] : []),
    ],
  };
}
