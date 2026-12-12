// Training: the user plays one side of an opening, the app answers with book moves.
import { h, setChildren } from '../dom.js';
import { createBoard } from '../board.js';
import { createPreview } from '../preview.js';
import { createChipHandlers } from '../chip-handlers.js';
import { richParagraphs } from '../richtext.js';
import { shapesFor, segmentsFor } from '../../core/annotations.js';
import { moveTitle, sideName, moveListText, legend, moveList } from '../components.js';
import { planDiagram } from '../plan-diagram.js';
import { createSession, phase, submitUserMove, chooseOpponentMove, applyMove, acceptedMoves, undoUserMove, canUndo } from '../../core/trainer.js';
import { ROOT_ID } from '../../core/tree.js';
import { classifyLoss, scoreToCp } from '../../core/evaluation.js';
import { moveToUci, moveLabel } from '../../core/notation.js';
import { href } from '../../core/router.js';
import { ANALYSIS_DEPTH, OPPONENT_DELAY_MS } from '../config.js';

const LEVEL_CLASS = { gut: 'good', ungenau: 'warn', fehler: 'bad', patzer: 'bad' };

export function trainView(root, ctx, { id: openingId, color }) {
  const { index, progress, engine } = ctx;
  if (!index.has(openingId) || !index.node(openingId).opening) {
    setChildren(root, h('p', {}, 'Unbekannte Eröffnung. ', h('a', { href: href('trainSetup') }, 'Zur Auswahl')));
    return () => {};
  }
  const opening = index.node(openingId);
  let session;
  let attempted = new Set(); // positions already scored in this line: only the first attempt counts
  let viewing = null; // earlier position shown while browsing back (read-only), or null
  let log = []; // explanation entries shown to the user
  let feedback = null; // current verdict card
  let timer = null;
  let destroyed = false;
  let lines = 0;

  const boardEl = h('div', { class: 'board' });
  const status = h('div', { class: 'status', 'aria-live': 'polite' });
  const hintBtn = h('button', { onclick: showHint }, '💡 Tipp');
  const info = h('div', { class: 'info-col' });
  const previewBar = h('div', { class: 'preview-bar', hidden: true });
  const undoBtn = h('button', { onclick: takeBack, title: 'Deinen letzten Zug zurücknehmen' }, '↶ Zurück');
  const backBtn = h('button', { class: 'icon-btn', title: 'Stellung davor ansehen', 'aria-label': 'Stellung davor ansehen', onclick: () => browse(-1) }, '◀');
  const fwdBtn = h('button', { class: 'icon-btn', title: 'Nächste Stellung ansehen', 'aria-label': 'Nächste Stellung ansehen', onclick: () => browse(1) }, '▶');
  const controls = h('div', { class: 'controls' },
    backBtn, fwdBtn,
    undoBtn,
    hintBtn,
    h('button', { onclick: restart }, '↻ Neue Linie'),
    h('a', { class: 'btn', href: href('learn', { id: openingId }) }, '📖 Nachlesen'),
  );
  let lastMover = null; // 'user' | 'opponent'

  setChildren(root, h('div', { class: 'study' },
    h('div', { class: 'board-col' },
      h('div', { class: 'board-wrap' }, boardEl),
      previewBar,
      controls,
      status,
      legend(),
    ),
    info,
  ));

  const board = createBoard(boardEl, { fen: index.fen(''), orientation: color });
  const preview = createPreview({
    board,
    bar: previewBar,
    onStart: () => { clearTimeout(timer); board.disableInput(); controls.hidden = true; status.textContent = ''; },
    onExit: () => { controls.hidden = false; advance(); },
  });
  const handlers = createChipHandlers({ board, boardEl, preview, orientation: () => board.orientation() });

  function restart() {
    preview.exit();
    clearTimeout(timer);
    lastMover = null;
    session = createSession(index, { openingId, userColor: color });
    attempted = new Set();
    viewing = null;
    log = [];
    feedback = null;
    lines++;
    advance();
  }

  function addLog(nodeId, who) {
    log = [{ nodeId, who }, ...log].slice(0, 2);
  }

  /** Scores a position once per line (first attempt). */
  function score(nodeId, correct) {
    if (attempted.has(nodeId)) return;
    attempted.add(nodeId);
    progress.record(nodeId, correct, Date.now());
  }

  function takeBack() {
    if (!canUndo(index, session)) return;
    preview.exit();
    clearTimeout(timer);
    session = undoUserMove(index, session);
    viewing = null;
    lastMover = null;
    log = log.filter((e) => index.isWithin(session.nodeId, e.nodeId));
    feedback = { level: 'info', verdict: 'Zug zurückgenommen', text: 'Probiere es noch einmal oder spiele bewusst einen anderen Zug. Für die Wiederholungsplanung zählt weiterhin dein erster Versuch.' };
    advance();
  }

  /** Browsing earlier positions of the current line (read-only), like the arrows on chess.com. */
  function browse(dir) {
    const line = [ROOT_ID, ...index.lineTo(session.nodeId)];
    const at = line.indexOf(viewing ?? session.nodeId);
    const next = Math.max(0, Math.min(line.length - 1, at + dir));
    viewTo(line[next]);
  }

  function viewTo(id) {
    preview.exit();
    viewing = id === session.nodeId ? null : id;
    if (viewing === null) { advance(); return; }
    clearTimeout(timer);
    board.disableInput();
    board.setFen(index.fen(viewing));
    board.showLastMove(index.moveOf(viewing));
    board.setContinuations([]);
    board.setShapes(shapesFor(index, viewing));
    status.textContent = 'Rückblick · ▶ führt zurück zur Partie';
    updateButtons();
    render();
  }

  function rewindTo(id) {
    session = { ...session, nodeId: id, history: index.path(id) };
    viewing = null;
    lastMover = null;
    log = [];
    feedback = { level: 'info', verdict: 'Ab hier neu', text: 'Du spielst ab dieser Stellung weiter. Für die Wiederholungsplanung zählen nur die ersten Versuche.' };
    advance();
  }

  function updateButtons() {
    backBtn.disabled = (viewing ?? session.nodeId) === ROOT_ID;
    fwdBtn.disabled = viewing === null;
    undoBtn.disabled = viewing !== null || !canUndo(index, session);
    if (viewing !== null) hintBtn.disabled = true;
  }

  function advance() {
    if (destroyed) return;
    clearTimeout(timer);
    viewing = null;
    root.dataset.node = session.nodeId; // current position, used by end-to-end tests
    board.setFen(index.fen(session.nodeId));
    board.showLastMove(index.moveOf(session.nodeId));
    board.setContinuations([]);
    // Show the drawings for the user's own move; the opponent's are available by tapping the text.
    board.setShapes(lastMover === 'user' ? shapesFor(index, session.nodeId) : []);
    const p = phase(index, session);
    if (p === 'user') {
      status.textContent = '';
      hintBtn.disabled = false;
      const current = session;
      board.enableInput(color, onUserMove).then(() => {
        if (session === current) status.textContent = 'Du bist am Zug';
      });
    } else if (p === 'opponent') {
      status.textContent = 'Gegner ist am Zug';
      hintBtn.disabled = true;
      board.disableInput();
      timer = setTimeout(opponentMove, OPPONENT_DELAY_MS);
    } else {
      status.textContent = 'Linie geschafft';
      hintBtn.disabled = true;
      board.disableInput();
    }
    updateButtons();
    render();
  }

  function opponentMove() {
    const next = chooseOpponentMove(index, session, { priorityOf: progress.priorityOf(Date.now()) });
    session = applyMove(session, next);
    lastMover = 'opponent';
    addLog(next, 'Gegner');
    advance();
  }

  function onUserMove(from, to, promotion) {
    const before = session;
    const result = submitUserMove(index, session, { from, to, promotion });
    if (result.kind === 'illegal') return false;
    if (result.kind === 'book') {
      score(before.nodeId, true);
      session = result.state;
      lastMover = 'user';
      feedback = { level: 'good', verdict: `Richtig: ${moveTitle(index, result.nodeId)}` };
      addLog(result.nodeId, 'Du');
      queueMicrotask(advance);
      return true;
    }
    if (result.kind === 'other-opening') {
      feedback = {
        level: 'warn',
        verdict: `${moveLabel(index.ply(before.nodeId), result.san)} ist auch Theorie`,
        text: `Dieser Zug führt aber zu ${result.name ?? 'einer anderen Eröffnung'}. Hier trainierst du ${opening.name}. Versuche einen anderen Zug.`,
      };
      render();
      return false;
    }
    // not in book
    score(before.nodeId, false);
    session = result.state;
    feedback = { level: 'bad', verdict: `${moveLabel(index.ply(before.nodeId), result.san)} ist nicht die Theorie`, text: 'Die Engine bewertet deinen Zug', pending: true };
    evaluateMistake(before.nodeId, { from, to }, result.expected);
    render();
    return false;
  }

  async function evaluateMistake(nodeId, move, expected) {
    const fen = index.fen(nodeId);
    try {
      const [mine, ...books] = await Promise.all([
        engine.evaluateMove(fen, moveToUci(move), { depth: ANALYSIS_DEPTH }),
        ...expected.map((e) => engine.evaluateMove(fen, moveToUci(index.moveOf(e)), { depth: ANALYSIS_DEPTH })),
      ]);
      if (destroyed || session.nodeId !== nodeId || !feedback?.pending) return;
      const best = Math.max(...books.map((b) => scoreToCp(b.score)));
      const loss = Math.max(0, best - scoreToCp(mine.score));
      const c = classifyLoss(loss);
      feedback = { level: LEVEL_CLASS[c.level], verdict: feedback.verdict, text: `${c.text} Versuche es noch einmal oder hol dir einen Tipp.` };
    } catch {
      if (destroyed || !feedback?.pending) return;
      feedback = { level: 'bad', verdict: feedback.verdict, text: 'Versuche es noch einmal oder hol dir einen Tipp. (Die Engine-Bewertung ist gerade nicht verfügbar.)' };
    }
    render();
  }

  function showHint() {
    if (phase(index, session) !== 'user') return;
    score(session.nodeId, false);
    const moves = acceptedMoves(index, session);
    board.setContinuations(moves.map((m, i) => ({ ...index.moveOf(m), kind: i === 0 ? 'hint' : 'alt' })));
    feedback = {
      level: 'warn',
      verdict: moves.length > 1 ? 'Tipp: Mehrere Theoriezüge sind möglich' : `Tipp: ${moveTitle(index, moves[0])}`,
      text: 'Der Pfeil zeigt den Theoriezug. Spiele ihn auf dem Brett; diese Stellung wird dir bald noch einmal vorgelegt.',
    };
    render();
  }

  function render() {
    const parts = [h('div', { class: 'crumb' }, `Training · ${opening.name} · du spielst ${sideName(color)} · Linie ${lines}`)];
    parts.push(moveList(index, viewing ?? session.nodeId, viewTo,
      viewing ? index.lineTo(session.nodeId).slice(index.ply(viewing)) : []));
    if (viewing !== null) {
      const n = index.node(viewing);
      parts.push(h('article', { class: 'card feedback info' },
        h('div', { class: 'verdict' }, `Rückblick: ${moveTitle(index, viewing)}`),
        viewing === ROOT_ID ? h('p', {}, 'Grundstellung.') : richParagraphs(n.text, (p) => segmentsFor(index, viewing, p), handlers),
        h('div', { class: 'row' },
          h('button', { class: 'primary', onclick: () => viewTo(session.nodeId) }, '▶▶ Zurück zur Partie'),
          index.turn(viewing) === color && index.children(viewing).length > 0
            ? h('button', { onclick: () => rewindTo(viewing) }, '↶ Ab hier neu spielen') : null,
        ),
      ));
      setChildren(info, parts);
      return;
    }
    if (feedback) {
      parts.push(h('article', { class: `card feedback ${feedback.level}` },
        h('div', { class: 'verdict' }, feedback.verdict),
        feedback.text ? h('p', {}, feedback.text, feedback.pending ? h('span', { class: 'spinner' }) : null) : null,
      ));
    } else {
      parts.push(h('article', { class: 'card' },
        h('h2', {}, `${opening.name} trainieren`),
        h('p', {}, `Spiele die Züge von ${sideName(color)} auf dem Brett. Die App antwortet mit typischen Gegnerzügen, bevorzugt in Varianten, die du noch nicht sicher kannst. Nach jedem Zug siehst du die Erklärung.`),
        h('p', { class: 'muted small' }, `Weg zur Eröffnung: ${moveListText(index, openingId)}`),
      ));
    }
    if (log.length > 0) {
      parts.push(h('section', { class: 'card' }, log.map(({ nodeId, who }) => {
        const n = index.node(nodeId);
        return h('div', { class: 'log-entry' },
          h('div', { class: 'who' }, who),
          h('h3', {}, moveTitle(index, nodeId), n.name ? ` · ${n.name}` : ''),
          richParagraphs(n.text, (p) => segmentsFor(index, nodeId, p), handlers),
        );
      })));
    }
    if (phase(index, session) === 'end') parts.push(endCard());
    setChildren(info, parts);
  }

  function endCard() {
    const stats = progress.stats(ctx.userPositions(openingId, color), Date.now());
    return h('section', { class: 'card feedback good' },
      h('div', { class: 'verdict' }, session.mistakes === 0 ? 'Linie fehlerfrei geschafft!' : `Linie geschafft (${session.mistakes} Fehler)`),
      h('p', {}, `Fortschritt in dieser Eröffnung: ${stats.seen} von ${stats.total} Stellungen gesehen, ${stats.mastered} gefestigt, ${stats.due} fällig.`),
      h('details', { class: 'plan' }, h('summary', {}, 'Wie geht es im Mittelspiel weiter?'),
        planDiagram(index, openingId, { color }) ?? '',
        h('details', { class: 'plan' }, h('summary', {}, 'Ausführlich als Text'),
          richParagraphs(opening.plan, (p) => segmentsFor(index, openingId, p, { deep: true }), handlers))),
      h('div', { class: 'row' },
        h('button', { class: 'primary', onclick: restart }, '↻ Nächste Linie'),
        h('a', { class: 'btn', href: href('play', { color, fen: index.fen(session.nodeId) }) }, '♟ Gegen Stockfish weiterspielen'),
        h('a', { class: 'btn', href: href('sandbox', { id: session.nodeId }) }, '🧪 Sandbox'),
      ),
    );
  }

  const onKey = (e) => {
    if (e.target.closest?.('input, textarea')) return;
    if (e.key === 'ArrowLeft') browse(-1);
    else if (e.key === 'ArrowRight') browse(1);
  };
  window.addEventListener('keydown', onKey);

  restart();
  return () => {
    window.removeEventListener('keydown', onKey);
    destroyed = true;
    clearTimeout(timer);
    preview.destroy();
    board.destroy();
  };
}
