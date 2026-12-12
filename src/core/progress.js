// Persistent learning progress (spaced-repetition cards per position) and settings.
// Storage is injected (localStorage in the browser, memoryStorage in tests) and every
// access is guarded: browser storage can be unavailable or throw.
import { newCard, review, priority, isDue } from './srs.js';
import { updateStreak } from './gamify.js';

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
      return { cards: parsed.cards ?? {}, settings: parsed.settings ?? {}, path: parsed.path ?? {}, meta: parsed.meta ?? {} };
    }
  } catch {
    /* corrupt or unavailable storage: start fresh */
  }
  return { cards: {}, settings: {}, path: {}, meta: {} };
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

    /** Learning path results per unit ('openingId|color'): { [stage]: { best, done, runs } } */
    pathResults: (unit) => ({ ...(state.path[unit] ?? {}) }),

    recordLesson(unit, stage, { score, passed, xp }, day) {
      const units = (state.path[unit] ??= {});
      const prev = units[stage] ?? { best: 0, done: false, runs: 0 };
      units[stage] = { best: Math.max(prev.best, score), done: prev.done || passed, runs: prev.runs + 1 };
      state.meta = { ...updateStreak(state.meta, day), xp: (state.meta.xp ?? 0) + xp };
      save();
    },

    meta: () => ({ xp: 0, ...state.meta }),

    reset() {
      state.cards = {};
      state.path = {};
      state.meta = {};
      save();
    },
  };
}
