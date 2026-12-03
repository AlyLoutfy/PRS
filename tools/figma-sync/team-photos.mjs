// Team photos from the Figma file to Sanity (since 3 Dec). The photos in the desktop "Team" frame are the source: a
// person with a photo there gets it on the site, a person without one gets none (the plain grey square). It acts only
// where a person's photo in the file changed since the last run (team-photos.json), so a photo added in the Studio
// stays until the file changes for that person.
//
//   NODE_USE_ENV_PROXY=1 node tools/figma-sync/team-photos.mjs <dir> [--dry]
//
// <dir> holds nodes.json from `figma.mjs nodes <dir>`; the downloaded photos are kept in <dir>/team-photos. Needs the
// Sanity token in studio/.env.local (SANITY_AUTH_TOKEN); the Figma token is added by the session's network proxy.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '../..');
const STATE = join(HERE, 'team-photos.json');
const TEAM_FRAME = '824:8369';
const SANITY = 'https://d4iofbqd.api.sanity.io/v2025-02-19';

const [dir] = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const dry = process.argv.includes('--dry');
if (!dir) throw new Error('usage: node tools/figma-sync/team-photos.mjs <dir with nodes.json> [--dry]');

const fileKey = JSON.parse(readFileSync(join(HERE, 'state.json'), 'utf8')).file;
const token = readFileSync(join(ROOT, 'studio/.env.local'), 'utf8').split('\n').find((l) => l.startsWith('SANITY_AUTH_TOKEN='))?.slice(18).trim();
if (!token) throw new Error('studio/.env.local has no SANITY_AUTH_TOKEN');
const auth = { Authorization: `Bearer ${token}` };
const norm = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/\b(prof|dr)\./g, '').replace(/\s+/g, ' ').trim();

// 1. the file: each "Team Member" — its name (the serif text) and the photo on its square picture
const nodes = JSON.parse(readFileSync(join(dir, 'nodes.json'), 'utf8'));
const frame = Object.values(nodes.nodes).flatMap((n) => n.document.children ?? []).find((f) => f.id === TEAM_FRAME);
if (!frame) throw new Error(`frame ${TEAM_FRAME} (Team) not found`);
const figma = [];
(function walk(n) {
  if (n.name === 'Team Member') {
    let name = null; let fill = null;
    (function inner(m) {
      if (m.type === 'TEXT' && !name && (m.style?.fontFamily ?? '').startsWith('SangBleu')) name = m.characters.trim();
      if (m.type === 'RECTANGLE' && !fill && m.absoluteBoundingBox?.width >= 300) {
        fill = (m.fills ?? []).find((f) => f.type === 'IMAGE' && f.visible !== false) ?? 'none';
      }
      (m.children ?? []).forEach(inner);
    })(n);
    if (name) figma.push({ name, fill: fill === 'none' ? null : fill });
    return;
  }
  (n.children ?? []).forEach(walk);
})(frame);

// 2. Sanity: the members of the team document
const query = async (groq) => {
  const res = await fetch(`${SANITY}/data/query/production?query=${encodeURIComponent(groq)}`, { headers: auth });
  if (!res.ok) throw new Error(`Sanity query ${res.status}`);
  return (await res.json()).result;
};
const members = (await query('*[_id == "team"][0].members[]{ _key, name, "photo": photo.asset._ref }')) ?? [];
const state = existsSync(STATE) ? JSON.parse(readFileSync(STATE, 'utf8')) : {};

// 3. what changed in the file since the last run
const plan = [];
for (const m of members) {
  const f = figma.find((x) => norm(x.name) === norm(m.name));
  if (!f) { console.log(`- ${m.name}: not in the Figma frame, left as it is`); continue; }
  const ref = f.fill?.imageRef ?? null;
  if (Object.hasOwn(state, m._key) && state[m._key] === ref) continue;
  plan.push({ key: m._key, name: m.name, ref, fill: f.fill, had: m.photo ?? null });
}
for (const f of figma) if (!members.some((m) => norm(m.name) === norm(f.name))) console.log(`- ${f.name}: in the file but not in Sanity (add the person in the Studio first)`);
if (!plan.length) { console.log('team photos: nothing changed in the file'); process.exit(0); }
for (const p of plan) console.log(`${dry ? '[dry] ' : ''}${p.name}: ${p.ref ? `photo from the file (${p.ref.slice(0, 8)})` : 'no photo in the file → grey square'}${p.had ? ' (replaces the current one)' : ''}`);
if (dry) process.exit(0);

// 4. download the new photos (the file's image fills) and upload them to Sanity
const needed = plan.filter((p) => p.ref);
let urls = {};
if (needed.length) {
  const res = await fetch(`https://api.figma.com/v1/files/${fileKey}/images`);
  if (!res.ok) throw new Error(`Figma images ${res.status}`);
  urls = (await res.json()).meta?.images ?? {};
}
const out = join(dir, 'team-photos');
mkdirSync(out, { recursive: true });
const mutations = [];
for (const p of plan) {
  const path = `members[_key=="${p.key}"].photo`;
  if (!p.ref) { mutations.push({ patch: { id: 'team', unset: [path] } }); continue; }
  const url = urls[p.ref];
  if (!url) throw new Error(`no download for ${p.name} (${p.ref})`);
  const img = await fetch(url);
  if (!img.ok) throw new Error(`download ${p.name}: ${img.status}`);
  const bytes = Buffer.from(await img.arrayBuffer());
  const type = bytes[0] === 0x89 ? 'image/png' : bytes[0] === 0xff ? 'image/jpeg' : bytes.subarray(8, 12).toString() === 'WEBP' ? 'image/webp' : 'application/octet-stream';
  if (type === 'application/octet-stream') throw new Error(`${p.name}: not a PNG, JPEG or WebP picture`);
  const ext = type.split('/')[1].replace('jpeg', 'jpg');
  writeFileSync(join(out, `${p.key}.${ext}`), bytes);
  const up = await fetch(`${SANITY}/assets/images/production?filename=${p.key}-figma.${ext}`, { method: 'POST', headers: { ...auth, 'Content-Type': type }, body: bytes });
  if (!up.ok) throw new Error(`upload ${p.name}: ${up.status} ${(await up.text()).slice(0, 200)}`);
  const asset = (await up.json()).document._id;
  const photo = { _type: 'image', asset: { _type: 'reference', _ref: asset } };
  // STRETCH with a transform shows only part of the picture: keep that part as the crop (FILL = centred, no crop)
  const t = p.fill.scaleMode === 'STRETCH' ? p.fill.imageTransform : null;
  if (t) {
    const [[sx, , tx], [, sy, ty]] = t;
    const clamp = (v) => Math.min(1, Math.max(0, v));
    const crop = { _type: 'sanity.imageCrop', left: clamp(tx), top: clamp(ty), right: clamp(1 - tx - sx), bottom: clamp(1 - ty - sy) };
    if (crop.left + crop.right + crop.top + crop.bottom > 0.02) photo.crop = crop;
  }
  mutations.push({ patch: { id: 'team', set: { [path]: photo } } });
}
const res = await fetch(`${SANITY}/data/mutate/production?returnIds=true`, { method: 'POST', headers: { ...auth, 'Content-Type': 'application/json' }, body: JSON.stringify({ mutations }) });
if (!res.ok) throw new Error(`Sanity mutate ${res.status} ${(await res.text()).slice(0, 300)}`);
for (const p of plan) state[p.key] = p.ref;
writeFileSync(STATE, JSON.stringify(state, null, 2) + '\n');
console.log(`team photos: ${plan.length} updated in Sanity`);
