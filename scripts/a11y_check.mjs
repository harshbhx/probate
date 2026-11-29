// Repeatable axe-core pass against local builds; see docs/ACCESSIBILITY.md. CI runs the six-page, WCAG-only,
// site-only form of it (the second command below).
//
//   node scripts/a11y_check.mjs --site http://127.0.0.1:4747 --web http://127.0.0.1:4848 \
//        [--axe path/to/axe.min.js] [--chrome path/to/chrome] [--json out.json] [--verbose]
//   node scripts/a11y_check.mjs --only site --set key6 --wcag --axe path/to/axe.min.js
//
//   --only site     skip the live family (apps/web): needs only the static export of apps/site
//   --set key6      check just six pages (/, /data, /docs/for-judges, /docs/results,
//                   /docs/architecture/connectors, /article) instead of the full list
//   --extra /a,/b   more site pages to check
//   --themes        colour schemes to check, emulated with prefers-color-scheme (default: dark,light)
//   --wcag          WCAG 2.0/2.1/2.2 A and AA rules only; without it axe's best-practice rules count too
//   --targets       also list controls under 44 CSS px on the phone viewport (information; does not fail the run)
//
// Needs Node 22+ (global WebSocket/fetch), a system Chrome, and axe-core. axe-core is not a repo
// dependency: install it anywhere (`npm i axe-core` in a scratch folder) and pass --axe, or set
// AXE_PATH. Serve apps/site/out and a static-preview build of apps/web with scripts/a11y_serve.mjs first
// (docs/ACCESSIBILITY.md has the whole recipe).
import { spawn } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const args = Object.fromEntries(
  process.argv.slice(2).reduce((a, v, i, all) => (v.startsWith('--') ? [...a, [v.slice(2), all[i + 1]?.startsWith('--') || all[i + 1] === undefined ? true : all[i + 1]]] : a), []),
);
const site = args.site || 'http://127.0.0.1:4747';
const web = args.web || 'http://127.0.0.1:4848';
const axePath = args.axe || process.env.AXE_PATH;
const chromePath =
  args.chrome ||
  process.env.CHROME_PATH ||
  ['C:/Program Files/Google/Chrome/Application/chrome.exe', '/usr/bin/google-chrome', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find(existsSync);
if (!axePath || !existsSync(axePath)) throw new Error('Pass --axe <path to axe.min.js> (or AXE_PATH); install axe-core outside the repo.');
if (!chromePath) throw new Error('Chrome not found; pass --chrome.');
const axeSource = readFileSync(axePath, 'utf8');

const ALL_PAGES = [
  [site, '/', 'landing /'],
  [site, '/docs', 'docs /docs'],
  [site, '/docs/journey', 'docs /docs/journey'],
  [site, '/docs/for-judges', 'docs /docs/for-judges'],
  [site, '/docs/reference/api', 'docs /docs/reference/api'],
  [web, '/', 'web /'],
  [web, '/trial/3', 'web /trial/3'],
  [web, '/gen/3', 'web /gen/3'],
  [web, '/instincts', 'web /instincts'],
  [web, '/evidence', 'web /evidence'],
  [web, '/judges', 'web /judges (locked)'],
  [web, '/judges', 'web /judges (key refused)', () => typeKey('bad')],
  [web, '/judges', 'web /judges (unlocked)', () => typeKey('good')],
];
const KEY6 = ['/', '/data', '/docs/for-judges', '/docs/results', '/docs/architecture/connectors', '/article'];
const PAGES = ALL_PAGES.filter(([base, path]) => (args.only === 'site' ? base === site : true) && (args.set === 'key6' ? base === site && KEY6.includes(path) : true));
if (args.set === 'key6') for (const p of KEY6) if (!PAGES.some(([, path]) => path === p)) PAGES.push([site, p, `site ${p}`]);
if (args.extra) for (const p of String(args.extra).split(',')) PAGES.push([site, p, `site ${p}`]); // --extra /accessibility,/links
const THEMES =String(args.themes || 'dark,light').split(',');
const VIEWPORTS = [
  { name: 'mobile 390x844', width: 390, height: 844, mobile: true, dsf: 2 },
  { name: 'desktop 1440x900', width: 1440, height: 900, mobile: false, dsf: 1 },
];

const port = 9600 + Math.floor(Math.random() * 300);
const profile = mkdtempSync(join(tmpdir(), 'a11y-'));
const chrome = spawn(chromePath, ['--headless=new', `--remote-debugging-port=${port}`, '--hide-scrollbars', `--user-data-dir=${profile}`, 'about:blank'], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let targets;
for (let i = 0; i < 60; i++) {
  try { targets = await (await fetch(`http://127.0.0.1:${port}/json`)).json(); if (targets.length) break; } catch { /* retry */ }
  await sleep(250);
}
const ws = new WebSocket(targets.find((t) => t.type === 'page').webSocketDebuggerUrl);
await new Promise((r) => (ws.onopen = r));
let id = 0; const pending = new Map();
ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && pending.has(d.id)) { pending.get(d.id)(d.result ?? d.error); pending.delete(d.id); } };
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async (expression) => {
  const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
  if (r.exceptionDetails) throw new Error(`page script failed: ${r.exceptionDetails.exception?.description ?? r.exceptionDetails.text}`);
  return r.result?.value;
};

// Judges page states: needs the stand-in judge API from scripts/a11y_serve.mjs (key "good" unlocks).
async function typeKey(key) {
  await ev(`document.getElementById('judge-key').focus()`);
  await send('Input.insertText', { text: key });
  await ev(`document.querySelector('form button[type=submit]').click()`);
  await sleep(1200);
}

const results = [];
try {
  await send('Page.enable');
  for (const theme of THEMES) {
  await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: theme }] });
  for (const vp of VIEWPORTS) {
    await send('Emulation.setDeviceMetricsOverride', { width: vp.width, height: vp.height, deviceScaleFactor: vp.dsf, mobile: vp.mobile });
    await send('Emulation.setTouchEmulationEnabled', { enabled: vp.mobile });
    for (const [base, path, label, setup] of PAGES) {
      await send('Storage.clearDataForOrigin', { origin: new URL(base).origin, storageTypes: 'all' }); // forget any judge key
      await send('Page.navigate', { url: base + path });
      await sleep(2500);
      if (await ev(`/Not in the register|could not be found|404/i.test(document.body.innerText.slice(0,400))`)) throw new Error(`${label} rendered a not-found page; is the server mapping /x to x.html?`);
      if (setup) await setup();
      // Scroll through once so reveal-on-scroll content is painted, and finish at the bottom so the pinned
      // statement (lit by scroll position) is in its final state when axe measures colour.
      await ev(`(async()=>{const h=document.documentElement.scrollHeight;for(let y=0;y<h;y+=400){scrollTo(0,y);await new Promise(r=>setTimeout(r,40));}scrollTo(0,h);await new Promise(r=>setTimeout(r,800));})()`);
      // Entrance animations (the case list, the terminal) fade text in; axe must not measure it half way. Wait up to 6 s
      // for every finite animation to end.
      await ev(`(async()=>{for(let i=0;i<60;i++){if(!document.getAnimations().some(a=>a.effect&&a.effect.getTiming().iterations!==Infinity&&a.playState==='running'))return;await new Promise(r=>setTimeout(r,100));}})()`);
      await send('Runtime.evaluate', { expression: axeSource });
      if ((await ev('typeof axe')) !== 'object') throw new Error(`axe did not load on ${label}`);
      const out = await ev(`axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa'${args.wcag ? '' : ",'best-practice'"}]}}).then(r=>r.violations.map(v=>({id:v.id,impact:v.impact,help:v.help,nodes:v.nodes.map(n=>({target:n.target.join(' '),summary:n.failureSummary.slice(0,240)}))})))`);
      if (!Array.isArray(out)) throw new Error(`axe returned nothing on ${label}`);
      const shown = await ev(`document.documentElement.classList.contains('light') ? 'light' : 'dark'`);
      if (args.only === 'site' && shown !== theme) throw new Error(`${label}: asked for the ${theme} theme but the page shows ${shown}`);
      results.push({ page: label, theme, viewport: vp.name, violations: out ?? [] });
      if (args.targets && vp.mobile) {
        const small = await ev(`[...document.querySelectorAll('a[href],button,summary,input,select,[role=button]')].filter(e=>{const r=e.getBoundingClientRect();const cs=getComputedStyle(e);if(!r.width||cs.visibility==='hidden'||e.closest('[hidden],[aria-hidden=true]'))return false;const inline=e.tagName==='A'&&cs.display==='inline'&&!e.closest('nav,footer,header');return !inline&&(r.height<44||r.width<44)&&!e.classList.contains('sr-only')&&r.height>1}).map(e=>(e.getAttribute('aria-label')||e.textContent.trim()).slice(0,40)+' '+Math.round(e.getBoundingClientRect().width)+'x'+Math.round(e.getBoundingClientRect().height))`);
        console.log(`   targets under 44px: ${small.length}${small.length ? ' ' + [...new Set(small)].slice(0, 8).join(' | ') : ''}`);
        results.at(-1).smallTargets = small;
      }
      const nodes = (out ?? []).reduce((a, v) => a + v.nodes.length, 0);
      console.log(`${theme.padEnd(5)} ${vp.name.padEnd(17)} ${label.padEnd(26)} rules=${(out ?? []).length} nodes=${nodes}`);
      if (args.verbose) for (const v of out ?? []) { console.log(`   [${v.impact}] ${v.id}: ${v.help}`); for (const n of v.nodes.slice(0, 5)) console.log(`      ${n.target}\n         ${n.summary}`); }
    }
  }
  }
} finally {
  chrome.kill();
  await sleep(500);
  try { rmSync(profile, { recursive: true, force: true }); } catch { /* ignore */ }
}
const total = results.reduce((a, r) => a + r.violations.reduce((b, v) => b + v.nodes.length, 0), 0);
console.log(`TOTAL violating nodes: ${total}`);
if (typeof args.json === 'string') writeFileSync(args.json, JSON.stringify(results, null, 1));
process.exit(total ? 1 : 0);
