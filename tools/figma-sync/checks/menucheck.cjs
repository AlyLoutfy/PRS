// The header's menus (the client's drop-downs of 10 Dec, evening; Header.astro, header.ts).
// Desktop: Expertise and Über uns each open a small box under their name on hover (a quick pass over the bar opens
// none), switch at once from one to the other and close when the pointer leaves; a hovered link only turns green (no
// slide, no dash); a mouse click on a name goes to its page, keyboard and touch open the box with a press. "PRS Academy"
// is followed by a chevron: its three links stay hidden until it is pressed, and are hidden again when a box opens. The
// language is a box of its own. iPads and phones: the menu button opens the menu under the bar — Expertise and Über
// uns, each behind its chevron, then the language and Kontakt ("Phone Drop-down", 11 Dec; its sizes: dec11check.cjs) —
// whose texts don't slide; PRS Academy's links again only behind their own chevron.
// usage: node menucheck.cjs <base url>   (e.g. http://127.0.0.1:8766/PRS)
const { chromium } = require('playwright');
const base = process.argv[2];
let bad = 0;
const check = (ok, what, info = '') => { if (!ok) bad++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${what}${info ? ` (${info})` : ''}`); };
const GREEN = 'rgb(94, 138, 104)';

(async () => {
  const b = await chromium.launch();
  // the name of the open box (none: null) and whether its box shows
  const open = (p) => p.evaluate(() => {
    const n = document.querySelector('[data-drop-name][aria-expanded="true"]');
    return { name: n?.textContent.trim() ?? null, shown: !!n && getComputedStyle(n.nextElementSibling).visibility === 'visible' };
  });
  const center = async (p, sel) => { const r = await p.locator(sel).first().boundingBox(); return [r.x + r.width / 2, r.y + r.height / 2]; };
  const fresh = async (o) => {
    const ctx = await b.newContext(o);
    const p = await ctx.newPage();
    await p.addInitScript(() => sessionStorage.setItem('prs-intro', '1'));
    return [ctx, p];
  };
  // the sub-links of PRS Academy within `root`: shown, and the chevron's state
  const subs = (p, root) => p.evaluate((root) => {
    const r = document.querySelector(root);
    const more = r.querySelector('.links__parent > [data-links-more]');
    return { shown: [...r.querySelectorAll('.links__subs a')].filter((a) => a.checkVisibility({ visibilityProperty: true })).map((a) => a.textContent.trim()), expanded: more?.getAttribute('aria-expanded') };
  }, root);

  // mouse, 1440
  let [ctx, p] = await fresh({ viewport: { width: 1440, height: 900 } });
  await p.goto(base + '/de/', { waitUntil: 'networkidle' });
  const EX = '[data-drop-name][href$="/de/expertise/"]', AB = '.drop:nth-child(2) [data-drop-name]';
  const [ex, ey] = await center(p, EX);
  const [ax, ay] = await center(p, AB);
  await p.mouse.move(400, ey); await p.mouse.move(1100, ey, { steps: 4 }); await p.waitForTimeout(400);
  check(!(await open(p)).name, 'a quick pass over the bar opens no box');
  await p.mouse.move(ex, ey); await p.waitForTimeout(450);
  let s = await open(p);
  check(s.name === 'Expertise' && s.shown, 'hovering Expertise opens its box', JSON.stringify(s));
  check(await p.locator(EX).evaluate((a) => getComputedStyle(a).color) === GREEN, 'Expertise green while its box is open');
  let sub = await subs(p, '#drop-expertise');
  check(sub.shown.length === 0 && sub.expanded === 'false', 'PRS Academy\'s links hidden until its chevron is pressed', JSON.stringify(sub));
  // the chevron: a click shows the three links (two while no event is shown), a second hides them
  const chev = p.locator('#drop-expertise [data-links-more]');
  const [cx, cy] = await center(p, '#drop-expertise [data-links-more]');
  await p.mouse.move(ex, cy, { steps: 4 }); await p.mouse.move(cx, cy, { steps: 4 }); await p.mouse.click(cx, cy); await p.waitForTimeout(500);
  sub = await subs(p, '#drop-expertise');
  check(sub.expanded === 'true' && sub.shown.includes('PRS Academy kennenlernen') && sub.shown.includes('Lehrplan') && (await open(p)).name === 'Expertise',
    'a click on the chevron shows PRS Academy\'s links, the box stays open', JSON.stringify(sub));
  await chev.click(); await p.waitForTimeout(500);
  sub = await subs(p, '#drop-expertise');
  check(sub.expanded === 'false' && sub.shown.length === 0, 'a second click hides them', JSON.stringify(sub));
  await chev.click(); await p.waitForTimeout(450);
  // back up to the bar and over to Über uns: the boxes switch at once, Expertise's links are folded again
  await p.mouse.move(ex, ey, { steps: 4 }); await p.mouse.move(ax, ay, { steps: 3 }); await p.waitForTimeout(150);
  s = await open(p);
  check(s.name === 'Über uns' && s.shown, 'moving to Über uns switches at once', JSON.stringify(s));
  sub = await subs(p, '#drop-expertise');
  check(sub.expanded === 'false', 'Expertise\'s chevron folded again when its box closes', JSON.stringify(sub));
  // into the box: it stays open, a hovered link only turns green (measured once the links have arrived)
  const link = p.locator('#drop-about .links a').nth(1);
  await p.waitForTimeout(500);
  const before = await link.boundingBox();
  await p.mouse.move(ax, ay + 30, { steps: 3 });
  await p.mouse.move(before.x + before.width / 2, before.y + before.height / 2, { steps: 6 }); await p.waitForTimeout(400);
  check((await open(p)).name === 'Über uns', 'moving down into the box keeps it open');
  const st = await link.evaluate((a) => ({ color: getComputedStyle(a).color, transform: getComputedStyle(a).transform, dash: getComputedStyle(a, '::before').content }));
  const after = await link.boundingBox();
  check(st.color === GREEN, 'a hovered link turns green', st.color);
  check(Math.abs(after.x - before.x) < 0.5 && Math.abs(after.y - before.y) < 0.5 && (st.transform === 'none' || /matrix\(1, 0, 0, 1, 0, 0\)/.test(st.transform)), 'a hovered link does not move', `${before.x}→${after.x}, ${st.transform}`);
  check(st.dash === 'none', 'no dash next to a hovered link', st.dash);
  // the box (Figma "Drop-down Über uns"): white, framed, its links 20 px apart and aligned
  const box = await p.evaluate(() => {
    const el = document.querySelector('#drop-about');
    const as = [...el.querySelectorAll('.links > li > a')].map((a) => a.getBoundingClientRect());
    return { bg: getComputedStyle(el).backgroundColor, lefts: [...new Set(as.map((r) => Math.round(r.left)))], gaps: as.slice(1).map((r, i) => Math.round(r.top - as[i].bottom)) };
  });
  check(box.bg === 'rgb(255, 255, 255)' && box.lefts.length === 1, 'the box is white and its links aligned', JSON.stringify(box));
  await p.mouse.move(700, 700, { steps: 5 }); await p.waitForTimeout(700);
  check(!(await open(p)).name, 'leaving the box closes it');
  // a mouse click on a name goes to its page
  await p.mouse.move(ex, ey); await p.waitForTimeout(300);
  await Promise.all([p.waitForURL(/\/de\/expertise\/$/, { timeout: 5000 }).catch(() => {}), p.mouse.click(ex, ey)]);
  check(/\/de\/expertise\/$/.test(p.url()), 'clicking Expertise with the mouse opens the Expertise page', p.url());
  // keyboard: Enter opens, Escape closes and returns focus
  await p.goto(base + '/de/', { waitUntil: 'networkidle' });
  await p.mouse.move(700, 800);
  await p.focus(AB);
  await p.keyboard.press('Enter'); await p.waitForTimeout(350);
  s = await open(p);
  check(s.name === 'Über uns' && s.shown && /\/de\/$/.test(p.url()), 'keyboard: Enter on Über uns opens its box', JSON.stringify(s));
  await p.mouse.move(700, 850); await p.waitForTimeout(500);
  check((await open(p)).name === 'Über uns', 'a box opened with the keyboard stays open when the mouse moves elsewhere');
  await p.keyboard.press('Escape'); await p.waitForTimeout(200);
  check(!(await open(p)).name && await p.evaluate(() => document.activeElement?.matches('.drop:nth-child(2) [data-drop-name]')), 'Escape closes it and returns focus');
  // the language box: the three languages, the one shown in green; Escape closes it
  await p.click('.lang__toggle'); await p.waitForTimeout(400);
  const lang = await p.evaluate(() => {
    const d = document.querySelector('[data-lang-menu]');
    const as = [...d.querySelectorAll('.lang__list a')];
    return { open: d.open, names: as.map((a) => a.textContent.trim()), current: as.filter((a) => getComputedStyle(a).color === 'rgb(94, 138, 104)').map((a) => a.hreflang) };
  });
  check(lang.open && lang.names.length === 3 && lang.current.join() === 'de', 'the language box lists the three languages, Deutsch in green', JSON.stringify(lang));
  await p.keyboard.press('Escape'); await p.waitForTimeout(200);
  check(!(await p.evaluate(() => document.querySelector('[data-lang-menu]').open)), 'Escape closes the language box');
  await ctx.close();

  // touch screen in the desktop layout (e.g. an iPad in landscape): a tap opens the box instead of leaving
  [ctx, p] = await fresh({ viewport: { width: 1180, height: 820 }, hasTouch: true, isMobile: false });
  await p.goto(base + '/de/', { waitUntil: 'networkidle' });
  await p.tap(EX); await p.waitForTimeout(450);
  s = await open(p);
  check(s.name === 'Expertise' && s.shown && /\/de\/$/.test(p.url()), 'touch: a tap on Expertise opens its box', JSON.stringify(s));
  await ctx.close();

  // iPads and phones: the menu opens under the bar without its texts moving (they only fade in), no dash, the page
  // shown marked for screen readers; the sections Expertise and Über uns, the language and Kontakt at the foot; PRS
  // Academy's links behind their chevron
  const textX = (p) => p.evaluate(() => [...document.querySelectorAll('.menu .links a')].filter((a) => a.checkVisibility()).map((a) => { const r = document.createRange(); r.selectNodeContents(a); return Math.round([...r.getClientRects()][0].left * 10) / 10; }));
  for (const [name, o] of [['phone', { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }], ['iPad', { viewport: { width: 834, height: 1194 }, hasTouch: true }]]) {
    [ctx, p] = await fresh(o);
    await p.goto(base + '/de/team/', { waitUntil: 'networkidle' });
    await p.evaluate(() => { // a link's place on screen every frame while the menu opens
      window.__y = []; const t0 = performance.now();
      const a = document.querySelector('.menu__title');
      const f = () => { window.__y.push(a.getBoundingClientRect().top); if (performance.now() - t0 < 800) requestAnimationFrame(f); };
      requestAnimationFrame(f);
    });
    await p.tap('[data-menu-toggle]'); await p.waitForTimeout(900);
    const ys = await p.evaluate(() => window.__y);
    const m = await p.evaluate(() => ({
      open: document.querySelector('[data-header]').classList.contains('is-open'),
      titles: [...document.querySelectorAll('.menu__title')].map((t) => t.textContent.trim()),
      dashes: [...document.querySelectorAll('.menu .links a')].filter((a) => getComputedStyle(a, '::before').content !== 'none').length,
      current: document.querySelector('.menu .links a[aria-current="page"]')?.textContent.trim(),
      contact: [...document.querySelectorAll('.menu a')].some((a) => /\/contact\/$/.test(a.pathname)),
    }));
    check(m.open && ys.length > 20 && Math.max(...ys) - Math.min(...ys) < 0.5 && m.dashes === 0 && m.current === 'Unser Team',
      `${name}: the menu opens without moving its texts, no dash (the page shown marked for screen readers)`, `moved ${Math.round((Math.max(...ys) - Math.min(...ys)) * 10) / 10} px, ${JSON.stringify(m)}`);
    check(m.titles.join('|') === 'Expertise|Über uns' && m.contact, `${name}: Expertise and Über uns, then the language and Kontakt`, m.titles.join('|'));
    await p.tap('.menu__group:first-child > [data-links-more]'); await p.waitForTimeout(500); // Expertise's links
    let sb = await subs(p, '.menu');
    check(sb.shown.length === 0 && sb.expanded === 'false', `${name}: PRS Academy's links hidden until its chevron is pressed`, JSON.stringify(sb));
    await p.tap('.menu .links__parent > [data-links-more]'); await p.waitForTimeout(500);
    sb = await subs(p, '.menu');
    check(sb.expanded === 'true' && sb.shown.includes('Lehrplan'), `${name}: a tap on the chevron shows them`, JSON.stringify(sb));
    await p.tap('[data-menu-toggle]'); await p.waitForTimeout(600);
    await p.tap('[data-menu-toggle]'); await p.waitForTimeout(600);
    sb = await subs(p, '.menu');
    check(sb.expanded === 'false' && sb.shown.length === 0, `${name}: folded again when the menu opens anew`, JSON.stringify(sb));
    await ctx.close();
  }
  // the iPad layout with a mouse (a narrow window, an iPad with a trackpad): a hovered link only turns green
  [ctx, p] = await fresh({ viewport: { width: 834, height: 1194 } });
  await p.goto(base + '/de/team/', { waitUntil: 'networkidle' });
  await p.click('[data-menu-toggle]'); await p.waitForTimeout(900);
  await p.click('.menu__group:first-child > [data-links-more]'); await p.waitForTimeout(600);
  const x0 = await textX(p);
  const hov = p.locator('.menu .links a', { hasText: /^Unsere Arbeitsweise$/ });
  await hov.hover(); await p.waitForTimeout(400);
  const x1 = await textX(p);
  const colour = await hov.evaluate((a) => getComputedStyle(a).color);
  check(x0.length > 4 && x0.every((x, i) => Math.abs(x - x1[i]) < 0.5) && colour === GREEN, 'iPad layout with a mouse: a hovered link turns green and no text moves', `${x0.join(',')} → ${x1.join(',')}`);
  await ctx.close();

  await b.close();
  console.log(bad ? `${bad} failed` : 'all passed');
})();
