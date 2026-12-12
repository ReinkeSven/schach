// What happens when notation in a text is tapped. On wide screens the main board (always
// visible next to the text) shows it; on narrow screens a mini board opens under the paragraph.
import { revealBoard } from './preview.js';
import { showInline } from './inline-board.js';

const NARROW = '(max-width: 859px)';
export const isNarrow = () => typeof window !== 'undefined' && window.matchMedia?.(NARROW).matches;

const PATH_COLOR = 'g';
const shapesOf = (seg) => (seg.type === 'square'
  ? [{ type: 'flash', square: seg.square }]
  : [...seg.squares.slice(1).map((to, i) => ({ type: 'arrow', from: seg.squares[i], to, color: PATH_COLOR })), { type: 'flash', square: seg.squares.at(-1) }]);

/**
 * board/boardEl/preview: the view's main board (optional: without it, always inline).
 * orientation(): side shown at the bottom of the mini board.
 */
export function createChipHandlers({ board = null, boardEl = null, preview = null, orientation = () => 'w', inlineAlways = false } = {}) {
  const useInline = () => inlineAlways || !board || isNarrow();
  return {
    /** Tapped segment of an explanation text. */
    chip(seg, el) {
      if (useInline()) { showInline(el, seg, { orientation: orientation() }); return; }
      revealBoard(boardEl);
      if (seg.type === 'line') preview.play(seg);
      else board.flash(shapesOf(seg));
    },
    /** A button that plays a line (e.g. "Drohung vorspielen"); el = the button. */
    line(line, el) {
      if (el && useInline()) { showInline(el, line, { orientation: orientation() }); return; }
      revealBoard(boardEl);
      preview.play(line);
    },
    shapes(shapes) {
      if (!board) return;
      revealBoard(boardEl);
      board.flash(shapes);
    },
  };
}
