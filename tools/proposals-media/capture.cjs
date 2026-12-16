// Captures of whole pages for the proposals' overview (src/pages/[lang]/proposals/index.astro, the preview only): each
// page 1440 px wide, with today's grounds and with the proposal (?ground=today|p, SiteOptions.astro), saved 360 px
// wide as WebP in grounds/, with where its grounds are (captures.json: px from the top; #F7F7F4 where a section stands
// on the proposal's tone, #FAFAF8 where it has one of Figma's gradients). A page taller than CLIP (the news page, with
// every post) is shown from its top only (shown: the px in the picture). astro.config.mjs copies this folder into
// the preview's files only.
// Run against a served preview build (PUBLIC_NOINDEX=true), from the repository's root:
//   node tools/proposals-media/capture.cjs http://127.0.0.1:8766/PRS
const { chromium } = require('playwright');
const sharp = require('sharp');
const fs = require('node:fs');
const path = require('node:path');

const base = process.argv[2];
const out = path.join(__dirname, 'grounds');
const PAGES = [
  ['home', ''], ['expertise', 'expertise/'], ['about', 'about/'], ['academy', 'academy/'], ['team', 'team/'],
  ['curriculum', 'curriculum/'], ['news', 'news/'], ['post', 'news/afsa-final-phase/'], ['contact', 'contact/'], ['legal', 'legal/'],
];
const WIDTH = 1440;
const THUMB = 360;
const CLIP = 8000;

(async () => {
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: WIDTH, height: 900 }, reducedMotion: 'reduce' });
  await p.addInitScript(() => { try { sessionStorage.setItem('prs-intro', '1'); } catch {} });
  const pages = [];
  for (const [key, rel] of PAGES) {
    const entry = { key };
    for (const state of ['today', 'p']) {
      await p.goto(`${base}/de/${rel}?ground=${state}`, { waitUntil: 'networkidle' });
      await p.evaluate(() => document.fonts.ready);
      // every picture loaded (they load as they come into view), then back to the top
      const H = await p.evaluate(() => document.documentElement.scrollHeight);
      for (let y = 0; y < H; y += 450) { await p.evaluate((y) => scrollTo(0, y), y); await p.waitForTimeout(90); }
      await p.evaluate(() => scrollTo(0, 0));
      await p.addStyleTag({ content: '.pbar, .event-banner, .to-top { display: none !important; }' });
      await p.waitForTimeout(700);
      const { height, marks } = await p.evaluate(() => {
        const runs = [];
        for (const el of document.querySelectorAll('#main .sp')) {
          const bg = getComputedStyle(el).backgroundImage;
          const tone = bg.includes('linear-gradient(rgb(247, 247, 244), rgb(247, 247, 244))') ? 'f7f7f4' : bg.includes('rgb(250, 250, 248)') ? 'fafaf8' : null;
          const r = el.getBoundingClientRect();
          if (!tone || r.height < 1) continue; // a section that is not shown has no box
          runs.push({ top: Math.round(r.top + scrollY), bottom: Math.round(r.bottom + scrollY), tone });
        }
        runs.sort((a, b) => a.top - b.top);
        const merged = [];
        for (const r of runs) {
          const last = merged[merged.length - 1];
          if (last && last.tone === r.tone && r.top <= last.bottom + 1) last.bottom = Math.max(last.bottom, r.bottom);
          else merged.push({ ...r });
        }
        return { height: document.documentElement.scrollHeight, marks: merged };
      });
      const shown = Math.min(height, CLIP);
      const png = await p.screenshot({ fullPage: true, clip: { x: 0, y: 0, width: WIDTH, height: shown } });
      const file = `${key}-${state}.webp`;
      await sharp(png).resize({ width: THUMB }).webp({ quality: 80 }).toFile(path.join(out, file));
      entry.height = height;
      entry.shown = shown;
      entry[state] = { file, marks: marks.filter((m) => m.top < shown).map((m) => ({ ...m, bottom: Math.min(m.bottom, shown) })) };
      console.log(key, state, height, JSON.stringify(marks));
    }
    pages.push(entry);
  }
  fs.writeFileSync(path.join(out, 'captures.json'), JSON.stringify({ width: WIDTH, made: new Date().toISOString(), pages }, null, 1) + '\n');
  await b.close();
})().catch((e) => { console.error(String(e).slice(0, 800)); process.exit(1); });
