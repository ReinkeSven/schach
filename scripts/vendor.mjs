// Copies the browser builds of third-party libraries from node_modules into vendor/.
// GitHub Pages serves the repository as-is, so vendored files are committed.
// Run after changing versions in package.json: npm install && npm run vendor
import { cpSync, mkdirSync, rmSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const NM = 'node_modules';
const OUT = 'vendor';

rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });

// chess.js: rules, move generation, SAN parsing (BSD-2-Clause)
cpSync(join(NM, 'chess.js/dist/esm/chess.js'), join(OUT, 'chess.js'));
cpSync(join(NM, 'chess.js/LICENSE'), join(OUT, 'chess.js.LICENSE'));

// cm-chessboard: SVG board widget (MIT)
cpSync(join(NM, 'cm-chessboard/src'), join(OUT, 'cm-chessboard/src'), { recursive: true });
cpSync(join(NM, 'cm-chessboard/assets'), join(OUT, 'cm-chessboard/assets'), {
  recursive: true,
  filter: (src) => !src.endsWith('.scss') && !src.endsWith('.map'),
});
cpSync(join(NM, 'cm-chessboard/LICENSE'), join(OUT, 'cm-chessboard/LICENSE'));

// Stockfish 17.1 lite, single-threaded: works without COOP/COEP headers (GitHub Pages) (GPL-3.0)
const sfSrc = join(NM, 'stockfish/src');
mkdirSync(join(OUT, 'stockfish'), { recursive: true });
for (const f of readdirSync(sfSrc).filter((f) => f.includes('lite-single'))) {
  cpSync(join(sfSrc, f), join(OUT, 'stockfish', f));
}
cpSync(join(NM, 'stockfish/Copying.txt'), join(OUT, 'stockfish/COPYING.txt'));
// The engine script is CommonJS; mark it so Node (used by scripts/check-lines.mjs) loads it correctly.
writeFileSync(join(OUT, 'stockfish/package.json'), '{ "type": "commonjs" }\n');

console.log('vendor/ updated');
