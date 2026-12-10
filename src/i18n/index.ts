import de from './de';
import en from './en';
import es from './es';
import { defaultLocale, formatCardDate, formatDate, locales, type Locale, type PageSlug } from './config';
import { withBase } from '../lib/url';
import { site } from '../content';
import type { Interface } from './de';
import type { Copy } from '../cms/site';

export { defaultLocale, formatCardDate, formatDate, locales, type Locale, type PageSlug };

/** Interface texts (src/i18n) and page content (Sanity) of one language. */
export type Content = Interface & Copy;

/** objects are merged key by key; anything else (texts, lists) is taken from the page content */
function merge<A extends object, B extends object>(a: A, b: B): A & B {
  const out: Record<string, unknown> = { ...(a as Record<string, unknown>) };
  for (const [k, v] of Object.entries(b)) {
    const prev = out[k];
    const both = prev && v && typeof prev === 'object' && typeof v === 'object' && !Array.isArray(prev) && !Array.isArray(v);
    out[k] = both ? merge(prev as object, v as object) : v;
  }
  return out as A & B;
}

const dictionaries: Record<Locale, Content> = {
  de: merge(de, site.copy.de),
  en: merge(en, site.copy.en),
  es: merge(es, site.copy.es),
};

export function getContent(lang: string | undefined): Content {
  return dictionaries[(lang as Locale) ?? defaultLocale] ?? dictionaries[defaultLocale];
}

export function href(lang: Locale, page: PageSlug = '', hash?: string): string {
  const path = withBase(`/${lang}/${page ? `${page}/` : ''}`);
  return hash ? `${path}#${encodeURIComponent(hash)}` : path;
}

/** a news post's page: /<lang>/news/<web address>/ (the same post in every language) */
export function newsHref(lang: Locale, slug: string): string {
  return withBase(`/${lang}/news/${encodeURIComponent(slug)}/`);
}

export function staticLangPaths() {
  return locales.map((lang) => ({ params: { lang } }));
}

/**
 * Link to the enquiry form on the contact page with the subject filled in, e.g. "Workshop (16 Stunden)"; `about`: the
 * choice the form opens with (proposal 5.4.3: a topic of the curriculum is then chosen in its list; form.ts).
 */
export function enquiry(lang: Locale, subject: string, about?: 'expertise' | 'academy'): string {
  return `${href(lang, 'contact')}?${about ? `bereich=${about}&` : ''}thema=${encodeURIComponent(subject)}#anfrage`;
}
