import { h, setChildren } from '../dom.js';
import { createBoard } from '../board.js';
import { createPreview } from '../preview.js';
import { createChipHandlers } from '../chip-handlers.js';
import { richInline } from '../richtext.js';
import { href } from '../../core/router.js';
import { segmentsForPosition, parseDraw } from '../../core/annotations.js';
import chapters from '../../../data/principles.js';

/** One chapter: text with tappable squares/moves acting on the chapter's own board. */
function chapterSection(ch, instances) {
  if (!ch.fen) {
    return h('section', { class: 'card chapter', id: ch.id },
      h('div', {}, h('h2', {}, ch.title), ch.paragraphs.map((p) => h('p', {}, p))));
  }
  const boardEl = h('div', { class: 'mini-board' });
  const bar = h('div', { class: 'preview-bar', hidden: true });
  const el = h('section', { class: 'card chapter has-board', id: ch.id });
  const shapes = (ch.draw ?? []).map(parseDraw);
  let board;
  let preview;
  const handlers = {}; // filled once the board exists (chips read it when tapped)
  setChildren(el,
    h('div', {}, h('h2', {}, ch.title), ch.paragraphs.map((p) => h('p', {}, richInline(segmentsForPosition(ch.fen, p), handlers)))),
    h('div', {}, boardEl, bar),
  );
  queueMicrotask(() => {
    board = createBoard(boardEl, { fen: ch.fen });
    board.setShapes(shapes);
    preview = createPreview({
      board,
      bar,
      onExit: () => { board.setFen(ch.fen, false); board.showLastMove(null); board.setShapes(shapes); },
    });
    Object.assign(handlers, createChipHandlers({ board, boardEl, preview }));
    instances.push({ board, preview });
  });
  return el;
}

export function principlesView(root, ctx, params = {}) {
  const instances = [];
  setChildren(root,
    h('h1', {}, 'Grundlagen auffrischen'),
    h('p', { class: 'muted' }, 'Neun kurze Kapitel, bevor es an konkrete Eröffnungen geht. Hervorgehobene Felder und Züge kannst du antippen, sie erscheinen dann auf dem Brett.'),
    chapters.map((ch) => chapterSection(ch, instances)),
    h('div', { class: 'row' },
      h('a', { class: 'btn primary', href: href('path') }, '🪜 Weiter zum Lernpfad'),
      h('a', { class: 'btn', href: href('explore') }, '🧭 Eröffnungsbaum'),
      h('a', { class: 'btn', href: href('trainSetup') }, '🎯 Training'),
    ),
  );
  if (params.chapter) queueMicrotask(() => document.getElementById(params.chapter)?.scrollIntoView({ block: 'start' }));
  return () => instances.forEach(({ board, preview }) => { preview.destroy(); board.destroy(); });
}
