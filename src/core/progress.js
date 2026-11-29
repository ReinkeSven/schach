// Persistent learning progress (spaced-repetition cards per position) and settings.
// Storage is injected (localStorage in the browser, memoryStorage in tests) and every
// access is guarded: browser storage can be unavailable or throw.
import { newCard, review, priority, isDue } from './srs.js';

const KEY = 'schach.v1';
const MASTERED_DAYS = 7;

export function memoryStorage() {
  const data = new Map();
  return {
    getItem: (k) => (data.has(k) ? data.get(k) : null),
    setItem: (k, v) => data.set(k, String(v)),
    removeItem: (k) => data.delete(k),
  };
}

function load(storage) {
  try {
    const raw = storage.getItem(KEY);
    const parsed = raw ? JSON.parse(raw) : null;
    if (parsed && typeof parsed === 'object') {
      return { cards: parsed.cards ?? {}, settings: parsed.settings ?? {} };
    }
  } catch {
    /* corrupt or unavailable storage: start fresh */
  }
  return { cards: {}, settings: {} };
}

export function createProgressStore(storage) {
  const state = load(storage);
  const save = () => {
    try {
      storage.setItem(KEY, JSON.stringify(state));
    } catch {
      /* keep working in memory */
    }
  };

  return {
    card: (id) => state.cards[id],

    record(id, correct, now) {
      state.cards[id] = review(state.cards[id] ?? newCard(), correct, now);
      save();
      return state.cards[id];
    },

    priorityOf: (now) => (id) => priority(state.cards[id], now),

    stats(ids, now) {
      let seen = 0, due = 0, mastered = 0, answers = 0, correct = 0;
      for (const id of ids) {
        const c = state.cards[id];
        if (isDue(c, now)) due++;
        if (!c) continue;
        if (c.seen > 0) seen++;
        if (c.interval >= MASTERED_DAYS) mastered++;
        answers += c.seen;
        correct += c.correct;
      }
      return { total: ids.length, seen, due, mastered, accuracy: answers ? correct / answers : null };
    },

    setting: (name, fallback) => (name in state.settings ? state.settings[name] : fallback),
    setSetting(name, value) {
      state.settings[name] = value;
      save();
    },

    reset() {
      state.cards = {};
      save();
    },
  };
}
