// Poses one exercise at a time on a shared board and reports whether the first attempt
// was right. Every exercise supports taking moves back (↶), like the lessons on chess.com:
// a wrong move stays on the board until it is taken back; only the first attempt counts.
import { Chess } from '../../vendor/chess.js';
import { h, setChildren } from './dom.js';
import { richParagraphs, richInline } from './richtext.js';
import { moveTitle, sideName, principleChips } from './components.js';
import { shapesFor, segmentsFor, segmentsForPosition } from '../core/annotations.js';
import { whyChoices, trapStep, lineFrom, plyOfFen } from '../core/exercises.js';
import { nullMoveFen, matchesThreat } from '../core/threats.js';
import { userPositions } from '../core/trainer.js';
import { classifyLoss, scoreToCp } from '../core/evaluation.js';
import { moveToUci, moveLabel, toGermanSan } from '../core/notation.js';
import { firstSentence } from '../core/text.js';
import { href } from '../core/router.js';
import { ANALYSIS_DEPTH } from './config.js';

const ALT_TOLERANCE = 50; // centipawns: another move this close to the solution also counts
const REPLY_DELAY_MS = 600;

const TITLES = {
  idea: 'Welcher Zug passt zu dieser Idee?',
  why: 'Finde den Theoriezug',
  threat: 'Was droht?',
  trap: 'Bestrafe den Fehler',
  quiz: 'Frage zum Plan',
};

/**
 * createExercisePlayer({ ctx, board, preview, handlers, card, controls, status, noHints, onFinish })
 * card: element for the exercise text; controls: element for the buttons.
 * onFinish(firstTryCorrect) is called when the user presses "Weiter".
 */
export function createExercisePlayer({ ctx, board, preview, handlers, card, controls, status, noHints = false, onFinish }) {
  const { index, engine, progress } = ctx;
  let ex = null;
  let firstTry = true;
  let solved = false;
  let phase = 'move'; // move | wrong | why | select | done
  let feedback = null; // { level, verdict, text?, pending? }
  let extra = null; // type-specific state
  let fen = null; // position currently shown
  let timer = null;
  let destroyed = false;
  let token = 0; // invalidates async work of earlier exercises/steps

  const undoBtn = h('button', { onclick: undo, title: 'Zug zurücknehmen' }, '↶ Zurück');
  const hintBtn = h('button', { onclick: hint }, '💡 Tipp');
  const flipBtn = h('button', { class: 'icon-btn', title: 'Brett drehen', 'aria-label': 'Brett drehen', onclick: () => board.setOrientation(board.orientation() === 'w' ? 'b' : 'w') }, '⇅');
  setChildren(controls, undoBtn, noHints ? null : hintBtn, flipBtn);

  const fail = () => { firstTry = false; };

  function show(f, lastMove, animated = true) {
    fen = f;
    board.setFen(f, animated);
    board.showLastMove(lastMove ?? null);
  }

  function play(next) {
    clearTimeout(timer);
    preview.exit();
    token++;
    ex = next;
    firstTry = true;
    solved = false;
    feedback = null;
    extra = {};
    board.clearAll();
    board.disableSquareSelect();
    board.setOrientation(ex.color);
    ({ idea: startMove, why: startMove, threat: startThreat, trap: startTrap, quiz: startQuiz })[ex.type]();
  }

  // ---- idea / why: find a book move ------------------------------------------------------

  function startMove() {
    phase = 'move';
    show(ex.fen, index.moveOf(ex.positionId), false);
    board.setShapes([]);
    board.setContinuations([]);
    board.enableInput(ex.color, onBookMove);
    render();
  }

  function onBookMove(from, to, promotion) {
    if (phase !== 'move') return false;
    const r = index.resolveMove(ex.positionId, { from, to, promotion });
    if (!r) return false;
    if (r.childId && ex.answers.includes(r.childId)) {
      extra.played = r.childId;
      show(index.fen(r.childId), index.moveOf(r.childId));
      board.setContinuations([]);
      board.disableInput();
      if (ex.type === 'why') {
        phase = 'why';
        const openingId = index.openingAt(ex.positionId);
        const pool = userPositions(index, openingId, ex.color).flatMap((p) => index.children(p));
        extra.choices = whyChoices(index, r.childId, pool);
        feedback = { level: 'good', verdict: `Richtig: ${moveTitle(index, r.childId)}`, text: 'Jetzt die Begründung: Warum spielt man diesen Zug?' };
        render();
      } else {
        queueMicrotask(() => finish(`Richtig: ${moveTitle(index, r.childId)}`));
      }
      return true;
    }
    const ply = index.ply(ex.positionId);
    if (r.childId) {
      feedback = { level: 'warn', verdict: `${moveLabel(ply, r.san)} ist auch Theorie`, text: 'Hier ist aber ein anderer Zug gesucht. Lies die Beschreibung noch einmal.' };
      render();
      return false;
    }
    fail();
    const c = new Chess(ex.fen);
    c.move({ from, to, promotion: promotion ?? 'q' });
    phase = 'wrong';
    show(c.fen(), { from, to });
    board.disableInput();
    feedback = { level: 'bad', verdict: `${moveLabel(ply, r.san)} ist nicht der gesuchte Zug`, text: 'Stockfish ordnet ihn ein', pending: true };
    rateMistake({ from, to, promotion }, ex.answers.map((a) => index.moveOf(a)));
    render();
    return true;
  }

  /** Engine verdict for a wrong move compared with the best of `solutions` (board moves). */
  async function rateMistake(move, solutions, { acceptClose = false } = {}) {
    const my = token;
    const startFen = ex.type === 'trap' ? extra.stepFen : ex.fen;
    try {
      const [mine, ...sols] = await Promise.all([
        engine.evaluateMove(startFen, moveToUci(move), { depth: ANALYSIS_DEPTH }),
        ...solutions.map((s) => engine.evaluateMove(startFen, moveToUci(s), { depth: ANALYSIS_DEPTH })),
      ]);
      if (destroyed || my !== token || phase !== 'wrong') return;
      const loss = Math.max(0, Math.max(...sols.map((s) => scoreToCp(s.score))) - scoreToCp(mine.score));
      if (acceptClose && loss <= ALT_TOLERANCE) {
        firstTry = extra.firstTryBefore;
        finish('Auch stark!', 'Stockfish hält deinen Zug für praktisch gleichwertig. Gemeint war aber die Linie unten, schau sie dir an.');
        return;
      }
      feedback = { ...feedback, pending: false, text: `${classifyLoss(loss).text.replace(', nur eben nicht die Theorie, die hier trainiert wird', '')} Nimm den Zug mit ↶ zurück und versuche es noch einmal.` };
    } catch {
      if (destroyed || my !== token) return;
      feedback = { ...feedback, pending: false, text: 'Nimm den Zug mit ↶ zurück und versuche es noch einmal.' };
    }
    render();
  }

  function chooseWhy(choice) {
    if (phase !== 'why' || choice.picked) return;
    choice.picked = true;
    if (choice.correct) {
      finish('Genau, das ist die Idee.');
      return;
    }
    fail();
    feedback = { level: 'bad', verdict: 'Nicht ganz', text: `Diese Begründung gehört zu ${moveTitle(index, choice.from)}. Versuche es noch einmal.` };
    render();
  }

  // ---- threat: tap the threatening piece and its target -------------------------------------

  function startThreat() {
    phase = 'select';
    extra.nullFen = nullMoveFen(ex.fen);
    show(ex.fen, ex.lastMove, false);
    board.setShapes([]);
    board.enableSquareSelect(onSquare);
    render();
  }

  function onSquare(square) {
    if (phase !== 'select') return;
    const c = new Chess(extra.nullFen);
    const piece = c.get(square);
    if (!extra.from || (piece && piece.color === ex.opponent && square !== extra.from)) {
      if (!piece || piece.color !== ex.opponent) {
        feedback = { level: 'warn', verdict: `Tippe zuerst eine Figur von ${sideName(ex.opponent)} an.` };
        render();
        return;
      }
      extra.from = square;
      board.select(square);
      feedback = null;
      render();
      return;
    }
    if (square === extra.from) {
      extra.from = null;
      board.select(null);
      render();
      return;
    }
    const legal = c.moves({ square: extra.from, verbose: true }).find((m) => m.to === square);
    if (!legal) {
      feedback = { level: 'warn', verdict: 'Dorthin kann die Figur nicht ziehen.' };
      render();
      return;
    }
    board.select(null);
    const move = { from: extra.from, to: square };
    extra.from = null;
    if (matchesThreat(ex.accept, move)) {
      board.disableSquareSelect();
      board.setShapes([{ type: 'arrow', ...move, color: 'r' }]);
      finish(`Richtig: ${sideName(ex.opponent)} droht ${toGermanSan(legal.san)}`);
      return;
    }
    fail();
    phase = 'wrong';
    board.disableSquareSelect();
    board.setShapes([{ type: 'arrow', ...move, color: 'y' }]);
    feedback = { level: 'bad', verdict: `${toGermanSan(legal.san)} wäre möglich, ist aber nicht die gefährlichste Drohung`, text: 'Frage dich: Welche Figur ist ungedeckt oder nur scheinbar gedeckt? Wo hilft ein Schach? Nimm den Pfeil mit ↶ zurück.' };
    render();
  }

  // ---- trap: punish the opponent's mistake -----------------------------------------------------

  function startTrap() {
    extra.step = 0;
    extra.stack = [];
    extra.stepFen = ex.fen;
    phase = 'move';
    show(ex.fen, ex.lastMove, false);
    board.setShapes([]);
    board.enableInput(ex.color, onTrapMove);
    render();
  }

  function onTrapMove(from, to, promotion) {
    if (phase !== 'move') return false;
    const r = trapStep(ex, extra.step, { from, to, promotion });
    if (!r) return false;
    board.disableInput();
    if (!r.ok) {
      extra.firstTryBefore = firstTry;
      fail();
      phase = 'wrong';
      show(r.fen, { from, to });
      const solution = new Chess(extra.stepFen).move(ex.trap.line[extra.step * 2]);
      feedback = { level: 'bad', verdict: `${moveLabel(plyOfFen(extra.stepFen), r.san)} ist nicht die Lösung`, text: 'Stockfish prüft deinen Zug', pending: true };
      rateMistake({ from, to, promotion }, [{ from: solution.from, to: solution.to, promotion: solution.promotion }], { acceptClose: true });
      render();
      return true;
    }
    extra.stack.push({ step: extra.step, fen: extra.stepFen, lastMove: fen === ex.fen ? ex.lastMove : extra.lastMove });
    show(r.fen, { from, to });
    if (r.done) {
      queueMicrotask(() => finish('Richtig, so wird der Fehler bestraft!'));
      return true;
    }
    feedback = { level: 'good', verdict: `Gut: ${moveLabel(plyOfFen(extra.stepFen), r.san)}`, text: 'Der Gegner antwortet …' };
    render();
    const my = token;
    timer = setTimeout(() => {
      if (destroyed || my !== token) return;
      extra.step++;
      extra.stepFen = r.reply.fen;
      extra.lastMove = { from: r.reply.from, to: r.reply.to };
      show(r.reply.fen, extra.lastMove);
      feedback = { level: 'info', verdict: `${sideName(ex.color === 'w' ? 'b' : 'w')} spielt ${toGermanSan(r.reply.san)}. Wie geht es weiter?` };
      phase = 'move';
      board.enableInput(ex.color, onTrapMove);
      render();
    }, REPLY_DELAY_MS);
    return true;
  }

  // ---- quiz -----------------------------------------------------------------------------------

  function startQuiz() {
    phase = 'why';
    show(ex.fen, ex.lastMove, false);
    board.setShapes(ex.positionId ? shapesFor(index, ex.positionId) : []);
    board.disableInput();
    extra.choices = ex.options.map((o) => ({ ...o }));
    render();
  }

  // ---- shared actions -------------------------------------------------------------------------

  function undo() {
    if (solved) return;
    clearTimeout(timer);
    token++;
    preview.exit();
    if (ex.type === 'idea' || ex.type === 'why') {
      if (phase === 'wrong' || phase === 'why') {
        feedback = { level: 'info', verdict: 'Zurückgenommen', text: 'Für die Wertung zählt weiterhin dein erster Versuch.' };
        extra.played = null;
        phase = 'move';
        show(ex.fen, index.moveOf(ex.positionId));
        board.enableInput(ex.color, onBookMove);
        render();
      }
    } else if (ex.type === 'threat') {
      if (phase === 'wrong') {
        phase = 'select';
        board.setShapes([]);
        board.enableSquareSelect(onSquare);
        feedback = { level: 'info', verdict: 'Zurückgenommen', text: 'Versuche es noch einmal.' };
        render();
      }
    } else if (ex.type === 'trap') {
      if (phase === 'wrong') {
        show(extra.stepFen, extra.step === 0 ? ex.lastMove : extra.lastMove);
      } else if (extra.stack.length > 0) {
        const prev = extra.stack.pop();
        extra.step = prev.step;
        extra.stepFen = prev.fen;
        extra.lastMove = prev.lastMove;
        show(prev.fen, prev.lastMove);
      } else {
        return;
      }
      phase = 'move';
      feedback = { level: 'info', verdict: 'Zurückgenommen', text: 'Für die Wertung zählt weiterhin dein erster Versuch.' };
      board.enableInput(ex.color, onTrapMove);
      render();
    }
  }

  function hint() {
    if (solved || noHints) return;
    fail();
    if (ex.type === 'idea' || ex.type === 'why') {
      if (phase !== 'move') return;
      board.setContinuations(ex.answers.map((a, i) => ({ ...index.moveOf(a), kind: i === 0 ? 'hint' : 'alt' })));
      feedback = { level: 'warn', verdict: 'Tipp', text: 'Der Pfeil zeigt den gesuchten Zug. Spiele ihn auf dem Brett.' };
    } else if (ex.type === 'threat') {
      const from = ex.accept[0].slice(0, 2);
      board.flash([{ type: 'square', square: from, color: 'r' }]);
      feedback = { level: 'warn', verdict: 'Tipp', text: `Die markierte Figur auf ${from} ist es. Wohin will sie?` };
    } else if (ex.type === 'trap') {
      feedback = { level: 'warn', verdict: 'Tipp', text: ex.trap.hint };
    } else if (ex.type === 'quiz') {
      const wrong = extra.choices.find((c) => !c.correct && !c.picked);
      if (wrong) wrong.picked = true;
      feedback = { level: 'warn', verdict: 'Tipp', text: 'Eine falsche Antwort ist ausgegraut.' };
    }
    render();
  }

  function finish(verdict, text = null) {
    solved = true;
    phase = 'done';
    board.disableInput();
    board.disableSquareSelect();
    progress.record(ex.key, firstTry, Date.now());
    feedback = { level: firstTry ? 'good' : 'warn', verdict: firstTry ? verdict : `${verdict} (zählt als Wiederholung)`, text };
    if (extra.played) board.setShapes(shapesFor(index, extra.played));
    render();
  }

  // ---- rendering ------------------------------------------------------------------------------

  function promptBlock() {
    switch (ex.type) {
      case 'idea':
        return [
          h('p', {}, `Du spielst ${sideName(ex.color)}. Diese Beschreibung passt zum nächsten Theoriezug (der Zug selbst ist geschwärzt):`),
          h('blockquote', { class: 'idea-text' }, ex.prompt),
        ];
      case 'why': {
        const name = index.nameAt(ex.positionId);
        return [h('p', {}, `Du spielst ${sideName(ex.color)}${name ? ` in der Stellung „${name}“` : ''}. Welcher Zug ist hier Theorie? Danach fragt die App nach dem Grund.`)];
      }
      case 'threat':
        return [h('p', {}, `${sideName(ex.opponent)} hat gerade gezogen. Was würde ${sideName(ex.opponent)} spielen, wenn du jetzt nichts tust? Tippe die Figur an und dann ihr Zielfeld.`)];
      case 'trap': {
        const opp = ex.color === 'w' ? 'b' : 'w';
        return [
          h('h3', {}, ex.trap.title),
          h('p', {}, `${sideName(opp)} hat gerade ${moveLabel(plyOfFen(ex.fen) - 1, ex.lastSan)} gespielt. Das ist ein Fehler. Wie bestrafst du ihn?`),
          ex.userSteps > 1 ? h('p', { class: 'muted small' }, `Die Lösung besteht aus ${ex.userSteps} eigenen Zügen.`) : null,
        ];
      }
      case 'quiz':
        return [h('p', { class: 'question' }, ex.quiz.question)];
      default:
        return [];
    }
  }

  function choicesBlock() {
    if (!extra.choices || (ex.type === 'why' && phase !== 'why' && phase !== 'done')) return null;
    const title = ex.type === 'why' ? h('p', { class: 'question' }, `Warum ${moveTitle(index, extra.played)}?`) : null;
    return h('div', {}, title, h('div', { class: 'choices' }, extra.choices.map((c) => h('button', {
      class: `choice ${c.picked || solved ? (c.correct ? 'right' : 'wrong') : ''}`,
      disabled: solved || c.picked,
      onclick: () => (ex.type === 'quiz' ? chooseQuiz(c) : chooseWhy(c)),
    }, c.text))));
  }

  function chooseQuiz(choice) {
    if (solved || choice.picked) return;
    choice.picked = true;
    if (choice.correct) {
      finish('Richtig!');
      return;
    }
    fail();
    feedback = { level: 'bad', verdict: 'Nicht ganz', text: 'Versuche es noch einmal.' };
    render();
  }

  function solutionBlock() {
    if (!solved) return null;
    const parts = [];
    if (ex.type === 'idea' || ex.type === 'why') {
      const id = extra.played;
      parts.push(h('h3', {}, moveTitle(index, id), index.node(id).name ? ` · ${index.node(id).name}` : ''),
        richParagraphs(index.node(id).text, (p) => segmentsFor(index, id, p), handlers), principleChips(index.node(id).text, { newTab: true }));
    } else if (ex.type === 'threat') {
      const line = lineFrom(extra.nullFen, ex.line, { idea: true });
      const pawns = (ex.gain / 100).toFixed(1).replace('.', ',');
      const answer = index.children(ex.positionId)[0];
      parts.push(
        h('p', {}, `Wenn du nichts tust, folgt ${line.raw}. Laut Stockfish brächte das ${sideName(ex.opponent)} etwa ${pawns} Bauerneinheiten ein.`),
        h('div', { class: 'row' }, h('button', { onclick: (e) => handlers.line(line, e.currentTarget) }, '▶ Drohung vorspielen')),
      );
      if (answer) {
        parts.push(h('p', {}, h('b', {}, `Die Theorie antwortet mit ${moveTitle(index, answer)}: `),
          richInline(segmentsFor(index, answer, firstSentence(index.node(answer).text)), handlers)));
      }
    } else if (ex.type === 'trap') {
      const line = lineFrom(ex.fen, ex.trap.line);
      parts.push(
        ex.trap.text.split(/\n\s*\n/).map((p) => h('p', {}, richInline(segmentsForPosition(ex.fen, p), handlers))),
        h('div', { class: 'row' }, h('button', { onclick: (e) => handlers.line(line, e.currentTarget) }, `▶ Lösung ansehen: ${line.raw}`)),
        principleChips(ex.trap.text, { newTab: true }),
      );
    } else if (ex.type === 'quiz') {
      parts.push(h('p', {}, richInline(segmentsForPosition(ex.fen, ex.quiz.explanation), handlers)), principleChips(ex.quiz.explanation, { newTab: true }));
    }
    return h('section', { class: 'solution' }, parts,
      h('div', { class: 'row' },
        h('button', { class: 'primary', onclick: () => onFinish(firstTry) }, 'Weiter ▶'),
        h('a', { class: 'btn', href: href('sandbox', { fen }), target: '_blank', rel: 'noopener' }, '🧪 In der Sandbox ausprobieren'),
      ));
  }

  function render() {
    if (destroyed || !ex) return;
    undoBtn.disabled = solved || !canUndo();
    hintBtn.disabled = solved;
    status.textContent = solved ? '' : phase === 'select' ? 'Figur antippen, dann Zielfeld' : phase === 'move' ? 'Du bist am Zug' : phase === 'wrong' ? 'Mit ↶ zurücknehmen' : '';
    setChildren(card,
      h('article', { class: `card exercise type-${ex.type}` },
        h('div', { class: 'ex-type' }, TITLES[ex.type]),
        promptBlock(),
        choicesBlock(),
        feedback ? h('div', { class: `feedback-inline ${feedback.level}` },
          h('b', {}, feedback.verdict), feedback.text ? h('span', {}, ` ${feedback.text}`) : null,
          feedback.pending ? h('span', { class: 'spinner' }) : null) : null,
        solutionBlock(),
      ));
  }

  function canUndo() {
    if (ex.type === 'quiz') return false;
    if (ex.type === 'trap') return phase === 'wrong' || (phase === 'move' && extra.stack.length > 0);
    return phase === 'wrong' || phase === 'why';
  }

  return {
    play,
    destroy() {
      destroyed = true;
      clearTimeout(timer);
    },
  };
}
