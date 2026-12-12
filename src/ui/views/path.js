// Learning path overview: per opening and colour four stages that unlock one after another.
import { h, setChildren } from '../dom.js';
import { sideName, moveListText } from '../components.js';
import { stageStates } from '../../core/lesson.js';
import { href } from '../../core/router.js';
import { firstSentence } from '../../core/text.js';

export function pathView(root, ctx) {
  const { index, progress } = ctx;
  const meta = progress.meta();
  const openings = index.openings().filter((o) => !index.node(o.id).stub);

  const unitRow = (o, color) => {
    const states = stageStates(progress.pathResults(`${o.id}|${color}`));
    const doneCount = states.filter((s) => s.done).length;
    return h('div', { class: 'unit' },
      h('div', { class: 'unit-head' }, h('b', {}, `Als ${sideName(color)}`), h('span', { class: 'muted small' }, `${doneCount}/4 Stufen`)),
      h('ol', { class: 'stages' }, states.map((s, i) => {
        const label = [h('span', { class: 'stage-no' }, s.done ? '✓' : String(i + 1)), h('span', { class: 'stage-title' }, s.title),
          s.best !== null ? h('span', { class: 'stage-best' }, `${Math.round(s.best * 100)} %`) : null];
        return h('li', { class: `stage ${s.done ? 'done' : s.unlocked ? 'open' : 'locked'}` },
          s.unlocked
            ? h('a', { href: href('lesson', { id: o.id, color, stage: s.id }), title: s.text }, label)
            : h('span', { title: 'Erst die vorige Stufe bestehen' }, label, h('span', { class: 'lock', 'aria-label': 'gesperrt' }, '🔒')));
      })),
    );
  };

  setChildren(root,
    h('section', { class: 'card hero' },
      h('h1', {}, 'Lernpfad'),
      h('p', {}, 'Jede Eröffnung in vier Stufen: erst die Idee, dann die Hauptvariante, dann Nebenvarianten mit Drohungen und Fallen, zum Schluss eine Prüfung. Kurze Lektionen mit sofortiger Rückmeldung, und jede Antwort wird begründet.'),
      h('div', { class: 'stat-line' },
        h('span', {}, h('b', {}, meta.xp), ' XP'),
        h('span', {}, h('b', {}, meta.streak ?? 0), ' Tage Serie'),
        meta.best ? h('span', {}, 'Rekord ', h('b', {}, meta.best)) : null,
      ),
    ),
    h('div', { class: 'grid path-grid' }, openings.map((o) => {
      const side = index.node(o.id).side;
      const colors = side === 'b' ? ['b', 'w'] : ['w', 'b'];
      return h('article', { class: 'card opening-card' },
        h('div', { class: 'side' }, moveListText(index, o.id)),
        h('h3', {}, o.name),
        h('p', {}, firstSentence(o.summary)),
        colors.map((c) => unitRow(o, c)),
      );
    })),
    h('p', { class: 'muted small' }, 'Neu in einer Eröffnung? Beginne mit der Farbe, die sie meistens wählt (oben). Die Gegenseite lernt, wie man richtig antwortet.'),
  );
  return () => {};
}
