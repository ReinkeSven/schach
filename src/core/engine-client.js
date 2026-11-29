// Promise-based client for a UCI engine running in a Web Worker (Stockfish WASM).
// The worker is created lazily via the injected factory, so the 7 MB engine is only
// downloaded when it is actually needed. Requests are serialized.
import { parseInfo, parseBestMove } from './evaluation.js';

const MAX_SKILL = 20;

const negate = (score) => ('mate' in score ? { mate: -score.mate } : { cp: -score.cp });

export function createEngineClient(createWorker) {
  let worker = null;
  let lineHandler = null;
  let queue = Promise.resolve();
  let currentSkill = MAX_SKILL;

  const send = (cmd) => worker.postMessage(cmd);

  const waitFor = (predicate) =>
    new Promise((resolve) => {
      lineHandler = (line) => {
        if (predicate(line)) {
          lineHandler = null;
          resolve();
        }
      };
    });

  async function ensureWorker() {
    if (worker) return;
    worker = createWorker();
    worker.onmessage = (e) => lineHandler?.(String(e.data));
    const ok = waitFor((l) => l === 'uciok');
    send('uci');
    await ok;
    const ready = waitFor((l) => l === 'readyok');
    send('isready');
    await ready;
  }

  function setSkill(skill) {
    if (skill !== currentSkill) {
      send(`setoption name Skill Level value ${skill}`);
      currentSkill = skill;
    }
  }

  /** Runs one search; resolves with the last principal-variation info and the best move. */
  function search(position, goCommand) {
    return new Promise((resolve) => {
      let last = null;
      lineHandler = (line) => {
        const info = parseInfo(line);
        if (info && info.multipv === 1) last = info;
        const best = parseBestMove(line);
        if (best !== undefined) {
          lineHandler = null;
          resolve({ info: last, bestmove: best });
        }
      };
      send(position);
      send(goCommand);
    });
  }

  const enqueue = (job) => {
    const run = queue.then(async () => {
      await ensureWorker();
      return job();
    });
    queue = run.catch(() => {});
    return run;
  };

  return {
    /** Full-strength analysis of a position (score from side to move). */
    analyse(fen, { depth = 14 } = {}) {
      return enqueue(async () => {
        setSkill(MAX_SKILL);
        const { info, bestmove } = await search(`position fen ${fen}`, `go depth ${depth}`);
        return { score: info?.score ?? { cp: 0 }, bestmove, pv: info?.pv ?? [], depth: info?.depth ?? 0 };
      });
    },

    /** Evaluates the position after `uciMove`, from the perspective of the side that made it. */
    evaluateMove(fen, uciMove, { depth = 14 } = {}) {
      return enqueue(async () => {
        setSkill(MAX_SKILL);
        const { info } = await search(`position fen ${fen} moves ${uciMove}`, `go depth ${depth}`);
        const score = info?.score ?? { cp: 0 };
        // "mate 0" means the side to move is already mated, i.e. uciMove delivered mate.
        const mated = 'mate' in score && score.mate === 0;
        return { score: mated ? { cp: 10000 } : negate(score), pv: info?.pv ?? [] };
      });
    },

    /** Chooses a move at reduced strength (skill 0–20) for playing against the user. */
    play(fen, { skill = 5, movetime = 500 } = {}) {
      return enqueue(async () => {
        setSkill(skill);
        const { bestmove } = await search(`position fen ${fen}`, `go movetime ${movetime}`);
        return bestmove;
      });
    },

    terminate() {
      worker?.terminate?.();
      worker = null;
    },
  };
}
