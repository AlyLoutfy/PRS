// The site's languages, page addresses and dates. This module imports nothing, so the interface texts (de.ts, en.ts,
// es.ts), the content loader (src/cms/site.ts) and the Studio's preview (src/scripts/preview.ts) can use it;
// src/i18n/index.ts needs the loaded content itself.

export const locales = ['de', 'en', 'es'] as const;
export type Locale = (typeof locales)[number];
export const isLocale = (v: unknown): v is Locale => (locales as readonly unknown[]).includes(v);

/** German is the default language: "/" opens /de/. */
export const defaultLocale: Locale = 'de';

/** dates and numbers (Intl): Swiss German, British English, Spanish */
export const intlLocale: Record<Locale, string> = { de: 'de-CH', en: 'en-GB', es: 'es-ES' };

/** a date as the site's language writes it, e.g. "8. Juni 2026", "8 June 2026", "8 de junio de 2026" (a post's own
 *  date, as the file's post frames still write it) */
export function formatDate(lang: Locale, iso: string): string {
  return new Intl.DateTimeFormat(intlLocale[lang], { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Zurich' }).format(new Date(iso));
}

/** a card's date (Figma "Aktuelles", 10 Dec, evening: "07 Dezember 2026"): the day in two digits and, in German,
 *  without the period after it: "08 Juni 2026", "08 June 2026", "08 de junio de 2026" */
export function formatCardDate(lang: Locale, iso: string): string {
  const parts = new Intl.DateTimeFormat(intlLocale[lang], { day: '2-digit', month: 'long', year: 'numeric', timeZone: 'Europe/Zurich' }).formatToParts(new Date(iso));
  return parts.map((p, i) => (p.type === 'literal' && parts[i - 1]?.type === 'day' ? p.value.replace(/^\./, '') : p.value)).join('');
}

/** Page slugs are shared across languages, so the language switch maps 1:1. */
export type PageSlug = '' | 'expertise' | 'academy' | 'curriculum' | 'about' | 'team' | 'news' | 'contact' | 'legal';
