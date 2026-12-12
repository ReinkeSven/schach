import { test } from 'node:test';
import assert from 'node:assert/strict';
import { nullMoveFen, matchesThreat } from '../src/core/threats.js';

test('nullMoveFen wechselt die Zugseite und löscht en passant', () => {
  const fen = 'rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq e6 0 2';
  assert.equal(nullMoveFen(fen), 'rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 2');
});

test('nullMoveFen erhöht die Zugnummer, wenn Schwarz "passt"', () => {
  const fen = 'rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 2';
  assert.match(nullMoveFen(fen), / w KQkq - 0 3$/);
});

test('nullMoveFen ist null, wenn die Seite am Zug im Schach steht', () => {
  // 1.e4 f5 2.Dh5+
  assert.equal(nullMoveFen('rnbqkbnr/ppppp1pp/8/5p1Q/4P3/8/PPPP1PPP/RNB1KBNR b KQkq - 1 2'), null);
});

test('matchesThreat vergleicht Felder, Umwandlung optional', () => {
  assert.equal(matchesThreat(['f3g5', 'c4f7'], { from: 'c4', to: 'f7' }), true);
  assert.equal(matchesThreat(['f3g5'], { from: 'f3', to: 'e5' }), false);
  assert.equal(matchesThreat(['e7e8q'], { from: 'e7', to: 'e8' }), true);
});
