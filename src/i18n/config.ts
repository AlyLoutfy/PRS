// The site's languages and page addresses. This module imports nothing, so the interface texts (de.ts, en.ts, es.ts)
// and the content loader (src/cms/site.ts) can use it; src/i18n/index.ts needs the loaded content itself.

export const locales = ['de', 'en', 'es'] as const;
export type Locale = (typeof locales)[number];
export const isLocale = (v: unknown): v is Locale => (locales as readonly unknown[]).includes(v);

/** German is the default language: "/" opens /de/. */
export const defaultLocale: Locale = 'de';

/** dates and numbers (Intl): Swiss German, British English, Spanish */
export const intlLocale: Record<Locale, string> = { de: 'de-CH', en: 'en-GB', es: 'es-ES' };

/** Page slugs are shared across languages, so the language switch maps 1:1. */
export type PageSlug = '' | 'expertise' | 'academy' | 'curriculum' | 'about' | 'team' | 'news' | 'contact' | 'legal';
