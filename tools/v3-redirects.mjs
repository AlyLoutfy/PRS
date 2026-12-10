// Until 2 Dec the site was served under "<base>/v3/"; it is now served at the base. After the build (npm run build)
// this writes a forwarding page at every old address (dist/v3/…) that leads to the same page at its new address,
// keeping the #section (e.g. …/v3/de/contact/#anfrage → …/de/contact/#anfrage), so links shared before still work.
// BASE_PATH as for the build ("/PRS" on GitHub Pages, unset locally).
import { readdirSync, statSync, mkdirSync, writeFileSync } from 'node:fs';
import { join, relative, dirname } from 'node:path';

const DIST = new URL('../dist/', import.meta.url).pathname;
const BASE = (process.env.BASE_PATH || '').replace(/\/+$/, '');
const SKIP = new Set(['v3', '_astro']);

/** the site's pages: dist/index.html and dist/{de,en,es}/…/index.html */
function pages(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (dir === DIST && SKIP.has(name)) continue;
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
console.log(`forwarding pages for the old addresses: ${n} (dist/v3/… → ${BASE || ''}/…)`);
