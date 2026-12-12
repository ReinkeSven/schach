// Turns explanation texts into interactive pieces and board drawings:
//  - squares ("f7")                    → highlight on the board
//  - move sequences ("3.Lc4 Sf6 4.Sg5") → resolved to concrete positions for a preview
//  - manoeuvres ("Sb1-d2-f1-g3")       → chain of arrows
// and computes the shapes (arrows/circles) shown with an explanation.
import { Chess } from '../../vendor/chess.js';
import { ROOT_ID } from './tree.js';

const SAN_DE = String.raw`(?:O-O-O|O-O|[KDTLS][a-h]?[1-8]?x?[a-h][1-8]|[a-h]x[a-h][1-8](?:=[DTLS])?|[a-h][1-8](?:=[DTLS])?)[+#]?`;
const TOKEN = String.raw`(?:(\d+)(\.|…)\s?|(…))?(${SAN_DE})([!?]{1,2})?`;
const PATH = String.raw`…?[KDTLS]?[a-h][1-8](?:-[a-h][1-8])+`;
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

const PIECE_WORD = { Springer: 'N', Läufer: 'B', Turm: 'R', Dame: 'Q', König: 'K' };
// "Springer über d2 und f1 nach g3", "Läufer von c8 über d7 nach e6"
const WORD_PATH = /(Springer|Läufer|Turm|Dame|König)\s+(?:(?:geht|zieht|wandert|läuft|kommt|springt)\s+)?(?:von\s+([a-h][1-8])\s+)?über\s+([a-h][1-8](?:(?:,\s*|\s+und\s+)[a-h][1-8])*)\s+nach\s+([a-h][1-8])(?![\wäöüß])/g;

/**
 * Splits text into { type: 'text' | 'square' | 'moves' | 'path' | 'wpath' } segments
 * (no position logic). 'wpath' is a manoeuvre written in words; its start square may be unknown.
 */
export function tokenize(text) {
  const out = [];
  let last = 0;
  for (const m of text.matchAll(WORD_PATH)) {
    out.push(...tokenizeNotation(text.slice(last, m.index)));
    const [raw, word, origin, via, end] = m;
    const squares = [...(origin ? [origin] : []), ...via.split(/,\s*|\s+und\s+/), end];
    out.push({ type: 'wpath', raw, piece: PIECE_WORD[word], squares, hasOrigin: Boolean(origin) });
    last = m.index + raw.length;
  }
  out.push(...tokenizeNotation(text.slice(last)));
  // merge adjacent text segments
  return out.reduce((acc, s) => {
    if (s.type === 'text' && acc.at(-1)?.type === 'text') acc.at(-1).text += s.text;
    else acc.push(s);
    return acc;
  }, []);
}

function tokenizeNotation(text) {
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
      segs.push({ type: 'path', raw, squares: raw.replace(/^…?[KDTLS]?/, '').split('-') });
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
function candidates(index, id, first, { deep = false } = {}) {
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
  const parent = index.parent(id);
  const ahead = index.mainLine(id);
  let all;
  if (deep) {
    // Texts about a whole opening (summary, plans): search from the end of the main line
    // backwards, so a move is shown just before it is played there ("c3" in Spanish = 8.c3).
    all = [...ahead.reverse(), id, parent].filter((c) => c !== null)
      .flatMap((c) => [{ fen: index.fen(c) }, { fen: flipTurn(index.fen(c)), idea: true }]);
  } else {
    const ids = [id, ...(parent !== null ? [parent] : []), ...ahead.slice(0, LOOKAHEAD)];
    const real = ids.map((c) => ({ fen: index.fen(c) }));
    const ideas = [id, parent].filter((c) => c !== null).map((c) => ({ fen: flipTurn(index.fen(c)), idea: true }));
    all = [...real, ...ideas];
  }
  return first.black ? all.filter((c) => c.fen.split(' ')[1] === 'b') : all;
}

// A bare square right after these words is a pawn move ("spielt h3", "mit c3", "Vorstoß d4").
const MOVE_BEFORE = /(?:^|[\s(])(?:(?:spielt|spielen|spiele|spielte|zieht|schiebt|folgt|kommt)(?:\s+(?:Weiß|Schwarz|er))?(?:\s+(?:oft|meist|gern|zuerst|später|dann|sofort|jetzt|noch|bald))?|mit|Zug|Zügen|Vorstoß|Bauernzug|Bauernvorstoß|droht|plant|Hebel|Befreiungszug|Durchbruch|dann|erst|sofort)\s*$/i;
// … and so is the next square in an enumeration of such moves ("mit c3 und d4").
const CONTINUE = /^\s*(?:und|oder|,|sowie|bzw\.)\s*$/;

const STEPS = {
  n: [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]],
  k: [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]],
};
const RAYS = { b: [[1, 1], [1, -1], [-1, 1], [-1, -1]], r: [[1, 0], [-1, 0], [0, 1], [0, -1]] };
RAYS.q = [...RAYS.b, ...RAYS.r];
const sqName = (f, r) => (f >= 0 && f < 8 && r >= 0 && r < 8 ? `${'abcdefgh'[f]}${r + 1}` : null);

/**
 * Where does the piece of a manoeuvre start? The first piece of that type (chess.js letter)
 * that could reach `square` on an empty board, searched in the given positions. Manoeuvres
 * describe plans, so pieces in the way (a pawn still on d2) do not matter.
 * If several pieces qualify, one on its back rank is preferred.
 */
function findOrigin(fens, piece, square) {
  const t = piece.toLowerCase();
  const f0 = square.charCodeAt(0) - 97;
  const r0 = Number(square[1]) - 1;
  const sources = STEPS[t]
    ? STEPS[t].map(([df, dr]) => sqName(f0 + df, r0 + dr))
    : RAYS[t].flatMap(([df, dr]) => Array.from({ length: 7 }, (_, i) => sqName(f0 + df * (i + 1), r0 + dr * (i + 1))));
  for (const fen of fens) {
    let chess;
    try { chess = new Chess(fen); } catch { continue; }
    const found = sources.filter((sq) => sq && chess.get(sq)?.type === t);
    // Plans usually bring an undeveloped piece into play: prefer one on the back rank.
    const from = found.find((sq) => sq[1] === '1' || sq[1] === '8') ?? found[0];
    if (from) return { fen, from };
  }
  return null;
}

function resolveSegments(text, candidatesFor, baseFen) {
  const out = [];
  const pushText = (t) => {
    if (out.at(-1)?.type === 'text') out.at(-1).text += t;
    else out.push({ type: 'text', text: t });
  };
  const tryLine = (seg, tokens) => {
    for (const start of candidatesFor(tokens[0])) {
      const moves = playLine(start.fen, tokens);
      if (moves) return { type: 'line', raw: seg.raw, startFen: start.fen, moves, ...(start.idea ? { idea: true } : {}) };
    }
    return null;
  };
  for (const seg of tokenize(text)) {
    if (seg.type === 'text') { pushText(seg.text); continue; }
    if (seg.type === 'square') {
      const before = out.at(-1)?.type === 'text' ? out.at(-1).text : '';
      const prev = out.at(-1)?.type === 'text' ? out.at(-2) : out.at(-1);
      const token = { san: seg.square, number: null, black: false, explicit: false };
      let line = null;
      if (prev?.pawnMove && CONTINUE.test(before)) {
        // Enumeration ("c3 und d4", "g4 und g5"): a move of the same side. Its own place is
        // preferred; if that would be the other side's move, continue after the previous one.
        const sameSide = (l) => l.moves[0].fen.split(' ')[1] === prev.moves.at(-1).fen.split(' ')[1];
        const own = tryLine(seg, [token]);
        if (own && sameSide(own)) line = own;
        else {
          const start = flipTurn(prev.moves.at(-1).fen);
          const moves = playLine(start, [token]);
          if (moves) line = { type: 'line', raw: seg.raw, startFen: start, moves, idea: true };
        }
      } else if (MOVE_BEFORE.test(before)) {
        line = tryLine(seg, [token]);
      }
      if (line) out.push({ ...line, pawnMove: true });
      else out.push({ ...seg, fen: baseFen });
      continue;
    }
    if (seg.type === 'path') { out.push({ ...seg, fen: baseFen }); continue; }
    if (seg.type === 'wpath') {
      if (seg.hasOrigin) { out.push({ type: 'path', raw: seg.raw, squares: seg.squares, fen: baseFen }); continue; }
      const fens = [baseFen, ...candidatesFor({ number: null, black: false, explicit: false }).map((c) => c.fen)];
      const origin = findOrigin(fens, seg.piece, seg.squares[0]);
      out.push(origin
        ? { type: 'path', raw: seg.raw, squares: [origin.from, ...seg.squares], fen: origin.fen }
        : { type: 'path', raw: seg.raw, squares: seg.squares, fen: baseFen });
      continue;
    }
    const line = tryLine(seg, seg.tokens);
    if (line) out.push(line);
    else pushText(seg.raw);
  }
  return out;
}

/** Interactive segments for a text attached to node `id`; unresolvable moves become plain text. */
export function segmentsFor(index, id, text, { deep = false } = {}) {
  return resolveSegments(text, (first) => candidates(index, id, first, { deep }), index.fen(id));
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
  }, fen);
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
