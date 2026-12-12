// Moves, squares and manoeuvres in plain German words, for players who cannot "see" notation.
import { Chess } from '../../vendor/chess.js';

const NOUN = { p: 'Bauer', n: 'Springer', b: 'Läufer', r: 'Turm', q: 'Dame', k: 'König' };
const FEMININE = new Set(['q']);
const ACC_NOUN = { p: 'Bauern', n: 'Springer', b: 'Läufer', r: 'Turm', q: 'Dame', k: 'König' };
const INDEF = { n: 'einem Springer', b: 'einem Läufer', r: 'einem Turm', q: 'einer Dame' };

const colorAdj = (c, ending) => `${c === 'w' ? 'weiß' : 'schwarz'}${ending}`;
/** "der weiße Springer" / "die schwarze Dame" (nominative) */
const nom = (c, t) => `${FEMININE.has(t) ? 'die' : 'der'} ${colorAdj(c, 'e')} ${NOUN[t]}`;
/** "den schwarzen Springer" / "die schwarze Dame" (accusative) */
const acc = (c, t) => (FEMININE.has(t) ? `die ${colorAdj(c, 'e')} Dame` : `den ${colorAdj(c, 'en')} ${ACC_NOUN[t]}`);
const cap = (s) => s[0].toUpperCase() + s.slice(1);

/** One move (English SAN) from `fen` in words, or null if illegal. */
export function describeMove(fen, san) {
  const c = new Chess(fen);
  let m;
  try {
    m = c.move(san);
  } catch {
    return null;
  }
  let text;
  if (m.isKingsideCastle?.() ?? m.flags.includes('k')) {
    const rank = m.color === 'w' ? '1' : '8';
    text = `${m.color === 'w' ? 'Weiß' : 'Schwarz'} rochiert kurz: Der König geht nach g${rank}, der Turm nach f${rank}`;
  } else if (m.isQueensideCastle?.() ?? m.flags.includes('q')) {
    const rank = m.color === 'w' ? '1' : '8';
    text = `${m.color === 'w' ? 'Weiß' : 'Schwarz'} rochiert lang: Der König geht nach c${rank}, der Turm nach d${rank}`;
  } else if (m.captured) {
    const victim = acc(m.color === 'w' ? 'b' : 'w', m.captured);
    text = `${cap(nom(m.color, m.piece))} schlägt auf ${m.to} ${victim}${m.flags.includes('e') ? ' (en passant)' : ''}`;
  } else {
    text = `${cap(nom(m.color, m.piece))} zieht von ${m.from} nach ${m.to}`;
  }
  if (m.promotion) text += ` und wird zu ${INDEF[m.promotion]}`;
  if (c.isCheckmate()) text += '. Schachmatt';
  else if (c.inCheck()) text += `${m.promotion ? ',' : ' und'} gibt Schach`;
  return `${text}.`;
}

export function describeSquare(fen, square) {
  const p = new Chess(fen).get(square);
  return p ? `Feld ${square}: Dort steht ${nom(p.color, p.type)}.` : `Feld ${square}: Das Feld ist noch leer.`;
}

/** squares[0] is the start square; the piece standing there is named if any. */
export function describePath(fen, squares) {
  const p = new Chess(fen).get(squares[0]);
  const via = squares.slice(1, -1);
  const end = squares.at(-1);
  if (!p) return `Manöver: von ${squares.slice(0, -1).join(' über ')} nach ${end}.`;
  const route = via.length ? `über ${via.join(via.length === 2 ? ' und ' : ', ')} nach ${end}` : `nach ${end}`;
  return `Manöver: ${cap(nom(p.color, p.type))} geht ${route}.`;
}
