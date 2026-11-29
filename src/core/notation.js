// Conversion of English SAN (as used by chess.js and in the data files) to German notation.

const PIECE_DE = { N: 'S', B: 'L', R: 'T', Q: 'D', K: 'K' };

/** Translates piece letters in a SAN string to German (N→S, B→L, R→T, Q→D). */
export function toGermanSan(san) {
  if (san.startsWith('O-O')) return san;
  return san.replace(/[NBRQK]/g, (p) => PIECE_DE[p]);
}

/** Label for a single move at the given ply (0 = White's first move): "1.e4" or "1…e5". */
export function moveLabel(ply, san) {
  const number = Math.floor(ply / 2) + 1;
  return `${number}${ply % 2 === 0 ? '.' : '…'}${toGermanSan(san)}`;
}

/** Formats a line of SAN moves starting at startPly, e.g. "1.e4 e5 2.Sf3". */
export function formatLine(sans, startPly = 0) {
  return sans
    .map((san, i) => {
      const ply = startPly + i;
      if (i === 0 || ply % 2 === 0) return moveLabel(ply, san);
      return toGermanSan(san);
    })
    .join(' ');
}
