import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildPrompt, askClaude, createKeyStore, createCommentCache, API_URL, DEFAULT_MODEL } from '../src/core/llm.js';
import { memoryStorage } from '../src/core/progress.js';

const comment = {
  mover: 'w', label: '4.Sg5', san: 'Ng5', level: 'patzer', loss: 410,
  headline: '4.Sg5 ist ein grober Fehler.', sentences: ['Der Springer auf g5 ist ungedeckt.'],
  best: { label: '4.d4', line: ['d4', 'Bxd4'] }, refutation: { text: '4…Dxg5 5.d4' },
  fenBefore: 'r1bqk1nr/pppp1ppp/2n5/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4',
  evalAfter: { cp: 330 },
};
const ctx = { userColor: 'w', isUser: true, moves: '1.e4 e5 2.Sf3 Sc6 3.Lc4 Lc5', book: { name: 'Giuoco Piano', alternatives: [{ label: '4.c3', text: 'c3 bereitet d4 vor.' }] } };

test('Prompt enthält Fakten, Regeln und keine erfundenen Felder', () => {
  const { system, user } = buildPrompt(comment, ctx);
  assert.match(system, /ausschließlich/);
  assert.match(system, /Deutsch/);
  assert.match(user, /4\.Sg5/);
  assert.match(user, /4…Dxg5 5\.d4/);
  assert.match(user, /Giuoco Piano/);
  assert.match(user, /4\.c3/);
  assert.match(user, /Weiß/);
});

test('Gegnerzüge: Hinweis statt Lösung', () => {
  const { system } = buildPrompt(comment, { ...ctx, isUser: false });
  assert.match(system, /Gegner/);
  assert.match(system, /nicht direkt/);
});

test('askClaude schickt die nötigen Header und liest den Text', async () => {
  let seen;
  const fetch = async (url, opts) => {
    seen = { url, opts };
    return { ok: true, status: 200, json: async () => ({ content: [{ type: 'text', text: 'Erklärung.' }] }) };
  };
  const text = await askClaude({ apiKey: 'test-key', comment, ctx, fetch });
  assert.equal(text, 'Erklärung.');
  assert.equal(seen.url, API_URL);
  assert.equal(seen.opts.headers['x-api-key'], 'test-key');
  assert.equal(seen.opts.headers['anthropic-version'], '2023-06-01');
  assert.equal(seen.opts.headers['anthropic-dangerous-direct-browser-access'], 'true');
  const body = JSON.parse(seen.opts.body);
  assert.equal(body.model, DEFAULT_MODEL);
  assert.ok(body.max_tokens > 0 && body.system && body.messages[0].role === 'user');
});

test('Fehler werden verständlich gemeldet', async () => {
  const resp = (status, body = {}) => async () => ({ ok: false, status, json: async () => body });
  await assert.rejects(askClaude({ apiKey: 'k', comment, ctx, fetch: resp(401) }), /Schlüssel/);
  await assert.rejects(askClaude({ apiKey: 'k', comment, ctx, fetch: resp(429) }), /Zu viele/);
  await assert.rejects(askClaude({ apiKey: 'k', comment, ctx, fetch: resp(529) }), /überlastet/);
  await assert.rejects(askClaude({ apiKey: 'k', comment, ctx, fetch: async () => { throw new TypeError('x'); } }), /Verbindung/);
  await assert.rejects(askClaude({ apiKey: '', comment, ctx, fetch: resp(200) }), /Kein API-Schlüssel/);
});

test('Schlüssel wird separat gespeichert und lässt sich löschen', () => {
  const s = memoryStorage();
  const keys = createKeyStore(s);
  assert.equal(keys.get(), '');
  keys.set('  abc  ');
  assert.equal(keys.get(), 'abc');
  assert.equal(createKeyStore(s).get(), 'abc');
  keys.clear();
  assert.equal(keys.get(), '');
});

test('Kommentar-Cache nach Stellung, Zug und Modell, begrenzt', () => {
  const cache = createCommentCache(memoryStorage(), { max: 2 });
  cache.set('f1', 'e4', 'm', 'A');
  cache.set('f2', 'e4', 'm', 'B');
  cache.set('f3', 'e4', 'm', 'C');
  assert.equal(cache.get('f1', 'e4', 'm'), undefined);
  assert.equal(cache.get('f3', 'e4', 'm'), 'C');
  assert.equal(cache.get('f3', 'e4', 'other'), undefined);
});
