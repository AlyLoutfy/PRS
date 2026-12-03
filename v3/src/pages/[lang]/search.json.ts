// /<lang>/search.json: the search index of the language (src/lib/search.ts), loaded by the search on first use.
import type { APIRoute } from 'astro';
import { staticLangPaths, type Locale } from '../../i18n';
import { searchIndex } from '../../lib/search';

export function getStaticPaths() {
  return staticLangPaths();
}

export const GET: APIRoute = ({ params }) =>
  new Response(JSON.stringify(searchIndex(params.lang as Locale)), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
