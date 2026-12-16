// Proposals for the client to compare before one is built into the site: since the client chose option A1 for the
// home page's chapter breaks (15 Dec, late evening; A, A2 and A3 went), the tone of its ground. An overview at
// /<lang>/proposals/ and the tones on the home page, on the preview only (PUBLIC_NOINDEX, which only the GitHub Pages
// preview sets), for no search engine and linked from nowhere. Once the client has chosen, the chosen one goes into
// the site and the rest goes.
import { locales, staticLangPaths, type Locale } from '../i18n';
import { withBase } from './url';

export const proposals = import.meta.env.PUBLIC_NOINDEX === 'true';

/** the home page's chapter breaks, option A1, in three tones of its ground (today's #FAFAF8, then each the same small
 *  step darker, as warm) and the three side by side (?chapters=<k>; styles in styles/proposals-home.css, with the
 *  same tones, texts in pages/[lang]/proposals/index.astro) */
export const chapterOptions = [
  { k: 'a1', short: '#FAFAF8', tone: '#fafaf8' },
  { k: 'a1-2', short: '#F7F7F4', tone: '#f7f7f4' },
  { k: 'a1-3', short: '#F4F4F0', tone: '#f4f4f0' },
  { k: 'a1-side', short: 'Side by side', tone: undefined },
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
