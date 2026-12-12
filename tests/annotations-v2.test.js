// Second generation of text recognition: pawn moves in prose, manoeuvres in words,
// deep plan positions, and segments carrying their base position.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildIndex } from '../src/core/tree.js';
import { tokenize, segmentsFor, segmentsForPosition } from '../src/core/annotations.js';
import tree from '../data/openings.js';
import mini from './fixtures/mini-tree.js';

const idx = buildIndex(mini);
const real = buildIndex(tree);
const SP = 'e4 e5 Nf3 Nc6 Bb5';
const IT = 'e4 e5 Nf3 Nc6 Bc4';
const lines = (segs) => segs.filter((s) => s.type === 'line');

test('Bauernzug im Satz ("spielt h3", "mit c3 und d4") wird als Zug erkannt', () => {
  const segs = segmentsFor(idx, 'e4 e5 Nf3 Nc6', 'Weiß baut das Zentrum mit c3 und d4 auf und spielt h3.');
  assert.deepEqual(lines(segs).map((l) => l.moves[0].san), ['c3', 'd4', 'h3']);
  assert.deepEqual([lines(segs)[0].moves[0].from, lines(segs)[0].moves[0].to], ['c2', 'c3']);
});

test('Feld nach "auf", "nach", "Feld" bleibt ein Feld', () => {
  const segs = segmentsFor(idx, 'e4 e5 Nf3 Nc6', 'Der Läufer steht auf b3 und zielt nach f7. Das Feld d5 ist wichtig.');
  assert.deepEqual(segs.filter((s) => s.type === 'square').map((s) => s.square), ['b3', 'f7', 'd5']);
});

test('Felder tragen ihre Bezugsstellung', () => {
  const sq = segmentsFor(idx, IT, 'Ziel ist f7.').find((s) => s.type === 'square');
  assert.equal(sq.fen, idx.fen(IT));
});

test('Manöver in Worten: "Springer über d2 und f1 nach g3"', () => {
  const p = tokenize('Weiß manövriert den Springer über d2 und f1 nach g3. Danach').find((s) => s.type === 'wpath');
  assert.equal(p.raw, 'Springer über d2 und f1 nach g3');
  assert.equal(p.piece, 'N');
  assert.deepEqual(p.squares, ['d2', 'f1', 'g3']);
});

test('Manöver in Worten bekommt sein Ausgangsfeld aus der Stellung', () => {
  const segs = segmentsFor(real, SP, 'Weiß manövriert den Springer über d2 und f1 nach g3.');
  const p = segs.find((s) => s.type === 'path');
  assert.deepEqual(p.squares, ['b1', 'd2', 'f1', 'g3']);
  assert.equal(p.raw, 'Springer über d2 und f1 nach g3');
});

test('Manöver mit Auslassung "…Sb8-d7" ist antippbar', () => {
  const p = tokenize('Breyer: …Sb8-d7 und dann').find((s) => s.type === 'path');
  assert.deepEqual(p.squares, ['b8', 'd7']);
  assert.equal(p.raw, '…Sb8-d7');
});

test('Plantexte (deep) lösen Züge tief in der Hauptvariante auf', () => {
  const plan = real.node(SP).plan;
  const shallow = lines(segmentsFor(real, SP, plan)).map((l) => l.raw);
  const deep = lines(segmentsFor(real, SP, plan, { deep: true })).map((l) => l.raw);
  assert.ok(deep.includes('…Lg4'), deep.join(' | '));
  assert.ok(deep.length > shallow.length);
});

test('segmentsForPosition: Bauernzug im Satz und Felder mit Bezugsstellung', () => {
  const fen = real.fen(IT);
  const segs = segmentsForPosition(fen, 'Weiß spielt c3 und dann d4 gegen das Feld e5.');
  assert.deepEqual(lines(segs).map((l) => l.moves[0].san), ['c3', 'd4']);
  assert.equal(segs.find((s) => s.type === 'square').fen, fen);
});

test('"spielt Weiß oft h3" und "schiebt b4" sind Bauernzüge', () => {
  const segs = segmentsFor(idx, 'e4 e5 Nf3 Nc6', 'Vorher spielt Weiß oft h3, später schiebt er b4 vor.');
  assert.deepEqual(lines(segs).map((l) => l.moves[0].san), ['h3', 'b4']);
});

test('Manöver mit Verb und Ausgangsfeld: "Springer geht von c6 über e7 nach g6"', () => {
  const p = segmentsFor(real, IT, 'Der Springer geht von c6 über e7 nach g6.').find((s) => s.type === 'path');
  assert.deepEqual(p.squares, ['c6', 'e7', 'g6']);
});

test('Aufzählung "mit g4 und g5" setzt dieselbe Seite fort', () => {
  const najdorf = 'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 Be3 e5 Nb3 Be6 f3';
  const segs = segmentsForPosition(real.fen(najdorf), 'Die Bauern rücken mit g4 und g5 vor.');
  const [g4, g5] = lines(segs);
  assert.deepEqual([g4.moves[0].from, g4.moves[0].to], ['g2', 'g4']);
  assert.deepEqual([g5.moves[0].from, g5.moves[0].to], ['g4', 'g5']);
});

test('Plantexte (deep): Bauernzug wird kurz vor seinem Platz in der Hauptvariante gezeigt', () => {
  const segs = segmentsFor(real, SP, 'Weiß baut das Zentrum mit c3 und d4 auf.', { deep: true });
  const [c3] = lines(segs);
  assert.equal(c3.moves[0].san, 'c3');
  assert.match(c3.startFen, / w .* 8$/, 'c3 kommt in der geschlossenen Spanischen Partie im 8. Zug');
});
