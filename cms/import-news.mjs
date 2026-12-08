// Import of the old website's news posts (cms/news.json, made by cms/scrape-news.mjs) into Sanity.
//
//   node cms/import-news.mjs --dry-run    print the documents, upload and write nothing
//   node cms/import-news.mjs              upload the pictures and files, write the posts
//
// Each post becomes a published "news" document with a fixed id, news-<old web address> (letters outside a–z
// replaced: "news-interview-with-mimoza-kaci"); running the script again replaces those documents (and only those)
// with the content of news.json. Pictures and the PDF are downloaded from the old website at full size and
// uploaded to Sanity once (an upload is recognised again by its source address). The texts of the news page
// itself ("newsPage": title and introduction in DE / EN / ES) are created only if they don't exist yet, so
// editors' changes are kept. Nothing else in the dataset is touched.
//
// Writing needs a token with write access: SANITY_AUTH_TOKEN, or a line SANITY_AUTH_TOKEN=… in studio/.env.local.
// The token is only sent to Sanity, never printed.
import { readFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const PROJECT = 'd4iofbqd';
const DATASET = 'production';
const API = `https://${PROJECT}.api.sanity.io/v2025-02-19`;
const dryRun = process.argv.includes('--dry-run');

function token() {
  if (process.env.SANITY_AUTH_TOKEN) return process.env.SANITY_AUTH_TOKEN.trim();
  const env = join(root, 'studio', '.env.local');
  const line = existsSync(env) && readFileSync(env, 'utf8').split('\n').find((l) => l.startsWith('SANITY_AUTH_TOKEN='));
  if (!line) throw new Error('No token: set SANITY_AUTH_TOKEN or add it to studio/.env.local');
  return line.slice('SANITY_AUTH_TOKEN='.length).trim().replace(/^["']|["']$/g, '');
}
const auth = () => ({ Authorization: `Bearer ${token()}` });

async function sanity(path, init = {}) {
  const res = await fetch(`${API}${path}`, { ...init, headers: { ...auth(), ...init.headers } });
  // Sanity's error messages never contain the token
  if (!res.ok) throw new Error(`Sanity ${path.split('?')[0]}: ${res.status} ${await res.text()}`);
  return res.json();
}
const query = async (groq, params = {}) => {
  const q = new URLSearchParams({ query: groq });
  for (const [k, v] of Object.entries(params)) q.set(`$${k}`, JSON.stringify(v));
  return (await sanity(`/data/query/${DATASET}?${q}`)).result;
};

/* --------------------------------------------------------------------------------------------- uploads */
const uploaded = new Map();
/** the asset id of a picture or file of the old website: found by its source address, or downloaded and uploaded */
async function asset(kind, url, filename) {
  if (uploaded.has(url)) return uploaded.get(url);
  let id;
  if (dryRun) id = `${kind}-dry-run-${uploaded.size + 1}`;
  else {
    id = await query('*[_type == $type && source.url == $url][0]._id', { type: `sanity.${kind}Asset`, url });
    if (!id) {
      const res = await fetch(url);
      if (!res.ok) throw new Error(`download ${url}: ${res.status}`);
      const type = res.headers.get('content-type') ?? 'application/octet-stream';
      const name = filename ?? decodeURIComponent(new URL(url).pathname.split('/').pop());
      const q = new URLSearchParams({ filename: name, sourceName: 'prime-re-solutions.expert', sourceId: url, sourceUrl: url });
      const out = await sanity(`/assets/${kind === 'image' ? 'images' : 'files'}/${DATASET}?${q}`, {
        method: 'POST',
        headers: { 'Content-Type': type },
        body: Buffer.from(await res.arrayBuffer()),
      });
      id = out.document._id;
      console.log(`  uploaded ${name}`);
    }
  }
  uploaded.set(url, id);
  return id;
}
const ref = (id) => ({ _type: 'reference', _ref: id });

/** a picture of news.json ({_source, alt?, caption?}) as a Sanity image */
async function image(p, extra = {}) {
  return {
    _type: 'image',
    ...extra,
    asset: ref(await asset('image', p._source)),
    ...(p.alt ? { alt: p.alt } : {}),
    ...(p.caption ? { caption: p.caption } : {}),
  };
}

/** the body of a post: text blocks as they are, pictures, galleries and files with their uploads */
async function body(blocks) {
  const out = [];
  for (const b of blocks) {
    switch (b._type) {
      case 'block':
        out.push(b);
        break;
      case 'image':
        out.push(await image(b, { _key: b._key }));
        break;
      case 'gallery': {
        const images = [];
        for (const p of b.images) images.push(await image(p, { _key: p._key }));
        out.push({ _type: 'gallery', _key: b._key, images });
        break;
      }
      case 'video':
        out.push(b);
        break;
      case 'download':
        out.push({ _type: 'download', _key: b._key, title: b.title, file: { _type: 'file', asset: ref(await asset('file', b._source, b._filename)) } });
        break;
      default:
        throw new Error(`unknown block type ${b._type}`);
    }
  }
  return out;
}

/** Sanity ids allow only a–z, 0–9, "-", "_" and "."; accents are dropped (ç → c) */
const docId = (slug) => `news-${slug.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-zA-Z0-9_-]/g, '-')}`;

/* ----------------------------------------------------------------------------------------------- write */
const posts = JSON.parse(readFileSync(join(root, 'cms', 'news.json'), 'utf8'));
const docs = [];
for (const p of posts) {
  console.log(`${p.date.slice(0, 10)}  ${p.title}`);
  docs.push({
    _id: docId(p.slug),
    _type: 'news',
    title: p.title,
    slug: { _type: 'slug', current: p.slug },
    date: p.date,
    ...(p.author ? { author: p.author } : {}),
    lang: p.lang,
    ...(p.categories.length ? { categories: p.categories } : {}),
    ...(p.mainImage ? { mainImage: await image(p.mainImage) } : {}),
    body: await body(p.body),
  });
}
if (new Set(docs.map((d) => d._id)).size !== docs.length) throw new Error('two posts would get the same id');

const newsPage = {
  _id: 'newsPage',
  _type: 'newsPage',
  title: { _type: 'localeString', de: 'Aktuelles', en: 'News', es: 'Novedades' },
  intro: {
    label: { _type: 'localeString', de: 'Aktuelles', en: 'News', es: 'Novedades' },
    text: {
      _type: 'localeText',
      // English: the sentence of the old news page; German and Spanish translated from it
      de: 'Bleiben Sie mit Prime Re Solutions auf dem Laufenden: Hier finden Sie unsere neuesten Publikationen, Interviews und Neuigkeiten zu Marktentwicklungen und kommenden Workshops.',
      en: 'Stay up to date with Prime Re Solutions: here you can find our latest publications, interviews and news on market developments and upcoming workshops.',
      es: 'Manténgase al día con Prime Re Solutions: aquí encontrará nuestras últimas publicaciones, entrevistas y noticias sobre la evolución del mercado y los próximos talleres.',
    },
  },
};

const mutations = [{ createIfNotExists: newsPage }, ...docs.map((d) => ({ createOrReplace: d }))];
if (dryRun) {
  console.log(JSON.stringify(mutations, null, 2));
} else {
  const drafts = await query('*[_id in $ids]._id', { ids: docs.map((d) => `drafts.${d._id}`) });
  const out = await sanity(`/data/mutate/${DATASET}?returnIds=true&visibility=sync`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ mutations }),
  });
  console.log(`wrote ${out.results.length} documents (newsPage only if it was missing): ${docs.map((d) => d._id).join(', ')}`);
  if (drafts.length) console.log(`Note: unpublished drafts exist for ${drafts.join(', ')}; the Studio shows those until they are published or discarded.`);
}
