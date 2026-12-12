import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Chess } from '../vendor/chess.js';
import { materialDiff, detectMotifs, pinsAgainst } from '../src/core/motifs.js';

const START = new Chess().fen();
const ids = (facts) => facts.map((f) => f.id);
/** FEN after a SAN sequence and the verbose history up to (not including) the last `skip` moves. */
function play(moves) {
  const c = new Chess();
  moves.split(' ').forEach((m) => c.move(m));
  return c;
}
function setup(moves) {
  const all = moves.split(' ');
  const c = play(all.slice(0, -1).join(' ') || 'e4');
  if (all.length === 1) c.undo();
  return { fenBefore: c.fen(), san: all.at(-1), history: c.history({ verbose: true }) };
}

test('materialDiff zählt aus Sicht einer Farbe', () => {
  assert.equal(materialDiff(START, 'w'), 0);
  assert.equal(materialDiff('4k3/8/8/8/8/8/8/3QK3 w - - 0 1', 'w'), 9);
  assert.equal(materialDiff('4k3/8/8/8/8/8/8/3QK3 w - - 0 1', 'b'), -9);
});

test('hängende Figur: Läufer zieht auf ein angegriffenes Feld und wird geschlagen', () => {
  // 1.e4 e5 2.Lc4 d6 3.Lxf7+?? Kxf7
  const s = setup('e4 e5 Bc4 d6 Bxf7+');
  const f = detectMotifs({ ...s, pv: ['e8f7'] });
  assert.ok(ids(f).includes('material'), ids(f).join());
  const m = f.find((x) => x.id === 'material');
  assert.equal(m.net, -2);
});

test('Gabel: Springer greift König und Turm an', () => {
  const fenBefore = '4k3/8/8/8/3n4/8/7P/R3K3 w - - 0 1';
  const h = detectMotifs({ fenBefore, san: 'h3', history: [], pv: ['d4c2'] });
  assert.ok(ids(h).includes('fork'), ids(h).join());
  const fork = h.find((x) => x.id === 'fork');
  assert.equal(fork.piece, 'n');
  assert.deepEqual(fork.targets.map((t) => t.piece).sort(), ['k', 'r']);
  const g = detectMotifs({ fenBefore, san: 'h3', history: [], pv: ['d4b3'] });
  assert.ok(!ids(g).includes('fork'), ids(g).join());
});

test('Fesselung an den König wird erkannt', () => {
  // Schwarzer Springer c6 vor König e8, weißer Läufer b5
  const fen = 'r1bqkbnr/pppp1ppp/2n5/1B2p3/4P3/8/PPPP1PPP/RNBQK1NR b KQkq - 1 3';
  const pins = pinsAgainst(fen, 'b');
  assert.equal(pins.length, 0, 'd7-Bauer blockiert');
  const fen2 = 'r1bqkbnr/ppp2ppp/2np4/1B2p3/4P3/8/PPPP1PPP/RNBQK1NR w KQkq - 0 4';
  assert.deepEqual(pinsAgainst(fen2, 'b').map((p) => [p.pinned, p.by, p.to]), [['c6', 'b5', 'k']]);
});

test('Mattdrohung wird gemeldet', () => {
  const s = setup('f3 e5 g4');
  const f = detectMotifs({ ...s, pv: ['d8h4'], mateIn: 1 });
  assert.equal(f[0].id, 'mate');
  assert.equal(f[0].n, 1);
});

test('frühe Dame, die mit Tempo angegriffen wird', () => {
  // 1.e4 e5 2.Sf3 Dh4?! 3.Sxh4 ist zu billig; nimm 1.e4 d5 2.exd5 Dxd5 3.Sc3
  const s = setup('e4 d5 exd5 Qxd5');
  const f = detectMotifs({ ...s, pv: ['b1c3'] });
  assert.ok(ids(f).includes('queenHarassed'), ids(f).join());
});

test('dieselbe Figur zweimal in der Eröffnung', () => {
  const s = setup('e4 e5 Nf3 Nc6 Ng5');
  const f = detectMotifs({ ...s, pv: ['d8g5'] });
  assert.ok(ids(f).includes('sameTwice') || ids(f).includes('material'), ids(f).join());
  const s2 = setup('e4 e5 Nf3 Nc6 Nh4');
  assert.ok(ids(detectMotifs({ ...s2, pv: ['d8h4'] })).includes('sameTwice'));
});

test('Rochaderecht verloren durch Königszug', () => {
  const s = setup('e4 e5 Ke2');
  assert.ok(ids(detectMotifs({ ...s, pv: ['d7d5'] })).includes('castlingLost'));
  const s2 = setup('e4 e5 Nf3 Nc6 Bc4 Bc5 O-O');
  assert.ok(!ids(detectMotifs({ ...s2, pv: ['g8f6'] })).includes('castlingLost'));
});

test('Schwächung durch f-Bauern früh', () => {
  const s = setup('e4 e5 Nf3 f6');
  assert.ok(ids(detectMotifs({ ...s, pv: ['f3e5'] })).includes('kingWeakened'));
});

test('positive Fakten: Entwicklung, Rochade, Zentrumsbauer', () => {
  assert.ok(ids(detectMotifs({ ...setup('e4 e5 Nf3'), pv: [] })).includes('develops'));
  assert.ok(ids(detectMotifs({ ...setup('e4'), pv: [] })).includes('centerPawn'));
  assert.ok(ids(detectMotifs({ ...setup('e4 e5 Nf3 Nc6 Bc4 Bc5 O-O'), pv: [] })).includes('castles'));
});

test('Entwicklungsrückstand', () => {
  const s = setup('e4 a6 Nf3 h6 Bc4 a5 Nc3 h5 O-O a4 d4 h4');
  const f = detectMotifs({ ...s, pv: [] });
  assert.ok(ids(f).includes('developmentLag'), ids(f).join());
});

test('Abzugsangriff wird erkannt', () => {
  // Weiß: Lb2 hinter Sd4 auf der Diagonale zum Turm h8? Einfacher: Turm e1, Springer e4, schwarzer König e8.
  const fenBefore = '4k3/p7/8/8/4N3/8/8/4R1K1 b - - 0 1';
  const f = detectMotifs({ fenBefore, san: 'a6', history: [], pv: ['e4f6'] });
  assert.ok(ids(f).includes('discovered'), ids(f).join());
});
