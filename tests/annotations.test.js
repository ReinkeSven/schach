import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildIndex, ROOT_ID } from '../src/core/tree.js';
import { tokenize, germanToSan, segmentsFor, shapesFor, parseDraw } from '../src/core/annotations.js';
import mini from './fixtures/mini-tree.js';

const idx = buildIndex(mini);
const IT = 'e4 e5 Nf3 Nc6 Bc4';
const kinds = (segs) => segs.map((s) => s.type);

test('germanToSan übersetzt deutsche Figurenbuchstaben', () => {
  assert.equal(germanToSan('Sf3'), 'Nf3');
  assert.equal(germanToSan('Lxe7'), 'Bxe7');
  assert.equal(germanToSan('Dxd8+'), 'Qxd8+');
  assert.equal(germanToSan('Tae1'), 'Rae1');
  assert.equal(germanToSan('exd8=D'), 'exd8=Q');
  assert.equal(germanToSan('O-O'), 'O-O');
});

test('tokenize: einzelnes Feld wird als Feld erkannt', () => {
  const segs = tokenize('Der Läufer zielt auf f7, den Schwachpunkt.');
  assert.deepEqual(kinds(segs), ['text', 'square', 'text']);
  assert.equal(segs[1].square, 'f7');
  assert.equal(segs.map((s) => s.raw ?? s.text).join(''), 'Der Läufer zielt auf f7, den Schwachpunkt.');
});

test('tokenize: Zugfolgen mit und ohne Zugnummern', () => {
  const segs = tokenize('Es folgt 3.Lc4 Sf6 4.Sg5 d5 mit Angriff.');
  const m = segs.find((s) => s.type === 'moves');
  assert.deepEqual(m.tokens.map((t) => t.san), ['Lc4', 'Sf6', 'Sg5', 'd5']);
  assert.equal(m.tokens[0].number, 3);
  assert.equal(m.tokens[0].black, false);
  assert.equal(m.raw, '3.Lc4 Sf6 4.Sg5 d5');
});

test('tokenize: Schwarzzug mit Auslassungspunkten und Bewertungszeichen', () => {
  const segs = tokenize('Richtig ist 5…Sa5!, nicht 5…Sxd5?? wegen Sxf7.');
  const moves = segs.filter((s) => s.type === 'moves');
  assert.equal(moves.length, 3);
  assert.equal(moves[0].tokens[0].black, true);
  assert.equal(moves[0].tokens[0].number, 5);
  assert.equal(moves[1].raw, '5…Sxd5??');
  assert.equal(moves[2].tokens[0].san, 'Sxf7');
});

test('tokenize: Zug ohne Nummer mit Auslassung', () => {
  const m = tokenize('Schwarz spielt …d5 sofort.').find((s) => s.type === 'moves');
  assert.equal(m.tokens[0].san, 'd5');
  assert.equal(m.tokens[0].black, true);
});

test('tokenize: Figurenmanöver in Langschreibweise', () => {
  const segs = tokenize('das Manöver Sb1-d2-f1-g3 und der Vorstoß d3-d4.');
  const paths = segs.filter((s) => s.type === 'path');
  assert.deepEqual(paths[0].squares, ['b1', 'd2', 'f1', 'g3']);
  assert.deepEqual(paths[1].squares, ['d3', 'd4']);
});

test('tokenize: Aufzählung von Feldern bleibt Felder', () => {
  const segs = tokenize('Die Felder d4, e4, d5 und e5.');
  assert.deepEqual(segs.filter((s) => s.type === 'square').map((s) => s.square), ['d4', 'e4', 'd5', 'e5']);
});

test('tokenize: keine Treffer in normalen Wörtern', () => {
  assert.deepEqual(kinds(tokenize('Die Dame steht auf a1b2 nicht, Lade e4x.')), ['text']);
});

test('segmentsFor: Zugfolge ab aktueller Stellung', () => {
  const segs = segmentsFor(idx, 'e4 e5', 'Nach Sf3 Sc6 steht alles.');
  const line = segs.find((s) => s.type === 'line');
  assert.ok(line);
  assert.equal(line.startFen, idx.fen('e4 e5'));
  assert.deepEqual(line.moves.map((m) => m.san), ['Nf3', 'Nc6']);
  assert.deepEqual([line.moves[0].from, line.moves[0].to], ['g1', 'f3']);
  assert.ok(line.moves[1].fen.includes('2n5'));
});

test('segmentsFor: Zugnummer verankert die Folge an einer früheren Stellung', () => {
  const segs = segmentsFor(idx, IT, 'Statt 3.Lc4 war auch 3.Lb5 möglich.');
  const lines = segs.filter((s) => s.type === 'line');
  assert.equal(lines.length, 2);
  assert.equal(lines[1].startFen, idx.fen('e4 e5 Nf3 Nc6'));
});

test('segmentsFor: Zugnummer in der Zukunft folgt dem Baum', () => {
  const line = segmentsFor(idx, 'e4 e5', 'Später kommt 4.c3.').find((s) => s.type === 'line');
  assert.equal(line.startFen, idx.fen(`${IT} Bc5`));
});

test('segmentsFor: ohne Nummer wird auch die vorige Stellung probiert', () => {
  // in der Stellung nach 3.Lc4 Sf6 ist "Lc5" nicht legal, aber in der Stellung davor
  const line = segmentsFor(idx, `${IT} Nf6`, 'Ruhiger wäre …Lc5 gewesen.').find((s) => s.type === 'line');
  assert.equal(line.startFen, idx.fen(IT));
});

test('segmentsFor: nicht auflösbare Folgen werden zu Text', () => {
  const segs = segmentsFor(idx, ROOT_ID, 'Unmöglich ist Dxh7.');
  assert.deepEqual(kinds(segs), ['text']);
  assert.equal(segs[0].text, 'Unmöglich ist Dxh7.');
});

test('segmentsFor: Pfade und Felder bleiben erhalten', () => {
  const segs = segmentsFor(idx, IT, 'Druck auf f7 und Sb1-d2.');
  assert.deepEqual(kinds(segs), ['text', 'square', 'text', 'path', 'text']);
});

test('parseDraw: Pfeile und Felder mit Farben', () => {
  assert.deepEqual(parseDraw('c4-f7'), { type: 'arrow', from: 'c4', to: 'f7', color: 'g' });
  assert.deepEqual(parseDraw('r:g5-f7'), { type: 'arrow', from: 'g5', to: 'f7', color: 'r' });
  assert.deepEqual(parseDraw('d5'), { type: 'square', square: 'd5', color: 'y' });
  assert.deepEqual(parseDraw('b:e4'), { type: 'square', square: 'e4', color: 'b' });
  assert.throws(() => parseDraw('x:z9'));
});

test('shapesFor: handgesetzte Markierungen haben Vorrang', () => {
  const tree = { text: 'x', children: [{ san: 'e4', w: 1, text: 'Zielt auf d5 und f5.', draw: ['r:e4-d5'] }] };
  const i = buildIndex(tree);
  assert.deepEqual(shapesFor(i, 'e4'), [{ type: 'arrow', from: 'e4', to: 'd5', color: 'r' }]);
});

test('shapesFor: automatisch Pfeil, wenn die gezogene Figur das genannte Feld angreift', () => {
  // 3.Lc4: "Zielt auf f7." -> Läufer c4 greift f7 an
  const shapes = shapesFor(idx, IT);
  assert.deepEqual(shapes, [{ type: 'arrow', from: 'c4', to: 'f7', color: 'g' }]);
});

test('shapesFor: sonst Kreis auf dem genannten Feld', () => {
  const tree = { text: 'x', children: [{ san: 'e4', w: 1, text: 'Jetzt ist h7 interessant.' }] };
  assert.deepEqual(shapesFor(buildIndex(tree), 'e4'), [{ type: 'square', square: 'h7', color: 'y' }]);
});

test('shapesFor: Grundstellung und Knoten ohne Felder liefern nichts', () => {
  assert.deepEqual(shapesFor(idx, ROOT_ID), []);
  assert.deepEqual(shapesFor(idx, 'e4'), []);
});

test('segmentsFor: Plan-Zug der Seite, die nicht am Zug ist, wird als Idee gezeigt (Nullzug)', () => {
  // nach 4.c3 ist Schwarz am Zug; Db3 ist ein weißer Plan, der erst nach c3 möglich wurde
  const line = segmentsFor(idx, `${IT} Bc5 c3`, 'Weiß will Db3 spielen.').find((s) => s.type === 'line');
  assert.ok(line);
  assert.equal(line.idea, true);
  assert.equal(line.startFen.split(' ')[1], 'w');
});

test('segmentsFor: Zugfolge nach dem nächsten Hauptzug', () => {
  // nach 3.Lc4 (Schwarz am Zug): "O-O Sf6" passt weder jetzt noch davor, aber nach 3…Lc5
  const line = segmentsFor(idx, IT, 'Typisch ist dann O-O Sf6.').find((s) => s.type === 'line');
  assert.equal(line.startFen, idx.fen(`${IT} Bc5`));
  assert.ok(!line.idea);
});

import { segmentsForPosition } from '../src/core/annotations.js';

test('segmentsForPosition: Zugfolge ab 1. Zug startet in der Grundstellung', () => {
  const fen = 'rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2';
  const line = segmentsForPosition(fen, 'Das Schäfermatt: 1.e4 e5 2.Lc4 Sc6 3.Dh5 Sf6?? 4.Dxf7#.').find((s) => s.type === 'line');
  assert.equal(line.moves.length, 7);
  assert.ok(line.startFen.startsWith('rnbqkbnr/pppppppp'));
  assert.equal(line.moves.at(-1).san, 'Qxf7#');
});

test('segmentsForPosition: Zug in der gegebenen Stellung', () => {
  const fen = 'rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2';
  const line = segmentsForPosition(fen, 'Hier ist Sf3 gut.').find((s) => s.type === 'line');
  assert.equal(line.startFen, fen);
});

test('segmentsForPosition: nummerierte Züge passen nur zur Zugnummer der Stellung', () => {
  const mate = 'r1bqkb1r/pppp1Qpp/2n2n2/4p3/2B1P3/8/PPPP1PPP/RNB1K1NR b KQkq - 0 4';
  const segs = segmentsForPosition(mate, 'Gegen 3.Dh5 hätte 3…g6 gereicht.');
  assert.ok(!segs.some((s) => s.type === 'line'));
});
