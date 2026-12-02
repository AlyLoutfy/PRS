/**
 * Root-relative URL for a page or a file in public/, prefixed with the deploy base. v3 is the main site, served
 * at the base ("" locally, "/PRS" on the GitHub Pages preview) — see astro.config.mjs.
 */
const BASE = import.meta.env.BASE_URL.replace(/\/$/, '');

export const withBase = (path: string): string => `${BASE}${path}`;
