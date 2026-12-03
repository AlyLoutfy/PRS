// Desktop drop-downs (review of 2 Dec, evening, like enSoie): open on hover, switch between Expertise and Über uns,
// close when the pointer leaves, links only change colour (no slide, no dash); a mouse click on a name goes to its
// page, keyboard and touch open the links with a press. Phones keep their menu.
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
  // into the panel: the links stay, a hovered link only turns green
  const link = p.locator('.menu__col[data-section="about"] .menu__links a').nth(1);
  const before = await link.boundingBox();
  const lc = await link.boundingBox();
  await p.mouse.move(ax, ay + 30, { steps: 3 });
  await p.mouse.move(lc.x + lc.width / 2, lc.y + lc.height / 2, { steps: 6 }); await p.waitForTimeout(400);
  s = await open(p);
  check(s.open, 'moving down into the links keeps them open');
  const st = await link.evaluate((a) => ({ color: getComputedStyle(a).color, transform: getComputedStyle(a).transform, dash: getComputedStyle(a, '::before').display }));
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

  // phone: the menu button and the dash at the current page, as before
  ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  p = await ctx.newPage();
  await p.addInitScript(() => sessionStorage.setItem('prs-intro', '1'));
  await p.goto(base + '/de/team/', { waitUntil: 'networkidle' });
  await p.tap('[data-menu-toggle]'); await p.waitForTimeout(600);
  const dash = await p.evaluate(() => { const a = document.querySelector('.menu__links a[aria-current="page"]'); return a ? getComputedStyle(a, '::before').width : null; });
  check((await open(p)).open && dash === '18px', 'phone: menu opens, the current page keeps its dash', String(dash));
  await ctx.close();

  await b.close();
  console.log(bad ? `${bad} failed` : 'all passed');
})();
