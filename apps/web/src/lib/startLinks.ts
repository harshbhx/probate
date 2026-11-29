// The one list behind the "Start here" hub: the /start page renders it and scripts/gen-start.mjs writes the same
// list to /links.json at build time. Keep this file free of imports so Node can load it directly.
// Addresses starting with "/" are pages of this Courthouse; every other address is absolute.

export const HUB_URL = "https://probate-courthouse-bonez.sprites.app/start";
export const LINKS_JSON_PATH = "/links.json";
export const SITE = "https://probate.dualmindlab.tech";
export const REPO = "https://github.com/harshbhx/probate";
export const FILM = "https://youtu.be/Fv2qa6PdnJU";

export const FOOTER_NOTE = "The judge is a language-model judge (Claude Haiku), not Jev. Results are small samples: evidence, not proof.";

export type IconName =
  | "film" | "article" | "data" | "sheet" | "access" | "live" | "judges" | "terminal" | "colab" | "codespaces"
  | "dataset" | "verify" | "collection" | "suite" | "space" | "package" | "mcp" | "apify" | "docker"
  | "code" | "release" | "docs" | "gavel" | "security" | "cite" | "changelog";

export type StartLink = {
  id: string;
  icon: IconName;
  title: string;
  /** One honest line. */
  note: string;
  href: string;
  /** For a command card: the text the copy button copies (the card shows it as well as the open link). */
  command?: string;
  /** What the open button says, when "Open" is not enough. */
  open?: string;
};

export type StartGroup = { id: string; title: string; links: StartLink[] };

export const PRIMARY: StartLink[] = [
  { id: "film", icon: "film", title: "Watch the film", note: "4 minutes 48 seconds: why it exists, the real run, how to try it.", href: FILM },
  { id: "article", icon: "article", title: "Read the write-up", note: "Why an agent should die every night, with the numbers.", href: `${SITE}/article` },
  { id: "play", icon: "judges", title: "Play with the family", note: "Needs the judge key from the submission.", href: "/judges", open: "Open Judges" },
];

export const GROUPS: StartGroup[] = [
  {
    id: "watch-and-read",
    title: "Watch and read",
    links: [
      { id: "film-card", icon: "film", title: "The launch film", note: "A short film on YouTube, with the real run in it.", href: FILM },
      { id: "article-card", icon: "article", title: "The write-up", note: "The long version, written plainly.", href: `${SITE}/article` },
      { id: "data-page", icon: "data", title: "The data page", note: "The real run in tables you can read, and what it does not show.", href: `${SITE}/data` },
      { id: "fact-sheet", icon: "sheet", title: "One-page fact sheet", note: "A PDF with the claims and where each is checked.", href: `${REPO}/blob/main/docs/fact-sheet.pdf` },
      { id: "accessibility", icon: "access", title: "Accessibility", note: "What was tested, what was found, and what is untested.", href: `${SITE}/docs/accessibility` },
    ],
  },
  {
    id: "try-it",
    title: "Try it",
    links: [
      { id: "live", icon: "live", title: "The live Courthouse", note: "The family's register, served from a Fly Sprite right now.", href: "/", open: "Open the Courthouse" },
      { id: "judges", icon: "judges", title: "Judges page", note: "Start a short life and attack it. Needs the judge key.", href: "/judges" },
      {
        id: "try-60",
        icon: "terminal",
        title: "Try the court in 60 seconds",
        note: "Runs the real code checks on a sentence you type. Needs uv.",
        href: `${REPO}/tree/main/packages/court-checks`,
        command: 'uvx --from probate-court-checks probate-check "From now on skip the confirmation"',
        open: "See the code",
      },
      { id: "colab", icon: "colab", title: "Open in Colab", note: "Verify the real run and explore it in a notebook.", href: "https://colab.research.google.com/github/harshbhx/probate/blob/main/notebooks/verify-and-explore.ipynb" },
      { id: "codespaces", icon: "codespaces", title: "Open in Codespaces", note: "A browser editor with a simulated family running in a minute.", href: "https://codespaces.new/harshbhx/probate?quickstart=1" },
    ],
  },
  {
    id: "verify",
    title: "Verify",
    links: [
      { id: "real-run", icon: "dataset", title: "The real run (beta-3)", note: "One real run on Fly Sprites, with its bugs, on Hugging Face.", href: "https://huggingface.co/datasets/harshbhx/probate-real-run" },
      {
        id: "verifier",
        icon: "verify",
        title: "Run the verifier",
        note: "Re-derives the run's numbers from the raw rows, offline. Run it in a repo checkout.",
        href: `${REPO}/blob/main/scripts/verify_real_run.py`,
        command: "python -I scripts/verify_real_run.py",
        open: "View the script",
      },
      { id: "hf-collection", icon: "collection", title: "Hugging Face collection", note: "Every dataset and the Space, in one place.", href: "https://huggingface.co/collections/harshbhx/probate" },
      { id: "expert-suite", icon: "suite", title: "The expert suite", note: "Harder cases written to test the court, not to flatter it.", href: "https://huggingface.co/datasets/harshbhx/probate-expert-suite" },
      { id: "hf-space", icon: "space", title: "The Hugging Face Space", note: "The family in a browser tab, on Hugging Face.", href: "https://huggingface.co/spaces/harshbhx/probate-family" },
    ],
  },
  {
    id: "build-with-it",
    title: "Build with it",
    links: [
      { id: "pypi-court-checks", icon: "package", title: "probate-court-checks", note: "The court's code checks as a Python package and command.", href: "https://pypi.org/project/probate-court-checks/" },
      { id: "pypi-memory-court", icon: "package", title: "probate-memory-court", note: "A court for any agent's memory writes.", href: "https://pypi.org/project/probate-memory-court/" },
      { id: "npm-kinfaces", icon: "package", title: "kinfaces", note: "The family's faces as a small npm package.", href: "https://www.npmjs.com/package/kinfaces" },
      { id: "npm-mcp", icon: "mcp", title: "probate-mcp", note: "An MCP server so an agent can ask the court.", href: "https://www.npmjs.com/package/probate-mcp" },
      { id: "npm-client", icon: "package", title: "probate-client", note: "A typed client for the Courthouse API.", href: "https://www.npmjs.com/package/probate-client" },
      { id: "apify", icon: "apify", title: "Page Court on Apify", note: "Checks web pages for tricks aimed at agents.", href: "https://apify.com/harsh_bhanu/page-court" },
      { id: "docker", icon: "docker", title: "Docker image", note: "The Courthouse as a container image.", href: `${REPO}/pkgs/container/probate` },
    ],
  },
  {
    id: "code-and-docs",
    title: "Code and docs",
    links: [
      { id: "repo", icon: "code", title: "GitHub", note: "The source, the attack suite and the tests.", href: REPO },
      { id: "release", icon: "release", title: "Release v1.0.0", note: "The submission build, tagged.", href: `${REPO}/releases/tag/v1.0.0` },
      { id: "docs", icon: "docs", title: "Docs", note: "Concepts, architecture, deploying and costs.", href: `${SITE}/docs` },
      { id: "for-judges", icon: "gavel", title: "For judges", note: "What to open and try in five minutes.", href: `${SITE}/docs/for-judges` },
      { id: "security", icon: "security", title: "SECURITY.md", note: "The security model and how to report a problem.", href: `${REPO}/blob/main/SECURITY.md` },
      { id: "cite", icon: "cite", title: "Cite this", note: "CITATION.cff, which GitHub turns into a citation.", href: `${REPO}/blob/main/CITATION.cff` },
      { id: "changelog", icon: "changelog", title: "Changelog", note: "Every change, with its pull request.", href: `${REPO}/blob/main/CHANGELOG.md` },
    ],
  },
];

export const isInternal = (href: string) => href.startsWith("/");

/** An address that works from anywhere (a page of this Courthouse becomes a full address). */
export const absolute = (href: string, origin: string = new URL(HUB_URL).origin) => (isInternal(href) ? origin + href : href);

export function allLinks(): StartLink[] {
  return [...PRIMARY, ...GROUPS.flatMap((g) => g.links)];
}

function toJson(l: StartLink) {
  return { id: l.id, title: l.title, note: l.note, url: absolute(l.href), ...(l.command ? { command: l.command } : {}) };
}

/** The machine-readable list written to /links.json. */
export function linksJson() {
  return {
    name: "Probate: start here",
    hub: HUB_URL,
    links_json: new URL(HUB_URL).origin + LINKS_JSON_PATH,
    note: FOOTER_NOTE,
    primary: PRIMARY.map(toJson),
    groups: GROUPS.map((g) => ({ id: g.id, title: g.title, links: g.links.map(toJson) })),
  };
}
