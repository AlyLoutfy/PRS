// Motion (the client's review of 12 Dec; proposals M1, M3, M4, M6, M8 and the drawings of A3, picked 10 Dec).
// - whatever moves ends where the page shows it without motion: each page below is scrolled through with motion, with
//   reduced motion and without JavaScript, at 1440 and 390 px; then no card, picture or drawing may be left hidden,
//   scaled, clipped or moved, no figure left counting, and no script may fail (a fast scroll down a long page does not
//   leave the cards at its end waiting for their turn for seconds);
// - the section titles and introductions stand still (12 Dec): below the screen they are already in place; the cards
//   wait hidden (M1), and so do the photographs beside the texts, which then rise into place as a whole (no zoom);
// - the cards of a row come one after another (1 s fade, 1.3 s rise, 250 ms apart; "Über uns");
// - the figures (M3; the first proposal of 23 Nov again since 12 Dec, night) wait at their start (0, a year 15 below
//   it), then count up into place, slowing at the end (2.4 s), over the finished figure, which keeps their width;
//   screen readers read the plain figure all along, which is plain text again at the end, the band as high as before;
// - a card lifts 4 px when pointed at and when reached with the keyboard (M4); its shadow, picture and title stay;
// - the desktop drop-down's links arrive one after another (M6);
// - the drawings of "So arbeiten wir" (A3) draw themselves once on screen, and their dot moves only while on screen
//   (they stand in while the Studio has no pictures for those two cards; with pictures, the cards show them);
// - the soft change of page (M8) is there, and not for visitors who ask for less motion.
// usage: node motioncheck.cjs <base url>   (e.g. http://127.0.0.1:8766/PRS)
const { chromium } = require('playwright');
const base = process.argv[2];
let bad = 0;
const check = (ok, what, info = '') => { if (!ok) bad++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${what}${info ? ` (${info})` : ''}`); };
// all pages with motion; the other ways on the German pages
const DE = ['/de/', '/de/expertise/', '/de/about/', '/de/academy/', '/de/news/', '/de/curriculum/'];
const PAGES = { motion: [...DE, '/en/', '/es/'], reduced: DE, 'no script': DE };
const DESK = { width: 1440, height: 900 };

const scrollThrough = async (p) => {
  const h = await p.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y <= h; y += 400) { await p.evaluate((y) => scrollTo(0, y), y); await p.waitForTimeout(50); }
  await p.waitForTimeout(3500); // the slowest at the end of a page: the last cards (at most 4 steps of 250 ms, then theirs, 1.3 s), or the figures (2.9 s)
};
// what is left hidden, scaled, clipped, moved or rolling
const leftovers = (p) => p.evaluate(() => {
  const out = [];
  const opacity = (el) => { let o = 1; for (let e = el; e && e !== document.body; e = e.parentElement) o *= +getComputedStyle(e).opacity; return o; };
  const name = (el) => `${el.tagName.toLowerCase()}.${[...el.classList].join('.')}`;
  document.querySelectorAll('[data-rise] > *, [data-appear]').forEach((el) => {
    if (!el.getClientRects().length) return; // not shown (a spare news card)
    const cs = getComputedStyle(el);
    if (opacity(el) < 0.99) out.push(`hidden ${name(el)} ${opacity(el).toFixed(2)}`);
    if (cs.scale !== 'none' && cs.scale !== '1') out.push(`scaled ${name(el)} ${cs.scale}`);
    if (cs.clipPath !== 'none' && !cs.clipPath.includes('-100vw')) out.push(`clipped ${name(el)} ${cs.clipPath}`);
    if (cs.translate !== 'none' && cs.translate !== '0px') out.push(`moved ${name(el)} ${cs.translate}`);
  });
  document.querySelectorAll('.stat__num').forEach((n) => { if (n.children.length) out.push(`a figure still counting: ${n.textContent}`); });
  document.querySelectorAll('.cyl path').forEach((el) => { if (parseFloat(getComputedStyle(el).strokeDashoffset) > 0.001) out.push('a drawing not drawn'); });
  return out;
});

(async () => {
  const b = await chromium.launch();
  {
    const p = await b.newPage();
    await p.goto(base + '/de/news/', { waitUntil: 'domcontentloaded' });
    const post = new URL(await p.getAttribute('.news-grid .card-link__a', 'href'), base + '/').pathname.replace(/^\/PRS/, '');
    PAGES.motion.push(post); PAGES.reduced.push(post);
    await p.close();
  }

  // everything ends visible, in each way of showing the page
  for (const mode of ['motion', 'reduced', 'no script']) {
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
        await p.goto(base + path, { waitUntil: 'load' });
        if (mode === 'no script') await p.waitForTimeout(3300); // the head script lets the motion go after 3 s
        const cls = await p.evaluate(() => document.documentElement.className);
        await scrollThrough(p);
        const left = await leftovers(p);
        const want = { motion: /\bmotion-on\b/, reduced: /^(?!.*\bmotion\b)/, 'no script': /^(?!.*\bmotion\b)/ }[mode];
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
      const below = (sel) => [...document.querySelectorAll(sel)].filter((el) => el.getClientRects().length && el.getBoundingClientRect().top > innerHeight);
      const opacity = (el) => { let o = 1; for (let e = el; e && e !== document.body; e = e.parentElement) o *= +getComputedStyle(e).opacity; return +o.toFixed(2); };
      const still = (el) => `${opacity(el)} ${getComputedStyle(el).translate} ${getComputedStyle(el).animationName}`;
      return {
        cards: below('[data-rise] > *').map(opacity), pics: below('[data-appear]:has(img)').map(opacity),
        titles: below('main :is(.title-block, .intro, .tb__text) :is(h2, h3, p, .b4)').map(still),
      };
    });
    check(wait.cards.length > 0 && wait.cards.every((o) => o === 0) && wait.pics.length > 0 && wait.pics.every((o) => o === 0),
      'M1: below the screen, the cards and the photographs beside the texts wait hidden', JSON.stringify({ cards: wait.cards, pics: wait.pics }));
    check(wait.titles.length > 5 && wait.titles.every((x) => x === '1 none none'), 'below the screen, the section titles, introductions and texts are already in place (they stand still, 12 Dec)',
      `${wait.titles.length}: ${[...new Set(wait.titles)].join(' | ')}`);

    // M3: the figures as the page has them, for screen readers all along; the counting figure, hidden from them, waits
    // at its start (0, a year 15 below it), flush right over the finished one, and counts up into place once the band
    // is on screen; then the figures are plain text again, where they stood, and the band as high as before
    const plain = await p.evaluate(async () => {
      const doc = new DOMParser().parseFromString(await (await fetch(location.href)).text(), 'text/html');
      return [...doc.querySelectorAll('.stat__num')].map((n) => n.textContent.trim());
    });
    const figs = () => p.evaluate(() => ({
      band: Math.round(document.querySelector('[data-figures]').getBoundingClientRect().height * 10) / 10,
      nums: [...document.querySelectorAll('.stat__num')].map((n) => {
        const box = n.querySelector('.count'), now = n.querySelector('.count__now'), text = document.createRange();
        text.selectNodeContents(n);
        const at = (box ?? text).getBoundingClientRect(); // the counting box, or the plain figure
        return {
          read: n.querySelector('.sr-only')?.textContent ?? n.textContent, hidden: box?.getAttribute('aria-hidden') ?? null, counts: !!box,
          value: +n.dataset.value, year: n.hasAttribute('data-year'), suffix: n.dataset.suffix ?? '', now: now?.textContent ?? null,
          flush: box && now ? Math.abs(now.getBoundingClientRect().right - box.getBoundingClientRect().right) < 0.5 : null,
          text: n.textContent, left: Math.round(at.left * 10) / 10, w: Math.round(at.width * 10) / 10,
          line: n.parentElement.querySelector('.stat__line, .line, hr') ? 'a line' : 'none',
        };
      }),
    }));
    const digits = (s) => Number(String(s).replace(/\D/g, ''));
    const start = (x) => (x.year ? x.value - 15 : 0);
    const before = await figs();
    check(plain.length === 3 && before.nums.every((x, i) => x.read === plain[i] && x.hidden === 'true' && x.now === `${start(x)}${x.suffix}` && x.flush && x.line === 'none'),
      'M3: below the screen, each figure waits at its start (0, a year 15 below it), flush right over the finished one, with no line under it; screen readers read the figure',
      JSON.stringify({ plain, now: before.nums.map((x) => x.now) }));
    await p.evaluate(() => document.querySelector('[data-figures]').scrollIntoView({ block: 'center', behavior: 'instant' }));
    await p.waitForTimeout(500);
    const mid = await figs();
    await p.waitForTimeout(2400 + 600);
    const after = await figs();
    check(mid.nums.some((x) => digits(x.now) > start(x) && digits(x.now) < x.value)
      && mid.nums.every((x, i) => x.read === plain[i] && x.now !== null && digits(x.now) >= start(x) && digits(x.now) <= x.value && x.flush),
      'M3: on screen, the figures count up, flush right', JSON.stringify(mid.nums.map((x) => x.now)));
    check(after.nums.every((x, i) => !x.counts && x.text === plain[i] && Math.abs(x.w - before.nums[i].w) <= 1 && Math.abs(x.left - before.nums[i].left) <= 1) && Math.abs(after.band - before.band) <= 0.5,
      'M3: then the figures are plain text again, where and as wide as while counting, the band as high as before',
      JSON.stringify({ after: after.nums.map((x) => [x.text, x.left, x.w]), before: before.nums.map((x) => [x.left, x.w]), band: [before.band, after.band] }));

    // on screen, a photograph beside a text rises 16 px into place as a whole (once arrived; 32 until 15 Dec, C3)
    for (const [sel, rise, what] of [['[data-appear]:has(img)', 16, 'a photograph beside a text']]) {
      const i = await p.evaluate((sel) => [...document.querySelectorAll(sel)].findIndex((el) => el.getBoundingClientRect().top > innerHeight), sel);
      await p.evaluate(([sel, i]) => document.querySelectorAll(sel)[i].scrollIntoView({ block: 'center', behavior: 'instant' }), [sel, i]);
      await p.waitForFunction(([sel, i]) => document.querySelectorAll(sel)[i].classList.contains('is-in'), [sel, i]);
      await p.waitForTimeout(250);
      const st = () => p.evaluate(([sel, i]) => {
        const el = document.querySelectorAll(sel)[i], img = el.querySelector('img');
        return { op: +(+getComputedStyle(el).opacity).toFixed(2), y: parseFloat(getComputedStyle(el).translate.split(' ')[1] ?? '0') || 0, img: img && `${getComputedStyle(img).scale} ${getComputedStyle(img).transform} ${getComputedStyle(img).opacity}` };
      }, [sel, i]);
      const mid = await st();
      await p.waitForTimeout(1500);
      const end = await st();
      check(mid.op > 0 && mid.op < 1 && mid.y > 0 && mid.y < rise && end.op === 1 && end.y === 0 && (!mid.img || (mid.img === end.img && mid.img === 'none none 1')),
        `on screen, ${what} rises ${rise} px into place as a whole${mid.img ? ' (the picture inside does not zoom)' : ''}`, JSON.stringify({ mid, end }));
    }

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

  // the cards of "Über uns" one after another (the client, 12 Dec: "one by one")
  {
    const ctx = await b.newContext({ viewport: DESK, reducedMotion: 'no-preference' });
    await ctx.addInitScript(() => sessionStorage.setItem('prs-intro', '1'));
    const p = await ctx.newPage();
    await p.goto(base + '/de/about/', { waitUntil: 'load' });
    await p.evaluate(() => document.querySelector('.cards--six').scrollIntoView({ block: 'start', behavior: 'instant' }));
    await p.waitForFunction(() => document.querySelector('.cards--six > *').classList.contains('is-in'));
    const a = await p.evaluate(() => [...document.querySelectorAll('.cards--six > .is-in')].map((c) => {
      const cs = getComputedStyle(c);
      return `${cs.animationName} ${cs.animationDuration} ${cs.animationDelay}`;
    }));
    const ok = a.length >= 3 && a.every((x, i) => x === `fade, rise 1s, 1.3s ${(i * 0.25).toFixed(2).replace(/\.?0+$/, '')}s, ${(i * 0.25).toFixed(2).replace(/\.?0+$/, '')}s`);
    check(ok, '"Über uns": the cards come one after another (1 s fade, 1.3 s rise, 250 ms apart)', JSON.stringify(a.slice(0, 4)));
    await ctx.close();
  }

  // M1 and M4 on the news page (the home page has no row of news since 10 Dec, evening): below the screen a card
  // waits hidden; pointed at and reached with the keyboard, a card lifts; its frame, shadow, picture and title stay
  {
    const ctx = await b.newContext({ viewport: DESK, reducedMotion: 'no-preference' });
    await ctx.addInitScript(() => sessionStorage.setItem('prs-intro', '1'));
    const p = await ctx.newPage();
    await p.goto(base + '/de/news/', { waitUntil: 'load' });
    await p.waitForTimeout(300);
    const waits = await p.evaluate(() => [...document.querySelectorAll('[data-rise] > *')].filter((el) => el.getClientRects().length && el.getBoundingClientRect().top > innerHeight).map((el) => getComputedStyle(el).opacity));
    check(waits.length > 0 && waits.every((o) => o === '0'), 'M1: below the screen, a news card waits hidden', JSON.stringify(waits));
    const lift = () => p.evaluate(() => {
      const c = document.querySelector('.news-grid .card-link'), cs = getComputedStyle(c), img = c.querySelector('img');
      return { translate: cs.translate, shadow: cs.boxShadow, title: getComputedStyle(c.querySelector('.h4')).color, pic: img && `${getComputedStyle(img).scale} ${getComputedStyle(img).transform}` };
    });
    await p.evaluate(() => document.querySelector('.news-grid .card-link').scrollIntoView({ block: 'center', behavior: 'instant' }));
    await p.waitForTimeout(1600);
    const rest = await lift();
    await p.hover('.news-grid .card-link');
    await p.waitForTimeout(450);
    const hover = await lift();
    await p.mouse.move(5, 5);
    await p.keyboard.press('Tab'); // the keyboard in use: the focus below shows
    await p.evaluate(() => document.querySelector('.news-grid .card-link__a').focus());
    await p.waitForTimeout(450);
    const key = await lift();
    const same = (x) => x.shadow === rest.shadow && x.title === rest.title && x.pic === rest.pic;
    check(rest.translate === 'none' && hover.translate === '0px -4px' && key.translate === '0px -4px' && same(hover) && same(key),
      'M4: a card lifts 4 px, pointed at or reached with the keyboard; its shadow, picture and title stay as they are', JSON.stringify({ rest, hover, key }));
    await ctx.close();
  }

  // M6: the desktop drop-down's links one after another
  {
    const ctx = await b.newContext({ viewport: DESK, reducedMotion: 'no-preference' });
    await ctx.addInitScript(() => sessionStorage.setItem('prs-intro', '1'));
    const p = await ctx.newPage();
    await p.goto(base + '/de/', { waitUntil: 'load' });
    await p.hover('[data-drop-name][href$="/de/expertise/"]');
    await p.waitForSelector('[data-drop-name][href$="/de/expertise/"][aria-expanded="true"]'); // it opens a moment after the pointer arrives
    await p.waitForTimeout(200);
    const early = await p.evaluate(() => [...document.querySelectorAll('#drop-expertise > .links > li')].filter((li) => li.getClientRects().length).map((li) => +(+getComputedStyle(li).opacity).toFixed(2)));
    await p.waitForTimeout(1000);
    const late = await p.evaluate(() => [...document.querySelectorAll('#drop-expertise > .links > li')].filter((li) => li.getClientRects().length).map((li) => +getComputedStyle(li).opacity));
    check(early.length > 2 && early[0] > early.at(-1) && early.every((o, i) => !i || o <= early[i - 1] + 0.01) && late.every((o) => o === 1),
      'M6: the drop-down links arrive one after another', JSON.stringify({ early, late }));
    await ctx.close();
  }

  await b.close();
  console.log(bad ? `${bad} failed` : 'all passed');
  process.exitCode = bad ? 1 : 0;
})();
