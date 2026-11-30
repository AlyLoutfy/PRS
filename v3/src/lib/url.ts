/**
 * Root-relative URL for a page or a file in public/, prefixed with the deploy base. v3 is served under
 * "<parent base>/v3" ("/v3" locally, "/PRS/v3" on the GitHub Pages preview) — see astro.config.mjs.
 */
const BASE = import.meta.env.BASE_URL.replace(/\/$/, '');

export const withBase = (path: string): string => `${BASE}${path}`;

/** Base of v1 (the repository root); the other versions live one level below it. */
export const ROOT_BASE = BASE.replace(/\/v3$/, '');
