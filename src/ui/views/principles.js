import { h, setChildren } from '../dom.js';
import { createBoard } from '../board.js';
import { href } from '../../core/router.js';
import chapters from '../../../data/principles.js';

export function principlesView(root) {
  const boards = [];
  setChildren(root,
    h('h1', {}, 'Grundlagen auffrischen'),
    h('p', { class: 'muted' }, 'Sieben kurze Kapitel, bevor es an konkrete Eröffnungen geht.'),
    chapters.map((ch) => {
      const boardEl = ch.fen ? h('div', { class: 'mini-board' }) : null;
      const el = h('section', { class: `card chapter ${ch.fen ? 'has-board' : ''}`, id: ch.id },
        h('div', {}, h('h2', {}, ch.title), ch.paragraphs.map((p) => h('p', {}, p))),
        boardEl,
      );
      if (boardEl) boards.push([boardEl, ch.fen]);
      return el;
    }),
    h('div', { class: 'row' },
      h('a', { class: 'btn primary', href: href('explore') }, '🧭 Weiter zum Eröffnungsbaum'),
      h('a', { class: 'btn', href: href('trainSetup') }, '🎯 Training'),
    ),
  );
  const instances = boards.map(([el, fen]) => createBoard(el, { fen, interactive: false }));
  return () => instances.forEach((b) => b.destroy());
}
