// Every page as it is built: numbers stay with the word after them (refinement B3, the client, 15 Dec; lib/html.ts),
// in every text the website shows, the Studio's included, so no one has to think of it. Other responses (the search
// index, the feeds) are left as they are.
import { defineMiddleware } from 'astro:middleware';
import { keepNumbersWithWords } from './lib/html';

export const onRequest = defineMiddleware(async (_, next) => {
  const res = await next();
  if (!res.headers.get('content-type')?.startsWith('text/html')) return res;
  return new Response(keepNumbersWithWords(await res.text()), { status: res.status, headers: res.headers });
});
