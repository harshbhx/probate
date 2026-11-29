// /accessibility: an honest statement of what was done, what was measured (by us, locally, on a named date and with named
// tool versions) and what is still known to be wrong. The numbers are copied from the runs of scripts/a11y_check.mjs and
// Lighthouse; none is estimated. Change them only by re-running the checks (docs/ACCESSIBILITY.md says how).
import type { Metadata } from 'next';
import Link from '@/components/intent-link';
import { githubUrl } from '@/lib/shared';

export const metadata: Metadata = {
  title: 'Accessibility statement',
  description:
    'What the Probate site does for accessibility, what we measured with axe-core and Lighthouse on six key pages in light and dark, and what is still known to be wrong.',
};

const PAGES = ['/', '/data', '/docs/for-judges', '/docs/results', '/docs/architecture/connectors', '/article'];
const repo = githubUrl || 'https://github.com/harshbhx/probate';

function H2({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <h2 id={id} className="mt-12 scroll-mt-24 border-t border-line pt-10 font-display text-[32px] font-[420] leading-[1.1] tracking-[-0.02em] sm:text-[38px]">
      {children}
    </h2>
  );
}

export default function AccessibilityPage() {
  return (
    <article className="mx-auto w-full max-w-3xl px-5 pb-24 pt-12 sm:px-6 sm:pt-20">
      <p className="text-[13.5px] text-gilt">Statement of 29 November 2026</p>
      <h1 className="mt-3 font-display text-[44px] font-[420] leading-[1.04] tracking-[-0.03em] sm:text-[60px]">Accessibility statement</h1>
      <p className="mt-5 text-[18px] leading-relaxed text-silver">
        We aim for WCAG 2.2 AA on the landing page, the docs, the data page and the write-up. This page says what we did, what we measured and
        what is still wrong. Every number below comes from a run we did ourselves on that date; none is an estimate, and none is a
        legal conformance claim. Nobody outside the project has audited the site.
      </p>

      <div className="prose prose-invert mt-8 max-w-none text-[16px] leading-[1.7] text-silver prose-headings:text-moon prose-a:text-moon prose-a:decoration-gilt/50 prose-strong:text-moon prose-li:my-1">
        <H2 id="done">What we did</H2>
        <ul>
          <li>
            <strong>Light and dark themes.</strong> The site follows your system setting (<code>prefers-color-scheme</code>). The sun or moon button in the
            header switches it, with a 44 px target, and the choice is kept in <code>localStorage</code>; if storage is blocked the switch still works for
            that visit. Without JavaScript the page is dark.
          </li>
          <li>
            <strong>Reduced motion.</strong> With <code>prefers-reduced-motion: reduce</code> nothing non-essential moves: headlines are final, counters show their
            end values, the scroll film shows its last frame, and the two animated pictures on the data page start paused. The site has no video or audio elements, so nothing autoplays with sound or without it.
          </li>
          <li>
            <strong>Animated pictures have a pause button.</strong> The two GIFs on <Link href="/data">/data</Link> have a text description, a visible
            &quot;Pause animation&quot; button, and a still picture of the same figure that replaces them when paused.
          </li>
          <li>
            <strong>Forced colours.</strong> A <code>forced-colors: active</code> style sheet keeps focus rings, buttons and pop-ups visible with the system palette.
          </li>
          <li>
            <strong>Print.</strong> Pages print as plain documents: light colours, no header, footer, menu or search, text that scrolls in is shown, and the address is written
            after each outside link in running text.
          </li>
          <li>
            <strong>Keyboard and focus.</strong> Every control can be reached with Tab and has a visible focus ring (gilt, 2 px). A &quot;Skip to content&quot; link is
            the first stop on the landing, data and write-up pages; the docs have the framework&apos;s own skip link.
          </li>
          <li>
            <strong>Touch targets.</strong> On a phone, the header, menus, footer and docs navigation controls are at least 44 px tall (see the known issues for what is not).
          </li>
          <li>
            <strong>Language and images.</strong> Every page declares <code>lang=&quot;en&quot;</code>. Every image has alt text; the product screenshots, charts and GIFs
            describe what they show.
          </li>
          <li>
            <strong>Content first.</strong> The text is in the HTML, so the pages read without JavaScript and in reader modes. The docs are also served as plain text at{' '}
            <a href="/llms.txt">/llms.txt</a>.
          </li>
        </ul>

        <H2 id="measured">What we measured</H2>
        <p>
          Six key pages (<code>{PAGES.join('</code>, <code>')}</code>), each in the light and the dark theme, on a build made from the commit of this page, served locally and
          opened in Google Chrome 158.0.8127.38 on Windows 11. The theme was asked for the way a visitor would: <code>prefers-color-scheme</code> for axe, and the saved
          setting for Lighthouse.
        </p>
        <div tabIndex={0} role="region" aria-label="Accessibility results table" className="not-prose my-6 overflow-x-auto rounded-xl border border-line">
          <table className="w-full min-w-[34rem] text-left text-[14px]">
            <caption className="sr-only">Accessibility results, six pages, light and dark</caption>
            <thead className="bg-night-3 text-silver">
              <tr>
                <th scope="col" className="px-4 py-2.5 font-medium">Check</th>
                <th scope="col" className="px-4 py-2.5 font-medium">Runs</th>
                <th scope="col" className="px-4 py-2.5 font-medium">Result</th>
              </tr>
            </thead>
            <tbody className="[&_td]:border-t [&_td]:border-line [&_td]:px-4 [&_td]:py-2.5 [&_th]:border-t [&_th]:border-line [&_th]:px-4 [&_th]:py-2.5 [&_th]:font-normal">
              <tr>
                <th scope="row">axe-core 4.14.1, WCAG 2.0, 2.1 and 2.2 A and AA rules</th>
                <td>6 pages × 2 themes × 2 widths (390 and 1440 px) = 24</td>
                <td className="text-moon"><strong>0 violations</strong> in all 24</td>
              </tr>
              <tr>
                <th scope="row">Lighthouse 12.8.2, Accessibility category, phone profile</th>
                <td>6 pages × 2 themes = 12</td>
                <td className="text-moon"><strong>100</strong> on all 12</td>
              </tr>
              <tr>
                <th scope="row">Lighthouse 12.8.2, Accessibility category, desktop profile</th>
                <td>6 pages × 2 themes = 12</td>
                <td className="text-moon"><strong>100</strong> on all 12</td>
              </tr>
              <tr>
                <th scope="row">axe best-practice rules (not WCAG), same 24 runs</th>
                <td>24</td>
                <td>One rule, <code>region</code> (moderate): 12 runs on 3 docs pages flag a few nodes (see below). Nothing else.</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          Lighthouse and axe test what a program can test; a score of 100 is not the same as an accessible page. A person with a screen reader, a switch or a
          magnifier will find things they cannot.
        </p>

        <H3>Fixed because of these runs</H3>
        <ul>
          <li>The light theme first failed axe&apos;s colour-contrast rule on the landing page&apos;s code samples (the highlighter only has a dark palette), and on one grey comment colour. The samples now keep a dark surface in both themes.</li>
          <li>Enlarging every button on a phone put a 44 px copy button over the code in the docs, which axe flagged as a partly hidden target. Copy buttons keep their own size now (see the known issues).</li>
          <li>The gilt accent, the green, the red and the amber each have a darker value in the light theme so text in those colours stays at 4.5:1 or better.</li>
        </ul>

        <H2 id="known">Known issues and what we did not test</H2>
        <ul>
          <li>
            <strong>Small targets on phones.</strong> The header, menus, footer and chips are at least 44 px. Still under 44 px at 390 px wide: the &quot;Copy&quot; and anchor-link
            buttons on code blocks and headings (24 px), the &quot;Copy Markdown&quot; and &quot;Open&quot; buttons on docs pages (about 30 px tall), and some links inside tables and cards of the docs.
            Our own count with <code>--targets</code> (links that are not plain running text, and buttons, under 44 px at 390 px wide) was 0 on the landing page, 0 on /data,
            30 on /docs/for-judges, 27 on /docs/results, 29 on /docs/architecture/connectors and 16 on /article. These pass axe&apos;s WCAG 2.2 AA target-size rule
            (24 px minimum, with exceptions), but not our own 44 px aim.
          </li>
          <li>
            <strong>axe &quot;region&quot; notes.</strong> The docs framework puts its &quot;skip to page&quot; link and the table of contents outside a landmark, which axe reports as a
            best-practice note (not a WCAG failure). We do not write those parts.
          </li>
          <li>
            <strong>Screen readers.</strong> Not tested with VoiceOver, NVDA, JAWS or TalkBack. Only axe and Lighthouse, which do not read the page aloud.
          </li>
          <li>
            <strong>Forced colours.</strong> Emulated in Chrome (<code>forced-colors: active</code>) and looked at; not tested on real Windows High Contrast.
          </li>
          <li>
            <strong>Print.</strong> Checked by printing to PDF from Chrome, not on paper or in other browsers.
          </li>
          <li>
            <strong>Other browsers.</strong> Only Chrome was tested. Firefox and Safari are expected to work and are untested.
          </li>
          <li>
            <strong>The live family site (the Courthouse web app) is dark only</strong> and has no <code>forced-colors</code> rules. It has its own surfaces and colours, so a light theme
            is not a small, safe change, and we did not make it. Its reduced-motion rule is shared with this site. Its earlier axe results are in the{' '}
            <Link href="/docs/accessibility">docs accessibility page</Link>.
          </li>
          <li>
            <strong>Pages we did not measure in light.</strong> The other docs pages and <Link href="/links">/links</Link> were checked in dark only (the earlier 48-page pass). The light theme on
            them is expected to match, and is not shown.
          </li>
          <li>
            <strong>Text over the hero glow</strong> and words that are dim on purpose until you scroll to them cannot be judged by axe.
          </li>
        </ul>

        <H2 id="rerun">Repeat the checks</H2>
        <p>
          <code>node scripts/a11y_check.mjs --only site --set key6 --axe path/to/axe.min.js</code> runs the axe pass above (add <code>--wcag</code> to leave out best-practice rules, and{' '}
          <code>--targets</code> to list small targets); the same WCAG-only run is a step in our CI. The recipe, including how Lighthouse was run in both themes, is in{' '}
          <a href={`${repo}/blob/main/docs/ACCESSIBILITY.md`}>docs/ACCESSIBILITY.md</a>.
        </p>

        <H2 id="report">Report a barrier</H2>
        <p>
          If something is hard or impossible to use, <a href={`${repo}/issues/new?template=accessibility.yml`}>open an accessibility issue</a>. It asks which page, what you
          were trying to do and what got in the way; you do not need to know WCAG. This is a one-person project, so replies are best effort.
        </p>
      </div>
    </article>
  );
}

function H3({ children }: { children: React.ReactNode }) {
  return <h3 className="mt-8 text-[20px] font-medium text-moon">{children}</h3>;
}
