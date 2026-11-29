// Lists move sequences in the texts that cannot be resolved to a position (for editing).
import { buildIndex } from '../src/core/tree.js';
import { tokenize, segmentsFor } from '../src/core/annotations.js';
import tree from '../data/openings.js';

const idx = buildIndex(tree);
let total = 0;
const unresolved = [];
for (const id of idx.ids()) {
  const n = idx.node(id);
  for (const field of ['text', 'summary', 'plan']) {
    if (!n[field]) continue;
    const raw = tokenize(n[field]).filter((s) => s.type === 'moves');
    const ok = segmentsFor(idx, id, n[field]).filter((s) => s.type === 'line').length;
    total += raw.length;
    if (ok < raw.length) {
      const resolved = new Set(segmentsFor(idx, id, n[field]).filter((s) => s.type === 'line').map((s) => s.raw));
      for (const r of raw) if (!resolved.has(r.raw)) unresolved.push(`${id || '(Start)'} [${field}]: ${r.raw}`);
    }
  }
}
console.log(unresolved.join('\n'));
console.log(`\n${total - unresolved.length} von ${total} Zugfolgen aufgelöst.`);
