// Motion (proposals M1, M4, M6, M7 with its vertical variant, M8 and the drawings of A3; picked 10 Dec; the figures of
// 3.1.1, second round).
// - whatever moves ends where the page shows it without motion: each page below is scrolled through with motion, with
//   reduced motion, without JavaScript and with M7's vertical variant (?m7=vertical), at 1440 and 390 px; then no
//   card, line, text or drawing may be left hidden, scaled, clipped or moved, no figure short of its value, and no
//   script may fail;
// - before they come on screen the cards wait (M1: hidden; M7: the line not drawn yet, the texts hidden);
// - the figures (3.1.1) wait at their start, then count up while their hairlines draw, and count again when pointed
//   at; screen readers read the plain figure all along;
// - a card lifts 4 px when pointed at and when reached with the keyboard (M4);
// - the desktop drop-down's links arrive one after another (M6);
// - the drawings of "So arbeiten wir" (A3) draw themselves once on screen, and their dot moves only while on screen
//   (they stand in while the Studio has no pictures for those two cards; with pictures, the cards show them);
// - the soft change of page (M8) is there, and not for visitors who ask for less motion.
// usage: node motioncheck.cjs <base url>   (e.g. http://127.0.0.1:8766/PRS)
const { chromium } = require('playwright');
const base = process.argv[2];
let bad = 0;
const check = (ok, what, info = '') => { if (!ok) bad++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${what}${info ? ` (${info})` : ''}`); };
// all pages with motion; the other ways on the German pages (the vertical variant only changes the rows of lines)
const DE = ['/de/', '/de/expertise/', '/de/about/', '/de/news/', '/de/curriculum/'];
const PAGES = { motion: [...DE, '/en/', '/es/'], reduced: DE, 'no script': DE, vertical: ['/de/', '/de/expertise/', '/en/'] };
const DESK = { width: 1440, height: 900 };

const scrollThrough = async (p) => {
  const h = await p.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y <= h; y += 400) { await p.evaluate((y) => scrollTo(0, y), y); await p.waitForTimeout(50); }
  await p.waitForTimeout(2000); // the slowest at the end of a page: a row of lines and texts, or the figures
};
// what is left hidden, scaled, clipped, moved or rolling
const leftovers = (p) => p.evaluate(() => {
  const out = [];
  const opacity = (el) => { let o = 1; for (let e = el; e && e !== document.body; e = e.parentElement) o *= +getComputedStyle(e).opacity; return o; };
  const name = (el) => `${el.tagName.toLowerCase()}.${[...el.classList].join('.')}`;
  document.querySelectorAll('[data-rise] > *, [data-lines] > *, [data-lines] > * > *').forEach((el) => {
    if (!el.getClientRects().length) return; // not shown (a spare news card)
    const cs = getComputedStyle(el);
    if (opacity(el) < 0.99) out.push(`hidden ${name(el)} ${opacity(el).toFixed(2)}`);
    if (cs.scale !== 'none' && cs.scale !== '1') out.push(`scaled ${name(el)} ${cs.scale}`);
    if (cs.clipPath !== 'none' && !cs.clipPath.includes('-100vw')) out.push(`clipped ${name(el)} ${cs.clipPath}`);
    if (cs.translate !== 'none' && cs.translate !== '0px') out.push(`moved ${name(el)} ${cs.translate}`);
  });
  document.querySelectorAll('.stat__num').forEach((n) => {
    if (n.querySelector('[data-count]')?.textContent !== n.querySelector('.sr-only')?.textContent) out.push(`a figure not counted up: ${n.textContent}`);
    const line = getComputedStyle(n.parentElement.querySelector('.stat__line')).scale;
    if (line !== 'none' && line !== '1' && line !== '1 1') out.push(`a figure's hairline not drawn ${line}`);
  });
  document.querySelectorAll('.cyl path').forEach((el) => { if (parseFloat(getComputedStyle(el).strokeDashoffset) > 0.001) out.push('a drawing not drawn'); });
  return out;
});

(async () => {
  const b = await chromium.launch();

  // everything ends visible, in each way of showing the page
  for (const mode of ['motion', 'reduced', 'no script', 'vertical']) {
    for (const vp of [DESK, { width: 390, height: 844 }]) {
      const ctx = await b.newContext({ viewport: vp, reducedMotion: mode === 'reduced' ? 'reduce' : 'no-preference' });
      await ctx.addInitScript(() => sessionStorage.setItem('prs-intro', '1'));
      const p = await ctx.newPage();
      const errors = [];
      p.on('pageerror', (e) => errors.push(e.message));
      // without scripts the browser reports the blocked files
      if (mode !== 'no script') p.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
      if (mode === 'no script') await p.route(/\/_astro\/.*\.js$/, (r) => r.abort());
      for (const path of PAGES[mode]) {
        await p.goto(base + path + (mode === 'vertical' ? '?m7=vertical' : ''), { waitUntil: 'load' });
        if (mode === 'no script') await p.waitForTimeout(3300); // the head script lets the motion go after 3 s
        const cls = await p.evaluate(() => document.documentElement.className);
        await scrollThrough(p);
        const left = await leftovers(p);
        const want = { motion: /\bmotion-on\b/, reduced: /^(?!.*\bmotion\b)/, 'no script': /^(?!.*\bmotion\b)/, vertical: /\bm7-vertical\b.*\bmotion-on\b|\bmotion-on\b.*\bm7-vertical\b/ }[mode];
        check(want.test(cls) && !left.length && !errors.length, `${mode}, ${vp.width} px, ${path}: all shown at the end, no script error`,
          [!want.test(cls) && `html class "${cls}"`, ...left.slice(0, 4), ...errors.slice(0, 2)].filter(Boolean).join(' | '));
        errors.length = 0;
      }
      await ctx.close();
    }
  }

  // the cards wait until they come on screen; the figures; the hover lift; the drawings
  {
    const ctx = await b.newContext({ viewport: DESK, reducedMotion: 'no-preference' });
    await ctx.addInitScript(() => sessionStorage.setItem('prs-intro', '1'));
    const p = await ctx.newPage();
    await p.goto(base + '/de/', { waitUntil: 'load' });
    await p.waitForTimeout(300);
    const wait = await p.evaluate(() => {
      const row = [...document.querySelectorAll('[data-lines]')].find((r) => r.getBoundingClientRect().top > innerHeight);
      const card = row?.firstElementChild, line = card?.querySelector('.line'), title = card?.querySelector('.h4');
      const rise = [...document.querySelectorAll('[data-rise] > :not([hidden])')].find((c) => c.getBoundingClientRect().top > innerHeight);
      return { line: line && getComputedStyle(line).scale, title: title && getComputedStyle(title).opacity, rise: rise && getComputedStyle(rise).opacity };
    });
    check(wait.line === '0 1' && wait.title === '0', 'M7: below the screen, a card waits with its line not drawn and its title hidden', JSON.stringify(wait));
    check(wait.rise === '0', 'M1: below the screen, a news card waits hidden', JSON.stringify(wait));

    // 3.1.1: the figures as the page has them, for screen readers all along; the part that counts is hidden from them,
    // waits at its start (0, or the hundred below a year) with its hairline not drawn, then counts up to the figure
    const plain = await p.evaluate(async () => {
      const doc = new DOMParser().parseFromString(await (await fetch(location.href)).text(), 'text/html');
      return [...doc.querySelectorAll('.stat__num [data-count]')].map((n) => n.textContent);
    });
    const figs = () => p.evaluate(() => [...document.querySelectorAll('.stat__num')].map((n) => ({
      read: n.querySelector('.sr-only')?.textContent, hidden: n.querySelector('[data-count]')?.getAttribute('aria-hidden'),
      shown: n.querySelector('[data-count]')?.textContent, from: n.querySelector('[data-count]')?.dataset.from,
      line: getComputedStyle(n.parentElement.querySelector('.stat__line')).scale,
    })));
    const digits = (s) => Number(String(s).replace(/\D/g, ''));
    const before = await figs();
    check(plain.length === 3 && before.every((x, i) => x.read === plain[i] && x.hidden === 'true' && digits(x.shown) === Number(x.from) && x.line === '0 1'),
      '3.1.1: below the screen, each figure waits at its start with its hairline not drawn; screen readers read the figure', JSON.stringify({ plain, before }));
    await p.evaluate(() => document.querySelector('[data-figures]').scrollIntoView({ block: 'center', behavior: 'instant' }));
    await p.waitForTimeout(500);
    const mid = await figs();
    await p.waitForTimeout(1300 + 2 * 140 + 1000);
    const after = await figs();
    check(mid.every((x, i) => digits(x.shown) >= Number(x.from) && digits(x.shown) < digits(plain[i])) && after.every((x, i) => x.shown === plain[i] && x.read === plain[i] && ['1', '1 1'].includes(x.line)),
      '3.1.1: on screen, the figures count up to the figure while their hairlines draw', JSON.stringify({ mid: mid.map((x) => x.shown), after: after.map((x) => [x.shown, x.line]) }));
    // pointed at, a figure counts again
    await p.hover('.stat:nth-child(2) .stat__num');
    await p.waitForTimeout(250);
    const again = (await figs())[1].shown;
    await p.waitForTimeout(1500);
    const done = (await figs())[1].shown;
    check(digits(again) < digits(plain[1]) && done === plain[1], '3.1.1: pointed at, a figure counts again', JSON.stringify({ again, done }));

    // M4: pointed at and reached with the keyboard
    const lift = () => p.evaluate(() => {
      const c = document.querySelector('.home-news .card-link'), cs = getComputedStyle(c);
      return { translate: cs.translate, deep: cs.boxShadow.includes('rgba(53, 52, 47, 0.2) 0px 12px 34px'), title: getComputedStyle(c.querySelector('.h4')).color };
    });
    await p.evaluate(() => document.querySelector('.home-news').scrollIntoView({ block: 'center', behavior: 'instant' }));
    await p.waitForTimeout(1200);
    const rest = await lift();
    await p.hover('.home-news .card-link');
    await p.waitForTimeout(450);
    const hover = await lift();
    await p.mouse.move(5, 5);
    await p.keyboard.press('Tab'); // the keyboard in use: the focus below shows
    await p.evaluate(() => document.querySelector('.home-news .card-link__a').focus());
    await p.waitForTimeout(450);
    const key = await lift();
    check(rest.translate === 'none' && !rest.deep && hover.translate === '0px -4px' && hover.deep && key.translate === '0px -4px' && key.deep,
      'M4: a card lifts 4 px with a deeper shadow, pointed at or reached with the keyboard', JSON.stringify({ rest, hover, key }));

    // A3: the drawings, and their dot only while on screen (the drawing with the dot: two cylinders and an arrow). They
    // stand in for the pictures of "So arbeiten wir" while the Studio has none; with pictures (the paintings of the
    // Figma file since 10 Dec, 13:41 UTC) the two cards show those instead.
    if (await p.locator('[data-cyl]:has(.cyl__dot)').count()) {
      await p.evaluate(() => document.querySelector('[data-cyl]:has(.cyl__dot)').scrollIntoView({ block: 'center', behavior: 'instant' }));
      await p.waitForTimeout(3200);
      const on = await p.evaluate(() => {
        const c = document.querySelector('[data-cyl]:has(.cyl__dot)');
        return { cls: c.className, drawn: [...c.querySelectorAll('path')].every((x) => parseFloat(getComputedStyle(x).strokeDashoffset) < 0.001), dot: c.querySelector('.cyl__dot') && getComputedStyle(c.querySelector('.cyl__dot')).animationPlayState };
      });
      await p.evaluate(() => scrollTo(0, 0));
      await p.waitForTimeout(300);
      const off = await p.evaluate(() => {
        const c = document.querySelector('[data-cyl]:has(.cyl__dot)');
        return { cls: c.className, dot: c.querySelector('.cyl__dot') && getComputedStyle(c.querySelector('.cyl__dot')).animationPlayState };
      });
      check(/is-in/.test(on.cls) && on.drawn, 'A3: on screen, the drawing draws itself', JSON.stringify(on));
      check(on.dot === 'running' && off.dot === 'paused', "A3: the drawing's dot moves only while on screen", JSON.stringify({ on: on.dot, off: off.dot }));
    } else {
      await p.evaluate(() => document.querySelector('.cards--duo').scrollIntoView({ block: 'center', behavior: 'instant' }));
      await p.waitForTimeout(1500);
      const pics = await p.evaluate(() => [...document.querySelectorAll('.cards--duo > .card')].map((c) => {
        const img = c.querySelector('img');
        return img ? { w: img.naturalWidth, alt: img.alt } : null;
      }));
      check(pics.length === 2 && pics.every((x) => x && x.w > 0 && x.alt), 'A3: "So arbeiten wir" shows the two pictures from the Studio, described (no drawings needed)', JSON.stringify(pics));
    }

    // M8: the soft change of page, left out for less motion
    const vt = await p.evaluate(() => {
      const all = [];
      const walk = (rules, media) => [...rules].forEach((r) => { if (r.cssRules && r.media) walk(r.cssRules, r.media.mediaText); else if (/^@view-transition/.test(r.cssText)) all.push([media, r.cssText.replace(/\s+/g, ' ')]); });
      [...document.styleSheets].forEach((s) => { try { walk(s.cssRules, ''); } catch { /* another site's sheet */ } });
      return all;
    });
    check(vt.some(([m, t]) => m === '' && /navigation: auto/.test(t)) && vt.some(([m, t]) => /reduce/.test(m) && /navigation: none/.test(t)),
      'M8: the change of page fades, except for visitors who ask for less motion', JSON.stringify(vt));
    await ctx.close();
  }

  // M6: the desktop drop-down's links one after another
  {
    const ctx = await b.newContext({ viewport: DESK, reducedMotion: 'no-preference' });
    await ctx.addInitScript(() => sessionStorage.setItem('prs-intro', '1'));
    const p = await ctx.newPage();
    await p.goto(base + '/de/', { waitUntil: 'load' });
    await p.hover('[data-section-toggle="expertise"]');
    await p.waitForSelector('.site-header.is-open'); // it opens a moment after the pointer arrives
    await p.waitForTimeout(200);
    const early = await p.evaluate(() => [...document.querySelectorAll('.site-header.is-open .menu__col:not([hidden]) .menu__links li')].filter((li) => li.getClientRects().length).map((li) => +(+getComputedStyle(li).opacity).toFixed(2)));
    await p.waitForTimeout(1000);
    const late = await p.evaluate(() => [...document.querySelectorAll('.site-header.is-open .menu__col:not([hidden]) .menu__links li')].filter((li) => li.getClientRects().length).map((li) => +getComputedStyle(li).opacity));
    check(early.length > 2 && early[0] > early.at(-1) && early.every((o, i) => !i || o <= early[i - 1] + 0.01) && late.every((o) => o === 1),
      'M6: the drop-down links arrive one after another', JSON.stringify({ early, late }));
    await ctx.close();
  }

  await b.close();
  console.log(bad ? `${bad} failed` : 'all passed');
  process.exitCode = bad ? 1 : 0;
})();
