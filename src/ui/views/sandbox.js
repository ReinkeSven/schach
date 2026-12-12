// Sandbox: free analysis board. Both sides can be moved, every move can be taken back,
// Stockfish shows the best lines live, "Was droht?" shows the opponent's threat, and as long
// as the moves follow the opening tree the explanations are shown.
import { h, setChildren } from '../dom.js';
import { createBoard } from '../board.js';
import { createPreview } from '../preview.js';
import { createChipHandlers } from '../chip-handlers.js';
import { richParagraphs } from '../richtext.js';
import { moveTitle, legend, sideName } from '../components.js';
import { createHistory, pushMove, goTo, currentFen, lastMove, bookStatus } from '../../core/sandbox.js';
import { nullMoveFen } from '../../core/threats.js';
import { segmentsFor } from '../../core/annotations.js';
import { formatScore, scoreToCp } from '../../core/evaluation.js';
import { formatLine, moveLabel, toGermanSan, uciToMove } from '../../core/notation.js';
import { plyOfFen } from '../../core/exercises.js';
import { href } from '../../core/router.js';
import { ROOT_ID } from '../../core/tree.js';

const DEPTH = 14;
const LINES = 3;
const DEBOUNCE_MS = 250;

const negate = (s) => ('mate' in s ? { mate: -s.mate } : { cp: -s.cp });

/** Converts UCI moves to German SAN from a position (stops at the first illegal move). */
function uciLineToSan(chessFrom, fen, ucis, max = 8) {
  const c = chessFrom(fen);
  const out = [];
  for (const u of ucis.slice(0, max)) {
    try { out.push(c.move(uciToMove(u)).san); } catch { break; }
  }
  return out;
}

export function sandboxView(root, ctx, params) {
  const { index, engine, progress } = ctx;
  let hist;
  if (params.fen) {
    try {
      ctx.chessFrom(params.fen);
      hist = createHistory(params.fen, null);
    } catch {
      hist = null;
    }
  }
  if (!hist) {
    const id = params.id !== undefined && index.has(params.id) ? params.id : ROOT_ID;
    hist = createHistory(index.fen(id), id);
  }
  let analysing = progress.setting('sandboxEngine', true);
  let lines = null; // { fen, lines }
  let threat = null; // { fen, san, line, text } | { fen, none: true }
  let running = false;
  let debounce = null;
  let destroyed = false;

  const boardEl = h('div', { class: 'board' });
  const previewBar = h('div', { class: 'preview-bar', hidden: true });
  const status = h('div', { class: 'status', 'aria-live': 'polite' });
  const evalBar = h('div', { class: 'evalbar', title: 'Bewertung aus Sicht von Weiß' }, h('span', {}));
  const info = h('div', { class: 'info-col' });
  const btn = (label, title, onclick) => h('button', { class: 'icon-btn', title, 'aria-label': title, onclick }, label);
  const controls = h('div', { class: 'controls' },
    btn('⏮', 'Zum Anfang', () => nav(0)),
    btn('◀', 'Zug zurück', () => nav(hist.cursor - 1)),
    btn('▶', 'Zug vor', () => nav(hist.cursor + 1)),
    btn('⏭', 'Zum Ende', () => nav(hist.moves.length)),
    btn('⇅', 'Brett drehen', () => board.setOrientation(board.orientation() === 'w' ? 'b' : 'w')),
  );

  setChildren(root, h('div', { class: 'study' },
    h('div', { class: 'board-col' }, evalBar, h('div', { class: 'board-wrap' }, boardEl), previewBar, controls, status, legend()),
    info,
  ));

  const openingId = hist.startId !== null ? index.openingAt(hist.startId) : null;
  const orientation = hist.startId !== null ? (openingId ? index.node(openingId).side ?? 'w' : 'w') : hist.startFen.split(' ')[1];
  const board = createBoard(boardEl, { fen: currentFen(hist), orientation });
  const preview = createPreview({
    board,
    bar: previewBar,
    onStart: () => { board.disableInput(); controls.hidden = true; },
    onExit: () => { controls.hidden = false; update(); },
  });
  const handlers = createChipHandlers({ board, boardEl, preview, orientation: () => board.orientation() });

  function nav(n) {
    preview.exit();
    hist = goTo(hist, n);
    update();
  }

  function onMove(from, to, promotion) {
    const next = pushMove(hist, { from, to, promotion });
    if (!next) return false;
    hist = next;
    queueMicrotask(update);
    return true;
  }

  function play(move) {
    const next = pushMove(hist, move);
    if (next) { hist = next; update(); }
  }

  function gameOver(fen) {
    const c = ctx.chessFrom(fen);
    if (c.isCheckmate()) return `Matt. ${sideName(c.turn() === 'w' ? 'b' : 'w')} hat gewonnen.`;
    if (c.isStalemate()) return 'Patt.';
    if (c.isDraw()) return 'Remis.';
    return null;
  }

  function update() {
    if (destroyed || preview.active()) return;
    const fen = currentFen(hist);
    board.setFen(fen);
    board.showLastMove(lastMove(hist));
    board.setContinuations([]);
    const over = gameOver(fen);
    if (over) board.disableInput();
    else board.enableInput(fen.split(' ')[1], onMove);
    status.textContent = over ?? `${sideName(fen.split(' ')[1])} ist am Zug`;
    if (threat && threat.fen !== fen) threat = null;
    drawShapes();
    root.dataset.fen = fen; // state hook for end-to-end tests
    history.replaceState(null, '', hist.startId !== null && hist.cursor === 0 ? href('sandbox', { id: hist.startId }) : href('sandbox', { fen }));
    render();
    scheduleAnalysis();
  }

  function drawShapes() {
    const fen = currentFen(hist);
    const shapes = [];
    if (lines?.fen === fen && lines.lines[0]?.pv[0]) {
      const m = uciToMove(lines.lines[0].pv[0]);
      shapes.push({ type: 'arrow', from: m.from, to: m.to, color: 'b' });
    }
    if (threat?.fen === fen && threat.move) shapes.push({ type: 'arrow', ...threat.move, color: 'r' });
    board.setShapes(shapes);
  }

  function scheduleAnalysis() {
    clearTimeout(debounce);
    if (!analysing) return;
    debounce = setTimeout(runAnalysis, DEBOUNCE_MS);
  }

  async function runAnalysis() {
    const fen = currentFen(hist);
    if (running || lines?.fen === fen || gameOver(fen)) return;
    running = true;
    try {
      const res = await engine.analyseLines(fen, { depth: DEPTH, multipv: LINES });
      if (destroyed) return;
      lines = { fen, lines: res };
    } catch {
      lines = { fen, lines: [], error: true };
    } finally {
      running = false;
    }
    if (destroyed) return;
    if (currentFen(hist) === fen) { drawShapes(); render(); } else runAnalysis();
  }

  async function showThreat() {
    const fen = currentFen(hist);
    const nfen = nullMoveFen(fen);
    if (!nfen) {
      threat = { fen, text: 'Du stehst im Schach. Erst das Schach parieren.' };
      render();
      return;
    }
    threat = { fen, pending: true };
    render();
    try {
      const [real, nul] = await Promise.all([engine.analyse(fen, { depth: 12 }), engine.analyse(nfen, { depth: 12 })]);
      if (destroyed || currentFen(hist) !== fen) return;
      const gain = scoreToCp(real.score) + scoreToCp(nul.score);
      const opp = nfen.split(' ')[1];
      const san = uciLineToSan(ctx.chessFrom, nfen, nul.pv, 5);
      if (!san.length || gain < 80) {
        threat = { fen, text: `${sideName(opp)} droht gerade nichts Konkretes. Du hast freie Hand für deinen Plan.` };
      } else {
        const pawns = (Math.min(gain, 2000) / 100).toFixed(1).replace('.', ',');
        threat = {
          fen,
          move: uciToMove(nul.pv[0]),
          line: { type: 'line', raw: formatLine(san, plyOfFen(nfen)), startFen: nfen, moves: lineMoves(nfen, san), idea: true },
          text: `${sideName(opp)} droht ${toGermanSan(san[0])}. Ohne Gegenmaßnahme brächte das laut Stockfish etwa ${pawns} Bauerneinheiten.`,
        };
      }
    } catch {
      threat = { fen, text: 'Die Engine ist gerade nicht verfügbar.' };
    }
    drawShapes();
    render();
  }

  function lineMoves(startFen, sans) {
    const c = ctx.chessFrom(startFen);
    return sans.map((s) => { const m = c.move(s); return { from: m.from, to: m.to, fen: c.fen() }; });
  }

  function moveListBlock() {
    if (hist.moves.length === 0) return h('div', { class: 'moves muted' }, 'Noch keine Züge. Ziehe für beide Seiten auf dem Brett.');
    const startPly = plyOfFen(hist.startFen);
    return h('div', { class: 'moves', 'aria-label': 'Zugfolge' }, hist.moves.map((m, i) => {
      const ply = startPly + i;
      const label = ply % 2 === 0 || i === 0 ? moveLabel(ply, m.san) : toGermanSan(m.san);
      return h('button', { class: i + 1 === hist.cursor ? 'current' : i >= hist.cursor ? 'future' : '', onclick: () => nav(i + 1) }, label);
    }));
  }

  function bookBlock() {
    const st = bookStatus(index, hist);
    if (!st) return null;
    if (st.leftAt !== null) {
      const m = hist.moves[st.leftAt];
      return h('section', { class: 'card feedback warn' },
        h('div', { class: 'verdict' }, `Abseits der Theorie seit ${moveLabel(plyOfFen(hist.startFen) + st.leftAt, m.san)}`),
        h('p', {}, `Die letzte Buchstellung war ${st.id === ROOT_ID ? 'die Grundstellung' : `nach ${moveTitle(index, st.id)}`}${index.nameAt(st.id) ? ` (${index.nameAt(st.id)})` : ''}. Die Engine-Bewertung zeigt dir, ob deine Abweichung spielbar ist.`),
        h('div', { class: 'row' }, h('button', { onclick: () => nav(st.leftAt) }, '↩ Zur letzten Theoriestellung')),
      );
    }
    const node = index.node(st.id);
    const kids = index.children(st.id);
    return h('section', { class: 'card' },
      h('div', { class: 'crumb' }, index.nameAt(st.id) ?? 'Theorie'),
      h('h3', {}, st.id === ROOT_ID ? 'Grundstellung' : moveTitle(index, st.id)),
      st.id === ROOT_ID ? null : richParagraphs(node.text, (p) => segmentsFor(index, st.id, p), handlers),
      kids.length ? h('div', { class: 'row' }, h('span', { class: 'muted small' }, 'Theoriezüge:'),
        kids.map((k) => h('button', { class: 'chip-btn', onclick: () => play(index.moveOf(k)) }, moveTitle(index, k)))) : h('p', { class: 'muted small' }, 'Hier endet die Theorie in dieser App.'),
    );
  }

  function engineBlock() {
    const fen = currentFen(hist);
    const turn = fen.split(' ')[1];
    const toggle = h('button', { 'aria-pressed': String(analysing), onclick: () => { analysing = !analysing; progress.setSetting('sandboxEngine', analysing); if (!analysing) { lines = null; drawShapes(); } update(); } },
      analysing ? '⏸ Analyse aus' : '▶ Analyse an');
    let body;
    if (!analysing) body = h('p', { class: 'muted' }, 'Die Analyse ist ausgeschaltet. So kannst du erst selbst nachdenken.');
    else if (lines?.fen !== fen) body = h('p', { class: 'muted' }, 'Stockfish rechnet', h('span', { class: 'spinner' }));
    else if (lines.error) body = h('p', { class: 'muted' }, 'Die Engine konnte nicht geladen werden.');
    else {
      body = h('ol', { class: 'pv-list' }, lines.lines.map((l) => {
        const white = turn === 'w' ? l.score : negate(l.score);
        const san = uciLineToSan(ctx.chessFrom, fen, l.pv);
        return h('li', {},
          h('button', { class: 'pv', onclick: () => play(uciToMove(l.pv[0])), title: 'Ersten Zug ausführen' },
            h('b', { class: 'pv-score' }, formatScore(white)), ' ', formatLine(san, plyOfFen(fen))));
      }));
    }
    const white = lines?.fen === fen && lines.lines[0] ? (turn === 'w' ? lines.lines[0].score : negate(lines.lines[0].score)) : null;
    const cp = white ? Math.max(-1500, Math.min(1500, scoreToCp(white))) : 0;
    evalBar.firstChild.style.width = `${50 + 50 * (2 / (1 + Math.exp(-cp / 250)) - 1)}%`;
    evalBar.hidden = !analysing;
    return h('section', { class: 'card' },
      h('div', { class: 'row' }, h('h3', { style: { margin: 0 } }, 'Stockfish'), h('span', { class: 'spacer' }), toggle),
      body,
      h('p', { class: 'muted small' }, 'Bewertung aus Sicht von Weiß, 1,00 entspricht etwa einem Bauern. Antippen spielt den ersten Zug der Variante.'),
    );
  }

  function threatBlock() {
    const fen = currentFen(hist);
    const t = threat?.fen === fen ? threat : null;
    return h('section', { class: 'card' },
      h('div', { class: 'row' },
        h('button', { onclick: showThreat }, '⚠ Was droht?'),
        h('a', { class: 'btn', href: href('play', { color: fen.split(' ')[1], fen }) }, '♟ Ab hier gegen Stockfish'),
      ),
      t?.pending ? h('p', { class: 'muted' }, 'Stockfish sucht die Drohung', h('span', { class: 'spinner' })) : null,
      t?.text ? h('p', {}, t.text) : null,
      t?.line ? h('div', { class: 'row' }, h('button', { onclick: (e) => handlers.line(t.line, e.currentTarget) }, `▶ Drohung vorspielen: ${t.line.raw}`)) : null,
    );
  }

  function fenBlock() {
    const fen = currentFen(hist);
    const input = h('input', { type: 'text', value: fen, 'aria-label': 'FEN', spellcheck: 'false', class: 'fen-input' });
    const msg = h('span', { class: 'muted small' });
    return h('details', { class: 'card' },
      h('summary', {}, 'Stellung als FEN kopieren oder laden'),
      h('div', { class: 'row' }, input,
        h('button', { onclick: () => { navigator.clipboard?.writeText(fen).then(() => { msg.textContent = 'Kopiert.'; }, () => { input.select(); }); } }, 'Kopieren'),
        h('button', { onclick: () => {
          try {
            ctx.chessFrom(input.value.trim());
            hist = createHistory(input.value.trim(), null);
            lines = null;
            threat = null;
            update();
          } catch {
            msg.textContent = 'Ungültige FEN.';
          }
        } }, 'Laden')),
      msg,
    );
  }

  function render() {
    setChildren(info,
      h('div', { class: 'crumb' }, 'Sandbox: frei ziehen, zurücknehmen, analysieren'),
      moveListBlock(),
      bookBlock(),
      engineBlock(),
      threatBlock(),
      fenBlock(),
      h('div', { class: 'row' },
        h('button', { onclick: () => { hist = createHistory(index.fen(ROOT_ID), ROOT_ID); lines = null; threat = null; update(); } }, '⟲ Neue Partie'),
      ),
    );
  }

  const onKey = (e) => {
    if (e.target.closest?.('input, textarea')) return;
    if (e.key === 'ArrowLeft') nav(hist.cursor - 1);
    else if (e.key === 'ArrowRight') nav(hist.cursor + 1);
  };
  window.addEventListener('keydown', onKey);

  update();
  return () => {
    destroyed = true;
    clearTimeout(debounce);
    window.removeEventListener('keydown', onKey);
    preview.destroy();
    board.destroy();
  };
}
