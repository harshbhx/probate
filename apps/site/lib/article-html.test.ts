// The built article must not print a React node as text (it once showed "[object Object]" in the contents list).
// Runs against out/ after `npm run build`; skipped when there is no build.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';

const file = new URL('../out/article.html', import.meta.url);

test('the built article has no "[object Object]" and its contents list has the section titles', { skip: !existsSync(file) }, () => {
  const html = readFileSync(file, 'utf8');
  assert.ok(!html.includes('[object Object]'));
  assert.ok(html.includes('Agents that remember can be poisoned'));
  assert.ok(html.includes('What a life looks like'));
});
