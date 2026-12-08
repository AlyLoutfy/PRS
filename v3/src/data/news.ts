// News (Sanity: "News" and "News page"), newest first — see cms/site.ts, loadNews. The posts are not translated:
// each is shown unchanged on the German, English and Spanish site, marked with the language it is written in.
import { loadNews, type NewsPost } from '../../../cms/site';

export type { NewsPost } from '../../../cms/site';
export const news = await loadNews();
export const posts: NewsPost[] = news.posts;
