// A hand-drawn icon set for the /links page: one distinct icon per link, no icon library. 24 px grid, one stroke
// style (1.75 wide, round caps and joins), currentColor, and aria-hidden because the label next to each one says it.
import type { ReactNode } from 'react';

const P = ({ d }: { d: string }) => <path d={d} />;
const C = ({ x, y, r }: { x: number; y: number; r: number }) => <circle cx={x} cy={y} r={r} />;
const R = ({ x, y, w, h, r = 2 }: { x: number; y: number; w: number; h: number; r?: number }) => <rect x={x} y={y} width={w} height={h} rx={r} />;
const PAGE = 'M6 3h8.5L19 7.5V21H6z M14 3v5h5';
const BOX = 'M12 3l8 4.5v9L12 21l-8-4.5v-9z';
const SHIELD = 'M12 3l8 3v6c0 4.6-3.3 7.7-8 9-4.7-1.3-8-4.4-8-9V6z';

export const ICONS = {
  // watch and read
  film: (<><R x={3} y={5} w={18} h={14} /><P d="M10 9.5v5l4.5-2.5z" /></>),
  article: (<><P d={PAGE} /><P d="M9 13h7 M9 17h5" /></>),
  data: (<><R x={3} y={4} w={18} h={16} /><P d="M3 10h18 M3 15h18 M9 10v10" /></>),
  sheet: (<><P d={PAGE} /><P d="M9.5 14.5l2 2 3.5-4" /></>),
  access: (<><C x={12} y={12} r={9} /><C x={12} y={7.6} r={1} /><P d="M7.5 10.5l4.5 1 4.5-1 M12 11.5v3 M10 19l2-4.5 2 4.5" /></>),
  journey: (<><C x={6} y={18} r={2} /><C x={18} y={6} r={2} /><P d="M8 18h6a3 3 0 000-6h-4a3 3 0 010-6h6" /></>),
  why: (<><P d="M9 18h6 M10 21h4 M12 3a6 6 0 00-4 10.5c.7.7 1 1.5 1 2.5h6c0-1 .3-1.8 1-2.5A6 6 0 0012 3z" /></>),
  research: (<><C x={10.5} y={10.5} r={6.5} /><P d="M15.5 15.5L21 21 M8 10.5h5" /></>),
  glossary: (<><P d="M5 4h11a3 3 0 013 3v13H8a3 3 0 01-3-3z M9 15l2-6 2 6 M9.8 13h2.4" /></>),
  hacksgiving: (<><P d="M5 21V4 M5 4h12l-2 4 2 4H5" /></>),
  products: (<><P d={BOX} /><P d="M4 7.5l8 4.5 8-4.5 M12 12v9" /></>),
  memory: (<><R x={6} y={6} w={12} h={12} /><P d="M9 3v3 M15 3v3 M9 18v3 M15 18v3 M3 9h3 M3 15h3 M18 9h3 M18 15h3 M10 12h4" /></>),
  llms: (<><P d="M4 5h16v11h-9l-4 4v-4H4z M8 9h8 M8 12h5" /></>),
  llmsfull: (<><P d="M4 8l8-4 8 4-8 4z M4 12l8 4 8-4 M4 16l8 4 8-4" /></>),
  ard: (<><P d="M9 4c-2 0-3 1-3 3v2c0 1-1 2.5-2 3 1 .5 2 2 2 3v2c0 2 1 3 3 3 M15 4c2 0 3 1 3 3v2c0 1 1 2.5 2 3-1 .5-2 2-2 3v2c0 2-1 3-3 3" /></>),
  sectxt: (<><P d={SHIELD} /><P d="M12 8.5v4 M12 15.5v.01" /></>),
  // try it
  start: (<><P d="M4 12h15 M13 6l6 6-6 6" /></>),
  register: (<><R x={4} y={3} w={16} h={18} /><P d="M8 8h8 M8 12h8 M8 16h4" /></>),
  trials: (<><P d="M9 3h6 M10 3v6l-5 9a2 2 0 002 3h10a2 2 0 002-3l-5-9V3 M8 15h8" /></>),
  instincts: (<><P d="M13 3L5 14h6l-1 7 8-11h-6z" /></>),
  evidence: (<><P d="M4 21h17 M6 21v-8 M11 21V5 M16 21v-12 M21 21v-5" /></>),
  judges: (<><P d="M13 5l6 6 M10.5 7.5l6 6-3.5 3.5-6-6z M9.5 14.5L4 20 M12 21h8" /></>),
  summary: (<><P d="M3 12h4l3-8 4 16 3-8h4" /></>),
  terminal: (<><R x={3} y={4} w={18} h={16} /><P d="M7 10l3 2-3 2 M12 15h5" /></>),
  colab: (<><P d="M6 3h12a1 1 0 011 1v16a1 1 0 01-1 1H6z M3 7h3 M3 12h3 M3 17h3 M10 8h5 M10 12h5" /></>),
  codespaces: (<><P d="M7 18a4 4 0 01-.5-8A5.5 5.5 0 0117 8.5 4.8 4.8 0 0117.5 18z M10 12.5l-2 1.5 2 1.5 M14 12.5l2 1.5-2 1.5" /></>),
  // verify
  realrun: (<><ellipse cx={12} cy={5.5} rx={7} ry={2.5} /><P d="M5 5.5v13c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5v-13 M5 12c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5" /></>),
  verifier: (<><C x={12} y={12} r={9} /><P d="M8 12.5l2.5 2.5 5-5.5" /></>),
  collection: (<><P d="M3 7a2 2 0 012-2h4l2 2h8a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2z M3 11h18" /></>),
  suite: (<><C x={12} y={12} r={9} /><C x={12} y={12} r={5} /><C x={12} y={12} r={1} /></>),
  attackset: (<><P d="M12 8c-3 0-4 2-4 5s1 6 4 6 4-3 4-6-1-5-4-5z M9 8a3 3 0 016 0 M4 11h4 M16 11h4 M4 17h4 M16 17h4 M12 8v11" /></>),
  simruns: (<><P d="M4 12a8 8 0 0114-5.3L20 9 M20 4v5h-5 M20 12a8 8 0 01-14 5.3L4 15 M4 20v-5h5" /></>),
  space: (<><R x={3} y={4} w={18} h={16} /><P d="M3 9h18 M6.5 6.5h.01 M9.5 6.5h.01" /></>),
  results: (<><P d="M3 17l6-6 4 4 8-9 M15 6h6v6" /></>),
  proof: (<><P d="M12 3l2.6 5.4 5.9.9-4.3 4.1 1 5.9-5.2-2.8-5.2 2.8 1-5.9L3.5 9.3l5.9-.9z" /></>),
  attackdocs: (<><P d={SHIELD} /><P d="M9.5 9.5l5 5 M14.5 9.5l-5 5" /></>),
  pagespeed: (<><P d="M4 17a8 8 0 1116 0 M12 17l4-5 M7 17h.01 M17 17h.01 M12 9v.01" /></>),
  // build with it
  pypicc: (<><P d={BOX} /><P d="M9 12.5l2 2 4-4" /></>),
  pypimc: (<><P d={BOX} /><P d="M9.5 11h.01 M14.5 11h.01 M12 14h.01" /></>),
  kinfaces: (<><C x={12} y={12} r={9} /><P d="M9 10v.01 M15 10v.01 M8.5 14.5c1 1.4 2.2 2 3.5 2s2.5-.6 3.5-2" /></>),
  mcp: (<><P d="M9 3v5 M15 3v5 M6 8h12v3a6 6 0 01-12 0z M12 17v4" /></>),
  client: (<><P d="M4 8h13 M14 5l3 3-3 3 M20 16H7 M10 13l-3 3 3 3" /></>),
  apify: (<><R x={5} y={8} w={14} h={11} r={3} /><P d="M12 4v4 M9 13v.01 M15 13v.01 M9.5 16.5h5" /></>),
  docker: (<><P d="M3 12h17c0 3.8-3 7-8 7s-9-2-9-7z M6 8h3v3H6z M10.5 8h3v3h-3z M15 8h3v3h-3z M10.5 4.5h3V8" /></>),
  apiref: (<><P d="M8 7l-5 5 5 5 M16 7l5 5-5 5 M13.5 5l-3 14" /></>),
  openapi: (<><C x={12} y={12} r={9} /><P d="M3 12h18 M12 3c3.2 3 3.2 15 0 18 M12 3c-3.2 3-3.2 15 0 18" /></>),
  cli: (<><P d="M5 7l5 5-5 5 M12 18h7" /></>),
  agents: (<><P d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z M19 16v4 M17 18h4" /></>),
  fixtures: (<><P d="M9 3h6 M10 3v14a2 2 0 004 0V3 M10 12h4" /></>),
  // code and docs
  repo: (<><C x={6} y={5} r={2} /><C x={6} y={19} r={2} /><C x={18} y={9} r={2} /><P d="M6 7v10 M18 11c0 4-6 3-12 6" /></>),
  release: (<><P d="M3 12V4h8l10 10-8 8z M7.5 8v.01" /></>),
  issues: (<><C x={12} y={12} r={9} /><P d="M12 7.5v5 M12 16v.01" /></>),
  audit234: (<><P d="M12 3l10 17H2z M12 10v4 M12 17v.01" /></>),
  audit235: (<><P d="M12 2.5l9.5 9.5-9.5 9.5L2.5 12z M12 8.5v4 M12 15.5v.01" /></>),
  audit236: (<><P d="M8 3h8l5 5v8l-5 5H8l-5-5V8z M9.5 12h5" /></>),
  docs: (<><P d="M12 6c-2-2-5-3-9-3v15c4 0 7 1 9 3 2-2 5-3 9-3V3c-4 0-7 1-9 3z M12 6v15" /></>),
  architecture: (<><R x={3} y={3} w={7} h={7} r={1.5} /><R x={14} y={3} w={7} h={7} r={1.5} /><R x={8.5} y={14} w={7} h={7} r={1.5} /><P d="M6.5 10v1.5h11V10 M12 11.5V14" /></>),
  connectors: (<><P d="M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1 M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1" /></>),
  sprites: (<><R x={3} y={4} w={18} h={7} /><R x={3} y={13} w={18} h={7} /><P d="M7 7.5h.01 M7 16.5h.01" /></>),
  dataarch: (<><R x={3} y={14} w={18} h={6} /><P d="M3 14l3-9h12l3 9 M7 17h.01 M11 17h5" /></>),
  secmodel: (<><P d={SHIELD} /><P d="M8.5 12l2.5 2.5 4.5-5" /></>),
  deploy: (<><P d="M14.5 4.5c3-1 5-1.5 6-1.5 0 1-.5 3-1.5 6l-6 6-5-5z M9.5 14.5L5 19 M5 13.5c1-1 2.500-1.500 4-1.500 M11.500 19c1-1 1.500-2.500 1.500-4 M15 9.500h.01" /></>),
  quickstart: (<><C x={12} y={13} r={8} /><P d="M12 9v4l2.5 2 M9 3h6" /></>),
  faq: (<><C x={12} y={12} r={9} /><P d="M9.500 9.500a2.500 2.500 0 114 2c-1 .700-1.500 1-1.500 2.500 M12 17v.01" /></>),
  config: (<><P d="M4 7h10 M18 7h2 M4 17h2 M10 17h10" /><C x={16} y={7} r={2} /><C x={8} y={17} r={2} /></>),
  costs: (<><P d="M15 9.500c0-1.400-1.300-2.500-3-2.500s-3 1-3 2.500 1.300 2.200 3 2.500 3 1.200 3 2.500-1.300 2.500-3 2.500-3-1.100-3-2.500 M12 4v3 M12 17v3" /></>),
  operate: (<><C x={12} y={12} r={3} /><P d="M12 3v3 M12 18v3 M3 12h3 M18 12h3 M5.600 5.600l2.100 2.100 M16.300 16.300l2.100 2.100 M5.600 18.400l2.100-2.100 M16.300 7.700l2.100-2.100" /></>),
  trouble: (<><P d="M15 4a4.500 4.500 0 00-4.200 6L4 17l3 3 7-6.800A4.500 4.500 0 0020 9l-3 3-3-1-1-3z" /></>),
  court: (<><P d="M3 9l9-5 9 5 M5 10v8 M10 10v8 M14 10v8 M19 10v8 M3 20h18" /></>),
  inherit: (<><C x={12} y={5} r={2} /><C x={6} y={19} r={2} /><C x={18} y={19} r={2} /><P d="M12 7v5 M6 17v-5h12v5" /></>),
  lifecycle: (<><P d="M20 14.500A8 8 0 019.500 4 8 8 0 1020 14.500z" /></>),
  instinctdocs: (<><P d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z" /><C x={12} y={12} r={3} /></>),
  securitymd: (<><R x={5} y={11} w={14} h={10} /><P d="M8 11V8a4 4 0 018 0v3 M12 15v2" /></>),
  cite: (<><P d="M10 7C7 7.500 5 10 5 13v4h5v-5H7.500 M19 7c-3 .500-5 3-5 6v4h5v-5h-2.500" /></>),
  changelog: (<><P d="M9 6h11 M9 12h11 M9 18h11 M4 6h.01 M4 12h.01 M4 18h.01" /></>),
  license: (<><C x={12} y={9} r={6} /><P d="M9 14l-1 7 4-2 4 2-1-7" /></>),
  contrib: (<><C x={9} y={8} r={3} /><P d="M3 20c0-3 3-5 6-5s6 2 6 5 M16 6a3 3 0 010 6 M18 15c2 .6 3 2.300 3 5" /></>),
  // connect and featured
  fly: (<><P d="M3 11l18-8-8 18-2-8z M11 13l10-10" /></>),
  flyx: (<><C x={12} y={12} r={4} /><P d="M16 8v5a3 3 0 006 0v-1a10 10 0 10-4 8" /></>),
  author: (<><C x={12} y={8} r={4} /><P d="M4 21c0-4 4-6 8-6s8 2 8 6" /></>),
  play: (<><C x={12} y={12} r={9} /><P d="M10 8.500v7l6-3.500z" /></>),
  sparkle: (<><P d="M12 3v4 M12 17v4 M3 12h4 M17 12h4 M6 6l2.500 2.500 M15.500 15.500L18 18 M6 18l2.500-2.500 M15.500 8.500L18 6" /></>),
  share: (<><C x={6} y={12} r={2.500} /><C x={18} y={6} r={2.500} /><C x={18} y={18} r={2.500} /><P d="M8.300 10.800l7.400-3.600 M8.300 13.200l7.400 3.600" /></>),
  copy: (<><R x={8} y={8} w={12} h={12} /><P d="M16 8V6a2 2 0 00-2-2H6a2 2 0 00-2 2v8a2 2 0 002 2h2" /></>),
  search: (<><C x={11} y={11} r={7} /><P d="M16.500 16.500L21 21" /></>),
  external: (<><P d="M8 16L17 7 M9 7h8v8" /></>),
} satisfies Record<string, ReactNode>;

export type IconName = keyof typeof ICONS;

export function LinkIcon({ name, size = 24, className }: { name: IconName; size?: number; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      {ICONS[name]}
    </svg>
  );
}
