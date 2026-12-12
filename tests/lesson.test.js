import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildIndex } from '../src/core/tree.js';
import { STAGES, buildLesson, stageStates, lessonScore } from '../src/core/lesson.js';
import mini from './fixtures/mini-tree.js';

const idx = buildIndex(mini);
const IT = 'e4 e5 Nf3 Nc6 Bc4';
const rng = () => 0.42;
const data = {
  threats: { [`${IT} Nf6`]: { accept: ['f6e4'], line: ['Nxe4'], gain: 250, capture: true }, 'e4 e5': { accept: ['e5e4'], line: ['x'], gain: 100 } },
  traps: [{ id: 't1', opening: IT, color: 'w', moves: 'e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5 Nxd5', line: ['Nxf7'] },
    { id: 't2', opening: IT, color: 'b', moves: 'e4 e5', line: ['Nf3'] }],
  quiz: [{ id: 'q1', opening: IT, position: IT, question: '?', options: [{ text: 'a', correct: true }, { text: 'b' }] },
    { id: 'q2', opening: IT, side: 'b', position: IT, question: '?', options: [{ text: 'a', correct: true }, { text: 'b' }] },
    { id: 'q3', opening: 'e4 c5', position: 'e4 c5', question: '?', options: [{ text: 'a', correct: true }, { text: 'b' }] }],
};

test('vier Stufen in fester Reihenfolge', () => {
  assert.deepEqual(STAGES.map((s) => s.id), ['idee', 'haupt', 'varianten', 'pruefung']);
});

test('Stufe Idee: Quizfragen der Eröffnung für die passende Farbe', () => {
  const l = buildLesson({ index: idx, openingId: IT, color: 'w', stage: 'idee', data, rng });
  const quiz = l.filter((e) => e.type === 'quiz').map((e) => e.key);
  assert.deepEqual(quiz.sort(), ['quiz:q1']);
  assert.ok(l.length >= 3, 'mit Ideenübungen aufgefüllt');
});

test('Stufe Hauptvariante: Ideenübungen entlang der Hauptvariante in Reihenfolge', () => {
  const l = buildLesson({ index: idx, openingId: IT, color: 'w', stage: 'haupt', data, rng });
  assert.deepEqual(l.map((e) => e.answers[0]), ['e4', 'e4 e5 Nf3', IT, `${IT} Bc5 c3`]);
  assert.ok(l.every((e) => e.type === 'idea'));
});

test('Stufe Varianten: Warum-Übungen, klare Drohungen und Fallen der eigenen Farbe', () => {
  const l = buildLesson({ index: idx, openingId: IT, color: 'w', stage: 'varianten', data, rng });
  const types = new Set(l.map((e) => e.type));
  assert.ok(types.has('why') && types.has('threat') && types.has('trap'));
  assert.ok(!l.some((e) => e.key === 'trap:t2'));
  assert.ok(!l.some((e) => e.key === 'threat:e4 e5'));
  assert.equal(new Set(l.map((e) => e.key)).size, l.length, 'keine Dubletten');
});

test('Prüfung: gemischt und höchstens 10 Aufgaben', () => {
  const l = buildLesson({ index: idx, openingId: IT, color: 'w', stage: 'pruefung', data, rng });
  assert.ok(l.length > 0 && l.length <= 10);
});

test('fällige Stellungen werden bei Warum-Übungen bevorzugt', () => {
  const hot = `${IT} Nf6`;
  const l = buildLesson({ index: idx, openingId: IT, color: 'w', stage: 'varianten', data, rng, priorityOf: (k) => (k === `why:${hot}` ? 5 : 0.1) });
  assert.equal(l.find((e) => e.type === 'why').positionId, hot);
});

test('stageStates schaltet Stufen nacheinander frei', () => {
  let s = stageStates({});
  assert.deepEqual(s.map((x) => x.unlocked), [true, false, false, false]);
  s = stageStates({ idee: { done: true, best: 0.8 } });
  assert.deepEqual(s.map((x) => x.unlocked), [true, true, false, false]);
  assert.equal(s[0].done, true);
});

test('lessonScore: Anteil erster Versuche richtig, bestanden ab Schwelle', () => {
  assert.deepEqual(lessonScore('haupt', [true, true, false, true]), { score: 0.75, passed: true, xp: 30 + 20 });
  assert.deepEqual(lessonScore('pruefung', [true, false]), { score: 0.5, passed: false, xp: 10 });
});
