// Content of v3 and v4, from Sanity (project d4iofbqd, dataset "production"), read once per build.
//
// The site never loads anything from Sanity in the visitor's browser: texts are written into the pages at build
// time, and every picture is fetched in the sizes the design needs and saved with the site (Astro's image
// pipeline, files under /_astro/). Publishing in the Studio starts a new build (.github/workflows/pages.yml).
//
// Only published content is read, without a token (the dataset is public). A failed request stops the build, so
// a deployment never goes out with missing content; the previous one stays online.
import { getImage } from 'astro:assets';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { renderPortableText, portableTextToPlain, esc, type Block } from './portable-text';

export const PROJECT_ID = 'd4iofbqd';
export const DATASET = 'production';
const API = `https://${PROJECT_ID}.api.sanity.io/v2025-02-19/data/query/${DATASET}`;
const DOCUMENTS = ['settings', 'home', 'expertise', 'about', 'team', 'academy', 'curriculum', 'contact', 'legal', 'event', 'testimonials', 'clients', 'offices'] as const;

export type Locale = 'de' | 'en' | 'es';
export const LOCALES: Locale[] = ['de', 'en', 'es'];
type Localized<T = string> = Record<Locale, T>;

/* ------------------------------------------------------------------------------------------- output types */
/** a picture in the sizes the design uses: `srcset` for <img>/<source>, `src` the largest file */
export interface Img { src: string; srcset: string; width: number; height: number; tone: string }
/** hero picture: the design's crop for desktop, iPad and phone */
export interface HeroImg { desktop: Img; ipad: Img; phone: Img }
export const SLIDE_LINKS = ['academy', 'expertise', 'about', 'team', 'curriculum', 'contact'] as const;
export type SlideLink = (typeof SLIDE_LINKS)[number];
/** photograph next to a text: landscape crop, the portrait crop the iPad layout uses, and the phone's wider crop */
export interface PhotoImg { landscape: Img; portrait: Img; phone: Img }
export interface Painting { img: Img; title: string; artist: string; year: string; collection: string; caption: string }

export interface Copy {
  meta: { description: string };
  buttons: Record<'more' | 'academy' | 'academyPrs' | 'team' | 'overview' | 'news' | 'academyFull' | 'reviews' | 'curriculum' | 'workshop' | 'seminar' | 'enquiry' | 'course', string>;
  testimonials: { quote: string; by: string }[];
  event: { show: boolean; end: string; label: string; date: string; title: string; text: string; meta: string[]; image?: Img };
  home: {
    title: string;
    /** link: the page the slide's text opens (Sanity «Text führt zu»; none: no link) */
    slides: { title: string; sub: string; image: HeroImg; link?: SlideLink }[];
    intro: { label: string; text: string };
    stats: { value: number; suffix: string; label: string }[];
    services: { title: string; label: string; text: string };
    method: { title: string; text: string; alt: string; image: PhotoImg };
    trio: { key: 'models' | 'products' | 'standards'; title: string; text: string }[];
    approach: { title: string; practice: { title: string; text: string; image?: Img }; shared: { title: string; text: string; image?: Img } };
    audience: { title: string; text: string; alt: string; image: PhotoImg };
    clients: { title: string };
  };
  expertise: {
    title: string;
    intro: { label: string; text: string };
    services: { key: 'models' | 'products' | 'standards'; title: string; text: string; bullets: string[] }[];
    approach: { title: string; label: string; text: string; practice: { title: string; text: string; painting: Painting }; shared: { title: string; text: string; painting: Painting } };
    academy: { title: string; label: string; text: string; card: { title: string; text: string; painting: Painting } };
    clients: { title: string; label: string; text: string };
  };
  about: {
    title: string;
    intro: { label: string; text: string };
    cards: { key: string; title: string; text: string; painting: Painting; cta?: 'academy' | 'team' | 'overview' | 'news' }[];
  };
  team: { title: string; label: string; text: string; cv: string; email: string };
  academy: {
    title: string;
    intro: { label: string; text: string };
    stats: { value: number; suffix: string; label: string }[];
    offer: string;
    formats: { key: 'workshop' | 'seminar'; title: string; text: string; image?: Img }[];
    curriculum: { title: string; label: string; text: string };
    enquiry: { label: string; text: string };
  };
  curriculum: { title: string; label: string; text: string; enquiry: { label: string; text: string } };
  contact: { title: string };
  form: { label: string; intro: string };
  legal: { title: string; imprintHtml: string; privacyHtml: string; artworks: Painting[] };
}

export type CountryKey = 'ch' | 'si' | 'mx' | 'pe' | 'ec';
export interface Person { key: string; name: string; title: Localized; country: CountryKey; photo?: Img; email: string; linkedin?: string }
export interface Course { id: string; format: 'workshop' | 'seminar'; hours: number; title: Localized; text: Localized }
export interface Office { key: string; name: Localized; address?: string[]; country?: Localized; phone: string }
export interface Client { key: string; name: string; logo: Img; scale: number }

export interface Site {
  copy: Record<Locale, Copy>;
  team: Person[];
  courses: Course[];
  offices: Office[];
  clients: Client[];
  settings: { email: string; linkedin: string; photoCredit: string };
}

/* ---------------------------------------------------------------------------------------------- fetching */
/* eslint-disable @typescript-eslint/no-explicit-any */
type Doc = Record<string, any>;
interface Asset { _id: string; url: string; extension: string; metadata: { dimensions: { width: number; height: number }; palette?: { dominant?: { background?: string } } } }

async function query<T>(groq: string, params: Record<string, unknown> = {}): Promise<T> {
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

/* ------------------------------------------------------------------------------------------------ texts */
const isLocalized = (o: Doc) => o._type === 'localeString' || o._type === 'localeText' || o._type === 'localeBlock';
const empty = (x: unknown) => x == null || (typeof x === 'string' && x.trim() === '') || (Array.isArray(x) && x.length === 0);

/** the value in one language: missing English or Spanish falls back to German */
function localize(v: any, lang: Locale): any {
  if (Array.isArray(v)) return v.map((x) => localize(x, lang));
  if (v && typeof v === 'object') {
    if (isLocalized(v)) return empty(v[lang]) ? (v.de ?? (v._type === 'localeBlock' ? [] : '')) : v[lang];
    if (v._type === 'image') return v;
    return Object.fromEntries(Object.entries(v).filter(([k]) => k !== '_type').map(([k, x]) => [k, localize(x, lang)]));
  }
  return v;
}
const each = (v: any): Localized => ({ de: localize(v, 'de'), en: localize(v, 'en'), es: localize(v, 'es') });

/* --------------------------------------------------------------------------------------------- pictures */
interface Spec { aspect?: number; widths: number[]; quality: number; fit?: 'height'; /** colour under transparent parts (hex without #) */ bg?: string }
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
/** optional pictures of the wider cards (two per row) and the event card */
const CARD_WIDE = { aspect: 397 / 281, widths: [610, 1220], quality: 80 } satisfies Spec;
// team photos: the cut-out portraits of the Figma file on its light grey (3 Dec)
const PORTRAIT = { aspect: 1, widths: [360, 720], quality: 80, bg: 'f2f2f2' } satisfies Spec;
const LOGO = { widths: [96], quality: 100, fit: 'height' } satisfies Spec;

/**
 * The area of the source picture to show at the given aspect ratio: the editor's crop, narrowed to the aspect ratio
 * around the focus point (the same rule as Sanity's own image URL builder).
 */
function region(img: Doc, W: number, H: number, aspect: number) {
  const c = { top: 0, bottom: 0, left: 0, right: 0, ...img.crop };
  const crop = { left: c.left * W, top: c.top * H, width: (1 - c.left - c.right) * W, height: (1 - c.top - c.bottom) * H };
  const hx = (img.hotspot?.x ?? 0.5) * W;
  const hy = (img.hotspot?.y ?? 0.5) * H;
  let { left, top, width, height } = crop;
  if (width / height > aspect) {
    width = height * aspect;
    left = Math.min(Math.max(hx - width / 2, crop.left), crop.left + crop.width - width);
  } else {
    height = width / aspect;
    top = Math.min(Math.max(hy - height / 2, crop.top), crop.top + crop.height - height);
  }
  return [left, top, width, height].map(Math.round);
}

async function render(img: Doc | undefined, assets: Map<string, Asset>, spec: Spec): Promise<Img | undefined> {
  const asset = img?.asset?._ref && assets.get(img.asset._ref);
  if (!asset) return undefined;
  const { width: W, height: H } = asset.metadata.dimensions;
  const tone = spec.bg ? `#${spec.bg}` : asset.metadata.palette?.dominant?.background ?? '#ebebea';
  const files: { url: string; w: number; h: number }[] = [];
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
    const out = await getImage({ src: `${asset.url}?${params}`, width: w, height: h, format: 'webp', quality: spec.quality });
    files.push({ url: out.src, w, h });
  }
  const big = files[files.length - 1];
  const srcset = spec.fit === 'height' ? big.url : files.map((f) => `${f.url} ${f.w}w`).join(', ');
  return { src: big.url, srcset, width: big.w, height: big.h, tone };
}

/** hero picture: the slide's own iPad and phone crops, or else the desktop picture re-framed around its focus point */
async function hero(slide: Doc, assets: Map<string, Asset>): Promise<HeroImg> {
  const uncropped = slide.image && { ...slide.image, crop: undefined };
  const [desktop, ipad, phone] = await Promise.all([
    render(slide.image, assets, HERO.desktop),
    render(slide.imageTablet?.asset ? slide.imageTablet : uncropped, assets, HERO.ipad),
    render(slide.imagePhone?.asset ? slide.imagePhone : uncropped, assets, HERO.phone),
  ]);
  if (!desktop || !ipad || !phone) throw new Error('A slide on the Startseite has no photo.');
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

/** a painting with its caption "Title, Painter, Year" in each language */
async function painting(p: Doc | undefined, assets: Map<string, Asset>, where: string): Promise<Localized<Painting>> {
  const img = await render(p?.image, assets, CARD);
  if (!p || !img) throw new Error(`${where} has no painting.`);
  const title = each(p.title), artist = each(p.artist), year = each(p.year);
  const one = (l: Locale): Painting => ({
    img, title: title[l], artist: artist[l], year: year[l], collection: p.collection ?? '',
    caption: [title[l], artist[l], year[l]].filter(Boolean).join(', '),
  });
  return { de: one('de'), en: one('en'), es: one('es') };
}

/* ------------------------------------------------------------------------------------------------ build */
async function build(): Promise<Site> {
  const list = await query<Doc[]>('*[_id in $ids]', { ids: DOCUMENTS });
  const d: Record<string, Doc> = Object.fromEntries(list.map((x) => [x._id, x]));
  const missing = DOCUMENTS.filter((id) => !d[id]);
  if (missing.length) throw new Error(`Not published in Sanity yet: ${missing.join(', ')}`);
  const refs = [...assetRefs(list)];
  const assets = new Map(
    (await query<Asset[]>('*[_id in $refs]{_id, url, extension, metadata{dimensions{width, height}, palette{dominant{background}}}}', { refs })).map((a) => [a._id, a]),
  );

  // pictures (the same files for every language)
  const slides = await Promise.all((d.home.slides ?? []).map((s: Doc) => hero(s, assets)));
  const method = await photo(d.home.method ?? {}, assets, 'Startseite, «Text und Foto («Genau in der Methode»)»');
  const audience = await photo(d.home.audience ?? {}, assets, 'Startseite, «Text und Foto («Für alle, die Risiken tragen»)»');
  const cardImg = (v: Doc | undefined) => render(v?.image, assets, CARD_WIDE);
  const [practiceImg, sharedImg, workshopImg, seminarImg, eventImg] = await Promise.all([
    cardImg(d.home.approach?.practice), cardImg(d.home.approach?.shared),
    cardImg(d.academy.formats?.workshop), cardImg(d.academy.formats?.seminar), cardImg(d.event),
  ]);
  const ex = d.expertise;
  const [practiceArt, sharedArt, academyArt] = await Promise.all([
    painting(ex.approach?.practice?.painting, assets, 'Expertise, «Unsere Arbeitsweise», Karte links'),
    painting(ex.approach?.shared?.painting, assets, 'Expertise, «Unsere Arbeitsweise», Karte rechts'),
    painting(ex.academy?.card?.painting, assets, 'Expertise, Karte «PRS Academy»'),
  ]);
  const aboutCards: Doc[] = d.about.cards ?? [];
  const aboutArt = await Promise.all(aboutCards.map((c) => painting(c.painting, assets, `Über uns, Karte «${c.title?.de ?? ''}»`)));
  const members: Doc[] = d.team.members ?? [];
  const portraits = await Promise.all(members.map((m) => render(m.photo, assets, PORTRAIT)));
  const logos = await Promise.all((d.clients.items ?? []).map((c: Doc) => render(c.logo, assets, LOGO)));

  const copy = (lang: Locale): Copy => {
    const L = (v: unknown) => localize(v, lang);
    const h = d.home;
    const imprint = L(d.legal.imprint) as Block[] | undefined;
    const privacy = L(d.legal.privacy) as Block[] | undefined;
    return {
      meta: { description: L(d.settings.metaDescription) },
      buttons: L(d.settings.buttons),
      testimonials: (d.testimonials.items ?? []).map((t: Doc) => ({ quote: L(t.quote), by: L(t.by) })),
      event: {
        show: d.event.show !== false,
        end: d.event.end,
        label: L(d.event.label),
        date: L(d.event.date),
        title: L(d.event.title),
        text: L(d.event.text),
        meta: L(d.event.meta ?? []),
        image: eventImg,
      },
      home: {
        title: L(h.title),
        slides: (h.slides ?? []).map((s: Doc, i: number) => ({
          title: L(s.title), sub: L(s.sub), image: slides[i],
          link: (SLIDE_LINKS as readonly string[]).includes(s.link) ? (s.link as SlideLink) : undefined,
        })),
        intro: L(h.intro),
        stats: (h.stats ?? []).map((s: Doc) => ({ value: s.value, suffix: s.suffix ?? '', label: L(s.label) })),
        services: L(h.services),
        method: { title: L(h.method.title), text: L(h.method.text), alt: L(h.method.alt), image: method },
        trio: (['models', 'products', 'standards'] as const).map((key) => ({ key, title: L(h.trio[key].title), text: L(h.trio[key].text) })),
        approach: {
          title: L(h.approach.title),
          practice: { title: L(h.approach.practice.title), text: L(h.approach.practice.text), image: practiceImg },
          shared: { title: L(h.approach.shared.title), text: L(h.approach.shared.text), image: sharedImg },
        },
        audience: { title: L(h.audience.title), text: L(h.audience.text), alt: L(h.audience.alt), image: audience },
        clients: L(h.clients),
      },
      expertise: {
        title: L(ex.title),
        intro: L(ex.intro),
        services: (['models', 'products', 'standards'] as const).map((key) => ({
          key, title: L(ex.services[key].title), text: L(ex.services[key].text), bullets: L(ex.services[key].bullets ?? []),
        })),
        approach: {
          title: L(ex.approach.title),
          label: L(ex.approach.label),
          text: L(ex.approach.text),
          practice: { title: L(ex.approach.practice.title), text: L(ex.approach.practice.text), painting: practiceArt[lang] },
          shared: { title: L(ex.approach.shared.title), text: L(ex.approach.shared.text), painting: sharedArt[lang] },
        },
        academy: {
          title: L(ex.academy.title),
          label: L(ex.academy.label),
          text: L(ex.academy.text),
          card: { title: L(ex.academy.card.title), text: L(ex.academy.card.text), painting: academyArt[lang] },
        },
        clients: L(ex.clients),
      },
      about: {
        title: L(d.about.title),
        intro: L(d.about.intro),
        cards: aboutCards.map((c, i) => ({
          key: c._key, title: L(c.title), text: L(c.text), painting: aboutArt[i][lang],
          cta: ['academy', 'team', 'overview', 'news'].includes(c.cta) ? c.cta : undefined,
        })),
      },
      team: { title: L(d.team.title), label: L(d.team.label), text: L(d.team.text), cv: L(d.team.cv), email: L(d.team.email) },
      academy: {
        title: L(d.academy.title),
        intro: L(d.academy.intro),
        stats: (d.academy.stats ?? []).map((s: Doc) => ({ value: s.value, suffix: s.suffix ?? '', label: L(s.label) })),
        offer: L(d.academy.offer),
        formats: [
          { key: 'workshop' as const, title: L(d.academy.formats.workshop.title), text: L(d.academy.formats.workshop.text), image: workshopImg },
          { key: 'seminar' as const, title: L(d.academy.formats.seminar.title), text: L(d.academy.formats.seminar.text), image: seminarImg },
        ],
        curriculum: L(d.academy.curriculum),
        enquiry: L(d.academy.enquiry),
      },
      curriculum: { title: L(d.curriculum.title), label: L(d.curriculum.label), text: L(d.curriculum.text), enquiry: L(d.curriculum.enquiry) },
      contact: { title: L(d.contact.title) },
      form: { label: L(d.contact.formLabel), intro: L(d.contact.formIntro) },
      legal: {
        title: L(d.legal.title),
        imprintHtml: imprint?.length ? renderPortableText(imprint) : '',
        privacyHtml: privacy?.length ? renderPortableText(privacy) : '',
        // picture credits: every painting on the site, in page order
        artworks: [...aboutArt.map((p) => p[lang]), practiceArt[lang], sharedArt[lang], academyArt[lang]],
      },
    };
  };

  return {
    copy: { de: copy('de'), en: copy('en'), es: copy('es') },
    team: members.map((m, i) => ({
      key: m._key, name: m.name, title: each(m.title), country: m.country, photo: portraits[i],
      // no personal address: the general one (Sanity "Allgemein")
      email: m.email || d.settings.email, linkedin: m.linkedin || undefined,
    })),
    courses: (d.curriculum.courses ?? []).map((k: Doc) => ({
      id: k.anchor?.current || k._key, format: k.format, hours: k.hours, title: each(k.title), text: each(k.text),
    })),
    offices: (d.offices.items ?? []).map((o: Doc) => ({
      key: o._key, name: each(o.name), address: o.address?.length ? o.address : undefined, country: o.country ? each(o.country) : undefined, phone: o.phone,
    })),
    clients: (d.clients.items ?? []).flatMap((c: Doc, i: number) => (logos[i] ? [{ key: c._key, name: c.name, logo: logos[i]!, scale: c.scale ?? 1 }] : [])),
    settings: { email: d.settings.email, linkedin: d.settings.linkedin, photoCredit: d.settings.photoCredit ?? '' },
  };
}

let site: Promise<Site> | undefined;
/** the whole site's content, fetched once per build */
export const loadSite = (): Promise<Site> => (site ??= build());

/* ------------------------------------------------------------------------------------------------- news */
// The news posts (Studio: "News") and the news page's texts ("News page"). Loaded separately from the rest
// (loadNews), so only the site that shows them (v3) fetches them and their pictures. A post is not translated:
// its text and pictures are the same on every language's page; `lang` is the language it is written in.

export const NEWS_CATEGORIES = ['news', 'interviews', 'publications', 'workshops'] as const;
export type NewsCategory = (typeof NEWS_CATEGORIES)[number];
export interface NewsPost {
  slug: string;
  title: string;
  /** ISO date and time */
  date: string;
  author?: string;
  lang: Locale;
  categories: NewsCategory[];
  /** main picture, 397 × 281 (the tiles of the news page and under a post); none: the grey placeholder */
  image?: Img;
  /** the text as HTML: paragraphs, lists, subheadings and files (the text column of the post page) */
  html: string;
  /** the pictures (a gallery's one below the other) and videos as HTML, in their order: below the text (Figma
   *  "Aktuelles Bericht Fotos", 8 Dec) */
  media: string;
  /** the beginning of the text in whole sentences, at most 170 characters (the tiles) */
  excerpt: string;
  /** the plain text (search) */
  text: string;
}
export interface News {
  page: Localized<{ title: string; intro: { label: string; text: string } }>;
  /** newest first */
  posts: NewsPost[];
}

/**
 * a picture of a post: as wide as the photo column below the text (610 px, phones 350), in its own proportions (or
 * the editor's crop); portrait pictures no higher than most of the screen (the figure's max-width, newsMedia)
 */
function naturalSpec(img: Doc, asset: Asset): Spec {
  const { width: W, height: H } = asset.metadata.dimensions;
  const c = { top: 0, bottom: 0, left: 0, right: 0, ...img.crop };
  const w = (1 - c.left - c.right) * W;
  const h = (1 - c.top - c.bottom) * H;
  // never larger than the source (small pictures stay small)
  const widths = [...new Set([610, 1220].map((x) => Math.min(x, Math.round(w))))];
  return { aspect: w / h, widths, quality: 82 };
}

const YOUTUBE = /(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/))([\w-]{6,})/;

/** what goes below a post's text: pictures, galleries and videos */
const MEDIA = new Set(['image', 'gallery', 'video']);

/** a post's pictures (a gallery's one below the other) and videos as HTML, in their order (global.css, "news") */
function newsMedia(blocks: Doc[], rendered: Map<Doc, Img>): string {
  const figure = (img: Doc) => {
    const r = rendered.get(img);
    if (!r) return '';
    const alt = esc(img.alt ?? '');
    const caption = img.caption ? `<figcaption class="b6">${esc(img.caption)}</figcaption>` : '';
    return `<figure class="news-photo"><span class="news-photo__pic" style="--tone:${r.tone};aspect-ratio:${r.width} / ${r.height};max-width:min(${Math.min(r.width, 610)}px, calc(85svh * ${(r.width / r.height).toFixed(4)}))"><img src="${r.src}" srcset="${r.srcset}" sizes="(min-width: 700px) 610px, calc(100vw - 40px)" width="${r.width}" height="${r.height}" alt="${alt}" loading="lazy" decoding="async" /></span>${caption}</figure>`;
  };
  return blocks
    .map((b) => {
      if (b._type === 'image') return figure(b);
      if (b._type === 'gallery') return ((b.images ?? []) as Doc[]).map(figure).join('');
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

/** the files to download, in the text (global.css, "news") */
function newsFiles(lang: Locale, files: Map<string, FileAsset>) {
  return (b: Block): string | undefined => {
    if (b._type !== 'download') return undefined;
    const f = files.get((b as Doc).file?.asset?._ref);
    if (!f) return '';
    const label = esc((b as Doc).title || f.originalFilename || 'Download');
    const size = f.size ? ` (${f.extension?.toUpperCase() ?? ''}${f.extension ? ', ' : ''}${(f.size / 1e6).toLocaleString(lang === 'en' ? 'en-GB' : lang === 'de' ? 'de-CH' : 'es', { maximumFractionDigits: 1 })} MB)` : '';
    return `<p class="news-file"><a href="${esc(f.url)}" download="${esc(f.originalFilename ?? '')}">${label}</a><span class="news-file__meta">${esc(size)}</span></p>`;
  };
}

/** the beginning of a text for the tiles: as many whole sentences as fit in `max` characters (Figma, 8 Dec, 22:29 UTC:
 *  the first two sentences of "Frank is 65"); when that is less than `min`, the text cut after a word, with " …".
 *  A full stop after a title (Dr., Prof., …), an initial or a day ("7. Dezember") does not end a sentence. */
function excerpt(text: string, max = 170, min = 60): string {
  if (text.length <= max) return text;
  const ends = [...text.matchAll(/[.!?…]["'”’»)\]]*(?=\s)/g)]
    .filter((m) => !/(?:\b(?:Dr|Prof|Mr|Mrs|Ms|St|Nr|No|ca|bzw|vs|etc|e\.g|i\.e|z\.B)|\b[A-Z]|(?:^|\s)\d{1,2})\.$/.test(text.slice(0, m.index! + 1)))
    .map((m) => m.index! + m[0].length);
  const fit = ends.filter((e) => e <= max).pop();
  if (fit && fit >= min) return text.slice(0, fit);
  return `${text.slice(0, max + 1).replace(/\s+\S*$/, '').replace(/[\s,;:(–—-]+$/, '')} …`;
}
interface FileAsset { _id: string; url: string; originalFilename?: string; size?: number; extension?: string }

/** where the news come from while they are not in Sanity yet: PRS_NEWS_SOURCE=json reads cms/news.json (preview) */
const newsFromJson = () => process.env.PRS_NEWS_SOURCE === 'json';

async function buildNews(): Promise<News> {
  let docs: Doc[];
  let pageDoc: Doc | null;
  let assets: Map<string, Asset>;
  let files: Map<string, FileAsset>;
  if (newsFromJson()) {
    // preview without Sanity: the old website's files, unprocessed
    // the repository root: where the build runs (npm run build:v3), or one level up (inside v3/)
    const dir = [process.cwd(), join(process.cwd(), '..')].map((d) => join(d, 'cms')).find((d) => existsSync(join(d, 'news.json')));
    if (!dir) throw new Error('PRS_NEWS_SOURCE=json: cms/news.json not found');
    const raw = JSON.parse(readFileSync(join(dir, 'news.json'), 'utf8')) as Doc[];
    pageDoc = JSON.parse(readFileSync(join(dir, 'news-page.json'), 'utf8'));
    assets = new Map();
    files = new Map();
    const fake = (src: string, w = 1600, h = 1000) => {
      const id = `preview-${assets.size}`;
      assets.set(id, { _id: id, url: src, extension: 'jpg', metadata: { dimensions: { width: w, height: h } } });
      return { _type: 'image', asset: { _ref: id } };
    };
    const conv = (b: Doc): Doc => {
      if (b._type === 'image') return { ...fake(b._source, b._width, b._height), alt: b.alt, caption: b.caption };
      if (b._type === 'gallery') return { ...b, images: b.images.map(conv) };
      if (b._type === 'download') {
        files.set(b._source, { _id: b._source, url: b._source, originalFilename: b._filename, extension: 'pdf' });
        return { ...b, file: { asset: { _ref: b._source } } };
      }
      return b;
    };
    docs = raw.map((p) => ({ ...p, slug: { current: p.slug }, mainImage: p.mainImage && fake(p.mainImage._source), body: p.body.map(conv) }));
  } else {
    [docs, pageDoc] = await Promise.all([
      query<Doc[]>('*[_type == "news" && defined(slug.current) && defined(date)] | order(date desc)'),
      query<Doc | null>('*[_id == "newsPage"][0]'),
    ]);
    if (!pageDoc) throw new Error('Not published in Sanity yet: newsPage (Studio: "News page")');
    const refs = [...assetRefs(docs)];
    assets = new Map(
      (await query<Asset[]>('*[_id in $refs]{_id, url, extension, metadata{dimensions{width, height}, palette{dominant{background}}}}', { refs })).map((a) => [a._id, a]),
    );
    const fileRefs = docs.flatMap((d) => ((d.body ?? []) as Doc[]).filter((b) => b._type === 'download').map((b) => b.file?.asset?._ref).filter(Boolean));
    files = new Map(
      (await query<FileAsset[]>('*[_id in $refs]{_id, url, originalFilename, size, extension}', { refs: fileRefs })).map((f) => [f._id, f]),
    );
  }

  /** the picture as is (preview) or through the site's image pipeline */
  const pic = async (img: Doc | undefined, spec: (a: Asset) => Spec): Promise<Img | undefined> => {
    const asset = img?.asset?._ref && assets.get(img.asset._ref);
    if (!asset) return undefined;
    if (newsFromJson()) {
      const { width, height } = asset.metadata.dimensions;
      const s = spec(asset);
      const w = s.widths[s.widths.length - 1];
      const h = Math.round(w / (s.aspect ?? width / height));
      return { src: asset.url, srcset: `${asset.url} ${w}w`, width: w, height: h, tone: '#ebebea' };
    }
    return render(img, assets, spec(asset));
  };

  const posts: NewsPost[] = [];
  for (const d of docs) {
    const body = (d.body ?? []) as Doc[];
    const rendered = new Map<Doc, Img>();
    for (const b of body) {
      const images = b._type === 'image' ? [b] : b._type === 'gallery' ? ((b.images ?? []) as Doc[]) : [];
      for (const i of images) {
        const r = await pic(i, (a) => naturalSpec(i, a));
        if (r) rendered.set(i, r);
      }
    }
    const text = portableTextToPlain(body as Block[]);
    const lang = (LOCALES as string[]).includes(d.lang) ? (d.lang as Locale) : 'en';
    posts.push({
      slug: d.slug.current,
      title: d.title ?? '',
      date: d.date,
      author: d.author || undefined,
      lang,
      categories: ((d.categories ?? []) as string[]).filter((c): c is NewsCategory => (NEWS_CATEGORIES as readonly string[]).includes(c)),
      image: await pic(d.mainImage, () => CARD),
      html: renderPortableText(body.filter((b) => !MEDIA.has(b._type)) as Block[], { custom: newsFiles(lang, files) }),
      media: newsMedia(body.filter((b) => MEDIA.has(b._type)), rendered),
      excerpt: excerpt(text),
      text,
    });
  }
  posts.sort((a, b) => b.date.localeCompare(a.date));
  const page = each({ title: pageDoc!.title, intro: pageDoc!.intro }) as News['page'];
  return { page, posts };
}

let news: Promise<News> | undefined;
/** the news posts and the news page's texts, fetched once per build (v3 only) */
export const loadNews = (): Promise<News> => (news ??= buildNews());
