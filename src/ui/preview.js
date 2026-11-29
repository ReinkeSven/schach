// Plays a move sequence from the text on the board, then returns to the real position.
import { h, setChildren } from './dom.js';

const STEP_MS = 1100;

/**
 * createPreview({ board, bar, onStart, onExit })
 * bar: element shown while previewing (gets controls); onStart/onExit let the view
 * disable input and restore its own board state afterwards.
 */
export function createPreview({ board, bar, onStart = () => {}, onExit = () => {} }) {
  let line = null;
  let step = 0;
  let timer = null;

  function show() {
    const prev = step === 0 ? null : line.moves[step - 1];
    board.setFen(prev ? prev.fen : line.startFen, step > 0);
    board.showLastMove(prev ? { from: prev.from, to: prev.to } : null);
    board.setShapes(prev ? [{ type: 'arrow', from: prev.from, to: prev.to, color: 'b' }] : []);
    renderBar();
  }

  function renderBar() {
    const label = line.idea ? 'Idee' : 'Vorschau';
    setChildren(bar,
      h('div', { class: 'preview-label' }, `${label}: `, h('b', {}, line.raw), h('span', { class: 'muted' }, ` (${step}/${line.moves.length})`)),
      h('div', { class: 'row' },
        h('button', { class: 'icon-btn', 'aria-label': 'Zug zurück', disabled: step === 0, onclick: () => go(step - 1) }, '◀'),
        h('button', { class: 'icon-btn', 'aria-label': 'Nächster Zug', disabled: step === line.moves.length, onclick: () => go(step + 1) }, '▶'),
        h('button', { class: 'icon-btn', 'aria-label': 'Nochmal abspielen', onclick: () => play(line) }, '↻'),
        h('button', { class: 'primary', onclick: exit }, '✕ Zurück zur Stellung'),
      ),
    );
  }

  function go(n) {
    clearInterval(timer);
    step = Math.max(0, Math.min(line.moves.length, n));
    show();
  }

  function play(newLine) {
    clearInterval(timer);
    if (!line) onStart();
    line = newLine;
    step = 0;
    bar.hidden = false;
    board.setContinuations([]);
    show();
    timer = setInterval(() => {
      if (step >= line.moves.length) { clearInterval(timer); return; }
      step++;
      show();
    }, STEP_MS);
  }

  function exit() {
    clearInterval(timer);
    if (!line) return;
    line = null;
    bar.hidden = true;
    setChildren(bar);
    onExit();
  }

  return { play, exit, active: () => line !== null, destroy: () => clearInterval(timer) };
}

/** Scrolls the board into view if it is not visible (mobile: text is below the board). */
export function revealBoard(el) {
  const r = el.getBoundingClientRect();
  const header = document.querySelector('.topbar')?.offsetHeight ?? 0;
  if (r.top < header || r.bottom > window.innerHeight) (el.closest('.board-wrap') ?? el).scrollIntoView({ behavior: 'smooth', block: 'start' });
}
