import { h, setChildren } from '../dom.js';
import { href } from '../../core/router.js';
import { firstSentence } from '../../core/text.js';

export function homeView(root, ctx) {
  const openings = ctx.index.openings();
  const allIds = openings.flatMap((o) => ctx.userPositions(o.id, o.side));
  const s = ctx.progress.stats([...new Set(allIds)], Date.now());
  const started = s.seen > 0;

  setChildren(root,
    h('section', { class: 'card hero' },
      h('h1', {}, 'Schacheröffnungen verstehen, nicht nur auswendig lernen'),
      h('p', {}, 'Zu jedem Zug gibt es eine Erklärung: Was ist die Idee, was droht, was ist der typische Fehler? Im Training spielst du eine Seite, die App antwortet mit echten Theoriezügen, und wenn du abweichst, sagt dir Stockfish, wie schlimm das ist.'),
      started
        ? h('p', {}, `Dein Stand: ${s.seen} Stellungen gesehen, ${s.mastered} gefestigt, ${s.due} heute fällig.`)
        : h('p', { class: 'muted' }, 'Länger nicht gespielt? Fang mit den Grundlagen an, das dauert etwa zehn Minuten.'),
      h('div', { class: 'row' },
        h('a', { class: `btn ${started ? '' : 'primary'}`, href: href('principles') }, '📚 Grundlagen auffrischen'),
        h('a', { class: `btn ${started ? 'primary' : ''}`, href: href('trainSetup') }, '🎯 Training'),
        h('a', { class: 'btn', href: href('explore') }, '🧭 Eröffnungsbaum entdecken'),
      ),
    ),
    h('h2', {}, 'Eröffnungen lernen'),
    h('div', { class: 'grid' }, openings.map((o) =>
      h('article', { class: 'card opening-card' },
        h('h3', {}, o.name),
        h('p', {}, firstSentence(o.summary)),
        h('div', { class: 'row' },
          h('a', { class: 'btn primary', href: href('learn', { id: o.id }) }, '📖 Lernen'),
          h('a', { class: 'btn', href: href('explore', { id: o.id }) }, '🧭 Entdecken'),
        ),
      ))),
    h('p', { class: 'muted small' }, 'Weitere Eröffnungen (Französisch, Caro-Kann, Londoner System, Indische Verteidigungen u. a.) sind im Eröffnungsbaum bereits kurz vorgestellt und werden schrittweise ausgebaut.'),
  );
  return () => {};
}
