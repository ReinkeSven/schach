// Quality gates for the real opening content in data/.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildIndex, ROOT_ID } from '../src/core/tree.js';
import tree from '../data/openings.js';
import principles from '../data/principles.js';

const idx = buildIndex(tree); // throws on illegal or non-canonical moves

const allIds = idx.ids();
const texts = () => allIds.flatMap((id) => {
  const n = idx.node(id);
  return [n.text, n.summary, n.plan].filter(Boolean).map((t) => ({ id, t }));
});

test('alle Züge sind legal und kanonisch notiert', () => {
  assert.ok(idx.size() > 100, `nur ${idx.size()} Stellungen`);
});

test('jeder Zug hat eine ausführliche Erklärung', () => {
  for (const id of allIds) {
    const n = idx.node(id);
    assert.ok(typeof n.text === 'string' && n.text.length >= 80, `Erklärung zu kurz bei "${id}" (${n.text?.length ?? 0} Zeichen)`);
  }
});

test('jeder Zug hat ein positives Gewicht', () => {
  for (const id of allIds.filter((i) => i !== ROOT_ID)) {
    const w = idx.node(id).w;
    assert.ok(Number.isFinite(w) && w > 0, `Gewicht fehlt bei "${id}"`);
  }
});

test('Eröffnungen haben Namen, Zusammenfassung, Plan, Seite und genug Tiefe', () => {
  const openings = idx.openings();
  assert.ok(openings.length >= 4);
  assert.equal(new Set(openings.map((o) => o.name)).size, openings.length, 'Namen doppelt');
  for (const o of openings) {
    const n = idx.node(o.id);
    assert.ok(n.summary?.length >= 200, `Zusammenfassung zu kurz: ${o.name}`);
    assert.ok(n.plan?.length >= 200, `Plan fehlt/zu kurz: ${o.name}`);
    assert.ok(['w', 'b'].includes(n.side), `Seite fehlt: ${o.name}`);
    assert.ok(idx.mainLine(o.id).length >= 6, `Hauptlinie zu kurz: ${o.name}`);
    assert.ok(idx.leaves(o.id).length >= 4, `zu wenige Varianten: ${o.name}`);
  }
});

test('Texte verwenden deutsche Notation (keine englischen Figurenbuchstaben)', () => {
  const english = /\b\d*\.{0,3}…?[NBQR][a-h]?[1-8]?x?[a-h][1-8]\b/;
  for (const { id, t } of texts()) {
    assert.ok(!english.test(t), `Englische Notation in "${id}": ${t.match(english)?.[0]}`);
  }
});

test('Texte enthalten keine Gedankenstriche (—)', () => {
  for (const { id, t } of texts()) assert.ok(!t.includes('—'), `Gedankenstrich in "${id}"`);
});

test('Platzhalter-Eröffnungen sind als stub markiert und haben keine Fortsetzung', () => {
  for (const id of allIds) {
    const n = idx.node(id);
    if (n.stub) assert.equal(idx.children(id).length, 0, `stub mit Kindern: ${id}`);
  }
});

test('handgesetzte Markierungen gibt es für die Schlüsselstellungen', () => {
  const drawn = allIds.filter((id) => idx.node(id).draw);
  assert.ok(drawn.length >= 50, `nur ${drawn.length}`);
  for (const o of idx.openings()) assert.ok(idx.node(o.id).draw, `Eröffnungsknoten ohne Markierung: ${o.name}`);
});

test('Grundlagen-Kapitel sind vollständig', () => {
  assert.ok(principles.length >= 6);
  for (const ch of principles) {
    assert.ok(ch.id && ch.title, 'id/title fehlt');
    assert.ok(ch.paragraphs.join(' ').length >= 300, `Kapitel zu kurz: ${ch.title}`);
    for (const p of ch.paragraphs) assert.ok(!p.includes('—'), `Gedankenstrich in ${ch.title}`);
    if (ch.fen) assert.match(ch.fen, /^([rnbqkpRNBQKP1-8]+\/){7}[rnbqkpRNBQKP1-8]+ [wb] /);
    (ch.draw ?? []).forEach(parseDraw);
  }
});

import { parseDraw, tokenize, segmentsFor } from '../src/core/annotations.js';

test('handgesetzte Markierungen sind gültig und passen zur Stellung', async () => {
  const { Chess } = await import('../vendor/chess.js');
  for (const id of allIds) {
    const n = idx.node(id);
    if (!n.draw) continue;
    assert.ok(Array.isArray(n.draw) && n.draw.length > 0, `draw leer bei ${id}`);
    const chess = new Chess(idx.fen(id));
    const shapes = n.draw.map(parseDraw); // wirft bei Syntaxfehlern
    const chainEnds = new Set(shapes.filter((s) => s.type === 'arrow').map((s) => s.to));
    for (const s of shapes.filter((x) => x.type === 'arrow')) {
      // Startfeld trägt eine Figur oder ist Ziel eines anderen Pfeils (Manöver wie Sb1-d2-f1)
      assert.ok(chess.get(s.from) || chainEnds.has(s.from), `Pfeil ohne Figur auf dem Startfeld: ${s.from}-${s.to} bei "${id}"`);
    }
  }
});

test('mindestens 85 % der Zugfolgen in den Texten lassen sich auf dem Brett zeigen', () => {
  let total = 0, resolved = 0;
  for (const { id, t } of texts()) {
    total += tokenize(t).filter((s) => s.type === 'moves').length;
    resolved += segmentsFor(idx, id, t).filter((s) => s.type === 'line').length;
  }
  assert.ok(resolved / total >= 0.85, `nur ${resolved}/${total} aufgelöst`);
});
