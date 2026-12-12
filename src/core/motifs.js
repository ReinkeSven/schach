// Recognises the reasons behind a move's evaluation: what the engine's best answer does
// (material, hanging piece, fork, pin, discovered attack, mate) and which opening principles
// the move touches (tempo, development, castling, king safety, pawn structure).
// Pure functions on FENs; the engine line comes in as UCI moves.
import { Chess } from '../../vendor/chess.js';

export const VALUE = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
const other = (c) => (c === 'w' ? 'b' : 'w');
const FILES = 'abcdefgh';

/** Material of `color` minus material of the opponent, in pawn units. */
export function materialDiff(fen, color) {
  let d = 0;
  for (const row of new Chess(fen).board()) {
    for (const p of row) if (p) d += (p.color === color ? 1 : -1) * VALUE[p.type];
  }
  return d;
}

const uciMove = (uci) => ({ from: uci.slice(0, 2), to: uci.slice(2, 4), ...(uci[4] ? { promotion: uci[4] } : {}) });

/** FEN with the other side to move (null move); null if illegal (side to move in check). */
function passFen(fen) {
  const f = fen.split(' ');
  f[1] = other(f[1]);
  f[3] = '-';
  const out = f.join(' ');
  try {
    const c = new Chess(out);
    // the side that just "passed" must not leave its king en prise
    return c.inCheck() && new Chess(fen).inCheck() ? null : out;
  } catch {
    return null;
  }
}

/** Squares attacked by the piece on `square` (its owner may also not be to move). */
function attacksOf(fen, square) {
  let c = new Chess(fen);
  const piece = c.get(square);
  if (!piece) return [];
  if (c.turn() !== piece.color) {
    const f = passFen(fen);
    if (!f) return [];
    c = new Chess(f);
  }
  return c.moves({ square, verbose: true }).filter((m) => m.flags.includes('c') || m.flags.includes('e')).map((m) => m.to);
}

const RAYS = { b: [[1, 1], [1, -1], [-1, 1], [-1, -1]], r: [[1, 0], [-1, 0], [0, 1], [0, -1]] };
RAYS.q = [...RAYS.b, ...RAYS.r];
const sq = (f, r) => `${FILES[f]}${r + 1}`;

/**
 * Pins against `color`: pieces of that colour that cannot move (to the king) or should not
 * (to the queen) because an enemy bishop, rook or queen stands behind them.
 * Returns [{ pinned, piece, by, byPiece, to: 'k'|'q' }].
 */
export function pinsAgainst(fen, color) {
  const c = new Chess(fen);
  const out = [];
  for (const row of c.board()) {
    for (const p of row) {
      if (!p || p.color === color || !RAYS[p.type]) continue;
      const f0 = FILES.indexOf(p.square[0]);
      const r0 = Number(p.square[1]) - 1;
      for (const [df, dr] of RAYS[p.type]) {
        let first = null;
        for (let i = 1; i < 8; i++) {
          const f = f0 + df * i;
          const r = r0 + dr * i;
          if (f < 0 || f > 7 || r < 0 || r > 7) break;
          const here = sq(f, r);
          const got = c.get(here);
          if (!got) continue;
          const q = { ...got, square: here };
          if (!first) {
            if (q.color !== color || q.type === 'k') break;
            first = q;
            continue;
          }
          if (q.color === color && (q.type === 'k' || (q.type === 'q' && VALUE[first.type] < 9 && p.type !== 'q'))) {
            out.push({ pinned: first.square, piece: first.type, by: p.square, byPiece: p.type, to: q.type });
          }
          break;
        }
      }
    }
  }
  return out;
}

const piecesOf = (c, color) => c.board().flat().filter((p) => p && p.color === color);

/** Replays UCI moves from fen; stops at the first illegal one. Returns verbose moves and fens. */
function replay(fen, pv, max) {
  const c = new Chess(fen);
  const moves = [];
  for (const uci of pv.slice(0, max)) {
    try { moves.push({ ...c.move(uciMove(uci)), fen: c.fen() }); } catch { break; }
  }
  return moves;
}

const HOME_MINORS = { w: { b1: 'n', g1: 'n', c1: 'b', f1: 'b' }, b: { b8: 'n', g8: 'n', c8: 'b', f8: 'b' } };
function developed(c, color) {
  const home = HOME_MINORS[color];
  const onHome = Object.entries(home).filter(([s, t]) => c.get(s)?.type === t && c.get(s).color === color).length;
  const minors = piecesOf(c, color).filter((p) => p.type === 'n' || p.type === 'b').length;
  return Math.max(0, minors - onHome);
}

function pawnFiles(c, color) {
  const files = {};
  for (const p of piecesOf(c, color)) if (p.type === 'p') files[p.square[0]] = (files[p.square[0]] ?? 0) + 1;
  return files;
}
function structure(c, color) {
  const files = pawnFiles(c, color);
  const doubled = Object.keys(files).filter((f) => files[f] > 1);
  const isolated = Object.keys(files).filter((f) => {
    const i = FILES.indexOf(f);
    return !files[FILES[i - 1]] && !files[FILES[i + 1]];
  });
  return { doubled, isolated };
}

const kingCastled = (c, color) => {
  const k = piecesOf(c, color).find((p) => p.type === 'k');
  return k && ['g1', 'c1', 'b1', 'h1', 'g8', 'c8', 'b8', 'h8'].includes(k.square);
};

/**
 * Facts about the move `san` played in `fenBefore`.
 *   pv       the engine's best line for the opponent after the move (UCI)
 *   mateIn   the opponent mates in n moves after the move (or null)
 *   history  verbose chess.js moves played before (for tempo and repetition of pieces)
 * Facts (by priority): mate, material (+ cause: hanging, fork, pin, discovered), queenHarassed,
 * sameTwice, earlyQueen, castlingLost, kingWeakened, developmentLag, structure, flankPawn,
 * and positive ones: castles, develops, centerPawn.
 */
export function detectMotifs({ fenBefore, san, pv = [], mateIn = null, history = [] }) {
  const c = new Chess(fenBefore);
  const me = c.turn();
  const opp = other(me);
  const before = { diff: materialDiff(fenBefore, me), rights: c.getCastlingRights(me), struct: structure(c, me) };
  const move = c.move(san);
  const fenAfter = c.fen();
  const fullmove = Number(fenBefore.split(' ')[5]);
  const facts = [];

  if (mateIn) facts.push({ id: 'mate', n: mateIn });

  // --- what the opponent's best answer does --------------------------------------------
  const line = replay(fenAfter, pv, 10);
  // extend the material count until captures stop, so an exchange is counted completely
  let end = Math.min(line.length, 4);
  while (end < line.length && (line[end - 1].captured || line[end - 1].san.includes('+'))) end++;
  const endFen = end > 0 ? line[end - 1].fen : fenAfter;
  const net = materialDiff(endFen, me) - before.diff;
  const reply = line[0];
  if (net <= -1 && !mateIn) {
    const lost = [];
    const won = [];
    if (move.captured) won.push(move.captured);
    for (const m of line.slice(0, end)) {
      if (m.captured) (m.color === opp ? lost : won).push(m.captured);
    }
    facts.push({ id: 'material', net, lost, won, plies: end });
  }
  if (reply) {
    // hanging: the reply simply takes a piece that was not (sufficiently) defended
    if (reply.captured && VALUE[reply.captured] >= 1) {
      const target = new Chess(fenAfter);
      const defenders = target.attackers(reply.to, me);
      const cheaper = VALUE[reply.piece] < VALUE[reply.captured];
      if ((defenders.length === 0 || cheaper) && net <= -1) {
        facts.push({ id: 'hanging', square: reply.to, piece: reply.captured, undefended: defenders.length === 0 });
      }
    }
    // fork: the moved piece attacks two valuable targets (or king and one more)
    const afterReply = new Chess(reply.fen);
    const targets = attacksOf(reply.fen, reply.to)
      .map((s) => ({ square: s, piece: afterReply.get(s)?.type }))
      .filter((t) => t.piece && (t.piece === 'k' || VALUE[t.piece] >= 3));
    if (afterReply.inCheck() && !targets.some((t) => t.piece === 'k')) {
      const k = piecesOf(afterReply, me).find((p) => p.type === 'k');
      if (k && afterReply.attackers(k.square, opp).includes(reply.to)) targets.push({ square: k.square, piece: 'k' });
    }
    const worth = targets.filter((t) => t.piece === 'k' || VALUE[t.piece] > VALUE[reply.piece] || afterReply.attackers(t.square, me).length === 0);
    if (targets.length >= 2 && worth.length >= 1) facts.push({ id: 'fork', square: reply.to, piece: reply.piece, targets });
    // pin created by the reply
    const pinsBefore = new Set(pinsAgainst(fenAfter, me).map((p) => `${p.pinned}${p.by}`));
    const newPin = pinsAgainst(reply.fen, me).find((p) => !pinsBefore.has(`${p.pinned}${p.by}`) && p.by === reply.to);
    if (newPin) facts.push({ id: 'pin', ...newPin });
    // discovered attack: another piece now hits king or queen
    const valuable = piecesOf(afterReply, me).filter((p) => p.type === 'k' || p.type === 'q');
    const prev = new Chess(fenAfter);
    for (const v of valuable) {
      const now = afterReply.attackers(v.square, opp).filter((s) => s !== reply.to);
      const was = new Set(prev.attackers(v.square, opp));
      const fresh = now.filter((s) => !was.has(s));
      if (fresh.length) { facts.push({ id: 'discovered', by: fresh[0], byPiece: afterReply.get(fresh[0]).type, target: v.square, targetPiece: v.type, mover: reply.to }); break; }
    }
    // the queen came out early and is chased with tempo
    if (move.piece === 'q' && fullmove <= 8 && afterReply.attackers(move.to, opp).length > 0 && reply.piece !== 'q') {
      facts.push({ id: 'queenHarassed', square: move.to, by: reply.to, byPiece: reply.piece });
    }
    if ((reply.to === 'f7' || reply.to === 'f2' || attacksOf(reply.fen, reply.to).some((s) => s === (me === 'w' ? 'f2' : 'f7'))) && fullmove <= 10 && !kingCastled(afterReply, me)) {
      facts.push({ id: 'f7', square: me === 'w' ? 'f2' : 'f7', by: reply.to, byPiece: reply.piece });
    }
  }

  // --- principles: what the move itself does --------------------------------------------
  const own = history.filter((m) => m.color === me);
  if (fullmove <= 10 && !move.captured && move.piece !== 'p' && move.piece !== 'k'
      && own.some((m) => m.to === move.from && m.piece === move.piece)
      && !(move.flags.includes('k') || move.flags.includes('q'))) {
    facts.push({ id: 'sameTwice', piece: move.piece, from: move.from, to: move.to });
  }
  if (move.piece === 'q' && fullmove <= 6 && !facts.some((f) => f.id === 'queenHarassed')) facts.push({ id: 'earlyQueen', square: move.to });
  const rightsAfter = c.getCastlingRights(me);
  const castled = move.flags.includes('k') || move.flags.includes('q');
  if ((before.rights.k || before.rights.q) && !rightsAfter.k && !rightsAfter.q && !castled) facts.push({ id: 'castlingLost', piece: move.piece });
  if (move.piece === 'p' && move.from[0] === 'f' && fullmove <= 10 && !kingCastled(c, me) && !(me === 'w' ? move.to === 'f4' : move.to === 'f5')) {
    facts.push({ id: 'kingWeakened', square: move.to, diagonal: me === 'w' ? 'e1-h4' : 'e8-h5' });
  }
  const devMe = developed(c, me);
  const devOpp = developed(c, opp);
  if (fullmove >= 4 && fullmove <= 14 && devOpp - devMe >= 2) facts.push({ id: 'developmentLag', own: devMe, opp: devOpp });
  if (line.length) {
    // only what the move and the immediate reply do to the pawns (later engine plies are noise)
    const after = structure(new Chess(line[0].fen), me);
    const doubled = after.doubled.filter((f) => !before.struct.doubled.includes(f));
    const isolated = after.isolated.filter((f) => !before.struct.isolated.includes(f));
    if (doubled.length || isolated.length) facts.push({ id: 'structure', doubled, isolated });
  }
  if (move.piece === 'p' && 'abgh'.includes(move.from[0]) && fullmove <= 6 && move.from[0] !== 'f' && !move.captured) facts.push({ id: 'flankPawn', square: move.to });

  if (castled) facts.push({ id: 'castles', side: move.flags.includes('k') ? 'kurz' : 'lang' });
  if ((move.piece === 'n' || move.piece === 'b') && HOME_MINORS[me][move.from] === move.piece) facts.push({ id: 'develops', piece: move.piece, square: move.to });
  if (move.piece === 'p' && ['d4', 'e4', 'd5', 'e5', 'c4', 'c5'].includes(move.to) && !move.captured) facts.push({ id: 'centerPawn', square: move.to });
  return facts;
}
