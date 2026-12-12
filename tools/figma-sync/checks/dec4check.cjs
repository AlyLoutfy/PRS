// Review of 4 Dec: the search bar's magnifier is not clipped, the hero texts (title and subtitle, one link) lead
// to their pages (Sanity «Text führt zu»), the menu's "PRS Academy" leads to the Academy section of Expertise, the phone
// offices band and footer match "Phone Kontakt" and "Phone Footer" (since 20:25 UTC in the sizes of desktop and iPad), and
// the event card folds away while the offices band or the footer is on screen.
// usage: node dec4check.cjs <base url>   (e.g. http://127.0.0.1:8766/PRS)
const { chromium, devices } = require('playwright');
const base = process.argv[2];
const root = new URL(base).pathname.replace(/\/$/, '');
let bad = 0;
const check = (ok, what, info = '') => { if (!ok) bad++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${what}${info ? ` (${info})` : ''}`); };

(async () => {
  const b = await chromium.launch();
  const context = async (o) => {
    const ctx = await b.newContext(o);
    await ctx.addInitScript(() => sessionStorage.setItem('prs-intro', '1')); // no logo intro
    return ctx;
  };
  const DESK = { viewport: { width: 1440, height: 900 } };
  const PHONE = { ...devices['iPhone 13'] };

  // 1. icons draw past their box: the magnifier in the search bar keeps its whole circle
  let ctx = await context(DESK);
  let p = await ctx.newPage();
  await p.goto(base + '/de/', { waitUntil: 'networkidle' });
  await p.click('[data-search-toggle]');
  await p.waitForTimeout(600);
  const icons = await p.evaluate(() => [...document.querySelectorAll('.search__field svg, .icon-btn svg, .event-banner__close svg')].map((s) => getComputedStyle(s).overflow));
  check(icons.length >= 4 && icons.every((o) => o === 'visible'), 'icons: not clipped to their box (search bar magnifier, bar buttons, event card cross)', icons.join(','));

  // 2. hero texts (title + subtitle, one link) → Academy, Expertise, Über uns (all languages); both pale green on hover
  for (const l of ['de', 'en', 'es']) {
    await p.goto(`${base}/${l}/`, { waitUntil: 'networkidle' });
    const hrefs = await p.$$eval('a.hero__text', (as) => as.map((a) => new URL(a.href).pathname));
    const whole = await p.$$eval('a.hero__text', (as) => as.every((a) => a.querySelector('.hero__title') && a.querySelector('.hero__sub') && !a.querySelector('a')));
    const want = ['academy', 'expertise', 'about'].map((x) => `${root}/${l}/${x}/`);
    check(JSON.stringify(hrefs) === JSON.stringify(want) && whole, `hero (${l}): title and subtitle lead to Academy, Expertise, Über uns`, hrefs.join(' '));
  }
  await p.goto(base + '/de/', { waitUntil: 'networkidle' });
  await p.waitForTimeout(2500);
  const sub = p.locator('.hero__slide.is-active .hero__sub');
  const colours = () => p.evaluate(() => ['.hero__title', '.hero__sub'].map((s) => getComputedStyle(document.querySelector(`.hero__slide.is-active ${s}`)).color));
  const before = await colours();
  await sub.hover();
  await p.waitForTimeout(400);
  const hover = await colours();
  check(before.every((c) => c === 'rgb(255, 255, 255)') && hover.every((c) => c === 'rgb(223, 232, 225)'), 'hero: title and subtitle turn pale green together on hover', `${before} → ${hover}`);
  await Promise.all([p.waitForURL('**/de/academy/'), sub.click()]);
  check(true, 'hero: a click on the first subtitle opens the Academy page');

  // 3. menu: "PRS Academy" → Expertise #academy, "PRS Academy kennenlernen" → Academy page
  await p.goto(base + '/de/team/', { waitUntil: 'networkidle' });
  const menu = await p.$$eval('.menu a', (as) => Object.fromEntries(as.map((x) => [x.textContent.trim(), new URL(x.href).pathname + new URL(x.href).hash])));
  check(menu['PRS Academy'] === `${root}/de/expertise/#academy` && menu['PRS Academy kennenlernen'] === `${root}/de/academy/`, 'menu: PRS Academy → Expertise #academy, kennenlernen → Academy page',
    `${menu['PRS Academy']} · ${menu['PRS Academy kennenlernen']}`);
  // the desktop drop-down of Expertise (10 Dec, evening: a box under its name)
  await p.hover('[data-drop-name][href$="/de/expertise/"]');
  await p.waitForTimeout(600);
  await Promise.all([p.waitForURL('**/expertise/#academy'), p.locator('#drop-expertise a', { hasText: /^PRS Academy$/ }).click()]);
  await p.waitForTimeout(2200); // the page scrolls there smoothly
  // just below the bar (60 px since 10 Dec, 18:03 UTC), which stays at the top of the window (10 Dec)
  const land = await p.evaluate(() => ({ top: Math.round(document.getElementById('academy').getBoundingClientRect().top), bar: Math.round(document.querySelector('.bar').getBoundingClientRect().bottom), label: document.querySelector('#academy .intro__label').textContent.trim() }));
  check(land.bar === 60 && Math.abs(land.top - land.bar) <= 2 && land.label === 'PRS Academy', 'menu: lands on the Academy section of the Expertise page, just below the bar', JSON.stringify(land));
  await ctx.close();

  // 4. phone offices band and footer as "Phone Kontakt" (832:5041) and "Phone Footer" (832:5074), 4 Dec, 20:25 UTC: office
  // names 18/27, lines 16/24 (30 px within an office, 80 px between them since 9 Dec); footer links 30 px apart from the
  // top line, LinkedIn (14 px since 9 Dec, 23:47 UTC), line, copyright, line, all 16/24
  ctx = await context(PHONE);
  p = await ctx.newPage();
  await p.goto(base + '/de/', { waitUntil: 'networkidle' });
  const f = await p.evaluate(() => {
    // trimmed texts: their negative margins trim them to cap height and baseline, so border box minus margin = the capitals' top
    const capTop = (el, top) => Math.round((el.getBoundingClientRect().top - top - parseFloat(getComputedStyle(el).marginTop)) * 10) / 10;
    const font = (el) => `${getComputedStyle(el).fontSize}/${getComputedStyle(el).lineHeight}`;
    const o = document.querySelector('.offices'); const otop = o.getBoundingClientRect().top;
    const ft = document.querySelector('.footer'); const top = ft.getBoundingClientRect().top;
    return {
      names: [...o.querySelectorAll('.office .h4')].map((x) => capTop(x, otop)),
      lines: [...o.querySelectorAll('.office__lines')].map((x) => capTop(x, otop)),
      officeFonts: [...new Set([...o.querySelectorAll('.office .h4, .office__lines')].map(font))].join(' '),
      officesHeight: Math.round(o.getBoundingClientRect().height * 10) / 10,
      links: [...ft.querySelectorAll('.footer__links a')].map((x) => capTop(x, top)),
      font: [...new Set([ft.querySelector('.footer__copy'), ...ft.querySelectorAll('.footer__links a')].map(font))].join(' '),
      height: Math.round(ft.getBoundingClientRect().height * 10) / 10,
    };
  });
  // Figma (cap tops from the top of the band's line, which takes no room there and here since 12 Dec; Figma rounds each
  // trimmed text box to a whole pixel, the site keeps its 13.6 or 11.6 px, so the site runs up to 0.4 px short per text
  // and about 2 px at the band's end): offices names 30, 310, 446, lines 74, 354, 490, height 532 (a blank line between
  // the head office's address and its phone since 11 Dec, evening: 24 px more); footer links 30, 72, 114, LinkedIn 156,
  // height 272.6
  const near = (x, y) => Math.abs(x - y) <= 2.5;
  const all = (xs, ys) => xs.length === ys.length && xs.every((x, i) => near(x, ys[i]));
  check(all(f.names, [30, 310, 446]) && all(f.lines, [74, 354, 490]) && near(f.officesHeight, 532) && f.officeFonts === '18px/27px 16px/24px',
    'phone offices band: as "Phone Kontakt"', JSON.stringify({ names: f.names, lines: f.lines, h: f.officesHeight, fonts: f.officeFonts }));
  check(all(f.links, [30, 72, 114, 156]) && near(f.height, 272.6) && f.font === '16px/24px',
    'phone footer: as "Phone Footer"', JSON.stringify({ links: f.links, h: f.height, font: f.font }));

  // 5. event banner: moves away at the offices band / footer, comes back above them; on PRS Academy, where it stays
  // once closed (the client, 12 Dec), it folds and opens again
  for (const [name, o] of [['phone', PHONE], ['desktop', DESK]]) {
    const c2 = await context(o);
    const q = await c2.newPage();
    await q.goto(base + '/de/academy/', { waitUntil: 'networkidle' });
    if (!(await q.$('.event-banner'))) {
      console.log(`SKIP  event tab (${name}): no event on this build (SHOW_ENDED_EVENT=1 keeps an ended one)`);
      await c2.close();
      continue;
    }
    const st = () => q.evaluate(() => { const e = document.querySelector('.event-banner'); return { in: e.classList.contains('is-in'), hidden: e.hidden }; });
    await q.mouse.wheel(0, 600); await q.waitForTimeout(900);
    const s1 = await st();
    await q.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight)); await q.waitForTimeout(900);
    const s2 = await st();
    await q.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight / 2)); await q.waitForTimeout(900);
    const s3 = await st();
    check(s1.in && !s2.in && s3.in, `event card (${name}): out after scrolling, folded at the footer, back above it`, JSON.stringify([s1, s2, s3]));
    // open on arrival; Escape folds it into the small tab (proposal A1.2) and leaves the focus there; a click opens it
    const tab = () => q.evaluate(() => {
      const e = document.querySelector('.event-banner'), t = e.querySelector('[data-event-toggle]'), c = getComputedStyle(e.querySelector('.event-banner__clip'));
      return { open: e.classList.contains('is-open'), expanded: t.getAttribute('aria-expanded'), shown: c.visibility === 'visible' && +c.opacity > 0.99, focus: document.activeElement === t };
    });
    const o0 = await tab();
    await q.focus('[data-event-toggle]');
    await q.keyboard.press('Escape'); await q.waitForTimeout(700);
    const o1 = await tab();
    await q.click('[data-event-toggle]'); await q.waitForTimeout(700);
    const o2 = await tab();
    check(o0.open && o0.expanded === 'true' && o0.shown && !o1.open && o1.expanded === 'false' && !o1.shown && o1.focus && o2.open && o2.expanded === 'true' && o2.shown,
      `event banner (${name}, PRS Academy): open on arrival, Escape folds it and leaves the focus on the tab, a click opens it again`, JSON.stringify([o0, o1, o2]));
    await c2.close();
  }

  await b.close();
  console.log(bad ? `${bad} FAILED` : 'all passed');
  process.exit(bad ? 1 : 0);
})();
