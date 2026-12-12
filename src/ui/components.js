// Reusable view fragments.
import { h, paragraphs } from './dom.js';
import { moveLabel, toGermanSan } from '../core/notation.js';
import { ROOT_ID } from '../core/tree.js';
import { href } from '../core/router.js';
import { firstSentence } from '../core/text.js';
import { segmentsFor } from '../core/annotations.js';
import { richParagraphs } from './richtext.js';
import { principlesFor } from '../core/principle-links.js';
import { planDiagram } from './plan-diagram.js';

const PRINCIPLE_LABEL = {
  zentrum: 'Zentrum', entwicklung: 'Entwicklung', koenigssicherheit: 'Königssicherheit', f7: 'Schwachpunkt f7',
  werte: 'Material', bauernstruktur: 'Bauernstruktur', taktik: 'Taktik',
};

/** Small links "Prinzip: …" to the Grundlagen chapters a text touches, or null. */
export function principleChips(text, { newTab = false } = {}) {
  const ids = principlesFor(text ?? '');
  if (!ids.length) return null;
  const target = newTab ? { target: '_blank', rel: 'noopener' } : {};
  return h('div', { class: 'principle-chips' }, h('span', { class: 'muted small' }, 'Prinzip:'),
    ids.map((id) => h('a', { href: href('principles', { chapter: id }), ...target }, PRINCIPLE_LABEL[id])));
}

const sideName = (c) => (c === 'w' ? 'Weiß' : 'Schwarz');

/** Clickable move list from the start position to `id`; `extra` = ids shown after `id` (dimmed). */
export function moveList(index, id, onSelect, extra = []) {
  const line = [...index.lineTo(id), ...extra];
  if (line.length === 0) return h('div', { class: 'moves muted' }, 'Grundstellung');
  return h('div', { class: 'moves', 'aria-label': 'Zugfolge' },
    line.map((nodeId) => {
      const ply = index.ply(nodeId) - 1;
      const san = index.path(nodeId).at(-1);
      const label = ply % 2 === 0 ? moveLabel(ply, san) : toGermanSan(san);
      return h('button', {
        class: nodeId === id ? 'current' : '',
        'aria-current': nodeId === id ? 'step' : false,
        onclick: () => onSelect(nodeId),
      }, label);
    }));
}

/** Heading for a position: "3.Lc4" plus the opening/variation name. */
export function moveTitle(index, id) {
  if (id === ROOT_ID) return 'Grundstellung';
  return moveLabel(index.ply(id) - 1, index.path(id).at(-1));
}

/**
 * Explanation card for the move that led to `id`, with opening summary and plan if present.
 * With `handlers` ({ shapes, line }) squares and move sequences in the text become tappable.
 */
export function explanationCard(index, id, { showOpeningActions = true, handlers = null } = {}) {
  const node = index.node(id);
  const text = (t) => (handlers ? richParagraphs(t, (p) => segmentsFor(index, id, p), handlers) : paragraphs(t));
  const card = h('article', { class: 'card explain' },
    h('h2', {}, moveTitle(index, id), node.name ? h('span', { class: 'tag' }, node.name) : null),
    text(node.text),
    principleChips(node.text),
  );
  if (node.stub) {
    card.append(h('p', { class: 'notice' }, 'Diese Eröffnung ist bisher nur kurz vorgestellt und wird in einer späteren Ausbaustufe ausführlich behandelt.'));
  }
  if (node.opening) {
    const deepText = (t) => (handlers ? richParagraphs(t, (p) => segmentsFor(index, id, p, { deep: true }), handlers) : paragraphs(t));
    const plans = h('details', { class: 'plan' }, h('summary', {}, 'Typische Pläne im Mittelspiel'));
    plans.addEventListener('toggle', () => {
      if (plans.open && !plans.dataset.filled) {
        plans.dataset.filled = '1';
        plans.append(planDiagram(index, id) ?? '', h('details', { class: 'plan' }, h('summary', {}, 'Ausführlich als Text'), deepText(node.plan)));
      }
    });
    card.append(
      h('h3', { class: 'section-title' }, 'Worum geht es?'),
      ...deepText(node.summary),
      plans,
    );
    if (showOpeningActions) {
      card.append(h('div', { class: 'row' },
        h('a', { class: 'btn', href: href('learn', { id }) }, '📖 Lernen'),
        h('a', { class: 'btn primary', href: href('train', { id, color: node.side }) }, `🎯 Trainieren als ${sideName(node.side)}`),
      ));
    }
  }
  return card;
}

/** Colour legend for the board drawings. */
export function legend() {
  return h('div', { class: 'legend', 'aria-hidden': 'true' },
    h('span', {}, h('i', { style: { background: 'green' } }), 'Plan/Idee'),
    h('span', {}, h('i', { style: { background: 'red' } }), 'Drohung'),
    h('span', {}, h('i', { style: { background: '#e08a00' } }), 'wichtiges Feld'),
    h('span', {}, h('i', { style: { background: '#1d5fd1' } }), 'Theoriezüge'),
  );
}

/** List of book continuations with popularity bars. */
export function continuations(index, id, onSelect, { title = 'Mögliche Fortsetzungen' } = {}) {
  const kids = index.children(id);
  if (kids.length === 0) {
    return h('section', { class: 'card' }, h('p', { class: 'muted' }, 'Hier endet die Theorie in dieser App. Ab jetzt gelten die Mittelspielpläne der Eröffnung.'));
  }
  const total = kids.reduce((s, k) => s + (index.node(k).w ?? 1), 0);
  return h('section', { class: 'card' },
    h('h3', {}, title),
    h('div', { class: 'cont-list' }, kids.map((k, i) => {
      const n = index.node(k);
      const share = Math.round(((n.w ?? 1) / total) * 100);
      return h('button', { class: 'cont', onclick: () => onSelect(k), title: `etwa ${share} % der Partien in dieser Datenbank-Gewichtung` },
        h('span', { class: 'san' }, moveTitle(index, k)),
        h('span', { class: 'name' }, n.name ?? (i === 0 ? 'Hauptzug' : '')),
        h('span', { class: 'bar', 'aria-hidden': 'true' }, h('span', { style: { width: `${share}%` } })),
      );
    })),
  );
}

export function openingCard(index, opening, { stats, actions }) {
  const node = index.node(opening.id);
  return h('article', { class: 'card opening-card' },
    h('div', { class: 'side' }, `meist gewählt von ${sideName(node.side)} · ${moveListText(index, opening.id)}`),
    h('h3', {}, opening.name),
    h('p', {}, firstSentence(node.summary)),
    stats ?? null,
    h('div', { class: 'row' }, actions),
  );
}

export function moveListText(index, id) {
  return index.lineTo(id).map((nodeId) => {
    const ply = index.ply(nodeId) - 1;
    const san = index.path(nodeId).at(-1);
    return ply % 2 === 0 ? moveLabel(ply, san) : toGermanSan(san);
  }).join(' ');
}

export { sideName };
