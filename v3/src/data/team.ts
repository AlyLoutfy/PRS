// Team from the Figma "Team" frame (03_Web Design): 12 people, their titles and countries as in the design.
// The page shows them in a new random order on every load (no hierarchy).
// Portraits: the design has photos for 4 people and placeholders for 8; the same studio portraits exist for
// all but Rebeca Juárez (v2 exported them from an earlier state of the file), so those are used.
// E-mail addresses: from the team page of the current PRS website (prime-re-solutions.expert/about-us).
// LinkedIn: no personal profile URLs yet — "Lebenslauf" links to the PRS company page until they are added
// here (`linkedin: 'https://www.linkedin.com/in/…'`).
import type { Locale } from '../i18n';

export type CountryKey = 'ch' | 'si' | 'mx' | 'pe' | 'ec';
type Title = 'sav' | 'savDav' | 'savSaa' | 'consulting' | 'conac' | 'certified';

export interface Person {
  name: string;
  female?: boolean;
  title: Title;
  country: CountryKey;
  /** portrait in public/team/<photo>.webp (720 px) and <photo>-360.webp */
  photo?: string;
  email: string;
  linkedin?: string;
}

export const COMPANY_LINKEDIN = 'https://www.linkedin.com/company/prs-prime-re-solutions/';

export const team: Person[] = [
  { name: 'Moja Buholzer', female: true, title: 'sav', country: 'ch', photo: 'moja-buholzer', email: 'monika.buholzer@prs-zug.com' },
  { name: 'Dr. Frank Cuypers', title: 'savDav', country: 'ch', photo: 'frank-cuypers', email: 'frank.cuypers@prs-zug.com' },
  { name: 'Prof. Dr. Michel Dacorogna', title: 'consulting', country: 'ch', photo: 'michel-dacorogna', email: 'michel.dacorogna@prs-zug.com' },
  { name: 'Simone Dalessi', title: 'sav', country: 'ch', photo: 'simone-dalessi', email: 'simone.dalessi@prs-zug.com' },
  { name: 'Stéphane Gartenmann', title: 'sav', country: 'ch', photo: 'stephane-gartenmann', email: 'stephane.gartenmann@prs-zug.com' },
  { name: 'Dr. Olivier Steiger', title: 'sav', country: 'ch', photo: 'olivier-steiger', email: 'olivier.steiger@prs-zug.com' },
  { name: 'Oscar Cerdán', title: 'consulting', country: 'pe', photo: 'oscar-cerdan', email: 'oscar.cerdan@prs-zug.com' },
  { name: 'Guido Monteverde', title: 'sav', country: 'pe', photo: 'guido-monteverde', email: 'guido.monteverde@prs-zug.com' },
  { name: 'José Borrego', title: 'conac', country: 'mx', photo: 'jose-borrego', email: 'jose.borrego@prs-zug.com' },
  { name: 'Rebeca Juárez', female: true, title: 'conac', country: 'mx', email: 'rebeca.juarez@prs-zug.com' },
  { name: 'Bor Harej', title: 'savSaa', country: 'si', photo: 'bor-harej', email: 'bor.harej@prs-zug.com' },
  { name: 'Lucas Arceo Adaui', title: 'certified', country: 'ec', photo: 'lucas-arceo-adaui', email: 'lucas.arceo@prs-zug.com' },
];

const titles: Record<Title, Record<Locale, [string, string]>> = {
  // [male, female]
  sav: { de: ['Aktuar SAV', 'Aktuarin SAV'], en: ['Actuary SAV', 'Actuary SAV'], es: ['Actuario SAV', 'Actuaria SAV'] },
  savDav: { de: ['Aktuar SAV/DAV', 'Aktuarin SAV/DAV'], en: ['Actuary SAV/DAV', 'Actuary SAV/DAV'], es: ['Actuario SAV/DAV', 'Actuaria SAV/DAV'] },
  savSaa: { de: ['Aktuar SAV/SAA', 'Aktuarin SAV/SAA'], en: ['Actuary SAV/SAA', 'Actuary SAV/SAA'], es: ['Actuario SAV/SAA', 'Actuaria SAV/SAA'] },
  consulting: { de: ['Beratender Aktuar', 'Beratende Aktuarin'], en: ['Consulting Actuary', 'Consulting Actuary'], es: ['Actuario consultor', 'Actuaria consultora'] },
  conac: {
    de: ['Aktuar, Mitglied des CONAC', 'Aktuarin, Mitglied des CONAC'],
    en: ['Actuary, member of CONAC', 'Actuary, member of CONAC'],
    es: ['Actuario, miembro del CONAC', 'Actuaria, miembro del CONAC'],
  },
  certified: { de: ['Zertifizierter Aktuar', 'Zertifizierte Aktuarin'], en: ['Certified Actuary', 'Certified Actuary'], es: ['Actuario certificado', 'Actuaria certificada'] },
};

export function personTitle(p: Person, lang: Locale): string {
  return titles[p.title][lang][p.female ? 1 : 0];
}

export function initials(name: string): string {
  const parts = name.replace(/^(Prof\.\s*)?(Dr\.\s*)?/, '').split(/\s+/).filter(Boolean);
  return (parts[0]?.[0] ?? '') + (parts[parts.length - 1]?.[0] ?? '');
}
