// Turns explanation texts into interactive pieces and board drawings:
//  - squares ("f7")                    → highlight on the board
//  - move sequences ("3.Lc4 Sf6 4.Sg5") → resolved to concrete positions for a preview
//  - manoeuvres ("Sb1-d2-f1-g3")       → chain of arrows
// and computes the shapes (arrows/circles) shown with an explanation.
import { Chess } from '../../vendor/chess.js';
import { ROOT_ID } from './tree.js';

const SAN_DE = String.raw`(?:O-O-O|O-O|[KDTLS][a-h]?[1-8]?x?[a-h][1-8]|[a-h]x[a-h][1-8](?:=[DTLS])?|[a-h][1-8](?:=[DTLS])?)[+#]?`;
const TOKEN = String.raw`(?:(\d+)(\.|…)\s?|(…))?(${SAN_DE})([!?]{1,2})?`;
const PATH = String.raw`[KDTLS]?[a-h][1-8](?:-[a-h][1-8])+`;
const BOUNDARY_BEFORE = String.raw`(?<![\wäöüÄÖÜß\-…])`;
const BOUNDARY_AFTER = String.raw`(?![\wäöüÄÖÜß\-])`;
const SEQUENCE = new RegExp(String.raw`${BOUNDARY_BEFORE}(?:(${PATH})|(${TOKEN}(?: ${TOKEN})*))${BOUNDARY_AFTER}`, 'g');
const TOKEN_RE = new RegExp(TOKEN, 'y');
const SQUARE_ONLY = /^[a-h][1-8]$/;

const PIECE_EN = { K: 'K', D: 'Q', T: 'R', L: 'B', S: 'N' };
export const germanToSan = (san) => san.replace(/^[KDTLS]|=[DTLS]/g, (m) => (m[0] === '=' ? `=${PIECE_EN[m[1]]}` : PIECE_EN[m]));

function parseTokens(raw) {
  const tokens = [];
  let pos = 0;
  while (pos < raw.length) {
    if (raw[pos] === ' ') { pos++; continue; }
    TOKEN_RE.lastIndex = pos;
    const m = TOKEN_RE.exec(raw);
    const [, num, sep, ellipsis, san] = m;
    tokens.push({
      san,
      number: num ? Number(num) : null,
      black: sep === '…' || Boolean(ellipsis),
      explicit: Boolean(num || ellipsis),
    });
    pos = TOKEN_RE.lastIndex;
  }
  return tokens;
}

/** Splits text into { type: 'text' | 'square' | 'moves' | 'path' } segments (no position logic). */
export function tokenize(text) {
  const segs = [];
  let last = 0;
  const pushText = (t) => {
    if (!t) return;
    if (segs.at(-1)?.type === 'text') segs.at(-1).text += t;
    else segs.push({ type: 'text', text: t });
  };
  for (const m of text.matchAll(SEQUENCE)) {
    pushText(text.slice(last, m.index));
    const raw = m[0];
    if (m[1]) {
      segs.push({ type: 'path', raw, squares: raw.replace(/^[KDTLS]/, '').split('-') });
    } else {
      const tokens = parseTokens(raw);
      if (tokens.length === 1 && !tokens[0].explicit && SQUARE_ONLY.test(tokens[0].san)) {
        segs.push({ type: 'square', raw, square: tokens[0].san });
      } else {
        segs.push({ type: 'moves', raw, tokens });
      }
    }
    last = m.index + raw.length;
  }
  pushText(text.slice(last));
  return segs;
}

/** Plays German SAN tokens from a FEN; returns the moves or null if any is illegal. */
function playLine(fen, tokens) {
  let chess;
  try {
    chess = new Chess(fen);
  } catch {
    return null;
  }
  const moves = [];
  for (const t of tokens) {
    let move;
    try {
      move = chess.move(germanToSan(t.san.replace(/[+#]$/, '')));
    } catch {
      return null;
    }
    moves.push({ san: move.san, from: move.from, to: move.to, fen: chess.fen() });
  }
  return moves;
}

const plyOf = (t) => (t.number - 1) * 2 + (t.black ? 1 : 0);

/** FEN with the other side to move (a "null move"), used to show plans of the side not to move. */
function flipTurn(fen) {
  const f = fen.split(' ');
  f[1] = f[1] === 'w' ? 'b' : 'w';
  f[3] = '-';
  return f.join(' ');
}

const LOOKAHEAD = 4;

/**
 * Candidate start positions for a token sequence in the text of node `id`, as
 * { fen, idea } objects in order of preference. `idea` marks a null-move position:
 * the sequence is a plan of the side that is not to move.
 */
function candidates(index, id, first) {
  if (first.number) {
    const p = plyOf(first);
    if (p <= index.ply(id)) return [{ fen: index.fen(p === 0 ? ROOT_ID : index.lineTo(id)[p - 1]) }];
    const out = [];
    const walk = (cur) => {
      if (index.ply(cur) === p) { out.push({ fen: index.fen(cur) }); return; }
      index.children(cur).forEach(walk);
    };
    walk(id);
    return out;
  }
  const ids = [id];
  const parent = index.parent(id);
  if (parent !== null) ids.push(parent);
  ids.push(...index.mainLine(id).slice(0, LOOKAHEAD));
  const real = ids.map((c) => ({ fen: index.fen(c) }));
  const ideas = [id, parent].filter((c) => c !== null).map((c) => ({ fen: flipTurn(index.fen(c)), idea: true }));
  const all = [...real, ...ideas];
  return first.black ? all.filter((c) => c.fen.split(' ')[1] === 'b') : all;
}

function resolveSegments(text, candidatesFor) {
  const out = [];
  const pushText = (t) => {
    if (out.at(-1)?.type === 'text') out.at(-1).text += t;
    else out.push({ type: 'text', text: t });
  };
  for (const seg of tokenize(text)) {
    if (seg.type === 'text') { pushText(seg.text); continue; }
    if (seg.type !== 'moves') { out.push(seg); continue; }
    let line = null;
    for (const start of candidatesFor(seg.tokens[0])) {
      const moves = playLine(start.fen, seg.tokens);
      if (moves) {
        line = { type: 'line', raw: seg.raw, startFen: start.fen, moves, ...(start.idea ? { idea: true } : {}) };
        break;
      }
    }
    if (line) out.push(line);
    else pushText(seg.raw);
  }
  return out;
}

/** Interactive segments for a text attached to node `id`; unresolvable moves become plain text. */
export function segmentsFor(index, id, text) {
  return resolveSegments(text, (first) => candidates(index, id, first));
}

const START_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

/** Like segmentsFor, but for a text about a single position (e.g. the "Grundlagen" chapters). */
export function segmentsForPosition(fen, text) {
  return resolveSegments(text, (first) => {
    if (first.number === 1 && !first.black) return [{ fen: START_FEN }];
    if (first.number) {
      const [, turn, , , , full] = fen.split(' ');
      const ply = (Number(full) - 1) * 2 + (turn === 'b' ? 1 : 0);
      return plyOf(first) === ply ? [{ fen }] : [];
    }
    const all = [{ fen }, { fen: flipTurn(fen), idea: true }];
    return first.black ? all.filter((c) => c.fen.split(' ')[1] === 'b') : all;
  });
}

const SQUARE = '[a-h][1-8]';
const DRAW_RE = new RegExp(`^(?:([grby]):)?(${SQUARE})(?:-(${SQUARE}))?$`);

/** "r:g5-f7" → arrow, "y:d5" → circle. Colours: g plan/idea, r threat, y focus, b info. */
export function parseDraw(spec) {
  const m = spec.match(DRAW_RE);
  if (!m) throw new Error(`Ungültige Markierung: ${spec}`);
  const [, color, a, b] = m;
  return b
    ? { type: 'arrow', from: a, to: b, color: color ?? 'g' }
    : { type: 'square', square: a, color: color ?? 'y' };
}

const MAX_AUTO_SHAPES = 4;

/**
 * Shapes shown together with the explanation of node `id`: the hand-made `draw` list if
 * present, otherwise derived from squares named in the text (arrow if the piece that just
 * moved attacks the square, circle otherwise).
 */
export function shapesFor(index, id) {
  const node = index.node(id);
  if (node.draw) return node.draw.map(parseDraw);
  if (id === ROOT_ID) return [];
  const squares = [...new Set(tokenize(node.text).filter((s) => s.type === 'square').map((s) => s.square))];
  if (squares.length === 0) return [];
  const chess = new Chess(index.fen(id));
  const { to } = index.moveOf(id);
  const mover = chess.get(to)?.color;
  return squares.slice(0, MAX_AUTO_SHAPES).map((sq) =>
    (sq !== to && chess.attackers(sq, mover).includes(to)
      ? { type: 'arrow', from: to, to: sq, color: 'g' }
      : { type: 'square', square: sq, color: 'y' }));
}
