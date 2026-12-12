// Training session logic: the user plays one colour through a chosen opening,
// the opponent answers with book moves (weighted by popularity and by what is due).
// All functions are pure; state objects are never mutated.
import { ROOT_ID } from './tree.js';

export function createSession(index, { openingId, userColor }) {
  if (!index.has(openingId)) throw new Error(`Unbekannte Eröffnung: ${openingId}`);
  return { openingId, userColor, nodeId: ROOT_ID, mistakes: 0, history: [] };
}

/** 'user' | 'opponent' | 'end' */
export function phase(index, state) {
  if (index.children(state.nodeId).length === 0) return 'end';
  return index.turn(state.nodeId) === state.userColor ? 'user' : 'opponent';
}

const onApproach = (index, state) =>
  state.nodeId !== state.openingId && !index.isWithin(state.nodeId, state.openingId);

/** Child ids the trainer accepts in the current position. */
export function acceptedMoves(index, state) {
  if (onApproach(index, state)) {
    const next = index.lineTo(state.openingId)[index.ply(state.nodeId)];
    return [next];
  }
  return index.children(state.nodeId);
}

export function applyMove(state, childId) {
  const san = childId.split(' ').at(-1);
  return { ...state, nodeId: childId, history: [...state.history, san] };
}

/**
 * Evaluates a board move by the user.
 * kind: 'illegal' | 'book' | 'other-opening' (book, but leaves the chosen opening) | 'not-book'
 */
export function submitUserMove(index, state, move) {
  const resolved = index.resolveMove(state.nodeId, move);
  if (!resolved) return { kind: 'illegal', state };
  const accepted = acceptedMoves(index, state);
  if (resolved.childId && accepted.includes(resolved.childId)) {
    return { kind: 'book', san: resolved.san, nodeId: resolved.childId, state: applyMove(state, resolved.childId) };
  }
  if (resolved.childId) {
    return { kind: 'other-opening', san: resolved.san, childId: resolved.childId, name: index.nameAt(resolved.childId), state };
  }
  return { kind: 'not-book', san: resolved.san, expected: accepted, state: { ...state, mistakes: state.mistakes + 1 } };
}

export function weightedPick(items, weights, rng) {
  const total = weights.reduce((a, b) => a + b, 0);
  if (total <= 0) return items[Math.min(items.length - 1, Math.floor(rng() * items.length))];
  let r = rng() * total;
  for (let i = 0; i < items.length; i++) {
    r -= weights[i];
    if (r < 0) return items[i];
  }
  return items.at(-1);
}

const isDecision = (index, id, color) => index.turn(id) === color && index.children(id).length > 0;

function subtreeDecisions(index, id, color) {
  const out = [];
  const walk = (cur) => {
    if (isDecision(index, cur, color)) out.push(cur);
    index.children(cur).forEach(walk);
  };
  walk(id);
  return out;
}

/**
 * Chooses the opponent's reply. On the approach to the opening the path move is forced;
 * inside the opening the choice is weighted by popularity (w) times urgency of the
 * user's positions in each subtree (priorityOf: id → number, default 1).
 */
export function chooseOpponentMove(index, state, { rng = Math.random, priorityOf = () => 1 } = {}) {
  const candidates = acceptedMoves(index, state);
  if (candidates.length === 1) return candidates[0];
  const weights = candidates.map((id) => {
    const decisions = subtreeDecisions(index, id, state.userColor);
    const urgency = decisions.length === 0
      ? 1
      : decisions.reduce((sum, d) => sum + priorityOf(d), 0) / decisions.length;
    return (index.node(id).w ?? 1) * (0.2 + urgency);
  });
  return weightedPick(candidates, weights, rng);
}

/** All positions in which the user has to find a move (approach path plus the opening subtree). */
export function userPositions(index, openingId, color) {
  const approach = [ROOT_ID, ...index.lineTo(openingId).slice(0, -1)].filter(
    (id) => index.turn(id) === color,
  );
  return [...approach, ...subtreeDecisions(index, openingId, color)];
}

/** The last position before `nodeId` in which the user was to move, or null. */
function previousUserPosition(index, state) {
  if (state.nodeId === ROOT_ID) return null;
  let cur = index.parent(state.nodeId);
  while (cur !== null && index.turn(cur) !== state.userColor) cur = index.parent(cur);
  return cur;
}

export const canUndo = (index, state) => previousUserPosition(index, state) !== null;

/**
 * Takes back the user's last move (and the opponent's reply, if any). Mistakes stay
 * counted: taking back is for learning, it does not undo the record of the first attempt.
 */
export function undoUserMove(index, state) {
  const target = previousUserPosition(index, state);
  if (target === null) return state;
  return { ...state, nodeId: target, history: index.path(target) };
}
