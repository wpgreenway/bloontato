// Cache-busting helper (dev tool only, not part of the game): node bump-version.mjs [version]
// Rewrites ?v=<version> on every relative import in src/**/*.js and on the script/stylesheet tags in index.html.
// Run it before each push so Safari / GitHub Pages fetch fresh files. Default version = current timestamp.
import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));
const v = process.argv[2] || Date.now().toString(36);
const jsRe = /(\bfrom\s*|\bimport\s*\(?\s*)(['"])(\.{1,2}\/[^'"?]+\.js)(\?v=[^'"]*)?\2/g;
const htmlRe = /\b(src|href)="(\.\/[^"?]+\.(?:js|css))(\?v=[^"]*)?"/g;

function walk(dir) {
  return readdirSync(dir).flatMap(f => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? walk(p) : p.endsWith('.js') ? [p] : [];
  });
}
function rewrite(file, re, fn) {
  const a = readFileSync(file, 'utf8'), b = a.replace(re, fn);
  if (a !== b) { writeFileSync(file, b); console.log('updated', file.slice(root.length + 1)); }
}

for (const f of walk(join(root, 'src'))) rewrite(f, jsRe, (_, pre, q, path) => `${pre}${q}${path}?v=${v}${q}`);
for (const page of ['index.html', 'bomb.html']) rewrite(join(root, page), htmlRe, (_, attr, path) => `${attr}="${path}?v=${v}"`);
console.log('version', v);
