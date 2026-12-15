// Proposals for the client to compare before one is built into the site (the client, 15 Dec: the news post's layout,
// the legal texts' presentation, the hero's timings, the home page's chapters, three versions each, and the news
// cards' draft introductions): pages under /<lang>/proposals/ and options of the home page, on the preview only
// (PUBLIC_NOINDEX, which only the GitHub Pages preview sets), for no search engine and linked from nowhere. Once the
// client has chosen, the chosen version goes into the site and the rest goes.
import { locales, staticLangPaths, type Locale } from '../i18n';
import { withBase } from './url';

export const proposals = import.meta.env.PUBLIC_NOINDEX === 'true';

/** each proposal's three versions */
export const versions = ['a', 'b', 'c'] as const;
export type Version = (typeof versions)[number];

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
