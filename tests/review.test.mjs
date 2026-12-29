import assert from 'node:assert/strict';
import test from 'node:test';
import { snapshots } from '../docs/patches.js';

test('the table examples preserve quotes, digit separators and literal placeholder text', () => {
  const [city, numbers, literal] = snapshots;
  assert.equal(city.before.length, 3);
  assert.equal(numbers.before.length, 1);
  assert.deepEqual(city.after, ['"York, PA, USA"', '24']);
  assert.deepEqual(numbers.after, ["123'456.7", "9'876'543.21"]);
  assert.deepEqual(literal.after, ['"__COMMA__"', 'two']);
  for (const sample of snapshots) assert.notDeepEqual(sample.before, sample.after);
});
