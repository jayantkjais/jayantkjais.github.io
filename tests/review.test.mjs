import assert from 'node:assert/strict';
import test from 'node:test';
import { returnWindow, reminder, testPhrase } from '../docs/review.js';
import { snapshots } from '../docs/patches.js';

test('each policy includes its final day', () => {
  for (const [day, state] of [
    [1, 'both'],
    [14, 'both'],
    [15, 'changed'],
    [30, 'changed'],
    [31, 'neither'],
    [45, 'neither'],
  ]) {
    assert.equal(returnWindow(day).result, state);
  }
});

test('the comparison rejects days outside the slider', () => {
  for (const invalid of [0, -1, 2.5, 46, '30', null, NaN])
    assert.throws(() => returnWindow(invalid), RangeError);
});

test('inbox instructions follow evidence rather than the number checked', () => {
  const message = (...done) => reminder(new Set(done), 'FORM-TEST-B35BFC02');
  assert.match(message(), /never sends/);
  assert.match(message('arrived'), /Confirm/);
  assert.match(message('sent', 'reply'), /FORM-TEST-B35BFC02/);
  assert.match(message('sent', 'arrived'), /Reply/);
  assert.match(message('sent', 'arrived', 'reply'), /remaining/);
  assert.match(message('find', 'links', 'type', 'error', 'sent', 'arrived', 'reply'), /All seven/);
});

test('the test phrase is safe to copy into plain text', () => {
  assert.match(testPhrase(), /^FORM-TEST-[A-F0-9]{8}$/);
});

test('the table examples preserve quotes, digit separators and literal placeholder text', () => {
  const [city, numbers, literal] = snapshots;
  assert.equal(city.before.length, 3);
  assert.equal(numbers.before.length, 1);
  assert.deepEqual(city.after, ['"York, PA, USA"', '24']);
  assert.deepEqual(numbers.after, ["123'456.7", "9'876'543.21"]);
  assert.deepEqual(literal.after, ['"__COMMA__"', 'two']);
  for (const sample of snapshots) assert.notDeepEqual(sample.before, sample.after);
});
