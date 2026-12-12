import { test } from 'node:test';
import assert from 'node:assert/strict';
import { updateStreak, dayKey, previousDay } from '../src/core/gamify.js';

test('dayKey nutzt das lokale Datum', () => {
  assert.equal(dayKey(new Date(2026, 11, 12, 23, 59)), '2026-12-12');
});

test('previousDay über Monatsgrenzen', () => {
  assert.equal(previousDay('2026-03-01'), '2026-02-28');
  assert.equal(previousDay('2027-01-01'), '2026-12-31');
});

test('Serie: gleicher Tag zählt einmal, Folgetag erhöht, Lücke setzt zurück', () => {
  let m = updateStreak({}, '2026-12-10');
  assert.deepEqual([m.streak, m.best], [1, 1]);
  m = updateStreak(m, '2026-12-10');
  assert.equal(m.streak, 1);
  m = updateStreak(m, '2026-12-11');
  assert.deepEqual([m.streak, m.best], [2, 2]);
  m = updateStreak(m, '2026-12-14');
  assert.deepEqual([m.streak, m.best], [1, 2]);
});
