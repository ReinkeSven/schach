// Sandbox move history with a cursor (like the arrows in an analysis board).
// Immutable: every function returns a new history object.
import { Chess } from '../../vendor/chess.js';

/** startId: tree position the sandbox starts from (enables book status), or null. */
export function createHistory(startFen, startId = null) {
  return { startFen, startId, moves: [], cursor: 0 };
}

export const currentFen = (h) => (h.cursor === 0 ? h.startFen : h.moves[h.cursor - 1].fen);

export const lastMove = (h) => (h.cursor === 0 ? null : { from: h.moves[h.cursor - 1].from, to: h.moves[h.cursor - 1].to });

export const goTo = (h, n) => ({ ...h, cursor: Math.max(0, Math.min(h.moves.length, n)) });

/** Plays a move at the cursor, dropping later moves. Returns null if the move is illegal. */
export function pushMove(h, move) {
  const c = new Chess(currentFen(h));
  let m;
  try {
    m = c.move({ from: move.from, to: move.to, promotion: move.promotion ?? 'q' });
  } catch {
    return null;
  }
  const entry = { san: m.san, from: m.from, to: m.to, fen: c.fen(), uci: `${m.from}${m.to}${m.promotion ?? ''}` };
  return { ...h, moves: [...h.moves.slice(0, h.cursor), entry], cursor: h.cursor + 1 };
}

/**
 * Follows the played moves (up to the cursor) through the opening tree.
 * Returns { id: last book position, leftAt: index of the first non-book move or null }, or
 * null if the sandbox did not start from a tree position.
 */
export function bookStatus(index, h) {
  if (h.startId === null || h.startId === undefined) return null;
  let id = h.startId;
  for (let i = 0; i < h.cursor; i++) {
    const r = index.resolveMove(id, h.moves[i]);
    if (!r?.childId) return { id, leftAt: i };
    id = r.childId;
  }
  return { id, leftAt: null };
}
