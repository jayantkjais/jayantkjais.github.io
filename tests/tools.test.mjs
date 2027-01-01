import assert from 'node:assert/strict';
import { readFile, stat } from 'node:fs/promises';
import test from 'node:test';
import { brightenChanges, eagle, inspectBackup, readPhoto } from '../docs/samples.js';
import { checkMove } from '../docs/move-example.js';
import { asBookmarks, missingLinks } from '../docs/tabs-example.js';

const docs = new URL('../docs/', import.meta.url);
const sample = async name => new Response(await readFile(new URL('tools/' + name, docs)));
const markup = await readFile(new URL('index.html', docs), 'utf8');

test('each project has a local exercise, a live tool and its repository', () => {
  const ids = Array.from(markup.matchAll(/\bid="([^"]+)"/g), match => match[1]);
  assert.equal(ids.length, new Set(ids).size);
  for (const [, anchor] of markup.matchAll(/href="#([^"]+)"/g)) assert(ids.includes(anchor), anchor);

  const links = Array.from(markup.matchAll(/class="project-link" href="#([\w-]+)"/g), m => m[1]);
  assert.deepEqual(links, ['frameassay', 'keepsake-check', 'tabspool', 'pathlift', 'movelint']);
  for (const id of links) {
    const article = markup.split('<article class="project" id="' + id + '"')[1].split('</article>')[0];
    assert.ok(article.includes('https://github.com/jayantkjais/' + id + '"'));
    assert.ok(article.includes('href="https://jayantkjais.github.io/' + id + '/"'));
    assert.ok(article.includes('class="work"') && article.includes('<button'));
  }
});

test('local assets resolve and canonical links point at the account site', async () => {
  assert.ok(markup.includes('rel="canonical" href="https://jayantkjais.github.io/"'));
  for (const [, path] of markup.matchAll(/(?:src|href)="([^"#]+)(?:#[^"]*)?"/g)) {
    if (path.startsWith('https://')) {
      assert.match(path, /^https:\/\/(?:jayantkjais\.github\.io\/|github\.com\/jayantkjais(?:\/|$))/);
      continue;
    }
    const asset = new URL(path, docs);
    assert.ok(asset.href.startsWith(docs.href));
    assert.ok((await stat(asset)).size > 0, path);
  }
});

test('the two comparison labels stay bound to the actual FrameAssay files', async () => {
  for (const record of eagle) {
    assert.ok((await readPhoto(record, sample)).size > 0);
    await assert.rejects(() => readPhoto(record, async () => new Response('edited')), /no longer matches/);
  }
  assert.notEqual(eagle[0].digest, eagle[1].digest);
});

test('the difference map displays absolute RGB differences at tenfold gain, preserving alpha', () => {
  const pixels = new Uint8ClampedArray([4, 10, 201, 220, 0, 25, 26, 255]);
  brightenChanges([3, 12, 201, 50, 255, 0, 0, 128], pixels);
  assert.deepEqual([...pixels], [10, 20, 0, 220, 255, 250, 255, 255]);
  assert.throws(() => brightenChanges([1], []), /sizes differ/);
});

test('backup verification finds the renamed photo, lost clip and changed caption', async () => {
  const results = await inspectBackup(sample);
  assert.equal(results.filter(r => r.status === 'same').length, 3);
  assert.deepEqual(results.filter(r => r.status !== 'same'), [
    { path: 'Vernazza/Harbour.jpg', status: 'renamed', copy: 'Italy/Marina.jpg' },
    { path: 'Postcards/Departure.mov', status: 'missing' },
    { path: 'At sea/Sail.jpg.json', status: 'changed' },
  ]);
  await assert.rejects(() => inspectBackup(async () => { throw new Error('Unavailable'); }), /Unavailable/);
});

test('a list of 17 with two repeated addresses and five shared links yields ten missing bookmarks', async () => {
  const text = async name => (await sample(name)).text();
  const result = missingLinks(await text('reading-list.txt'), await text('already-saved.txt'));
  assert.equal(result.length, 10);
  assert.equal(new Set(result.map(row => row.url)).size, 10);
  const selected = result.filter(row => row.group !== 'Weekend trip');
  const output = asBookmarks(selected);
  assert.equal(output.match(/<DT><A HREF=/g).length, 8);
  assert.doesNotMatch(output, /Weekend trip|nasa\.gov|<script/i);
});

test('moving a file out of its service loses three rules. The alternate folder retains them', () => {
  assert.deepEqual(checkMove('package'), {
    path: 'packages/refunds/refund.ts', owners: '@platform', tests: false, guide: false, changes: 3,
  });
  assert.deepEqual(checkMove('service'), {
    path: 'services/payments/lib/refund.ts', owners: '@payments', tests: true, guide: true, changes: 0,
  });
  assert.throws(() => checkMove('elsewhere'), /Unexpected destination/);
});
