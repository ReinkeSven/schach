// Minimal UCI wrapper around the vendored Stockfish build for Node scripts.
import { spawn } from 'node:child_process';
import { readdirSync } from 'node:fs';
import { parseInfo, parseBestMove } from '../../src/core/evaluation.js';

export function startEngine({ hash = 64 } = {}) {
  const dir = 'vendor/stockfish';
  const file = readdirSync(dir).find((f) => f.endsWith('.js'));
  const proc = spawn(process.execPath, [`${dir}/${file}`], { stdio: ['pipe', 'pipe', 'inherit'] });
  let buffer = '';
  let waiter = null;
  proc.stdout.on('data', (d) => {
    buffer += d.toString();
    let nl;
    while ((nl = buffer.indexOf('\n')) >= 0) {
      const line = buffer.slice(0, nl).trim();
      buffer = buffer.slice(nl + 1);
      waiter?.(line);
    }
  });
  const send = (cmd) => proc.stdin.write(`${cmd}\n`);
  send('uci');
  send(`setoption name Hash value ${hash}`);

  let queue = Promise.resolve();
  /** Analyses a FEN; returns lines [{ score, pv }] sorted by multipv (score from side to move). */
  function analyse(fen, { depth = 14, multipv = 1 } = {}) {
    const job = queue.then(() => new Promise((resolve) => {
      const lines = new Map();
      waiter = (line) => {
        const info = parseInfo(line);
        if (info) lines.set(info.multipv, info);
        const best = parseBestMove(line);
        if (best !== undefined) {
          waiter = null;
          resolve({ bestmove: best, lines: [...lines.keys()].sort((a, b) => a - b).map((k) => lines.get(k)) });
        }
      };
      send(`setoption name MultiPV value ${multipv}`);
      send(`position fen ${fen}`);
      send(`go depth ${depth}`);
    }));
    queue = job.catch(() => {});
    return job;
  }

  return { analyse, quit: () => send('quit') };
}
