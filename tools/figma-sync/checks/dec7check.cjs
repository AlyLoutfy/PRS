// Revision of 7 Dec: the desktop team grid of Figma "Team" (824:8369) has rows of equal height, 60 px apart
// (as high as their cards: 440 px since 9 Dec, 23:47 UTC, 464 px from 12:49 UTC; 482 px with the cards 9 px inside since
// 11:01 UTC, 474 px with 4 px before); the iPad follows the desktop grid,
// the phone frame ("Phone Team") keeps rows as high as their cards, 40 px apart.
// Review of 7 Dec: the two "Text + Bild" photos of the home page show exactly the crops of their Figma frames (the
// picture fills its frame, no zoom; each size served at its frame's proportions); on desktop and iPad the whole frame
// moves while the page scrolls (at most 30 px, at its place when the section is in the middle of the screen) and the
// text beside it stays; phones and reduced motion show it still. (With motion the frame first rises into place as it
// arrives, the client's review of 10 Dec: the photo is measured once that is over.)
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

  // desktop: Figma (from the grid top) photos at 0, 500, 1000, the offices band at 1560 (120 px below the last row since
  // 11 Dec, evening; 1530 before); the site's trimmed texts are up to 1.1 px lower per card than Figma's rounded text
  // boxes, so the rows come out up to 1.1 px shorter each
  const d = await measure({ viewport: { width: 1440, height: 900 } });
  const near = (x, y, t = 2.5) => Math.abs(x - y) <= t;
  check(d.rows.length === 1 && d.pad === '0px' && d.photos.length === 3 && [0, 500, 1000].every((y, i) => near(d.photos[i], y)) && near(d.offices, 1560, 4),
    'desktop team grid: rows of equal height, as high as the cards and 60 px apart, as Figma "Team"', JSON.stringify(d));

  // iPad: the desktop grid in two columns
  const t = await measure({ viewport: { width: 834, height: 1194 } });
  const pitch = t.photos.length > 1 ? Math.round((t.photos[1] - t.photos[0]) * 10) / 10 : 0;
  check(t.rows.length === 1 && t.pad === '0px' && t.photos[0] === 0 && near(pitch, t.card + 60, 0.5), 'iPad team grid: as desktop (rows as high as the cards, 60 px apart)', JSON.stringify({ ...t, pitch }));

  // phone: rows as high as the cards, 40 px apart, no extra space
  const ph = await measure({ ...devices['iPhone 13'] });
  const ppitch = ph.photos.length > 1 ? Math.round((ph.photos[1] - ph.photos[0]) * 10) / 10 : 0;
  check(ph.pad === '0px' && ph.photos[0] === 0 && near(ppitch, ph.card + 40, 0.5), 'phone team: rows as high as the cards, 40 px apart (as "Phone Team")', JSON.stringify({ ...ph, pitch: ppitch }));

  // home page photos: frame and picture per size (Figma: 580 × 440, iPad 298 × 420, phone 350 × 249)
  for (const [name, o, fw, fh, moves] of [
    ['desktop', { viewport: { width: 1440, height: 900 } }, 580, 440, true],
    ['iPad', { viewport: { width: 834, height: 1194 } }, 298, 420, true],
    ['phone', { ...devices['iPhone 13'] }, 350, 249, false],
    ['desktop, reduced motion', { viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' }, 580, 440, false],
  ]) {
    const ctx = await b.newContext(o);
    await ctx.addInitScript(() => sessionStorage.setItem('prs-intro', '1'));
    const p = await ctx.newPage();
    await p.goto(base + '/de/', { waitUntil: 'networkidle' });
    const n = await p.locator('figure.photo').count();
    for (let i = 0; i < n; i++) {
      // the frame's arrival (a 32 px rise as a whole, once its picture is there) is over before the measuring
      await p.evaluate((i) => document.querySelectorAll('figure.photo')[i].scrollIntoView({ block: 'center', behavior: 'instant' }), i);
      await p.waitForFunction((i) => {
        const w = document.querySelectorAll('figure.photo')[i].parentElement;
        return !document.documentElement.classList.contains('motion-on') || (w.classList.contains('is-in') && !w.getAnimations().length);
      }, i);
      const at = []; // the frame and the text against their section, the section's centre at 3/4, 1/2 and 1/4 of the window
      for (const y of [0.75, 0.5, 0.25]) {
        // an instant jump (the site scrolls smoothly, which would still be under way when measured)
        await p.evaluate(([i, y]) => { const s = document.querySelectorAll('figure.photo')[i].closest('.tb'); const r = s.getBoundingClientRect(); window.scrollTo({ top: scrollY + r.top + r.height / 2 - innerHeight * y, behavior: 'instant' }); }, [i, y]);
        await p.waitForTimeout(250);
        at.push(await p.evaluate((i) => {
          const f = document.querySelectorAll('figure.photo')[i], s = f.closest('.tb'), top = s.getBoundingClientRect().top;
          return [f.getBoundingClientRect().top - top, s.querySelector('.tb__text').getBoundingClientRect().top - top];
        }, i));
      }
      await p.locator('figure.photo').nth(i).locator('img').evaluate((img) => img.decode());
      const f = await p.evaluate((i) => {
        const fig = document.querySelectorAll('figure.photo')[i], img = fig.querySelector('img');
        const r = fig.getBoundingClientRect(), ir = img.getBoundingClientRect();
        return { w: r.width, h: r.height, img: [ir.width - r.width, ir.height - r.height], src: img.naturalWidth / img.naturalHeight };
      }, i);
      const shift = at.map(([fy]) => fy - at[1][0]), still = at.every(([, ty]) => ty === at[0][1]);
      const ok = near(f.w, fw, 0.5) && near(f.h, fh, 0.5) && f.img.every((x) => Math.abs(x) < 0.5) && near(f.src, fw / fh, 0.01) && still
        && (moves ? shift[0] < -5 && shift[2] > 5 && shift.every((s) => Math.abs(s) <= 30.5) : shift.every((s) => Math.abs(s) < 0.5));
      check(ok, `${name}: home photo ${i + 1} shows its frame's crop (${fw} × ${fh}, no zoom) and ${moves ? 'moves at most 30 px while the text stays' : 'stays still'}`,
        `frame ${f.w.toFixed(1)}×${f.h.toFixed(1)}, picture ${(fw / fh).toFixed(3)} vs ${f.src.toFixed(3)}, shifts ${shift.map((s) => s.toFixed(1)).join('/')}`);
    }
    await ctx.close();
  }

  await b.close();
  console.log(bad ? `${bad} FAILED` : 'all passed');
  process.exit(bad ? 1 : 0);
})();
