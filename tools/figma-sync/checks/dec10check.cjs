// Revision of 9 Dec, 20:28–23:47 UTC: the new header and icons.
// - desktop bar: Kontakt, 30 px, the language menu (globe 19 px, 10 px, "DE", 7 px (5 before 14 Dec, evening), caret
//   10 × 5), 30 px, the magnifier 16 px, 47 px from the right; since 10 Dec, evening (Figma "iPad Navigation", "Phone"; DE EN ES on iPads
//   and the language menu on phones before): iPads and phones the magnifier and the menu (22 × 14), 20 px apart, 30 px
//   (phones 20) from the right;
// - the language menu (desktop; iPads and phones: at the end of their menu, menucheck.cjs): opens under the bar with
//   the three languages, the current one green; Escape closes it and returns to its button, so does a click elsewhere;
// - desktop drop-downs (the client's boxes of 10 Dec, evening; until then a panel across the window with the section's
//   title and "Übersicht"): a white box framed in the text colour, hanging from the bar's hairline, its links 16/24,
//   20 px apart and 20 px inside it, in line with the section's name; a chevron 30 px after the link with sub-links
//   (PRS Academy) only;
// - footer: the LinkedIn logo as a 14 px vector; Lehrplan's topics numbered 01–19 in a 45 px column (12/18 centred on
//   the 18/27 titles since 12 Dec; 16/24 before); the event tab's chevron 10 × 5 px (the pop-up's cross 16 px before 10 Dec; the open banner's
//   cross of that late evening: dec9bcheck.cjs).
// The event's tab is checked on a build that shows an event; on one without, its chevron is skipped.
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

  // the bars (Figma "Navigation" of the home frames; the person after the magnifier since 14 Dec, on the site since the
  // client's 15 Dec message, the other tools 44 px further left for it; none on the iPad's and phone's bars)
  const bars = [
    ['desktop', DESK, '.bar__contact, .lang__toggle > svg:first-of-type, .lang__label, .lang__caret, .icon-search svg, .bar__person svg',
      [[1147, 1205], [1235, 1254], [1264, 1286], [1293, 1303], [1333, 1349], [1379, 1393]], 'Kontakt 1147, globe 1235, DE 1264, caret 1293–1303, magnifier 1333–1349, person 1379–1393'],
    ['iPad', IPAD, '.icon-search svg, .bar__person svg, .icon-menu svg', [[746, 762], [782, 804]], 'magnifier 746–762, menu 782–804, no person'],
    ['phone', PHONE, '.icon-search svg, .bar__person svg, .icon-menu svg', [[312, 328], [348, 370]], 'magnifier 312–328, menu 348–370, no person'],
  ];
  for (const [name, o, sel, want, what] of bars) {
    const { ctx, p } = await open(o);
    const got = await p.evaluate((s) => [...document.querySelectorAll(s)].filter((e) => e.checkVisibility()).map((e) => window.__span(e)), sel);
    check(spansMatch(got, want), `bar ${name}: ${what}`, JSON.stringify(got));
    await ctx.close();
  }

  // the language menu
  for (const [name, o] of [['desktop', DESK]]) {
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
    await ctx.close();
  }

  // desktop drop-downs (the client's "Drop-down Expertise", "Drop-down Über uns" of 10 Dec, evening)
  {
    const { ctx, p } = await open(DESK);
    for (const section of ['expertise', 'about']) {
      await p.hover(`[data-drop-name][aria-controls="drop-${section}"]`);
      await p.waitForTimeout(700);
      const d = await p.evaluate((sec) => {
        const R = (x) => Math.round(x * 10) / 10, box = document.getElementById(`drop-${sec}`), r = box.getBoundingClientRect(), cs = getComputedStyle(box);
        const name = document.querySelector(`[aria-controls="drop-${sec}"]`), bar = document.querySelector('.bar').getBoundingClientRect();
        const trim = (el) => { const q = el.getBoundingClientRect(), c = getComputedStyle(el); return { top: q.top - parseFloat(c.marginTop), bottom: q.bottom + parseFloat(c.marginBottom) }; };
        const links = [...box.querySelectorAll(':scope > .links > li > a')], t = links.map(trim);
        const more = box.querySelector('[data-links-more] svg');
        return {
          top: R(r.top - bar.bottom), frame: cs.boxShadow, bg: cs.backgroundColor, left: R(window.__span(links[0])[0] - window.__span(name)[0]), inside: R(window.__span(links[0])[0] - r.left),
          first: R(t[0].top - r.top), last: R(r.bottom - t.at(-1).bottom), apart: t.slice(1).map((x, i) => R(x.top - t[i].bottom)),
          fonts: [...new Set(links.map((a) => `${getComputedStyle(a).fontSize}/${getComputedStyle(a).lineHeight}`))].join(' '),
          chevrons: [...box.querySelectorAll('.links__parent > a')].map((a) => a.textContent.trim()), chevron: more ? R(more.getBoundingClientRect().left - window.__span(box.querySelector('.links__parent > a'))[1]) : null,
        };
      }, section);
      const chev = section === 'expertise' ? 'PRS Academy' : '';
      check(d.bg === 'rgb(255, 255, 255)' && /rgb\(53, 52, 47\) 0px 0px 0px 1px inset/.test(d.frame) && d.top >= -1.5 && d.top <= 0.5 && near(d.left, 0, 0.6) && near(d.inside, 20, 0.6)
        && near(d.first, 20, 0.8) && near(d.last, 20, 0.8) && d.apart.every((x) => near(x, 20, 0.6)) && d.fonts === '16px/24px'
        && d.chevrons.join() === chev && (!chev || near(d.chevron, 30, 1)),
        `drop-down ${section}: a white box framed in ink under the bar, its links in line with "${section === 'expertise' ? 'Expertise' : 'Über uns'}", 20 px inside and apart, 16/24${chev ? ', a chevron 30 px after PRS Academy only' : ', no chevron'}`, JSON.stringify(d));
      await p.mouse.move(700, 700);
      await p.waitForTimeout(500);
    }
    await ctx.close();
  }

  // footer logo, the Lehrplan topics, the event tab's chevron (the pop-up's cross before 10 Dec)
  {
    const { ctx, p } = await open(DESK);
    const f = await p.evaluate(() => {
      const s = document.querySelector('.footer__linkedin svg'), r = s && s.getBoundingClientRect();
      const x = document.querySelector('.event-banner__caret'), xr = x && x.getBoundingClientRect();
      return { logo: s && [r.width, r.height, !!document.querySelector('.footer__linkedin img')], caret: x && [xr.width, xr.height], event: !!document.querySelector('.event-banner') };
    });
    check(f.logo && f.logo[0] === 14 && f.logo[1] === 14 && !f.logo[2], 'footer: the LinkedIn logo a 14 px vector', JSON.stringify(f.logo));
    if (f.event) check(f.caret && f.caret[0] === 10 && f.caret[1] === 5, 'event tab: the chevron 10 × 5 px', JSON.stringify(f.caret));
    else console.log('SKIP  event tab: the chevron 10 × 5 px (no event on this build)');
    await p.goto(base + '/de/academy/', { waitUntil: 'networkidle' });
    const t = await p.evaluate(() => {
      const nos = [...document.querySelectorAll('.topics__no')], titles = [...document.querySelectorAll('.topics__title')];
      const font = (e) => `${getComputedStyle(e).fontSize}/${getComputedStyle(e).lineHeight}`;
      const mid = (e) => { const r = e.getBoundingClientRect(); return r.top + r.height / 2; };
      return { nos: nos.map((n) => n.textContent.trim()), w: [...new Set(nos.map((n) => n.getBoundingClientRect().width))], fonts: [font(nos[0]), font(titles[0])],
        gap: titles[0].getBoundingClientRect().left - nos[0].getBoundingClientRect().left, n: titles.length,
        offMid: Math.max(...nos.map((n, i) => Math.abs(mid(n) - mid(titles[i])))) };
    });
    const want = Array.from({ length: 19 }, (_, i) => String(i + 1).padStart(2, '0')).join();
    check(t.nos.join() === want && t.n === 19 && t.w.length === 1 && t.w[0] === 45 && t.gap === 45 && t.fonts.join(' ') === '12px/18px 18px/27px' && t.offMid <= 0.5,
      'Lehrplan: the topics numbered 01–19 in a 45 px column, 12/18 centred on the 18/27 titles', JSON.stringify({ ...t, nos: `${t.nos[0]}…${t.nos[t.nos.length - 1]}` }));
    await ctx.close();
  }

  await b.close();
  console.log(bad ? `${bad} failed` : 'all passed');
  process.exitCode = bad ? 1 : 0;
})();
