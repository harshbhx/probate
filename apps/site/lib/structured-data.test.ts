import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { datasetLd, softwareLd, validateLd } from './structured-data.ts';

const SITE = 'https://probate.dualmindlab.tech';

test('Dataset JSON-LD has every required property and the stated facts', () => {
  const ld = datasetLd(SITE);
  assert.deepEqual(validateLd(ld), []);
  assert.equal(ld.version, 'beta-3');
  assert.equal(ld.datePublished, '2026-11-29');
  assert.equal(ld.creator.name, 'Harsh Bhanushali');
  assert.equal(ld.url, `${SITE}/data`);
  assert.ok(ld.distribution[0].contentUrl.startsWith('https://huggingface.co/datasets/harshbhx/probate-real-run'));
  assert.equal(ld.isAccessibleForFree, true);
});

test('SoftwareSourceCode JSON-LD points at the repository', () => {
  const ld = softwareLd(SITE);
  assert.deepEqual(validateLd(ld), []);
  assert.equal(ld.codeRepository, 'https://github.com/harshbhx/probate');
});

test('validateLd reports a missing property', () => {
  const ld: Record<string, unknown> = { ...datasetLd(SITE) };
  delete ld.license;
  assert.deepEqual(validateLd(ld), ['Dataset: missing license']);
});

test('the JSON-LD matches CITATION.cff', () => {
  const cff = readFileSync(new URL('../../../CITATION.cff', import.meta.url), 'utf8');
  assert.match(cff, /version: "beta-3"/);
  assert.match(cff, /url: "https:\/\/huggingface\.co\/datasets\/harshbhx\/probate-real-run"/);
});

test('security.txt and the manifest carry the required fields', () => {
  const txt = readFileSync(new URL('../public/.well-known/security.txt', import.meta.url), 'utf8');
  assert.match(txt, /^Contact: https:\/\/github\.com\/harshbhx\/probate\/security\/advisories\/new$/m);
  assert.match(txt, /^Expires: 2027-11-29/m);
  assert.match(txt, /^Preferred-Languages: en$/m);
  assert.match(txt, /^Canonical: https:\/\/probate\.dualmindlab\.tech\/\.well-known\/security\.txt$/m);
  const m = JSON.parse(readFileSync(new URL('../public/manifest.webmanifest', import.meta.url), 'utf8'));
  assert.equal(m.display, 'standalone');
  assert.ok(m.name && m.short_name && m.theme_color && m.background_color);
  for (const i of m.icons) readFileSync(new URL(`../public${i.src}`, import.meta.url));
  assert.ok(m.icons.some((i: { sizes: string }) => i.sizes === '192x192') && m.icons.some((i: { sizes: string }) => i.sizes === '512x512'));
});
