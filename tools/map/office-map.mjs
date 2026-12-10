// Draws the map beside the contact form (src/components/OfficeMap.astro) from OpenStreetMap data: the streets,
// buildings, green spaces and water around the Zug office, in the site's colours, as SVG files in public/map/ — a tall
// one for the desktop column and a wide one for iPads and phones, each centred on the office (the page puts the pin on
// the middle). Nothing is fetched when a page is visited; run it again when the office moves or the area changes:
//
//   node tools/map/office-map.mjs
//
// The data is © OpenStreetMap contributors (ODbL), credited below the map. It is fetched once from a public Overpass
// server (Overpass API; a few seconds).
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

/** Raingässli 1, 6300 Zug (Nominatim) */
const OFFICE = { lat: 47.1674831, lon: 8.5153752 };
/** the files: their size in SVG units (twice the CSS pixels of the frame they fill) and metres per unit */
const MAPS = [
  { file: 'zug-tall.svg', w: 580, h: 720, m: 0.9 }, // desktop: the 290 px column beside the form
  { file: 'zug-wide.svg', w: 1080, h: 720, m: 0.7 }, // iPads and phones: below the form, 3 : 2
];
const SERVERS = ['https://overpass.osm.ch/api/interpreter', 'https://overpass.kumi.systems/api/interpreter'];
/** the water blue since the client's review of 10 Dec (a green-grey before, which made the lake look green) */
const COLORS = { land: '#f2f2f2', green: '#e7ece7', water: '#c4dbea', building: '#e1e1de', street: '#ffffff', rail: '#a3a29d' };
/** street widths in metres, by OpenStreetMap highway class */
const WIDTHS = {
  motorway: 16, trunk: 15, primary: 13, secondary: 11, tertiary: 10, unclassified: 7.5, residential: 7.5,
  living_street: 6.5, pedestrian: 6.5, service: 4, track: 3, footway: 2, path: 2, cycleway: 2, steps: 2, bridleway: 2,
};

const root = join(dirname(fileURLToPath(import.meta.url)), '../..');
const M_PER_DEG = 111320;
const cosLat = Math.cos((OFFICE.lat * Math.PI) / 180);

/* ------------------------------------------------------------------ data */
async function fetchData() {
  // a box a little larger than the largest map
  const half = Math.max(...MAPS.map((p) => (Math.max(p.w, p.h) / 2) * p.m)) + 120;
  const dLat = half / M_PER_DEG;
  const dLon = half / (M_PER_DEG * cosLat);
  const bbox = [OFFICE.lat - dLat, OFFICE.lon - dLon, OFFICE.lat + dLat, OFFICE.lon + dLon].map((v) => v.toFixed(5)).join(',');
  const query = `[out:json][timeout:90];(
    way["highway"](${bbox}); way["building"](${bbox}); way["railway"="rail"](${bbox});
    way["natural"="water"](${bbox}); relation["natural"="water"](${bbox}); way["waterway"~"^(river|stream|canal)$"](${bbox});
    way["leisure"~"^(park|garden|pitch|playground)$"](${bbox}); way["landuse"~"^(grass|meadow|forest|recreation_ground|cemetery|village_green)$"](${bbox});
  );out geom;`;
  for (const server of SERVERS) {
    try {
      const res = await fetch(server, {
        method: 'POST',
        headers: { 'User-Agent': 'prs-site-build/1.0', 'Content-Type': 'application/x-www-form-urlencoded' },
        body: `data=${encodeURIComponent(query)}`,
      });
      if (res.ok) return (await res.json()).elements;
      console.warn(`${server}: ${res.status}`);
    } catch (e) {
      console.warn(`${server}: ${e.message}`);
    }
  }
  throw new Error('no Overpass server answered');
}

/* ------------------------------------------------------------------ geometry */
const project = (p, { w, h, m }) => [((p.lon - OFFICE.lon) * M_PER_DEG * cosLat) / m + w / 2, ((OFFICE.lat - p.lat) * M_PER_DEG) / m + h / 2];

/** the parts of a line inside the rectangle (Liang–Barsky, segment by segment) */
function clipLine(pts, [x0, y0, x1, y1]) {
  const runs = [];
  let run = [];
  for (let i = 1; i < pts.length; i++) {
    const [ax, ay] = pts[i - 1];
    const [bx, by] = pts[i];
    const dx = bx - ax;
    const dy = by - ay;
    let t0 = 0;
    let t1 = 1;
    const inside = [[-dx, ax - x0], [dx, x1 - ax], [-dy, ay - y0], [dy, y1 - ay]].every(([p, q]) => {
      if (p === 0) return q >= 0;
      const r = q / p;
      if (p < 0) { if (r > t1) return false; if (r > t0) t0 = r; } else { if (r < t0) return false; if (r < t1) t1 = r; }
      return true;
    });
    if (!inside) { if (run.length > 1) runs.push(run); run = []; continue; }
    const a = [ax + t0 * dx, ay + t0 * dy];
    const b = [ax + t1 * dx, ay + t1 * dy];
    if (!run.length) run.push(a);
    run.push(b);
    if (t1 < 1) { runs.push(run); run = []; }
  }
  if (run.length > 1) runs.push(run);
  return runs;
}

/** a ring cut to the rectangle (Sutherland–Hodgman) */
function clipRing(pts, [x0, y0, x1, y1]) {
  const edges = [
    [(p) => p[0] >= x0, (a, b) => [x0, a[1] + ((b[1] - a[1]) * (x0 - a[0])) / (b[0] - a[0])]],
    [(p) => p[0] <= x1, (a, b) => [x1, a[1] + ((b[1] - a[1]) * (x1 - a[0])) / (b[0] - a[0])]],
    [(p) => p[1] >= y0, (a, b) => [a[0] + ((b[0] - a[0]) * (y0 - a[1])) / (b[1] - a[1]), y0]],
    [(p) => p[1] <= y1, (a, b) => [a[0] + ((b[0] - a[0]) * (y1 - a[1])) / (b[1] - a[1]), y1]],
  ];
  let out = pts;
  for (const [inside, cut] of edges) {
    const input = out;
    out = [];
    input.forEach((cur, i) => {
      const prev = input[(i + input.length - 1) % input.length];
      if (inside(cur)) {
        if (!inside(prev)) out.push(cut(prev, cur));
        out.push(cur);
      } else if (inside(prev)) out.push(cut(prev, cur));
    });
    if (!out.length) break;
  }
  return out;
}

/** fewer points, at most `tol` units off the line (Douglas–Peucker) */
function simplify(pts, tol) {
  if (pts.length < 3) return pts;
  const keep = new Uint8Array(pts.length);
  keep[0] = keep[pts.length - 1] = 1;
  const stack = [[0, pts.length - 1]];
  while (stack.length) {
    const [a, b] = stack.pop();
    const [ax, ay] = pts[a];
    const [bx, by] = pts[b];
    const len = Math.hypot(bx - ax, by - ay);
    let far = 0;
    let at = -1;
    for (let i = a + 1; i < b; i++) {
      // from the line through a and b; from a itself where they meet (a closed ring)
      const d = len ? Math.abs((bx - ax) * (ay - pts[i][1]) - (ax - pts[i][0]) * (by - ay)) / len : Math.hypot(pts[i][0] - ax, pts[i][1] - ay);
      if (d > far) { far = d; at = i; }
    }
    if (far > tol) { keep[at] = 1; stack.push([a, at], [at, b]); }
  }
  return pts.filter((_, i) => keep[i]);
}

/** joins a multipolygon's ways into closed rings */
function rings(ways) {
  const open = ways.map((w) => w.slice());
  const done = [];
  const same = (p, q) => p.lat === q.lat && p.lon === q.lon;
  while (open.length) {
    let ring = open.pop();
    let grown = true;
    while (!same(ring[0], ring[ring.length - 1]) && grown) {
      grown = false;
      for (let i = 0; i < open.length; i++) {
        const w = open[i];
        const end = ring[ring.length - 1];
        if (same(end, w[0])) ring = ring.concat(w.slice(1));
        else if (same(end, w[w.length - 1])) ring = ring.concat(w.slice(0, -1).reverse());
        else continue;
        open.splice(i, 1);
        grown = true;
        break;
      }
    }
    if (same(ring[0], ring[ring.length - 1])) done.push(ring);
  }
  return done;
}

const fmt = (v) => String(Math.round(v * 10) / 10);
const d = (pts, close) => `M${pts.map(([x, y]) => `${fmt(x)} ${fmt(y)}`).join(' ')}${close ? 'Z' : ''}`;

/* ------------------------------------------------------------------ drawing */
function draw(elements, map) {
  const { w, h, m } = map;
  const pad = 30;
  const box = [-pad, -pad, w + pad, h + pad];
  const areas = { green: [], water: [], building: [], street: [] };
  const lines = new Map(); // "stroke width colour" → path data
  const area = (layer, geometry) => {
    const ring = clipRing(geometry.map((p) => project(p, map)), box);
    const pts = simplify(ring, 0.35);
    if (pts.length > 2) areas[layer].push(d(pts, true));
  };
  const line = (geometry, width, color) => {
    const key = `${fmt(width)} ${color}`;
    for (const run of clipLine(geometry.map((p) => project(p, map)), box)) {
      const pts = simplify(run, 0.35);
      if (pts.length > 1) lines.set(key, (lines.get(key) ?? '') + d(pts, false));
    }
  };
  const closed = (g) => g.length > 3 && g[0].lat === g[g.length - 1].lat && g[0].lon === g[g.length - 1].lon;

  for (const el of elements) {
    const t = el.tags ?? {};
    if (el.type === 'relation') {
      const outer = el.members.filter((mb) => mb.type === 'way' && mb.geometry && mb.role !== 'inner').map((mb) => mb.geometry);
      for (const ring of rings(outer)) area('water', ring);
      continue;
    }
    const g = el.geometry;
    if (!g || t.tunnel || t.covered === 'yes' || t.location === 'underground' || Number(t.layer) < 0) continue;
    if (t.building) { if (closed(g)) area('building', g); continue; }
    if (t.natural === 'water') { if (closed(g)) area('water', g); continue; }
    if (t.leisure || t.landuse) { if (closed(g)) area('green', g); continue; }
    if (t.waterway) { line(g, 4 / m, COLORS.water); continue; }
    if (t.railway === 'rail') { line(g, 1.6, COLORS.rail); continue; }
    if (t.highway) {
      if (t.area === 'yes') { if (closed(g)) area('street', g); continue; }
      const cls = t.highway.replace(/_link$/, '');
      const width = WIDTHS[cls];
      if (width) line(g, (width * (t.highway.endsWith('_link') ? 0.8 : 1)) / m, COLORS.street);
    }
  }

  // the widest streets last, so that the narrow ones run into them
  const strokes = [...lines.entries()]
    .sort(([a], [b]) => (a.endsWith(COLORS.street) - b.endsWith(COLORS.street)) || parseFloat(a) - parseFloat(b))
    .map(([key, path]) => {
      const [width, color] = key.split(' ');
      return `<path d="${path}" stroke="${color}" stroke-width="${width}"/>`;
    });
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">`,
    `<!-- Map data © OpenStreetMap contributors (ODbL), openstreetmap.org/copyright; drawn by tools/map/office-map.mjs -->`,
    `<rect width="${w}" height="${h}" fill="${COLORS.land}"/>`,
    areas.green.length ? `<path d="${areas.green.join('')}" fill="${COLORS.green}"/>` : '',
    areas.water.length ? `<path d="${areas.water.join('')}" fill="${COLORS.water}" fill-rule="evenodd"/>` : '',
    areas.building.length ? `<path d="${areas.building.join('')}" fill="${COLORS.building}"/>` : '',
    areas.street.length ? `<path d="${areas.street.join('')}" fill="${COLORS.street}"/>` : '',
    `<g fill="none" stroke-linecap="round" stroke-linejoin="round">${strokes.join('')}</g>`,
    '</svg>',
  ].join('');
}

const elements = await fetchData();
await mkdir(join(root, 'public/map'), { recursive: true });
for (const map of MAPS) {
  const svg = draw(elements, map);
  await writeFile(join(root, 'public/map', map.file), `${svg}\n`);
  console.log(`public/map/${map.file}: ${(svg.length / 1024).toFixed(0)} KB`);
}
