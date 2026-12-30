import { test } from 'node:test';
import assert from 'node:assert/strict';
import { timestamp, tonight } from '../docs/demos.js';
import { seatRequest } from '../docs/ticket.js';

test('a restored asset keeps the original seat choices in the open tab', () => {
  const broken = seatRequest('old');
  const repaired = seatRequest('retained');
  assert.equal(broken.status, 404);
  assert.equal(broken.seats, null);
  assert.equal(repaired.file, broken.file);
  assert.equal(repaired.status, 200);
  assert.equal(repaired.seats, 'Upper deck, seats 6–10');
});

test('a fresh page requests a different file and receives the new seat list', () => {
  const fresh = seatRequest('refreshed');
  assert.notEqual(fresh.file, seatRequest('old').file);
  assert.equal(fresh.status, 200);
  assert.equal(fresh.seats, 'Upper deck, seats 4–9');
  assert.throws(() => seatRequest('unknown'), /Unknown booking state/);
});

test('the same two frames display different times at a minute boundary', () => {
  const fixed = [];
  for (let frame = 1770; frame <= 1824; frame++) {
    const { before, after } = timestamp(frame);
    if (before !== after) fixed.push(frame);
    assert.doesNotMatch(after, /:60/);
  }
  assert.deepEqual(fixed, [1797, 1798]);
  assert.deepEqual(timestamp(1797), { time: '59.960', before: '0:60.0', after: '1:00.0' });
  assert.equal(timestamp(1799).before, '1:00.0');
});

test('tonight uses only the evening time still available', () => {
  assert.equal(tonight(720).window, '18:00 – 21:00');
  assert.equal(tonight(18 * 60 + 4).window, '18:04 – 21:00');
  assert.equal(tonight(21 * 60 - 1).window, '20:59 – 21:00');
  assert.equal(tonight(21 * 60).window, '21:00 – midnight');
  assert.equal(tonight(1439).window, '23:59 – midnight');
});
