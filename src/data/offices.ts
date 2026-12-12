// Offices (Studio: "Offices"), shown above the footer on every page and on the contact page. The first one is the
// head office (imprint). EMAIL: the general address (Studio: "General settings").
import { site } from '../content';
import type { Office } from '../cms/site';

export const EMAIL = site.settings.email;
export const offices: Office[] = site.offices;

/** a phone number as a link: tel: with only the digits and the + */
export const telHref = (phone: string) => `tel:${phone.replace(/[^\d+]/g, '')}`;

/** the office's street, town and country as Google Maps finds them (the lines with a number, the country in English) */
export const mapsPlace = (office: Office | undefined): string =>
  [...(office?.address ?? []).filter((l) => /\d/.test(l)), office?.country?.en].filter(Boolean).join(', ');

/** Google Maps searching the office's address (the contact page's map and address; the client, 10 and 12 Dec) */
export const mapsHref = (place: string) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place)}`;
