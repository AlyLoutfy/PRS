import de from './de';
import en from './en';
import es from './es';
import { withBase } from '../lib/url';
import { site } from '../content';
import type { Interface } from './de';
import type { Copy } from '../../../cms/site';

export const locales = ['de', 'en', 'es'] as const;
export type Locale = (typeof locales)[number];
/** German is the default language: "/" opens /de/. */
export const defaultLocale: Locale = 'de';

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

/** Page slugs are shared across languages (and with v1/v2) so the language and version switches map 1:1. */
export type PageSlug = '' | 'expertise' | 'academy' | 'curriculum' | 'about' | 'team' | 'contact' | 'legal';

export function href(lang: Locale, page: PageSlug = '', hash?: string): string {
  const path = withBase(`/${lang}/${page ? `${page}/` : ''}`);
  return hash ? `${path}#${hash}` : path;
}

export function staticLangPaths() {
  return locales.map((lang) => ({ params: { lang } }));
}

/** mailto: link that opens an enquiry with a subject line, e.g. "Anfrage – Workshop (16 Stunden)" (address: Sanity "Allgemein"). */
export function mailto(subject: string): string {
  return `mailto:${site.settings.email}?subject=${encodeURIComponent(subject)}`;
}
