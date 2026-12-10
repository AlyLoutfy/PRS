// Desktop drop-downs (review of 2 Dec, evening, like enSoie): open on hover, switch between Expertise and Über uns,
// close when the pointer leaves, links only change colour (no slide, no dash); a mouse click on a name goes to its
// page, keyboard and touch open the links with a press. iPads and phones keep their menu, whose texts don't slide either
// (review of 7 Dec: no slide when it opens, no dash, also not at the current page); on phones it is a sheet from the
// bottom of the screen (proposal 2.2.5, 10 Dec).
// usage: node menucheck.cjs <base url>   (e.g. http://127.0.0.1:8766/PRS)
const { chromium } = require('playwright');
const base = process.argv[2];
let bad = 0;
const check = (ok, what, info = '') => { if (!ok) bad++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${what}${info ? ` (${info})` : ''}`); };

(async () => {
  const b = await chromium.launch();
  const open = (p) => p.evaluate(() => ({ open: document.querySelector('[data-header]').classList.contains('is-open'), section: document.querySelector('[data-header]').dataset.section }));
  const center = async (p, sel) => { const r = await p.locator(sel).first().boundingBox(); return [r.x + r.width / 2, r.y + r.height / 2]; };

  // mouse, 1440
  let ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
  let p = await ctx.newPage();
  await p.addInitScript(() => sessionStorage.setItem('prs-intro', '1'));
  await p.goto(base + '/de/', { waitUntil: 'networkidle' });
  // a quick pass over the bar does not open it
  const [ex, ey] = await center(p, '[data-section-toggle="expertise"]');
  const [ax, ay] = await center(p, '[data-section-toggle="about"]');
  await p.mouse.move(400, ey); await p.mouse.move(1100, ey, { steps: 4 }); await p.waitForTimeout(400);
  check(!(await open(p)).open, 'a quick pass over the bar does not open a drop-down');
  await p.mouse.move(ex, ey); await p.waitForTimeout(400);
  let s = await open(p);
  check(s.open && s.section === 'expertise', 'hovering Expertise opens its links', JSON.stringify(s));
  check(await p.getAttribute('[data-section-toggle="expertise"]', 'aria-expanded') === 'true', 'Expertise marked open (green)');
  await p.mouse.move(ax, ay, { steps: 3 }); await p.waitForTimeout(150);
  s = await open(p);
  check(s.open && s.section === 'about', 'moving to Über uns switches at once', JSON.stringify(s));
  // into the panel: the links stay, a hovered link only turns green (measured once the links have arrived: they come
  // in one after another, 6 px down, since 10 Dec)
  const link = p.locator('.menu__col[data-section="about"] .menu__links a').nth(1);
  await p.waitForTimeout(700);
  const before = await link.boundingBox();
  const lc = before;
  await p.mouse.move(ax, ay + 30, { steps: 3 });
  await p.mouse.move(lc.x + lc.width / 2, lc.y + lc.height / 2, { steps: 6 }); await p.waitForTimeout(400);
  s = await open(p);
  check(s.open, 'moving down into the links keeps them open');
  const st = await link.evaluate((a) => ({ color: getComputedStyle(a).color, transform: getComputedStyle(a).transform, dash: getComputedStyle(a, '::before').content }));
  const after = await link.boundingBox();
  check(st.color === 'rgb(94, 138, 104)', 'hovered link turns green', st.color);
  check(Math.abs(after.x - before.x) < 0.5 && Math.abs(after.y - before.y) < 0.5 && (st.transform === 'none' || /matrix\(1, 0, 0, 1, 0, 0\)/.test(st.transform)), 'hovered link does not move', `${before.x}→${after.x}, ${st.transform}`);
  check(st.dash === 'none', 'no dash next to the hovered link', st.dash);
  // the links stay aligned; sub-links (since 3 Dec) sit 30 px further in
  const cols = await p.evaluate(() => [...document.querySelectorAll('.menu__col[data-section="about"] .menu__links a')].filter((a) => a.checkVisibility()).map((a) => [Math.round(a.getBoundingClientRect().left), !!a.closest('.menu__sub')]));
  const main = cols.filter(([, sub]) => !sub).map(([x]) => x), subs = cols.filter(([, sub]) => sub).map(([x]) => x);
  check(new Set(main).size === 1 && subs.every((x) => x === main[0] + 30), 'the links stay aligned (sub-links 30 px in)', cols.map(([x, sub]) => `${x}${sub ? ' sub' : ''}`).join(','));
  await p.mouse.move(700, 700, { steps: 5 }); await p.waitForTimeout(700);
  check(!(await open(p)).open, 'leaving the links closes them');
  // a mouse click on the name goes to the page
  await p.mouse.move(ex, ey); await p.waitForTimeout(300);
  await Promise.all([p.waitForURL(/\/de\/expertise\/$/, { timeout: 5000 }).catch(() => {}), p.mouse.click(ex, ey)]);
  check(/\/de\/expertise\/$/.test(p.url()), 'clicking Expertise with the mouse opens the Expertise page', p.url());
  // keyboard: Enter opens, Escape closes and returns focus
  await p.goto(base + '/de/', { waitUntil: 'networkidle' });
  await p.mouse.move(700, 800);
  await p.focus('[data-section-toggle="about"]');
  await p.keyboard.press('Enter'); await p.waitForTimeout(300);
  s = await open(p);
  check(s.open && s.section === 'about' && /\/de\/$/.test(p.url()), 'keyboard: Enter on Über uns opens its links', JSON.stringify(s));
  await p.mouse.move(700, 850); await p.waitForTimeout(500);
  check((await open(p)).open, 'keyboard-opened links stay open when the mouse moves elsewhere');
  await p.keyboard.press('Escape'); await p.waitForTimeout(200);
  check(!(await open(p)).open && await p.evaluate(() => document.activeElement?.dataset.sectionToggle) === 'about', 'Escape closes and returns focus');
  await ctx.close();

  // touch screen in the desktop layout (e.g. an iPad in landscape): a tap opens the links instead of leaving
  ctx = await b.newContext({ viewport: { width: 1180, height: 820 }, hasTouch: true, isMobile: false });
  p = await ctx.newPage();
  await p.addInitScript(() => sessionStorage.setItem('prs-intro', '1'));
  await p.goto(base + '/de/', { waitUntil: 'networkidle' });
  await p.tap('[data-section-toggle="expertise"]'); await p.waitForTimeout(400);
  s = await open(p);
  check(s.open && s.section === 'expertise' && /\/de\/$/.test(p.url()), 'touch: a tap on Expertise opens its links', JSON.stringify(s));
  await ctx.close();

  // iPads and phones (review of 7 Dec): the menu button opens the menu; the texts don't slide while it opens (they only
  // fade in) nor under the pointer, and no link has a dash, the current page neither. iPads: the panel unrolls in place,
  // so a link stays where it is on screen. Phones (proposal 2.2.5, 10 Dec): the sheet rises from the bottom of the
  // screen, carrying its texts, which stay in their place within it; the section of the page shown is open, "Kontakt"
  // ends the list
  const textX = (sel) => p.evaluate((s) => [...document.querySelectorAll(s)].map((a) => { const r = document.createRange(); r.selectNodeContents(a); return Math.round([...r.getClientRects()][0].left * 10) / 10; }), sel);
  for (const [name, o] of [['phone', { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }], ['iPad', { viewport: { width: 834, height: 1194 }, hasTouch: true }]]) {
    const sheet = name === 'phone';
    ctx = await b.newContext(o);
    p = await ctx.newPage();
    await p.addInitScript(() => sessionStorage.setItem('prs-intro', '1'));
    await p.goto(base + '/de/team/', { waitUntil: 'networkidle' });
    await p.evaluate((sheet) => { // a link's height every frame while the menu opens: on screen, or within the sheet
      window.__y = []; const t0 = performance.now();
      const a = document.querySelector(sheet ? '.menu__col[data-section="about"] .menu__links a' : '.menu__links a');
      const menu = document.querySelector('.menu');
      const f = () => { window.__y.push(a.getBoundingClientRect().top - (sheet ? menu.getBoundingClientRect().top : 0)); if (performance.now() - t0 < 800) requestAnimationFrame(f); };
      requestAnimationFrame(f);
    }, sheet);
    await p.tap('[data-menu-toggle]'); await p.waitForTimeout(900);
    const ys = await p.evaluate(() => window.__y);
    const marks = await p.evaluate(() => [...document.querySelectorAll('.menu__links a')].filter((a) => getComputedStyle(a, '::before').content !== 'none').length);
    const cur = await p.evaluate(() => !!document.querySelector('.menu__links a[aria-current="page"]'));
    check((await open(p)).open && ys.length > 20 && Math.max(...ys) - Math.min(...ys) < 0.5 && marks === 0 && cur,
      `${name}: the menu opens without ${sheet ? 'its texts sliding within the sheet' : 'moving its texts'}, no dash (the current page still marked for screen readers)`, `moved ${Math.round((Math.max(...ys) - Math.min(...ys)) * 10) / 10} px, dashes ${marks}`);
    if (sheet) {
      const s2 = await p.evaluate(() => {
        const m = document.querySelector('.menu').getBoundingClientRect(), k = document.querySelector('.menu__contact');
        const rows = [...document.querySelectorAll('.menu__acc, .menu__contact')].filter((e) => e.checkVisibility());
        return { bottom: Math.round(m.bottom), about: document.querySelector('.menu__col[data-section="about"] .menu__acc').getAttribute('aria-expanded'), contactLast: rows.at(-1) === k, contactShown: k.checkVisibility() };
      });
      check(Math.abs(s2.bottom - 844) <= 1 && s2.about === 'true' && s2.contactLast && s2.contactShown,
        'phone: the sheet sits on the bottom of the screen, the page\'s section open, "Kontakt" last', JSON.stringify(s2));
    }
    await ctx.close();
  }
  // the iPad layout with a mouse (e.g. a narrow window or an iPad with a trackpad): a hovered link only turns green
  ctx = await b.newContext({ viewport: { width: 834, height: 1194 } });
  p = await ctx.newPage();
  await p.addInitScript(() => sessionStorage.setItem('prs-intro', '1'));
  await p.goto(base + '/de/team/', { waitUntil: 'networkidle' });
  await p.click('[data-menu-toggle]'); await p.waitForTimeout(900);
  const x0 = await textX('.menu__links a');
  const hov = p.locator('.menu__links a', { hasText: /^Unsere Arbeitsweise$/ });
  await hov.hover(); await p.waitForTimeout(400);
  const x1 = await textX('.menu__links a');
  const colour = await hov.evaluate((a) => getComputedStyle(a).color);
  check(x0.every((x, i) => Math.abs(x - x1[i]) < 0.5) && colour === 'rgb(94, 138, 104)', 'iPad layout with a mouse: a hovered link turns green and no text moves', `${x0.join(',')} → ${x1.join(',')}`);
  await ctx.close();

  await b.close();
  console.log(bad ? `${bad} failed` : 'all passed');
})();
