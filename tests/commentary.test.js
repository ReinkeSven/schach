import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Chess } from '../vendor/chess.js';
import { commentMove, lossOf } from '../src/core/commentary.js';

function before(moves) {
  const c = new Chess();
  moves.split(' ').filter(Boolean).forEach((m) => c.move(m));
  return { fen: c.fen(), history: c.history({ verbose: true }) };
}

test('lossOf: Verlust aus Sicht des Ziehenden, Matt eingeschlossen', () => {
  assert.equal(lossOf({ cp: 30 }, { cp: -30 }), 0);
  assert.equal(lossOf({ cp: 30 }, { cp: 170 }), 200);
  assert.equal(lossOf({ cp: 0 }, { cp: -500 }), 0, 'Verbesserung zählt als 0');
  assert.ok(lossOf({ cp: 0 }, { mate: 2 }) > 5000);
});

test('Theoriezug: Einstufung Buch mit Theorietext', () => {
  const b = before('e4 e5');
  const c = commentMove({
    fenBefore: b.fen, san: 'Nf3', history: b.history,
    before: { score: { cp: 30 }, pv: ['g1f3'] }, after: { score: { cp: -30 }, pv: ['b8c6'] },
    book: { isBook: true, name: null, text: 'Der logischste Zug. Weiß entwickelt.', alternatives: [] },
  });
  assert.equal(c.level, 'buch');
  assert.match(c.headline, /2\.Sf3 ist Theorie/);
  assert.ok(c.sentences.some((s) => s.includes('logischste')));
});

test('grober Fehler mit hängender Figur: Begründung, Widerlegung und bessere Alternative', () => {
  const b = before('e4 e5 Nf3 Nc6');
  const c = commentMove({
    fenBefore: b.fen, san: 'Bc4', history: b.history, // placeholder to build the board
    before: { score: { cp: 40 }, pv: ['f1b5'] }, after: { score: { cp: -40 }, pv: [] },
    book: { isBook: true, text: 'x', alternatives: [] },
  });
  assert.equal(c.level, 'buch');
  // the real case: 4.Lc4?? after 3...Sd4? is not hanging; use 3.Lb5 a6 4.Lc4?? b5 style: simpler: 3.Sg5? Dxg5
  const b2 = before('e4 e5 Nf3 Nc6 Bc4 Bc5');
  const d = commentMove({
    fenBefore: b2.fen, san: 'Ng5', history: b2.history,
    before: { score: { cp: 30 }, pv: ['c2c3', 'g8f6'] }, after: { score: { cp: 330 }, pv: ['d8g5', 'd2d4', 'g5g2'] },
    book: { isBook: false, alternatives: [{ san: 'c3', text: 'c3 bereitet d4 vor. Mehr Text.', name: null }] },
  });
  assert.equal(d.level, 'patzer');
  assert.match(d.headline, /4\.Sg5 ist ein grober Fehler/);
  assert.ok(d.sentences.some((s) => /ungedeckt|nicht ausreichend gedeckt/.test(s)), d.sentences.join(' | '));
  assert.ok(d.sentences.some((s) => s.includes('Theorie spielt hier 4.c3')), d.sentences.join(' | '));
  assert.equal(d.refutation.sans[0], 'Qxg5');
  assert.equal(d.best.san, 'c3');
  assert.ok(d.principles.includes('taktik') || d.principles.includes('werte'));
});

test('gleichwertiger Nicht-Theoriezug wird als gut eingestuft', () => {
  const b = before('e4 e5');
  const c = commentMove({
    fenBefore: b.fen, san: 'Nc3', history: b.history,
    before: { score: { cp: 30 }, pv: ['g1f3'] }, after: { score: { cp: -20 }, pv: ['g8f6'] },
    book: { isBook: false, alternatives: [{ san: 'Nf3', text: 'Der logischste Zug.', name: null }] },
  });
  assert.equal(c.level, 'gut');
  assert.ok(c.sentences.some((s) => s.includes('2.Sf3')));
});

test('bester Zug laut Engine wird so benannt', () => {
  const b = before('e4 e5');
  const c = commentMove({
    fenBefore: b.fen, san: 'Nf3', history: b.history,
    before: { score: { cp: 30 }, pv: ['g1f3'] }, after: { score: { cp: -30 }, pv: [] },
    book: { isBook: false, alternatives: [] },
  });
  assert.match(c.headline, /der beste Zug/);
});

test('Mattdrohung steht vorn', () => {
  const b = before('f3 e5');
  const c = commentMove({
    fenBefore: b.fen, san: 'g4', history: b.history,
    before: { score: { cp: -50 }, pv: ['e2e4'] }, after: { score: { mate: 1 }, pv: ['d8h4'] },
    book: { isBook: false, alternatives: [] },
  });
  assert.equal(c.level, 'patzer');
  assert.match(c.sentences[0], /matt/i);
});

test('Einstufung über Gewinnwahrscheinlichkeit: kleiner Verlust in klarer Gewinnstellung bleibt gut', async () => {
  const { levelFor } = await import('../src/core/commentary.js');
  assert.equal(levelFor(460, 390), 'gut');
  assert.equal(levelFor(0, -90), 'ungenau');
  assert.equal(levelFor(0, -160), 'fehler');
  assert.equal(levelFor(30, -330), 'patzer');
});

test('der beste Zug laut Engine ist nie schlechter als gut', () => {
  const b = before('e4 e5 Nf3 Nc6 Bc4 Bc5 Ng5');
  const c = commentMove({
    fenBefore: b.fen, san: 'Qxg5', history: b.history,
    before: { score: { cp: 460 }, pv: ['d8g5'] }, after: { score: { cp: -300 }, pv: ['e1g1'] },
    book: { isBook: false, alternatives: [] },
  });
  assert.equal(c.level, 'gut');
});
