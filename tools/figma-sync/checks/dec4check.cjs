// Review of 4 Dec: the search bar's magnifier is not clipped, the hero slides lead to their pages (since 14 Dec through
// the slide's button, Sanity «Button leads to»; since 15 Dec only the button is the link), the menu's "PRS Academy" leads to the Academy section of Expertise, the phone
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
  const icons = await p.evaluate(() => [...document.querySelectorAll('.palette__field svg, .icon-btn svg, .event-banner__close svg')].map((s) => getComputedStyle(s).overflow));
  check(icons.length >= 4 && icons.every((o) => o === 'visible'), 'icons: not clipped to their box (search bar magnifier, bar buttons, event card cross)', icons.join(','));

  // 2. each hero slide has one link, its button below the text (14 Dec, afternoon), naming the page it opens: Academy,
  // Expertise, Über uns (Sanity «Button leads to», its words «Button»; the English and Spanish words of 15 Dec; the second
  // «Expertise ansehen» as in Figma since 15 Dec, 19:15 UTC, «Unsere Expertise» before, in English and Spanish
  // «Explore our expertise» and «Ver nuestra expertise» since 15 Dec, late evening). Only
  // the button is the link (the client, 15 Dec: the title and text plain; from 14 Dec the link reached over them);
  // pointed at, it turns green with white words.
  const WHITE = 'rgb(255, 255, 255)', GREEN = 'rgb(94, 138, 104)';
  const LABELS = { de: ['Zur PRS Academy', 'Expertise ansehen', 'Über PRS'], en: ['Explore the PRS Academy', 'Explore our expertise', 'About PRS'], es: ['Conoce la PRS Academy', 'Ver nuestra expertise', 'Sobre PRS'] };
  for (const l of ['de', 'en', 'es']) {
    await p.goto(`${base}/${l}/`, { waitUntil: 'networkidle' });
    const go = await p.$$eval('.hero__slide', (ss) => ss.map((s) => {
      const a = s.querySelector('.hero__go a.btn');
      return a && { href: new URL(a.href).pathname, label: a.textContent.trim(), links: s.querySelectorAll('a').length };
    }));
    const want = ['academy', 'expertise', 'about'].map((x) => `${root}/${l}/${x}/`);
    check(go.every(Boolean) && go.every((g, i) => g.href === want[i] && g.label === LABELS[l][i] && g.links === 1),
      `hero (${l}): one button per slide, the only link, leading to Academy, Expertise, Über uns`, go.map((g) => g && `${g.label} → ${g.href}`).join(' · '));
  }
  await p.goto(base + '/de/', { waitUntil: 'networkidle' });
  await p.waitForFunction(() => { const t = getComputedStyle(document.querySelector('.hero__slide.is-active .hero__go')); return t.opacity === '1' && t.translate === 'none'; }, null, { timeout: 10000 });
  const sub = p.locator('.hero__slide.is-active .hero__sub');
  const look = () => p.evaluate(() => {
    const s = document.querySelector('.hero__slide.is-active'), b = s.querySelector('.hero__go .btn');
    return [getComputedStyle(b).color, getComputedStyle(b, '::before').backgroundColor, ...['.hero__title', '.hero__sub'].map((x) => getComputedStyle(s.querySelector(x)).color)];
  });
  const before = await look();
  // the pointer on the title and the subtitle: plain text, no link
  const at = await sub.boundingBox(), x = at.x + 40, y = at.y + at.height / 2;
  const tAt = await p.locator('.hero__slide.is-active .hero__title').boundingBox();
  const plain = await p.evaluate((pts) => pts.every(([x, y]) => { const e = document.elementFromPoint(x, y); return !e.closest('a') && !!e.closest('.hero__title, .hero__sub'); }),
    [[x, y], [tAt.x + 40, tAt.y + tAt.height / 2]]);
  await p.mouse.move(x, y, { steps: 4 });
  await p.waitForTimeout(400);
  const onText = await look();
  const cursor = await p.evaluate(([x, y]) => getComputedStyle(document.elementFromPoint(x, y)).cursor, [x, y]);
  const btnAt = await p.locator('.hero__slide.is-active .hero__go .btn').boundingBox();
  const bx = btnAt.x + btnAt.width / 2, by = btnAt.y + btnAt.height / 2;
  const hitBtn = await p.evaluate(([x, y]) => document.elementFromPoint(x, y).matches('.hero__slide.is-active .hero__go a.btn'), [bx, by]);
  await p.mouse.move(bx, by, { steps: 4 });
  await p.waitForTimeout(400);
  const onBtn = await look();
  const same = (a, b) => a.every((c, i) => c === b[i]);
  check(plain && cursor !== 'pointer' && hitBtn && before[0] === GREEN && before[1] === WHITE && same(onText, before) && onBtn[0] === WHITE && onBtn[1] === GREEN
    && [...before.slice(2), ...onBtn.slice(2)].every((c) => c === WHITE),
    'hero: the title and text are plain text; pointing at the button turns it green with white words, the texts stay white',
    `${plain}/${cursor}/${hitBtn} ${before} → text ${onText} → button ${onBtn}`);
  await p.mouse.move(x, y, { steps: 2 });
  // the keyboard reaches the one link, the button, and shows its ring
  await p.locator('.hero__slide.is-active .hero__go a').focus();
  await p.keyboard.press('Shift+Tab');
  await p.keyboard.press('Tab');
  await p.waitForTimeout(400);
  const ring = await p.evaluate(() => {
    const a = document.activeElement;
    return { on: a.matches('.hero__slide.is-active .hero__go a.btn:focus-visible'), outline: getComputedStyle(a).outlineStyle, ring: getComputedStyle(a, '::before').boxShadow };
  });
  check(ring.on && ring.outline === 'none' && ring.ring.includes('0px 0px 0px 4px'), 'hero: with the keyboard, the button shows the focus ring', JSON.stringify(ring));
  // a click on the subtitle stays on the page; a click on the button opens the Academy page
  await p.mouse.click(x, y);
  await p.waitForTimeout(600);
  const stayed = new URL(p.url()).pathname === `${root}/de/`;
  await Promise.all([p.waitForURL('**/de/academy/'), p.mouse.click(bx, by)]);
  check(stayed, 'hero: a click on the first subtitle stays on the page, a click on its button opens the Academy page');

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
    // open on arrival (phones folded, as the small tab: refinement C2, 15 Dec); Escape folds it into the small tab
    // (proposal A1.2) and leaves the focus there; a click opens it
    const tab = () => q.evaluate(() => {
      const e = document.querySelector('.event-banner'), t = e.querySelector('[data-event-toggle]'), c = getComputedStyle(e.querySelector('.event-banner__clip'));
      return { open: e.classList.contains('is-open'), expanded: t.getAttribute('aria-expanded'), shown: c.visibility === 'visible' && +c.opacity > 0.99, focus: document.activeElement === t };
    });
    const o0 = await tab();
    if (name === 'phone') {
      await q.click('[data-event-toggle]'); await q.waitForTimeout(700);
      const o1 = await tab();
      await q.focus('[data-event-toggle]');
      await q.keyboard.press('Escape'); await q.waitForTimeout(700);
      const o2 = await tab();
      check(!o0.open && o0.expanded === 'false' && !o0.shown && o1.open && o1.expanded === 'true' && o1.shown && !o2.open && o2.expanded === 'false' && !o2.shown && o2.focus,
        `event banner (phone, PRS Academy): folded on arrival, a tap opens it, Escape folds it and leaves the focus on the tab`, JSON.stringify([o0, o1, o2]));
    } else {
      await q.focus('[data-event-toggle]');
      await q.keyboard.press('Escape'); await q.waitForTimeout(700);
      const o1 = await tab();
      await q.click('[data-event-toggle]'); await q.waitForTimeout(700);
      const o2 = await tab();
      check(o0.open && o0.expanded === 'true' && o0.shown && !o1.open && o1.expanded === 'false' && !o1.shown && o1.focus && o2.open && o2.expanded === 'true' && o2.shown,
        `event banner (${name}, PRS Academy): open on arrival, Escape folds it and leaves the focus on the tab, a click opens it again`, JSON.stringify([o0, o1, o2]));
    }
    await c2.close();
  }

  await b.close();
  console.log(bad ? `${bad} FAILED` : 'all passed');
  process.exit(bad ? 1 : 0);
})();
