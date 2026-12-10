// Revision of 9 Dec, 20:28–23:47 UTC: the new header and icons.
// - desktop bar: Kontakt, 30 px, the language menu (globe 19 px, 10 px, "DE", 5 px, caret 10 × 5), 30 px, the
//   magnifier 16 px, 47 px from the right; iPad: DE EN ES, the magnifier and the menu, 10 px apart, 30 px from the
//   right; phones: the language menu, 30 px, the magnifier, 30 px, the menu (22 × 14), 20 px from the right;
// - the language menu (desktop and phones): opens under the bar with the three languages, the current one green;
//   Escape closes it and returns to its button, so do a click elsewhere and opening the menu or the search;
// - desktop drop-downs: the section's title (serif 26 px) 30 px from the top at 49 px, "Übersicht" (green, with its
//   caret 30 px after it) 40 px below the title, the links at 599 px; a caret after a link with sub-links only;
// - footer: the LinkedIn logo as a 14 px vector; Lehrplan's topics numbered 01–19 in a 45 px column (16/24, the
//   titles 18/27); the event tab's chevron 10 × 5 px (the pop-up's cross 16 px before 10 Dec).
// The event's parts (the tab, and the caret after Aktuelles that leads to its "Veranstaltung" link) are checked on a build
// that shows an event; on one without, the chevron is skipped and Aktuelles must have no caret.
// usage: node dec10check.cjs <base url>   (e.g. http://127.0.0.1:8766/PRS)
const { chromium, devices } = require('playwright');
const base = process.argv[2];
let bad = 0;
const check = (ok, what, info = '') => { if (!ok) bad++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${what}${info ? ` (${info})` : ''}`); };
const near = (x, y, t = 1.5) => Math.abs(x - y) <= t;
const DESK = { viewport: { width: 1440, height: 900 } };
const IPAD = { viewport: { width: 834, height: 1194 } };
const PHONE = { ...devices['iPhone 13'] };

/** left and right of what the page draws: a text's glyph run (its advance, as Figma's text boxes) or an element's box */
const SPANS = () => {
  window.__span = (el) => {
    if (!el) return null;
    const text = [...el.childNodes].find((n) => n.nodeType === 3 && n.textContent.trim());
    let r;
    if (text) { const range = document.createRange(); range.selectNodeContents(text); r = range.getBoundingClientRect(); }
    else r = el.getBoundingClientRect();
    return [Math.round(r.left * 10) / 10, Math.round(r.right * 10) / 10];
  };
};
const spansMatch = (got, want) => got.length === want.length && got.every((s, i) => s && near(s[0], want[i][0]) && near(s[1], want[i][1]));

(async () => {
  const b = await chromium.launch();
  const open = async (o, path = '/de/') => {
    const ctx = await b.newContext(o);
    await ctx.addInitScript(() => sessionStorage.setItem('prs-intro', '1')); // no logo intro
    await ctx.addInitScript(SPANS);
    const p = await ctx.newPage();
    await p.goto(base + path, { waitUntil: 'networkidle' });
    return { ctx, p };
  };

  // the bars (Figma "Navigation" of the home frames)
  const bars = [
    ['desktop', DESK, '.bar__contact, .lang__toggle > svg:first-of-type, .lang__label, .lang__caret, .icon-search svg',
      [[1193, 1251], [1281, 1300], [1310, 1332], [1337, 1347], [1377, 1393]], 'Kontakt 1193, globe 1281, DE 1310, caret 1337–1347, magnifier 1377–1393'],
    ['iPad', IPAD, '.lang__row a, .icon-search svg, .icon-menu svg',
      [[660, 682], [692, 715], [725, 746], [756, 772], [782, 804]], 'DE 660, EN 692, ES 725, magnifier 756, menu 782–804'],
    ['phone', PHONE, '.lang__toggle > svg:first-of-type, .lang__label, .lang__caret, .icon-search svg, .icon-menu svg',
      [[205.9, 224.9], [234.9, 256.9], [261.9, 271.9], [301.9, 317.9], [347.9, 369.9]], 'globe 206, DE 235, caret 262–272, magnifier 302–318, menu 348–370'],
  ];
  for (const [name, o, sel, want, what] of bars) {
    const { ctx, p } = await open(o);
    const got = await p.evaluate((s) => [...document.querySelectorAll(s)].filter((e) => e.checkVisibility()).map((e) => window.__span(e)), sel);
    check(spansMatch(got, want), `bar ${name}: ${what}`, JSON.stringify(got));
    await ctx.close();
  }

  // the language menu
  for (const [name, o] of [['desktop', DESK], ['phone', PHONE]]) {
    const { ctx, p } = await open(o);
    const state = () => p.evaluate(() => {
      const d = document.querySelector('[data-lang-menu]'), list = d.querySelector('.lang__list');
      const r = list.getBoundingClientRect(), bar = document.querySelector('.bar').getBoundingClientRect();
      return {
        open: d.open, focus: document.activeElement === d.querySelector('summary'), menu: document.querySelector('[data-header]').classList.contains('is-open'),
        items: [...list.querySelectorAll('a')].map((a) => [a.textContent.trim(), a.hreflang, a.getAttribute('aria-current'), getComputedStyle(a).color]),
        top: Math.round((r.top - bar.bottom) * 10) / 10, inside: r.left >= 0 && r.right <= innerWidth,
      };
    });
    await p.click('.lang__toggle');
    await p.waitForTimeout(400);
    const s = await state();
    const green = 'rgb(94, 138, 104)';
    check(s.open && s.items.map((i) => i[0]).join() === 'Deutsch,English,Español' && s.items.map((i) => i[1]).join() === 'de,en,es'
      && s.items[0][2] === 'true' && s.items[0][3] === green && s.items.slice(1).every((i) => !i[2] && i[3] !== green) && near(s.top, 0, 1) && s.inside,
      `language menu ${name}: the three languages under the bar, the current one green`, JSON.stringify(s));
    await p.keyboard.press('Escape');
    const esc = await state();
    await p.click('.lang__toggle');
    await p.mouse.click(o.viewport.width / 2, 600);
    const outside = await state();
    check(!esc.open && esc.focus && !outside.open, `language menu ${name}: Escape closes it (back on its button), so does a click elsewhere`, JSON.stringify([esc.open, esc.focus, outside.open]));
    if (name === 'phone') {
      await p.click('.lang__toggle');
      await p.click('[data-menu-toggle]');
      await p.waitForTimeout(500);
      const a = await state();
      await p.click('.lang__toggle');
      await p.waitForTimeout(500);
      const c = await state();
      check(!a.open && a.menu && c.open && !c.menu, 'language menu phone: opening the menu closes it, opening it closes the menu', JSON.stringify([a.open, a.menu, c.open, c.menu]));
    }
    await ctx.close();
  }

  // desktop drop-downs (Figma "Drop-down Expertise", "Drop-down Über uns")
  {
    const { ctx, p } = await open(DESK);
    for (const section of ['expertise', 'about']) {
      await p.hover(`[data-section-toggle="${section}"]`);
      await p.waitForTimeout(600);
      const d = await p.evaluate((sec) => {
        const col = document.querySelector(`.menu__col[data-section="${sec}"]`), menu = document.querySelector('[data-menu]').getBoundingClientRect();
        const t = col.querySelector('.menu__title a'), ov = col.querySelector('.menu__overview'), first = col.querySelector('.menu__links a');
        const trim = (el) => { const r = el.getBoundingClientRect(), cs = getComputedStyle(el); return { top: r.top - parseFloat(cs.marginTop), bottom: r.bottom + parseFloat(cs.marginBottom) }; };
        const title = trim(col.querySelector('.menu__title')), over = trim(ov.querySelector('span'));
        const R = (x) => Math.round(x * 10) / 10;
        return {
          font: `${getComputedStyle(t).fontSize} ${getComputedStyle(t).fontFamily.split(',')[0]}`, left: window.__span(t)[0], top: R(title.top - menu.top),
          below: R(over.top - title.bottom), green: getComputedStyle(ov).color, caret: R(ov.querySelector('svg').getBoundingClientRect().left - window.__span(ov.querySelector('span'))[1]),
          links: window.__span(first)[0], carets: [...col.querySelectorAll('.menu__links a')].filter((a) => a.querySelector('.menu__caret')).map((a) => a.textContent.trim()),
          event: !!document.querySelector('.event-banner'),
        };
      }, section);
      const carets = section === 'expertise' ? 'PRS Academy' : d.event ? 'Aktuelles' : '';
      check(d.font.startsWith('26px') && !/Suisse|Inter/.test(d.font) && near(d.left, 49) && near(d.top, 30, 1) && near(d.below, 40, 1) && d.green === 'rgb(94, 138, 104)'
        && near(d.caret, 30, 1) && near(d.links, 599) && d.carets.join() === carets,
        `drop-down ${section}: title 26 px serif at 49 / 30, "Übersicht" 40 px below with its caret 30 px after it, links at 599, ${carets ? `a caret after ${carets} only` : 'no caret (no event)'}`, JSON.stringify(d));
    }
    await ctx.close();
  }

  // footer logo, the Lehrplan topics, the event tab's chevron (the pop-up's cross before 10 Dec)
  {
    const { ctx, p } = await open(DESK);
    const f = await p.evaluate(() => {
      const s = document.querySelector('.footer__linkedin svg'), r = s && s.getBoundingClientRect();
      const x = document.querySelector('.event-banner__caret svg'), xr = x && x.getBoundingClientRect();
      return { logo: s && [r.width, r.height, !!document.querySelector('.footer__linkedin img')], caret: x && [xr.width, xr.height], event: !!document.querySelector('.event-banner') };
    });
    check(f.logo && f.logo[0] === 14 && f.logo[1] === 14 && !f.logo[2], 'footer: the LinkedIn logo a 14 px vector', JSON.stringify(f.logo));
    if (f.event) check(f.caret && f.caret[0] === 10 && f.caret[1] === 5, 'event tab: the chevron 10 × 5 px', JSON.stringify(f.caret));
    else console.log('SKIP  event tab: the chevron 10 × 5 px (no event on this build)');
    await p.goto(base + '/de/academy/', { waitUntil: 'networkidle' });
    const t = await p.evaluate(() => {
      const nos = [...document.querySelectorAll('.topics__no')], titles = [...document.querySelectorAll('.topics__title')];
      const font = (e) => `${getComputedStyle(e).fontSize}/${getComputedStyle(e).lineHeight}`;
      return { nos: nos.map((n) => n.textContent.trim()), w: [...new Set(nos.map((n) => n.getBoundingClientRect().width))], fonts: [font(nos[0]), font(titles[0])],
        gap: titles[0].getBoundingClientRect().left - nos[0].getBoundingClientRect().left, n: titles.length };
    });
    const want = Array.from({ length: 19 }, (_, i) => String(i + 1).padStart(2, '0')).join();
    check(t.nos.join() === want && t.n === 19 && t.w.length === 1 && t.w[0] === 45 && t.gap === 45 && t.fonts.join(' ') === '16px/24px 18px/27px',
      'Lehrplan: the topics numbered 01–19 in a 45 px column, 16/24 and 18/27', JSON.stringify({ ...t, nos: `${t.nos[0]}…${t.nos[t.nos.length - 1]}` }));
    await ctx.close();
  }

  await b.close();
  console.log(bad ? `${bad} failed` : 'all passed');
  process.exitCode = bad ? 1 : 0;
})();
