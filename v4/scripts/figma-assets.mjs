// Builds v4's pictures (same files and crops as v3) from the original files in the Figma file (PRS_Rebranding / 03_Web Design), framed
// exactly as the design frames them. The results are committed; run again only when a source changes:
//   node v3/scripts/figma-assets.mjs <folder>
// <folder> holds the image fills of the Figma file, downloaded with the REST API (GET /v1/files/:key/images)
// and saved as "<first 10 characters of the imageRef>.<jpg|png>".
//
// Crops come from Figma: for "crop" fills the image transform [[a, 0, tx], [0, d, ty]] shows the image
// region x ∈ [tx, tx + a], y ∈ [ty, ty + d] (fractions of the image), for "fill" fills the image covers the
// frame, centred. Where the design shows a picture at several sizes (hero: desktop 1440 × 750, iPad 834 × 700,
// phone 390 × 600) each size gets its own crop, and the page picks one with <picture> media queries.
// Team portraits, favicons and the social image are the same files v2 uses and are copied from v2/public.
import { copyFileSync, existsSync, mkdirSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const here = dirname(fileURLToPath(import.meta.url));
const out = join(here, '..', 'public');
const v2 = join(here, '..', '..', 'v2', 'public');
const src = process.argv[2];
if (!src || !existsSync(src)) {
  console.error('usage: node v3/scripts/figma-assets.mjs <folder with the Figma image fills>');
  process.exit(1);
}
const file = (ref) => {
  const f = readdirSync(src).find((n) => n.startsWith(ref));
  if (!f) throw new Error(`missing source ${ref}`);
  return join(src, f);
};
const kb = (n) => `${(n / 1024).toFixed(1)} kB`;

/** region in source pixels from a Figma crop transform */
async function fromTransform(ref, [a, tx, d, ty]) {
  const { width, height } = await sharp(file(ref)).metadata();
  return { left: tx * width, top: ty * height, width: a * width, height: d * height };
}
/** region covering a frame of the given aspect ratio, centred (Figma "fill") */
async function cover(ref, aspect) {
  const { width, height } = await sharp(file(ref)).metadata();
  return width / height > aspect
    ? { left: (width - height * aspect) / 2, top: 0, width: height * aspect, height }
    : { left: 0, top: (height - width / aspect) / 2, width, height: width / aspect };
}
/** region of the given aspect ratio around a centre, as large as `h` (source px) allows, kept inside the image */
async function around(ref, cx, cy, h, aspect) {
  const { width, height } = await sharp(file(ref)).metadata();
  let w = h * aspect;
  if (w > width) { w = width; h = w / aspect; }
  if (h > height) { h = height; w = h * aspect; }
  const left = Math.min(Math.max(cx - w / 2, 0), width - w);
  const top = Math.min(Math.max(cy - h / 2, 0), height - h);
  return { left, top, width: w, height: h };
}

async function emit(ref, region, name, widths, aspect, opts = {}) {
  const r = { left: Math.round(region.left), top: Math.round(region.top), width: Math.round(region.width), height: Math.round(region.height) };
  for (const w of widths) {
    const h = Math.round(w / aspect);
    let img = sharp(file(ref)).extract(r).resize(w, h, { fit: 'fill', kernel: 'lanczos3' });
    if (opts.flatten) img = img.flatten({ background: opts.flatten });
    const info = await img.webp({ quality: opts.quality ?? 80, effort: 6, smartSubsample: true }).toFile(join(out, `${name}-${w}.webp`));
    console.log(`${name}-${w}.webp ${info.width}×${info.height} ${kb(info.size)} (from ${r.width}×${r.height} at ${r.left},${r.top})`);
  }
}

mkdirSync(join(out, 'photos'), { recursive: true });
mkdirSync(join(out, 'art'), { recursive: true });
mkdirSync(join(out, 'clients'), { recursive: true });
mkdirSync(join(out, 'brand'), { recursive: true });
mkdirSync(join(out, 'team'), { recursive: true });

// ---- Hero: three slides (Figma: Homepage hero + the two frames to its right) ---------------------------
const DESK = 1440 / 750, IPAD = 834 / 700, PHONE = 390 / 600;
// A — "Wissen wird stärker …": desktop and iPad crops from the design, phone = fill
await emit('d043da18d2', await fromTransform('d043da18d2', [1, 0, 0.3472982, 0.1864375]), 'photos/hero-a-desktop', [1520, 960], DESK, { quality: 78 });
await emit('d043da18d2', await fromTransform('d043da18d2', [1, 0, 0.5596749, 0.1602155]), 'photos/hero-a-ipad', [1520, 834], IPAD, { quality: 78 });
await emit('d043da18d2', await cover('d043da18d2', PHONE), 'photos/hero-a-phone', [1170, 780], PHONE, { quality: 78 });
// B — "Ein Modell ist so gut wie die Fragen …" (autumn valley). Figma squeezes this photo by 15 % to fit;
// here the same horizontal band is kept and the sides are trimmed instead, so nothing is distorted.
{
  const { width, height } = await sharp(file('f460def756')).metadata();
  const cx = (0.1339422 + 0.7305936 / 2) * width, cy = (0.2730794 + 0.2537339 / 2) * height;
  await emit('f460def756', await around('f460def756', cx, cy, 0.2537339 * height, DESK), 'photos/hero-b-desktop', [1520, 960], DESK, { quality: 78 });
  await emit('f460def756', await around('f460def756', cx, cy, 0.2537339 * height * 1.6118, IPAD), 'photos/hero-b-ipad', [1520, 834], IPAD, { quality: 78 });
  await emit('f460def756', await around('f460def756', cx, cy, height * 0.75, PHONE), 'photos/hero-b-phone', [1170, 780], PHONE, { quality: 78 });
}
// D — "Ein Urteil ist so viel wert wie seine Unabhängigkeit." (glacier ice)
{
  const { width, height } = await sharp(file('fedceade89')).metadata();
  const cx = 0.5 * width, cy = (0.6123844 + 0.387739 / 2) * height;
  await emit('fedceade89', await fromTransform('fedceade89', [1, 0, 0.387739, 0.6123844]), 'photos/hero-d-desktop', [1520, 960], DESK, { quality: 78 });
  await emit('fedceade89', await around('fedceade89', cx, cy, 0.387739 * height * 1.6118, IPAD), 'photos/hero-d-ipad', [1520, 834], IPAD, { quality: 78 });
  await emit('fedceade89', await around('fedceade89', cx, cy, height, PHONE), 'photos/hero-d-phone', [1170, 780], PHONE, { quality: 78 });
}

// ---- Photographs next to text ("Text + Bild", 610 × 433; phone 350 × 249; iPad portrait 268 × 378) --------
const TB = 610 / 433, TB_IPAD = 268 / 378;
await emit('308f3d2bbd', await fromTransform('308f3d2bbd', [0.6473752, 0.1764088, 0.3619567, 0.4717518]), 'photos/lake', [1220, 610], TB);
await emit('308f3d2bbd', { left: 406, top: 420, width: 1531, height: 2160 }, 'photos/lake-portrait', [804, 536], TB_IPAD); // iPad frame, matched to the Figma render
await emit('98af207cb7', await fromTransform('98af207cb7', [0.9389358, 0.0609861, 1, 0]), 'photos/glacier', [1220, 610], TB);
await emit('98af207cb7', { left: 980, top: 0, width: 894, height: 1261 }, 'photos/glacier-portrait', [804, 536], TB_IPAD); // iPad frame, matched to the Figma render

// ---- Paintings (cards 397 × 281; phone 350 × 247.7 — same proportions) -------------------------------
const CARD = 397 / 281;
const paintings = [
  ['census', '4ab6196aa6', 'fill'],
  ['harvesters', 'db9258bcba', 'fill'],
  ['gisze', 'a218906ffa', [1, 0, 0.6207825, 0.1043537]],
  ['ambassadors', '323090a34a', [1, 0, 0.7186701, 0.0445752]],
  ['goldsmith', '0dcaba0540', [0.879975, 0.0431203, 0.5406239, 0.1396205]],
  ['palamedesz', '01167725c7', [0.8571056, 0.070516, 1, 0]],
  ['steen', 'd684811ec3', [1, 0, 0.8543249, 0.0714598]],
  ['athens', 'af44cdaee5', [0.2539018, 0.6680204, 0.2317868, 0.5583277]],
];
for (const [name, ref, t] of paintings) {
  const region = t === 'fill' ? await cover(ref, CARD) : await fromTransform(ref, t);
  region.left = Math.max(0, region.left);
  await emit(ref, region, `art/${name}`, [800, 400], CARD, { quality: 82 });
}

// ---- Client logos (48 px high in the design → 96 px files) -----------------------------------------------
const clients = [
  ['swiss-re', 'bf6d41a40a'], ['zurich', '60a4eef368'], ['munich-re', 'e02772e7b9'], ['world-bank', 'a4165c4dfb'],
  ['rimac', '9c74c2bb2d'], ['allianz', 'f79e79a21b'], ['helvetia', '62125df815'], ['amf', 'ba6b474192'],
  ['scor', '91efa8f12c'], ['six', '833f154d87'], ['mapfre', 'c5694eae02'], ['sompo', '169e99321e'],
];
for (const [name, ref] of clients) {
  const info = await sharp(file(ref)).resize({ height: 96 }).webp({ lossless: true, effort: 6 }).toFile(join(out, 'clients', `${name}.webp`));
  console.log(`clients/${name}.webp ${info.width}×${info.height} ${kb(info.size)}`);
}

// ---- Logo (Figma "PRS Logo Blue", 102 × 36.7 in the navigation → 3× file) ------------------------------
{
  const info = await sharp(file('de46c8caf8')).resize({ width: 306 }).png({ compressionLevel: 9, palette: true, quality: 100 }).toFile(join(out, 'brand', 'prs-logo.png'));
  console.log(`brand/prs-logo.png ${info.width}×${info.height} ${kb(info.size)}`);
}

// ---- Same files as v2 -------------------------------------------------------------------------------------
// Carla Bellido Balbuena is no longer in the Figma team grid.
for (const f of readdirSync(join(v2, 'team')).filter((n) => !n.startsWith('carla-'))) copyFileSync(join(v2, 'team', f), join(out, 'team', f));
for (const f of ['favicon-64.png', 'apple-touch-icon.png', 'og.jpg']) copyFileSync(join(v2, f), join(out, f));
console.log('team portraits, favicons and og.jpg copied from v2/public');
