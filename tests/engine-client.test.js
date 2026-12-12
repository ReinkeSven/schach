import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createEngineClient } from '../src/core/engine-client.js';

/** Fake UCI worker: records commands and answers "go" with scripted lines. */
function fakeWorker(script) {
  const w = {
    sent: [],
    onmessage: null,
    postMessage(cmd) {
      w.sent.push(cmd);
      const reply = (line) => queueMicrotask(() => w.onmessage?.({ data: line }));
      if (cmd === 'uci') reply('uciok');
      if (cmd === 'isready') reply('readyok');
      if (cmd.startsWith('go')) for (const line of script.shift() ?? ['bestmove (none)']) reply(line);
    },
  };
  return w;
}

test('analyse liefert Bewertung, besten Zug und Hauptvariante', async () => {
  const w = fakeWorker([[
    'info depth 10 score cp 20 pv e2e4',
    'info depth 12 score cp 31 pv d2d4 d7d5',
    'bestmove d2d4 ponder d7d5',
  ]]);
  const engine = createEngineClient(() => w);
  const r = await engine.analyse('startfen', { depth: 12 });
  assert.deepEqual(r, { score: { cp: 31 }, bestmove: 'd2d4', pv: ['d2d4', 'd7d5'], depth: 12 });
  assert.ok(w.sent.includes('position fen startfen'));
  assert.ok(w.sent.includes('go depth 12'));
});

test('Anfragen werden nacheinander abgearbeitet', async () => {
  const w = fakeWorker([
    ['info depth 5 score cp 1 pv a2a3', 'bestmove a2a3'],
    ['info depth 5 score cp 2 pv b2b3', 'bestmove b2b3'],
  ]);
  const engine = createEngineClient(() => w);
  const [a, b] = await Promise.all([engine.analyse('f1', { depth: 5 }), engine.analyse('f2', { depth: 5 })]);
  assert.equal(a.bestmove, 'a2a3');
  assert.equal(b.bestmove, 'b2b3');
  const positions = w.sent.filter((c) => c.startsWith('position'));
  assert.deepEqual(positions, ['position fen f1', 'position fen f2']);
});

test('evaluateMove bewertet aus Sicht der ziehenden Seite', async () => {
  const w = fakeWorker([['info depth 8 score cp -40 pv e7e5', 'bestmove e7e5']]);
  const engine = createEngineClient(() => w);
  const r = await engine.evaluateMove('fen', 'e2e4', { depth: 8 });
  assert.deepEqual(r.score, { cp: 40 });
  assert.ok(w.sent.includes('position fen fen moves e2e4'));
});

test('evaluateMove dreht auch Mattbewertungen um', async () => {
  const w = fakeWorker([['info depth 8 score mate -1 pv a1a8', 'bestmove a1a8']]);
  const engine = createEngineClient(() => w);
  const r = await engine.evaluateMove('fen', 'h5f7', { depth: 8 });
  assert.deepEqual(r.score, { mate: 1 });
});

test('evaluateMove: Zug setzt matt, Bewertung ist maximal für die ziehende Seite', async () => {
  const w = fakeWorker([['info depth 0 score mate 0', 'bestmove (none)']]);
  const engine = createEngineClient(() => w);
  const r = await engine.evaluateMove('fen', 'h5f7', { depth: 8 });
  assert.deepEqual(r.score, { cp: 10000 });
});

test('play setzt Spielstärke und nutzt Bedenkzeit', async () => {
  const w = fakeWorker([['info depth 3 score cp 0 pv g8f6', 'bestmove g8f6']]);
  const engine = createEngineClient(() => w);
  const move = await engine.play('fen', { skill: 3, movetime: 200 });
  assert.equal(move, 'g8f6');
  assert.ok(w.sent.includes('setoption name Skill Level value 3'));
  assert.ok(w.sent.includes('go movetime 200'));
});

test('analyse setzt die Spielstärke auf Maximum zurück', async () => {
  const w = fakeWorker([['bestmove a2a3'], ['info depth 1 score cp 0 pv a2a3', 'bestmove a2a3']]);
  const engine = createEngineClient(() => w);
  await engine.play('fen', { skill: 2, movetime: 50 });
  await engine.analyse('fen', { depth: 4 });
  assert.equal(w.sent.filter((c) => c.startsWith('setoption name Skill')).at(-1), 'setoption name Skill Level value 20');
});

test('Worker wird erst bei der ersten Anfrage erzeugt', async () => {
  let created = 0;
  const engine = createEngineClient(() => { created++; return fakeWorker([['bestmove a2a3']]); });
  assert.equal(created, 0);
  await engine.analyse('fen', { depth: 1 });
  assert.equal(created, 1);
});

test('analyseLines liefert mehrere Varianten und setzt MultiPV danach zurück', async () => {
  const w = fakeWorker([[
    'info depth 12 multipv 1 score cp 40 pv e2e4 e7e5',
    'info depth 12 multipv 2 score cp 30 pv d2d4',
    'info depth 12 multipv 3 score mate 3 pv g1f3',
    'bestmove e2e4',
  ], ['info depth 5 score cp 1 pv a2a3', 'bestmove a2a3']]);
  const engine = createEngineClient(() => w);
  const r = await engine.analyseLines('f', { depth: 12, multipv: 3 });
  assert.deepEqual(r.map((l) => l.pv[0]), ['e2e4', 'd2d4', 'g1f3']);
  assert.deepEqual(r[2].score, { mate: 3 });
  assert.ok(w.sent.includes('setoption name MultiPV value 3'));
  await engine.analyse('g', { depth: 5 });
  assert.ok(w.sent.includes('setoption name MultiPV value 1'));
});
