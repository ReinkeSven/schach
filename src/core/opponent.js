// Opponent for the commented game: book moves while possible (towards the chosen opening),
// sometimes a typical club mistake (traps from data/traps.js, or a weaker engine move).
import { ROOT_ID } from './tree.js';

/** Tree position reached by the SAN moves from the start, or null once they leave the book. */
export function followBook(index, sans) {
  let id = ROOT_ID;
  for (const san of sans) {
    const next = id === ROOT_ID ? san : `${id} ${san}`;
    if (!index.has(next)) return null;
    id = next;
  }
  return id;
}

/** Book replies in `id`: on the way to `openingId` only the path move, inside it all moves. */
export function bookCandidates(index, id, openingId) {
  if (!openingId || index.isWithin(id, openingId)) return index.children(id);
  if (index.isWithin(openingId, id)) return [index.lineTo(openingId)[index.ply(id)]];
  return [];
}

/**
 * A trap mistake the opponent can play now: a trap for `userColor` whose moves (minus the
 * last, which is the mistake) equal the game so far. Returns { san, trapId } or null.
 */
export function trapMistake(traps, sans, userColor) {
  for (const t of traps) {
    if (t.color !== userColor) continue;
    const moves = t.moves.split(' ');
    if (moves.length === sans.length + 1 && sans.every((s, i) => s === moves[i])) return { san: moves.at(-1), trapId: t.id };
  }
  return null;
}

/**
 * A "human" mistake among engine lines (scores from the side to move): a move that loses
 * between `min` and `max` centipawns against the best line. Returns UCI or null.
 */
export function pickMistake(lines, rng = Math.random, { min = 70, max = 250 } = {}) {
  const cp = (s) => ('mate' in s ? Math.sign(s.mate) * 10000 : s.cp);
  if (!lines.length) return null;
  const best = cp(lines[0].score);
  const cands = lines.filter((l) => l.pv[0] && best - cp(l.score) >= min && best - cp(l.score) <= max);
  if (!cands.length) return null;
  return cands[Math.floor(rng() * cands.length)].pv[0];
}
