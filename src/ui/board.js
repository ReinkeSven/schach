// Thin wrapper around cm-chessboard with the features the views need.
import { Chessboard, COLOR, INPUT_EVENT_TYPE, POINTER_EVENTS } from '../../vendor/cm-chessboard/src/Chessboard.js';
import { Markers, MARKER_TYPE } from '../../vendor/cm-chessboard/src/extensions/markers/Markers.js';
import { Arrows, ARROW_TYPE } from '../../vendor/cm-chessboard/src/extensions/arrows/Arrows.js';
import { PromotionDialog, PROMOTION_DIALOG_RESULT_TYPE } from '../../vendor/cm-chessboard/src/extensions/promotion-dialog/PromotionDialog.js';
import { ASSETS_URL } from './config.js';

const ANIMATION_MS = 220;
const FLASH_MS = 2200;

// Colours of explanation shapes: g = plan/idea, r = threat, y = focus, b = info
const ARROW_COLOR = { g: ARROW_TYPE.success, r: ARROW_TYPE.danger, y: ARROW_TYPE.warning, b: ARROW_TYPE.info };
const CIRCLE = {
  g: { class: 'mk-circle-g', slice: 'markerCircle' },
  r: { class: 'mk-circle-r', slice: 'markerCircle' },
  y: { class: 'mk-circle-y', slice: 'markerCircle' },
  b: { class: 'mk-circle-b', slice: 'markerCircle' },
};
const FLASH = { class: 'mk-flash', slice: 'markerSquare' };
const SELECTED = { class: 'mk-selected', slice: 'markerSquare' };
const LAST_MOVE = MARKER_TYPE.square;
const CONTINUATION_ARROW = { main: ARROW_TYPE.info, alt: ARROW_TYPE.secondary, hint: ARROW_TYPE.warning };

const toColor = (c) => (c === 'b' ? COLOR.black : COLOR.white);

/**
 * createBoard(el, { fen, orientation: 'w'|'b' })
 *
 * All board operations run through one queue. cm-chessboard completes an accepted user
 * move asynchronously (animation); changing the position or the input handler before
 * that has finished corrupts its state, so an accepted move pauses the queue briefly.
 *
 * Drawings come in layers that are redrawn together: continuation arrows (book moves),
 * explanation shapes (arrows/circles) and temporary highlights.
 */
export function createBoard(el, { fen, orientation = 'w' } = {}) {
  const board = new Chessboard(el, {
    position: fen,
    orientation: toColor(orientation),
    assetsUrl: ASSETS_URL,
    style: { cssClass: 'default', showCoordinates: true, animationDuration: ANIMATION_MS, pieces: { file: 'pieces/staunty.svg' } },
    extensions: [{ class: Markers, props: { autoMarkers: MARKER_TYPE.frame } }, { class: Arrows }, { class: PromotionDialog, props: { language: 'de' } }],
  });

  el.__cm = board; // test hook: lets the end-to-end test inspect the board state on failure
  let queue = Promise.resolve();
  let destroyed = false;
  const run = (fn) => {
    queue = queue.then(() => (destroyed ? undefined : fn())).catch((e) => console.warn(e));
    return queue;
  };

  let inputEnabled = false;

  const disableNow = () => {
    if (inputEnabled) board.disableMoveInput();
    inputEnabled = false;
    delete el.dataset.input; // state hook for end-to-end tests
  };

  const layers = { continuations: [], shapes: [], temp: [] };
  let fenToken = 0;
  let tempTimer = null;

  function redraw() {
    board.removeArrows();
    Object.values(CIRCLE).forEach((t) => board.removeMarkers(t));
    board.removeMarkers(FLASH);
    layers.continuations.forEach(({ from, to, kind }) => board.addArrow(CONTINUATION_ARROW[kind] ?? ARROW_TYPE.secondary, from, to));
    for (const s of [...layers.shapes, ...layers.temp]) {
      if (s.type === 'arrow') board.addArrow(ARROW_COLOR[s.color] ?? ARROW_TYPE.success, s.from, s.to);
      else if (s.type === 'flash') board.addMarker(FLASH, s.square);
      else board.addMarker(CIRCLE[s.color] ?? CIRCLE.y, s.square);
    }
  }

  return {
    /** Shows a position; outdated requests are skipped when several are queued (fast clicking). */
    setFen: (f, animated = true) => {
      const token = ++fenToken;
      return run(() => (token === fenToken ? board.setPosition(f, animated) : undefined));
    },
    setOrientation: (c) => run(() => board.setOrientation(toColor(c))),
    orientation: () => (board.getOrientation() === COLOR.black ? 'b' : 'w'),

    /**
     * onMove(from, to, promotion?) returns true if the move is accepted. For pawn moves to the
     * last rank a promotion dialog asks for the piece first (promotion = 'q'|'r'|'b'|'n'). The board itself never applies
     * the move (we return false to cm-chessboard, which resets its input cleanly); the view
     * shows the new position with setFen, which animates the piece. This avoids races with
     * cm-chessboard's asynchronous move completion. Resolves once input is enabled.
     */
    enableInput(color, onMove) {
      return run(() => {
        disableNow();
        board.enableMoveInput((event) => {
          if (event.type !== INPUT_EVENT_TYPE.validateMoveInput) return true;
          const { squareFrom: from, squareTo: to, piece } = event;
          if (piece?.charAt(1) === 'p' && (to[1] === '8' || to[1] === '1') && Math.abs(from.charCodeAt(0) - to.charCodeAt(0)) <= 1) {
            board.showPromotionDialog(to, toColor(piece.charAt(0)), (r) => {
              if (r.type === PROMOTION_DIALOG_RESULT_TYPE.pieceSelected && onMove(from, to, r.piece.charAt(1))) delete el.dataset.input;
            });
            return false;
          }
          if (onMove(from, to)) delete el.dataset.input;
          return false;
        }, toColor(color));
        inputEnabled = true;
        el.dataset.input = color;
      });
    },
    disableInput: () => run(disableNow),

    /** Tap-to-select squares (used to draw an arrow): onSquare(square) for every tap. */
    enableSquareSelect: (onSquare) => run(() => {
      disableNow();
      if (board.isSquareSelectEnabled()) board.disableSquareSelect(POINTER_EVENTS.pointerdown);
      board.enableSquareSelect(POINTER_EVENTS.pointerdown, (e) => { if (e.square) onSquare(e.square); });
      el.dataset.select = '1';
    }),
    disableSquareSelect: () => run(() => {
      if (board.isSquareSelectEnabled()) board.disableSquareSelect(POINTER_EVENTS.pointerdown);
      delete el.dataset.select;
    }),
    /** Marks one selected square (or none). */
    select: (square) => run(() => {
      board.removeMarkers(SELECTED);
      if (square) board.addMarker(SELECTED, square);
    }),

    showLastMove: (move) => run(() => {
      board.removeMarkers(LAST_MOVE);
      if (move) {
        board.addMarker(LAST_MOVE, move.from);
        board.addMarker(LAST_MOVE, move.to);
      }
    }),

    /** Book continuations: [{ from, to, kind: 'main'|'alt'|'hint' }] */
    setContinuations: (moves) => run(() => { layers.continuations = moves; redraw(); }),
    /** Explanation shapes: [{ type: 'arrow', from, to, color } | { type: 'square', square, color }] */
    setShapes: (shapes) => run(() => { layers.shapes = shapes; redraw(); }),

    /** Temporarily highlights shapes, e.g. when a square in the text is tapped. */
    flash: (shapes) => run(() => {
      clearTimeout(tempTimer);
      layers.temp = shapes;
      redraw();
      tempTimer = setTimeout(() => run(() => { layers.temp = []; redraw(); }), FLASH_MS);
    }),

    clearAll: () => run(() => {
      clearTimeout(tempTimer);
      layers.continuations = [];
      layers.shapes = [];
      layers.temp = [];
      board.removeMarkers(LAST_MOVE);
      board.removeMarkers(SELECTED);
      redraw();
    }),

    destroy: () => {
      destroyed = true;
      clearTimeout(tempTimer);
      board.destroy();
    },
  };
}
