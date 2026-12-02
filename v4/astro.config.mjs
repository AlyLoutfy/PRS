import { defineConfig } from 'astro/config';
import { existsSync } from 'node:fs';

// v4 — v3 (the Figma file built 1:1 with the review comments) plus the improvements listed in the README.
// A self-contained Astro project built into dist/v4/ and served under "<base>/v4/", next to v1 (the
// repository root), v2 (./v2) and v3 (./v3). BASE_PATH and SITE_URL are the variables the root project
// reads (see ../astro.config.mjs and .github/workflows/pages.yml).
const parentBase = (process.env.BASE_PATH || '').replace(/\/+$/, '');
// the licensed web fonts, when public/fonts holds them (tools/fonts/fonts.mjs); otherwise the free stand-ins
const licensedFonts = existsSync(new URL('./public/fonts/SuisseIntl-Regular.woff2', import.meta.url));

export default defineConfig({
  site: process.env.SITE_URL || undefined,
  base: `${parentBase}/v4`,
  outDir: '../dist/v4',
  trailingSlash: 'ignore',
  devToolbar: { enabled: false },
  server: { port: 4324, host: '127.0.0.1' },
  // pictures come from Sanity's image CDN and are saved with the site at build time (cms/site.ts)
  image: { domains: ['cdn.sanity.io'] },
  vite: { define: { __LICENSED_FONTS__: JSON.stringify(licensedFonts) } },
});
