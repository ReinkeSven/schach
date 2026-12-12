// Prints the solution of every possible exercise as JSON (key → actions); used by the e2e test.
import { Chess } from '../vendor/chess.js';
import { buildIndex } from '../src/core/tree.js';
import tree from '../data/openings.js';
import traps from '../data/traps.js';
import quiz from '../data/quiz.js';
import threats from '../data/generated/threats.js';

const index = buildIndex(tree);
const out = {};
for (const id of index.ids()) {
  const kids = index.children(id);
  if (kids.length) out[`why:${id}`] = { moves: [index.moveOf(kids[0])] };
  if (id) out[`idea:${id}`] = { moves: [index.moveOf(id)] };
}
for (const [id, t] of Object.entries(threats)) out[`threat:${id}`] = { squares: [t.accept[0].slice(0, 2), t.accept[0].slice(2, 4)] };
for (const t of traps) {
  const c = new Chess();
  t.moves.split(' ').forEach((m) => c.move(m));
  const moves = [];
  t.line.forEach((san, i) => { const m = c.move(san); if (i % 2 === 0) moves.push({ from: m.from, to: m.to, ...(m.promotion ? { promotion: m.color + m.promotion } : {}) }); });
  out[`trap:${t.id}`] = { moves };
}
for (const q of quiz) out[`quiz:${q.id}`] = { choice: q.options.find((o) => o.correct).text };
console.log(JSON.stringify(out));
