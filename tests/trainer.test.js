import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildIndex, ROOT_ID } from '../src/core/tree.js';
import {
  createSession, phase, acceptedMoves, submitUserMove, chooseOpponentMove, applyMove, userPositions, weightedPick,
} from '../src/core/trainer.js';
import mini from './fixtures/mini-tree.js';

const idx = buildIndex(mini);
const IT = 'e4 e5 Nf3 Nc6 Bc4';

test('Sitzung startet in der Grundstellung; Weiß am Zug = Nutzerphase', () => {
  const s = createSession(idx, { openingId: IT, userColor: 'w' });
  assert.equal(s.nodeId, ROOT_ID);
  assert.equal(phase(idx, s), 'user');
  assert.equal(phase(idx, createSession(idx, { openingId: IT, userColor: 'b' })), 'opponent');
});

test('auf dem Weg zur Eröffnung ist nur der Pfadzug erlaubt', () => {
  const s = { ...createSession(idx, { openingId: IT, userColor: 'w' }), nodeId: 'e4 e5 Nf3 Nc6' };
  assert.deepEqual(acceptedMoves(idx, s), [IT]);
});

test('innerhalb der Eröffnung sind alle Buchzüge erlaubt', () => {
  const s = { ...createSession(idx, { openingId: IT, userColor: 'b' }), nodeId: IT };
  assert.deepEqual(acceptedMoves(idx, s), [`${IT} Bc5`, `${IT} Nf6`]);
});

test('Buchzug des Nutzers rückt die Stellung vor', () => {
  const s = createSession(idx, { openingId: IT, userColor: 'w' });
  const r = submitUserMove(idx, s, { from: 'e2', to: 'e4' });
  assert.equal(r.kind, 'book');
  assert.equal(r.state.nodeId, 'e4');
  assert.equal(s.nodeId, ROOT_ID, 'Eingabestatus bleibt unverändert');
});

test('Theoriezug einer anderen Eröffnung wird als solcher erkannt', () => {
  const s = { ...createSession(idx, { openingId: IT, userColor: 'w' }), nodeId: 'e4 e5 Nf3 Nc6' };
  const r = submitUserMove(idx, s, { from: 'f1', to: 'b5' });
  assert.equal(r.kind, 'other-opening');
  assert.equal(r.name, 'Spanisch');
  assert.equal(r.state, s);
});

test('Nicht-Buchzug liefert die erwarteten Züge', () => {
  const s = { ...createSession(idx, { openingId: IT, userColor: 'w' }), nodeId: 'e4 e5 Nf3 Nc6' };
  const r = submitUserMove(idx, s, { from: 'd2', to: 'd4' });
  assert.equal(r.kind, 'not-book');
  assert.equal(r.san, 'd4');
  assert.deepEqual(r.expected, [IT]);
  assert.equal(r.state.mistakes, 1);
});

test('illegaler Zug', () => {
  const s = createSession(idx, { openingId: IT, userColor: 'w' });
  assert.equal(submitUserMove(idx, s, { from: 'e2', to: 'e5' }).kind, 'illegal');
});

test('Blatt beendet die Linie', () => {
  const s = { ...createSession(idx, { openingId: IT, userColor: 'b' }), nodeId: `${IT} Bc5 c3` };
  assert.equal(phase(idx, s), 'end');
});

test('Gegner folgt auf dem Weg zur Eröffnung dem Pfad', () => {
  const s = { ...createSession(idx, { openingId: IT, userColor: 'b' }), nodeId: 'e4 e5 Nf3 Nc6' };
  assert.equal(chooseOpponentMove(idx, s, { rng: () => 0.99 }), IT);
});

test('Gegner wählt innerhalb der Eröffnung gewichtet', () => {
  const s = { ...createSession(idx, { openingId: IT, userColor: 'w' }), nodeId: IT };
  // Gewichte 60/40 bei gleicher Priorität
  assert.equal(chooseOpponentMove(idx, s, { rng: () => 0.0 }), `${IT} Bc5`);
  assert.equal(chooseOpponentMove(idx, s, { rng: () => 0.59 }), `${IT} Bc5`);
  assert.equal(chooseOpponentMove(idx, s, { rng: () => 0.61 }), `${IT} Nf6`);
});

test('Gegner bevorzugt Teilbäume mit fälligen Stellungen', () => {
  const s = { ...createSession(idx, { openingId: IT, userColor: 'w' }), nodeId: IT };
  // Stellung nach Bc5 ist gelernt (niedrige Priorität), nach Nf6 neu
  const priorityOf = (id) => (id === `${IT} Bc5` ? 0.1 : 1);
  assert.equal(chooseOpponentMove(idx, s, { rng: () => 0.5, priorityOf }), `${IT} Nf6`);
});

test('applyMove setzt die Stellung und protokolliert', () => {
  const s = createSession(idx, { openingId: IT, userColor: 'b' });
  const s2 = applyMove(s, 'e4');
  assert.equal(s2.nodeId, 'e4');
  assert.deepEqual(s2.history, ['e4']);
});

test('userPositions: alle Entscheidungen des Nutzers auf Pfad und im Teilbaum', () => {
  assert.deepEqual(userPositions(idx, IT, 'w'), [ROOT_ID, 'e4 e5', 'e4 e5 Nf3 Nc6', `${IT} Bc5`, `${IT} Nf6`]);
  assert.deepEqual(userPositions(idx, IT, 'b'), ['e4', 'e4 e5 Nf3', IT]);
});

test('weightedPick', () => {
  assert.equal(weightedPick(['a', 'b'], [1, 3], () => 0.2), 'a');
  assert.equal(weightedPick(['a', 'b'], [1, 3], () => 0.3), 'b');
  assert.equal(weightedPick(['a', 'b'], [0, 0], () => 0.7), 'b');
});

test('undoUserMove nimmt eigenen Zug und Gegnerantwort zurück', async () => {
  const { undoUserMove, canUndo } = await import('../src/core/trainer.js');
  let s = createSession(idx, { openingId: IT, userColor: 'w' });
  assert.equal(canUndo(idx, s), false);
  s = applyMove(applyMove(s, 'e4'), 'e4 e5');
  assert.equal(canUndo(idx, s), true);
  const u = undoUserMove(idx, s);
  assert.equal(u.nodeId, ROOT_ID);
  assert.deepEqual(u.history, []);
});

test('undoUserMove direkt nach eigenem Zug (Gegner noch nicht gezogen)', async () => {
  const { undoUserMove } = await import('../src/core/trainer.js');
  const s = applyMove(applyMove(applyMove(createSession(idx, { openingId: IT, userColor: 'w' }), 'e4'), 'e4 e5'), 'e4 e5 Nf3');
  assert.equal(undoUserMove(idx, s).nodeId, 'e4 e5');
});

test('undoUserMove als Schwarz: erster Gegnerzug bleibt stehen, Fehlerzahl bleibt', async () => {
  const { undoUserMove, canUndo } = await import('../src/core/trainer.js');
  let s = createSession(idx, { openingId: IT, userColor: 'b' });
  s = applyMove(s, 'e4');
  assert.equal(canUndo(idx, s), false);
  s = { ...applyMove(applyMove(s, 'e4 e5'), 'e4 e5 Nf3'), mistakes: 2 };
  const u = undoUserMove(idx, s);
  assert.equal(u.nodeId, 'e4');
  assert.deepEqual(u.history, ['e4']);
  assert.equal(u.mistakes, 2);
});
