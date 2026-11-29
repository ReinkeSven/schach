// App bootstrap: builds the opening index, wires storage and engine, and routes views.
import { Chess } from '../../vendor/chess.js';
import { buildIndex } from '../core/tree.js';
import { parseRoute } from '../core/router.js';
import { createProgressStore, memoryStorage } from '../core/progress.js';
import { createEngineClient } from '../core/engine-client.js';
import { userPositions } from '../core/trainer.js';
import { ENGINE_URL } from './config.js';
import tree from '../../data/openings.js';
import { homeView } from './views/home.js';
import { principlesView } from './views/principles.js';
import { exploreView } from './views/explore.js';
import { trainSetupView } from './views/train-setup.js';
import { trainView } from './views/train.js';
import { playView } from './views/play.js';
import { statsView } from './views/stats.js';

function safeLocalStorage() {
  try {
    const s = window.localStorage;
    s.setItem('schach.test', '1');
    s.removeItem('schach.test');
    return s;
  } catch {
    return memoryStorage();
  }
}

const index = buildIndex(tree);
const positionsCache = new Map();
const ctx = {
  index,
  progress: createProgressStore(safeLocalStorage()),
  engine: createEngineClient(() => new Worker(ENGINE_URL)),
  chessFrom: (fen) => new Chess(fen),
  userPositions(openingId, color) {
    const key = `${openingId}|${color}`;
    if (!positionsCache.has(key)) positionsCache.set(key, userPositions(index, openingId, color));
    return positionsCache.get(key);
  },
};

const VIEWS = {
  home: homeView,
  principles: principlesView,
  explore: (root, c, p) => exploreView(root, c, { id: p.id }),
  learn: (root, c, p) => exploreView(root, c, { id: '', focusId: index.has(p.id) && index.node(p.id).opening ? p.id : null }),
  trainSetup: trainSetupView,
  train: trainView,
  play: playView,
  stats: statsView,
};

const app = document.getElementById('app');
let cleanup = () => {};

function route() {
  const { name, params } = parseRoute(location.hash);
  cleanup();
  window.scrollTo(0, 0);
  cleanup = VIEWS[name](app, ctx, params) ?? (() => {});
  document.querySelectorAll('.nav a').forEach((a) => {
    const r = a.dataset.route;
    a.classList.toggle('active', r === name || (r === 'trainSetup' && name === 'train') || (r === 'explore' && name === 'learn'));
  });
}

window.addEventListener('hashchange', route);
route();

if ('serviceWorker' in navigator && location.protocol === 'https:') {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
