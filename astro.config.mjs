import { defineConfig } from 'astro/config';
import { existsSync } from 'node:fs';
import { cp } from 'node:fs/promises';

// The PRS website: the Figma file (PRS_Rebranding / 03_Web Design) built 1:1, with its content from Sanity
// (src/cms/site.ts). BASE_PATH and SITE_URL are set for the GitHub Pages deployment (.github/workflows/pages.yml);
// locally both stay unset.
const base = (process.env.BASE_PATH || '').replace(/\/+$/, '');
// the licensed web fonts, when public/fonts holds them (tools/fonts/fonts.mjs); otherwise the free stand-ins
const licensedFonts = existsSync(new URL('./public/fonts/SuisseIntl-Regular.woff2', import.meta.url));
// the proposals' pictures (tools/proposals-media: captures of whole pages for the proposals' overview, src/lib/
// proposals.ts), copied into the preview's files only (PUBLIC_NOINDEX), so a production build has none of them
const proposalMedia = new URL('./tools/proposals-media/', import.meta.url);
const proposalFiles = {
  name: 'proposal-media',
  hooks: {
    'astro:build:done': async ({ dir }) => {
      if (process.env.PUBLIC_NOINDEX === 'true' && existsSync(proposalMedia)) {
        await cp(proposalMedia, new URL('proposals-media/', dir), { recursive: true });
      }
    },
  },
};

export default defineConfig({
  site: process.env.SITE_URL || undefined,
  base: base || '/',
  trailingSlash: 'ignore',
  devToolbar: { enabled: false },
  integrations: [proposalFiles],
  // pictures come from Sanity's image CDN and are saved with the site at build time, as WebP and AVIF
  // (src/cms/site.ts). AVIF at effort 3 of 9 (sharp's default, 4, takes about five times as long for the same size)
  // and with colour at half resolution, as photographs are usually stored.
  image: {
    domains: ['cdn.sanity.io'],
    service: { entrypoint: 'astro/assets/services/sharp', config: { avif: { effort: 3, chromaSubsampling: '4:2:0' } } },
  },
  // a page starts loading while the pointer rests on a link to it, or the link has the keyboard's focus (7.1.1, 10 Dec;
  // not on slow connections or with data saving on)
  prefetch: { prefetchAll: true, defaultStrategy: 'hover' },
  vite: { define: { __LICENSED_FONTS__: JSON.stringify(licensedFonts) } },
});
