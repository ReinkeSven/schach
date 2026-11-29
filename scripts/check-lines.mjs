// QA: checks every book move with Stockfish and lists moves that lose noticeably
// compared with the engine's best move. Gambits and deliberately shown mistakes
// will appear here too; the report is for a human to review, not a hard gate.
// Usage: npm run check:lines [-- depth]
import { spawn } from 'node:child_process';
import { readdirSync } from 'node:fs';
import { buildIndex, ROOT_ID } from '../src/core/tree.js';
import { parseInfo, parseBestMove, scoreToCp } from '../src/core/evaluation.js';
import { formatLine } from '../src/core/notation.js';
import tree from '../data/openings.js';

const DEPTH = Number(process.argv[2] ?? 14);
const THRESHOLD = 70;
const sfDir = 'vendor/stockfish';
const sfFile = readdirSync(sfDir).find((f) => f.endsWith('.js'));

const engine = spawn(process.execPath, [`${sfDir}/${sfFile}`], { stdio: ['pipe', 'pipe', 'inherit'] });
let buffer = '';
let waiter = null;
engine.stdout.on('data', (d) => {
  buffer += d.toString();
  let nl;
  while ((nl = buffer.indexOf('\n')) >= 0) {
    const line = buffer.slice(0, nl).trim();
    buffer = buffer.slice(nl + 1);
    waiter?.(line);
  }
});
const send = (cmd) => engine.stdin.write(`${cmd}\n`);

function evaluate(fen) {
  return new Promise((resolve) => {
    let last = null;
    waiter = (line) => {
      const info = parseInfo(line);
      if (info && info.multipv === 1) last = info;
      if (parseBestMove(line) !== undefined) resolve(last ? scoreToCp(last.score) : 0);
    };
    send(`position fen ${fen}`);
    send(`go depth ${DEPTH}`);
  });
}

send('uci');
send('setoption name Hash value 64');
send('isready');

const idx = buildIndex(tree);
const cache = new Map();
const evalOf = async (id) => {
  if (!cache.has(id)) cache.set(id, await evaluate(idx.fen(id)));
  return cache.get(id);
};

const findings = [];
const ids = idx.ids().filter((id) => id !== ROOT_ID);
let done = 0;
for (const id of ids) {
  const parent = idx.parent(id);
  const before = await evalOf(parent); // side to move in parent
  const after = -(await evalOf(id)); // same perspective
  const loss = before - after;
  if (loss > THRESHOLD) findings.push({ id, loss, before });
  if (++done % 25 === 0) process.stderr.write(`${done}/${ids.length}\r`);
}
send('quit');

findings.sort((a, b) => b.loss - a.loss);
console.log(`\nZüge mit Verlust > ${THRESHOLD} cp (Tiefe ${DEPTH}):`);
for (const f of findings) {
  const main = idx.children(idx.parent(f.id))[0] === f.id ? 'HAUPTZUG' : '';
  console.log(`${String(f.loss).padStart(5)} cp  ${main.padEnd(8)}  ${formatLine(idx.path(f.id))}`);
}
console.log(`${findings.length} von ${ids.length} Zügen auffällig.`);
