// The site's content, from Sanity (project d4iofbqd, dataset "production"), read once per build.
//
// The site never loads anything from Sanity in the visitor's browser: texts are written into the pages at build
// time, and every picture is fetched in the sizes the design needs and saved with the site (Astro's image
// pipeline, files under /_astro/), as are the news posts' videos and downloads (cms/media.ts, files under /media/).
// Publishing in the Studio starts a new build (.github/workflows/pages.yml). (Only
// the Studio's preview of a post being written shows pictures from Sanity's CDN: scripts/preview.ts.)
//
// Only published content is read, without a token (the dataset is public). A failed request stops the build, so
// a deployment never goes out with missing content; the previous one stays online.
import { getImage } from 'astro:assets';
import { portableTextToPlain, portableTextToRows, type Block } from './portable-text';
import { COVER, TEXT_WIDTHS, coverAcross, firstParagraph, newsFileLink, newsHtml, newsVideoFile, type PostCover, type SitePages } from './news-html';
import { cropSize, region } from './crop';
import { selfHost, selfHostLink, type FileAsset } from './media';
import { PROJECT_ID, DATASET } from './project';
import { safeHref } from '../lib/html';
import { formatDateRange, isLocale, intlLocale, locales, type Locale } from '../i18n/config';
import { withBase } from '../lib/url';

const API = `https://${PROJECT_ID}.api.sanity.io/v2025-02-19/data/query/${DATASET}`;
const DOCUMENTS = ['settings', 'home', 'expertise', 'about', 'team', 'academy', 'curriculum', 'contact', 'legal', 'event', 'testimonials', 'clients', 'offices'] as const;

type Localized<T = string> = Record<Locale, T>;

/* ------------------------------------------------------------------------------------------- output types */
/**
 * a picture in the sizes the design uses: `srcset` (WebP) for <img>/<source>, `src` its largest file, `avif` the same
 * sizes as AVIF (empty for the clients' logos); components/Picture.astro offers both
 */
export interface Img { src: string; srcset: string; avif: string; width: number; height: number; tone: string }
/** hero picture: the design's crop for desktop, iPad and phone */
export interface HeroImg { desktop: Img; ipad: Img; phone: Img }
export const SLIDE_LINKS = ['academy', 'expertise', 'about', 'team', 'curriculum', 'contact'] as const;
export type SlideLink = (typeof SLIDE_LINKS)[number];
/** the pages an About card's button can lead to (Sanity «Button») */
const ABOUT_CTAS = ['academy', 'team', 'overview', 'news'] as const;
export type AboutCta = (typeof ABOUT_CTAS)[number];
const oneOf = <T extends string>(list: readonly T[], v: unknown): T | undefined => (list as readonly unknown[]).includes(v) ? (v as T) : undefined;
/** photograph next to a text: landscape crop, the portrait crop the iPad layout uses, and the phone's wider crop */
export interface PhotoImg { landscape: Img; portrait: Img; phone: Img }
/** credit: where the painting hangs and where the picture comes from (the picture credits on the legal page);
 *  source: the page the picture comes from, linked from the credit's last words */
export interface Painting { img: Img; title: string; artist: string; year: string; credit: string; source?: string; caption: string }
/** a row of the legal page: a label on the left, its text (HTML) on the right */
export interface LegalRow { label: string; html: string }
/** a credit on the legal page: who (linked to their page when given) and, below, what they did */
export interface Credit { name: string; href?: string; note?: string }

export interface Copy {
  /** the description, and the picture a shared link shows unless the page has its own (a news post's photo) */
  meta: { description: string; image: string };
  buttons: Record<'more' | 'about' | 'event' | 'academyPrs' | 'academyExpertise' | 'team' | 'overview' | 'news' | 'reviews' | 'curriculum' | 'workshop' | 'seminar' | 'enquiry' | 'course', string>;
  testimonials: Testimonial[];
  event: {
    /** switched on in the Studio and not over yet */
    show: boolean;
    /** when it ends (ISO): from then on the browser hides it (event.ts) until the next build leaves it out */
    end?: string;
    label: string;
    /** shown above the title (none: left out) */
    format?: 'workshop' | 'seminar';
    title: string;
    text: string;
    /** "27 November – 07 Dezember 2026": from the Studio's start and end, else as typed there */
    date: string;
    /** the dates in short from the Studio's start and end ("27 Nov – 07 Dez", the event tab); empty without a start */
    short: string;
    /** names this event, so a visitor who closed its banner is not shown it again (event.ts), but a new event is */
    key: string;
  };
  home: {
    title: string;
    /** link: the page the slide's button opens, and its text with it (Studio: «Button leads to»; none: no button);
     *  button: the words on it (Studio: «Button»; empty: the site's «Mehr erfahren», General settings › Button labels) */
    slides: { title: string; sub: string; image: HeroImg; link?: SlideLink; button: string }[];
    intro: { label: string; text: string };
    stats: { value: number; suffix: string; label: string }[];
    services: { title: string; label: string; text: string };
    method: { title: string; text: string; alt: string; image: PhotoImg };
    trio: { key: 'models' | 'products' | 'standards'; title: string; text: string }[];
    /** the cards' paintings (none: the line drawing) */
    approach: { title: string; practice: { title: string; text: string; painting?: Painting }; shared: { title: string; text: string; painting?: Painting } };
    audience: { title: string; text: string; alt: string; image: PhotoImg };
    clients: { title: string };
  };
  expertise: {
    title: string;
    /** for search engines and shared links: the page's own (Studio: Description for search engines), else its
     *  introduction's text (describe) */
    description: string;
    intro: { label: string; text: string };
    services: { key: 'models' | 'products' | 'standards'; title: string; text: string; bullets: string[] }[];
    approach: { title: string; label: string; text: string; practice: { title: string; text: string; painting: Painting }; shared: { title: string; text: string; painting: Painting } };
    academy: { title: string; label: string; text: string; card: { title: string; text: string; painting: Painting } };
    /** quote, quoteBy: the large quote below the text (Figma "Zitat", 15 Dec); without it the button follows the text */
    clients: { title: string; label: string; text: string; quote?: string; quoteBy?: string };
    /** after the clients' logos (refinement A3, the client, 15 Dec) */
    enquiry: { label: string; text: string };
  };
  about: {
    title: string;
    description: string;
    intro: { label: string; text: string };
    cards: { key: string; title: string; text: string; painting: Painting; cta?: AboutCta }[];
    /** each partner's name, a link to its website when it has one (the client, 14 Dec) */
    partners: { label: string; list: { name: string; href?: string }[] };
  };
  team: { title: string; description: string; label: string; text: string };
  academy: {
    title: string;
    description: string;
    intro: { label: string; text: string };
    stats: { value: number; suffix: string; label: string }[];
    offer: string;
    formats: { key: 'workshop' | 'seminar'; title: string; text: string; image?: Img; alt: string }[];
    curriculum: { title: string; text: string };
    testimonials: Testimonial[];
    enquiry: { label: string; text: string };
  };
  curriculum: { title: string; description: string; label: string; text: string; enquiry: { label: string; text: string } };
  contact: { title: string };
  form: { label: string };
  /** the imprint and the privacy policy as rows for the page (none while not written) and as plain text for the
   *  search; the photographer and the website's designers (none while not entered); every painting on the site (the
   *  headings are the interface's: src/i18n) */
  legal: {
    title: string; imprintRows: LegalRow[]; privacyRows: LegalRow[]; imprintText: string; privacyText: string;
    photo?: Credit; design?: Credit; artworks: Painting[];
  };
}

export type CountryKey = 'ch' | 'si' | 'mx' | 'pe' | 'ec';
export interface Person { name: string; title: Localized; country: CountryKey; photo?: Img; email: string; linkedin?: string }
/** the areas the curriculum's topics are grouped in, for the chips above them (Studio: Curriculum › Topic › Area; the
 *  names are the site's, src/i18n: ui.areas) */
export const COURSE_AREAS = ['models', 'calibration', 'solvency', 'reserving', 'reinsurance'] as const;
export type CourseArea = (typeof COURSE_AREAS)[number];
export interface Course { id: string; format: 'workshop' | 'seminar'; hours: number; area?: CourseArea; title: Localized; text: Localized }
export interface Office { name: Localized; address?: string[]; country?: Localized; phone?: string }
/** a client's words: `by` who said it; `context` the occasion (the PRS Academy's quotes, a second line) */
export interface Testimonial { quote: string; by: string; context?: string }
export interface Client { name: string; logo: Img; scale: number }

export interface Site {
  copy: Record<Locale, Copy>;
  team: Person[];
  courses: Course[];
  offices: Office[];
  clients: Client[];
  settings: { email: string; linkedin: string };
}

/* ---------------------------------------------------------------------------------------------- fetching */
type Doc = Record<string, any>;
interface Asset { _id: string; url: string; metadata: { dimensions: { width: number; height: number }; palette?: { dominant?: { background?: string } } } }

/** published content (also the guest area's, cms/guest.ts) */
export async function query<T>(groq: string, params: Record<string, unknown> = {}): Promise<T> {
  const url = new URL(API);
  url.searchParams.set('query', groq);
  url.searchParams.set('perspective', 'published');
  for (const [k, v] of Object.entries(params)) url.searchParams.set(`$${k}`, JSON.stringify(v));
  let res: Response;
  try {
    res = await fetch(url);
  } catch (e) {
    throw new Error(`Sanity could not be reached (${(e as Error).message}). The site's content comes from Sanity; check the network and try again.`);
  }
  if (!res.ok) throw new Error(`Sanity answered ${res.status}: ${await res.text()}`);
  return (await res.json()).result as T;
}

function assetRefs(v: unknown, out = new Set<string>()): Set<string> {
  if (Array.isArray(v)) v.forEach((x) => assetRefs(x, out));
  else if (v && typeof v === 'object') {
    const o = v as Doc;
    if (o._type === 'image' && o.asset?._ref) out.add(o.asset._ref);
    else Object.values(o).forEach((x) => assetRefs(x, out));
  }
  return out;
}

/** the image assets the documents use, by id */
async function loadAssets(docs: Doc[]): Promise<Map<string, Asset>> {
  const refs = [...assetRefs(docs)];
  const list = await query<Asset[]>('*[_id in $refs]{_id, url, metadata{dimensions{width, height}, palette{dominant{background}}}}', { refs });
  return new Map(list.map((a) => [a._id, a]));
}

/* ------------------------------------------------------------------------------------------------ texts */
const isLocalized = (o: Doc) => o._type === 'localeString' || o._type === 'localeText' || o._type === 'localeBlock';
const empty = (x: unknown) => x == null || (typeof x === 'string' && x.trim() === '') || (Array.isArray(x) && x.length === 0);

/** the value in one language: missing English or Spanish falls back to German */
export function localize(v: any, lang: Locale): any {
  if (Array.isArray(v)) return v.map((x) => localize(x, lang));
  if (v && typeof v === 'object') {
    if (isLocalized(v)) return empty(v[lang]) ? (v.de ?? (v._type === 'localeBlock' ? [] : '')) : v[lang];
    if (v._type === 'image') return v;
    return Object.fromEntries(Object.entries(v).filter(([k]) => k !== '_type').map(([k, x]) => [k, localize(x, lang)]));
  }
  return v;
}
const each = <T = string>(v: any): Localized<T> => ({ de: localize(v, 'de'), en: localize(v, 'en'), es: localize(v, 'es') });

/** a page's description for search engines and shared links: its own (Studio: Description for search engines, below
 *  the page's title), else its introduction's text (the client, 14 Dec, night, wrote About's) */
const describe = (own: unknown, intro: unknown, lang: Locale): string =>
  (localize(own, lang) as string | undefined)?.trim() || (localize(intro, lang) as string | undefined) || '';

/* --------------------------------------------------------------------------------------------- pictures */
interface Spec { aspect?: number; widths: number[]; /** WebP's (AVIF: avifQuality) */ quality: number; fit?: 'height'; /** colour under transparent parts (hex without #) */ bg?: string }
const HERO = {
  desktop: { aspect: 1440 / 650, widths: [960, 1520], quality: 78 },
  ipad: { aspect: 834 / 650, widths: [834, 1520], quality: 78 },
  phone: { aspect: 390 / 600, widths: [780, 1170], quality: 78 },
} satisfies Record<string, Spec>;
const PHOTO = { aspect: 580 / 440, widths: [580, 1160], quality: 80 } satisfies Spec;
const PHOTO_PORTRAIT = { aspect: 298 / 420, widths: [596, 894], quality: 80 } satisfies Spec;
// the phone frames' photo box (350 × 249, a little wider than desktop's 580 × 440): the same crop, re-fitted (7 Dec)
const PHOTO_PHONE = { aspect: 350 / 249, widths: [700, 1050], quality: 80 } satisfies Spec;
const CARD = { aspect: 397 / 281, widths: [400, 800], quality: 82 } satisfies Spec;
/** optional pictures of the wider cards (two per row) */
const CARD_WIDE = { aspect: 397 / 281, widths: [610, 1220], quality: 80 } satisfies Spec;
// team photos: the cut-out portraits of the Figma file on its light grey (3 Dec)
const PORTRAIT = { aspect: 1, widths: [360, 720], quality: 80, bg: 'f2f2f2' } satisfies Spec;
const LOGO = { widths: [96], quality: 100, fit: 'height' } satisfies Spec;

/**
 * What a picture shows, for screen readers (Studio: its description, proposal 7.3.4): in the page's language (a news
 * post's pictures: in the post's), or nothing when it only decorates or has no description, so that screen readers
 * pass over it.
 */
function altOf(img: Doc | undefined, lang?: Locale): string {
  if (!img || img.decorative) return '';
  const alt = lang ? localize(img.alt, lang) : img.alt;
  return typeof alt === 'string' ? alt.trim() : '';
}

/**
 * AVIF looks the same as WebP at a quality about 22 lower (the site's pictures compared side by side, 10 Dec; encoder
 * settings: astro.config.mjs), and is then much lighter (README, "Pictures").
 */
const avifQuality = (webp: number) => webp - 22;

/** the picture of a shared link: 1200 × 630, the size the client asked for (14 Dec; LinkedIn's 1200 × 627 before) */
const SHARE = { w: 1200, h: 630 };

/** a picture as the picture of a shared link: JPEG, which every network reads, cut (not stretched) as its crop and
 *  focus point say (the client, 12 Dec). Every page's: General settings › Picture for shared links (the valley, the
 *  client's choice of 14 Dec, night; while it is empty, the first hero slide's photo); a news post's: its main picture,
 *  when it has one. */
async function sharePicture(img: Doc | undefined, assets: Map<string, Asset>): Promise<string | undefined> {
  const asset = img?.asset?._ref && assets.get(img.asset._ref);
  if (!asset) return undefined;
  const { width: W, height: H } = asset.metadata.dimensions;
  const [l, t, rw, rh] = region(img!, W, H, SHARE.w / SHARE.h);
  const src = `${asset.url}?rect=${l},${t},${rw},${rh}&w=${SHARE.w}&h=${SHARE.h}&fit=crop&fm=jpg&q=92`;
  return (await getImage({ src, width: SHARE.w, height: SHARE.h, format: 'jpg', quality: 85 })).src;
}

/** a picture in the sizes `spec` asks for */
async function render(img: Doc | undefined, assets: Map<string, Asset>, spec: Spec): Promise<Img | undefined> {
  const asset = img?.asset?._ref && assets.get(img.asset._ref);
  if (!asset) return undefined;
  const { width: W, height: H } = asset.metadata.dimensions;
  const tone = spec.bg ? `#${spec.bg}` : asset.metadata.palette?.dominant?.background ?? '#ebebea';
  const files: { url: string; avif?: string; w: number; h: number }[] = [];
  for (const target of spec.widths) {
    let w: number, h: number, params: string;
    if (spec.fit === 'height') {
      // logos: a fixed height, the width follows the picture
      h = target;
      w = Math.round((h * W) / H);
      params = `h=${h}&fm=png`;
    } else {
      const aspect = spec.aspect!;
      const [l, t, rw, rh] = region(img!, W, H, aspect);
      w = target;
      h = Math.round(w / aspect);
      params = `rect=${l},${t},${rw},${rh}&w=${w}&h=${h}&fit=crop&fm=jpg&q=92${spec.bg ? `&bg=${spec.bg}` : ''}`;
    }
    const src = `${asset.url}?${params}`;
    const webp = await getImage({ src, width: w, height: h, format: 'webp', quality: spec.quality });
    // the logos are small, and drawn: WebP only
    const avif = spec.fit === 'height' ? undefined : await getImage({ src, width: w, height: h, format: 'avif', quality: avifQuality(spec.quality) });
    files.push({ url: webp.src, avif: avif?.src, w, h });
  }
  const big = files[files.length - 1];
  if (spec.fit === 'height') return { src: big.url, srcset: big.url, avif: '', width: big.w, height: big.h, tone };
  const set = (url: (f: (typeof files)[number]) => string | undefined) => files.map((f) => `${url(f)} ${f.w}w`).join(', ');
  return { src: big.url, srcset: set((f) => f.url), avif: set((f) => f.avif), width: big.w, height: big.h, tone };
}

/** hero picture: the slide's own iPad and phone crops, or else the desktop picture re-framed around its focus point */
async function hero(slide: Doc, assets: Map<string, Asset>): Promise<HeroImg> {
  const uncropped = slide.image && { ...slide.image, crop: undefined };
  const [desktop, ipad, phone] = await Promise.all([
    render(slide.image, assets, HERO.desktop),
    render(slide.imageTablet?.asset ? slide.imageTablet : uncropped, assets, HERO.ipad),
    render(slide.imagePhone?.asset ? slide.imagePhone : uncropped, assets, HERO.phone),
  ]);
  if (!desktop || !ipad || !phone) throw new Error('A picture of Home page › Rotating pictures has no photo.');
  return { desktop, ipad, phone };
}

async function photo(field: Doc, assets: Map<string, Asset>, where: string): Promise<PhotoImg> {
  const uncropped = field.image && { ...field.image, crop: undefined };
  const [landscape, portrait, phone] = await Promise.all([
    render(field.image, assets, PHOTO),
    render(field.imagePortrait?.asset ? field.imagePortrait : uncropped, assets, PHOTO_PORTRAIT),
    render(field.image, assets, PHOTO_PHONE),
  ]);
  if (!landscape || !portrait || !phone) throw new Error(`${where} has no photo.`);
  return { landscape, portrait, phone };
}

/** the order of the picture credits (Figma, 11 Dec, evening): by the painter's surname, then by year — the last word
 *  of the German name without "d. Ä." / "d. J." ("Werkstatt von Robert Campin": Campin; "Rembrandt van Rijn": Rijn) */
function byPainter(a: Localized<Painting>, b: Localized<Painting>): number {
  const surname = (p: Painting) => p.artist.replace(/\s+d\.\s*[ÄJ]\.$/u, '').split(/\s+/).at(-1) ?? '';
  const year = (p: Painting) => Number(p.year.match(/\d{4}/)?.[0] ?? 0);
  return surname(a.de).localeCompare(surname(b.de), 'de') || year(a.de) - year(b.de);
}

/** a painting with its caption "Title, Painter, Year" in each language */
async function painting(p: Doc | undefined, assets: Map<string, Asset>, where: string): Promise<Localized<Painting>> {
  const img = await render(p?.image, assets, CARD);
  if (!p || !img) throw new Error(`${where} has no painting.`);
  const title = each(p.title), artist = each(p.artist), year = each(p.year), credit = each(p.credit);
  const source = safeHref(typeof p.source === 'string' ? p.source : undefined);
  const one = (l: Locale): Painting => ({
    img, title: title[l], artist: artist[l], year: year[l], credit: credit[l] ?? '', source,
    caption: [title[l], artist[l], year[l]].filter(Boolean).join(', '),
  });
  return { de: one('de'), en: one('en'), es: one('es') };
}

/** a credit of the legal page (General settings › Credits): none without a name; a link only of a safe kind */
function credit(name: unknown, url: unknown, note: string | undefined): Credit | undefined {
  const who = typeof name === 'string' ? name.trim() : '';
  return who ? { name: who, href: safeHref(typeof url === 'string' ? url : undefined), note: note || undefined } : undefined;
}

/* ------------------------------------------------------------------------------------------------ build */
async function build(): Promise<Site> {
  const list = await query<Doc[]>('*[_id in $ids]', { ids: DOCUMENTS });
  const d: Record<string, Doc> = Object.fromEntries(list.map((x) => [x._id, x]));
  const missing = DOCUMENTS.filter((id) => !d[id]);
  if (missing.length) throw new Error(`Not published in Sanity yet: ${missing.join(', ')}`);
  const assets = await loadAssets(list);

  // pictures (the same files for every language)
  if (!d.home.slides?.length) throw new Error('The home page has no rotating pictures (Home page › Rotating pictures).');
  const slides = await Promise.all((d.home.slides as Doc[]).map((s) => hero(s, assets)));
  const sharePic = (await sharePicture(d.settings.shareImage, assets)) ?? (await sharePicture((d.home.slides as Doc[])[0].image, assets));
  if (!sharePic) throw new Error('General settings › Picture for shared links is empty, and so is the first photo of Home page › Rotating pictures.');
  const method = await photo(d.home.method ?? {}, assets, 'Home page › Text and photo (“Precise in method …”)');
  const audience = await photo(d.home.audience ?? {}, assets, 'Home page › Text and photo (“For everyone who carries …”)');
  const cardImg = (v: Doc | undefined) => render(v?.image, assets, CARD_WIDE);
  const [workshopImg, seminarImg] = await Promise.all([cardImg(d.academy.formats?.workshop), cardImg(d.academy.formats?.seminar)]);
  // the home page's "How we work" cards: paintings with their label as on the Expertise page (10 Dec), each optional
  const [homePracticeArt, homeSharedArt] = await Promise.all((['practice', 'shared'] as const).map((k, i) => {
    const p = d.home.approach?.[k]?.painting;
    return p?.image?.asset ? painting(p, assets, `Home page › How we work › ${i ? 'Right' : 'Left'} card`) : undefined;
  }));
  const ex = d.expertise;
  const [practiceArt, sharedArt, academyArt] = await Promise.all([
    painting(ex.approach?.practice?.painting, assets, 'Expertise › How we work › Left card'),
    painting(ex.approach?.shared?.painting, assets, 'Expertise › How we work › Right card'),
    painting(ex.academy?.card?.painting, assets, 'Expertise › PRS Academy › Card'),
  ]);
  const aboutCards: Doc[] = d.about.cards ?? [];
  const aboutArt = await Promise.all(aboutCards.map((c) => painting(c.painting, assets, `About us › Cards › «${c.title?.de ?? ''}»`)));
  // the partners (About us › Partners): each name as the partner writes it, and its website when it is of a safe kind;
  // in alphabetical order of the names as shown, whatever the order in the Studio (the client, 15 Dec, late evening)
  const partners = ((d.about.partners?.list ?? []) as Doc[])
    .flatMap((p) => {
      const name = typeof p.name === 'string' ? p.name.trim() : '';
      return name ? [{ name, href: safeHref(typeof p.url === 'string' ? p.url : undefined) }] : [];
    })
    .sort((a, b) => a.name.localeCompare(b.name, 'de', { sensitivity: 'base', numeric: true }));
  // picture credits: every painting on the site once (a painting may hang on two pages), by painter
  const artworks = [...aboutArt, practiceArt, sharedArt, academyArt, homePracticeArt, homeSharedArt]
    .filter((p): p is Localized<Painting> => !!p)
    .filter((p, i, all) => all.findIndex((q) => q.de.caption === p.de.caption) === i)
    .sort(byPainter);
  const members: Doc[] = d.team.members ?? [];
  const portraits = await Promise.all(members.map((m) => render(m.photo, assets, PORTRAIT)));
  const logos = await Promise.all((d.clients.items ?? []).map((c: Doc) => render(c.logo, assets, LOGO)));

  // The event leaves the site when it ends: a build after its end leaves it out, and until then the browser hides it
  // from that moment on (event.ts; the site is built again every night, .github/workflows/pages.yml). To look at an
  // event that has ended, build with SHOW_ENDED_EVENT=1.
  const keepEnded = import.meta.env.SHOW_ENDED_EVENT === '1';
  const eventEnd = Date.parse(d.event.end ?? '');
  const eventStart = Date.parse(d.event.start ?? '');
  const eventOn = d.event.show !== false && (keepEnded || !(eventEnd <= Date.now()));
  // with a start and an end, the dates are written from them in the site's style (the client, 11 Dec: "27 November –
  // 07 Dezember 2026", in the tab "27 Nov – 07 Dez"); without a start, the card shows the date as typed in the Studio
  const eventDated = eventStart <= eventEnd;

  // A group of fields left empty in the Studio is missing in the data: its texts are then empty on the page (as any
  // empty text), hence the `?.` below.
  const copy = (lang: Locale): Copy => {
    const L = (v: unknown) => localize(v, lang);
    const h = d.home;
    const imprint = L(d.legal.imprint) as Block[] | undefined;
    const privacy = L(d.legal.privacy) as Block[] | undefined;
    return {
      meta: { description: L(d.settings.metaDescription), image: sharePic },
      buttons: L(d.settings.buttons),
      testimonials: (d.testimonials.items ?? []).map((t: Doc) => ({ quote: L(t.quote), by: L(t.by) })),
      event: {
        show: eventOn,
        end: eventOn && !keepEnded && eventEnd ? new Date(eventEnd).toISOString() : undefined,
        label: L(d.event.label),
        format: oneOf(['workshop', 'seminar'] as const, d.event.format),
        title: L(d.event.title),
        text: L(d.event.text),
        date: eventDated ? formatDateRange(lang, eventStart, eventEnd) : L(d.event.date),
        short: eventDated ? formatDateRange(lang, eventStart, eventEnd, true) : '',
        key: [d.event.start, d.event.end].filter(Boolean).join('/') || L(d.event.title),
      },
      home: {
        title: L(h.title),
        slides: (h.slides ?? []).map((s: Doc, i: number) => ({
          title: L(s.title), sub: L(s.sub), image: slides[i],
          link: (SLIDE_LINKS as readonly string[]).includes(s.link) ? (s.link as SlideLink) : undefined,
          button: L(s.button)?.trim() || L(d.settings.buttons?.more),
        })),
        intro: L(h.intro),
        stats: (h.stats ?? []).map((s: Doc) => ({ value: s.value, suffix: s.suffix ?? '', label: L(s.label) })),
        services: L(h.services),
        method: { title: L(h.method?.title), text: L(h.method?.text), alt: L(h.method?.alt), image: method },
        trio: (['models', 'products', 'standards'] as const).map((key) => ({ key, title: L(h.trio?.[key]?.title), text: L(h.trio?.[key]?.text) })),
        approach: {
          title: L(h.approach?.title),
          practice: { title: L(h.approach?.practice?.title), text: L(h.approach?.practice?.text), painting: homePracticeArt?.[lang] },
          shared: { title: L(h.approach?.shared?.title), text: L(h.approach?.shared?.text), painting: homeSharedArt?.[lang] },
        },
        audience: { title: L(h.audience?.title), text: L(h.audience?.text), alt: L(h.audience?.alt), image: audience },
        clients: L(h.clients),
      },
      expertise: {
        title: L(ex.title),
        description: describe(ex.description, ex.intro?.text, lang),
        intro: L(ex.intro),
        services: (['models', 'products', 'standards'] as const).map((key) => ({
          key, title: L(ex.services?.[key]?.title), text: L(ex.services?.[key]?.text), bullets: L(ex.services?.[key]?.bullets ?? []),
        })),
        approach: {
          title: L(ex.approach?.title),
          label: L(ex.approach?.label),
          text: L(ex.approach?.text),
          practice: { title: L(ex.approach?.practice?.title), text: L(ex.approach?.practice?.text), painting: practiceArt[lang] },
          shared: { title: L(ex.approach?.shared?.title), text: L(ex.approach?.shared?.text), painting: sharedArt[lang] },
        },
        academy: {
          title: L(ex.academy?.title),
          label: L(ex.academy?.label),
          text: L(ex.academy?.text),
          card: { title: L(ex.academy?.card?.title), text: L(ex.academy?.card?.text), painting: academyArt[lang] },
        },
        clients: L(ex.clients),
        enquiry: L(ex.enquiry),
      },
      about: {
        title: L(d.about.title),
        description: describe(d.about.description, d.about.intro?.text, lang),
        intro: L(d.about.intro),
        cards: aboutCards.map((c, i) => ({
          key: c._key, title: L(c.title), text: L(c.text), painting: aboutArt[i][lang], cta: oneOf(ABOUT_CTAS, c.cta),
        })),
        partners: { label: L(d.about.partners?.label) ?? '', list: partners },
      },
      team: { title: L(d.team.title), description: describe(d.team.description, d.team.text, lang), label: L(d.team.label), text: L(d.team.text) },
      academy: {
        title: L(d.academy.title),
        description: describe(d.academy.description, d.academy.intro?.text, lang),
        intro: L(d.academy.intro),
        stats: (d.academy.stats ?? []).map((s: Doc) => ({ value: s.value, suffix: s.suffix ?? '', label: L(s.label) })),
        offer: L(d.academy.offer),
        formats: [
          { key: 'workshop' as const, title: L(d.academy.formats?.workshop?.title), text: L(d.academy.formats?.workshop?.text), image: workshopImg, alt: altOf(d.academy.formats?.workshop?.image, lang) },
          { key: 'seminar' as const, title: L(d.academy.formats?.seminar?.title), text: L(d.academy.formats?.seminar?.text), image: seminarImg, alt: altOf(d.academy.formats?.seminar?.image, lang) },
        ],
        curriculum: L(d.academy.curriculum),
        testimonials: (d.academy.testimonials ?? []).map((t: Doc) => ({ quote: L(t.quote), by: L(t.by), context: L(t.context) || undefined })),
        enquiry: L(d.academy.enquiry),
      },
      curriculum: {
        title: L(d.curriculum.title), description: describe(d.curriculum.description, d.curriculum.text, lang),
        label: L(d.curriculum.label), text: L(d.curriculum.text), enquiry: L(d.curriculum.enquiry),
      },
      contact: { title: L(d.contact.title) },
      form: { label: L(d.contact.formLabel) },
      legal: {
        title: L(d.legal.title),
        // each subheading of the Studio's texts starts a row (its label)
        imprintRows: imprint?.length ? portableTextToRows(imprint) : [],
        privacyRows: privacy?.length ? portableTextToRows(privacy) : [],
        imprintText: imprint?.length ? portableTextToPlain(imprint) : '',
        privacyText: privacy?.length ? portableTextToPlain(privacy) : '',
        photo: credit(d.settings.photoCredit, d.settings.photoCreditUrl, L(d.settings.photoSubject)),
        design: credit(d.settings.designCredit, d.settings.designCreditUrl, L(d.settings.designSubject)),
        artworks: artworks.map((p) => p[lang]),
      },
    };
  };

  const linkedin = safeHref(d.settings.linkedin);
  if (!linkedin) throw new Error('General settings › PRS LinkedIn page: enter the address of the page (https://…).');
  return {
    copy: { de: copy('de'), en: copy('en'), es: copy('es') },
    team: members.map((m, i) => ({
      name: m.name, title: each(m.title), country: m.country, photo: portraits[i],
      // no personal address: the general one (General settings)
      email: m.email || d.settings.email, linkedin: safeHref(m.linkedin),
    })),
    courses: (d.curriculum.courses ?? []).map((k: Doc) => ({
      id: k.anchor?.current || k._key, format: k.format, hours: k.hours, area: oneOf(COURSE_AREAS, k.area), title: each(k.title), text: each(k.text),
    })),
    offices: (d.offices.items ?? []).map((o: Doc) => ({
      name: each(o.name), address: o.address?.length ? o.address : undefined, country: o.country ? each(o.country) : undefined, phone: o.phone || undefined,
    })),
    clients: (d.clients.items ?? []).flatMap((c: Doc, i: number) => (logos[i] ? [{ name: c.name, logo: logos[i]!, scale: c.scale ?? 1 }] : [])),
    settings: { email: d.settings.email, linkedin },
  };
}

let site: Promise<Site> | undefined;
/** the whole site's content, fetched once per build */
export const loadSite = (): Promise<Site> => (site ??= build());

/* ------------------------------------------------------------------------------------------------- news */
// The news posts (Studio: "News") and the news page's texts ("News page"), loaded with loadNews. A post is not
// translated: its text and pictures are the same on every language's page; `lang` is the language it is written in.

/** a post's topic, on its card, above its title and in the news page's filter (Studio: News post › Topic; the client,
 *  14 Dec, night: the one list, in place of the old blog's categories; «Interviews» the fourth since 15 Dec, late
 *  evening; the names are the site's, src/i18n: news.topics) */
export const NEWS_TOPICS = ['company', 'projects', 'research', 'interviews'] as const;
export type NewsTopic = (typeof NEWS_TOPICS)[number];
export interface NewsPost {
  slug: string;
  title: string;
  /** ISO date and time */
  date: string;
  /** not shown on the website (the client, 14 Dec: "leave the author name off the articles for now") */
  author?: string;
  lang: Locale;
  /** none only for a post saved without one before the Studio required it */
  topic?: NewsTopic;
  /** main picture, 397 × 281 (the tiles of the news page and under a post); none: the grey placeholder */
  image?: Img;
  /** what it shows (altOf) */
  imageAlt: string;
  /** the main picture as a shared link shows it (1200 × 630 JPEG); none: the site's (General settings › Picture for
   *  shared links) */
  share?: string;
  /** the main picture at the top of the post (news-html.ts, coverAcross); none without one */
  cover?: PostCover;
  /** the short introduction below the title (Studio: News post › Short introduction); none: no introduction there */
  intro?: string;
  /** the introduction, or until the post has one its first paragraph (the client, 14 Dec): the news page's cards and
   *  the description of a shared link */
  summary: string;
  /** the text as HTML: paragraphs, subheadings, lists, and the pictures, videos, quotations and files where placed; on
   *  the post's page in each language (its links to the old website lead to this one's pages in that language) */
  html: Record<Locale, string>;
  /** the plain text (search, reading time) */
  text: string;
}
export interface NewsPage { title: string; description: string; intro: { label: string; text: string } }
export interface News {
  page: Localized<NewsPage>;
  /** newest first */
  posts: NewsPost[];
}

/** the size of a picture as the editor cropped it */
const cropped = (img: Doc, asset: Asset) => cropSize(img, asset.metadata.dimensions.width, asset.metadata.dimensions.height);

/**
 * a picture of a post's text: as wide as the text column (823 px; twice that for sharp screens), in its own
 * proportions (or the editor's crop), never wider than the source (small pictures stay small); portrait pictures no
 * higher than most of the screen (the figure's max-width, news-html.ts)
 */
function naturalSpec(img: Doc, asset: Asset): Spec {
  const { w, h } = cropped(img, asset);
  return { aspect: w / h, widths: [...new Set(TEXT_WIDTHS.map((x) => Math.min(x, Math.round(w))))], quality: 82 };
}

/** a crop of `aspect` as wide as `want`, none wider than the editor's crop allows at that aspect */
function fitted(img: Doc, asset: Asset, { aspect, widths }: { aspect: number; widths: number[] }): Spec {
  const { w, h } = cropped(img, asset);
  const most = Math.floor(Math.min(w, h * aspect));
  return { aspect, widths: [...new Set(widths.map((x) => Math.min(x, most)))], quality: 80 };
}

/** the main picture at the top of a post (layout A, the client's choice of 14 Dec; news-html.ts, coverAcross) */
async function coverOf(img: Doc | undefined, assets: Map<string, Asset>): Promise<PostCover | undefined> {
  const asset = img?.asset?._ref && assets.get(img.asset._ref);
  if (!asset) return undefined;
  const alt = altOf(img);
  const caption = typeof img!.caption === 'string' ? img!.caption.trim() : '';
  const { w, h } = cropped(img!, asset);
  if (coverAcross(w, h)) {
    const wide = (await render(img, assets, fitted(img!, asset, COVER.wide)))!;
    const phone = (await render(img, assets, fitted(img!, asset, COVER.phone)))!;
    return { across: true, img: { ...wide, alt }, phone: { ...phone, alt }, caption };
  }
  return { across: false, img: { ...(await render(img, assets, naturalSpec(img!, asset)))!, alt }, caption };
}

/** the files to download, in the text (global.css, "news") */
function newsFiles(lang: Locale, files: Map<string, FileAsset>) {
  return (b: Doc): string => {
    const f = files.get(b.file?.asset?._ref);
    if (!f) return '';
    const size = f.size ? ` (${f.extension?.toUpperCase() ?? ''}${f.extension ? ', ' : ''}${(f.size / 1e6).toLocaleString(intlLocale[lang], { maximumFractionDigits: 1 })} MB)` : '';
    return newsFileLink(selfHost(f), b.title || f.originalFilename || 'Download', size, f.originalFilename);
  };
}

async function buildNews(): Promise<News> {
  // A post dated in the future stays off the site until then (proposal 7.4.2): the first build after its date takes
  // it in, and .github/workflows/news-schedule.yml starts one within the hour after it.
  const [docs, pageDoc] = await Promise.all([
    query<Doc[]>('*[_type == "news" && defined(slug.current) && dateTime(date) <= dateTime(now())] | order(date desc)'),
    query<Doc | null>('*[_id == "newsPage"][0]'),
  ]);
  if (!pageDoc) throw new Error('Not published in Sanity yet: newsPage (Studio: "News page")');
  // the files the texts link to or play (downloads, video files)
  const fileRefs = docs.flatMap((d) => ((d.body ?? []) as Doc[]).filter((b) => b._type === 'download' || b._type === 'videoFile').map((b) => b.file?.asset?._ref).filter(Boolean));
  const [assets, fileList] = await Promise.all([
    loadAssets(docs),
    query<FileAsset[]>('*[_id in $refs]{_id, url, originalFilename, size, extension, mimeType}', { refs: fileRefs }),
  ]);
  const files = new Map(fileList.map((f) => [f._id, f]));
  // this website's pages in each language, where the imported posts' links to the old website lead (oldSiteLink)
  const slugs = new Set(docs.map((d) => d.slug.current as string));
  const pagesIn = (lang: Locale): SitePages => {
    const at = (page = '') => withBase(`/${lang}/${page ? `${page}/` : ''}`);
    return {
      home: at(), news: at('news'), team: at('team'), about: at('about'), academy: at('academy'), expertise: at('expertise'),
      post: (slug) => (slugs.has(slug) ? withBase(`/${lang}/news/${encodeURIComponent(slug)}/`) : undefined),
    };
  };

  const posts: NewsPost[] = [];
  for (const d of docs) {
    const body = (d.body ?? []) as Doc[];
    // the main picture stands above the text: the text leaves it out where the old posts repeat it (7 of the 16)
    const main: string | undefined = d.mainImage?.asset?._ref;
    const rendered = new Map<Doc, Img>();
    const posters = new Map<Doc, Img>(); // a video file's still picture
    for (const b of body) {
      const images = b._type === 'image' ? [b] : b._type === 'gallery' ? ((b.images ?? []) as Doc[]) : [];
      for (const i of images) {
        const asset = i.asset?._ref !== main && assets.get(i.asset?._ref);
        const r = asset && (await render(i, assets, naturalSpec(i, asset)));
        if (r) rendered.set(i, r);
      }
      const poster = b._type === 'videoFile' && b.poster?.asset?._ref && assets.get(b.poster.asset._ref);
      const r = poster && (await render(b.poster, assets, naturalSpec(b.poster, poster)));
      if (r) posters.set(b, r);
    }
    const text = portableTextToPlain(body as Block[]);
    const lang: Locale = isLocale(d.lang) ? d.lang : 'en';
    const intro = typeof d.intro === 'string' && d.intro.trim() ? d.intro.trim() : undefined;
    posts.push({
      slug: d.slug.current,
      title: d.title ?? '',
      date: d.date,
      author: d.author || undefined,
      lang,
      topic: oneOf(NEWS_TOPICS, d.topic),
      image: await render(d.mainImage, assets, CARD),
      imageAlt: altOf(d.mainImage),
      share: await sharePicture(d.mainImage, assets),
      cover: await coverOf(d.mainImage, assets),
      intro,
      summary: intro ?? firstParagraph(body),
      html: Object.fromEntries(locales.map((page) => [page, newsHtml(body, {
        picture: (img) => {
          const r = rendered.get(img as Doc);
          return r && { ...r, alt: altOf(img as Doc) };
        },
        file: newsFiles(lang, files),
        video: (b) => {
          const f = files.get(b.file?.asset?._ref);
          return f ? newsVideoFile(selfHost(f), f.mimeType || 'video/mp4', typeof b.title === 'string' ? b.title : '', posters.get(b as Doc)) : '';
        },
        pages: pagesIn(page),
        fileLink: (h) => selfHostLink(h, PROJECT_ID, DATASET),
      })])) as Record<Locale, string>,
      text,
    });
  }
  const pageIn = (lang: Locale): NewsPage => ({
    title: localize(pageDoc.title, lang),
    description: describe(pageDoc.description, pageDoc.intro?.text, lang),
    intro: localize(pageDoc.intro, lang),
  });
  return { page: { de: pageIn('de'), en: pageIn('en'), es: pageIn('es') }, posts };
}

let news: Promise<News> | undefined;
/** the news posts (newest first) and the news page's texts, fetched once per build */
export const loadNews = (): Promise<News> => (news ??= buildNews());
