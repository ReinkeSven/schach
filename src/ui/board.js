// Thin wrapper around cm-chessboard with the features the views need.
import { Chessboard, COLOR, INPUT_EVENT_TYPE } from '../../vendor/cm-chessboard/src/Chessboard.js';
import { Markers, MARKER_TYPE } from '../../vendor/cm-chessboard/src/extensions/markers/Markers.js';
import { Arrows, ARROW_TYPE } from '../../vendor/cm-chessboard/src/extensions/arrows/Arrows.js';
import { ASSETS_URL } from './config.js';

const ANIMATION_MS = 220;
const ARROW = { main: ARROW_TYPE.success, hint: ARROW_TYPE.warning, alt: ARROW_TYPE.secondary };

const toColor = (c) => (c === 'b' ? COLOR.black : COLOR.white);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/**
 * createBoard(el, { fen, orientation: 'w'|'b', interactive })
 *
 * All board operations run through one queue. cm-chessboard completes an accepted user
 * move asynchronously (animation); changing the position or the input handler before
 * that has finished corrupts its state, so an accepted move pauses the queue briefly.
 */
export function createBoard(el, { fen, orientation = 'w', interactive = true } = {}) {
  const board = new Chessboard(el, {
    position: fen,
    orientation: toColor(orientation),
    assetsUrl: ASSETS_URL,
    style: { cssClass: 'default', showCoordinates: true, animationDuration: ANIMATION_MS, pieces: { file: 'pieces/staunty.svg' } },
    extensions: interactive ? [{ class: Markers, props: { autoMarkers: MARKER_TYPE.frame } }, { class: Arrows }] : [],
  });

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
  };

  return {
    /** Shows a position; returns a promise that resolves when it is displayed. */
    setFen: (f, animated = true) => run(() => board.setPosition(f, animated)),
    setOrientation: (c) => run(() => board.setOrientation(toColor(c))),
    orientation: () => (board.getOrientation() === COLOR.black ? 'b' : 'w'),

    /** onMove(from, to) must return true (accept, piece stays) or false (piece snaps back). */
    /** Returns a promise that resolves once input is actually enabled. */
    enableInput(color, onMove) {
      return run(() => {
        disableNow();
        board.enableMoveInput((event) => {
          if (event.type !== INPUT_EVENT_TYPE.validateMoveInput) return true;
          const accepted = Boolean(onMove(event.squareFrom, event.squareTo));
          if (accepted) {
            const pause = sleep(ANIMATION_MS + 60);
            queue = queue.then(() => pause);
          }
          return accepted;
        }, toColor(color));
        inputEnabled = true;
      });
    },
    disableInput: () => run(disableNow),

    showLastMove: (move) => run(() => {
      if (!interactive) return;
      board.removeMarkers(MARKER_TYPE.square);
      if (move) {
        board.addMarker(MARKER_TYPE.square, move.from);
        board.addMarker(MARKER_TYPE.square, move.to);
      }
    }),
    showArrows: (moves) => run(() => {
      if (!interactive) return;
      board.removeArrows();
      moves.forEach(({ from, to, kind }) => board.addArrow(ARROW[kind] ?? ARROW.alt, from, to));
    }),
    clearArrows: () => run(() => interactive && board.removeArrows()),
    destroy: () => {
      destroyed = true;
      board.destroy();
    },
  };
}
