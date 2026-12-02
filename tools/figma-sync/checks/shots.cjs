// Screenshot pages of a version at the three design widths and pair them with the Figma renders.
// usage: node shots.cjs <base url, e.g. http://127.0.0.1:4400 (v3, the site) or …/v4> <out dir> [pages...]
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const base = process.argv[2];
const out = process.argv[3];
const only = process.argv.slice(4);
fs.mkdirSync(out, { recursive: true });
const pages = [
  ['home', '/de/'], ['expertise', '/de/expertise/'], ['about', '/de/about/'], ['team', '/de/team/'],
  ['academy', '/de/academy/'], ['curriculum', '/de/curriculum/'], ['contact', '/de/contact/'], ['legal', '/de/legal/'],
].filter(([n]) => !only.length || only.includes(n));
const widths = [['desk', 1440, 900], ['ipad', 834, 1112], ['phone', 390, 844]];
(async () => {
  const browser = await chromium.launch();
  const errors = [];
  for (const [label, w, h] of widths) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, reducedMotion: 'reduce' });
    const page = await ctx.newPage();
    page.on('pageerror', (e) => errors.push(`${label} ${page.url()}: ${e.message}`));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(`${label} ${page.url()}: console ${m.text()}`); });
    page.on('requestfailed', (r) => errors.push(`${label} failed ${r.url()}`));
    page.on('response', (r) => { if (r.status() >= 400) errors.push(`${label} ${r.status()} ${r.url()}`); });
    for (const [name, url] of pages) {
      await page.goto(base + url, { waitUntil: 'networkidle' });
      await page.evaluate(() => document.fonts.ready);
      // load lazy images
      await page.evaluate(async () => {
        for (let y = 0; y < document.body.scrollHeight; y += 600) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 30)); }
        window.scrollTo(0, 0);
      });
      await page.waitForTimeout(400);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      if (overflow > 0) errors.push(`${label} ${name}: horizontal overflow ${overflow}px`);
      await page.screenshot({ path: path.join(out, `${name}-${label}.png`), fullPage: true });
    }
    await ctx.close();
  }
  await browser.close();
  console.log(errors.length ? errors.join('\n') : 'no errors');
})();
