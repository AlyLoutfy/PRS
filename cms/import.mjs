// One-time import of the website content into Sanity: the texts (German, English and Spanish) and, with
// --images, the original pictures of the Figma file with the design's crops stored as each picture's crop and
// focus point (so they can be re-framed in the Studio).
//
//   node cms/import.mjs --dry-run                    print the documents, write nothing
//   node cms/import.mjs                              write the documents (without pictures)
//   node cms/import.mjs --images <figma fills dir>   write the documents with pictures
//
// The content comes from cms/seed.json: the texts of v4 as they were when the site moved to Sanity (the pictures
// are marked {"_seedImage": "<name>"}). <figma fills dir> holds the image fills of the Figma file, downloaded with
// the Figma REST API and named by the first 10 characters of their imageRef; the crop rules below are the
// design's. Team portraits come from cms/seed-team/. Writing needs a token with write access: SANITY_AUTH_TOKEN,
// or studio/.env.local. Every document is replaced as a whole: run this only before editors start working.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { dirname, join, basename, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const PROJECT = 'd4iofbqd';
const DATASET = 'production';
const API = `https://${PROJECT}.api.sanity.io/v2025-02-19`;

const args = process.argv.slice(2);
const dryRun = args.includes('--dry-run');
const imagesDir = args.includes('--images') ? args[args.indexOf('--images') + 1] : null;
if (imagesDir && !existsSync(imagesDir)) throw new Error(`no such folder: ${imagesDir}`);

function token() {
  if (process.env.SANITY_AUTH_TOKEN) return process.env.SANITY_AUTH_TOKEN;
  const env = join(root, 'studio', '.env.local');
  const line = existsSync(env) && readFileSync(env, 'utf8').split('\n').find((l) => l.startsWith('SANITY_AUTH_TOKEN='));
  if (!line) throw new Error('No token: set SANITY_AUTH_TOKEN or add it to studio/.env.local');
  return line.slice('SANITY_AUTH_TOKEN='.length).trim();
}

// ---- pictures: original Figma fills, uploaded once each, with the design's crop per use
const DESK = 1440 / 750, IPAD = 834 / 700, PHONE = 390 / 600, TB = 610 / 433, TB_IPAD = 268 / 378, CARD = 397 / 281;
const fill = (ref) => {
  const f = readdirSync(imagesDir).find((n) => n.startsWith(ref));
  if (!f) throw new Error(`missing Figma fill ${ref}`);
  return join(imagesDir, f);
};
const size = async (file) => {
  const { width, height } = await sharp(file).metadata();
  return { width, height };
};
// regions in source pixels — the same rules as v3/scripts/figma-assets.mjs
const fromTransform = ([a, tx, d, ty]) => ({ width: W, height: H }) => ({ left: tx * W, top: ty * H, width: a * W, height: d * H });
const cover = (aspect) => ({ width: W, height: H }) =>
  W / H > aspect ? { left: (W - H * aspect) / 2, top: 0, width: H * aspect, height: H } : { left: 0, top: (H - W / aspect) / 2, width: W, height: W / aspect };
const around = (cx, cy, h, aspect) => ({ width: W, height: H }) => {
  const [x, y, hh] = [cx * W, cy * H, h * H];
  let w = hh * aspect, h2 = hh;
  if (w > W) { w = W; h2 = w / aspect; }
  if (h2 > H) { h2 = H; w = h2 * aspect; }
  return { left: Math.min(Math.max(x - w / 2, 0), W - w), top: Math.min(Math.max(y - h2 / 2, 0), H - h2), width: w, height: h2 };
};
const fixed = (left, top, width, height) => () => ({ left, top, width, height });

const B = { cx: 0.1339422 + 0.7305936 / 2, cy: 0.2730794 + 0.2537339 / 2, h: 0.2537339 };
const D = { cx: 0.5, cy: 0.6123844 + 0.387739 / 2, h: 0.387739 };
const PICTURES = {
  'hero-a-desktop': ['d043da18d2', fromTransform([1, 0, 0.3472982, 0.1864375])],
  'hero-a-ipad': ['d043da18d2', fromTransform([1, 0, 0.5596749, 0.1602155])],
  'hero-a-phone': ['d043da18d2', cover(PHONE)],
  'hero-b-desktop': ['f460def756', around(B.cx, B.cy, B.h, DESK)],
  'hero-b-ipad': ['f460def756', around(B.cx, B.cy, B.h * 1.6118, IPAD)],
  'hero-b-phone': ['f460def756', around(B.cx, B.cy, 0.75, PHONE)],
  'hero-d-desktop': ['fedceade89', fromTransform([1, 0, 0.387739, 0.6123844])],
  'hero-d-ipad': ['fedceade89', around(D.cx, D.cy, D.h * 1.6118, IPAD)],
  'hero-d-phone': ['fedceade89', around(D.cx, D.cy, 1, PHONE)],
  lake: ['308f3d2bbd', fromTransform([0.6473752, 0.1764088, 0.3619567, 0.4717518])],
  'lake-portrait': ['308f3d2bbd', fixed(406, 420, 1531, 2160)],
  glacier: ['98af207cb7', fromTransform([0.9389358, 0.0609861, 1, 0])],
  'glacier-portrait': ['98af207cb7', fixed(980, 0, 894, 1261)],
  'art-census': ['4ab6196aa6', cover(CARD)],
  'art-harvesters': ['db9258bcba', cover(CARD)],
  'art-gisze': ['a218906ffa', fromTransform([1, 0, 0.6207825, 0.1043537])],
  'art-ambassadors': ['323090a34a', fromTransform([1, 0, 0.7186701, 0.0445752])],
  'art-goldsmith': ['0dcaba0540', fromTransform([0.879975, 0.0431203, 0.5406239, 0.1396205])],
  'art-palamedesz': ['01167725c7', fromTransform([0.8571056, 0.070516, 1, 0])],
  'art-steen': ['d684811ec3', fromTransform([1, 0, 0.8543249, 0.0714598])],
  'art-athens': ['af44cdaee5', fromTransform([0.2539018, 0.6680204, 0.2317868, 0.5583277])],
  'client-swiss-re': ['bf6d41a40a'], 'client-zurich': ['60a4eef368'], 'client-munich-re': ['e02772e7b9'],
  'client-world-bank': ['a4165c4dfb'], 'client-rimac': ['9c74c2bb2d'], 'client-allianz': ['f79e79a21b'],
  'client-helvetia': ['62125df815'], 'client-amf': ['ba6b474192'], 'client-scor': ['91efa8f12c'],
  'client-six': ['833f154d87'], 'client-mapfre': ['c5694eae02'], 'client-sompo': ['169e99321e'],
};

const uploads = new Map(); // file → asset id
async function upload(file) {
  if (uploads.has(file)) return uploads.get(file);
  const type = { '.jpg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp' }[extname(file)];
  const res = await fetch(`${API}/assets/images/${DATASET}?filename=${encodeURIComponent(basename(file))}`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token()}`, 'Content-Type': type },
    body: readFileSync(file),
  });
  if (!res.ok) throw new Error(`upload ${basename(file)}: ${res.status} ${await res.text()}`);
  const id = (await res.json()).document._id;
  uploads.set(file, id);
  console.log(`uploaded ${basename(file)} → ${id}`);
  return id;
}

const clamp = (v) => Math.min(1, Math.max(0, v));
/** an image field: the uploaded file, and for Figma crops the crop and a focus point on the cropped area */
async function picture(key) {
  if (!imagesDir) return undefined;
  let file, region;
  if (key.startsWith('team-')) file = join(root, 'cms', 'seed-team', `${key.slice(5)}.webp`);
  else {
    const [ref, rule] = PICTURES[key] ?? [];
    if (!ref) throw new Error(`no picture rule for ${key}`);
    file = fill(ref);
    if (rule) region = rule(await size(file));
  }
  const image = { _type: 'image', asset: { _type: 'reference', _ref: await upload(file) } };
  if (!region) return image;
  const { width: W, height: H } = await size(file);
  const r = { ...region, left: Math.max(0, region.left) };
  image.crop = {
    _type: 'sanity.imageCrop',
    left: clamp(r.left / W), top: clamp(r.top / H),
    right: clamp(1 - (r.left + r.width) / W), bottom: clamp(1 - (r.top + r.height) / H),
  };
  image.hotspot = {
    _type: 'sanity.imageHotspot',
    x: clamp((r.left + r.width / 2) / W), y: clamp((r.top + r.height / 2) / H),
    width: clamp(r.width / W), height: clamp(r.height / H),
  };
  return image;
}

// ---- the documents: cms/seed.json with the picture markers replaced (or removed when not uploading)
const seed = JSON.parse(readFileSync(join(root, 'cms', 'seed.json'), 'utf8'));
async function withPictures(v) {
  if (Array.isArray(v)) {
    const out = [];
    for (const x of v) out.push(await withPictures(x)); // one upload at a time
    return out;
  }
  if (v && typeof v === 'object') {
    if (v._seedImage) return picture(v._seedImage);
    const out = {};
    for (const [k, x] of Object.entries(v)) out[k] = await withPictures(x);
    return out;
  }
  return v;
}
const docs = [];
for (const d of seed) docs.push(await withPictures(d));

// drop undefined fields (pictures when not uploading, optional values)
const clean = (v) =>
  Array.isArray(v) ? v.map(clean)
  : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).filter(([, x]) => x !== undefined).map(([k, x]) => [k, clean(x)]))
  : v;
const mutations = docs.map((d) => ({ createOrReplace: clean(d) }));

if (dryRun) {
  console.log(JSON.stringify(mutations.map((m) => m.createOrReplace), null, 2));
} else {
  const res = await fetch(`${API}/data/mutate/${DATASET}?returnIds=true&visibility=sync`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token()}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ mutations }),
  });
  if (!res.ok) throw new Error(`mutate: ${res.status} ${await res.text()}`);
  const out = await res.json();
  console.log(`wrote ${out.results.length} documents: ${out.results.map((r) => r.id).join(', ')}`);
}
