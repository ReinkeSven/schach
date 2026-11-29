// Renders annotated text: squares, manoeuvres and move sequences become tappable chips.
import { h } from './dom.js';

const PATH_COLOR = 'g';

/**
 * segments: output of segmentsFor / segmentsForPosition
 * handlers: { square(sq), shapes(shapes), line(line) }
 */
export function richParagraphs(text, segmentsOf, handlers) {
  return text.split(/\n\s*\n/).map((para) => h('p', {}, richInline(segmentsOf(para), handlers)));
}

export function richInline(segments, handlers) {
  return segments.map((s) => {
    switch (s.type) {
      case 'square':
        return h('button', {
          class: 'chip sq', type: 'button', title: `Feld ${s.square} auf dem Brett zeigen`,
          onclick: () => handlers.shapes([{ type: 'flash', square: s.square }]),
        }, s.raw);
      case 'path': {
        const arrows = s.squares.slice(1).map((to, i) => ({ type: 'arrow', from: s.squares[i], to, color: PATH_COLOR }));
        return h('button', {
          class: 'chip path', type: 'button', title: 'Manöver auf dem Brett zeigen',
          onclick: () => handlers.shapes([...arrows, { type: 'flash', square: s.squares.at(-1) }]),
        }, s.raw);
      }
      case 'line':
        return h('button', {
          class: `chip ln${s.idea ? ' idea' : ''}`, type: 'button',
          title: s.idea ? 'Idee auf dem Brett zeigen' : 'Zugfolge auf dem Brett vorspielen',
          onclick: () => handlers.line(s),
        }, h('span', { class: 'play', 'aria-hidden': 'true' }, '▶'), s.raw);
      default:
        return s.text;
    }
  });
}
