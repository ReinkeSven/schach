// "Was droht?": the threat in a position is what the opponent would play if the side to
// move passed (null move). Used for precomputing and checking threat exercises.
import { Chess } from '../../vendor/chess.js';

/** FEN with the other side to move (no en passant), or null if the side to move is in check. */
export function nullMoveFen(fen) {
  if (new Chess(fen).inCheck()) return null;
  const [board, turn, castling, , half, full] = fen.split(' ');
  const next = turn === 'w' ? 'b' : 'w';
  const fullmove = turn === 'b' ? Number(full) + 1 : Number(full);
  const out = `${board} ${next} ${castling} - ${half} ${fullmove}`;
  try {
    new Chess(out);
  } catch {
    return null;
  }
  return out;
}

/** True if the user's arrow (from → to) is one of the accepted threat moves (UCI). */
export function matchesThreat(accept, { from, to }) {
  return accept.some((uci) => uci.slice(0, 2) === from && uci.slice(2, 4) === to);
}
