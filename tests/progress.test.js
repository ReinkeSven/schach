import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createProgressStore, memoryStorage } from '../src/core/progress.js';
import { DAY } from '../src/core/srs.js';

const NOW = Date.UTC(2026, 0, 1);

test('record speichert Karten persistent im Storage', () => {
  const storage = memoryStorage();
  const p = createProgressStore(storage);
  p.record('e4 e5', true, NOW);
  const reloaded = createProgressStore(storage);
  assert.equal(reloaded.card('e4 e5').correct, 1);
  assert.equal(reloaded.card('e4 c5'), undefined);
});

test('Grundstellung (leere ID) ist als Schlüssel möglich', () => {
  const p = createProgressStore(memoryStorage());
  p.record('', false, NOW);
  assert.equal(p.card('').lapses, 1);
});

test('stats fasst eine Menge von Stellungen zusammen', () => {
  const p = createProgressStore(memoryStorage());
  p.record('a', true, NOW);
  p.record('b', false, NOW);
  p.record('b', true, NOW);
  const s = p.stats(['a', 'b', 'c'], NOW);
  assert.equal(s.total, 3);
  assert.equal(s.seen, 2);
  assert.equal(s.due, 1); // nur c (neu); a und b sind in der Zukunft fällig
  assert.equal(s.accuracy, 2 / 3);
  const later = p.stats(['a', 'b', 'c'], NOW + 2 * DAY);
  assert.equal(later.due, 3);
});

test('stats ohne gesehene Stellungen hat Trefferquote null', () => {
  const p = createProgressStore(memoryStorage());
  assert.equal(p.stats(['x'], NOW).accuracy, null);
});

test('gefestigt zählt Stellungen mit Intervall von mindestens 7 Tagen', () => {
  const p = createProgressStore(memoryStorage());
  for (let i = 0; i < 4; i++) p.record('a', true, NOW);
  p.record('b', true, NOW);
  assert.equal(p.stats(['a', 'b'], NOW).mastered, 1);
});

test('priorityOf nutzt die gespeicherte Karte', () => {
  const p = createProgressStore(memoryStorage());
  p.record('a', true, NOW);
  assert.ok(p.priorityOf(NOW)('a') < p.priorityOf(NOW)('neu'));
});

test('Einstellungen werden gespeichert, mit Standardwert', () => {
  const storage = memoryStorage();
  const p = createProgressStore(storage);
  assert.equal(p.setting('engineLevel', 5), 5);
  p.setSetting('engineLevel', 8);
  assert.equal(createProgressStore(storage).setting('engineLevel', 5), 8);
});

test('reset löscht den Fortschritt, nicht die Einstellungen', () => {
  const p = createProgressStore(memoryStorage());
  p.record('a', true, NOW);
  p.setSetting('x', 1);
  p.reset();
  assert.equal(p.card('a'), undefined);
  assert.equal(p.setting('x'), 1);
});

test('kaputte Daten im Storage führen zu leerem Fortschritt statt Absturz', () => {
  const storage = memoryStorage();
  storage.setItem('schach.v1', '{kaputt');
  const p = createProgressStore(storage);
  assert.equal(p.card('a'), undefined);
});

test('Storage, das Fehler wirft, blockiert die App nicht', () => {
  const throwing = { getItem() { throw new Error('denied'); }, setItem() { throw new Error('denied'); } };
  const p = createProgressStore(throwing);
  p.record('a', true, NOW);
  assert.equal(p.card('a').correct, 1);
});
