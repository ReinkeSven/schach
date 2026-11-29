// Hand-made board drawings for key positions, like the diagrams in a chess book.
// Key: position id (move path in English SAN). Value: list of shapes:
//   'c4-f7'   arrow (default green = plan/idea)
//   'r:g5-f7' red = threat, 'y:' yellow = important square, 'b:' blue = information
//   'd5'      circle on a square (default yellow)
// Arrows may start on an empty square if another arrow ends there (manoeuvres).
// Positions without an entry get drawings derived automatically from their text.

const I = 'e4 e5 Nf3 Nc6 Bc4';
const GP = `${I} Bc5 c3 Nf6`;
const TK = `${I} Nf6 Ng5 d5 exd5`;
const S = 'e4 e5 Nf3 Nc6 Bb5';
const CL = `${S} a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3`;
const NAJ = 'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6';
const DRA = 'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 g6';
const SV = 'e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 Nf6 Nc3 e5';
const Q = 'd4 d5 c4';
const QGD = `${Q} e6 Nc3 Nf6 Bg5 Be7 e3 O-O Nf3`;

export default {
  // Grundzüge
  e4: ['b:e4-d5', 'b:e4-f5', 'g:f1-c4', 'g:d1-h5'],
  d4: ['b:d4-c5', 'b:d4-e5', 'b:d1-d4'],
  'e4 e5 Nf3': ['r:f3-e5'],
  'e4 e5 Nf3 Nc6': ['b:c6-e5', 'b:c6-d4'],

  // Italienisch
  [I]: ['c4-f7', 'r:f7', 'y:d5'],
  [`${I} Bc5`]: ['c5-f2', 'r:f2', 'y:d4'],
  [`${I} Bc5 c3`]: ['d2-d4', 'y:c5'],
  [GP]: ['r:f6-e4'],
  [`${GP} d3`]: ['b:d3-e4', 'c1-g5'],
  [`${GP} d3 d6 O-O O-O Re1`]: ['b1-d2', 'd2-f1', 'f1-g3', 'b:e1-e4'],
  [`${GP} d3 d6 O-O O-O Re1 a6`]: ['c5-a7', 'y:b4'],
  [`${GP} d3 d6 O-O O-O Re1 a6 Bb3`]: ['b3-f7', 'y:c4'],
  [`${GP} d3 d6 O-O O-O Re1 a6 Bb3 Ba7`]: ['a7-f2', 'c6-e7', 'e7-g6', 'b1-d2', 'd2-f1'],
  [`${GP} d4`]: ['r:d4-e5', 'r:d4-c5'],
  [`${GP} d4 exd4 cxd4`]: ['y:d4', 'y:e4', 'r:d4-c5'],
  [`${GP} d4 exd4 cxd4 Bb4+`]: ['r:b4-e1'],
  [`${GP} d4 exd4 cxd4 Bb4+ Bd2 Bxd2+ Nbxd2 d5`]: ['r:d5-e4', 'r:d5-c4'],
  [`${GP} d4 exd4 cxd4 Bb4+ Bd2 Bxd2+ Nbxd2 d5 exd5 Nxd5`]: ['y:d4', 'g:d1-b3'],
  [`${I} Bc5 b4`]: ['r:b4-c5', 'c2-c3', 'c3-d4'],
  [`${I} Nf6`]: ['r:f6-e4'],
  [`${I} Nf6 Ng5`]: ['r:g5-f7', 'r:c4-f7', 'r:f7'],
  [`${I} Nf6 Ng5 d5`]: ['y:d5', 'r:e4-d5'],
  [`${TK} Na5`]: ['r:a5-c4'],
  [`${TK} Na5 Bb5+ c6 dxc6 bxc6 Be2 h6`]: ['r:h6-g5'],
  [`${TK} Nxd5`]: ['r:g5-f7', 'r:c4-d5', 'y:f7'],
  [`${TK} Nxd5 Nxf7`]: ['r:f7-d8', 'r:f7-h8'],
  [`${TK} Nxd5 Nxf7 Kxf7 Qf3+`]: ['r:f3-f7', 'r:f3-d5', 'r:c4-d5'],
  [`${TK} Nxd5 Nxf7 Kxf7 Qf3+ Ke6 Nc3`]: ['r:c3-d5', 'r:f3-d5', 'r:c4-d5', 'y:e6'],
  [`${TK} Nxd5 d4`]: ['r:d4-e5', 'y:e8'],
  [`${I} Be7 d4`]: ['r:d4-e5', 'y:d5'],

  // Spanisch
  [S]: ['b5-c6', 'b:c6-e5', 'y:e5'],
  [`${S} a6`]: ['r:a6-b5'],
  [`${S} a6 Ba4`]: ['b:a4-e8'],
  [`${S} a6 Ba4 Nf6 O-O`]: ['r:f6-e4', 'f1-e1'],
  [`${S} a6 Ba4 Nf6 O-O Be7 Re1`]: ['r:a4-c6', 'r:f3-e5', 'b:e1-e4'],
  [`${S} a6 Ba4 Nf6 O-O Be7 Re1 b5`]: ['r:b5-a4'],
  [CL]: ['b3-f7'],
  [`${CL} d6 c3`]: ['d2-d4', 'b:b3-c2'],
  [`${CL} d6 c3 O-O h3`]: ['y:g4', 'd2-d4'],
  [`${CL} d6 c3 O-O h3 Na5`]: ['r:a5-b3', 'c7-c5'],
  [`${CL} d6 c3 O-O h3 Na5 Bc2 c5`]: ['r:c5-d4', 'b:c2-h7'],
  [`${CL} d6 c3 O-O h3 Nb8`]: ['b8-d7', 'c7-c5'],
  [`${CL} d6 c3 O-O h3 Bb7`]: ['b7-e4', 'f8-e8', 'r:e8-e4'],
  [`${CL} O-O c3 d5`]: ['r:d5-e4', 'y:h2'],
  [`${CL} O-O c3 d5 exd5 Nxd5 Nxe5 Nxe5 Rxe5 c6`]: ['e7-d6', 'd8-h4', 'r:d6-h2'],
  [`${S} a6 Ba4 Nf6 O-O Nxe4`]: ['y:e4', 'r:f1-e1'],
  [`${S} a6 Bxc6 dxc6`]: ['y:c6', 'y:c7', 'c8-g4', 'b:d8-d1'],
  [`${S} a6 Bxc6 dxc6 O-O`]: ['r:f3-e5'],
  [`${S} Nf6 O-O Nxe4 d4 Nd6 Bxc6 dxc6 dxe5 Nf5 Qxd8+ Kxd8`]: ['y:d8', 'b:e5', 'b1-c3'],

  // Sizilianisch
  'e4 c5': ['c5-d4', 'y:d4'],
  'e4 c5 Nf3 d6 d4 cxd4 Nxd4': ['b:c8-c1', 'y:d5'],
  [NAJ]: ['y:b5', 'b7-b5', 'e7-e5'],
  [`${NAJ} Be3`]: ['f2-f3', 'g2-g4', 'g4-g5'],
  [`${NAJ} Be3 e5`]: ['r:e5-d4', 'y:d5', 'y:d6'],
  [`${NAJ} Be3 e5 Nb3 Be6`]: ['e6-d5', 'b:c3-d5'],
  [`${NAJ} Be3 e5 Nb3 Be6 f3`]: ['g2-g4', 'g4-g5', 'r:b7-b5', 'r:b5-b4'],
  [`${NAJ} Bg5`]: ['r:g5-f6', 'r:g5-d8', 'f2-f4'],
  [DRA]: ['f8-g7', 'y:g7'],
  [`${DRA} Be3 Bg7`]: ['g7-b2', 'y:d4'],
  [`${DRA} Be3 Bg7 f3 O-O Qd2`]: ['e3-h6', 'b:d2-h6', 'e1-c1'],
  [`${DRA} Be3 Bg7 f3 O-O Qd2 Nc6 Bc4`]: ['h2-h4', 'h4-h5', 'e3-h6', 'r:c8-c3'],
  [SV]: ['r:e5-d4', 'y:d5', 'y:d6'],
  [`${SV} Ndb5`]: ['r:b5-d6'],
  [`${SV} Ndb5 d6 Bg5 a6 Na3 b5`]: ['b:b5-c4', 'y:d5', 'a3-c2', 'c2-e3'],
  'e4 c5 Nf3 Nc6 Bb5': ['b5-c6', 'b:c6-e5'],
  'e4 c5 c3': ['d2-d4', 'y:c3'],
  'e4 c5 c3 d5 exd5 Qxd5': ['y:c3', 'b:d5-d4'],
  'e4 c5 Nc3': ['g2-g3', 'f1-g2', 'f2-f4'],

  // Damengambit
  [Q]: ['r:c4-d5', 'e2-e4'],
  [`${Q} e6`]: ['y:c8', 'b:e6-d5'],
  [`${Q} e6 Nc3 Nf6 Bg5`]: ['r:g5-f6', 'r:g5-d8'],
  [`${Q} e6 Nc3 Nf6 Bg5 Be7`]: ['b:e7-f6'],
  [`${QGD} h6 Bh4 b6`]: ['c8-b7'],
  [`${QGD} h6 Bh4 b6 Be2 Bb7`]: ['b7-g2', 'c7-c5'],
  [`${QGD} h6 Bh4 Ne4`]: ['e7-h4', 'r:e4-c3'],
  [`${QGD} Nbd7 Rc1`]: ['b:c1-c8', 'y:c4'],
  [`${QGD} Nbd7 Rc1 c6 Bd3 dxc4 Bxc4 Nd5`]: ['e7-g5', 'e6-e5', 'y:c8'],
  [`${Q} e6 Nc3 Nf6 cxd5 exd5`]: ['b:c8-h3', 'y:c6'],
  [`${Q} e6 Nc3 Nf6 cxd5 exd5 Bg5 Be7 e3 c6 Bd3`]: ['b2-b4', 'b4-b5', 'r:b5-c6'],
  [`${Q} c6`]: ['c8-f5', 'b:c6-d5'],
  [`${Q} c6 Nf3 Nf6 Nc3 dxc4 a4`]: ['r:a4-b5', 'y:b4'],
  [`${Q} c6 Nf3 Nf6 Nc3 dxc4 a4 Bf5`]: ['b:f5-b1', 'e2-e3', 'f1-c4'],
  [`${Q} dxc4`]: ['y:c4', 'e2-e3', 'f1-c4'],
  [`${Q} dxc4 Nf3 Nf6 e3 e6 Bxc4 c5`]: ['r:c5-d4'],
  [`${Q} dxc4 e4`]: ['y:d4', 'y:e4', 'r:e7-e5'],
};
