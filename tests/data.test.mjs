import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { readFile } from 'node:fs/promises';

test('the offline return policy is script-free and all sample links resolve', async () => {
  const html = await readFile(new URL('../docs/examples/returns.html', import.meta.url), 'utf8');
  const index = await readFile(new URL('../docs/index.html', import.meta.url), 'utf8');
  const anchors = Array.from(
    index.matchAll(/href="examples\/returns\.html#(change-\d+)"/g),
    (m) => m[1]
  );
  assert.equal(anchors.length, 3);
  for (const id of anchors) assert(html.includes('id="' + id + '"'));
  assert(!/<(?:script|iframe|img|link)\b/i.test(html));
  assert.match(html, /default-src 'none'/);
});
