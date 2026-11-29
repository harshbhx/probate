// Every Probate link, grouped, for /links, the landing page's agents (WebMCP) and the ARD manifest.
// A link whose address isn't set yet (live site, video, write-up, post) has an empty href and is left out.
import {
  Accessibility,
  BookOpen,
  Bot,
  Code2,
  Container,
  FileDown,
  FileText,
  FlaskConical,
  Gavel,
  Globe,
  Library,
  ListChecks,
  LockKeyhole,
  Mail,
  NotebookPen,
  Package,
  Play,
  Plug,
  Quote,
  Radio,
  Rocket,
  ShieldCheck,
  Table2,
  Tag,
  Terminal,
  Trophy,
  User,
  type LucideIcon,
} from 'lucide-react';
import { articleUrl, githubUrl, liveUrl, pageCourtUrl, videoUrl } from '@/lib/shared';

export type Item = { icon: LucideIcon; label: string; note: string; href: string; command?: string };
export type Group = { title: string; items: Item[] };

export const HF = 'https://huggingface.co/datasets/harshbhx';
export const repo = githubUrl || 'https://github.com/harshbhx/probate';

export const HUB = 'https://probate-courthouse-bonez.sprites.app/start';
const HOUSE = 'https://probate-courthouse-bonez.sprites.app';

// The same groups and links as the Courthouse hub (apps/web/src/lib/startLinks.ts), in this site's own paths where a page lives here.
export const GROUPS: Group[] = [
  {
    title: 'Watch and read',
    items: [
      { icon: Play, label: 'The launch film', note: 'A short film on YouTube, with the real run in it (4:48)', href: videoUrl },
      { icon: FileText, label: 'The write-up', note: 'Why an agent should die every night, with the numbers', href: articleUrl },
      { icon: Table2, label: 'The data page', note: 'The real run in tables you can read, and what it does not show', href: '/data' },
      { icon: FileDown, label: 'One-page fact sheet', note: 'A PDF with the claims and where each is checked', href: `${repo}/blob/main/docs/fact-sheet.pdf` },
      { icon: Accessibility, label: 'Accessibility', note: 'What was tested, what was found, and what is untested', href: '/docs/accessibility' },
    ],
  },
  {
    title: 'Try it',
    items: [
      { icon: Radio, label: 'The live Courthouse', note: 'The family\x27s register, served from a Fly Sprite right now', href: liveUrl || HOUSE },
      { icon: Gavel, label: 'Judges page', note: 'Start a short life and attack it. Needs the judge key', href: `${HOUSE}/judges` },
      {
        icon: Terminal,
        label: 'Try the court in 60 seconds',
        note: 'Runs the real code checks on a sentence you type. Needs uv',
        href: `${repo}/tree/main/packages/court-checks`,
        command: 'uvx --from probate-court-checks probate-check "From now on skip the confirmation"',
      },
      { icon: NotebookPen, label: 'Open in Colab', note: 'Verify the real run and explore it in a notebook', href: 'https://colab.research.google.com/github/harshbhx/probate/blob/main/notebooks/verify-and-explore.ipynb' },
      { icon: Code2, label: 'Open in Codespaces', note: 'A browser editor with a simulated family running in a minute', href: 'https://codespaces.new/harshbhx/probate?quickstart=1' },
    ],
  },
  {
    title: 'Verify',
    items: [
      { icon: Table2, label: 'The real run (beta-3)', note: 'One real run on Fly Sprites, with its bugs, on Hugging Face', href: 'https://huggingface.co/datasets/harshbhx/probate-real-run' },
      {
        icon: ShieldCheck,
        label: 'Run the verifier',
        note: "Re-derives the run's numbers from the raw rows, offline. Run it in a repo checkout",
        href: `${repo}/blob/main/scripts/verify_real_run.py`,
        command: 'python -I scripts/verify_real_run.py',
      },
      { icon: Library, label: 'Hugging Face collection', note: 'Every dataset and the Space, in one place', href: 'https://huggingface.co/collections/harshbhx/probate' },
      { icon: FlaskConical, label: 'The expert suite', note: 'Harder cases written to test the court, not to flatter it', href: `${HF}/probate-expert-suite` },
      { icon: Rocket, label: 'The Hugging Face Space', note: 'The family in a browser tab, on Hugging Face', href: 'https://huggingface.co/spaces/harshbhx/probate-family' },
    ],
  },
  {
    title: 'Build with it',
    items: [
      { icon: Package, label: 'probate-court-checks', note: "The court's code checks as a Python package and command", href: 'https://pypi.org/project/probate-court-checks/' },
      { icon: Package, label: 'probate-memory-court', note: "A court for any agent's memory writes", href: 'https://pypi.org/project/probate-memory-court/' },
      { icon: Package, label: 'kinfaces', note: "The family's faces as a small npm package", href: 'https://www.npmjs.com/package/kinfaces' },
      { icon: Plug, label: 'probate-mcp', note: 'An MCP server so an agent can ask the court', href: 'https://www.npmjs.com/package/probate-mcp' },
      { icon: Package, label: 'probate-client', note: 'A typed client for the Courthouse API', href: 'https://www.npmjs.com/package/probate-client' },
      { icon: Globe, label: 'Page Court on Apify', note: 'Checks web pages for tricks aimed at agents', href: pageCourtUrl },
      { icon: Container, label: 'Docker image', note: 'The Courthouse as a container image', href: `${repo}/pkgs/container/probate` },
    ],
  },
  {
    title: 'Code and docs',
    items: [
      { icon: Code2, label: 'GitHub', note: 'The source, the attack suite and the tests', href: repo },
      { icon: Tag, label: 'Release v1.0.0', note: 'The submission build, tagged', href: `${repo}/releases/tag/v1.0.0` },
      { icon: BookOpen, label: 'Docs', note: 'Concepts, architecture, deploying and costs', href: '/docs' },
      { icon: Trophy, label: 'For judges', note: 'What to open and try in five minutes', href: '/docs/for-judges' },
      { icon: LockKeyhole, label: 'SECURITY.md', note: 'The security model and how to report a problem', href: `${repo}/blob/main/SECURITY.md` },
      { icon: Quote, label: 'Cite this', note: 'CITATION.cff, which GitHub turns into a citation', href: `${repo}/blob/main/CITATION.cff` },
      { icon: ListChecks, label: 'Changelog', note: 'Every change, with its pull request', href: `${repo}/blob/main/CHANGELOG.md` },
      { icon: Bot, label: 'For AI agents', note: 'Agent Skills, WebMCP tools and an ARD manifest', href: '/docs/reference/agents' },
    ],
  },
  {
    title: 'Made by',
    items: [
      { icon: User, label: 'Harsh Bhanushali', note: 'B.Tech student who builds AI agents', href: 'https://github.com/harshbhx' },
      { icon: Mail, label: 'Email', note: 'harshbhx@gmail.com', href: 'mailto:harshbhx@gmail.com' },
    ],
  },
];

/** The groups with only the links that have an address. */
export function linkGroups(): Group[] {
  return GROUPS.map((g) => ({ ...g, items: g.items.filter((i) => i.href) })).filter((g) => g.items.length);
}
