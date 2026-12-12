// Optional coach commentary written by Claude. The engine facts and recognised motifs are
// passed in; Claude only phrases them (it must not invent variations). The API key belongs
// to the user and is stored only in their browser; it is never part of the code.
export const API_URL = 'https://api.anthropic.com/v1/messages';
export const MODELS = [
  { id: 'claude-haiku-5-5', label: 'Haiku (schnell, sehr günstig)' },
  { id: 'claude-sonnet-5-5', label: 'Sonnet (ausführlicher)' },
];
export const DEFAULT_MODEL = MODELS[0].id;
const KEY_ITEM = 'schach.claudeKey';
const CACHE_ITEM = 'schach.claudeComments';
const NAME = { w: 'Weiß', b: 'Schwarz' };
const LEVEL = { buch: 'Theoriezug', gut: 'guter Zug', ungenau: 'Ungenauigkeit', fehler: 'Fehler', patzer: 'grober Fehler' };

const fmtScore = (s) => (s && 'mate' in s ? `Matt in ${Math.abs(s.mate)}` : `${((s?.cp ?? 0) / 100).toFixed(2)}`);

/** System and user message for one move. */
export function buildPrompt(comment, ctx) {
  const rules = [
    'Du bist ein geduldiger Schachtrainer für einen Wiedereinsteiger, der lange nicht gespielt hat.',
    'Schreibe auf Deutsch, in 3 bis 5 kurzen Sätzen, ohne Einleitung und ohne Überschrift.',
    'Verwende ausschließlich die Züge, Varianten und Bewertungen aus den Fakten. Erfinde keine Varianten, keine Felder und keine Figurenstellungen.',
    'Deutsche Notation: K, D, T, L, S, Bauernzüge nur mit Zielfeld. Keine Gedankenstriche.',
    'Erkläre die Idee hinter dem Zug: Was will die Seite, was übersieht sie, welches Prinzip steckt dahinter (Zentrum, Entwicklung, Königssicherheit, Taktik, Bauernstruktur)?',
  ];
  if (ctx.isUser) rules.push('Der Zug stammt vom Nutzer. Sag klar, ob er gut war, warum, und was besser gewesen wäre.');
  else rules.push('Der Zug stammt vom Gegner des Nutzers. Erkläre, was der Gegner vorhat oder warum der Zug schwach ist, und worauf der Nutzer jetzt achten sollte. Nenne die beste Antwort nicht direkt, gib nur einen Hinweis in Worten.');

  const sideWhite = (s) => (s ? (comment.mover === 'w' ? { ...s, ...(('mate' in s) ? { mate: -s.mate } : { cp: -s.cp }) } : s) : s);
  const facts = [
    `Der Nutzer spielt ${NAME[ctx.userColor]}.`,
    `Bisherige Züge: ${ctx.moves || '(Grundstellung)'}`,
    `Stellung vor dem Zug (FEN): ${comment.fenBefore}`,
    `Gespielter Zug: ${comment.label} von ${NAME[comment.mover]} (${ctx.isUser ? 'Nutzer' : 'Gegner'})`,
    `Einstufung: ${LEVEL[comment.level] ?? comment.level}, Verlust laut Stockfish: ${(comment.loss / 100).toFixed(2)} Bauern`,
    `Bewertung nach dem Zug aus Sicht von Weiß: ${fmtScore(sideWhite(comment.evalAfter))}`,
    comment.best ? `Bester Zug laut Stockfish: ${comment.best.label}${comment.best.line?.length ? ` (Variante beginnt mit ${comment.best.line.length} Zügen)` : ''}` : null,
    comment.refutation?.text ? `Stockfishs beste Antwort danach: ${comment.refutation.text}` : null,
    `Automatisch erkannte Gründe: ${[comment.headline, ...comment.sentences].join(' ')}`,
    ctx.book?.name ? `Eröffnung: ${ctx.book.name}` : null,
    ...(ctx.book?.alternatives ?? []).map((a) => `Theoriezug hier: ${a.label}. Erklärung aus dem Lehrbuch: ${a.text}`),
    ctx.book?.playedText ? `Lehrbuch zum gespielten Zug: ${ctx.book.playedText}` : null,
  ].filter(Boolean);
  return { system: rules.join(' '), user: `Fakten:\n- ${facts.join('\n- ')}\n\nSchreibe jetzt den Trainerkommentar.` };
}

/** Calls the Claude API from the browser with the user's own key. Throws Errors with German messages. */
export async function askClaude({ apiKey, model = DEFAULT_MODEL, comment, ctx, fetch = globalThis.fetch, signal }) {
  if (!apiKey) throw new Error('Kein API-Schlüssel hinterlegt.');
  const { system, user } = buildPrompt(comment, ctx);
  let res;
  try {
    res = await fetch(API_URL, {
      method: 'POST',
      signal,
      headers: {
        'content-type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
        'anthropic-dangerous-direct-browser-access': 'true',
      },
      body: JSON.stringify({ model, max_tokens: 600, system, messages: [{ role: 'user', content: user }] }),
    });
  } catch (e) {
    if (e?.name === 'AbortError') throw e;
    throw new Error('Keine Verbindung zur Claude-API. Bist du online?');
  }
  if (!res.ok) {
    let detail = '';
    try { detail = (await res.json())?.error?.message ?? ''; } catch { /* no body */ }
    if (res.status === 401 || res.status === 403) throw new Error('Der API-Schlüssel wurde abgelehnt. Bitte in den Einstellungen prüfen.');
    if (res.status === 429) throw new Error('Zu viele Anfragen oder Guthaben aufgebraucht. Bitte später erneut versuchen.');
    if (res.status === 529 || res.status >= 500) throw new Error('Claude ist gerade überlastet. Bitte gleich noch einmal versuchen.');
    throw new Error(`Claude-API-Fehler ${res.status}${detail ? `: ${detail}` : ''}`);
  }
  const data = await res.json();
  return (data.content ?? []).filter((b) => b.type === 'text').map((b) => b.text).join('\n').trim();
}

/** The key lives in its own storage item (never in exports or progress data). */
export function createKeyStore(storage) {
  return {
    get: () => { try { return storage.getItem(KEY_ITEM) ?? ''; } catch { return ''; } },
    set: (k) => { try { storage.setItem(KEY_ITEM, String(k).trim()); } catch { /* ignore */ } },
    clear: () => { try { storage.removeItem(KEY_ITEM); } catch { /* ignore */ } },
  };
}

/** Small persistent cache so the same comment is never paid for twice. */
export function createCommentCache(storage, { max = 300 } = {}) {
  let entries = [];
  try { entries = JSON.parse(storage.getItem(CACHE_ITEM) ?? '[]'); } catch { entries = []; }
  const keyOf = (fen, san, model) => `${model}|${fen}|${san}`;
  return {
    get: (fen, san, model) => entries.find(([k]) => k === keyOf(fen, san, model))?.[1],
    set(fen, san, model, text) {
      const k = keyOf(fen, san, model);
      entries = [...entries.filter(([e]) => e !== k), [k, text]].slice(-max);
      try { storage.setItem(CACHE_ITEM, JSON.stringify(entries)); } catch { /* full or unavailable */ }
    },
  };
}
