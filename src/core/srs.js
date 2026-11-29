// Simplified SM-2 spaced repetition for single positions ("cards").
// Pure functions; `now` is passed in so behaviour is deterministic and testable.

export const DAY = 24 * 60 * 60 * 1000;
const RELEARN_DELAY = 10 * 60 * 1000;
const MIN_EASE = 1.3;
const MAX_EASE = 3.0;

export function newCard() {
  return { reps: 0, interval: 0, ease: 2.5, due: 0, lapses: 0, seen: 0, correct: 0 };
}

/** Returns a new card after answering it correctly or incorrectly at time `now`. */
export function review(card, correct, now) {
  const c = { ...card, seen: card.seen + 1 };
  if (correct) {
    c.reps = card.reps + 1;
    c.correct = card.correct + 1;
    if (c.reps === 1) c.interval = 1;
    else if (c.reps === 2) c.interval = 3;
    else c.interval = Math.round(card.interval * card.ease);
    c.ease = Math.min(MAX_EASE, card.ease + 0.1);
    c.due = now + c.interval * DAY;
  } else {
    c.reps = 0;
    c.interval = 0;
    c.lapses = card.lapses + 1;
    c.ease = Math.max(MIN_EASE, card.ease - 0.2);
    c.due = now + RELEARN_DELAY;
  }
  return c;
}

export function isDue(card, now) {
  return !card || card.due <= now;
}

/**
 * How urgently a card should be practised. New cards = 1, overdue cards > 1
 * (growing with the overdue ratio), cards not yet due get a small positive value.
 */
export function priority(card, now) {
  if (!card || card.seen === 0) return 1;
  if (card.due <= now) {
    const overdue = (now - card.due) / (Math.max(card.interval, 1) * DAY);
    return 1 + Math.min(overdue, 3) + (card.reps === 0 ? 0.5 : 0);
  }
  return 0.1;
}
