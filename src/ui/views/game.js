// "Partie mit Kommentar": play an opening against a book/Stockfish opponent; every move of
// both sides is evaluated by Stockfish and explained (rule-based, optionally by Claude).
import { h, setChildren } from '../dom.js';
import { createBoard } from '../board.js';
import { createPreview } from '../preview.js';
import { createChipHandlers } from '../chip-handlers.js';
import { legend, sideName } from '../components.js';
import { commentMove } from '../../core/commentary.js';
import { followBook, bookCandidates, trapMistake, pickMistake } from '../../core/opponent.js';
import { weightedPick } from '../../core/trainer.js';
import { askClaude, createKeyStore, createCommentCache, MODELS, DEFAULT_MODEL } from '../../core/llm.js';
import { lineFrom, plyOfFen } from '../../core/exercises.js';
import { formatScore, scoreToCp } from '../../core/evaluation.js';
import { moveLabel, toGermanSan, uciToMove, formatLine } from '../../core/notation.js';
import { href } from '../../core/router.js';
import { ROOT_ID } from '../../core/tree.js';

const DEPTH = 12;
const STRENGTH = [
  { label: 'Leicht', skill: 3, movetime: 200 },
  { label: 'Mittel', skill: 8, movetime: 400 },
  { label: 'Stark', skill: 15, movetime: 700 },
];
const LEVEL_TEXT = { buch: 'Theorie', gut: 'gut', ungenau: 'ungenau', fehler: 'Fehler', patzer: 'grober Fehler' };
const LEVEL_CLASS = { buch: 'buch', gut: 'good', ungenau: 'warn', fehler: 'bad', patzer: 'bad' };
const PRINCIPLE_LABEL = { zentrum: 'Zentrum', entwicklung: 'Entwicklung', koenigssicherheit: 'Königssicherheit', f7: 'Schwachpunkt f7', werte: 'Material', bauernstruktur: 'Bauernstruktur', taktik: 'Taktik' };
const OPPONENT_DELAY_MS = 450;
const MISTAKE_RATE = 0.25;

const negate = (s) => ('mate' in s ? { mate: -s.mate } : { cp: -s.cp });
const whiteScore = (fen, s) => (fen.split(' ')[1] === 'w' ? s : negate(s));

function safeStorage() {
  try { const s = window.localStorage; s.setItem('schach.t', '1'); s.removeItem('schach.t'); return s; } catch { return null; }
}

export function gameView(root, ctx, params) {
  const { index, engine, progress } = ctx;
  const storage = safeStorage();
  const keys = storage ? createKeyStore(storage) : { get: () => '', set: () => {}, clear: () => {} };
  const cache = storage ? createCommentCache(storage) : { get: () => undefined, set: () => {} };
  const openings = index.openings().filter((o) => !index.node(o.id).stub);

  let settings = {
    color: params.color ?? progress.setting('gameColor', 'w'),
    openingId: params.id !== undefined ? (params.id && index.has(params.id) ? params.id : '') : progress.setting('gameOpening', ''),
    strength: progress.setting('gameStrength', 1),
    mistakes: progress.setting('gameMistakes', true),
    autoClaude: progress.setting('gameAutoClaude', true),
    model: progress.setting('claudeModel', DEFAULT_MODEL),
  };
  let game = null; // chess.js instance
  let plies = []; // { san, from, to, fenBefore, fen, mover, isUser, kind, comment, llm }
  let cursor = 0; // number of plies shown (0 = start)
  let token = 0;
  let busy = false;
  let destroyed = false;
  let hintFor = null; // ply index whose punishment hint is shown
  const analyses = new Map(); // fen → Promise<{ score, pv }>

  const boardEl = h('div', { class: 'board' });
  const previewBar = h('div', { class: 'preview-bar', hidden: true });
  const status = h('div', { class: 'status', 'aria-live': 'polite' });
  const evalBar = h('div', { class: 'evalbar', title: 'Bewertung aus Sicht von Weiß' }, h('span', {}));
  const graph = h('div', { class: 'evalgraph' });
  const info = h('div', { class: 'info-col' });
  const btn = (label, title, onclick) => h('button', { class: 'icon-btn', title, 'aria-label': title, onclick }, label);
  const undoBtn = h('button', { onclick: takeBack, title: 'Deinen letzten Zug zurücknehmen' }, '↶ Zurück');
  const controls = h('div', { class: 'controls' },
    btn('◀', 'Zug davor ansehen', () => nav(cursor - 1)),
    btn('▶', 'Nächsten Zug ansehen', () => nav(cursor + 1)),
    undoBtn,
    btn('⇅', 'Brett drehen', () => board.setOrientation(board.orientation() === 'w' ? 'b' : 'w')),
    h('button', { onclick: () => { location.hash = href('sandbox', { fen: currentFen() }); } }, '🧪'),
  );

  setChildren(root, h('div', { class: 'study' },
    h('div', { class: 'board-col' }, evalBar, h('div', { class: 'board-wrap' }, boardEl), previewBar, controls, status, graph, legend()),
    info,
  ));
  const board = createBoard(boardEl, { fen: index.fen(ROOT_ID), orientation: settings.color });
  const preview = createPreview({
    board,
    bar: previewBar,
    onStart: () => { board.disableInput(); controls.hidden = true; },
    onExit: () => { controls.hidden = false; update(); },
  });
  const handlers = createChipHandlers({ board, boardEl, preview, orientation: () => board.orientation() });

  const sans = (n = plies.length) => plies.slice(0, n).map((p) => p.san);
  const currentFen = () => (cursor === 0 ? index.fen(ROOT_ID) : plies[cursor - 1].fen);
  const atEnd = () => cursor === plies.length;

  function analyse(fen) {
    if (!analyses.has(fen)) {
      const c = ctx.chessFrom(fen);
      const p = c.isGameOver()
        ? Promise.resolve({ score: c.isCheckmate() ? { mate: 0 } : { cp: 0 }, pv: [] })
        : engine.analyseLines(fen, { depth: DEPTH, multipv: 1 }).then((ls) => ({ score: ls[0]?.score ?? { cp: 0 }, pv: ls[0]?.pv ?? [] }));
      analyses.set(fen, p.catch((e) => { analyses.delete(fen); throw e; }));
    }
    return analyses.get(fen);
  }

  // ---- game flow ----------------------------------------------------------------------------

  function start() {
    token++;
    preview.exit();
    game = ctx.chessFrom(index.fen(ROOT_ID));
    plies = [];
    cursor = 0;
    hintFor = null;
    board.setOrientation(settings.color);
    analyse(game.fen()).then(() => { if (!destroyed) render(); }).catch(() => {});
    update();
    if (settings.color === 'b') scheduleOpponent();
  }

  function onUserMove(from, to, promotion) {
    if (busy || !atEnd() || game.turn() !== settings.color) return false;
    let m;
    const fenBefore = game.fen();
    try { m = game.move({ from, to, promotion: promotion ?? 'q' }); } catch { return false; }
    pushPly(m, fenBefore, true, 'user');
    queueMicrotask(() => {
      update();
      if (!game.isGameOver()) scheduleOpponent();
    });
    return true;
  }

  function pushPly(m, fenBefore, isUser, kind) {
    const ply = { san: m.san, from: m.from, to: m.to, fenBefore, fen: game.fen(), mover: m.color, isUser, kind, comment: null, llm: null };
    plies.push(ply);
    cursor = plies.length;
    commentPly(ply, plies.length - 1);
  }

  async function commentPly(ply, i) {
    const my = token;
    try {
      const [before, after] = await Promise.all([analyse(ply.fenBefore), analyse(ply.fen)]);
      if (destroyed || my !== token) return;
      const after1 = ctx.chessFrom(ply.fen);
      const bookBefore = followBook(index, sans(i));
      const bookAfter = followBook(index, sans(i + 1));
      const alternatives = bookBefore !== null ? index.children(bookBefore).map((k) => ({ san: k.split(' ').at(-1), text: index.node(k).text, name: index.node(k).name ?? null })) : [];
      const book = {
        isBook: bookAfter !== null,
        name: bookAfter !== null ? index.nameAt(bookAfter) : null,
        text: bookAfter !== null ? index.node(bookAfter).text : null,
        alternatives: bookAfter !== null ? [] : alternatives,
      };
      if (after1.isCheckmate()) {
        ply.comment = { level: 'gut', headline: `${moveLabel(plyOfFen(ply.fenBefore), ply.san)}: Schachmatt!`, sentences: [], principles: [], label: moveLabel(plyOfFen(ply.fenBefore), ply.san), refutation: { sans: [] }, best: null, loss: 0, evalAfter: { mate: 0 }, mover: ply.mover, fenBefore: ply.fenBefore };
      } else {
        const history = ctx.chessFrom(index.fen(ROOT_ID));
        sans(i).forEach((s) => history.move(s));
        ply.comment = commentMove({ fenBefore: ply.fenBefore, san: ply.san, before, after, history: history.history({ verbose: true }), book });
      }
      ply.book = { name: book.name, alternatives, playedText: book.text };
      render();
      maybeClaude(ply, i);
    } catch {
      if (destroyed || my !== token) return;
      ply.comment = { error: true };
      render();
    }
  }

  function scheduleOpponent() {
    busy = true;
    const my = token;
    update();
    setTimeout(() => { if (!destroyed && my === token) opponentMove(my); }, OPPONENT_DELAY_MS);
  }

  async function opponentMove(my) {
    const fenBefore = game.fen();
    const history = sans();
    const bookId = followBook(index, history);
    const cands = bookId !== null ? bookCandidates(index, bookId, settings.openingId || null) : [];
    let san = null;
    let kind = 'engine';
    try {
      const trap = settings.mistakes ? trapMistake(ctx.data.traps, history, settings.color) : null;
      if (trap && Math.random() < 0.5) { san = trap.san; kind = 'trap'; }
      else if (cands.length) {
        san = weightedPick(cands, cands.map((c) => index.node(c).w ?? 1), Math.random).split(' ').at(-1);
        kind = 'book';
      } else {
        let uci = null;
        if (settings.mistakes && Math.random() < MISTAKE_RATE) {
          const lines = await engine.analyseLines(fenBefore, { depth: 10, multipv: 4 });
          uci = pickMistake(lines);
          if (uci) kind = 'mistake';
        }
        if (!uci) uci = await engine.play(fenBefore, STRENGTH[settings.strength]);
        if (destroyed || my !== token) return;
        if (!uci) { busy = false; update(); return; }
        san = ctx.chessFrom(fenBefore).move(uciToMove(uci)).san;
      }
    } catch {
      if (destroyed || my !== token) return;
      busy = false;
      status.textContent = 'Die Engine konnte nicht geladen werden.';
      return;
    }
    if (destroyed || my !== token) return;
    const m = game.move(san);
    busy = false;
    pushPly(m, fenBefore, false, kind);
    update();
  }

  function takeBack() {
    const last = plies.map((p) => p.isUser).lastIndexOf(true);
    if (last < 0) return;
    token++;
    busy = false;
    preview.exit();
    plies = plies.slice(0, last);
    game = ctx.chessFrom(index.fen(ROOT_ID));
    sans().forEach((s) => game.move(s));
    cursor = plies.length;
    hintFor = null;
    update();
    // comments of the remaining plies may have been cancelled by the token change
    plies.forEach((p, i) => { if (!p.comment) commentPly(p, i); });
  }

  function nav(n) {
    preview.exit();
    cursor = Math.max(0, Math.min(plies.length, n));
    hintFor = null;
    update();
  }

  // ---- Claude ---------------------------------------------------------------------------------

  function shouldAutoClaude(ply) {
    const c = ply.comment;
    if (!settings.autoClaude || !keys.get() || !c || c.error) return false;
    if (ply.isUser) return c.level !== 'buch' && c.level !== 'gut';
    return c.level !== 'buch';
  }

  function maybeClaude(ply, i) { if (shouldAutoClaude(ply)) requestClaude(ply, i); }

  async function requestClaude(ply, i) {
    const cached = cache.get(ply.fenBefore, ply.san, settings.model);
    if (cached) { ply.llm = { text: cached }; render(); return; }
    ply.llm = { pending: true };
    render();
    try {
      const text = await askClaude({
        apiKey: keys.get(),
        model: settings.model,
        comment: ply.comment,
        ctx: {
          userColor: settings.color,
          isUser: ply.isUser,
          moves: formatLine(sans(i), 0),
          book: { name: ply.book?.name, alternatives: (ply.book?.alternatives ?? []).map((a) => ({ label: moveLabel(plyOfFen(ply.fenBefore), a.san), text: a.text })), playedText: ply.book?.playedText },
        },
      });
      cache.set(ply.fenBefore, ply.san, settings.model, text);
      ply.llm = { text };
    } catch (e) {
      ply.llm = { error: e.message };
    }
    if (!destroyed) render();
  }

  // ---- rendering ------------------------------------------------------------------------------

  function update() {
    if (destroyed || preview.active()) return;
    const fen = currentFen();
    board.setFen(fen);
    const p = plies[cursor - 1];
    board.showLastMove(p ? { from: p.from, to: p.to } : null);
    const shown = cursor > 0 ? plies[cursor - 1] : null;
    const shapes = [];
    if (shown && hintFor === cursor - 1) {
      analyse(shown.fen).then((a) => {
        if (destroyed || cursor - 1 !== hintFor || !a.pv[0]) return;
        const m = uciToMove(a.pv[0]);
        board.setShapes([{ type: 'arrow', from: m.from, to: m.to, color: 'g' }]);
      }).catch(() => {});
    }
    board.setShapes(shapes);
    const over = game?.isGameOver();
    if (game && atEnd() && !busy && !over && game.turn() === settings.color) board.enableInput(settings.color, onUserMove);
    else board.disableInput();
    undoBtn.disabled = !plies.some((x) => x.isUser);
    status.textContent = !game ? '' : over ? gameOverText() : !atEnd() ? 'Rückblick · ▶ führt weiter' : busy ? 'Gegner denkt nach' : game.turn() === settings.color ? 'Du bist am Zug' : '';
    root.dataset.plies = String(plies.length); // state hook for end-to-end tests
    render();
  }

  function gameOverText() {
    if (game.isCheckmate()) return game.turn() === settings.color ? 'Matt. Der Gegner hat gewonnen.' : 'Matt! Du hast gewonnen.';
    return 'Remis.';
  }

  function drawEval() {
    const fen = currentFen();
    analyses.get(fen)?.then((a) => {
      if (destroyed || currentFen() !== fen) return;
      const w = whiteScore(fen, a.score);
      const cp = Math.max(-1500, Math.min(1500, scoreToCp(w)));
      evalBar.firstChild.style.width = `${50 + 50 * (2 / (1 + Math.exp(-cp / 250)) - 1)}%`;
      evalBar.title = `Stockfish: ${formatScore(w)} aus Sicht von Weiß`;
    }).catch(() => {});
    // graph over all plies
    const W = 300;
    const H = 60;
    const pts = [];
    const marks = [];
    plies.forEach((p, i) => {
      const c = p.comment;
      if (!c || c.error) return;
      const w = whiteScore(p.fen, c.evalAfter);
      const v = Math.max(-600, Math.min(600, scoreToCp(w)));
      const x = plies.length > 1 ? (i / (plies.length - 1)) * W : W / 2;
      const y = H / 2 - (v / 600) * (H / 2 - 2);
      pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
      if (['fehler', 'patzer', 'ungenau'].includes(c.level)) marks.push({ x, y, cls: LEVEL_CLASS[c.level], i });
    });
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    svg.setAttribute('preserveAspectRatio', 'none');
    svg.setAttribute('aria-label', 'Bewertungsverlauf');
    const mid = document.createElementNS(ns, 'line');
    Object.entries({ x1: 0, x2: W, y1: H / 2, y2: H / 2, class: 'mid' }).forEach(([k, v]) => mid.setAttribute(k, v));
    svg.append(mid);
    if (pts.length > 1) {
      const pl = document.createElementNS(ns, 'polyline');
      pl.setAttribute('points', pts.join(' '));
      svg.append(pl);
    }
    for (const m of marks) {
      const c = document.createElementNS(ns, 'circle');
      Object.entries({ cx: m.x, cy: m.y, r: 3.5, class: m.cls }).forEach(([k, v]) => c.setAttribute(k, v));
      c.addEventListener('click', () => nav(m.i + 1));
      svg.append(c);
    }
    setChildren(graph, pts.length ? svg : h('span', { class: 'muted small' }, 'Bewertungsverlauf erscheint nach den ersten Zügen'));
  }

  function setupCard() {
    const sel = h('select', { 'aria-label': 'Eröffnung', onchange: (e) => { settings.openingId = e.target.value; progress.setSetting('gameOpening', settings.openingId); } },
      h('option', { value: '' }, 'Freie Partie (Gegner wählt aus der Theorie)'),
      openings.map((o) => h('option', { value: o.id, selected: o.id === settings.openingId }, o.name)));
    const seg = (items, current, onPick) => h('div', { class: 'seg', role: 'group' },
      items.map((label, i) => h('button', { 'aria-pressed': String(i === current), onclick: () => { onPick(i); render(); } }, label)));
    return h('details', { class: 'card setup', open: plies.length === 0 },
      h('summary', {}, plies.length ? 'Neue Partie / Einstellungen' : 'Partie einrichten'),
      h('div', { class: 'setup-grid' },
        h('label', {}, 'Du spielst'),
        seg(['Weiß', 'Schwarz'], settings.color === 'w' ? 0 : 1, (i) => { settings.color = i ? 'b' : 'w'; progress.setSetting('gameColor', settings.color); }),
        h('label', {}, 'Eröffnung'), sel,
        h('label', {}, 'Gegner'),
        seg(STRENGTH.map((s) => s.label), settings.strength, (i) => { settings.strength = i; progress.setSetting('gameStrength', i); }),
        h('label', {}, 'Klubfehler'),
        h('label', { class: 'check' }, h('input', { type: 'checkbox', checked: settings.mistakes, onchange: (e) => { settings.mistakes = e.target.checked; progress.setSetting('gameMistakes', settings.mistakes); } }),
          ' Gegner spielt ab und zu typische Fehler und Fallen, die du bestrafen kannst'),
      ),
      h('div', { class: 'row' }, h('button', { class: 'primary', onclick: start }, plies.length ? '↻ Neue Partie starten' : '▶ Partie starten')),
    );
  }

  function claudeSettings() {
    const has = Boolean(keys.get());
    const input = h('input', { type: 'password', class: 'fen-input', placeholder: 'API-Schlüssel (beginnt mit sk-ant-)', autocomplete: 'off', spellcheck: 'false' });
    const msg = h('span', { class: 'muted small' });
    return h('details', { class: 'card', id: 'claude-settings' },
      h('summary', {}, `🤖 Trainer-Kommentare mit Claude ${has ? '(eingerichtet)' : '(optional)'}`),
      h('p', { class: 'small' }, 'Claude formuliert aus den Stockfish-Fakten einen Trainerkommentar in ganzen Sätzen. Dafür brauchst du einen eigenen API-Schlüssel von console.anthropic.com. Kosten: mit Haiku etwa ein Zehntelcent pro Kommentar, bereits erzeugte Kommentare werden gespeichert und nicht erneut abgerechnet.'),
      h('p', { class: 'small muted' }, 'Der Schlüssel wird nur im Speicher dieses Browsers abgelegt und direkt an api.anthropic.com geschickt, nirgendwo sonst hin. Er ist nicht Teil der App oder des Repositorys. Wer Zugriff auf diesen Browser hat, könnte ihn auslesen, nutze daher am besten einen eigenen Schlüssel mit Ausgabenlimit.'),
      has
        ? h('div', { class: 'row' }, h('span', {}, '✓ Schlüssel gespeichert'), h('button', { class: 'danger', onclick: () => { keys.clear(); render(); } }, 'Schlüssel löschen'))
        : h('div', { class: 'row' }, input, h('button', { class: 'primary', onclick: () => { if (input.value.trim().length < 20) { msg.textContent = 'Das sieht nicht nach einem gültigen Schlüssel aus.'; return; } keys.set(input.value); render(); } }, 'Speichern'), msg),
      h('div', { class: 'row' },
        h('label', {}, 'Modell '),
        h('select', { onchange: (e) => { settings.model = e.target.value; progress.setSetting('claudeModel', settings.model); } },
          MODELS.map((m) => h('option', { value: m.id, selected: m.id === settings.model }, m.label))),
      ),
      h('label', { class: 'check' }, h('input', { type: 'checkbox', checked: settings.autoClaude, onchange: (e) => { settings.autoClaude = e.target.checked; progress.setSetting('gameAutoClaude', settings.autoClaude); } }),
        ' Automatisch kommentieren: deine Ungenauigkeiten und Fehler sowie Abweichungen des Gegners. Für alle anderen Züge gibt es einen Knopf.'),
    );
  }

  function moveListBlock() {
    if (!plies.length) return h('p', { class: 'muted' }, game ? 'Noch keine Züge.' : '');
    return h('div', { class: 'moves game-moves', 'aria-label': 'Zugfolge' }, plies.map((p, i) => {
      const lvl = p.comment?.level;
      return h('button', { class: `${i + 1 === cursor ? 'current' : ''} ${p.isUser ? 'mine' : ''}`, onclick: () => nav(i + 1), title: lvl ? LEVEL_TEXT[lvl] : '' },
        moveLabel(i, p.san), lvl ? h('i', { class: `dot ${LEVEL_CLASS[lvl]}`, 'aria-hidden': 'true' }) : null);
    }));
  }

  function summaryBlock() {
    const mine = plies.filter((p) => p.isUser && p.comment && !p.comment.error);
    if (mine.length < 2) return null;
    const count = (l) => mine.filter((p) => p.comment.level === l).length;
    return h('p', { class: 'muted small' }, `Deine Züge: ${count('buch')} Theorie, ${count('gut')} gut, ${count('ungenau')} ungenau, ${count('fehler')} Fehler, ${count('patzer')} grobe Fehler.`);
  }

  function commentCard() {
    if (cursor === 0) {
      return h('article', { class: 'card' }, h('h3', {}, 'So funktioniert es'),
        h('p', {}, 'Spiel deine Züge auf dem Brett. Der Gegner antwortet mit Theoriezügen, danach mit Stockfish. Nach jedem Zug, deinem und dem des Gegners, siehst du hier die Bewertung und eine Erklärung: warum der Zug gut oder schlecht ist, was Stockfish als Antwort zeigt und was die Theorie gespielt hätte.'),
        h('p', { class: 'muted small' }, 'Mit ◀ ▶ blätterst du durch die Partie, ↶ nimmt deinen letzten Zug zurück.'));
    }
    const p = plies[cursor - 1];
    const i = cursor - 1;
    const c = p.comment;
    const who = p.isUser ? 'Dein Zug' : `Zug des Gegners${p.kind === 'trap' || p.kind === 'mistake' ? ' (absichtlich schwach)' : ''}`;
    if (!c) return h('article', { class: 'card' }, h('div', { class: 'who' }, who), h('p', { class: 'muted' }, 'Stockfish bewertet den Zug', h('span', { class: 'spinner' })));
    if (c.error) return h('article', { class: 'card' }, h('div', { class: 'who' }, who), h('p', {}, 'Die Engine konnte den Zug nicht bewerten.'));
    const refLine = c.refutation?.sans?.length ? lineFrom(p.fen, c.refutation.sans) : null;
    const bestLine = c.best && c.level !== 'buch' && c.level !== 'gut' ? lineFrom(p.fenBefore, c.best.line.length ? c.best.line : [c.best.san]) : null;
    const bad = ['ungenau', 'fehler', 'patzer'].includes(c.level);
    const llm = p.llm;
    return h('article', { class: `card feedback ${LEVEL_CLASS[c.level] ?? ''} comment-card` },
      h('div', { class: 'who' }, who, p.book?.name ? ` · ${p.book.name}` : ''),
      h('div', { class: 'verdict' }, c.headline),
      c.sentences.map((s) => h('p', {}, s)),
      h('div', { class: 'row' },
        refLine && bad && p.isUser ? h('button', { onclick: (e) => handlers.line(refLine, e.currentTarget) }, `▶ Widerlegung: ${refLine.raw}`) : null,
        bestLine ? h('button', { onclick: (e) => handlers.line(bestLine, e.currentTarget) }, `▶ Besser: ${bestLine.raw}`) : null,
        !p.isUser && bad && i === plies.length - 1 && hintFor !== i
          ? h('button', { class: 'primary', onclick: () => { hintFor = i; update(); } }, '💡 Wie bestrafe ich das?') : null,
      ),
      !p.isUser && hintFor === i ? h('p', { class: 'small' }, 'Der grüne Pfeil zeigt die stärkste Antwort laut Stockfish. Überlege, warum sie funktioniert, bevor du sie spielst.') : null,
      c.principles?.length ? h('div', { class: 'principle-chips' }, h('span', { class: 'muted small' }, 'Prinzip:'),
        c.principles.slice(0, 3).map((id) => h('a', { href: href('principles', { chapter: id }), target: '_blank', rel: 'noopener' }, PRINCIPLE_LABEL[id]))) : null,
      h('div', { class: 'llm' },
        llm?.pending ? h('p', { class: 'muted' }, '🤖 Claude schreibt einen Kommentar', h('span', { class: 'spinner' })) : null,
        llm?.text ? h('blockquote', { class: 'idea-text llm-text' }, h('b', {}, '🤖 Trainer: '), llm.text) : null,
        llm?.error ? h('p', { class: 'small bad-text' }, `🤖 ${llm.error}`) : null,
        !llm?.pending && !llm?.text
          ? (keys.get()
            ? h('button', { onclick: () => requestClaude(p, i) }, llm?.error ? '🤖 Erneut versuchen' : '🤖 Trainer-Kommentar (Claude)')
            : h('button', { class: 'linklike', onclick: () => { const d = document.getElementById('claude-settings'); if (d) { d.open = true; d.scrollIntoView({ behavior: 'smooth' }); } } }, '🤖 Trainer-Kommentare mit Claude einrichten'))
          : null,
      ),
    );
  }

  function render() {
    if (destroyed) return;
    drawEval();
    setChildren(info,
      h('div', { class: 'crumb' }, 'Partie mit Kommentar'),
      game ? h('div', { class: 'row', style: { marginBottom: '0.4rem' } },
        h('b', {}, `Du spielst ${sideName(settings.color)}`),
        h('span', { class: 'muted small' }, settings.openingId ? index.node(settings.openingId).name : 'freie Partie'),
        h('span', { class: 'muted small' }, `Gegner: ${STRENGTH[settings.strength].label}`)) : null,
      moveListBlock(),
      summaryBlock(),
      game ? commentCard() : null,
      setupCard(),
      claudeSettings(),
    );
  }

  if (params.color) start();
  else render();
  return () => { destroyed = true; token++; preview.destroy(); board.destroy(); };
}

export { toGermanSan };
