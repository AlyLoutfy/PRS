// One-time copy of the news posts of the old website (www.prime-re-solutions.expert, a Wix blog) into
// cms/news.json, which cms/import-news.mjs then writes to Sanity.
//
//   node cms/scrape-news.mjs          the 16 posts below (SLUGS)
//   node cms/scrape-news.mjs --all    every published post of the old blog (107 on 8 Dec 2026), newest first;
//                                     check LANGUAGE below first: the old blog marks every post as English, but
//                                     some older ones are in Spanish or German
//
// The posts are read from the blog's own data (the structured rich text the old post pages are rendered from),
// so every word, line break, link, bold and italic passage, picture, gallery, video and PDF stays as it was.
// Nothing is rewritten, shortened or translated. Pictures are referenced by their original files at full
// resolution (Wix's resizing removed); the import uploads them. Not copied: views, likes, comments, share buttons,
// "min read", "Updated", "Recent posts" (Wix's interface, not content).
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const SITE = 'https://www.prime-re-solutions.expert';
const BLOG_APP = '14bcded7-0066-7c35-14d7-466cb3f09103';

/** The posts of the old news page (/news lists the 15 newest) and the ISO 27001 post it links with its badge. */
const SLUGS = [
  'frank-is-65',
  'swiss-ministry-of-energy',
  'afsa-final-phase',
  'prime-re-solutions-wishes-you-happy-holidays-and-a-wonderful-start-into-the-new-year-2026',
  'praktikumserfahrung-von-theo',
  'workshop-in-skopje',
  'interview-with-mimoza-kaçi',
  'new-research-from-our-expert-michel-dacorogna-on-time-related-risk-measurement',
  'prs-recognized-by-european-authorities-forexpertise-in-pension-risk-assessment',
  'prime-re-solutions-wishes-you-happy-holidays-and-a-wonderful-start-into-the-new-year-2025',
  'colombia-travel',
  'master-thesis-of-marc-moneta-pricing-strategies-in-latvian-mtpl-insurance',
  'world-bank-workshop-albania',
  'prime-re-solutions-wishes-you-happy-holidays-and-a-wonderful-start-into-the-new-year-2024',
  'norway-travel',
  'information-security-prime-re-solutions-it-is-iso-27001-certified',
];

/** the old blog's categories (ids of the Wix blog) */
const CATEGORIES = {
  '5af15ff41f2bce0014e07038': 'news',
  '5af15ff41f2bce0014e07036': 'interviews',
  '5af15ff41f2bce0014e07037': 'publications',
  '5af2be3bda08770014633098': 'workshops',
};

/**
 * Language of each post (the old blog marks every post as English). "Praktikumserfahrung von Theo" is German:
 * Theo's own account; the introduction before it is English and is marked as such passage by passage.
 */
const LANGUAGE = { 'praktikumserfahrung-von-theo': { lang: 'de', englishUntil: /^Mein Name ist Theodor/ } };

/* ------------------------------------------------------------------------------------------------- fetch */
async function get(url, headers = {}) {
  const res = await fetch(url, { headers });
  if (!res.ok) throw new Error(`${url}: ${res.status}`);
  return res.json();
}
const instance = (await get(`${SITE}/_api/v2/dynamicmodel`)).apps[BLOG_APP].instance;
const api = (path) => get(`${SITE}/_api/communities-blog-node-api/_api/${path}`, { Authorization: instance });
const all = [];
for (let offset = 0; ; offset += 100) {
  const page = await api(`posts?offset=${offset}&size=100&fieldsets=categories,owner,content`);
  all.push(...page);
  if (page.length < 100) break;
}

/* ------------------------------------------------------------------------------------- rich text → PT */
// Wix "Ricos" node types and text decorations (numeric in the blog's data)
const N = { PARAGRAPH: 0, TEXT: 1, HEADING: 2, BULLETED_LIST: 3, ORDERED_LIST: 4, LIST_ITEM: 5, VIDEO: 8, DIVIDER: 9, FILE: 10, GALLERY: 11, IMAGE: 14, CAPTION: 30 };
const D = { BOLD: 0, ITALIC: 1, UNDERLINE: 2, LINK: 6, COLOR: 7 };

/** the original file at full size (a Wix media id), or a YouTube thumbnail as it is */
const wixImage = (id) => (/^https?:/.test(id) ? id : `https://static.wixstatic.com/media/${id}`);

function converter() {
  let n = 0;
  const key = () => `k${(n++).toString(36).padStart(4, '0')}`;

  /** spans of a paragraph or heading; links become markDefs */
  function spans(nodes) {
    const markDefs = [];
    const children = [];
    for (const t of nodes) {
      if (t.type !== N.TEXT) throw new Error(`unexpected node ${t.type} inside a paragraph`);
      const marks = [];
      for (const d of t.textData.decorations ?? []) {
        if (d.type === D.BOLD && (d.fontWeightValue ?? 700) >= 600) marks.push('strong');
        else if (d.type === D.ITALIC && d.italicData !== false) marks.push('em');
        else if (d.type === D.LINK) {
          const k = key();
          markDefs.push({ _key: k, _type: 'link', href: d.linkData.link.url });
          marks.push(k);
        } else if (d.type !== D.UNDERLINE && d.type !== D.COLOR) throw new Error(`unknown decoration ${d.type}`);
        // underline (on links) and colours are the old theme's styling, not content
      }
      children.push({ _type: 'span', _key: key(), text: t.textData.text, marks });
    }
    return { children, markDefs };
  }
  const text = (nodes) => nodes.map((t) => t.textData?.text ?? '').join('');
  const block = (nodes, extra = {}) => ({ _type: 'block', _key: key(), style: 'normal', ...spans(nodes), ...extra });
  const hasText = (nodes) => nodes.some((t) => (t.textData?.text ?? '').trim() !== '');

  function image(src, { width, height, alt, caption }) {
    return { _type: 'image', _key: key(), _source: wixImage(src), _width: width, _height: height, ...(alt ? { alt } : {}), ...(caption ? { caption } : {}) };
  }

  function list(node, listItem, level, out) {
    for (const item of node.nodes) {
      if (item.type !== N.LIST_ITEM) throw new Error(`unexpected node ${item.type} in a list`);
      for (const c of item.nodes) {
        if (c.type === N.PARAGRAPH) out.push(block(c.nodes, { listItem, level }));
        else if (c.type === N.BULLETED_LIST) list(c, 'bullet', level + 1, out);
        else if (c.type === N.ORDERED_LIST) list(c, 'number', level + 1, out);
        else throw new Error(`unexpected node ${c.type} in a list item`);
      }
    }
  }

  function body(nodes) {
    const out = [];
    let after = false; // the previous node was a paragraph with text
    for (const node of nodes) {
      const prev = after;
      after = node.type === N.PARAGRAPH && hasText(node.nodes);
      switch (node.type) {
        case N.PARAGRAPH:
          // Empty paragraphs are the old editor's way of adding space between paragraphs; lines without one
          // between them were shown as one passage, line under line. They stay together as one paragraph with
          // line breaks (joined by joinLines), so the text keeps its shape in the new layout.
          if (after) out.push(block(node.nodes, prev ? { _join: true } : {}));
          break;
        case N.HEADING:
          if (hasText(node.nodes)) out.push(block(node.nodes, { style: node.headingData.level <= 2 ? 'h2' : 'h3' }));
          break;
        case N.BULLETED_LIST:
          list(node, 'bullet', 1, out);
          break;
        case N.ORDERED_LIST:
          list(node, 'number', 1, out);
          break;
        case N.IMAGE: {
          const d = node.imageData;
          const caption = d.caption || text(node.nodes.filter((c) => c.type === N.CAPTION).flatMap((c) => c.nodes));
          out.push(image(d.image.src.id ?? d.image.src.url, { width: d.image.width, height: d.image.height, alt: d.altText, caption }));
          break;
        }
        case N.GALLERY:
          out.push({
            _type: 'gallery',
            _key: key(),
            images: node.galleryData.items.map((it) => {
              const m = it.image.media;
              return image(m.src.id ?? m.src.url, { width: m.width, height: m.height, alt: it.altText, caption: it.title });
            }),
          });
          break;
        case N.VIDEO:
          out.push({ _type: 'video', _key: key(), url: node.videoData.video.src.url, ...(node.videoData.title ? { title: node.videoData.title } : {}) });
          break;
        case N.FILE: {
          const f = node.fileData;
          out.push({ _type: 'download', _key: key(), title: f.name, _source: `${SITE}/_files/ugd/${f.src.id}`, _filename: f.name });
          break;
        }
        case N.DIVIDER:
          out.push({ _type: 'divider', _key: key() });
          break;
        default:
          throw new Error(`unknown node type ${node.type}`);
      }
    }
    return out;
  }
  /** paragraphs marked _join become line breaks of the paragraph before */
  function joinLines(blocks) {
    const out = [];
    for (const b of blocks) {
      const last = out[out.length - 1];
      if (b._join && last?._type === 'block' && !last.listItem && last.style === 'normal') {
        last.children.push({ _type: 'span', _key: key(), text: '\n', marks: [] }, ...b.children);
        last.markDefs.push(...b.markDefs);
      } else {
        delete b._join;
        out.push(b);
      }
    }
    return out;
  }
  return { body, key, joinLines };
}

/** marks every span of the given blocks as being in another language (annotation "language") */
function markLanguage(blocks, lang, key) {
  for (const b of blocks) {
    if (b._type !== 'block') continue;
    const k = key();
    b.markDefs.push({ _key: k, _type: 'language', lang });
    for (const s of b.children) s.marks.push(k);
  }
}

/* ---------------------------------------------------------------------------------------------- posts */
const slugs = process.argv.includes('--all')
  ? all.filter((x) => x.status === 'published').sort((a, b) => b.firstPublishedDate.localeCompare(a.firstPublishedDate)).map((x) => x.slug)
  : SLUGS;
const posts = slugs.map((slug) => {
  const p = all.find((x) => x.slugs.includes(slug) || x.slug === slug);
  if (!p) throw new Error(`post not found: ${slug}`);
  if (p.status !== 'published') throw new Error(`not published: ${slug}`);
  const { body, key, joinLines } = converter();
  let blocks = body(p.richContent.nodes);
  const lang = LANGUAGE[slug]?.lang ?? 'en';
  if (LANGUAGE[slug]?.englishUntil) {
    const i = blocks.findIndex((b) => b._type === 'block' && LANGUAGE[slug].englishUntil.test(b.children.map((c) => c.text).join('')));
    if (i < 1) throw new Error(`${slug}: start of the German text not found`);
    markLanguage(blocks.slice(0, i), 'en', key);
  }
  blocks = joinLines(blocks);
  const cover = p.coverImage?.src;
  const coverId = typeof cover === 'string' ? cover : cover?.id ?? cover?.url;
  return {
    slug,
    title: p.title,
    date: p.firstPublishedDate,
    author: p.owner?.name ?? undefined,
    lang,
    categories: (p.categoryIds ?? []).map((id) => {
      if (!CATEGORIES[id]) throw new Error(`${slug}: unknown category ${id}`);
      return CATEGORIES[id];
    }),
    mainImage: coverId ? { _source: wixImage(coverId) } : undefined,
    body: blocks,
    oldUrl: `${SITE}/post/${slug}`,
  };
});

writeFileSync(join(root, 'cms', 'news.json'), JSON.stringify(posts, null, 2) + '\n');
console.log(`${posts.length} posts → cms/news.json`);
for (const p of posts) console.log(`  ${p.date.slice(0, 10)}  ${p.lang}  ${p.title}`);
