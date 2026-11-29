import { test } from 'node:test';
import assert from 'node:assert/strict';
import { toGermanSan, moveLabel, formatLine } from '../src/core/notation.js';

test('toGermanSan übersetzt Figurenbuchstaben', () => {
  assert.equal(toGermanSan('Nf3'), 'Sf3');
  assert.equal(toGermanSan('Bxc4'), 'Lxc4');
  assert.equal(toGermanSan('Rae1'), 'Tae1');
  assert.equal(toGermanSan('Qh5#'), 'Dh5#');
  assert.equal(toGermanSan('Kxe2'), 'Kxe2');
});

test('toGermanSan lässt Bauernzüge und Rochaden unverändert', () => {
  assert.equal(toGermanSan('e4'), 'e4');
  assert.equal(toGermanSan('exd5'), 'exd5');
  assert.equal(toGermanSan('O-O'), 'O-O');
  assert.equal(toGermanSan('O-O-O+'), 'O-O-O+');
});

test('toGermanSan übersetzt Umwandlungen', () => {
  assert.equal(toGermanSan('exd8=Q+'), 'exd8=D+');
  assert.equal(toGermanSan('b1=N'), 'b1=S');
});

test('moveLabel setzt Zugnummern für Weiß und Schwarz', () => {
  assert.equal(moveLabel(0, 'e4'), '1.e4');
  assert.equal(moveLabel(1, 'e5'), '1…e5');
  assert.equal(moveLabel(2, 'Nf3'), '2.Sf3');
});

test('formatLine schreibt eine Zugfolge in deutscher Notation', () => {
  assert.equal(formatLine(['e4', 'e5', 'Nf3', 'Nc6']), '1.e4 e5 2.Sf3 Sc6');
  assert.equal(formatLine(['Nc6', 'Bc4'], 3), '2…Sc6 3.Lc4');
  assert.equal(formatLine([]), '');
});

import { uciToMove, moveToUci } from '../src/core/notation.js';

test('uciToMove und moveToUci', () => {
  assert.deepEqual(uciToMove('e2e4'), { from: 'e2', to: 'e4' });
  assert.deepEqual(uciToMove('e7e8q'), { from: 'e7', to: 'e8', promotion: 'q' });
  assert.equal(moveToUci({ from: 'g1', to: 'f3' }), 'g1f3');
  assert.equal(moveToUci({ from: 'a7', to: 'a8', promotion: 'n' }), 'a7a8n');
});
