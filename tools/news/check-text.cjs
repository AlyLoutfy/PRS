// Text check of the news posts: each post's title and text on the new site must be exactly the text of the same
// post on the old website (www.prime-re-solutions.expert), whitespace normalised (runs of spaces, line breaks and
// non-breaking spaces count as one space). The PDF download is compared by its file name: the old site's file box
// adds Wix's own "Download PDF • 4.87MB". Picture captions are compared on their own: since 8 Dec (Figma "Aktuelles
// Bericht") the pictures stand below the text, where the old site had them between its paragraphs.
//
//   node tools/news/check-text.cjs [site] [lang …]
//
// site: the built site, served (default http://127.0.0.1:4323, e.g. `python3 -m http.server 4323` in dist/;
// for the preview https://alyloutfy.github.io/PRS); langs: default de en es. Uses Playwright (installed globally
// in the dev container; otherwise `npm i -D playwright`). Exit code 1 if any post differs.
const { chromium } = require('playwright');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');

const site = (process.argv[2] || 'http://127.0.0.1:4323').replace(/\/$/, '');
const langs = process.argv.length > 3 ? process.argv.slice(3) : ['de', 'en', 'es'];
const posts = JSON.parse(readFileSync(join(__dirname, '..', '..', 'cms', 'news.json'), 'utf8'));
const norm = (s) => s.replace(/[\s ​]+/g, ' ').trim();

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  let failed = 0;
  for (const p of posts) {
    await page.goto(p.oldUrl, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await page.waitForSelector('[data-hook="post-description"]', { timeout: 60000 });
    const old = await page.evaluate(() => {
      const d = document.querySelector('[data-hook="post-description"]').cloneNode(true);
      const files = [...d.querySelectorAll('[data-hook="file-upload-name-container"]')].map((f) => f.textContent);
      // the file box (name, extension, "Download PDF • size"): its smallest ancestor holding the size line
      for (const f of d.querySelectorAll('[data-hook="file-upload-name-container"]')) f.parentElement.remove();
      const captions = [...d.querySelectorAll('figcaption')].map((c) => c.textContent);
      d.querySelectorAll('figcaption').forEach((c) => c.remove());
      document.body.append(d);
      const text = d.innerText;
      d.remove();
      return { title: document.querySelector('h1[data-hook="post-title"]').innerText, text, files, captions };
    });
    for (const lang of langs) {
      const url = `${site}/${lang}/news/${encodeURIComponent(p.slug)}/`;
      const res = await page.goto(url, { waitUntil: 'domcontentloaded' });
      if (!res || !res.ok()) { console.log(`✗ ${url}: ${res && res.status()}`); failed++; continue; }
      const now = await page.evaluate(() => {
        const d = document.querySelector('.news-prose').cloneNode(true);
        const files = [...d.querySelectorAll('.news-file a')].map((a) => a.textContent);
        d.querySelectorAll('.news-file').forEach((f) => f.remove());
        document.body.append(d);
        const text = d.innerText;
        d.remove();
        const captions = [...document.querySelectorAll('.news-photo figcaption')].map((c) => c.textContent);
        return { title: document.querySelector('h1').innerText, text, files, captions };
      });
      const problems = [];
      if (norm(now.title) !== norm(old.title)) problems.push(`title: «${now.title}» ≠ «${old.title}»`);
      if (norm(now.text) !== norm(old.text)) {
        const a = norm(now.text), b = norm(old.text);
        let i = 0;
        while (a[i] === b[i]) i++;
        problems.push(`text differs at ${i}: new «…${a.slice(Math.max(0, i - 40), i + 60)}» old «…${b.slice(Math.max(0, i - 40), i + 60)}»`);
      }
      if (now.files.map(norm).join('|') !== old.files.map(norm).join('|')) problems.push(`files: ${now.files} ≠ ${old.files}`);
      if (now.captions.map(norm).join('|') !== old.captions.map(norm).join('|')) problems.push(`captions: ${now.captions} ≠ ${old.captions}`);
      if (problems.length) failed++;
      console.log(`${problems.length ? '✗' : '✓'} ${lang} ${p.slug} (${norm(old.text).length} characters)${problems.map((x) => `\n    ${x}`).join('')}`);
    }
  }
  await browser.close();
  console.log(failed ? `${failed} page(s) differ` : 'all posts match the old website');
  process.exit(failed ? 1 : 0);
})();
