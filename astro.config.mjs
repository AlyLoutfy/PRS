import { defineConfig } from 'astro/config';
import { existsSync } from 'node:fs';

// The PRS website: the Figma file (PRS_Rebranding / 03_Web Design) built 1:1, with its content from Sanity
// (src/cms/site.ts). BASE_PATH and SITE_URL are set for the GitHub Pages deployment (.github/workflows/pages.yml);
// locally both stay unset.
const base = (process.env.BASE_PATH || '').replace(/\/+$/, '');
// the licensed web fonts, when public/fonts holds them (tools/fonts/fonts.mjs); otherwise the free stand-ins
const licensedFonts = existsSync(new URL('./public/fonts/SuisseIntl-Regular.woff2', import.meta.url));

export default defineConfig({
  site: process.env.SITE_URL || undefined,
  base: base || '/',
  trailingSlash: 'ignore',
  devToolbar: { enabled: false },
  // pictures come from Sanity's image CDN and are saved with the site at build time
  image: { domains: ['cdn.sanity.io'] },
  vite: { define: { __LICENSED_FONTS__: JSON.stringify(licensedFonts) } },
});
