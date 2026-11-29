// "Entdecken" and "Lernen": walk through the opening tree with explanations.
// In learn mode (focusId set) "Weiter" follows the path to the opening and then its main line.
import { h, setChildren } from '../dom.js';
import { createBoard } from '../board.js';
import { moveList, explanationCard, continuations, moveTitle } from '../components.js';
import { ROOT_ID } from '../../core/tree.js';
import { href } from '../../core/router.js';
import { formatScore, scoreToCp, classifyLoss } from '../../core/evaluation.js';
import { moveToUci, moveLabel } from '../../core/notation.js';
import { ANALYSIS_DEPTH } from '../config.js';

export function exploreView(root, ctx, { id: startId = ROOT_ID, focusId = null }) {
  const { index, engine } = ctx;
  let id = index.has(startId) ? startId : ROOT_ID;
  let offBook = null; // { san, fen, from, to }
  let showArrows = ctx.progress.setting('arrows', true);

  const boardEl = h('div', { class: 'board' });
  const status = h('div', { class: 'status', 'aria-live': 'polite' });
  const info = h('div', { class: 'info-col' });
  const btn = (label, title, onclick) => h('button', { class: 'icon-btn', title, 'aria-label': title, onclick }, label);
  const nextBtn = h('button', { class: 'primary', onclick: () => step(1) }, 'Weiter ▶');

  setChildren(root, h('div', { class: 'study' },
    h('div', { class: 'board-col' },
      h('div', { class: 'board-wrap' }, boardEl),
      h('div', { class: 'controls' },
        btn('⏮', 'Zur Grundstellung', () => go(ROOT_ID)),
        btn('◀', 'Zug zurück', () => step(-1)),
        nextBtn,
        btn('⇅', 'Brett drehen', () => board.setOrientation(board.orientation() === 'w' ? 'b' : 'w')),
        btn('➶', 'Pfeile ein/aus', () => { showArrows = !showArrows; ctx.progress.setSetting('arrows', showArrows); render(); }),
      ),
      status,
    ),
    info,
  ));

  const focusSide = focusId ? index.node(focusId).side : 'w';
  const board = createBoard(boardEl, { fen: index.fen(id), orientation: focusSide });

  function nextId() {
    if (focusId && !index.isWithin(id, focusId)) {
      const line = index.lineTo(focusId);
      if (index.isWithin(focusId, id)) return line[index.ply(id)];
    }
    return index.children(id)[0] ?? null;
  }

  function step(dir) {
    if (offBook) return leaveOffBook();
    if (dir < 0) { if (id !== ROOT_ID) go(index.parent(id)); return; }
    const next = nextId();
    if (next) go(next);
  }

  function go(newId) {
    offBook = null;
    id = newId;
    history.replaceState(null, '', focusId ? href('learn', { id: focusId }) : href('explore', { id }));
    render();
  }

  function leaveOffBook() {
    offBook = null;
    render();
  }

  function onBoardMove(from, to) {
    if (offBook) return false;
    const r = index.resolveMove(id, { from, to });
    if (!r) return false;
    if (r.childId) { queueMicrotask(() => go(r.childId)); return true; }
    offBook = { san: r.san, from, to };
    queueMicrotask(render);
    return true;
  }

  function render() {
    if (!offBook) board.setFen(index.fen(id));
    board.showLastMove(offBook ? { from: offBook.from, to: offBook.to } : index.moveOf(id));
    const kids = index.children(id);
    if (showArrows && !offBook) {
      board.showArrows(kids.slice(0, 4).map((k, i) => ({ ...index.moveOf(k), kind: i === 0 ? 'main' : 'alt' })));
    } else board.clearArrows();
    if (offBook) board.disableInput();
    else board.enableInput(index.turn(id), onBoardMove);
    nextBtn.disabled = !offBook && !nextId();
    status.textContent = offBook ? 'Abseits der Theorie' : `${index.turn(id) === 'w' ? 'Weiß' : 'Schwarz'} ist am Zug`;

    const name = index.nameAt(id);
    const parts = [];
    if (focusId) {
      const fNode = index.node(focusId);
      parts.push(h('div', { class: 'crumb' }, `Lernmodus: ${fNode.name}`));
      if (id === ROOT_ID) {
        parts.push(h('div', { class: 'card' },
          h('h2', {}, fNode.name),
          h('p', {}, fNode.summary),
          h('p', { class: 'muted small' }, 'Gehe mit "Weiter" Zug für Zug durch die Hauptvariante und lies zu jedem Zug die Erklärung. An Abzweigungen siehst du unten die anderen Möglichkeiten.'),
        ));
      }
    } else {
      parts.push(h('div', { class: 'crumb' }, name ? `Entdecken · ${name}` : 'Entdecken'));
    }
    parts.push(moveList(index, id, go));
    if (offBook) parts.push(offBookCard());
    else if (id !== ROOT_ID || !focusId) parts.push(explanationCard(index, id));
    if (!offBook) {
      parts.push(continuations(index, id, go, { title: kids.length > 1 ? 'Mögliche Fortsetzungen (erste = Hauptzug)' : 'Fortsetzung' }));
      if (kids.length === 0 && id !== ROOT_ID) parts.push(endCard());
    }
    setChildren(info, parts);
  }

  function offBookCard() {
    const evalLine = h('p', { class: 'muted' }, 'Bewertung wird berechnet', h('span', { class: 'spinner' }));
    const fromId = id;
    const move = { from: offBook.from, to: offBook.to };
    const bookKids = index.children(fromId);
    Promise.all([
      engine.evaluateMove(index.fen(fromId), moveToUci(move), { depth: ANALYSIS_DEPTH }),
      bookKids[0] ? engine.evaluateMove(index.fen(fromId), moveToUci(index.moveOf(bookKids[0])), { depth: ANALYSIS_DEPTH }) : null,
    ]).then(([mine, book]) => {
      if (id !== fromId || !offBook) return;
      const side = index.turn(fromId) === 'w' ? 'Weiß' : 'Schwarz';
      if (!book) {
        setChildren(evalLine, `Stockfish: ${formatScore(mine.score)} aus Sicht von ${side}.`);
        return;
      }
      const loss = Math.max(0, scoreToCp(book.score) - scoreToCp(mine.score));
      setChildren(evalLine,
        h('span', {}, classifyLoss(loss).text.replace(', nur eben nicht die Theorie, die hier trainiert wird', '')),
        h('br'),
        h('span', { class: 'small' }, `Stockfish aus Sicht von ${side}: dein Zug ${formatScore(mine.score)}, Hauptzug ${moveTitle(index, bookKids[0])} ${formatScore(book.score)} (1,00 entspricht etwa einem Bauern).`));
    }).catch(() => setChildren(evalLine, 'Die Engine konnte nicht geladen werden.'));

    const after = (() => {
      const c = ctx.chessFrom(index.fen(fromId));
      c.move({ from: offBook.from, to: offBook.to, promotion: 'q' });
      return c.fen();
    })();
    const userColor = index.turn(fromId) === 'w' ? 'w' : 'b';
    return h('article', { class: 'card feedback warn' },
      h('div', { class: 'verdict' }, `${moveLabel(index.ply(fromId), offBook.san)} ist nicht in der Datenbank`),
      h('p', {}, 'Dieser Zug gehört nicht zur hier behandelten Theorie. Das heißt nicht automatisch, dass er schlecht ist. Die Engine-Bewertung hilft beim Einordnen:'),
      evalLine,
      h('div', { class: 'row' },
        h('button', { onclick: leaveOffBook }, '↩ Zurück zur Theorie'),
        h('a', { class: 'btn', href: href('play', { color: userColor, fen: after }) }, '♟ Ab hier gegen Stockfish spielen'),
      ),
    );
  }

  function endCard() {
    const opening = index.openingAt(id);
    const userColor = index.turn(id) === 'w' ? 'w' : 'b';
    return h('section', { class: 'card' },
      h('h3', {}, 'Ende der Variante'),
      opening ? h('p', {}, 'Lies dir noch einmal die typischen Pläne durch und probiere sie dann gegen Stockfish aus.') : null,
      h('div', { class: 'row' },
        h('a', { class: 'btn', href: href('play', { color: userColor, fen: index.fen(id) }) }, '♟ Gegen Stockfish weiterspielen'),
        opening ? h('a', { class: 'btn primary', href: href('train', { id: opening, color: index.node(opening).side }) }, '🎯 Diese Eröffnung trainieren') : null,
      ),
    );
  }

  render();
  return () => board.destroy();
}
