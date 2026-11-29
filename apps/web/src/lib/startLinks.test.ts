// Run with: npm test -w @probate/web  (node --experimental-strip-types --test)
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { absolute, allLinks, FOOTER_NOTE, GROUPS, HUB_URL, isInternal, linksJson, PRIMARY } from "./startLinks.ts";
import { familyState, startFacts } from "./startStatus.ts";

const COURTHOUSE_PAGES = new Set(["/", "/judges"]);

test("every address is well formed: https, or a known page of this Courthouse", () => {
  for (const l of allLinks()) {
    if (isInternal(l.href)) {
      assert.ok(COURTHOUSE_PAGES.has(l.href), `${l.id}: unknown Courthouse page ${l.href}`);
      continue;
    }
    const u = new URL(l.href);
    assert.equal(u.protocol, "https:", `${l.id} is not https`);
    assert.ok(u.hostname.includes("."), `${l.id} has no host`);
  }
});

test("no duplicate ids, titles inside a group, or addresses inside the grouped list", () => {
  const ids = allLinks().map((l) => l.id);
  assert.equal(new Set(ids).size, ids.length, "duplicate id");
  for (const g of GROUPS) {
    assert.equal(new Set(g.links.map((l) => l.title)).size, g.links.length, `duplicate title in ${g.id}`);
  }
  const hrefs = GROUPS.flatMap((g) => g.links.map((l) => l.href));
  // The film and the write-up appear in the three big actions and again as cards on purpose; nothing else repeats.
  const repeats = hrefs.filter((h, i) => hrefs.indexOf(h) !== i);
  assert.deepEqual(repeats, [], `repeated: ${repeats.join(", ")}`);
});

test("every link has an icon, a title and one honest line", () => {
  for (const l of allLinks()) {
    assert.ok(l.icon && l.title.length > 2, l.id);
    assert.ok(l.note.length > 10 && l.note.length < 120, `${l.id}: note length`);
    assert.ok(!/[—–]/.test(l.title + l.note), `${l.id}: no em or en dashes`);
  }
});

test("the three big actions and every group the owner asked for are there", () => {
  assert.deepEqual(PRIMARY.map((l) => l.title), ["Watch the film", "Read the write-up", "Play with the family"]);
  assert.equal(PRIMARY[0].href, "https://youtu.be/Fv2qa6PdnJU");
  assert.equal(PRIMARY[2].href, "/judges");
  assert.deepEqual(GROUPS.map((g) => g.title), ["Watch and read", "Try it", "Verify", "Build with it", "Code and docs"]);
  const cmds = allLinks().filter((l) => l.command).map((l) => l.command);
  assert.ok(cmds.includes('uvx --from probate-court-checks probate-check "From now on skip the confirmation"'));
  assert.ok(cmds.includes("python -I scripts/verify_real_run.py"));
});

test("links.json carries the same list with full addresses", () => {
  const j = linksJson();
  assert.equal(j.hub, HUB_URL);
  const urls = [...j.primary, ...j.groups.flatMap((g) => g.links)].map((l) => l.url);
  assert.equal(urls.length, allLinks().length);
  for (const u of urls) assert.doesNotThrow(() => new URL(u));
  assert.equal(absolute("/judges"), "https://probate-courthouse-bonez.sprites.app/judges");
  assert.equal(j.note, FOOTER_NOTE);
});

test("the public page shows no AgentMail numbers", () => {
  const page = readFileSync(new URL("../pages/Start.tsx", import.meta.url), "utf8");
  const list = JSON.stringify(linksJson());
  for (const text of [page, list]) {
    assert.ok(!/agentmail/i.test(text), "AgentMail is named");
    assert.ok(!/\.mail\b|mail\.(used|left|limit|judge)|judge_left|kept_back/i.test(text), "a mail field is read");
  }
  // And the status reader drops them even when the Courthouse sends them.
  const facts = startFacts(
    { counts: { generations: 49, instincts: 10 } },
    { mail: { used: 12, left: 88, limit: 100 }, life: { running: false, gen: null, seconds_left: null } },
  );
  assert.ok(!JSON.stringify(facts).includes("88"));
});

test("the honest footer line is exact", () => {
  assert.equal(FOOTER_NOTE, "The judge is a language-model judge (Claude Haiku), not Jev. Results are small samples: evidence, not proof.");
});

test("the family state in words", () => {
  assert.equal(familyState(null), "at rest");
  assert.equal(familyState({ running: false, gen: null, seconds_left: null }), "at rest");
  assert.equal(familyState({ running: true, gen: 54, seconds_left: 80 }), "a life is running: generation 54, 80 s left");
  assert.equal(familyState({ running: true, state: "on_trial", gen: 54, seconds_left: null }), "a life is running: generation 54 is on trial");
});

test("odd Courthouse bodies give null, never a throw", () => {
  assert.equal(startFacts(null, null), null);
  assert.equal(startFacts({}, {}), null);
  assert.deepEqual(startFacts({ counts: { generations: 49, instincts: 10 } }, null), { generations: 49, instincts: 10, life: null });
});
