// Learning path: per opening and colour four stages, each a short lesson of exercises.
import { isClearThreat, ideaExercise, whyExercise, mainLineDecisions, threatExercise, trapExercise, quizExercise, shuffle } from './exercises.js';
import { userPositions } from './trainer.js';

export const STAGES = [
  { id: 'idee', title: 'Idee und Plan', pass: 0.75, text: 'Worum geht es in der Eröffnung? Erst lesen, dann Fragen zu Plänen und Ideen.' },
  { id: 'haupt', title: 'Hauptvariante', pass: 0.7, text: 'Die Hauptvariante Zug für Zug: Du bekommst die Idee eines Zuges und findest ihn auf dem Brett.' },
  { id: 'varianten', title: 'Varianten und Fallen', pass: 0.7, text: 'Nebenvarianten mit Begründung, gegnerische Drohungen erkennen und Fehler des Gegners bestrafen.' },
  { id: 'pruefung', title: 'Prüfung', pass: 0.8, noHints: true, text: 'Zehn gemischte Aufgaben ohne Tipps. Bestanden ab 80 Prozent.' },
];

const MAX = 10;
const XP_PER_CORRECT = 10;
const XP_PASS_BONUS = 20;

/** Picks n items, highest priority first, ties broken randomly. */
function pick(items, n, prio, rng) {
  return shuffle(items, rng)
    .map((item, i) => ({ item, p: prio(item), i }))
    .sort((a, b) => b.p - a.p || a.i - b.i)
    .slice(0, n)
    .map((x) => x.item);
}

/** Interleaves lists round-robin so types alternate. */
function interleave(lists) {
  const out = [];
  for (let i = 0; lists.some((l) => i < l.length); i++) lists.forEach((l) => { if (i < l.length) out.push(l[i]); });
  return out;
}

function sources({ index, openingId, color, data, rng }) {
  const within = (id) => index.isWithin(id, openingId);
  const decisions = userPositions(index, openingId, color).filter(within);
  const mainChildren = new Set(mainLineDecisions(index, openingId, color).map((d) => d.childId));
  return {
    why: decisions.map((id) => whyExercise(index, id, index.children(id))),
    sideIdeas: decisions.flatMap((id) => index.children(id)).filter((c) => !mainChildren.has(c)).map((c) => ideaExercise(index, c)),
    threats: Object.entries(data.threats ?? {})
      .filter(([id, t]) => index.has(id) && within(id) && index.turn(id) === color && isClearThreat(t))
      .map(([id, t]) => threatExercise(index, id, t)),
    traps: (data.traps ?? []).filter((t) => t.opening === openingId && t.color === color).map(trapExercise),
    quiz: (data.quiz ?? []).filter((q) => q.opening === openingId && (!q.side || q.side === color)).map((q) => quizExercise(index, q, rng)),
  };
}

/**
 * Builds the exercise list for one stage. priorityOf(key) → urgency (spaced repetition),
 * default 1 for everything.
 */
export function buildLesson({ index, openingId, color, stage, data = {}, rng = Math.random, priorityOf = () => 1 }) {
  const src = sources({ index, openingId, color, data, rng });
  const prio = (ex) => priorityOf(ex.key);
  const main = mainLineDecisions(index, openingId, color).map((d) => ideaExercise(index, d.childId));
  switch (stage) {
    case 'idee': {
      const quiz = pick(src.quiz, 5, prio, rng);
      return quiz.length >= 3 ? quiz : [...quiz, ...main.slice(0, 3 - quiz.length)];
    }
    case 'haupt':
      return main.slice(-12);
    case 'varianten':
      return interleave([pick(src.why, 5, prio, rng), pick(src.threats, 3, prio, rng), pick(src.traps, 2, prio, rng)]).slice(0, MAX);
    case 'pruefung':
      return shuffle([
        ...pick(src.why, 4, prio, rng),
        ...pick(src.sideIdeas.length ? src.sideIdeas : main, 2, prio, rng),
        ...pick(src.threats, 2, prio, rng),
        ...pick(src.traps, 1, prio, rng),
        ...pick(src.quiz, 1, prio, rng),
      ], rng).slice(0, MAX);
    default:
      throw new Error(`Unbekannte Stufe: ${stage}`);
  }
}

/** results: { [stageId]: { done, best } } → [{ ...stage, unlocked, done, best }] */
export function stageStates(results) {
  let prevDone = true;
  return STAGES.map((s) => {
    const r = results[s.id] ?? {};
    const state = { ...s, unlocked: prevDone, done: Boolean(r.done), best: r.best ?? null };
    prevDone = state.done;
    return state;
  });
}

/** firstTry: booleans per exercise (first attempt correct?). */
export function lessonScore(stageId, firstTry) {
  const stage = STAGES.find((s) => s.id === stageId);
  const correct = firstTry.filter(Boolean).length;
  const score = firstTry.length ? correct / firstTry.length : 0;
  const passed = score >= stage.pass;
  return { score, passed, xp: correct * XP_PER_CORRECT + (passed ? XP_PASS_BONUS : 0) };
}
