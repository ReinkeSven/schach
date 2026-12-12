// Content checks for data/traps.js, data/quiz.js and the generated threats.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Chess } from '../vendor/chess.js';
import { buildIndex } from '../src/core/tree.js';
import { trapExercise } from '../src/core/exercises.js';
import { STAGES, buildLesson } from '../src/core/lesson.js';
import tree from '../data/openings.js';
import traps from '../data/traps.js';
import quiz from '../data/quiz.js';
import threats from '../data/generated/threats.js';

const index = buildIndex(tree);
const openingIds = index.openings().filter((o) => !index.node(o.id).stub).map((o) => o.id);

test('Fallen: eindeutige IDs, gültige Eröffnung, legale Züge, Nutzer am Zug', () => {
  assert.equal(new Set(traps.map((t) => t.id)).size, traps.length);
  for (const t of traps) {
    assert.ok(openingIds.includes(t.opening), `${t.id}: Eröffnung`);
    const ex = trapExercise(t);
    assert.equal(ex.color, t.color, `${t.id}: Farbe am Zug`);
    const c = new Chess(ex.fen);
    for (const san of t.line) assert.equal(c.move(san).san, san, `${t.id}: ${san} kanonisch`);
    assert.ok(t.line.length % 2 === 1, `${t.id}: Linie endet mit Nutzerzug`);
    assert.ok(t.text.length >= 150 && t.hint.length >= 30 && t.title, `${t.id}: Texte`);
  }
});

test('Quiz: Stellung im Baum, genau eine richtige Antwort, Erklärung', () => {
  assert.equal(new Set(quiz.map((q) => q.id)).size, quiz.length);
  for (const q of quiz) {
    assert.ok(openingIds.includes(q.opening), `${q.id}: Eröffnung`);
    assert.ok(index.has(q.position), `${q.id}: Stellung ${q.position}`);
    assert.ok(index.isWithin(q.position, q.opening), `${q.id}: Stellung in der Eröffnung`);
    assert.equal(q.options.filter((o) => o.correct).length, 1, `${q.id}: eine richtige`);
    assert.ok(q.options.length >= 3, `${q.id}: drei Optionen`);
    assert.ok(q.explanation.length >= 120, `${q.id}: Erklärung`);
  }
});

test('Drohungen beziehen sich auf vorhandene Stellungen', () => {
  for (const [id, t] of Object.entries(threats)) {
    assert.ok(index.has(id), id);
    assert.ok(t.accept.length > 0 && t.line.length > 0, id);
  }
});

test('jede Eröffnung hat für beide Farben in jeder Stufe Aufgaben', () => {
  const data = { traps, quiz, threats };
  for (const openingId of openingIds) {
    for (const color of ['w', 'b']) {
      for (const s of STAGES) {
        const l = buildLesson({ index, openingId, color, stage: s.id, data, rng: () => 0.3 });
        assert.ok(l.length >= 3, `${openingId} ${color} ${s.id}: ${l.length} Aufgaben`);
      }
    }
  }
});
