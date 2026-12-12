// Hash-based routing (GitHub Pages has no server-side routing).
// Position ids contain spaces and are URI-encoded in the hash.

const HOME = { name: 'home', params: {} };
const STAGE_IDS = ['idee', 'haupt', 'varianten', 'pruefung'];
const decode = (s) => decodeURIComponent(s ?? '');

export function parseRoute(hash) {
  const parts = hash.replace(/^#\/?/, '').split('/').filter((p, i) => p !== '' || i > 0);
  const [head, ...rest] = parts;
  switch (head) {
    case undefined: case '': return HOME;
    case 'grundlagen': return { name: 'principles', params: rest[0] ? { chapter: decode(rest[0]) } : {} };
    case 'pfad': return { name: 'path', params: {} };
    case 'partie':
      if (rest.length === 2 && ['w', 'b'].includes(rest[1])) return { name: 'game', params: { id: decode(rest[0]), color: rest[1] } };
      return { name: 'game', params: {} };
    case 'lektion':
      if (rest.length === 3 && ['w', 'b'].includes(rest[1]) && STAGE_IDS.includes(rest[2])) {
        return { name: 'lesson', params: { id: decode(rest[0]), color: rest[1], stage: rest[2] } };
      }
      return HOME;
    case 'sandbox':
      if (rest[0] === 'f' && rest[1]) return { name: 'sandbox', params: { fen: decode(rest.slice(1).join('/')) } };
      if (rest[0] === 'n' && rest.length > 1) return { name: 'sandbox', params: { id: decode(rest[1]) } };
      return { name: 'sandbox', params: {} };
    case 'statistik': return { name: 'stats', params: {} };
    case 'entdecken': return { name: 'explore', params: { id: decode(rest[0]) } };
    case 'lernen': return rest[0] ? { name: 'learn', params: { id: decode(rest[0]) } } : HOME;
    case 'training':
      if (rest.length === 0) return { name: 'trainSetup', params: {} };
      if (['w', 'b'].includes(rest[1])) return { name: 'train', params: { id: decode(rest[0]), color: rest[1] } };
      return HOME;
    case 'spielen':
      if (['w', 'b'].includes(rest[0]) && rest[1]) return { name: 'play', params: { color: rest[0], fen: decode(rest.slice(1).join('/')) } };
      return HOME;
    default: return HOME;
  }
}

export function href(name, params = {}) {
  const enc = encodeURIComponent;
  switch (name) {
    case 'principles': return params.chapter ? `#/grundlagen/${enc(params.chapter)}` : '#/grundlagen';
    case 'path': return '#/pfad';
    case 'game': return params.color ? `#/partie/${enc(params.id ?? '')}/${params.color}` : '#/partie';
    case 'lesson': return `#/lektion/${enc(params.id)}/${params.color}/${params.stage}`;
    case 'sandbox':
      if (params.fen) return `#/sandbox/f/${enc(params.fen)}`;
      if (params.id !== undefined) return `#/sandbox/n/${enc(params.id)}`;
      return '#/sandbox';
    case 'stats': return '#/statistik';
    case 'explore': return params.id ? `#/entdecken/${enc(params.id)}` : '#/entdecken';
    case 'learn': return `#/lernen/${enc(params.id)}`;
    case 'trainSetup': return '#/training';
    case 'train': return `#/training/${enc(params.id)}/${params.color}`;
    case 'play': return `#/spielen/${params.color}/${enc(params.fen)}`;
    default: return '#/';
  }
}
