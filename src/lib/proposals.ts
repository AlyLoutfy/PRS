// Proposals for the client to compare before one is built into the site, on the preview only (PUBLIC_NOINDEX, which
// only the GitHub Pages preview sets), for no search engine and linked from nowhere: an overview at /<lang>/proposals/
// and the proposals themselves on the website's own pages (components/proposals/SiteOptions.astro). Open since the
// client's message of 17 Dec: the chapters' tone (?tone= on every page) and a smaller text for the news posts (?text=
// on a post). Once the client has chosen, the chosen one goes into the site and the rest goes.
import { locales, staticLangPaths, type Locale } from '../i18n';
import { withBase } from './url';

export const proposals = import.meta.env.PUBLIC_NOINDEX === 'true';

/** the chapters' tone (styles/proposals-tone.css): today's #F7F7F4, a hair darker or a step darker; kept for the visit,
 *  so it can be followed from page to page */
export const toneOptions = [
  { k: 'today', short: '#F7F7F4 (today)' },
  { k: 'f5f5f1', short: '#F5F5F1' },
  { k: 'f3f3ef', short: '#F3F3EF' },
] as const;

/** a news post's text (styles/proposals-text.css): today's, or one Figma style smaller (B2 on desktop, B4 on iPads and
 *  phones) in today's column (A) or in the legal text's (B) */
export const textOptions = [
  { k: 'today', short: 'Today · 22 / 18' },
  { k: 'a', short: 'A · 18 / 16' },
  { k: 'b', short: 'B · 18 / 16, 640 px' },
] as const;

/** a proposal page in each language (none outside the preview); `more` adds its own parameters, e.g. the version
 *  (undefined: a rest parameter's empty part) */
export function proposalPaths<T extends Record<string, string | undefined>>(more: T[] = [{} as T]) {
  return proposals ? staticLangPaths().flatMap(({ params }) => more.map((m) => ({ params: { ...params, ...m } }))) : [];
}

/** a proposal page's address, /<lang>/proposals/<path> */
export const proposalHref = (lang: Locale, path = '') => withBase(`/${lang}/proposals/${path ? `${path}/` : ''}`);

/** the same proposal page in each language (the header's language links) */
export const proposalAlternates = (path = '') =>
  Object.fromEntries(locales.map((l) => [l, proposalHref(l, path)])) as Record<Locale, string>;
