// Free play against Stockfish from any position (e.g. the end of a book line).
import { h, setChildren } from '../dom.js';
import { createBoard } from '../board.js';
import { formatScore } from '../../core/evaluation.js';
import { uciToMove, moveLabel } from '../../core/notation.js';

const LEVELS = [
  { label: 'Leicht', skill: 1, movetime: 150 },
  { label: 'Mittel', skill: 6, movetime: 300 },
  { label: 'Stark', skill: 12, movetime: 600 },
  { label: 'Maximal', skill: 20, movetime: 1000 },
];

export function playView(root, ctx, { fen, color }) {
  const { engine, progress } = ctx;
  let game;
  try {
    game = ctx.chessFrom(fen);
  } catch {
    setChildren(root, h('p', {}, 'Ungültige Stellung. ', h('a', { href: '#/' }, 'Zur Startseite')));
    return () => {};
  }
  const startFen = fen;
  const startPly = (Number(fen.split(' ')[5]) - 1) * 2 + (fen.split(' ')[1] === 'b' ? 1 : 0);
  let level = progress.setting('level', 1);
  let destroyed = false;
  let thinking = false;

  const boardEl = h('div', { class: 'board' });
  const status = h('div', { class: 'status', 'aria-live': 'polite' });
  const info = h('div', { class: 'info-col' });
  const evalEl = h('p', { class: 'muted' });

  setChildren(root, h('div', { class: 'study' },
    h('div', { class: 'board-col' },
      h('div', { class: 'board-wrap' }, boardEl),
      h('div', { class: 'controls' },
        h('button', { onclick: takeBack }, '↶ Zurücknehmen'),
        h('button', { onclick: reset }, '↻ Von vorn'),
        h('button', { onclick: evaluate }, '📈 Bewertung'),
      ),
      status,
    ),
    info,
  ));
  const board = createBoard(boardEl, { fen, orientation: color });

  function render() {
    const history = game.history();
    setChildren(info,
      h('div', { class: 'crumb' }, 'Gegen Stockfish spielen'),
      h('article', { class: 'card' },
        h('h2', {}, `Du spielst ${color === 'w' ? 'Weiß' : 'Schwarz'}`),
        h('p', {}, 'Wende die Pläne aus der Eröffnung an. Die Engine spielt auf der gewählten Stufe; "Leicht" macht bewusst Fehler.'),
        h('div', { class: 'seg', role: 'group', 'aria-label': 'Spielstärke' }, LEVELS.map((l, i) =>
          h('button', { 'aria-pressed': String(i === level), onclick: () => { level = i; progress.setSetting('level', i); render(); } }, l.label))),
      ),
      h('section', { class: 'card' },
        h('h3', {}, 'Partieverlauf'),
        history.length ? h('p', {}, history.map((san, i) => moveLabel(startPly + i, san)).join(' ')) : h('p', { class: 'muted' }, 'Noch keine Züge.'),
        evalEl,
      ),
    );
  }

  function gameOverText() {
    if (game.isCheckmate()) return game.turn() === color ? 'Matt. Stockfish hat gewonnen.' : 'Matt! Du hast gewonnen.';
    if (game.isStalemate()) return 'Patt: Remis.';
    if (game.isDraw()) return 'Remis.';
    return null;
  }

  async function update() {
    board.setFen(game.fen());
    const last = game.history({ verbose: true }).at(-1);
    board.showLastMove(last ? { from: last.from, to: last.to } : null);
    render();
    const over = gameOverText();
    if (over) { status.textContent = over; board.disableInput(); return; }
    if (game.turn() === color) {
      status.textContent = '';
      const fenNow = game.fen();
      board.enableInput(color, onUserMove).then(() => {
        if (game.fen() === fenNow) status.textContent = 'Du bist am Zug';
      });
    } else {
      board.disableInput();
      status.textContent = 'Stockfish denkt nach';
      thinking = true;
      try {
        const fenNow = game.fen();
        const best = await engine.play(fenNow, LEVELS[level]);
        if (destroyed || game.fen() !== fenNow) return;
        if (best) game.move(uciToMove(best));
      } catch {
        status.textContent = 'Die Engine konnte nicht geladen werden.';
        return;
      } finally {
        thinking = false;
      }
      update();
    }
  }

  function onUserMove(from, to, promotion = 'q') {
    try {
      game.move({ from, to, promotion });
    } catch {
      return false;
    }
    evalEl.textContent = '';
    queueMicrotask(update);
    return true;
  }

  function takeBack() {
    if (thinking) return;
    game.undo();
    if (game.turn() !== color) game.undo();
    update();
  }

  function reset() {
    if (thinking) return;
    game = ctx.chessFrom(startFen);
    update();
  }

  async function evaluate() {
    evalEl.textContent = 'Bewertung wird berechnet …';
    const fenNow = game.fen();
    try {
      const r = await engine.analyse(fenNow, { depth: 14 });
      if (destroyed || game.fen() !== fenNow) return;
      const whiteScore = game.turn() === 'w' ? r.score : ('mate' in r.score ? { mate: -r.score.mate } : { cp: -r.score.cp });
      evalEl.textContent = 'mate' in whiteScore
        ? `Stockfish sieht ein Matt in ${Math.abs(whiteScore.mate)} Zügen für ${whiteScore.mate > 0 ? 'Weiß' : 'Schwarz'}.`
        : `Stockfish: ${formatScore(whiteScore)} aus Sicht von Weiß (positiv = Weiß steht besser, 1,00 entspricht etwa einem Bauern).`;
    } catch {
      evalEl.textContent = 'Die Engine konnte nicht geladen werden.';
    }
  }

  update();
  return () => { destroyed = true; board.destroy(); };
}

