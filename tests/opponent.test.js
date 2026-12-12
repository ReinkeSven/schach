import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildIndex } from '../src/core/tree.js';
import { bookCandidates, trapMistake, pickMistake, followBook } from '../src/core/opponent.js';
import mini from './fixtures/mini-tree.js';

const idx = buildIndex(mini);
const IT = 'e4 e5 Nf3 Nc6 Bc4';

test('followBook verfolgt gespielte Züge im Baum, null nach Abweichung', () => {
  assert.equal(followBook(idx, ['e4', 'e5']), 'e4 e5');
  assert.equal(followBook(idx, []), '');
  assert.equal(followBook(idx, ['e4', 'a6']), null);
});

test('bookCandidates: auf dem Weg zur Wunsch-Eröffnung nur der Pfadzug', () => {
  assert.deepEqual(bookCandidates(idx, 'e4 e5 Nf3', IT), ['e4 e5 Nf3 Nc6']);
  assert.deepEqual(bookCandidates(idx, IT, IT), [`${IT} Bc5`, `${IT} Nf6`]);
  assert.deepEqual(bookCandidates(idx, 'e4', null), ['e4 e5', 'e4 c5']);
  assert.deepEqual(bookCandidates(idx, 'e4 e5 Nf3 Nc6 Bb5', IT), [], 'andere Eröffnung: kein Pfad mehr');
});

test('trapMistake: Gegner spielt den typischen Fehler, wenn die Stellung passt', () => {
  const traps = [{ id: 't', color: 'w', moves: 'e4 e5 Nf3 Nc6 Bc4 Bc5 Ng5' }];
  // user is Black here, so the opponent (White) may play 4.Sg5?
  const u = { userColor: 'b' };
  assert.deepEqual(trapMistake(traps.map((t) => ({ ...t, color: 'b' })), ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Bc5'], u.userColor), { san: 'Ng5', trapId: 't' });
  assert.equal(trapMistake(traps.map((t) => ({ ...t, color: 'b' })), ['e4', 'e5'], 'b'), null);
  assert.equal(trapMistake(traps, ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Bc5'], 'b'), null, 'Falle ist für die andere Farbe');
});

test('pickMistake wählt einen plausiblen, aber schwächeren Zug', () => {
  const lines = [
    { score: { cp: 50 }, pv: ['e2e4'] },
    { score: { cp: 40 }, pv: ['d2d4'] },
    { score: { cp: -60 }, pv: ['g2g4'] },
    { score: { cp: -500 }, pv: ['f2f3'] },
  ];
  assert.equal(pickMistake(lines, () => 0), 'g2g4');
  assert.equal(pickMistake(lines.slice(0, 2), () => 0), null);
});
