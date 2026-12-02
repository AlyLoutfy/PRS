/**
 * Root-relative URL for a page or a file in public/, prefixed with the deploy base. v4 is served under
 * "<parent base>/v4" ("/v4" locally, "/PRS/v4" on the GitHub Pages preview) — see astro.config.mjs.
 */
const BASE = import.meta.env.BASE_URL.replace(/\/$/, '');

export const withBase = (path: string): string => `${BASE}${path}`;
