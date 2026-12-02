// v3 used to be served under "<base>/v3/"; since it became the main site it is served at the base. After the build
// (npm run build) this writes a forwarding page at every old v3 address (dist/v3/…) that leads to the same page at
// its new address, keeping the #section (e.g. …/v3/de/contact/#anfrage → …/de/contact/#anfrage).
// BASE_PATH as for the build ("/PRS" on GitHub Pages, unset locally).
import { readdirSync, statSync, mkdirSync, writeFileSync } from 'node:fs';
import { join, relative, dirname } from 'node:path';

const DIST = new URL('../dist/', import.meta.url).pathname;
const BASE = (process.env.BASE_PATH || '').replace(/\/+$/, '');
const OTHER = new Set(['v1', 'v2', 'v3', 'v4', '_astro']);

/** the main site's pages: dist/index.html and dist/{de,en,es}/…/index.html */
function pages(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (dir === DIST && OTHER.has(name)) continue;
    if (statSync(p).isDirectory()) pages(p, out);
    else if (name === 'index.html') out.push(p);
  }
  return out;
}

const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
let n = 0;
for (const page of pages(DIST)) {
  const rel = relative(DIST, dirname(page)); // "" or "de/contact"
  const target = `${BASE}/${rel ? `${rel}/` : ''}`;
  const lang = rel.split('/')[0] || 'de';
  const file = join(DIST, 'v3', rel, 'index.html');
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, `<!doctype html>
<html lang="${lang === 'en' ? 'en' : lang === 'es' ? 'es' : 'de-CH'}">
<head>
<meta charset="utf-8">
<title>PRS Prime Re Solutions</title>
<meta name="robots" content="noindex">
<link rel="canonical" href="${esc(target)}">
<meta http-equiv="refresh" content="0; url=${esc(target)}">
<script>location.replace(${JSON.stringify(target)} + location.search + location.hash);</script>
</head>
<body><a href="${esc(target)}">PRS Prime Re Solutions</a></body>
</html>
`);
  n++;
}
console.log(`v3 forwarding pages: ${n} (dist/v3/… → ${BASE || ''}/…)`);
