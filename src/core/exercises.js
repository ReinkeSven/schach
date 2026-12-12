// Exercise generators. Each exercise is a plain object with a `type`, a `key` (used as
// spaced-repetition card id) and everything the UI needs to pose and check it.
// Types:
//   idea    the explanation of a book move is shown (move redacted), the user plays the move
//   why     the user plays a book move, then picks the right reason out of three
//   threat  the user shows what the opponent threatens (from-square → to-square)
//   trap    the opponent has just erred; the user finds the punishment (one or more moves)
//   quiz    multiple-choice question about plans and ideas for a position
import { Chess } from '../../vendor/chess.js';
import { toGermanSan, formatLine } from './notation.js';
import { firstSentences } from './text.js';
import { ROOT_ID } from './tree.js';

export const REDACTED = '___';

const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Replaces a move (English SAN, shown in German) and its optional move number by "___". */
export function redactMove(text, san) {
  const de = escapeRe(toGermanSan(san).replace(/[+#]$/, ''));
  const re = new RegExp(String.raw`(?<![\wäöüÄÖÜß…\-])(?:\d+(?:\.|…)\s?|…)?${de}[+#]?(?![\wäöüÄÖÜß\-])`, 'g');
  return text.replace(re, REDACTED);
}

export function shuffle(items, rng = Math.random) {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const sanOf = (id) => id.split(' ').at(-1);

export function ideaExercise(index, childId) {
  const positionId = index.parent(childId);
  return {
    type: 'idea',
    key: `idea:${childId}`,
    positionId,
    fen: index.fen(positionId),
    color: index.turn(positionId),
    prompt: redactMove(firstSentences(index.node(childId).text, 2), sanOf(childId)),
    answers: [childId],
  };
}

/** The user's moves along the path to the opening and its main line: [{ positionId, childId }]. */
export function mainLineDecisions(index, openingId, color) {
  const line = [...index.lineTo(openingId), ...index.mainLine(openingId)];
  return line
    .filter((id) => index.turn(index.parent(id)) === color)
    .map((childId) => ({ positionId: index.parent(childId), childId }));
}

export function whyExercise(index, positionId, answers) {
  return {
    type: 'why',
    key: `why:${positionId}`,
    positionId,
    fen: index.fen(positionId),
    color: index.turn(positionId),
    answers,
  };
}

const pieceOf = (san) => (/^[NBRQK]/.test(san) ? san[0] : san.startsWith('O-O') ? 'K' : 'P');
const reasonFor = (index, id) => redactMove(firstSentences(index.node(id).text, 1), sanOf(id))
  .replace(new RegExp(`^${REDACTED}\\s*:?\\s*`), '');

/**
 * Three reasons for the move `childId`: its own (correct) and two from other moves in `pool`,
 * preferring moves of the same piece type (harder to tell apart). Moves are redacted.
 */
export function whyChoices(index, childId, pool, rng = Math.random) {
  const correct = reasonFor(index, childId);
  const piece = pieceOf(sanOf(childId));
  const seen = new Set([correct]);
  const candidates = shuffle(pool.filter((id) => id !== childId), rng)
    .sort((a, b) => Number(pieceOf(sanOf(b)) === piece) - Number(pieceOf(sanOf(a)) === piece));
  const wrong = [];
  for (const id of candidates) {
    const text = reasonFor(index, id);
    if (seen.has(text) || text.length < 5) continue;
    seen.add(text);
    wrong.push({ text, correct: false, from: id });
    if (wrong.length === 2) break;
  }
  return shuffle([{ text: correct, correct: true, from: childId }, ...wrong], rng);
}

/**
 * Only concrete threats are asked: a capture or check that would win at least 1.5 pawns.
 * Quiet "threats" found by the null-move search are often just consolidation and confuse.
 */
export const isClearThreat = (t) => Boolean(t.capture || t.check) && t.gain >= 150;

export function threatExercise(index, id, threat) {
  const color = index.turn(id);
  return {
    type: 'threat',
    key: `threat:${id}`,
    positionId: id,
    fen: index.fen(id),
    color,
    opponent: color === 'w' ? 'b' : 'w',
    lastMove: index.moveOf(id),
    accept: threat.accept,
    line: threat.line,
    gain: threat.gain,
  };
}

/** Replays a SAN string; throws on illegal moves. Returns { chess, last }. */
function replay(moves) {
  const chess = new Chess();
  let last = null;
  for (const san of moves.split(' ').filter(Boolean)) last = chess.move(san);
  return { chess, last };
}

export function trapExercise(trap) {
  const { chess, last } = replay(trap.moves);
  return {
    type: 'trap',
    key: `trap:${trap.id}`,
    trap,
    fen: chess.fen(),
    color: chess.turn(),
    lastMove: last ? { from: last.from, to: last.to } : null,
    lastSan: last?.san ?? null,
    userSteps: Math.ceil(trap.line.length / 2),
  };
}

/**
 * Checks the user's move in step `step` (0-based) of a trap exercise.
 * Returns null for illegal moves, { ok:false, san, fen } for wrong ones and
 * { ok:true, san, fen, reply:{ san, from, to, fen }|null, done } for the right one.
 */
export function trapStep(ex, step, move) {
  const { line, moves } = ex.trap;
  const { chess } = replay([moves, ...line.slice(0, step * 2)].join(' '));
  let played;
  try {
    played = chess.move({ from: move.from, to: move.to, promotion: move.promotion ?? 'q' });
  } catch {
    return null;
  }
  const expected = line[step * 2];
  if (played.san !== expected) return { ok: false, san: played.san, fen: chess.fen() };
  const fen = chess.fen();
  const replySan = line[step * 2 + 1];
  let reply = null;
  if (replySan) {
    const r = chess.move(replySan);
    reply = { san: r.san, from: r.from, to: r.to, fen: chess.fen() };
  }
  return { ok: true, san: played.san, fen, reply, done: step + 1 >= ex.userSteps };
}

export function quizExercise(index, q, rng = Math.random) {
  const positionId = q.position ?? ROOT_ID;
  return {
    type: 'quiz',
    key: `quiz:${q.id}`,
    quiz: q,
    positionId,
    fen: index.fen(positionId),
    color: q.side ?? index.node(q.opening)?.side ?? 'w',
    lastMove: index.moveOf(positionId),
    options: shuffle(q.options.map((o) => ({ text: o.text, correct: Boolean(o.correct) })), rng),
  };
}

/** Ply of the next move in a FEN (0 = White's first move). */
export function plyOfFen(fen) {
  const [, turn, , , , full] = fen.split(' ');
  return (Number(full) - 1) * 2 + (turn === 'b' ? 1 : 0);
}

/** Playable line for the preview bar from SAN moves; stops at the first illegal move. */
export function lineFrom(startFen, sans, { idea = false } = {}) {
  const c = new Chess(startFen);
  const moves = [];
  for (const san of sans) {
    let m;
    try { m = c.move(san); } catch { break; }
    moves.push({ san: m.san, from: m.from, to: m.to, fen: c.fen() });
  }
  return { type: 'line', raw: formatLine(moves.map((m) => m.san), plyOfFen(startFen)), startFen, moves, ...(idea ? { idea: true } : {}) };
}
