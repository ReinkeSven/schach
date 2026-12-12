// A small board that opens right below the paragraph whose notation was tapped, so the
// position is visible next to the text (on phones the main board is scrolled away).
// Shows squares, manoeuvres and move sequences, each also described in words.
import { h, setChildren } from './dom.js';
import { createBoard } from './board.js';
import { describeMove, describeSquare, describePath } from '../core/describe.js';
import { moveLabel } from '../core/notation.js';
import { plyOfFen } from '../core/exercises.js';

const STEP_MS = 1300;
let current = null; // { panel, board, timer, chip }

export function closeInline() {
  if (!current) return;
  clearInterval(current.timer);
  current.board.destroy();
  current.panel.remove();
  current.chip?.classList.remove('open');
  current = null;
}

const anchorOf = (el) => el.closest('p, li, blockquote, .feedback-inline, .question, .plan-text, .choice') ?? el;

/**
 * Opens the mini board below the paragraph containing `chip` for a segment
 * ({ type: 'square' | 'path' | 'line', ... } from the annotation module).
 * Tapping the same chip again closes it.
 */
export function showInline(chip, seg, { orientation = 'w' } = {}) {
  if (current?.chip === chip) { closeInline(); return; }
  closeInline();
  const boardEl = h('div', { class: 'inline-board-board' });
  const caption = h('p', { class: 'inline-caption', 'aria-live': 'polite' });
  const controls = h('div', { class: 'row inline-controls' });
  const panel = h('div', { class: 'inline-board', role: 'group', 'aria-label': 'Stellung zum Text' },
    h('button', { class: 'icon-btn inline-close', 'aria-label': 'Schließen', onclick: closeInline }, '✕'),
    boardEl, caption, controls);
  anchorOf(chip).after(panel);
  chip.classList.add('open');

  const startFen = seg.type === 'line' ? seg.startFen : seg.fen;
  const board = createBoard(boardEl, { fen: startFen, orientation });
  current = { panel, board, timer: null, chip };
  const state = current;

  if (seg.type === 'square') {
    board.setShapes([{ type: 'square', square: seg.square, color: 'y' }]);
    board.flash([{ type: 'flash', square: seg.square }]);
    caption.textContent = describeSquare(seg.fen, seg.square);
  } else if (seg.type === 'path') {
    board.setShapes(seg.squares.slice(1).map((to, i) => ({ type: 'arrow', from: seg.squares[i], to, color: 'g' })));
    caption.textContent = describePath(seg.fen, seg.squares);
  } else if (seg.type === 'line') {
    let step = 0;
    const startPly = plyOfFen(seg.startFen);
    const show = () => {
      const prev = step === 0 ? null : seg.moves[step - 1];
      board.setFen(prev ? prev.fen : seg.startFen, step > 0);
      board.showLastMove(prev ? { from: prev.from, to: prev.to } : null);
      const next = seg.moves[step];
      board.setShapes(prev ? [{ type: 'arrow', from: prev.from, to: prev.to, color: 'b' }] : next ? [{ type: 'arrow', from: next.from, to: next.to, color: 'g' }] : []);
      const fenBefore = step === 0 ? null : (step === 1 ? seg.startFen : seg.moves[step - 2].fen);
      const idea = seg.idea ? 'Idee, als ob diese Seite noch einmal am Zug wäre. ' : '';
      caption.replaceChildren(
        step === 0
          ? `${idea}Ausgangsstellung. Der grüne Pfeil zeigt den ersten Zug, ▶ spielt ihn.`
          : h('span', {}, h('b', {}, `${moveLabel(startPly + step - 1, prev.san)}: `), describeMove(fenBefore, prev.san)),
      );
      setChildren(controls,
        h('button', { class: 'icon-btn', 'aria-label': 'Zug zurück', disabled: step === 0, onclick: () => go(step - 1) }, '◀'),
        h('span', { class: 'muted small' }, `${step}/${seg.moves.length}`),
        h('button', { class: 'icon-btn', 'aria-label': 'Nächster Zug', disabled: step === seg.moves.length, onclick: () => go(step + 1) }, '▶'),
        h('button', { class: 'icon-btn', 'aria-label': 'Nochmal abspielen', onclick: () => { go(0); autoplay(); } }, '↻'),
      );
    };
    const go = (n) => { clearInterval(state.timer); step = Math.max(0, Math.min(seg.moves.length, n)); show(); };
    const autoplay = () => {
      clearInterval(state.timer);
      state.timer = setInterval(() => {
        if (current !== state || step >= seg.moves.length) { clearInterval(state.timer); return; }
        step++;
        show();
      }, STEP_MS);
    };
    show();
    if (seg.moves.length > 1) autoplay();
    else setTimeout(() => { if (current === state && step === 0) go(1); }, 700);
  }
  const r = panel.getBoundingClientRect();
  if (r.bottom > window.innerHeight) panel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}
