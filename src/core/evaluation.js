// Parsing of UCI engine output and human-readable interpretation of evaluations.
// Scores are always from the perspective of the side to move (UCI convention).

export function parseInfo(line) {
  if (!line.startsWith('info ') || !line.includes(' score ')) return null;
  const tokens = line.split(/\s+/);
  const out = { depth: 0, multipv: 1, score: null, pv: [] };
  for (let i = 1; i < tokens.length; i++) {
    const t = tokens[i];
    if (t === 'depth') out.depth = Number(tokens[++i]);
    else if (t === 'multipv') out.multipv = Number(tokens[++i]);
    else if (t === 'score') {
      const kind = tokens[++i];
      const value = Number(tokens[++i]);
      out.score = kind === 'mate' ? { mate: value } : { cp: value };
      if (tokens[i + 1] === 'lowerbound' || tokens[i + 1] === 'upperbound') i++;
    } else if (t === 'pv') {
      out.pv = tokens.slice(i + 1);
      break;
    }
  }
  return out.score ? out : null;
}

/** Returns the best move in UCI notation, null for "(none)", undefined if not a bestmove line. */
export function parseBestMove(line) {
  if (!line.startsWith('bestmove')) return undefined;
  const move = line.split(/\s+/)[1];
  return move && move !== '(none)' ? move : null;
}

/** Maps a score to centipawns; mates become ±(10000 − distance). */
export function scoreToCp(score) {
  if ('mate' in score) return Math.sign(score.mate) * (10000 - Math.abs(score.mate));
  return score.cp;
}

export function formatScore(score) {
  if ('mate' in score) {
    return score.mate > 0 ? `Matt in ${score.mate}` : `Matt in ${-score.mate} (gegen dich)`;
  }
  const pawns = (Math.abs(score.cp) / 100).toFixed(2).replace('.', ',');
  if (score.cp > 0) return `+${pawns}`;
  if (score.cp < 0) return `−${pawns}`;
  return pawns;
}

/** Classifies how much a move loses compared with the best/book move (centipawns, ≥ 0). */
export function classifyLoss(cpLoss) {
  const pawns = (cpLoss / 100).toFixed(1).replace('.', ',');
  if (cpLoss <= 30) {
    return { level: 'gut', text: 'Laut Engine praktisch gleichwertig. Spielbar, nur eben nicht die Theorie, die hier trainiert wird.' };
  }
  if (cpLoss <= 90) {
    return { level: 'ungenau', text: `Eine kleine Ungenauigkeit: etwa ${pawns} Bauern schlechter als der Theoriezug. Kein Drama, aber du gibst Vorteil her.` };
  }
  if (cpLoss <= 250) {
    return { level: 'fehler', text: `Ein echter Fehler: etwa ${pawns} Bauern schlechter. Meist geht dabei eine Figur in Schieflage, Material oder die Königssicherheit verloren.` };
  }
  return { level: 'patzer', text: `Ein grober Fehler: etwa ${pawns} Bauern schlechter. Hier geht in der Regel direkt Material verloren oder es droht Matt.` };
}
