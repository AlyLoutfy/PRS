// Team (Sanity: "Team"). The page shows the people in a new random order on every load (no hierarchy).
// "Lebenslauf" opens the person's LinkedIn profile, or the PRS company page while none is entered.
import { site } from '../content';
import type { Locale } from '../i18n';
import type { Person } from '../../../cms/site';

export type { Person, CountryKey } from '../../../cms/site';

export const team: Person[] = site.team;
export const COMPANY_LINKEDIN = site.settings.linkedin;

export const personTitle = (p: Person, lang: Locale): string => p.title[lang];

/** the team filter's "by country" order: as the Figma "Team" frame lists them (8 Dec) */
export const COUNTRY_ORDER = ['ch', 'pe', 'mx', 'si', 'ec'] as const;

/**
 * the team filter's "A–Z" key: the surname first (every word after the first name, titles left out, so "Lucas Arceo
 * Adaui" files under "Arceo Adaui"), then the first name
 */
export function sortName(name: string): string {
  const words = name.replace(/^((Prof|Dr)\.\s*)+/, '').split(/\s+/).filter(Boolean);
  return words.length > 1 ? `${words.slice(1).join(' ')} ${words[0]}` : words.join(' ');
}

export function initials(name: string): string {
  const parts = name.replace(/^(Prof\.\s*)?(Dr\.\s*)?/, '').split(/\s+/).filter(Boolean);
  return (parts[0]?.[0] ?? '') + (parts[parts.length - 1]?.[0] ?? '');
}
