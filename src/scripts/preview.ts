// The Studio's preview of a news post (proposal 7.4.1, 10 Dec; pages/[lang]/preview.astro). The Studio's "Preview"
// tab (studio/preview/NewsPreview.tsx) shows this page beside the post being edited and sends it the post as it is,
// unpublished changes included, each time it changes; this writes it into the page as the post's page will show it
// (layout A, 14 Dec; components/NewsArticle.astro), with the same HTML (cms/news-html.ts). Only the Studio may send a
// post (STUDIOS).
// Its pictures come straight from Sanity's image CDN, in the editor's crop and the sizes the build makes (site.ts),
// so that a picture shows as soon as it is uploaded; files link to Sanity's file CDN.
import { portableTextToPlain, type Block } from '../cms/portable-text';
import { COVER, TEXT_WIDTHS, coverAcross, newsCover, newsFileLink, newsHtml, newsVideoFile, readingMinutes, type Part, type PostCover, type PostPicture } from '../cms/news-html';
import { cropSize, region } from '../cms/crop';
import { DATASET, PROJECT_ID } from '../cms/project';
import { formatCardDate, isLocale, type Locale } from '../i18n/config';
import { $ } from './dom';

/** the Studio online, and on the computer of whoever works on it (cd studio && npm run dev) */
const STUDIOS = ['https://prs-website.sanity.studio', 'http://localhost:3333', 'http://127.0.0.1:3333'];
const CDN = `https://cdn.sanity.io`;

/** the post as the Studio holds it (studio/schemaTypes/news.ts) */
interface Post { title?: string; slug?: { current?: string }; intro?: string; lang?: string; date?: string; topic?: string; mainImage?: Part; body?: Part[] }

/** the page's language, its "{n} min read" and the topics' names (preview.astro) */
const texts = JSON.parse($('[data-preview-texts]')?.textContent ?? '{}') as { lang: Locale; time: string; topics: Record<string, string> };
// the article's parts (components/NewsArticle.astro)
const title = $('.news-post h1');
const lead = $('.news-post__lead');
const topic = $('.news-post__meta > span.b4');
const time = $<HTMLTimeElement>('.news-post time');
const minutesLabel = $('.news-post__time');
const cover = $('.news-post__cover');
const prose = $('.news-post__text');
const share = $('[data-share]');
const shareTo = share && { url: $<HTMLButtonElement>('[data-copy]', share)?.dataset.copy ?? '' };

/**
 * A picture in the editor's crop at `aspect` (none: in its own proportions), in the widths wanted but never wider
 * than the crop allows; its file is image-<id>-<width>x<height>-<format> (none while it uploads)
 */
function picture(img: Part, want: number[], aspect?: number): PostPicture | undefined {
  const m = /^image-(\w+)-(\d+)x(\d+)-(\w+)$/.exec(img.asset?._ref ?? '');
  if (!m) return undefined;
  const [W, H] = [Number(m[2]), Number(m[3])];
  const { w, h } = cropSize(img, W, H);
  const ratio = aspect ?? w / h;
  const rect = region(img, W, H, ratio).join(',');
  const most = Math.floor(Math.min(w, h * ratio));
  const widths = [...new Set(want.map((x) => Math.min(x, most)))];
  // the CDN sends AVIF or WebP, whichever the browser shows
  const url = (x: number) => `${CDN}/images/${PROJECT_ID}/${DATASET}/${m[1]}-${W}x${H}.${m[4]}?rect=${rect}&w=${x}&h=${Math.round(x / ratio)}&fit=crop&q=82&auto=format`;
  const width = widths[widths.length - 1];
  return {
    src: url(width), srcset: widths.map((x) => `${url(x)} ${x}w`).join(', '), avif: '',
    width, height: Math.round(width / ratio), tone: 'var(--tile)',
    alt: img.decorative || typeof img.alt !== 'string' ? '' : img.alt.trim(),
  };
}

/** the main picture at the top, as the build makes it (site.ts, coverOf) */
function coverOf(img: Part | undefined): PostCover | undefined {
  const m = /^image-\w+-(\d+)x(\d+)-\w+$/.exec(img?.asset?._ref ?? '');
  if (!img || !m) return undefined;
  const { w, h } = cropSize(img, Number(m[1]), Number(m[2]));
  const caption = typeof img.caption === 'string' ? img.caption : '';
  if (coverAcross(w, h)) return { across: true, img: picture(img, COVER.wide.widths, COVER.wide.aspect)!, phone: picture(img, COVER.phone.widths, COVER.phone.aspect)!, caption };
  return { across: false, img: picture(img, TEXT_WIDTHS)!, caption };
}

/** a file to download in the text: file-<id>-<extension> on Sanity's file CDN (its size is only known once published) */
function file(block: Part): string {
  const m = /^file-(\w+)-(\w+)$/.exec(block.file?.asset?._ref ?? '');
  if (!m) return '';
  return newsFileLink(`${CDN}/files/${PROJECT_ID}/${DATASET}/${m[1]}.${m[2]}`, block.title || 'Download', ` (${m[2].toUpperCase()})`);
}

/** a video file in the text, from Sanity's file CDN, with its still picture */
function video(block: Part): string {
  const m = /^file-(\w+)-(\w+)$/.exec(block.file?.asset?._ref ?? '');
  if (!m) return '';
  const poster = block.poster?.asset?._ref ? picture(block.poster, TEXT_WIDTHS) : undefined;
  return newsVideoFile(`${CDN}/files/${PROJECT_ID}/${DATASET}/${m[1]}.${m[2]}`, m[2] === 'webm' ? 'video/webm' : 'video/mp4', typeof block.title === 'string' ? block.title : '', poster);
}

// each part is written again only when it changed: a picture or video stays as it is while the text is typed
const written = new WeakMap<Element, string>();
function write(el: Element | null, html: string) {
  if (!el || written.get(el) === html) return;
  written.set(el, html);
  el.innerHTML = html;
}

/** the sharing links with the post's address once its web address is filled in (else the news page's) */
function shareLinks(slug: string | undefined, postTitle: string) {
  if (!share || !shareTo) return;
  const url = slug ? new URL(`../news/${encodeURIComponent(slug)}/`, location.href).href : shareTo.url;
  const linkedin = $<HTMLAnchorElement>('[data-share-linkedin]', share);
  const mail = $<HTMLAnchorElement>('[data-share-mail]', share);
  const copy = $<HTMLButtonElement>('[data-copy]', share);
  if (linkedin) linkedin.href = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`;
  if (mail) mail.href = `mailto:?subject=${encodeURIComponent(postTitle)}&body=${encodeURIComponent(url)}`;
  if (copy) copy.dataset.copy = url;
}

function show(post: Post) {
  const lang: Locale = isLocale(post.lang) ? post.lang : 'en';
  const body = post.body ?? [];
  const date = post.date && !Number.isNaN(Date.parse(post.date)) ? post.date : '';
  const intro = post.intro?.trim() ?? '';
  const topicName = (post.topic && texts.topics[post.topic]) || '';
  const main = post.mainImage?.asset?._ref;
  const c = coverOf(post.mainImage);
  if (title) { title.textContent = post.title ?? ''; title.lang = lang; }
  if (lead) { lead.textContent = intro; lead.lang = lang; lead.hidden = !intro; }
  if (topic) { topic.textContent = topicName; topic.hidden = !topicName; }
  if (time) { time.dateTime = date; time.textContent = date && formatCardDate(texts.lang, date); }
  if (minutesLabel) minutesLabel.textContent = texts.time.replace('{n}', String(readingMinutes(portableTextToPlain(body as Block[]))));
  if (cover) { write(cover, c ? newsCover(c, { appear: false }) : ''); cover.hidden = !c; }
  if (prose) prose.lang = lang;
  // the main picture stands above the text: the text leaves it out where it repeats it
  write(prose, newsHtml(body, { picture: (img) => (img.asset?._ref === main ? undefined : picture(img, TEXT_WIDTHS)), file, video, appear: false }));
  shareLinks(post.slug?.current, post.title ?? '');
}

addEventListener('message', (e: MessageEvent) => {
  if (STUDIOS.includes(e.origin) && e.data?.type === 'prs-preview') show(e.data.post ?? {});
});
// the Studio sends the post once the page is ready for it
if (parent !== window) STUDIOS.forEach((origin) => parent.postMessage({ type: 'prs-preview-ready' }, origin));
