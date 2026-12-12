// Daily streak bookkeeping. Days are local calendar days as 'YYYY-MM-DD'.
const pad = (n) => String(n).padStart(2, '0');

export const dayKey = (date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

export function previousDay(key) {
  const [y, m, d] = key.split('-').map(Number);
  const t = new Date(Date.UTC(y, m - 1, d) - 24 * 60 * 60 * 1000);
  return `${t.getUTCFullYear()}-${pad(t.getUTCMonth() + 1)}-${pad(t.getUTCDate())}`;
}

/** Returns new meta { lastDay, streak, best } after practising on `day`. */
export function updateStreak(meta, day) {
  if (meta.lastDay === day) return meta;
  const streak = meta.lastDay === previousDay(day) ? (meta.streak ?? 0) + 1 : 1;
  return { ...meta, lastDay: day, streak, best: Math.max(meta.best ?? 0, streak) };
}
