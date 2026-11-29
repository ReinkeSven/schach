import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildIndex, ROOT_ID } from '../src/core/tree.js';
import mini from './fixtures/mini-tree.js';

const idx = buildIndex(mini);

test('IDs sind die Zugfolge ab Grundstellung', () => {
  assert.equal(ROOT_ID, '');
  assert.ok(idx.has('e4 e5 Nf3 Nc6 Bc4'));
  assert.deepEqual(idx.path('e4 e5 Nf3'), ['e4', 'e5', 'Nf3']);
  assert.deepEqual(idx.path(ROOT_ID), []);
});

test('Kinder, Eltern und Ply', () => {
  assert.deepEqual(idx.children(ROOT_ID), ['e4', 'd4']);
  assert.equal(idx.parent('e4 e5'), 'e4');
  assert.equal(idx.parent('e4'), ROOT_ID);
  assert.equal(idx.parent(ROOT_ID), null);
  assert.equal(idx.ply('e4 e5 Nf3'), 3);
});

test('FEN und Seite am Zug werden berechnet', () => {
  assert.equal(idx.fen(ROOT_ID), 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1');
  assert.ok(idx.fen('e4').startsWith('rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b'));
  assert.equal(idx.turn('e4'), 'b');
  assert.equal(idx.turn(ROOT_ID), 'w');
});

test('nameAt liefert den nächsten benannten Vorfahren', () => {
  assert.equal(idx.nameAt('e4 e5 Nf3 Nc6 Bc4 Bc5'), 'Italienisch');
  assert.equal(idx.nameAt('e4 e5 Nf3'), 'Offene Spiele');
  assert.equal(idx.nameAt(ROOT_ID), null);
});

test('openings listet markierte Eröffnungen in Baumreihenfolge', () => {
  assert.deepEqual(idx.openings().map((o) => o.name), ['Italienisch', 'Spanisch', 'Sizilianisch']);
  const it = idx.openings()[0];
  assert.equal(it.id, 'e4 e5 Nf3 Nc6 Bc4');
  assert.equal(it.summary, 'Läufer auf f7.');
});

test('mainLine folgt jeweils dem ersten Kind bis zum Blatt', () => {
  assert.deepEqual(idx.mainLine('e4 e5 Nf3 Nc6 Bc4'), [
    'e4 e5 Nf3 Nc6 Bc4 Bc5',
    'e4 e5 Nf3 Nc6 Bc4 Bc5 c3',
  ]);
  assert.deepEqual(idx.mainLine('d4'), []);
});

test('lineTo liefert alle Knoten von der Wurzel bis inklusive Ziel', () => {
  assert.deepEqual(idx.lineTo('e4 e5 Nf3'), ['e4', 'e4 e5', 'e4 e5 Nf3']);
  assert.deepEqual(idx.lineTo(ROOT_ID), []);
});

test('isWithin prüft Teilbaum-Zugehörigkeit', () => {
  assert.ok(idx.isWithin('e4 e5 Nf3 Nc6 Bc4 Nf6 d3', 'e4 e5 Nf3 Nc6 Bc4'));
  assert.ok(idx.isWithin('e4 e5', 'e4 e5'));
  assert.ok(!idx.isWithin('e4 e5 Nf3 Nc6 Bb5', 'e4 e5 Nf3 Nc6 Bc4'));
  assert.ok(idx.isWithin('e4', ROOT_ID));
});

test('leaves liefert alle Blätter eines Teilbaums', () => {
  assert.deepEqual(idx.leaves('e4 e5 Nf3 Nc6 Bc4'), [
    'e4 e5 Nf3 Nc6 Bc4 Bc5 c3',
    'e4 e5 Nf3 Nc6 Bc4 Bc5 d3',
    'e4 e5 Nf3 Nc6 Bc4 Nf6 d3',
  ]);
});

test('resolveMove erkennt Brettzüge als Buchzug oder Nicht-Buchzug', () => {
  assert.deepEqual(idx.resolveMove('e4 e5', { from: 'g1', to: 'f3' }), { san: 'Nf3', childId: 'e4 e5 Nf3' });
  assert.deepEqual(idx.resolveMove('e4 e5', { from: 'b1', to: 'c3' }), { san: 'Nc3', childId: null });
  assert.equal(idx.resolveMove('e4 e5', { from: 'e1', to: 'e3' }), null);
});

test('node liefert die Knotendaten', () => {
  assert.equal(idx.node('e4 c5').name, 'Sizilianisch');
  assert.equal(idx.node('nicht vorhanden'), undefined);
});

test('buildIndex wirft bei illegalem Zug mit Pfadangabe', () => {
  const bad = { text: 'x', children: [{ san: 'e4', w: 1, text: 'x', children: [{ san: 'e4', w: 1, text: 'x' }] }] };
  assert.throws(() => buildIndex(bad), /e4 e4/);
});

test('moveOf liefert Start- und Zielfeld des Zuges, der zur Stellung führt', () => {
  assert.deepEqual(idx.moveOf('e4 e5 Nf3'), { from: 'g1', to: 'f3' });
  assert.equal(idx.moveOf(ROOT_ID), null);
});
