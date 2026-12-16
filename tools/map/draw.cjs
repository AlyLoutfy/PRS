// Draws the map pictures of the contact page (src/components/OfficeMap.astro): the streets around the Zug office, from
// OpenStreetMap data, with MapLibre, in style.cjs (the client's version C, 14 Dec), the office's marker in the centre.
// One picture for each size it is shown at, so the names are equally large on every screen: 290 × 205 (desktops),
// 350 × 248 (phones) and 500 × 354 (larger phones and iPads), at 3, 3 and 2.4 times that for sharp screens, as WebP in
// src/assets/map/. They are pictures of the site's own: nothing is loaded from a map service when the page is visited.
// Run it again when the office moves or the area changes:
//
//   cd tools/map && npm install && node draw.cjs
//
// It loads the map data and the names' letters from OpenFreeMap (tiles.openfreemap.org) while it draws, and needs
// Playwright's Chromium (as the checks do). The data is © OpenStreetMap contributors (ODbL), its tiles © OpenMapTiles
// (CC BY 4.0): both are credited below the map (OfficeMap.astro); OpenFreeMap, which serves them, leaves its own name
// optional.
const { chromium } = require('playwright');
const sharp = require('sharp');
const http = require('node:http');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const style = require('./style.cjs');

const out = join(__dirname, '../../src/assets/map');
const lib = join(__dirname, 'node_modules/maplibre-gl/dist');
// the lake's name in the lake, and the two streets' names along them (in the 290 × 205 frame)
const LAKE = '8.5121218,47.1664325,Zugersee';
const STREETS = [{ street: 'Vorstadt', x: 121, y: 44, len: 100 }, { street: 'Ägeristrasse', x: 242, y: 140, len: 110 }];
const SIZES = [
  { w: 290, h: 205, scale: 3 },
  { w: 350, h: 248, scale: 3 },
  { w: 500, h: 354, scale: 2.4 },
];

const files = {
  '/': [readFileSync(join(__dirname, 'render.html')), 'text/html'],
  '/style.json': [JSON.stringify(style), 'application/json'],
  '/maplibre-gl.js': [readFileSync(join(lib, 'maplibre-gl.js')), 'text/javascript'],
  '/maplibre-gl.css': [readFileSync(join(lib, 'maplibre-gl.css')), 'text/css'],
};
const server = http.createServer((req, res) => {
  const f = files[new URL(req.url, 'http://x').pathname];
  res.writeHead(f ? 200 : 404, { 'Content-Type': f ? f[1] : 'text/plain' });
  res.end(f ? f[0] : 'not found');
});

server.listen(0, '127.0.0.1', async () => {
  const base = `http://127.0.0.1:${server.address().port}/`;
  // WebGL without a graphics card
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  let failed = false;
  for (const { w, h, scale } of SIZES) {
    const page = await browser.newPage({ viewport: { width: w + 20, height: h + 20 }, deviceScaleFactor: scale });
    page.on('pageerror', (e) => console.log('page error', e.message));
    await page.goto(`${base}?${new URLSearchParams({ w, h, lake: LAKE, streets: JSON.stringify(STREETS) })}`);
    await page.waitForFunction(() => window.done || window.err, null, { timeout: 120000 });
    const { err, missing, names } = await page.evaluate(() => ({
      err: window.err, missing: window.missing,
      names: [...new Set(map.queryRenderedFeatures({ layers: ['street_names', 'quarter', 'lake_label'] }).map((f) => f.properties.name))],
    }));
    if (err || missing) { failed = true; console.log(`${w} × ${h}:`, err || `not found: ${missing.join(', ')}`); }
    const file = join(out, `zug-${w}.webp`);
    await sharp(await page.locator('#wrap').screenshot()).webp({ quality: 88, effort: 6 }).toFile(file);
    console.log(`${w} × ${h} → src/assets/map/zug-${w}.webp (${Math.round(w * scale)} × ${Math.round(h * scale)}), names: ${names.join(', ')}`);
    await page.close();
  }
  await browser.close();
  server.close();
  process.exitCode = failed ? 1 : 0;
});
