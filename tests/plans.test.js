import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildIndex } from '../src/core/tree.js';
import { parseDraw, segmentsForPosition } from '../src/core/annotations.js';
import tree from '../data/openings.js';
import plans from '../data/plans.js';

const index = buildIndex(tree);

test('jede ausgebaute Eröffnung hat ein Plan-Diagramm', () => {
  for (const o of index.openings().filter((x) => !index.node(x.id).stub)) assert.ok(plans[o.id], o.name);
});

test('Plan-Diagramme: Stellung im Baum, gültige Pfeile, beide Seiten, Texte', () => {
  for (const [openingId, d] of Object.entries(plans)) {
    assert.ok(index.has(d.position) && index.isWithin(d.position, openingId), d.position);
    assert.ok(d.caption.length > 10);
    assert.ok(d.plans.some((p) => p.side === 'w') && d.plans.some((p) => p.side === 'b'), openingId);
    for (const p of d.plans) {
      p.draw.forEach((s) => parseDraw(s));
      assert.ok(p.text.length >= 80 && p.title, p.title);
      // the text's notation must be tappable in the diagram position
      const segs = segmentsForPosition(index.fen(d.position), p.text);
      assert.ok(segs.some((s) => s.type !== 'text'), `kein antippbarer Zug in: ${p.title}`);
    }
  }
});
