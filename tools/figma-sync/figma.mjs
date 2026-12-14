// Figma ↔ site sync helper (see README.md). The Figma token is not in here: the session's network proxy adds it to
// requests to api.figma.com. Run with NODE_USE_ENV_PROXY=1 where Node's fetch must go through a proxy.
//
//   node tools/figma-sync/figma.mjs status          what changed since the last applied state (cheap calls only)
//   node tools/figma-sync/figma.mjs nodes <dir>     the current nodes of the three pages → <dir>/nodes.json (Tier 1)
//   node tools/figma-sync/figma.mjs baseline <dir>  unpack the last applied state → <dir>/baseline.json
//   node tools/figma-sync/figma.mjs applied <dir>   after applying: <dir>/nodes.json becomes the new baseline
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { gzipSync, gunzipSync } from 'node:zlib';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const STATE = join(HERE, 'state.json');
const BASELINE = join(HERE, 'baseline.json.gz');
const state = JSON.parse(readFileSync(STATE, 'utf8'));
const API = `https://api.figma.com/v1/files/${state.file}`;
const save = () => writeFileSync(STATE, JSON.stringify(state, null, 2) + '\n');

async function get(path) {
  const res = await fetch(API + path);
  if (res.status === 429) {
    const wait = Number(res.headers.get('retry-after') || 3600);
    return { limited: new Date(Date.now() + wait * 1000).toISOString() };
  }
  if (!res.ok) throw new Error(`${path}: ${res.status} ${(await res.text()).slice(0, 200)}`);
  return { data: await res.json() };
}

const [cmd, dir] = process.argv.slice(2);
if (cmd === 'status') {
  const meta = await get('/meta');
  const versions = await get('/versions');
  // comments need the token scope "Comments: Read-only"; without it they are simply not listed
  const comments = await get('/comments').catch(() => ({ data: { comments: [] }, unreadable: true }));
  const file = meta.data?.file ?? meta.data ?? {};
  const lastEdit = file.last_touched_at ?? null;
  // the endpoints round differently (with / without milliseconds): compare as times, 1 s tolerance
  const applied = Date.parse(state.applied.lastModified);
  const after = (t) => Date.parse(t) - applied > 1000;
  const saved = (versions.data?.versions ?? []).filter((v) => after(v.created_at));
  const notes = (comments.data?.comments ?? []).filter((c) => after(c.created_at) && !c.resolved_at);
  const quietMinutes = lastEdit ? Math.round((Date.now() - Date.parse(lastEdit)) / 60000) : null;
  const changed = !!lastEdit && after(lastEdit);
  const blocked = state.tier1BlockedUntil && Date.parse(state.tier1BlockedUntil) > Date.now() ? state.tier1BlockedUntil : null;
  console.log(JSON.stringify({
    changed, lastEdit, quietMinutes, savedVersionsSince: saved.map((v) => v.created_at),
    newComments: comments.unreadable ? 'not readable with this token' : notes.map((c) => ({ at: c.created_at, node: c.client_meta?.node_id, text: c.message.slice(0, 300) })),
    applied: state.applied, tier1BlockedUntil: blocked,
    next: !changed ? 'nothing to do' : blocked ? `wait: Figma limit until ${blocked}` : quietMinutes < state.quietMinutes ? `wait: last edit ${quietMinutes} min ago` : 'fetch nodes and apply',
  }, null, 2));
} else if (cmd === 'nodes') {
  mkdirSync(dir, { recursive: true });
  // the file's last touch, read first: "applied" records the later of it and the content's lastModified, so a touch
  // that does not change lastModified (seen 3 Dec) does not make the next status ask for another full read
  const meta = await get('/meta').catch(() => null);
  const touchedAt = (meta?.data?.file ?? meta?.data ?? {}).last_touched_at ?? null;
  const r = await get(`/nodes?ids=${state.pages.join(',')}`);
  if (r.limited) { state.tier1BlockedUntil = r.limited; save(); console.log(`Figma limit reached; next try after ${r.limited}`); process.exit(2); }
  writeFileSync(join(dir, 'nodes.json'), JSON.stringify({ ...r.data, touchedAt }));
  console.log('saved', join(dir, 'nodes.json'), 'version', r.data.version, 'lastModified', r.data.lastModified);
} else if (cmd === 'baseline') {
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'baseline.json'), gunzipSync(readFileSync(BASELINE)));
  console.log('unpacked', join(dir, 'baseline.json'), 'applied', JSON.stringify(state.applied));
} else if (cmd === 'applied') {
  const d = JSON.parse(readFileSync(join(dir, 'nodes.json'), 'utf8'));
  delete d.thumbnailUrl; // a signed link to the file's thumbnail, which nothing reads, and the baseline is committed
  writeFileSync(BASELINE, gzipSync(JSON.stringify(d), { level: 9 }));
  const last = [d.lastModified, d.touchedAt].filter(Boolean).sort((a, b) => Date.parse(b) - Date.parse(a))[0];
  state.applied = { version: d.version, lastModified: last, appliedAt: new Date().toISOString() };
  save();
  console.log('baseline updated to', JSON.stringify(state.applied));
} else {
  console.log('usage: figma.mjs status | nodes <dir> | baseline <dir> | applied <dir>');
  process.exit(1);
}
