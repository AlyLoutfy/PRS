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

/* Every date of the site in one style (Figma "Aktuelles", 10 Dec, evening; the client, 11 Dec: "everywhere the same
   style: XX Month 20XX"): the day in two digits, without a period after it, the month written out: "08 Juni 2026",
   "08 June 2026", "08 de junio de 2026". In short (the event tab), the month abbreviated without its period:
   "27 Nov – 07 Dez". */
const dateText = (lang: Locale, ms: number, month: 'long' | 'short', year: boolean): string => {
  const parts = new Intl.DateTimeFormat(intlLocale[lang], { day: '2-digit', month, year: year ? 'numeric' : undefined, timeZone: 'Europe/Zurich' }).formatToParts(ms);
  return parts
    .map((p, i) => (p.type === 'month' ? p.value.replace(/\.$/, '') : p.type === 'literal' && parts[i - 1]?.type === 'day' ? p.value.replace(/^\./, '') : p.value))
    .join('');
};
const zurich = (ms: number, part: 'day' | 'month' | 'year') => new Intl.DateTimeFormat('en', { [part]: 'numeric', timeZone: 'Europe/Zurich' }).format(ms);

/** a date: "08 Juni 2026" (news cards, posts, search) */
export const formatCardDate = (lang: Locale, iso: string): string => dateText(lang, Date.parse(iso), 'long', true);

/** from a start to an end: "27 November – 07 Dezember 2026", "03 – 07 Dezember 2026", one day "07 Dezember 2026";
 *  short (the event tab, the client: "27 Nov – 07 Dez"): "27 Nov – 07 Dez", "03 – 07 Dez" */
export function formatDateRange(lang: Locale, start: number, end: number, short = false): string {
  const month = short ? 'short' : 'long';
  const same = (part: 'day' | 'month' | 'year') => zurich(start, part) === zurich(end, part);
  const to = dateText(lang, end, month, !short);
  if (same('year') && same('month') && same('day')) return to;
  const from = same('year') && same('month') ? dateText(lang, start, month, false).match(/^\d+/)![0] : dateText(lang, start, month, !short && !same('year'));
  return `${from} – ${to}`;
}

/** Page slugs are shared across languages, so the language switch maps 1:1. */
export type PageSlug = '' | 'expertise' | 'academy' | 'curriculum' | 'about' | 'team' | 'news' | 'contact' | 'legal' | 'guest';
