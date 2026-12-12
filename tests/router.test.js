import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseRoute, href } from '../src/core/router.js';

test('Startseite', () => {
  assert.deepEqual(parseRoute(''), { name: 'home', params: {} });
  assert.deepEqual(parseRoute('#/'), { name: 'home', params: {} });
});

test('einfache Routen', () => {
  assert.equal(parseRoute('#/grundlagen').name, 'principles');
  assert.equal(parseRoute('#/statistik').name, 'stats');
  assert.equal(parseRoute('#/training').name, 'trainSetup');
});

test('Routen mit Stellungs-IDs (Leerzeichen kodiert)', () => {
  assert.deepEqual(parseRoute('#/entdecken/e4%20c5'), { name: 'explore', params: { id: 'e4 c5' } });
  assert.deepEqual(parseRoute('#/entdecken'), { name: 'explore', params: { id: '' } });
  assert.deepEqual(parseRoute('#/lernen/d4%20d5%20c4'), { name: 'learn', params: { id: 'd4 d5 c4' } });
  assert.deepEqual(parseRoute('#/training/e4%20c5/b'), { name: 'train', params: { id: 'e4 c5', color: 'b' } });
});

test('Spielen gegen die Engine mit Startstellung und Farbe', () => {
  const r = parseRoute('#/spielen/w/' + encodeURIComponent('8/8/8/8/8/8/8/K6k w - - 0 1'));
  assert.deepEqual(r, { name: 'play', params: { color: 'w', fen: '8/8/8/8/8/8/8/K6k w - - 0 1' } });
});

test('unbekannte Route führt zur Startseite', () => {
  assert.equal(parseRoute('#/gibtsnicht').name, 'home');
  assert.equal(parseRoute('#/training/x/q').name, 'home');
});

test('href baut Links, die parseRoute wieder versteht', () => {
  assert.equal(href('explore', { id: 'e4 c5' }), '#/entdecken/e4%20c5');
  assert.deepEqual(parseRoute(href('train', { id: 'e4 e5', color: 'w' })), { name: 'train', params: { id: 'e4 e5', color: 'w' } });
  assert.deepEqual(parseRoute(href('play', { color: 'b', fen: 'x y' })).params, { color: 'b', fen: 'x y' });
  assert.equal(href('home'), '#/');
});

test('Lernpfad, Lektion, Sandbox und Grundlagen-Kapitel', () => {
  assert.deepEqual(parseRoute('#/pfad'), { name: 'path', params: {} });
  assert.deepEqual(parseRoute(href('lesson', { id: 'e4 c5', color: 'b', stage: 'haupt' })),
    { name: 'lesson', params: { id: 'e4 c5', color: 'b', stage: 'haupt' } });
  assert.equal(parseRoute('#/lektion/e4%20c5/b/quatsch').name, 'home');
  assert.deepEqual(parseRoute('#/sandbox'), { name: 'sandbox', params: {} });
  assert.deepEqual(parseRoute(href('sandbox', { fen: 'a/b c' })), { name: 'sandbox', params: { fen: 'a/b c' } });
  assert.deepEqual(parseRoute(href('sandbox', { id: 'e4 e5' })), { name: 'sandbox', params: { id: 'e4 e5' } });
  assert.deepEqual(parseRoute(href('principles', { chapter: 'zentrum' })), { name: 'principles', params: { chapter: 'zentrum' } });
});

test('Partie mit Kommentar', () => {
  assert.deepEqual(parseRoute('#/partie'), { name: 'game', params: {} });
  assert.deepEqual(parseRoute(href('game', { id: 'e4 c5', color: 'b' })), { name: 'game', params: { id: 'e4 c5', color: 'b' } });
});
