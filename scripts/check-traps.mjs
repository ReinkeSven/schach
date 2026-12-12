// QA for data/traps.js: at every user step of a trap line, compares the solution move with
// Stockfish's best moves. Also shows how much the opponent's mistake cost.
// Usage: npm run check:traps [-- depth]
import { Chess } from '../vendor/chess.js';
import { scoreToCp } from '../src/core/evaluation.js';
import { startEngine } from './lib/engine-node.mjs';
import traps from '../data/traps.js';

const DEPTH = Number(process.argv[2] ?? 16);
const engine = startEngine();
const sanOf = (fen, uci) => { try { return new Chess(fen).move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] }).san; } catch { return uci; } };

for (const t of traps) {
  const c = new Chess();
  const moves = t.moves.split(' ');
  moves.slice(0, -1).forEach((m) => c.move(m));
  const before = await engine.analyse(c.fen(), { depth: DEPTH });
  c.move(moves.at(-1));
  const rows = [];
  for (let i = 0; i < t.line.length; i += 2) {
    const fen = c.fen();
    const a = await engine.analyse(fen, { depth: DEPTH, multipv: 3 });
    const best = a.lines.map((l) => `${sanOf(fen, l.pv[0])} ${scoreToCp(l.score)}`).join(', ');
    const sol = a.lines.find((l) => sanOf(fen, l.pv[0]) === t.line[i]);
    const flag = !sol ? 'NICHT IN TOP 3' : scoreToCp(a.lines[0].score) - scoreToCp(sol.score) > 50 ? 'SCHWÄCHER' : 'ok';
    rows.push(`   ${t.line[i].padEnd(8)} ${flag.padEnd(15)} Engine: ${best}`);
    c.move(t.line[i]);
    if (t.line[i + 1]) c.move(t.line[i + 1]);
  }
  const mover = -scoreToCp(before.lines[0].score);
  console.log(`${t.id} (${t.color}) Bewertung vor dem Fehler aus Nutzersicht: ${mover}`);
  rows.forEach((r) => console.log(r));
}
engine.quit();
