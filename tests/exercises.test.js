import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildIndex } from '../src/core/tree.js';
import {
  redactMove, ideaExercise, whyChoices, mainLineDecisions, threatExercise, isClearThreat,
  trapExercise, trapStep, quizExercise, shuffle,
} from '../src/core/exercises.js';
import { firstSentences } from '../src/core/text.js';
import mini from './fixtures/mini-tree.js';

const idx = buildIndex(mini);
const IT = 'e4 e5 Nf3 Nc6 Bc4';
const seq = (...xs) => { let i = 0; return () => xs[i++ % xs.length]; };

test('firstSentences nimmt die ersten n Sätze', () => {
  assert.equal(firstSentences('Eins. Zwei! Drei? Vier.', 2), 'Eins. Zwei!');
  assert.equal(firstSentences('Im 16. Jahrhundert. Danach.', 1), 'Im 16. Jahrhundert.');
  assert.equal(firstSentences('Nur einer', 3), 'Nur einer');
});

test('redactMove ersetzt den Zug in deutscher Notation samt Zugnummer', () => {
  assert.equal(redactMove('Mit 3.Lc4 zielt Weiß auf f7. Lc4 ist stark.', 'Bc4'), 'Mit ___ zielt Weiß auf f7. ___ ist stark.');
  assert.equal(redactMove('Nach 3…Sf6 greift Schwarz an', 'Nf6'), 'Nach ___ greift Schwarz an');
  assert.equal(redactMove('c3 bereitet d4 vor, nicht c3-c4.', 'c3'), '___ bereitet d4 vor, nicht c3-c4.');
  assert.equal(redactMove('Lc4xf7 und Lc45', 'Bc4'), 'Lc4xf7 und Lc45');
  assert.equal(redactMove('Weiß rochiert mit O-O.', 'O-O'), 'Weiß rochiert mit ___.');
});

test('ideaExercise beschreibt den Zug, ohne ihn zu verraten', () => {
  const ex = ideaExercise(idx, `${IT} Bc5 c3`);
  assert.equal(ex.type, 'idea');
  assert.equal(ex.key, `idea:${IT} Bc5 c3`);
  assert.equal(ex.positionId, `${IT} Bc5`);
  assert.equal(ex.color, 'w');
  assert.deepEqual(ex.answers, [`${IT} Bc5 c3`]);
  assert.match(ex.prompt, /vor/);
});

test('mainLineDecisions liefert die Nutzerzüge von der Grundstellung bis zum Ende der Hauptvariante', () => {
  const w = mainLineDecisions(idx, IT, 'w').map((d) => d.childId);
  assert.deepEqual(w, ['e4', 'e4 e5 Nf3', IT, `${IT} Bc5 c3`]);
  const b = mainLineDecisions(idx, IT, 'b').map((d) => d.childId);
  assert.deepEqual(b, ['e4 e5', 'e4 e5 Nf3 Nc6', `${IT} Bc5`]);
});

test('whyChoices: genau eine richtige Begründung, Distraktoren aus anderen Zügen, Zug geschwärzt', () => {
  const pool = ['e4', 'e4 e5 Nf3', `${IT} Bc5 c3`, `${IT} Bc5 d3`, `${IT} Nf6 d3`];
  const opts = whyChoices(idx, `${IT} Bc5 c3`, pool, seq(0.1, 0.7, 0.3, 0.9));
  assert.equal(opts.length, 3);
  assert.equal(opts.filter((o) => o.correct).length, 1);
  assert.equal(opts.find((o) => o.correct).text, 'Bereitet d4 vor.');
  assert.equal(new Set(opts.map((o) => o.text)).size, 3);
});

test('isClearThreat: nur Schlag oder Schach ab 150 cp', () => {
  assert.equal(isClearThreat({ gain: 160, capture: true }), true);
  assert.equal(isClearThreat({ gain: 160, check: true }), true);
  assert.equal(isClearThreat({ gain: 140, capture: true }), false);
  assert.equal(isClearThreat({ gain: 900 }), false);
});

test('threatExercise: Nutzer ist am Zug, der Gegner droht', () => {
  const ex = threatExercise(idx, `${IT} Nf6`, { accept: ['f6e4'], line: ['Nxe4'], gain: 200, capture: true });
  assert.equal(ex.type, 'threat');
  assert.equal(ex.color, 'w');
  assert.equal(ex.opponent, 'b');
  assert.deepEqual(ex.accept, ['f6e4']);
});

const TRAP = {
  id: 'test', opening: IT, color: 'w', title: 'Test',
  moves: 'e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5 Nxd5', line: ['Nxf7', 'Kxf7', 'Qf3+'],
  prompt: 'Bestrafe.', text: 'Erklärung lang genug.',
};

test('trapExercise spielt die Fehlerstellung auf und kennt den letzten Gegnerzug', () => {
  const ex = trapExercise(TRAP);
  assert.equal(ex.type, 'trap');
  assert.equal(ex.key, 'trap:test');
  assert.equal(ex.fen.split(' ')[1], 'w');
  assert.deepEqual(ex.lastMove, { from: 'f6', to: 'd5' });
  assert.equal(ex.userSteps, 2);
});

test('trapStep: richtiger Zug liefert Gegnerantwort, letzter Schritt beendet', () => {
  const ex = trapExercise(TRAP);
  const s1 = trapStep(ex, 0, { from: 'g5', to: 'f7' });
  assert.equal(s1.ok, true);
  assert.equal(s1.san, 'Nxf7');
  assert.equal(s1.reply.san, 'Kxf7');
  assert.equal(s1.done, false);
  const s2 = trapStep(ex, 1, { from: 'd1', to: 'f3' });
  assert.equal(s2.ok, true);
  assert.equal(s2.done, true);
  const bad = trapStep(ex, 0, { from: 'd2', to: 'd4' });
  assert.equal(bad.ok, false);
  assert.equal(bad.san, 'd4');
  assert.equal(trapStep(ex, 0, { from: 'a1', to: 'a5' }), null);
});

test('quizExercise übernimmt Stellung und Optionen', () => {
  const q = { id: 'q1', opening: IT, position: `${IT} Bc5`, question: 'Plan?', options: [{ text: 'A', correct: true }, { text: 'B' }, { text: 'C' }], explanation: 'Weil.' };
  const ex = quizExercise(idx, q, seq(0.5));
  assert.equal(ex.type, 'quiz');
  assert.equal(ex.fen, idx.fen(`${IT} Bc5`));
  assert.equal(ex.options.length, 3);
  assert.equal(ex.options.filter((o) => o.correct).length, 1);
});

test('shuffle ist eine Permutation und deterministisch mit rng', () => {
  const a = shuffle([1, 2, 3, 4, 5], seq(0.9, 0.1, 0.5, 0.3));
  assert.deepEqual([...a].sort(), [1, 2, 3, 4, 5]);
  assert.deepEqual(a, shuffle([1, 2, 3, 4, 5], seq(0.9, 0.1, 0.5, 0.3)));
});

test('plyOfFen und lineFrom bauen eine abspielbare Zugfolge', async () => {
  const { plyOfFen, lineFrom } = await import('../src/core/exercises.js');
  const fen = 'rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2';
  assert.equal(plyOfFen(fen), 2);
  assert.equal(plyOfFen('rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1'), 1);
  const line = lineFrom(fen, ['Nf3', 'Nc6', 'zz']);
  assert.equal(line.raw, '2.Sf3 Sc6');
  assert.equal(line.startFen, fen);
  assert.deepEqual(line.moves.map((m) => [m.from, m.to]), [['g1', 'f3'], ['b8', 'c6']]);
  assert.match(line.moves[1].fen, / w KQkq - 2 3$/);
});
