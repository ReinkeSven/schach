// Hash-based routing (GitHub Pages has no server-side routing).
// Position ids contain spaces and are URI-encoded in the hash.

const HOME = { name: 'home', params: {} };
const decode = (s) => decodeURIComponent(s ?? '');

export function parseRoute(hash) {
  const parts = hash.replace(/^#\/?/, '').split('/').filter((p, i) => p !== '' || i > 0);
  const [head, ...rest] = parts;
  switch (head) {
    case undefined: case '': return HOME;
    case 'grundlagen': return { name: 'principles', params: {} };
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
    case 'principles': return '#/grundlagen';
    case 'stats': return '#/statistik';
    case 'explore': return params.id ? `#/entdecken/${enc(params.id)}` : '#/entdecken';
    case 'learn': return `#/lernen/${enc(params.id)}`;
    case 'trainSetup': return '#/training';
    case 'train': return `#/training/${enc(params.id)}/${params.color}`;
    case 'play': return `#/spielen/${params.color}/${enc(params.fen)}`;
    default: return '#/';
  }
}
