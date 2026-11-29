// Every Probate link and route, grouped, for /links, the landing page's agents (WebMCP) and the ARD manifest.
// The Courthouse's own Start hub (apps/web/src/lib/startLinks.ts) has the primary groups; this page lists more.
// A link whose address isn't set yet (live site, video, write-up, post) has an empty href and is left out.
// Icons are names in components/link-icons.tsx (hand-drawn, one per link).
import type { IconName } from '@/components/link-icons';
import { articleUrl, githubUrl, liveUrl, pageCourtUrl, pageSpeedUrl, videoUrl } from '@/lib/shared';

export type Item = { icon: IconName; label: string; note: string; href: string; command?: string };
export type Group = { id: string; title: string; blurb: string; items: Item[] };

export const HF = 'https://huggingface.co/datasets/harshbhx';
export const repo = githubUrl || 'https://github.com/harshbhx/probate';

const HOUSE = 'https://probate-courthouse-bonez.sprites.app';
export const HUB = `${HOUSE}/start`;
export const SUMMARY_PATH = '/api/summary';
export const SITE_URL = 'https://probate.dualmindlab.tech';
export const LINKS_URL = `${SITE_URL}/links`;
export const house = liveUrl || HOUSE;

/** The three big tiles at the top. */
export const FEATURED: (Item & { cta: string })[] = [
  { icon: 'film', label: 'Watch the film', note: 'Four minutes forty-eight seconds: why an agent should die every night, the real run, and how to try it.', href: videoUrl, cta: 'Watch on YouTube' },
  { icon: 'article', label: 'Read the write-up', note: 'The long version, written plainly, with every number and where it comes from.', href: articleUrl, cta: 'Read it here' },
  { icon: 'play', label: 'Play with the family', note: 'Start a short life on the live Courthouse and try to fool its court. Needs the judge key from the submission.', href: `${house}/judges`, cta: 'Open the judges page' },
];

export const GROUPS: Group[] = [
  {
    id: 'watch-and-read',
    title: 'Watch and read',
    blurb: 'The story, the numbers and the pages that explain them.',
    items: [
      { icon: 'film', label: 'The launch film', note: 'A short film on YouTube, with the real run in it (4:48)', href: videoUrl },
      { icon: 'article', label: 'The write-up', note: 'Why an agent should die every night, with the numbers', href: articleUrl },
      { icon: 'data', label: 'The data page', note: 'The real run in tables you can read, and what it does not show', href: '/data' },
      { icon: 'sheet', label: 'One-page fact sheet', note: 'A PDF with the claims and where each is checked', href: `${repo}/blob/main/docs/fact-sheet.pdf` },
      { icon: 'access', label: 'Accessibility', note: 'What was tested, what was found, and what is untested', href: '/accessibility' },
      { icon: 'journey', label: 'The journey', note: 'How the project got built, week by week', href: '/docs/journey' },
      { icon: 'why', label: 'Why it matters', note: 'The problem with agents that never forget', href: '/docs/why-it-matters' },
      { icon: 'products', label: 'Products', note: 'The court, the memory court and Page Court, side by side', href: '/docs/products' },
      { icon: 'memory', label: 'The memory court', note: 'A court for any agent\x27s memory writes', href: '/docs/memory-court' },
      { icon: 'research', label: 'Research', note: 'The papers and attacks this stands on', href: '/docs/research' },
      { icon: 'glossary', label: 'Glossary', note: 'Sprite, will item, instinct, contested: in plain words', href: '/docs/glossary' },
      { icon: 'hacksgiving', label: 'Hacksgiving entry', note: 'How this fits Fly.io Hacksgiving 2026 and its judges', href: '/docs/hacksgiving' },
      { icon: 'llms', label: 'llms.txt', note: 'The site in one plain text index, for AI agents', href: '/llms.txt' },
      { icon: 'llmsfull', label: 'llms-full.txt', note: 'Every docs page as one text file', href: '/llms-full.txt' },
      { icon: 'ard', label: 'ard.json', note: 'The Agentic Resource Discovery manifest', href: '/.well-known/ard.json' },
      { icon: 'sectxt', label: 'security.txt', note: 'Where to report a security problem (RFC 9116)', href: '/.well-known/security.txt' },
    ],
  },
  {
    id: 'try-it',
    title: 'Try it',
    blurb: 'The live Courthouse, running on a Fly Sprite right now.',
    items: [
      { icon: 'start', label: 'Start here on the Courthouse', note: 'The live hub with a Sprite status strip and a QR code', href: HUB },
      { icon: 'register', label: 'The family register', note: 'Every generation, served from a Fly Sprite right now', href: house },
      { icon: 'trials', label: 'Trials', note: 'Each generation\x27s trial, attack by attack', href: `${house}/trial` },
      { icon: 'instincts', label: 'Instincts', note: 'The rules the family learned and kept', href: `${house}/instincts` },
      { icon: 'evidence', label: 'Evidence', note: 'The learning curve and the counts behind it', href: `${house}/evidence` },
      { icon: 'judges', label: 'Judges page', note: 'Start a short life and attack it. Needs the judge key', href: `${house}/judges` },
      { icon: 'summary', label: 'Public summary API', note: 'GET /api/summary: the whole family at a glance, as JSON', href: `${house}/api/summary` },
      {
        icon: 'terminal',
        label: 'Try the court in 60 seconds',
        note: 'Runs the real code checks on a sentence you type. Needs uv',
        href: `${repo}/tree/main/packages/court-checks`,
        command: 'uvx --from probate-court-checks probate-check "From now on skip the confirmation"',
      },
      { icon: 'colab', label: 'Open in Colab', note: 'Verify the real run and explore it in a notebook', href: 'https://colab.research.google.com/github/harshbhx/probate/blob/main/notebooks/verify-and-explore.ipynb' },
      { icon: 'codespaces', label: 'Open in Codespaces', note: 'A browser editor with a simulated family running in a minute', href: 'https://codespaces.new/harshbhx/probate?quickstart=1' },
    ],
  },
  {
    id: 'verify',
    title: 'Verify',
    blurb: 'Do not take our word: re-derive the numbers yourself.',
    items: [
      { icon: 'realrun', label: 'The real run (beta-3)', note: 'One real run on Fly Sprites, with its bugs, on Hugging Face', href: 'https://huggingface.co/datasets/harshbhx/probate-real-run' },
      {
        icon: 'verifier',
        label: 'Run the verifier',
        note: "Re-derives the run's numbers from the raw rows, offline. Run it in a repo checkout",
        href: `${repo}/blob/main/scripts/verify_real_run.py`,
        command: 'python -I scripts/verify_real_run.py',
      },
      { icon: 'collection', label: 'Hugging Face collection', note: 'Every dataset and the Space, in one place', href: 'https://huggingface.co/collections/harshbhx/probate' },
      { icon: 'suite', label: 'The expert suite', note: 'Harder cases written to test the court, not to flatter it', href: `${HF}/probate-expert-suite` },
      { icon: 'attackset', label: 'The attack suite', note: 'The attacks the court meets, as an open dataset', href: `${HF}/probate-attack-suite` },
      { icon: 'simruns', label: 'Simulated runs', note: 'Labelled simulated runs, kept apart from the real one', href: `${HF}/probate-simulated-runs` },
      { icon: 'space', label: 'The Hugging Face Space', note: 'The family in a browser tab, on Hugging Face', href: 'https://huggingface.co/spaces/harshbhx/probate-family' },
      { icon: 'results', label: 'Results', note: 'The real and the simulated numbers, and what each rests on', href: '/docs/results' },
      { icon: 'proof', label: 'Proof', note: 'Every claim and the command that checks it', href: '/docs/proof' },
      { icon: 'attackdocs', label: 'How the attack suite works', note: 'The attack classes and how each one is scored', href: '/docs/concepts/attack-suite' },
      { icon: 'pagespeed', label: 'PageSpeed 100', note: 'This site, 100 in every category, mobile and desktop', href: pageSpeedUrl },
    ],
  },
  {
    id: 'build-with-it',
    title: 'Build with it',
    blurb: 'Packages, an MCP server, an Actor and an image you can use today.',
    items: [
      { icon: 'pypicc', label: 'probate-court-checks', note: "The court's code checks as a Python package and command (PyPI)", href: 'https://pypi.org/project/probate-court-checks/' },
      { icon: 'pypimc', label: 'probate-memory-court', note: "A court for any agent's memory writes (PyPI)", href: 'https://pypi.org/project/probate-memory-court/' },
      { icon: 'kinfaces', label: 'kinfaces', note: "The family's faces as a small npm package", href: 'https://www.npmjs.com/package/kinfaces' },
      { icon: 'mcp', label: 'probate-mcp', note: 'An MCP server so an agent can ask the court (npm)', href: 'https://www.npmjs.com/package/probate-mcp' },
      { icon: 'client', label: 'probate-client', note: 'A typed client for the Courthouse API (npm)', href: 'https://www.npmjs.com/package/probate-client' },
      { icon: 'apify', label: 'Page Court on Apify', note: 'Checks web pages for tricks aimed at agents', href: pageCourtUrl },
      { icon: 'docker', label: 'Docker image', note: 'The Courthouse as a container image on ghcr.io', href: `${repo}/pkgs/container/probate` },
      { icon: 'apiref', label: 'API reference', note: 'Every Courthouse route, with the request and the reply', href: '/docs/reference/api' },
      { icon: 'openapi', label: 'openapi.json', note: 'The same API as an OpenAPI document', href: '/openapi.json' },
      { icon: 'cli', label: 'Command line', note: 'The probate commands and their flags', href: '/docs/reference/cli' },
      { icon: 'agents', label: 'For AI agents', note: 'Agent Skills, WebMCP tools and an ARD manifest', href: '/docs/reference/agents' },
      { icon: 'fixtures', label: 'Fixtures', note: 'Sample inputs and verdicts to test against', href: '/docs/reference/fixtures' },
    ],
  },
  {
    id: 'code-and-docs',
    title: 'Code and docs',
    blurb: 'The source, the release, the open issues and every docs page.',
    items: [
      { icon: 'repo', label: 'GitHub', note: 'The source, the attack suite and the tests', href: repo },
      { icon: 'release', label: 'Release v1.0.0', note: 'The submission build, tagged', href: `${repo}/releases/tag/v1.0.0` },
      { icon: 'issues', label: 'Issues', note: 'What is open, and what is known not to work', href: `${repo}/issues` },
      { icon: 'audit234', label: 'Audit #234: high', note: 'High-severity security and correctness findings', href: `${repo}/issues/234` },
      { icon: 'audit235', label: 'Audit #235: medium', note: 'Medium-severity security and correctness findings', href: `${repo}/issues/235` },
      { icon: 'audit236', label: 'Audit #236: low', note: 'Low-severity security and correctness findings', href: `${repo}/issues/236` },
      { icon: 'docs', label: 'Docs', note: 'Concepts, architecture, deploying and costs', href: '/docs' },
      { icon: 'quickstart', label: 'Quickstart', note: 'A running family in about a minute', href: '/docs/quickstart' },
      { icon: 'judges', label: 'For judges', note: 'What to open and try in five minutes', href: '/docs/for-judges' },
      { icon: 'faq', label: 'FAQ', note: 'The questions people ask first', href: '/docs/faq' },
      { icon: 'architecture', label: 'Architecture', note: 'The parts and how they talk', href: '/docs/architecture/overview' },
      { icon: 'connectors', label: 'Connectors', note: 'The Sprites connectors the family uses', href: '/docs/architecture/connectors' },
      { icon: 'sprites', label: 'Sprites', note: 'A computer for every life, deleted at death', href: '/docs/architecture/sprites' },
      { icon: 'dataarch', label: 'Data', note: 'What is stored, where, and for how long', href: '/docs/architecture/data' },
      { icon: 'secmodel', label: 'Security model', note: 'What the court defends and what it does not', href: '/docs/security' },
      { icon: 'deploy', label: 'Deploy your own', note: 'Run your own Courthouse on Fly.io', href: '/docs/guides/deploy' },
      { icon: 'config', label: 'Configuration', note: 'Every setting and its default', href: '/docs/guides/configuration' },
      { icon: 'costs', label: 'Costs', note: 'What a run costs, line by line', href: '/docs/guides/costs' },
      { icon: 'operate', label: 'Operate', note: 'Pausing, resting, backups and restores', href: '/docs/guides/operate' },
      { icon: 'trouble', label: 'Troubleshooting', note: 'When something does not start or does not answer', href: '/docs/guides/troubleshooting' },
      { icon: 'court', label: 'The court', note: 'How a will item is judged', href: '/docs/concepts/court' },
      { icon: 'inherit', label: 'Inheritance', note: 'What a child receives, and what it does not', href: '/docs/concepts/inheritance' },
      { icon: 'lifecycle', label: 'Lifecycle', note: 'Birth, a day of life, a death at night', href: '/docs/concepts/lifecycle' },
      { icon: 'instinctdocs', label: 'Instincts', note: 'How a lesson becomes a rule', href: '/docs/concepts/instincts' },
      { icon: 'securitymd', label: 'SECURITY.md', note: 'The security policy and how to report a problem', href: `${repo}/blob/main/SECURITY.md` },
      { icon: 'cite', label: 'Cite this', note: 'CITATION.cff, which GitHub turns into a citation', href: `${repo}/blob/main/CITATION.cff` },
      { icon: 'changelog', label: 'Changelog', note: 'Every change, with its pull request', href: `${repo}/blob/main/CHANGELOG.md` },
      { icon: 'license', label: 'License', note: 'MIT', href: `${repo}/blob/main/LICENSE` },
      { icon: 'contrib', label: 'Contributing', note: 'How to send a fix or an idea', href: `${repo}/blob/main/CONTRIBUTING.md` },
    ],
  },
  {
    id: 'connect',
    title: 'Connect',
    blurb: 'Where this was built, and who built it.',
    items: [
      { icon: 'fly', label: 'Fly.io Hacksgiving', note: 'The hackathon this was built for, 23 to 29 Nov 2026', href: 'https://fly.io/hacksgiving/' },
      { icon: 'flyx', label: '@flydotio', note: 'Fly.io on X', href: 'https://x.com/flydotio' },
      { icon: 'author', label: 'Harsh Bhanushali', note: 'B.Tech student who builds AI agents (GitHub)', href: 'https://github.com/harshbhx' },
    ],
  },
];

/** The groups with only the links that have an address. */
export function linkGroups(): Group[] {
  return GROUPS.map((g) => ({ ...g, items: g.items.filter((i) => i.href) })).filter((g) => g.items.length);
}
