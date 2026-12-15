// The news proposals of 15 Dec (pages under /<lang>/proposals/, on the preview only; lib/proposals.ts): the posts the
// three article layouts are shown with, and the draft introductions of all posts for the client's review
// (data/intro-drafts.json: written from each post's own text on 15 Dec; none is on the website until approved).
import drafts from '../data/intro-drafts.json';
import { posts } from '../data/news';

/** the example posts of the article layouts: an interview with pictures, a long text with subheadings and a video,
 *  a visit told in galleries and videos (those that exist) */
export const NEWS_SAMPLES = [
  'world-bank-workshop-albania',
  'are-cyber-risks-insurable-risk-expert-prof-dr-michel-dacorogna-gives-valuable-insights',
  'when-business-meets-leisure-visiting-prime-re-solution-mexico-team',
].filter((slug) => posts.some((p) => p.slug === slug));

export interface IntroDraft { slug: string; language: string; intro: string; chars: number; note?: string }
const bySlug = new Map((drafts as IntroDraft[]).map((d) => [d.slug, d]));
/** a post's draft introduction, if it has one */
export const draftIntro = (slug: string): IntroDraft | undefined => bySlug.get(slug);
