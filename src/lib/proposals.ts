// Proposals for the client to compare before one is built into the site: since the client's answers of 15 Dec,
// evening (the news post's layout A, hero timing B and legal presentation B are on the website, the introductions in
// the Studio), refined variations of the home page's chapter breaks (option A). An overview at /<lang>/proposals/ and
// the variations on the home page, on the preview only (PUBLIC_NOINDEX, which only the GitHub Pages preview sets), for
// no search engine and linked from nowhere. Once the client has chosen, the chosen one goes into the site and the rest
// goes.
import { locales, staticLangPaths, type Locale } from '../i18n';
import { withBase } from './url';

export const proposals = import.meta.env.PUBLIC_NOINDEX === 'true';

/** the home page's chapter breaks: option A as shown on 15 Dec and its refined variations (?chapters=<k>; styles in
 *  styles/proposals-home.css, texts in pages/[lang]/proposals/index.astro) */
export const chapterOptions = [
  { k: 'a', short: 'A' },
  { k: 'a1', short: 'A1' },
  { k: 'a2', short: 'A2' },
  { k: 'a3', short: 'A3' },
] as const;
export type ChapterKey = (typeof chapterOptions)[number]['k'];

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
