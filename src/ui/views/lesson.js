// One lesson of the learning path: optional reading, then a sequence of exercises.
import { h, setChildren } from '../dom.js';
import { createBoard } from '../board.js';
import { createPreview } from '../preview.js';
import { createChipHandlers } from '../chip-handlers.js';
import { richParagraphs } from '../richtext.js';
import { legend, sideName } from '../components.js';
import { planDiagram } from '../plan-diagram.js';
import { createExercisePlayer } from '../exercise-player.js';
import { STAGES, buildLesson, lessonScore } from '../../core/lesson.js';
import { segmentsFor } from '../../core/annotations.js';
import { dayKey } from '../../core/gamify.js';
import { href } from '../../core/router.js';

export function lessonView(root, ctx, { id: openingId, color, stage }) {
  const { index, progress } = ctx;
  const stageDef = STAGES.find((s) => s.id === stage);
  if (!index.has(openingId) || !index.node(openingId).opening || !stageDef) {
    setChildren(root, h('p', {}, 'Unbekannte Lektion. ', h('a', { href: href('path') }, 'Zum Lernpfad')));
    return () => {};
  }
  const opening = index.node(openingId);
  const unit = `${openingId}|${color}`;
  const build = () => buildLesson({ index, openingId, color, stage, data: ctx.data, priorityOf: progress.priorityOf(Date.now()) });
  let exercises = build();
  let results = [];
  let pos = 0;

  const boardEl = h('div', { class: 'board' });
  const previewBar = h('div', { class: 'preview-bar', hidden: true });
  const controls = h('div', { class: 'controls' });
  const status = h('div', { class: 'status', 'aria-live': 'polite' });
  const head = h('div', {});
  const card = h('div', {});
  const info = h('div', { class: 'info-col' }, head, card);

  setChildren(root, h('div', { class: 'study' },
    h('div', { class: 'board-col' }, h('div', { class: 'board-wrap' }, boardEl), previewBar, controls, status, legend()),
    info,
  ));

  const board = createBoard(boardEl, { fen: index.fen(openingId), orientation: color });
  const preview = createPreview({
    board,
    bar: previewBar,
    onStart: () => { controls.hidden = true; },
    onExit: () => { controls.hidden = false; restoreBoard(); },
  });
  let restoreBoard = () => {};
  const handlers = createChipHandlers({ board, boardEl, preview, orientation: () => board.orientation() });
  const player = createExercisePlayer({
    ctx, board, preview, handlers, card, controls, status,
    noHints: Boolean(stageDef.noHints),
    onFinish: (ok) => { results.push(ok); pos++; next(); },
  });

  function header() {
    const done = results.length;
    const right = results.filter(Boolean).length;
    setChildren(head,
      h('div', { class: 'crumb' }, h('a', { href: href('path') }, 'Lernpfad'), ` · ${opening.name} als ${sideName(color)} · ${stageDef.title}`),
      h('div', { class: 'lesson-progress', role: 'progressbar', 'aria-valuemin': 0, 'aria-valuemax': exercises.length, 'aria-valuenow': done },
        exercises.map((_, i) => h('span', { class: i < done ? (results[i] ? 'ok' : 'miss') : i === pos ? 'now' : '' }))),
      h('div', { class: 'muted small' }, `Aufgabe ${Math.min(pos + 1, exercises.length)} von ${exercises.length} · ${right} auf Anhieb richtig`),
    );
  }

  function intro() {
    header();
    board.setFen(index.fen(openingId), false);
    restoreBoard = () => board.setFen(index.fen(openingId), false);
    const text = (t) => richParagraphs(t, (p) => segmentsFor(index, openingId, p, { deep: true }), handlers);
    const body = [h('h2', {}, stageDef.title), h('p', {}, stageDef.text)];
    if (stage === 'idee') {
      body.push(h('h3', { class: 'section-title' }, `Worum geht es in der ${opening.name}?`), ...text(opening.summary),
        h('h3', { class: 'section-title' }, 'Typische Pläne'),
        h('p', { class: 'muted small' }, 'Das Diagramm zeigt eine typische Stellung. Tippe die Pläne an, um ihre Pfeile zu sehen.'),
        planDiagram(index, openingId, { color }) ?? '',
        h('details', { class: 'plan' }, h('summary', {}, 'Alle Pläne ausführlich als Text'), ...text(opening.plan)));
    } else if (stage === 'haupt') {
      body.push(h('p', { class: 'muted' }, 'Tipp: Geh die Hauptvariante vorher einmal im Lernmodus durch.'),
        h('div', { class: 'row' }, h('a', { class: 'btn', href: href('learn', { id: openingId }) }, '📖 Hauptvariante ansehen')));
    } else if (stage === 'pruefung') {
      body.push(h('p', { class: 'muted' }, 'Es gibt keine Tipps. Zurücknehmen geht weiterhin, zählt aber nicht als erster Versuch.'));
    }
    body.push(h('p', { class: 'muted small' }, `${exercises.length} Aufgaben. Bei jeder Aufgabe kannst du Züge mit ↶ zurücknehmen; für die Wertung zählt der erste Versuch.`),
      h('div', { class: 'row' }, h('button', { class: 'primary', onclick: next }, 'Los geht’s ▶')));
    controls.hidden = true;
    setChildren(card, h('article', { class: 'card' }, body));
  }

  function next() {
    controls.hidden = false;
    header();
    if (pos >= exercises.length) { summary(); return; }
    const ex = exercises[pos];
    restoreBoard = () => board.setFen(ex.fen, false);
    player.play(ex);
    root.dataset.exercise = ex.key; // state hook for end-to-end tests
    window.scrollTo(0, 0);
  }

  function summary() {
    controls.hidden = true;
    status.textContent = '';
    board.disableInput();
    board.disableSquareSelect();
    board.clearAll();
    const result = lessonScore(stage, results);
    progress.recordLesson(unit, stage, result, dayKey(new Date()));
    const meta = progress.meta();
    const pct = Math.round(result.score * 100);
    const nextStage = STAGES[STAGES.indexOf(stageDef) + 1];
    root.dataset.exercise = 'summary';
    setChildren(card, h('article', { class: `card feedback ${result.passed ? 'good' : 'warn'}` },
      h('div', { class: 'verdict' }, result.passed ? `Bestanden: ${pct} %` : `${pct} %, zum Bestehen fehlen noch ${Math.round(stageDef.pass * 100) - pct} Prozentpunkte`),
      h('p', {}, `+${result.xp} XP · insgesamt ${meta.xp} XP · Serie: ${meta.streak ?? 1} ${meta.streak === 1 ? 'Tag' : 'Tage'}`),
      h('p', { class: 'muted' }, result.passed
        ? 'Aufgaben, die nicht auf Anhieb geklappt haben, kommen bei den nächsten Lektionen und im Training bevorzugt wieder.'
        : 'Kein Problem: Wiederhole die Lektion. Die Aufgaben werden neu gemischt, schwierige kommen bevorzugt.'),
      h('div', { class: 'row' },
        result.passed && nextStage
          ? h('a', { class: 'btn primary', href: href('lesson', { id: openingId, color, stage: nextStage.id }) }, `Weiter: ${nextStage.title} ▶`)
          : null,
        h('button', { class: result.passed ? '' : 'primary', onclick: () => { exercises = build(); results = []; pos = 0; intro(); } }, '↻ Lektion wiederholen'),
        h('a', { class: 'btn', href: href('path') }, 'Zum Lernpfad'),
      ),
    ));
  }

  if (exercises.length === 0) {
    setChildren(card, h('p', {}, 'Für diese Stufe gibt es noch keine Aufgaben.'));
  } else {
    intro();
  }
  return () => { player.destroy(); preview.destroy(); board.destroy(); };
}
