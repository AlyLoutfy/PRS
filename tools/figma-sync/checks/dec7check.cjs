// Revision of 7 Dec (v3): the desktop team grid of Figma "Team" (824:8369) has rows of equal height, 8 px higher than
// their cards (482 px for 474 px of content, the content 4 px below the row top); the iPad follows the desktop grid,
// the phone frame ("Phone Team") keeps rows as high as their cards, 40 px apart.
// usage: node dec7check.cjs <base url>   (e.g. http://127.0.0.1:8766/PRS)
const { chromium, devices } = require('playwright');
const base = process.argv[2];
let bad = 0;
const check = (ok, what, info = '') => { if (!ok) bad++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${what}${info ? ` (${info})` : ''}`); };

(async () => {
  const b = await chromium.launch();
  const measure = async (o) => {
    const ctx = await b.newContext(o);
    await ctx.addInitScript(() => sessionStorage.setItem('prs-intro', '1')); // no logo intro
    const p = await ctx.newPage();
    await p.goto(base + '/de/team/', { waitUntil: 'networkidle' });
    const r = await p.evaluate(() => {
      const grid = document.querySelector('.team__grid');
      const top = grid.getBoundingClientRect().top;
      const r1 = (x) => Math.round(x * 10) / 10;
      const members = [...grid.querySelectorAll('.member')];
      return {
        rows: [...new Set(getComputedStyle(grid).gridTemplateRows.split(' '))],
        pad: getComputedStyle(members[0]).paddingTop,
        photos: [...new Set(members.map((m) => r1(m.querySelector('.member__photo').getBoundingClientRect().top - top)))],
        card: r1(members[0].querySelector('.member__photo').getBoundingClientRect().height + members[0].querySelector('.member__info').getBoundingClientRect().height + 30),
        offices: r1(document.querySelector('.offices').getBoundingClientRect().top - top),
      };
    });
    await ctx.close();
    return r;
  };

  // desktop: Figma (from the grid top) photos at 4, 546, 1088, the offices band at 1656; the site's trimmed texts are
  // up to 1.1 px lower per card than Figma's rounded text boxes, so the rows come out up to 1.1 px shorter each
  const d = await measure({ viewport: { width: 1440, height: 900 } });
  const near = (x, y, t = 2.5) => Math.abs(x - y) <= t;
  check(d.rows.length === 1 && d.pad === '4px' && d.photos.length === 3 && [4, 546, 1088].every((y, i) => near(d.photos[i], y)) && near(d.offices, 1656, 4),
    'desktop team grid: rows of equal height, 4 px above and below each card, as Figma "Team"', JSON.stringify(d));

  // iPad: the desktop grid in two columns
  const t = await measure({ viewport: { width: 834, height: 1194 } });
  const pitch = t.photos.length > 1 ? Math.round((t.photos[1] - t.photos[0]) * 10) / 10 : 0;
  check(t.rows.length === 1 && t.pad === '4px' && t.photos[0] === 4 && near(pitch, t.card + 8 + 60, 0.5), 'iPad team grid: as desktop (rows 8 px higher than the cards, 60 px apart)', JSON.stringify({ ...t, pitch }));

  // phone: rows as high as the cards, 40 px apart, no extra space
  const ph = await measure({ ...devices['iPhone 13'] });
  const ppitch = ph.photos.length > 1 ? Math.round((ph.photos[1] - ph.photos[0]) * 10) / 10 : 0;
  check(ph.pad === '0px' && ph.photos[0] === 0 && near(ppitch, ph.card + 40, 0.5), 'phone team: rows as high as the cards, 40 px apart (as "Phone Team")', JSON.stringify({ ...ph, pitch: ppitch }));

  await b.close();
  console.log(bad ? `${bad} FAILED` : 'all passed');
  process.exit(bad ? 1 : 0);
})();
