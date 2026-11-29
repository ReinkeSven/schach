import { h, setChildren } from '../dom.js';
import { href } from '../../core/router.js';
import { sideName } from '../components.js';

const pct = (x) => (x === null ? '–' : `${Math.round(x * 100)} %`);

export function statsView(root, ctx) {
  const { index, progress } = ctx;
  let confirmReset = false;

  function render() {
    const now = Date.now();
    const rows = index.openings().flatMap((o) => ['w', 'b'].map((c) => ({ o, c, s: progress.stats(ctx.userPositions(o.id, c), now) })));
    setChildren(root,
      h('h1', {}, 'Fortschritt'),
      h('p', { class: 'muted' }, '"Gefestigt" heißt: Die Stellung wurde mehrmals hintereinander richtig gelöst und kommt erst in einer Woche oder später wieder. "Fällig" sind neue Stellungen und solche, deren Wiederholung ansteht.'),
      h('div', { class: 'card', style: { overflowX: 'auto' } },
        h('table', { class: 'stats' },
          h('thead', {}, h('tr', {},
            h('th', {}, 'Eröffnung'), h('th', {}, 'Farbe'), h('th', { class: 'num' }, 'Gesehen'),
            h('th', { class: 'num' }, 'Gefestigt'), h('th', { class: 'num' }, 'Fällig'), h('th', { class: 'num' }, 'Trefferquote'), h('th', {}, ''))),
          h('tbody', {}, rows.map(({ o, c, s }) => h('tr', {},
            h('td', {}, o.name), h('td', {}, sideName(c)),
            h('td', { class: 'num' }, `${s.seen}/${s.total}`), h('td', { class: 'num' }, s.mastered),
            h('td', { class: 'num' }, s.due), h('td', { class: 'num' }, pct(s.accuracy)),
            h('td', {}, h('a', { href: href('train', { id: o.id, color: c }) }, 'Trainieren')),
          ))),
        ),
      ),
      h('section', { class: 'card' },
        h('h2', {}, 'Daten'),
        h('p', { class: 'small muted' }, 'Der Fortschritt wird nur lokal in diesem Browser gespeichert. Auf einem anderen Gerät beginnst du von vorn.'),
        confirmReset
          ? h('div', { class: 'row' },
            h('span', {}, 'Wirklich den gesamten Fortschritt löschen?'),
            h('button', { class: 'danger', onclick: () => { progress.reset(); confirmReset = false; render(); } }, 'Ja, löschen'),
            h('button', { onclick: () => { confirmReset = false; render(); } }, 'Abbrechen'))
          : h('button', { class: 'danger', onclick: () => { confirmReset = true; render(); } }, 'Fortschritt zurücksetzen'),
      ),
    );
  }
  render();
  return () => {};
}
