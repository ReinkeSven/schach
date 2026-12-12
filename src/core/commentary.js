// Turns engine results and recognised motifs into a German commentary on one move:
// classification, headline, reasons, the refuting line and the better alternative.
import { Chess } from '../../vendor/chess.js';
import { detectMotifs, VALUE } from './motifs.js';
import { scoreToCp } from './evaluation.js';
import { moveLabel, toGermanSan, formatLine } from './notation.js';
import { firstSentences } from './text.js';

const NAME = { w: 'Weiß', b: 'Schwarz' };
const NOUN = { p: 'Bauer', n: 'Springer', b: 'Läufer', r: 'Turm', q: 'Dame', k: 'König' };
const ACC = { p: 'den Bauern', n: 'den Springer', b: 'den Läufer', r: 'den Turm', q: 'die Dame', k: 'den König' };
const INDEF_ACC = { p: 'einen Bauern', n: 'einen Springer', b: 'einen Läufer', r: 'einen Turm', q: 'die Dame', k: 'den König' };
const DAT = { p: 'dem Bauern', n: 'dem Springer', b: 'dem Läufer', r: 'dem Turm', q: 'der Dame', k: 'dem König' };
const NOM = (t) => (t === 'q' ? 'die Dame' : `der ${NOUN[t]}`);
const cap = (s) => s[0].toUpperCase() + s.slice(1);
const other = (c) => (c === 'w' ? 'b' : 'w');
const pawns = (cp) => (cp / 100).toFixed(1).replace('.', ',');
const plyOf = (fen) => { const [, t, , , , n] = fen.split(' '); return (Number(n) - 1) * 2 + (t === 'b' ? 1 : 0); };
const list = (xs) => (xs.length <= 1 ? xs.join('') : `${xs.slice(0, -1).join(', ')} und ${xs.at(-1)}`);

/** Centipawns the mover lost: before = eval of the position (mover to move), after = eval after the move (opponent to move). */
export function lossOf(beforeScore, afterScore) {
  return Math.max(0, scoreToCp(beforeScore) + scoreToCp(afterScore));
}

/** Winning chances in percent for an evaluation in centipawns (same curve as Lichess). */
const winPct = (cp) => 50 + 50 * (2 / (1 + Math.exp(-0.00368208 * Math.max(-2000, Math.min(2000, cp)))) - 1);
const LEVELS = [[4, 'gut'], [8.5, 'ungenau'], [20, 'fehler'], [Infinity, 'patzer']];

/**
 * Classification by the drop in winning chances, not raw centipawns: losing 0,7 pawns when
 * already 4 pawns up does not matter, losing 0,7 from equality does.
 */
export function levelFor(cpBefore, cpAfterForMover) {
  const drop = Math.max(0, winPct(cpBefore) - winPct(cpAfterForMover));
  return LEVELS.find(([max]) => drop < max)[1];
}
const LEVEL_WORD = { ungenau: 'ungenau', fehler: 'ein Fehler', patzer: 'ein grober Fehler' };

function sanLine(fen, ucis, max = 6) {
  const c = new Chess(fen);
  const out = [];
  for (const u of ucis.slice(0, max)) {
    try { out.push(c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] }).san); } catch { break; }
  }
  return out;
}

function materialText(f) {
  const lost = [...f.lost].sort((a, b) => VALUE[b] - VALUE[a]);
  const won = [...f.won].sort((a, b) => VALUE[b] - VALUE[a]);
  if (lost.length === 1 && lost[0] === 'r' && won.length === 1 && (won[0] === 'n' || won[0] === 'b')) return 'die Qualität (Turm gegen Leichtfigur)';
  const lostTxt = list(lost.map((t) => INDEF_ACC[t]));
  if (!won.length) return lostTxt || `Material (etwa ${-f.net} Bauern)`;
  return `${lostTxt} und bekommt nur ${list(won.map((t) => INDEF_ACC[t]))} dafür`;
}

const PRINCIPLE_OF = {
  fork: 'taktik', pin: 'taktik', discovered: 'taktik', hanging: 'taktik', mate: 'taktik', material: 'werte',
  queenHarassed: 'entwicklung', sameTwice: 'entwicklung', earlyQueen: 'entwicklung', developmentLag: 'entwicklung', develops: 'entwicklung',
  castlingLost: 'koenigssicherheit', kingWeakened: 'koenigssicherheit', castles: 'koenigssicherheit', f7: 'f7',
  structure: 'bauernstruktur', flankPawn: 'zentrum', centerPawn: 'zentrum',
};

/**
 * comment for the move `san` in `fenBefore`.
 *   before  engine result for fenBefore: { score (side to move), pv: [uci] }
 *   after   engine result for the position after the move: { score (opponent to move), pv }
 *   book    { isBook, name?, text?, alternatives: [{ san, text, name }] } (book moves in fenBefore)
 */
export function commentMove({ fenBefore, san, before, after, history = [], book = { isBook: false, alternatives: [] } }) {
  const c = new Chess(fenBefore);
  const me = c.turn();
  const opp = other(me);
  const ply = plyOf(fenBefore);
  const move = c.move(san);
  const fenAfter = c.fen();
  const label = moveLabel(ply, move.san);
  const loss = lossOf(before.score, after.score);
  const bestUci = before.pv?.[0] ?? null;
  const bestSan = bestUci ? sanLine(fenBefore, [bestUci], 1)[0] : null;
  const isBest = bestSan === move.san;
  const mateIn = 'mate' in after.score && after.score.mate > 0 ? after.score.mate : null;
  const facts = detectMotifs({ fenBefore, san: move.san, pv: after.pv ?? [], mateIn, history });
  const refSans = sanLine(fenAfter, after.pv ?? []);
  const refutation = { startFen: fenAfter, sans: refSans, text: refSans.length ? formatLine(refSans, ply + 1) : '' };
  const replyLabel = refSans[0] ? moveLabel(ply + 1, refSans[0]) : '';
  const bestLine = sanLine(fenBefore, before.pv ?? []);
  const alt = book.alternatives?.[0];
  const altLabels = (book.alternatives ?? []).map((a) => moveLabel(ply, a.san));

  const theoryText = () => `Die Theorie spielt hier ${altLabels[0]}${altLabels.length > 1 ? ` (seltener ${list(altLabels.slice(1))})` : ''}. ${firstSentences(alt.text, 1)}`;
  let level = book.isBook ? 'buch' : isBest ? 'gut' : levelFor(scoreToCp(before.score), -scoreToCp(after.score));
  if (mateIn && !book.isBook && !isBest) level = 'patzer';

  let headline;
  if (level === 'buch') headline = `${label} ist Theorie${book.name ? ` (${book.name})` : ''}.`;
  else if (level === 'gut') headline = isBest ? `${label} ist der beste Zug laut Stockfish.` : `${label} ist gut, laut Stockfish praktisch gleichwertig mit dem besten Zug.`;
  else headline = `${label} ist ${LEVEL_WORD[level]}: etwa ${pawns(Math.min(loss, 2000))} Bauerneinheiten schlechter als ${bestSan ? moveLabel(ply, bestSan) : 'der beste Zug'}.`;

  const sentences = [];
  const has = (id) => facts.find((f) => f.id === id);
  if (level === 'buch' || level === 'gut') {
    if (book.isBook && book.text) sentences.push(firstSentences(book.text, 2));
    const pos = [];
    if (has('castles')) pos.push(`${NAME[me]} bringt den König mit der Rochade in Sicherheit.`);
    if (has('develops')) pos.push(`${cap(NOM(has('develops').piece))} wird entwickelt.`);
    if (has('centerPawn')) pos.push(`Der Bauer kämpft um das Zentrum.`);
    if (!book.isBook) sentences.push(...pos.slice(0, 1));
    if (!book.isBook && has('earlyQueen')) sentences.push('Vorsicht trotzdem: Eine früh gezogene Dame kann mit Tempo angegriffen werden. Achte auf die nächsten gegnerischen Entwicklungszüge.');
    if (!book.isBook && alt) sentences.push(theoryText());
  } else {
    // 1. the concrete reason (tactics or material)
    const reasons = [];
    if (mateIn) reasons.push(`Danach setzt ${NAME[opp]} in ${mateIn} ${mateIn === 1 ? 'Zug' : 'Zügen'} matt: ${refutation.text}.`);
    const fork = has('fork');
    if (!mateIn && fork) reasons.push(`${NAME[opp]} antwortet mit ${replyLabel}: eine Gabel, ${NOM(fork.piece)} greift ${list(fork.targets.map((t) => ACC[t.piece]))} gleichzeitig an.`);
    const pin = has('pin');
    if (!mateIn && pin) reasons.push(`${replyLabel} fesselt ${ACC[pin.piece]} auf ${pin.pinned} an ${pin.to === 'k' ? 'den König' : 'die Dame'}.`);
    const disc = has('discovered');
    if (!mateIn && disc && !fork) reasons.push(`Nach ${replyLabel} öffnet sich eine Linie: ${NOM(disc.byPiece)} auf ${disc.by} greift ${ACC[disc.targetPiece]} an (Abzug).`);
    const hang = has('hanging');
    if (!mateIn && hang && !fork) reasons.push(`${cap(NOM(hang.piece))} auf ${hang.square} ist ${hang.undefended ? 'ungedeckt' : 'nicht ausreichend gedeckt'} und geht mit ${replyLabel} verloren.`);
    const mat = has('material');
    if (!mateIn && mat && !hang) reasons.push(`Nach ${refutation.text} verliert ${NAME[me]} ${materialText(mat)}.`);
    else if (!mateIn && mat && hang && materialText(mat) !== INDEF_ACC[hang.piece]) reasons.push(`Unterm Strich verliert ${NAME[me]} ${materialText(mat)}.`);
    if (has('queenHarassed')) {
      const q = has('queenHarassed');
      reasons.push(`Die Dame kam zu früh: ${replyLabel} greift sie mit ${DAT[q.byPiece]} an, ${NAME[opp]} entwickelt sich mit Tempo und ${NAME[me]} muss die Dame erneut ziehen.`);
    }
    if (has('f7') && !mateIn && !fork && !hang && reasons.length < 2) reasons.push(`${replyLabel} zielt auf ${has('f7').square}, den Schwachpunkt neben dem noch nicht rochierten König.`);
    sentences.push(...reasons.slice(0, 2));

    // 2. the principle behind it
    const principles = [];
    if (has('sameTwice')) principles.push(`Dieselbe Figur in der Eröffnung zweimal zu ziehen kostet Zeit. ${NAME[opp]} entwickelt währenddessen weitere Figuren.`);
    if (has('earlyQueen')) principles.push('Frühe Damenzüge sind riskant: Die Dame kann mit Entwicklungszügen und Tempogewinn angegriffen werden.');
    if (has('castlingLost')) principles.push('Der König verliert das Rochaderecht und bleibt in der Mitte, wo bald Linien geöffnet werden.');
    if (has('kingWeakened')) {
      const k = has('kingWeakened');
      principles.push(`${label.replace(/^\d+[.…]/, '')} schwächt die Diagonale ${k.diagonal} zum eigenen König und nimmt dem Springer sein bestes Feld.`);
    }
    if (has('developmentLag')) {
      const d = has('developmentLag');
      principles.push(`${NAME[me]} hat erst ${d.own} Leichtfigur${d.own === 1 ? '' : 'en'} entwickelt, ${NAME[opp]} schon ${d.opp}: ein Rückstand in der Entwicklung.`);
    }
    const st = has('structure');
    if (st) {
      if (st.doubled.length) principles.push(`Es entsteht ein Doppelbauer auf der ${st.doubled[0]}-Linie.`);
      else if (st.isolated.length) principles.push(`Der Bauer auf der ${st.isolated[0]}-Linie wird isoliert.`);
    }
    if (has('flankPawn') && !reasons.length) principles.push(`Ein Randbauernzug wie ${label} hilft weder im Kampf ums Zentrum noch bei der Entwicklung.`);
    sentences.push(...principles.slice(0, reasons.length ? 1 : 2));
    if (!reasons.length && !principles.length && refutation.text) {
      sentences.push(`Stockfish zeigt die Antwort ${refutation.text}. Der Nachteil ist eher positioneller Natur.`);
    }

    // 3. what was better
    if (alt) sentences.push(theoryText());
    else if (bestSan) sentences.push(`Besser war ${moveLabel(ply, bestSan)}${bestLine.length > 2 ? `, etwa mit der Fortsetzung ${formatLine(bestLine.slice(1, 4), ply + 1)}` : ''}.`);
  }

  const principles = [...new Set(facts.map((f) => PRINCIPLE_OF[f.id]).filter(Boolean))];
  return {
    mover: me, ply, label, san: move.san, level, loss, headline, sentences, facts, principles,
    best: bestSan ? { san: bestSan, label: moveLabel(ply, bestSan), line: bestLine, startFen: fenBefore } : null,
    refutation, fenBefore, fenAfter, move: { from: move.from, to: move.to },
    evalAfter: after.score, // opponent to move
  };
}

export { toGermanSan };
