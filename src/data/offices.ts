// Offices (Studio: "Offices"), shown above the footer on every page and on the contact page. The first one is the
// head office (imprint). EMAIL: the general address (Studio: "General settings").
import { site } from '../content';
import type { Office } from '../cms/site';

export const EMAIL = site.settings.email;
export const offices: Office[] = site.offices;

/** a phone number as a link: tel: with only the digits and the + */
export const telHref = (phone: string) => `tel:${phone.replace(/[^\d+]/g, '')}`;
