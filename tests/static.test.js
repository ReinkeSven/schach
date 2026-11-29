// Consistency checks for files GitHub Pages serves directly.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { ENGINE_URL, ASSETS_URL } from '../src/ui/config.js';

test('Service-Worker-Precache verweist nur auf vorhandene Dateien', () => {
  const sw = readFileSync('sw.js', 'utf8');
  const list = JSON.parse(sw.match(/const PRECACHE = (\[.*?\]);/s)[1].replace(/'/g, '"'));
  for (const f of list.filter((x) => x !== './')) assert.ok(existsSync(f), `fehlt: ${f}`);
});

test('Engine- und Brett-Assets sind vorhanden', () => {
  assert.ok(existsSync(ENGINE_URL), ENGINE_URL);
  assert.ok(existsSync(ENGINE_URL.replace(/\.js$/, '.wasm')), 'wasm fehlt');
  assert.ok(existsSync(`${ASSETS_URL}pieces/staunty.svg`));
});

test('Manifest-Icons sind vorhanden', () => {
  const manifest = JSON.parse(readFileSync('manifest.webmanifest', 'utf8'));
  for (const icon of manifest.icons) assert.ok(existsSync(icon.src), icon.src);
});

test('index.html bindet nur vorhandene lokale Dateien ein', () => {
  const html = readFileSync('index.html', 'utf8');
  const refs = [...html.matchAll(/(?:href|src)="([^"#][^"]*)"/g)].map((m) => m[1]).filter((r) => !r.startsWith('http'));
  for (const r of refs) assert.ok(existsSync(r), `fehlt: ${r}`);
});
