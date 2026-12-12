import { test } from 'node:test';
import assert from 'node:assert/strict';
import { describeMove, describeSquare, describePath } from '../src/core/describe.js';

const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

test('einfacher Zug in Worten', () => {
  assert.equal(describeMove(START, 'Nf3'), 'Der weiße Springer zieht von g1 nach f3.');
  assert.equal(describeMove(START, 'e4'), 'Der weiße Bauer zieht von e2 nach e4.');
});

test('Schlagen, Schach, Rochade, Umwandlung', () => {
  const fen = 'r1bqkbnr/pppp1ppp/2n5/1B2p3/4P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4';
  assert.equal(describeMove(fen, 'Bxc6'), 'Der weiße Läufer schlägt auf c6 den schwarzen Springer.');
  assert.equal(describeMove(fen, 'O-O'), 'Weiß rochiert kurz: Der König geht nach g1, der Turm nach f1.');
  assert.equal(describeMove('4k3/8/8/8/8/8/8/R3K3 w - - 0 1', 'Ra8+'), 'Der weiße Turm zieht von a1 nach a8 und gibt Schach.');
  assert.equal(describeMove('4k3/1P6/8/8/8/8/8/4K3 w - - 0 1', 'b8=N'), 'Der weiße Bauer zieht von b7 nach b8 und wird zu einem Springer.');
  assert.equal(describeMove('r3k3/8/8/8/8/8/8/4K2Q b q - 0 1', 'Qxa8') ?? 'x', 'x');
});

test('Dame ist weiblich, Akkusativ des geschlagenen Steins', () => {
  const fen = 'rnb1kbnr/pppp1ppp/8/4p3/4P2q/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3';
  assert.equal(describeMove(fen, 'Nxh4'), 'Der weiße Springer schlägt auf h4 die schwarze Dame.');
});

test('Felder und Manöver in Worten', () => {
  assert.equal(describeSquare(START, 'e2'), 'Feld e2: Dort steht der weiße Bauer.');
  assert.equal(describeSquare(START, 'e4'), 'Feld e4: Das Feld ist noch leer.');
  assert.equal(describePath(START, ['b1', 'd2', 'f1', 'g3']), 'Manöver: Der weiße Springer geht über d2 und f1 nach g3.');
  assert.equal(describePath(START, ['d4', 'd5']), 'Manöver: von d4 nach d5.');
});
