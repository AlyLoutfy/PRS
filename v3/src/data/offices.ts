// Offices (Sanity: "Standorte"), shown above the footer on every page and on the contact page. The first one is
// the head office (imprint). EMAIL: Sanity "Allgemein".
import { site } from '../content';
import type { Office } from '../../../cms/site';

export type { Office } from '../../../cms/site';
export const EMAIL = site.settings.email;
export const offices: Office[] = site.offices;

export const telHref = (phone: string) => `tel:${phone.replace(/[^\d+]/g, '')}`;
