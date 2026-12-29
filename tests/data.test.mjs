import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { readFile } from 'node:fs/promises';
import { parseTable, inspectTable, schemaFor } from '../docs/csv.js';
import { checkRedirects } from '../docs/redirects/check.js';
import { evaluateExpectations } from '../docs/redirects/expectations.js';

test('commas, double quotes and embedded newlines are field content', () => {
  const parsed = parseTable('\uFEFFcode,note\r\n1,"Hi,\r\n""there""."\r\n2,x\r\n1,\r\n');
  assert.deepEqual(parsed.header, ['code', 'note']);
  assert.deepEqual(
    parsed.rows.map((r) => r.fields),
    [
      ['1', 'Hi,\r\n"there".'],
      ['2', 'x'],
      ['1', ''],
    ]
  );
  assert.deepEqual(inspectTable(parsed, ['code']), [{ line: 5, first: 2, code: 'duplicate_key' }]);
});

test('preserve significant whitespace, empty fields and line positions', () => {
  const parsed = parseTable('name,colour\rA,\r A,\rA,\r\r');
  assert.deepEqual(inspectTable(parsed, ['name', 'colour']), [
    { line: 4, first: 2, code: 'duplicate_key' },
    { line: 5, code: 'row_width', expected: 2, actual: 0 },
  ]);
});

test('multi-column keys cannot collide on delimiters, partial matches or object keys', () => {
  const parsed = parseTable('a,b\n"x,y",z\nx,"y,z"\n__proto__,constructor\nx,"y,z"\n');
  assert.deepEqual(inspectTable(parsed, ['a', 'b']), [
    { line: 5, first: 3, code: 'duplicate_key' },
  ]);
  assert.deepEqual(inspectTable(parsed, []), []);
  assert.throws(() => inspectTable(parsed, ['missing']), /current column/);
});

test('invalid headers and malformed quotes fail closed', () => {
  for (const input of ['', '\n', 'a, ,b', 'a,b,a', 'a\n"unterminated', 'a\n"ok"x']) {
    assert.throws(() => parseTable(input));
  }
});

test('limits are checked before expensive work', () => {
  assert.equal(parseTable('x\n' + 'a\n'.repeat(1000)).rows.length, 1000);
  assert.throws(() => parseTable('x\n' + 'a\n'.repeat(1001)), /1,000/);
  assert.throws(() => parseTable('x\n' + 'x'.repeat(50000)), /50,000/);
  assert.throws(() => parseTable('name,'.repeat(64) + 'extra'), /64/);
  assert.throws(() => parseTable('x'.repeat(201)), /200/);
});

test('schema downloads contain the ordered header and optional keys', () => {
  const { header } = parseTable('sku,color\nsecret,other');
  assert.deepEqual(schemaFor(header, []), { delimiter: 'comma', exact_header: ['sku', 'color'] });
  assert.deepEqual(schemaFor(header, ['sku']), {
    delimiter: 'comma',
    exact_header: ['sku', 'color'],
    key: ['sku'],
  });
});

test('the redirect examples resolve and report changes when edited', () => {
  const text = '/old/* /news/:splat 301';
  const suite = [
    { path: '/old/42', status: 301, to: '/news/42' },
    { path: '/elsewhere', to: null },
  ];
  assert.equal(evaluateExpectations(checkRedirects(text).rules, suite).counts.pass, 2);
  assert.equal(
    evaluateExpectations(checkRedirects(text.replace('/news/', '/new/')).rules, suite).counts.fail,
    1
  );
});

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
