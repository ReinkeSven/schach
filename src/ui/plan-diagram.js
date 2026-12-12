// Plan diagram: a typical middlegame position of an opening with each plan drawn as arrows.
// Tapping a plan shows its arrows and text; notation in the text acts on this diagram itself,
// which sits right next to the text (also on phones).
import { h, setChildren } from './dom.js';
import { createBoard } from './board.js';
import { createPreview } from './preview.js';
import { richInline } from './richtext.js';
import { segmentsForPosition, parseDraw } from '../core/annotations.js';
import plans from '../../data/plans.js';

const live = new Set(); // mounted diagrams; disconnected ones are destroyed lazily

function sweep(all = false) {
  for (const d of live) {
    if (all || !d.el.isConnected) { d.destroy(); live.delete(d); }
  }
}

/** Destroys all plan diagram boards (called on route change). */
export const closePlanDiagrams = () => sweep(true);

export const hasPlanDiagram = (openingId) => Boolean(plans[openingId]);

/**
 * Element with the plan diagram of `openingId`, or null if there is none.
 * color: 'w'|'b' preselects the first plan of that side and orients the board.
 */
export function planDiagram(index, openingId, { color = null } = {}) {
  const data = plans[openingId];
  if (!data) return null;
  sweep();
  const fen = index.fen(data.position);
  const orientation = color ?? index.node(openingId).side ?? 'w';
  let selected = Math.max(0, data.plans.findIndex((p) => p.side === orientation));
  let board = null;
  let preview = null;

  const boardEl = h('div', { class: 'plan-board' });
  const bar = h('div', { class: 'preview-bar', hidden: true });
  const tabs = h('div', { class: 'plan-tabs', role: 'group', 'aria-label': 'Pläne' });
  const textEl = h('div', { class: 'plan-text' });
  const el = h('section', { class: 'plan-diagram' },
    h('div', {}, boardEl, bar, h('p', { class: 'muted small', style: { textAlign: 'center', margin: '0.3rem 0 0' } }, data.caption)),
    h('div', {}, tabs, textEl));

  const colorOf = (p) => (p.side === 'w' ? 'g' : 'b');
  const shapes = () => (selected === -1 ? data.plans.flatMap((p) => p.draw) : data.plans[selected].draw).map(parseDraw);

  const handlers = {
    chip(seg) {
      if (!board) return;
      if (seg.type === 'line') { preview.play(seg); return; }
      board.flash(seg.type === 'square'
        ? [{ type: 'flash', square: seg.square }]
        : [...seg.squares.slice(1).map((to, i) => ({ type: 'arrow', from: seg.squares[i], to, color: 'g' })), { type: 'flash', square: seg.squares.at(-1) }]);
    },
  };

  function render() {
    setChildren(tabs,
      data.plans.map((p, i) => h('button', { 'aria-pressed': String(i === selected), onclick: () => { selected = i; render(); } },
        h('span', { class: `plan-dot ${colorOf(p)}` }), p.title)),
      h('button', { 'aria-pressed': String(selected === -1), onclick: () => { selected = -1; render(); } }, 'Alle Pläne'));
    if (selected === -1) {
      setChildren(textEl, h('p', { class: 'muted' }, 'Grüne Pfeile: Pläne von Weiß. Blaue Pfeile: Pläne von Schwarz. Gelb: wichtige Felder, rot: Drohungen. Tippe einen Plan an, um ihn einzeln zu sehen.'));
    } else {
      const p = data.plans[selected];
      setChildren(textEl,
        h('div', { class: 'plan-side' }, p.side === 'w' ? 'Plan für Weiß' : 'Plan für Schwarz'),
        h('h4', {}, p.title),
        h('p', {}, richInline(segmentsForPosition(fen, p.text), handlers)));
    }
    if (board) { preview.exit(); board.setShapes(shapes()); }
  }

  render();
  queueMicrotask(() => {
    if (!el.isConnected) return;
    board = createBoard(boardEl, { fen, orientation });
    preview = createPreview({
      board,
      bar,
      onExit: () => { board.setFen(fen, false); board.showLastMove(null); board.setShapes(shapes()); },
    });
    board.setShapes(shapes());
    live.add({ el, destroy: () => { preview.destroy(); board.destroy(); } });
  });
  return el;
}
