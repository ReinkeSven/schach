import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseInfo, parseBestMove, formatScore, scoreToCp, classifyLoss } from '../src/core/evaluation.js';

test('parseInfo liest Tiefe, Bewertung und Hauptvariante', () => {
  const r = parseInfo('info depth 12 seldepth 15 multipv 1 score cp -27 nodes 44958 pv e7e6 d2d4 d7d5');
  assert.deepEqual(r, { depth: 12, multipv: 1, score: { cp: -27 }, pv: ['e7e6', 'd2d4', 'd7d5'] });
});

test('parseInfo erkennt Mattbewertungen', () => {
  const r = parseInfo('info depth 5 score mate -2 pv h5f7');
  assert.deepEqual(r.score, { mate: -2 });
  assert.equal(r.multipv, 1);
});

test('parseInfo ignoriert Zeilen ohne Bewertung', () => {
  assert.equal(parseInfo('info string NNUE evaluation enabled'), null);
  assert.equal(parseInfo('readyok'), null);
});

test('parseBestMove', () => {
  assert.equal(parseBestMove('bestmove e7e6 ponder d2d4'), 'e7e6');
  assert.equal(parseBestMove('bestmove (none)'), null);
  assert.equal(parseBestMove('info depth 1'), undefined);
});

test('scoreToCp bildet Matt auf große Werte ab', () => {
  assert.equal(scoreToCp({ cp: 35 }), 35);
  assert.ok(scoreToCp({ mate: 3 }) > 9000);
  assert.ok(scoreToCp({ mate: -1 }) < -9000);
  assert.ok(scoreToCp({ mate: 1 }) > scoreToCp({ mate: 5 }));
});

test('formatScore schreibt Bauerneinheiten mit Komma und Vorzeichen', () => {
  assert.equal(formatScore({ cp: 45 }), '+0,45');
  assert.equal(formatScore({ cp: -130 }), '−1,30');
  assert.equal(formatScore({ cp: 0 }), '0,00');
  assert.equal(formatScore({ mate: 3 }), 'Matt in 3');
  assert.equal(formatScore({ mate: -2 }), 'Matt in 2 (gegen dich)');
});

test('classifyLoss stuft Bewertungsverlust ein', () => {
  assert.equal(classifyLoss(10).level, 'gut');
  assert.equal(classifyLoss(60).level, 'ungenau');
  assert.equal(classifyLoss(150).level, 'fehler');
  assert.equal(classifyLoss(400).level, 'patzer');
  assert.match(classifyLoss(150).text, /Bauer/);
});
