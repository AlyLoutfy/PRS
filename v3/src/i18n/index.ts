import de from './de';
import en from './en';
import es from './es';
import { withBase } from '../lib/url';
import type { Content } from './de';

export type { Content };
export const locales = ['de', 'en', 'es'] as const;
export type Locale = (typeof locales)[number];
/** German is the default language: "/" opens /de/. */
export const defaultLocale: Locale = 'de';

const dictionaries: Record<Locale, Content> = { de, en, es };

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

/** mailto: link that opens an enquiry with a subject line, e.g. "Anfrage – Workshop (16 Stunden)". */
export function mailto(subject: string): string {
  return `mailto:solutions@prs-zug.com?subject=${encodeURIComponent(subject)}`;
}
