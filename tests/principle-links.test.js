import { test } from 'node:test';
import assert from 'node:assert/strict';
import { principlesFor } from '../src/core/principle-links.js';
import chapters from '../data/principles.js';

test('erkennt Prinzipien an Stichworten, in Kapitelreihenfolge, höchstens drei', () => {
  assert.deepEqual(principlesFor('Weiß entwickelt den Springer und rochiert. Druck auf f7.'), ['entwicklung', 'koenigssicherheit', 'f7']);
  assert.deepEqual(principlesFor('Der Isolani auf d4 und eine Fesselung.'), ['bauernstruktur', 'taktik']);
  assert.deepEqual(principlesFor('Nichts Besonderes.'), []);
  assert.equal(principlesFor('Zentrum, Entwicklung, Rochade, f7, Läuferpaar, Gabel').length, 3);
});

test('alle verlinkten Kapitel existieren', () => {
  const ids = new Set(chapters.map((c) => c.id));
  for (const id of principlesFor('Zentrum entwickelt Rochade f7 Läuferpaar Doppelbauer Gabel', { max: 10 })) assert.ok(ids.has(id), id);
});
