// The sample article of the news-article proposals (the client, 14 Dec, 06.1: three layouts, "preferably using the
// same sample article"; components/proposals/NewsProposal.astro): a real post as the Studio holds it, the World Bank
// workshop in Albania (March 2024). Its title, date, topic and text, its main picture and the two other pictures of its
// gallery, in the parts and sizes each layout needs. Read once per build, and only when the proposal pages are built
// (the preview).
import { query, loadAssets, render, type Asset, type Doc, type Img, type NewsPost, type PhotoImg, type Spec } from '../cms/site';
import { posts } from '../data/news';
import type { Locale } from '../i18n';

const SLUG = 'world-bank-workshop-albania';

/** the template's words that the site does not have yet (they go into i18n with the chosen version) */
export const newsWords: Record<Locale, { share: string; email: string; copy: string; copied: string; all: string }> = {
  de: { share: 'Teilen', email: 'E-Mail', copy: 'Link kopieren', copied: 'Link kopiert', all: 'Alle Beiträge' },
  en: { share: 'Share', email: 'Email', copy: 'Copy link', copied: 'Link copied', all: 'All news' },
  es: { share: 'Compartir', email: 'Correo electrónico', copy: 'Copiar enlace', copied: 'Enlace copiado', all: 'Todas las novedades' },
};

/** the photograph's states each layout is shown in: as published, as if only a small file were there, without */
export const photoStates = ['large', 'small', 'none'] as const;
export type PhotoState = (typeof photoStates)[number];
/** "small": the photograph as if no file wider than this were available */
const SMALL = 640;

export interface Figure { column: Img; wide: Img; alt: string; caption?: string }
export type Part = { kind: 'html'; html: string } | { kind: 'figure'; figure: Figure } | { kind: 'quote'; text: string; by: string };

export interface Sample {
  post: NewsPost;
  /** the introduction: the post's first paragraph (HTML), until posts have an introduction of their own */
  lead: string;
  /** the rest of the text, with the two pictures and a quotation where they belong */
  parts: Part[];
  /** the main picture in each layout's crops; `small`: the same picture as if it were only SMALL px wide */
  cover: {
    a: { wide: Img; phone: Img };
    b: PhotoImg;
    bSmall: PhotoImg;
    c: { desktop: Img; ipad: Img; phone: Img };
    small: Img;
  };
  /** the other posts, newest first (the row below the article, as today) */
  related: NewsPost[];
}

/** where the gallery's two other pictures and the quotation go: after the paragraph that contains these words */
const PLACES = { first: 'two distinguished lecturers', quote: 'interactive Excel tool', second: 'Feedback from participants' };
/** a sentence of the World Bank's report, shown as a quotation (the template's new "Quote" block) */
const QUOTE = { text: 'Feedback from participants was very positive, with a survey indicating high satisfaction levels.', by: 'World Bank' };
/** the second picture's caption (the place and dates are the post's) */
const CAPTION = 'The workshop in Tirana, 28 February to 1 March 2024';

/** the widths to make of a picture in a frame of this aspect: none wider than the picture itself (or `cap`) */
function widths(img: Doc, asset: Asset, aspect: number | undefined, want: number[], cap = Infinity): number[] {
  const { width: W, height: H } = asset.metadata.dimensions;
  const c = { top: 0, bottom: 0, left: 0, right: 0, ...img.crop };
  const w = (1 - c.left - c.right) * W;
  const h = (1 - c.top - c.bottom) * H;
  const most = Math.floor(Math.min(cap, aspect ? Math.min(w, h * aspect) : w));
  return [...new Set(want.map((x) => Math.min(x, most)))];
}

async function build(): Promise<Sample> {
  const post = posts.find((p) => p.slug === SLUG);
  if (!post) throw new Error(`The proposals' sample post is not published: ${SLUG}`);
  const doc = await query<Doc | null>('*[_type == "news" && slug.current == $slug][0]{mainImage, "gallery": body[_type == "gallery"][0].images}', { slug: SLUG });
  if (!doc?.mainImage) throw new Error(`The proposals' sample post has no main picture: ${SLUG}`);
  const assets = await loadAssets([doc]);
  const main = doc.mainImage as Doc;
  const natural = (img: Doc) => {
    const { width, height } = assets.get(img.asset._ref)!.metadata.dimensions;
    const c = { top: 0, bottom: 0, left: 0, right: 0, ...img.crop };
    return ((1 - c.left - c.right) * width) / ((1 - c.top - c.bottom) * height);
  };
  const pic = async (img: Doc, aspect: number | undefined, want: number[], cap?: number): Promise<Img> => {
    const asset = assets.get(img.asset._ref)!;
    const a = aspect ?? natural(img);
    const spec: Spec = { aspect: a, widths: widths(img, asset, a, want, cap), quality: 80 };
    return (await render(img, assets, spec))!;
  };
  // the site's frames for a photograph beside a text (cms/site.ts: PHOTO, PHOTO_PORTRAIT, PHOTO_PHONE)
  const photo = async (cap?: number): Promise<PhotoImg> => ({
    landscape: await pic(main, 580 / 440, [580, 1160], cap),
    portrait: await pic(main, 298 / 420, [596, 894], cap),
    phone: await pic(main, 350 / 249, [700, 1050], cap),
  });
  const cover: Sample['cover'] = {
    a: { wide: await pic(main, 16 / 9, [800, 1600, 2500]), phone: await pic(main, 3 / 2, [700, 1050]) },
    b: await photo(),
    bSmall: await photo(SMALL),
    c: { desktop: await pic(main, 1440 / 650, [1440, 2160, 2880]), ipad: await pic(main, 834 / 650, [834, 1668]), phone: await pic(main, 4 / 3, [780, 1170]) },
    small: await pic(main, undefined, [SMALL]),
  };

  // the gallery's pictures other than the main one
  const others = ((doc.gallery ?? []) as Doc[]).filter((g) => g.asset?._ref && g.asset._ref !== main.asset._ref && assets.has(g.asset._ref));
  const figure = async (img: Doc, caption?: string): Promise<Figure> => ({
    column: await pic(img, undefined, [823, 1646]),
    wide: await pic(img, undefined, [1250, 2500]),
    alt: '',
    caption,
  });
  const figures = await Promise.all(others.slice(0, 2).map((g, i) => figure(g, i === 1 ? CAPTION : undefined)));

  // the text's blocks, a paragraph per line (the post's long paragraph is lines of the World Bank's report)
  const lines = post.html.replace(/<p>[\s\S]*?<\/p>/g, (p) => p.replace(/\s*<br \/>\s*/g, '</p><p>'));
  const blocks = lines.match(/<(p|ul|ol|h2|h3)\b[^>]*>[\s\S]*?<\/\1>/g) ?? [];
  const [lead = '', ...rest] = blocks;
  const parts: Part[] = rest.map((html) => ({ kind: 'html', html }));
  const after = (words: string, part: Part) => {
    const i = parts.findIndex((p) => p.kind === 'html' && p.html.includes(words));
    parts.splice(i < 0 ? parts.length : i + 1, 0, part);
  };
  if (figures[0]) after(PLACES.first, { kind: 'figure', figure: figures[0] });
  if (post.text.includes(QUOTE.text)) after(PLACES.quote, { kind: 'quote', ...QUOTE });
  if (figures[1]) after(PLACES.second, { kind: 'figure', figure: figures[1] });

  return { post, lead, parts, cover, related: posts.filter((p) => p.slug !== SLUG) };
}

let sample: Promise<Sample> | undefined;
/** the sample article, made once per build */
export const loadSample = (): Promise<Sample> => (sample ??= build());
