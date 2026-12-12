// Guard: no API keys may ever be committed. The Claude key lives only in the user's browser.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const SKIP = new Set(['.git', 'node_modules']);
const KEY = new RegExp(['sk', 'ant', '[A-Za-z0-9_-]{12,}'].join('-'));
const ASSIGN = /(x-api-key|apiKey|api_key)\s*[:=]\s*['"][A-Za-z0-9_-]{20,}['"]/;

function* files(dir) {
  for (const name of readdirSync(dir)) {
    if (SKIP.has(name)) continue;
    const p = join(dir, name);
    if (statSync(p).isDirectory()) yield* files(p);
    else if (statSync(p).size < 5_000_000) yield p;
  }
}

test('kein API-Schlüssel im Repository', () => {
  const hits = [];
  for (const f of files('.')) {
    const text = readFileSync(f, 'latin1');
    if (KEY.test(text) || ASSIGN.test(text)) hits.push(f);
  }
  assert.deepEqual(hits, []);
});
