// Checks of the news pages at desktop, iPad and phone width (1440, 834, 390 px), in German, English and Spanish:
// no horizontal scrolling, every link on the page works, one h1 and no skipped heading level, every picture has an
// alt attribute (and grey placeholders a label), the page's lang and the post's own lang on its title and text.
//
//   node tools/figma-sync/checks/newspages.cjs [site]     (default http://localhost:4321, the dev server or `npm run preview`; e.g. https://alyloutfy.github.io/PRS)
//
// The posts' languages are read from Sanity's public API (behind a proxy: NODE_USE_ENV_PROXY=1).
const { chromium } = require('playwright');

const site = (process.argv[2] || 'http://localhost:4321').replace(/\/$/, '');
const base = new URL(site).pathname.replace(/\/$/, '');
const htmlLang = { de: 'de-CH', en: 'en', es: 'es' };
// the list, and posts with a gallery, a video, a PDF, small pictures, a passage in another language
const sample = ['praktikumserfahrung-von-theo', 'interview-with-mimoza-kaçi', 'master-thesis-of-marc-moneta-pricing-strategies-in-latvian-mtpl-insurance',
  'prime-re-solutions-wishes-you-happy-holidays-and-a-wonderful-start-into-the-new-year-2025', 'norway-travel', 'colombia-travel'];

/** the sample posts' slugs and languages, as the build reads them (src/cms/site.ts) */
async function samplePosts() {
  const url = new URL('https://d4iofbqd.api.sanity.io/v2025-02-19/data/query/production');
  url.searchParams.set('query', '*[_type == "news" && slug.current in $slugs]{"slug": slug.current, lang}');
  url.searchParams.set('$slugs', JSON.stringify(sample));
  url.searchParams.set('perspective', 'published');
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Sanity answered ${res.status}`);
  return (await res.json()).result.map((p) => ({ ...p, lang: ['de', 'en', 'es'].includes(p.lang) ? p.lang : 'en' }));
}

(async () => {
  const posts = await samplePosts();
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
