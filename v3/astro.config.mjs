import { defineConfig } from 'astro/config';

// v3 — the Figma file (PRS_Rebranding / 03_Web Design) built 1:1, with the review comments applied. The main
// site: built into dist/ and served at the deploy base. The other versions are built after it into sub-folders
// of dist/ (v1 → dist/v1, v2, v4) and are not linked from it. BASE_PATH and SITE_URL are set for the GitHub
// Pages deployment (.github/workflows/pages.yml); locally both stay unset.
const parentBase = (process.env.BASE_PATH || '').replace(/\/+$/, '');

export default defineConfig({
  site: process.env.SITE_URL || undefined,
  base: parentBase || '/',
  outDir: '../dist',
  trailingSlash: 'ignore',
  devToolbar: { enabled: false },
  server: { port: 4323, host: '127.0.0.1' },
  // pictures come from Sanity's image CDN and are saved with the site at build time (cms/site.ts)
  image: { domains: ['cdn.sanity.io'] },
});
