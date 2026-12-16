// Proposals for the client to compare before one is built into the site, on the preview only (PUBLIC_NOINDEX, which
// only the GitHub Pages preview sets), for no search engine and linked from nowhere: an overview at /<lang>/proposals/
// and the proposals themselves on the website's own pages (components/proposals/SiteOptions.astro). Open since the
// client's answers of 16 Dec: the grounds page by page (#F7F7F4 or white, ?ground=p on every page) and a news post's
// spaces after the legal page (?article=a|b on a post). Once the client has chosen, the chosen one goes into the site
// and the rest goes.
import { locales, staticLangPaths, type Locale } from '../i18n';
import { withBase } from './url';

export const proposals = import.meta.env.PUBLIC_NOINDEX === 'true';

/** the grounds: today's, or the proposal (styles/proposals-ground.css); kept for the visit, so the rhythm can be
 *  followed from page to page */
export const groundOptions = [
  { k: 'today', short: 'Today' },
  { k: 'p', short: '#F7F7F4 proposal' },
] as const;

/** a news post's spaces (styles/proposals-article.css): today's, or after the legal page with the picture 150 px
 *  below the introduction (A) or where it is (B) */
export const articleOptions = [
  { k: 'today', short: 'Today' },
  { k: 'a', short: 'A · picture 150' },
  { k: 'b', short: 'B · picture 80' },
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
