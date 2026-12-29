import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, stat } from 'node:fs/promises';

const origin = new URL('../docs/', import.meta.url);
const html = await readFile(new URL('index.html', origin), 'utf8');
const ids = Array.from(html.matchAll(/\bid="([^"]+)"/g), ([, id]) => id);

test('project links and page anchors are unique and resolve', () => {
  assert.equal(ids.length, new Set(ids).size);
  for (const [, anchor] of html.matchAll(/href="#([^"]+)"/g)) {
    assert(ids.includes(anchor), anchor);
  }
  const tabs = [...html.matchAll(/id="choose-([^"]+)"\s+href="#([^"]+)"/g)];
  const panelIds = [...html.matchAll(/<article id="([^"]+)"/g)].map((m) => m[1]);
  assert.deepEqual(panelIds, [
    'static-copy-diff',
    'pages-redirect-check',
    'csv-intake-check',
    'contact-form-checklist',
  ]);
  assert.deepEqual(
    tabs.map((m) => m[1]),
    panelIds
  );
  assert.deepEqual(
    tabs.map((m) => m[2]),
    panelIds
  );
  for (const id of panelIds) {
    assert(html.includes('href="https://github.com/jayantkjais/' + id + '"'), id);
  }
});

test('the portfolio can be served without an asset CDN or an account path', async () => {
  assert(html.includes('rel="canonical" href="https://jayantkjais.github.io/"'));
  assert(!html.includes('github.io/jayantkjais/'));
  for (const [, file] of html.matchAll(/(?:src|href)="([^"#]+)(?:#[^"]*)?"/g)) {
    if (file.startsWith('https://')) continue;
    const url = new URL(file, origin);
    assert(url.href.startsWith(origin.href));
    assert((await stat(url)).size > 0, file);
  }
});

test('each patch has an example and a distinct link to its pull request', () => {
  const patches = html.split(/<details class="patch" id="[^"]+">/).slice(1);
  assert(patches.length >= 8);
  const links = new Set();
  for (const part of patches) {
    const block = part.split('</details>')[0];
    const href = block.match(/href="(https:\/\/github\.com\/[^/]+\/[^/]+\/pull\/\d+)"/);
    assert(href && block.includes('<code>') && block.includes('<summary>'));
    assert(block.includes('class="old"') && block.includes('class="new"'));
    links.add(href[1]);
  }
  assert.equal(links.size, patches.length);
});
