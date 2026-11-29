// Index over the opening tree. Nodes are addressed by their move path from the
// starting position ("e4 e5 Nf3"); the root has the empty id.
import { Chess } from '../../vendor/chess.js';

export const ROOT_ID = '';

const childId = (parentId, san) => (parentId === ROOT_ID ? san : `${parentId} ${san}`);

/**
 * Builds a read-only index over a tree of { san, w, text, name?, opening?, summary?, children? }.
 * Validates every move with chess.js and throws on illegal moves.
 */
export function buildIndex(root) {
  const entries = new Map();
  const chess = new Chess();

  const visit = (node, id, parent, ply, move) => {
    const kids = [];
    entries.set(id, { node, parent, ply, fen: chess.fen(), kids, move });
    for (const child of node.children ?? []) {
      const cid = childId(id, child.san);
      let move;
      try {
        move = chess.move(child.san);
      } catch {
        throw new Error(`Illegaler Zug in der Eröffnungsdatenbank: ${cid}`);
      }
      if (move.san !== child.san) {
        throw new Error(`Nicht-kanonische Notation "${child.san}" (erwartet "${move.san}") bei: ${cid}`);
      }
      if (entries.has(cid)) throw new Error(`Doppelter Zug bei: ${cid}`);
      kids.push(cid);
      visit(child, cid, id, ply + 1, { from: move.from, to: move.to, ...(move.promotion ? { promotion: move.promotion } : {}) });
      chess.undo();
    }
  };
  visit(root, ROOT_ID, null, 0, null);

  const entry = (id) => {
    const e = entries.get(id);
    if (!e) throw new Error(`Unbekannte Stellung: "${id}"`);
    return e;
  };

  const index = {
    has: (id) => entries.has(id),
    node: (id) => entries.get(id)?.node,
    children: (id) => [...entry(id).kids],
    parent: (id) => entry(id).parent,
    ply: (id) => entry(id).ply,
    fen: (id) => entry(id).fen,
    turn: (id) => entry(id).fen.split(' ')[1],
    path: (id) => (id === ROOT_ID ? [] : id.split(' ')),
    moveOf: (id) => entry(id).move,

    lineTo(id) {
      const out = [];
      for (let cur = id; cur !== ROOT_ID; cur = entry(cur).parent) out.unshift(cur);
      return out;
    },

    nameAt(id) {
      for (let cur = id; cur !== null; cur = entry(cur).parent) {
        const name = entry(cur).node.name;
        if (name) return name;
      }
      return null;
    },

    /** Nearest ancestor-or-self that is marked as an opening, or null. */
    openingAt(id) {
      for (let cur = id; cur !== null; cur = entry(cur).parent) {
        if (entry(cur).node.opening) return cur;
      }
      return null;
    },

    openings() {
      const out = [];
      for (const [id, e] of entries) {
        if (e.node.opening) out.push({ id, name: e.node.name, summary: e.node.summary ?? '', side: e.node.side ?? null });
      }
      return out;
    },

    mainLine(id) {
      const out = [];
      let kids = entry(id).kids;
      while (kids.length > 0) {
        out.push(kids[0]);
        kids = entry(kids[0]).kids;
      }
      return out;
    },

    isWithin(id, ancestorId) {
      return ancestorId === ROOT_ID || id === ancestorId || id.startsWith(`${ancestorId} `);
    },

    leaves(id) {
      const kids = entry(id).kids;
      return kids.length === 0 ? [id] : kids.flatMap((k) => index.leaves(k));
    },

    /** Resolves a board move {from, to, promotion?}; null if illegal. */
    resolveMove(id, move) {
      const c = new Chess(entry(id).fen);
      let result;
      try {
        result = c.move({ from: move.from, to: move.to, promotion: move.promotion ?? 'q' });
      } catch {
        return null;
      }
      const cid = childId(id, result.san);
      return { san: result.san, childId: entries.has(cid) ? cid : null };
    },

    size: () => entries.size,
    ids: () => [...entries.keys()],
  };
  return index;
}
