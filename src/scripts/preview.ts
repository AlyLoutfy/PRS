// The Studio's preview of a news post (proposal 7.4.1, 10 Dec; pages/[lang]/preview.astro). The Studio's "Preview"
// tab (studio/preview/NewsPreview.tsx) shows this page beside the post being edited and sends it the post as it is,
// unpublished changes included, each time it changes; this writes it into the page as the post's page will show it,
// with the same HTML (cms/portable-text.ts, cms/news-html.ts). Only the Studio may send a post (STUDIOS).
// Its pictures come straight from Sanity's image CDN, in the editor's crop and the sizes the build makes (site.ts,
// naturalSpec), so that a picture shows as soon as it is uploaded; files link to Sanity's file CDN.
import { renderPortableText, portableTextToPlain, type Block } from '../cms/portable-text';
import { MEDIA, newsFileLink, newsMedia, readingMinutes, type Part, type PostPicture } from '../cms/news-html';
import { DATASET, PROJECT_ID } from '../cms/project';
import { formatCardDate, isLocale, type Locale } from '../i18n/config';
import { $ } from './dom';

/** the Studio online, and on the computer of whoever works on it (cd studio && npm run dev) */
const STUDIOS = ['https://prs-website.sanity.studio', 'http://localhost:3333', 'http://127.0.0.1:3333'];
const CDN = `https://cdn.sanity.io`;

/** the post as the Studio holds it (studio/schemaTypes/news.ts) */
interface Post { title?: string; lang?: string; date?: string; body?: Part[] }

/** the page's language and its "{n} min read" (preview.astro) */
const texts = JSON.parse($('[data-preview-texts]')?.textContent ?? '{}') as { lang: Locale; time: string };
// the article's parts (components/NewsArticle.astro)
const title = $('.news-post h1');
const time = $<HTMLTimeElement>('.news-post time');
const minutesLabel = $('.news-post__time');
const prose = $('.news-post [data-read]');
const photos = $('.news-photos');
const readLeft = $('[data-read-left]');

/** a picture of the text: the editor's crop, 610 px wide (twice that for sharp screens), never wider than the source */
function picture(img: Part): PostPicture | undefined {
  // image-<id>-<width>x<height>-<format>; none while it uploads
  const m = /^image-(\w+)-(\d+)x(\d+)-(\w+)$/.exec(img.asset?._ref ?? '');
  if (!m) return undefined;
  const [W, H] = [Number(m[2]), Number(m[3])];
  const c = { top: 0, bottom: 0, left: 0, right: 0, ...img.crop };
  const rect = [c.left * W, c.top * H, (1 - c.left - c.right) * W, (1 - c.top - c.bottom) * H].map(Math.round);
  const widths = [...new Set([610, 1220].map((w) => Math.min(w, rect[2])))];
  // the CDN sends AVIF or WebP, whichever the browser shows
  const url = (w: number) => `${CDN}/images/${PROJECT_ID}/${DATASET}/${m[1]}-${W}x${H}.${m[4]}?rect=${rect.join(',')}&w=${w}&q=82&auto=format`;
  const width = widths[widths.length - 1];
  return {
    src: url(width), srcset: widths.map((w) => `${url(w)} ${w}w`).join(', '), avif: '',
    width, height: Math.round((width * rect[3]) / rect[2]), tone: 'var(--tile)',
    alt: img.decorative || typeof img.alt !== 'string' ? '' : img.alt.trim(),
  };
}

/** a file to download in the text: file-<id>-<extension> on Sanity's file CDN (its size is only known once published) */
function file(block: Block): string | undefined {
  if (block._type !== 'download') return undefined;
  const m = /^file-(\w+)-(\w+)$/.exec((block as Part).file?.asset?._ref ?? '');
  if (!m) return '';
  return newsFileLink(`${CDN}/files/${PROJECT_ID}/${DATASET}/${m[1]}.${m[2]}`, (block as Part).title || 'Download', ` (${m[2].toUpperCase()})`);
}

// each part is written again only when it changed: a picture or video stays as it is while the text is typed
const written = new WeakMap<Element, string>();
function write(el: Element | null, html: string) {
  if (!el || written.get(el) === html) return;
  written.set(el, html);
  el.innerHTML = html;
}

function show(post: Post) {
  const lang: Locale = isLocale(post.lang) ? post.lang : 'en';
  const body = post.body ?? [];
  const minutes = readingMinutes(portableTextToPlain(body as Block[]));
  const date = post.date && !Number.isNaN(Date.parse(post.date)) ? post.date : '';
  const media = newsMedia(body.filter((b) => MEDIA.has(b._type)), picture, { appear: false });
  if (title) { title.textContent = post.title ?? ''; title.lang = lang; }
  if (time) { time.dateTime = date; time.textContent = date && formatCardDate(texts.lang, date); }
  if (minutesLabel) minutesLabel.textContent = texts.time.replace('{n}', String(minutes));
  if (prose) prose.lang = lang;
  write(prose, renderPortableText(body.filter((b) => !MEDIA.has(b._type)) as Block[], { custom: file }));
  if (photos) { photos.lang = lang; photos.hidden = !media; }
  write(photos, media);
  if (readLeft) readLeft.dataset.minutes = String(minutes);
}

addEventListener('message', (e: MessageEvent) => {
  if (STUDIOS.includes(e.origin) && e.data?.type === 'prs-preview') show(e.data.post ?? {});
});
// the Studio sends the post once the page is ready for it
if (parent !== window) STUDIOS.forEach((origin) => parent.postMessage({ type: 'prs-preview-ready' }, origin));
