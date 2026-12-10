// A news post's parts as HTML, the same on the post's page (site.ts, at build time) and in the Studio's preview of a
// post being written (scripts/preview.ts, in the browser): the pictures and videos below the text, the files to
// download in it, and the time the text takes to read. Nothing here loads anything; the pictures come from the caller.
import { esc } from '../lib/html';

/** what goes below a post's text: pictures, galleries and videos */
export const MEDIA = new Set(['image', 'gallery', 'video']);

const YOUTUBE = /(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/))([\w-]{6,})/;

/** a picture of a post in the sizes it is shown at: `srcset` WebP, `avif` the same as AVIF (empty: only `srcset`) */
export interface PostPicture { src: string; srcset: string; avif: string; width: number; height: number; tone: string; alt: string }

/** a part of a post's text as Sanity holds it: a paragraph, a picture, a gallery, a video, a file … (_type) */
export type Part = Record<string, any>;

/** the column's width: 610 px, phones the full width */
const SIZES = '(min-width: 700px) 610px, calc(100vw - 40px)';

/**
 * A post's pictures (a gallery's one below the other) and videos as HTML, in their order (global.css, "news").
 * `picture`: the picture to show for a picture of the text (none: left out). `appear`: pictures rise into place as they
 * reach the screen (motion.ts); not in the preview, which writes them again as the post changes.
 */
export function newsMedia(parts: Part[], picture: (img: Part) => PostPicture | undefined, { appear = true } = {}): string {
  const figure = (img: Part) => {
    const p = picture(img);
    if (!p) return '';
    const caption = img.caption ? `<figcaption class="b6">${esc(img.caption)}</figcaption>` : '';
    // as components/Picture.astro: AVIF where the browser shows it, else WebP
    const avif = p.avif ? `<source type="image/avif" srcset="${p.avif}" sizes="${SIZES}" />` : '';
    const box = `--tone:${p.tone};aspect-ratio:${p.width} / ${p.height};max-width:min(${Math.min(p.width, 610)}px, calc(85svh * ${(p.width / p.height).toFixed(4)}))`;
    return `<figure class="news-photo"${appear ? ' data-appear' : ''}><span class="news-photo__pic" style="${box}"><picture>${avif}<img src="${p.src}" srcset="${p.srcset}" sizes="${SIZES}" width="${p.width}" height="${p.height}" alt="${esc(p.alt)}" loading="lazy" decoding="async" /></picture></span>${caption}</figure>`;
  };
  return parts
    .map((b) => {
      if (b._type === 'image') return figure(b);
      if (b._type === 'gallery') return ((b.images ?? []) as Part[]).map(figure).join('');
      if (b._type === 'video') {
        const id = String(b.url ?? '').match(YOUTUBE)?.[1];
        if (!id) return '';
        const title = esc(b.title || 'YouTube');
        return `<div class="news-video"><iframe src="https://www.youtube-nocookie.com/embed/${id}" title="${title}" loading="lazy" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div>`;
      }
      return '';
    })
    .join('');
}

/**
 * A file to download, in the text: its link, then in grey what it is ("(PDF, 1.2 MB)"). The file is on Sanity's CDN,
 * another site, where browsers ignore the download attribute: a bare ?dl= makes the CDN send it as a download under
 * its original name (a name given there would reach the browser still URL-encoded).
 */
export function newsFileLink(url: string, label: string, meta: string): string {
  return `<p class="news-file"><a href="${esc(`${url}?dl=`)}" download>${esc(label)}</a><span class="news-file__meta">${esc(meta)}</span></p>`;
}

/** the minutes the text takes to read, at 230 words a minute (at least one) */
export const readingMinutes = (text: string): number => Math.max(1, Math.round(text.split(/\s+/).filter(Boolean).length / 230));
