// Team (Sanity: "Team"). The page shows the people in a new random order on every load (no hierarchy).
// "Lebenslauf" opens the person's LinkedIn profile, or the PRS company page while none is entered.
import { site } from '../content';
import type { Locale } from '../i18n';
import type { Person } from '../../../cms/site';

export type { Person, CountryKey } from '../../../cms/site';

export const team: Person[] = site.team;
export const COMPANY_LINKEDIN = site.settings.linkedin;

export const personTitle = (p: Person, lang: Locale): string => p.title[lang];

export function initials(name: string): string {
  const parts = name.replace(/^(Prof\.\s*)?(Dr\.\s*)?/, '').split(/\s+/).filter(Boolean);
  return (parts[0]?.[0] ?? '') + (parts[parts.length - 1]?.[0] ?? '');
}
