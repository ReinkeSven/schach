import { test } from 'node:test';
import assert from 'node:assert/strict';
import { newCard, review, priority, isDue, DAY } from '../src/core/srs.js';

const NOW = Date.UTC(2026, 0, 1);

test('neue Karte ist sofort fällig und hat Standardwerte', () => {
  const c = newCard();
  assert.equal(c.reps, 0);
  assert.equal(c.ease, 2.5);
  assert.equal(c.seen, 0);
  assert.ok(isDue(c, NOW));
});

test('richtige Antworten verlängern das Intervall: 1, 3, dann mal Ease', () => {
  let c = review(newCard(), true, NOW);
  assert.equal(c.interval, 1);
  assert.equal(c.due, NOW + DAY);
  c = review(c, true, NOW);
  assert.equal(c.interval, 3);
  c = review(c, true, NOW);
  assert.equal(c.interval, Math.round(3 * c.ease));
  assert.equal(c.seen, 3);
  assert.equal(c.correct, 3);
});

test('falsche Antwort setzt zurück, senkt Ease und macht die Karte bald wieder fällig', () => {
  let c = review(review(newCard(), true, NOW), true, NOW);
  c = review(c, false, NOW);
  assert.equal(c.reps, 0);
  assert.equal(c.lapses, 1);
  assert.ok(c.ease < 2.6);
  assert.ok(c.due <= NOW + 15 * 60 * 1000);
  assert.equal(c.correct, 2);
  assert.equal(c.seen, 3);
});

test('Ease fällt nie unter 1.3', () => {
  let c = newCard();
  for (let i = 0; i < 20; i++) c = review(c, false, NOW);
  assert.equal(c.ease, 1.3);
});

test('review verändert die Eingabekarte nicht', () => {
  const c = newCard();
  review(c, true, NOW);
  assert.equal(c.reps, 0);
});

test('priority: überfällig > neu > nicht fällig', () => {
  const fresh = newCard();
  const learned = review(review(newCard(), true, NOW), true, NOW); // due in 3 days
  const overdue = { ...learned, due: NOW - 3 * DAY };
  assert.ok(priority(overdue, NOW) > priority(fresh, NOW));
  assert.ok(priority(fresh, NOW) > priority(learned, NOW));
  assert.ok(priority(learned, NOW) > 0);
});

test('priority einer fehlenden Karte entspricht einer neuen Karte', () => {
  assert.equal(priority(undefined, NOW), priority(newCard(), NOW));
});
