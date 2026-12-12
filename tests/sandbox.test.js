import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildIndex } from '../src/core/tree.js';
import { createHistory, pushMove, goTo, currentFen, lastMove, bookStatus } from '../src/core/sandbox.js';
import mini from './fixtures/mini-tree.js';

const idx = buildIndex(mini);
const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

test('Züge anhängen, zurück, vor; neuer Zug kappt die Zukunft', () => {
  let h = createHistory(START);
  h = pushMove(h, { from: 'e2', to: 'e4' });
  h = pushMove(h, { from: 'e7', to: 'e5' });
  assert.equal(h.moves.length, 2);
  assert.equal(h.cursor, 2);
  assert.deepEqual(lastMove(h), { from: 'e7', to: 'e5' });
  h = goTo(h, 1);
  assert.match(currentFen(h), / b KQkq/);
  h = pushMove(h, { from: 'c7', to: 'c5' });
  assert.deepEqual(h.moves.map((m) => m.san), ['e4', 'c5']);
  assert.equal(goTo(h, 99).cursor, 2);
  assert.equal(goTo(h, -3).cursor, 0);
  assert.equal(lastMove(goTo(h, 0)), null);
});

test('illegaler Zug ändert nichts', () => {
  const h = createHistory(START);
  assert.equal(pushMove(h, { from: 'e2', to: 'e5' }), null);
});

test('Buchstatus folgt dem Baum und merkt sich, wo die Theorie verlassen wurde', () => {
  let h = createHistory(START, '');
  h = pushMove(h, { from: 'e2', to: 'e4' });
  h = pushMove(h, { from: 'e7', to: 'e5' });
  assert.deepEqual(bookStatus(idx, h), { id: 'e4 e5', leftAt: null });
  h = pushMove(h, { from: 'f1', to: 'c4' });
  assert.deepEqual(bookStatus(idx, h), { id: 'e4 e5', leftAt: 2 });
  assert.deepEqual(bookStatus(idx, goTo(h, 1)), { id: 'e4', leftAt: null });
});

test('ohne Baum-Start (freie FEN) gibt es keinen Buchstatus', () => {
  const h = pushMove(createHistory(START), { from: 'e2', to: 'e4' });
  assert.equal(bookStatus(idx, h), null);
});
