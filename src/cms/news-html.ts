// A news post's parts as HTML, the same on the post's page (site.ts, at build time) and in the Studio's preview of a
// post being written (scripts/preview.ts, in the browser). Layout A, the client's choice of 14 Dec: the text in a
// column of 823 px with its pictures, galleries, videos, quotations and files where they are placed (until then all
// pictures came after the text); the introduction that cards and shared links show; the time the text takes to read.
// Nothing here loads anything; the pictures come from the caller.
import { esc } from '../lib/html';
import { renderPortableText, portableTextToPlain, sentenceParagraphs, type Block } from './portable-text';

const YOUTUBE = /(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/))([\w-]{6,})/;

/** a picture of a post in the sizes it is shown at: `srcset` WebP, `avif` the same as AVIF (empty: only `srcset`) */
export interface PostPicture { src: string; srcset: string; avif: string; width: number; height: number; tone: string; alt: string }

/** a part of a post's text as Sanity holds it: a paragraph, a picture, a gallery, a video, a quotation … (_type) */
export type Part = Record<string, any>;

/** the main picture at the top of a post (coverAcross): across the page's column with its phones' crop, or not */
export type PostCover = ({ across: true; phone: PostPicture } | { across: false }) & { img: PostPicture; caption: string };

/** the text column: 823 px, iPads and phones the page's column (global.css, "news") */
export const TEXT_SIZES = '(min-width: 1100px) 823px, (min-width: 640px) calc(100vw - 120px), calc(100vw - 40px)';
/** the widths a picture of the text is made in: the column's, and twice that for sharp screens */
export const TEXT_WIDTHS = [823, 1646];

/**
 * The main picture at the top of a post: across the page's column (16:9, phones 3:2) when it is at least 1200 px wide
 * and in landscape (4:3 or wider), as the editor cropped it; otherwise, never enlarged nor cut to a band, in the text
 * column in its own proportions, as a picture of the text. `w`, `h`: the size of the editor's crop.
 */
export const coverAcross = (w: number, h: number): boolean => w >= 1200 && w / h >= 4 / 3 - 0.005;
export const COVER = {
  wide: { aspect: 16 / 9, widths: [800, 1600, 2500] },
  phone: { aspect: 3 / 2, widths: [700, 1050] },
  /** the page's column (global.css, --gutter): 1250 px from 1440 px, 6.6 % from the sides below, iPads 60 px, phones 20 */
  sizes: '(min-width: 1440px) 1250px, (min-width: 1100px) 86.8vw, calc(100vw - 120px)',
  phoneSizes: 'calc(100vw - 40px)',
  phoneMedia: '(max-width: 639px)',
};

export interface NewsHtml {
  /** the picture to show for a picture of the text (none: left out, as the main picture, shown above the text) */
  picture: (img: Part) => PostPicture | undefined;
  /** a file to download: its link (newsFileLink) */
  file: (block: Part) => string;
  /** a video file of the post (newsVideoFile; the old website's own videos, 15 Dec): none, left out */
  video?: (block: Part) => string;
  /** pictures rise into place as they reach the screen (motion.ts); not in the preview, which writes them again */
  appear?: boolean;
  /** where links to the old website lead on this one (oldSiteLink) */
  pages?: SitePages;
  /** where a link to a file in Sanity leads instead (the website's own copy, cms/media.ts; none in the preview) */
  fileLink?: (href: string) => string | undefined;
}

/** the pages of this website that links to the old one lead to, in the post's page language */
export interface SitePages {
  home: string; news: string; team: string; about: string; academy: string; expertise: string;
  /** a post of this website with that web address (the old website's), if there is one */
  post: (slug: string) => string | undefined;
}

// The old website's people pages, whose people are on the team page
const OLD_PEOPLE = new Set(['team', 'stephane-gartenmann', 'prof-dr-michel-dacorogna', 'bor-harej', 'monika-buholzer', 'dr-frank-cuypers']);
/**
 * A link of an imported post to the old website (prime-re-solutions.expert, the 91 posts imported on 15 Dec): to the
 * same post or the page that took over on this website — a post (/post/…, /blog/…) to its page here, the blog and its
 * categories to the news page, people to the team page, About us, the workshops to the Academy, what PRS does and its
 * credentials to Expertise, anything else to the home page. Its hashtags (/blog/hashtags/…) were lists of posts on
 * the old blog: they stay as words (null). Links elsewhere stay as they are (undefined).
 */
export function oldSiteLink(href: string, pages: SitePages): string | null | undefined {
  let u: URL;
  try { u = new URL(href); } catch { return undefined; }
  if (!/^(www\.)?prime-re-solutions\.expert$/i.test(u.hostname)) return undefined;
  const [first = '', second = ''] = u.pathname.split('/').filter(Boolean).map((s) => decodeURIComponent(s).toLowerCase());
  if (first === 'blog' && second === 'hashtags') return null;
  if ((first === 'post' || first === 'blog') && second && second !== 'categories' && second !== 'page') return pages.post(second) ?? pages.news;
  if (first === 'blog' || first === 'news') return pages.news;
  if (OLD_PEOPLE.has(first)) return pages.team;
  if (first === 'about-us') return pages.about;
  if (first === 'in-house-workshops' || first === 'workshops') return pages.academy;
  if (first === 'what-we-do' || first === 'credentials') return pages.expertise;
  return pages.home;
}

/**
 * A picture in the text column: never larger than its file, nor higher than most of the screen; its caption below it
 * (no credit lines: the client, 14 Dec). Also the main picture when it is too small or too narrow to go across the
 * page (NewsArticle.astro).
 */
export function newsFigure(p: PostPicture, caption: string | undefined, { appear = true } = {}): string {
  const avif = p.avif ? `<source type="image/avif" srcset="${p.avif}" sizes="${TEXT_SIZES}" />` : '';
  const box = `--tone:${p.tone};aspect-ratio:${p.width} / ${p.height};max-width:min(${p.width}px, calc(85svh * ${(p.width / p.height).toFixed(4)}))`;
  const text = caption?.trim() ? `<figcaption class="b6">${esc(caption.trim())}</figcaption>` : '';
  return `<figure class="news-fig"${appear ? ' data-appear' : ''}><span class="news-fig__pic" style="${box}"><picture>${avif}<img src="${p.src}" srcset="${p.srcset}" sizes="${TEXT_SIZES}" width="${p.width}" height="${p.height}" alt="${esc(p.alt)}" loading="lazy" decoding="async" /></picture></span>${text}</figure>`;
}

/**
 * The main picture at the top of a post: across the page's column (16:9, phones 3:2), the page's first big picture,
 * so loaded at once; or, as a picture of the text, in the text column. Its caption below it.
 */
export function newsCover(c: PostCover, { appear = true } = {}): string {
  if (!c.across) return `<div class="news-post__col">${newsFigure(c.img, c.caption, { appear })}</div>`;
  const { img, phone } = c;
  const source = (p: PostPicture, sizes: string, media = '') =>
    `${p.avif ? `<source${media} type="image/avif" srcset="${p.avif}" sizes="${sizes}" />` : ''}${media ? `<source${media} srcset="${p.srcset}" sizes="${sizes}" />` : ''}`;
  const m = ` media="${COVER.phoneMedia}"`;
  const text = c.caption.trim() ? `<figcaption class="b6">${esc(c.caption.trim())}</figcaption>` : '';
  return `<figure class="news-cover"${appear ? ' data-appear' : ''}><span class="news-cover__pic" style="--tone:${img.tone}"><picture>${source(phone, COVER.phoneSizes, m)}${source(img, COVER.sizes)}<img src="${img.src}" srcset="${img.srcset}" sizes="${COVER.sizes}" width="${img.width}" height="${img.height}" alt="${esc(img.alt)}" fetchpriority="high" decoding="async" /></picture></span>${text}</figure>`;
}

/** a part of the text that is not a paragraph, list or subheading, as HTML ('' when it has nothing to show) */
function part(b: Part, o: NewsHtml): string {
  const figure = (img: Part) => {
    const p = o.picture(img);
    return p ? newsFigure(p, img.caption, o) : '';
  };
  switch (b._type) {
    case 'image':
      return figure(b);
    case 'gallery':
      // one below the other, each with its caption
      return ((b.images ?? []) as Part[]).map(figure).join('');
    case 'video': {
      const id = String(b.url ?? '').match(YOUTUBE)?.[1];
      if (!id) return '';
      const title = esc(b.title || 'YouTube');
      return `<div class="news-video"><iframe src="https://www.youtube-nocookie.com/embed/${id}" title="${title}" loading="lazy" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div>`;
    }
    case 'quote': {
      // the quoted words in SangBleu (H2), who said them below in grey (layout A's "Quotation", 14 Dec)
      const text = String(b.text ?? '').trim();
      if (!text) return '';
      const by = String(b.source ?? '').trim();
      return `<figure class="news-quote"><blockquote class="h2">${esc(text).replace(/\n/g, '<br />')}</blockquote>${by ? `<figcaption class="b4">${esc(by)}</figcaption>` : ''}</figure>`;
    }
    case 'download':
      return o.file(b);
    case 'videoFile':
      return o.video?.(b) ?? '';
    default:
      return '';
  }
}

/** the text as HTML: paragraphs, subheadings and lists, and the pictures, videos, quotations and files where placed */
export const newsHtml = (body: Part[], o: NewsHtml): string =>
  renderPortableText(sentenceParagraphs(body as Block[]), {
    custom: (b) => part(b, o),
    link: (h) => o.fileLink?.(h) ?? (o.pages ? oldSiteLink(h, o.pages) : undefined),
  });

/**
 * A file to download, in the text: its link, then in grey what it is ("(PDF, 1.2 MB)"). On the website the file is
 * the website's own (cms/media.ts), and the download attribute gives it the name it was uploaded under. In the Studio's
 * preview it is on Sanity's CDN, another site, where browsers ignore that attribute: a bare ?dl= makes the CDN send it
 * as a download under its original name (a name given there would reach the browser still URL-encoded).
 */
export function newsFileLink(url: string, label: string, meta: string, name?: string): string {
  const away = /^https?:/.test(url);
  const link = away ? `href="${esc(`${url}?dl=`)}" download` : `href="${esc(url)}" download${name ? `="${esc(name)}"` : ''}`;
  return `<p class="news-file"><a ${link}>${esc(label)}</a><span class="news-file__meta">${esc(meta)}</span></p>`;
}

/**
 * A video file in the text (the old website's own videos, imported on 15 Dec): the browser's player across the text
 * column, in the proportions of its still picture (16:9 without one), never higher than most of the screen (portrait
 * videos too); nothing is loaded but its length until it is played.
 */
export function newsVideoFile(url: string, type: string, title: string, poster?: { src: string; width: number; height: number }): string {
  const ratio = poster ? poster.width / poster.height : 16 / 9;
  const box = `aspect-ratio:${poster ? `${poster.width} / ${poster.height}` : '16 / 9'};max-width:calc(85svh * ${ratio.toFixed(4)})`;
  const label = title.trim() ? ` aria-label="${esc(title.trim())}"` : '';
  return `<figure class="news-media"><video controls preload="metadata" playsinline style="${box}"${label}${poster ? ` poster="${esc(poster.src)}"` : ''}><source src="${esc(url)}" type="${esc(type)}" /></video></figure>`;
}

/** the text of the first paragraph (not a list item, not a subheading): a post's introduction until it has its own */
export function firstParagraph(body: Part[]): string {
  for (const b of sentenceParagraphs(body as Block[])) {
    if (b._type !== 'block' || b.listItem || (b.style && b.style !== 'normal')) continue;
    const text = portableTextToPlain([b as Block]);
    if (text) return text;
  }
  return '';
}

/** a text cut after a word to at most `max` characters, with " …" (the description of a shared link: 160) */
export function shorten(text: string, max: number): string {
  const t = text.replace(/\s+/g, ' ').trim();
  return t.length > max ? `${t.slice(0, max - 2).replace(/\s+\S*$/, '').replace(/[\s,;:–—-]+$/, '')} …` : t;
}

/** the minutes the text takes to read, at 230 words a minute (at least one) */
export const readingMinutes = (text: string): number => Math.max(1, Math.round(text.split(/\s+/).filter(Boolean).length / 230));
