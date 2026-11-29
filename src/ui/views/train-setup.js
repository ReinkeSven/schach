import { h, setChildren } from '../dom.js';
import { href } from '../../core/router.js';
import { sideName, moveListText } from '../components.js';

export function trainSetupView(root, ctx) {
  const { index, progress } = ctx;
  const now = Date.now();
  setChildren(root,
    h('h1', {}, 'Training'),
    h('p', { class: 'muted' }, 'Wähle Eröffnung und Farbe. Neu: einfach mit der vorgeschlagenen Farbe beginnen. Tipp: Vorher einmal im Lernmodus durchgehen.'),
    h('div', { class: 'grid' }, index.openings().map((o) => {
      const node = index.node(o.id);
      const statLine = (color) => {
        const s = progress.stats(ctx.userPositions(o.id, color), now);
        return h('div', {},
          h('div', { class: 'stat-line' },
            h('span', {}, h('b', {}, sideName(color))),
            h('span', {}, h('b', {}, s.seen), ` / ${s.total} gesehen`),
            h('span', {}, h('b', {}, s.due), ' fällig'),
          ),
          h('div', { class: 'progress', title: `${s.mastered} gefestigt` }, h('span', { style: { width: `${(s.mastered / s.total) * 100}%` } })),
        );
      };
      const colors = node.side === 'w' ? ['w', 'b'] : ['b', 'w'];
      return h('article', { class: 'card opening-card' },
        h('div', { class: 'side' }, moveListText(index, o.id)),
        h('h3', {}, o.name),
        colors.map(statLine),
        h('div', { class: 'row' }, colors.map((c, i) =>
          h('a', { class: `btn ${i === 0 ? 'primary' : ''}`, href: href('train', { id: o.id, color: c }) }, `Als ${sideName(c)}`))),
      );
    })),
  );
  return () => {};
}
