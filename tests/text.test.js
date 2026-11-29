import { test } from 'node:test';
import assert from 'node:assert/strict';
import { firstSentence } from '../src/core/text.js';

test('firstSentence endet am ersten Satzende', () => {
  assert.equal(firstSentence('Erster Satz. Zweiter Satz.'), 'Erster Satz.');
  assert.equal(firstSentence('Nur ein Satz'), 'Nur ein Satz');
});

test('firstSentence ignoriert Punkte nach Zahlen und Zugnummern', () => {
  assert.equal(firstSentence('Ein Priester des 16. Jahrhunderts spielte sie. Danach mehr.'), 'Ein Priester des 16. Jahrhunderts spielte sie.');
  assert.equal(firstSentence('Nach 1.e4 e5 folgt 2.Sf3. Rest.'), 'Nach 1.e4 e5 folgt 2.Sf3.');
});

test('firstSentence berücksichtigt Klammern und Anführungszeichen', () => {
  assert.equal(firstSentence('Er sagte "best by test". Weiter.'), 'Er sagte "best by test".');
});
