import { defineConfig } from 'astro/config';

// v1 (the first site). Since v3 became the main site it is built into dist/v1/ and served under "<base>/v1/",
// not linked from the main site. All locales are prefixed (/de/, /en/, /es/); "/v1/" forwards to the visitor's
// language. SITE_URL and BASE_PATH are set for the GitHub Pages deployment (.github/workflows/pages.yml).
const parentBase = (process.env.BASE_PATH || '').replace(/\/+$/, '');

export default defineConfig({
  site: process.env.SITE_URL || undefined,
  base: `${parentBase}/v1`,
  outDir: './dist/v1',
  trailingSlash: 'ignore',
  devToolbar: { enabled: false },
  server: { port: 4321, host: '127.0.0.1' },
});
