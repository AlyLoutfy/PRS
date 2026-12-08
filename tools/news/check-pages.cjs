// Checks of the news pages at desktop, iPad and phone width (1440, 834, 390 px), in German, English and Spanish:
// no horizontal scrolling, every link on the page works, one h1 and no skipped heading level, every picture has an
// alt attribute (and grey placeholders a label), the page's lang and the post's own lang on its title and text.
//
//   node tools/news/check-pages.cjs [site]     (default http://127.0.0.1:4323; e.g. https://alyloutfy.github.io/PRS)
const { chromium } = require('playwright');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');

const site = (process.argv[2] || 'http://127.0.0.1:4323').replace(/\/$/, '');
const base = new URL(site).pathname.replace(/\/$/, '');
const posts = JSON.parse(readFileSync(join(__dirname, '..', '..', 'cms', 'news.json'), 'utf8'));
const htmlLang = { de: 'de-CH', en: 'en', es: 'es' };
// the list, and posts with a gallery, a video, a PDF, small pictures, a passage in another language
const sample = ['praktikumserfahrung-von-theo', 'interview-with-mimoza-kaçi', 'master-thesis-of-marc-moneta-pricing-strategies-in-latvian-mtpl-insurance',
  'prime-re-solutions-wishes-you-happy-holidays-and-a-wonderful-start-into-the-new-year-2025', 'norway-travel', 'colombia-travel'];

(async () => {
  const browser = await chromium.launch();
  const checked = new Map();
  let failed = 0;
  for (const width of [1440, 834, 390]) {
    const page = await browser.newPage({ viewport: { width, height: 900 } });
    for (const lang of ['de', 'en', 'es']) {
      for (const slug of [null, ...sample]) {
        const post = slug && posts.find((p) => p.slug === slug);
        const path = `${base}/${lang}/news/${slug ? `${encodeURIComponent(slug)}/` : ''}`;
        await page.goto(new URL(site).origin + path, { waitUntil: 'load' });
        const r = await page.evaluate(() => {
          const W = document.documentElement.clientWidth;
          const heads = [...document.querySelectorAll('main h1, main h2, main h3, main h4, main h5, main h6')].map((h) => +h.tagName[1]);
          return {
            overflow: document.documentElement.scrollWidth - W,
            lang: document.documentElement.lang,
            heads,
            noAlt: [...document.querySelectorAll('img')].filter((i) => !i.hasAttribute('alt')).map((i) => i.src),
            noLabel: [...document.querySelectorAll('[role="img"]')].filter((e) => !e.getAttribute('aria-label')).length,
            noTitle: [...document.querySelectorAll('iframe')].filter((f) => !f.title).length,
            titleLang: document.querySelector('main h1')?.getAttribute('lang') ?? null,
            proseLang: document.querySelector('.news-prose')?.getAttribute('lang') ?? null,
            links: [...document.querySelectorAll('a[href]')].map((a) => a.href).filter((h) => h.startsWith(location.origin)),
          };
        });
        const problems = [];
        if (r.overflow > 0) problems.push(`scrolls sideways by ${r.overflow} px`);
        if (r.lang !== htmlLang[lang]) problems.push(`html lang ${r.lang}`);
        if (r.heads.filter((h) => h === 1).length !== 1 || r.heads[0] !== 1) problems.push(`headings ${r.heads.join(' ')}`);
        for (let i = 1; i < r.heads.length; i++) if (r.heads[i] > r.heads[i - 1] + 1) problems.push(`heading level skipped: ${r.heads.join(' ')}`);
        if (r.noAlt.length) problems.push(`pictures without alt: ${r.noAlt.join(', ')}`);
        if (r.noLabel) problems.push(`${r.noLabel} placeholders without label`);
        if (r.noTitle) problems.push(`${r.noTitle} videos without title`);
        if (post && (r.titleLang !== post.lang || r.proseLang !== post.lang)) problems.push(`post lang ${r.titleLang}/${r.proseLang}, expected ${post.lang}`);
        for (const l of r.links) {
          const u = l.split('#')[0];
          if (!checked.has(u)) checked.set(u, (await page.request.get(u)).status());
          if (checked.get(u) !== 200) problems.push(`link ${u}: ${checked.get(u)}`);
        }
        if (problems.length) failed++;
        console.log(`${problems.length ? '✗' : '✓'} ${width} ${path}${problems.map((x) => `\n    ${x}`).join('')}`);
      }
    }
    await page.close();
  }
  await browser.close();
  console.log(`${checked.size} distinct links checked; ${failed ? `${failed} page(s) with problems` : 'no problems'}`);
  process.exit(failed ? 1 : 0);
})();
