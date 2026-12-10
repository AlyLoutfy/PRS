// Review of 3 Dec: hero (calmer change, stops on hover, swipe on touch screens), contact form button (grey until
// the * fields are filled), search (basic words), the event at the end of the home page, team photos (grey square
// without a photo), hyphenation, painting captions on touch screens.
// usage: node review3check.cjs <base url>   (e.g. http://127.0.0.1:8766/PRS)
const { chromium } = require('playwright');
const base = process.argv[2];
let bad = 0;
const check = (ok, what, info = '') => { if (!ok) bad++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${what}${info ? ` (${info})` : ''}`); };

(async () => {
  const b = await chromium.launch();
  const active = (p) => p.evaluate(() => [...document.querySelectorAll('.hero__slide')].findIndex((s) => s.classList.contains('is-active')));

  // hero: stops while the mouse is over it, goes on when it leaves
  let ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
  let p = await ctx.newPage();
  const look = () => p.evaluate(() => {
    const s = document.querySelector('.hero__slide.is-active');
    const op = (el) => +(+getComputedStyle(el).opacity).toFixed(2);
    return { pic: op(s.querySelector('img')), title: op(s.querySelector('.hero__title')), sub: op(s.querySelector('.hero__sub')) };
  });
  await p.addInitScript(() => sessionStorage.setItem('prs-intro', '1'));
  await p.goto(base + '/de/', { waitUntil: 'domcontentloaded' });
  // on arrival (the client, 10 Dec): the first slide's texts are in place on its colour, then its picture appears
  const arrive0 = await look();
  await p.waitForTimeout(2600);
  const arrive1 = await look();
  check(arrive0.title === 1 && arrive0.sub === 1 && arrive0.pic === 0 && arrive1.pic === 1, 'hero: on arrival the texts are there first, then the picture appears on the colour', JSON.stringify([arrive0, arrive1]));
  await p.mouse.move(700, 300);
  await p.waitForTimeout(9000);
  check(await active(p) === 0, 'hero: no change while the mouse is over it (9 s)', `slide ${await active(p)}`);
  await p.mouse.move(700, 850);
  await p.waitForTimeout(8600);
  check(await active(p) === 1, 'hero: goes on 8 s after the mouse leaves', `slide ${await active(p)}`);
  // how the slides come (the client, 10 Dec): the next slide comes in as its colour over the one before (0.9 s), its
  // picture appears on the colour, then its title and, right after it, its text
  const fade = await p.evaluate(() => {
    const a = document.querySelector('.hero__slide.is-active').getAnimations().find((x) => x.effect.getKeyframes().some((k) => 'opacity' in k));
    return { duration: a?.effect.getTiming().duration, state: a?.playState, under: document.querySelectorAll('.hero__slide.is-leaving').length };
  });
  const early = await look();
  await p.waitForTimeout(1150);
  const mid = await look();
  await p.waitForTimeout(1500);
  const late = await look();
  check(fade.duration === 900 && fade.state === 'running' && fade.under === 1, 'hero: the next slide comes in as its colour over the one before (0.9 s)', JSON.stringify(fade));
  check(early.pic < 0.5 && early.title === 0 && mid.pic > early.pic && mid.title > 0 && mid.title >= mid.sub && late.pic === 1 && late.title === 1 && late.sub === 1,
    'hero: then its picture appears on the colour, then its title, and its text right after', JSON.stringify({ early, mid, late }));
  await ctx.close();

  // hero: swipe on a phone
  ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  p = await ctx.newPage();
  await p.addInitScript(() => sessionStorage.setItem('prs-intro', '1'));
  await p.goto(base + '/de/', { waitUntil: 'networkidle' });
  const swipe = async (dx) => {
    const cdp = await p.context().newCDPSession(p);
    const y = 300;
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 200, y }] });
    for (let i = 1; i <= 5; i++) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: 200 + (dx * i) / 5, y }] });
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await p.waitForTimeout(300);
  };
  await swipe(-150);
  const afterLeft = await active(p);
  await swipe(150);
  const afterRight = await active(p);
  check(afterLeft === 1 && afterRight === 0, 'hero: swipe left → next picture, right → previous', `${afterLeft}, ${afterRight}`);

  // home: "Aktuelles" at the end (proposal A2.1, 10 Dec): the event while it is on (its tile has the green label),
  // then the newest posts, three in a row on desktops (iPads two in a row, phones two one below the other),
  // "Aktuelles lesen" below; team: grey squares without a photo
  const homeNews = (page) => page.evaluate(() => {
    const t = [...document.querySelectorAll('.title-block .h1')].pop();
    const row = document.querySelector('.home-news');
    const tiles = [...(row?.querySelectorAll('.news-grid > *') ?? [])].filter((x) => x.getClientRects().length);
    return {
      title: t?.textContent.trim(), rowAfterTitle: !!(t && row && t.getBoundingClientRect().top < row.getBoundingClientRect().top),
      tiles: tiles.length, rows: new Set(tiles.map((x) => Math.round(x.getBoundingClientRect().top))).size,
      event: tiles.findIndex((x) => x.querySelector('.news-tile__label')), button: row?.querySelector('.btn')?.textContent.trim(),
    };
  });
  {
    const news = await homeNews(p);
    check(news.title === 'Aktuelles' && news.rowAfterTitle && news.tiles === 2 && news.rows === 2 && news.event < 1 && news.button === 'Aktuelles lesen',
      'home (phone): "Aktuelles" at the end: two tiles one below the other (the event first while it is on), "Aktuelles lesen" below', JSON.stringify(news));
    const dctx = await b.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
    const d = await dctx.newPage();
    await d.addInitScript(() => sessionStorage.setItem('prs-intro', '1'));
    await d.goto(base + '/de/', { waitUntil: 'networkidle' });
    const dnews = await homeNews(d);
    check(dnews.title === 'Aktuelles' && dnews.tiles === 3 && dnews.rows === 1 && dnews.event < 1 && dnews.button === 'Aktuelles lesen',
      'home (desktop): three tiles in a row (the event first while it is on), "Aktuelles lesen" below', JSON.stringify(dnews));
    await dctx.close();
  }
  // painting captions on touch screens: hidden, shown after a tap
  await p.goto(base + '/de/about/', { waitUntil: 'networkidle' });
  const pic = p.locator('.pic').first();
  await pic.scrollIntoViewIfNeeded();
  const capBefore = await pic.locator('figcaption').evaluate((e) => getComputedStyle(e).opacity);
  await pic.tap();
  await p.waitForTimeout(400);
  const capAfter = await pic.locator('figcaption').evaluate((e) => getComputedStyle(e).opacity);
  check(capBefore === '0' && capAfter === '1', 'touch: painting title hidden until tapped', `${capBefore} → ${capAfter}`);
  await ctx.close();

  ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
  p = await ctx.newPage();
  await p.addInitScript(() => sessionStorage.setItem('prs-intro', '1'));
  await p.goto(base + '/de/team/', { waitUntil: 'networkidle' });
  const team = await p.evaluate(() => [...document.querySelectorAll('.member')].map((m) => ({
    name: m.querySelector('.h4')?.textContent.trim(), img: !!m.querySelector('.member__photo img'), bg: getComputedStyle(m.querySelector('.member__photo')).backgroundColor,
    initials: !!m.querySelector('.member__initials'),
  })));
  const noPhoto = team.filter((t) => !t.img);
  check(team.length === 12 && noPhoto.every((t) => t.bg === 'rgb(242, 242, 242)' && !t.initials), 'team: people without a photo get the plain grey square', `${team.length - noPhoto.length} photos, grey: ${noPhoto.map((t) => t.name).join(', ')}`);

  // hyphenation
  const hy = await p.evaluate(() => getComputedStyle(document.querySelector('.h1, .h2, .h4')).hyphens);
  check(hy === 'auto', 'titles hyphenate long words', hy);

  // contact form: grey button until the * fields are filled
  await p.goto(base + '/de/contact/', { waitUntil: 'networkidle' });
  const state = () => p.evaluate(() => document.querySelector('[data-form-submit]').getAttribute('aria-disabled'));
  const s0 = await state();
  await p.hover('[data-form-submit]');
  await p.waitForTimeout(300);
  const hoverBg = await p.evaluate(() => getComputedStyle(document.querySelector('[data-form-submit]'), '::before').backgroundColor);
  await p.fill('#f-email', 'test@example.com');
  await p.fill('#f-message', 'Hallo');
  const s1 = await state();
  await p.check('#f-consent');
  const s2 = await state();
  // ticking the box scrolls it into view smoothly (about 25 px); the pointer goes to the button once that has settled
  await p.waitForTimeout(600);
  await p.hover('[data-form-submit]');
  await p.waitForTimeout(300);
  const hoverBg2 = await p.evaluate(() => getComputedStyle(document.querySelector('[data-form-submit]'), '::before').backgroundColor);
  check(s0 === 'true' && s1 === 'true' && s2 === 'false' && hoverBg === 'rgb(255, 255, 255)' && hoverBg2 === 'rgb(94, 138, 104)',
    'form: button grey (no green) until e-mail, message and consent are filled', `${s0}/${s1}/${s2}, hover ${hoverBg} → ${hoverBg2}`);

  // search: basic words
  // words of the site's lasting texts ("IFRS", tried until 10 Dec, was only in the event's text, which leaves with the event)
  const words = ['Versicherung', 'Rückversicherung', 'rueckversicherung', 'Modelle', 'Solvency', 'Workshop', 'Zug', 'Kontakt', 'Impressum', 'Aktuar', 'SST', 'Mexiko', 'Datenschutz', 'Reichweite', 'Geschichte', 'Unabhangigkeit', 'Kunden', 'Validierung', 'Risiko', 'Seminar', 'Telefon', 'Moja', 'Versicherungn'];
  await p.goto(base + '/de/', { waitUntil: 'networkidle' });
  await p.click('[data-search-toggle]');
  await p.waitForTimeout(500);
  const miss = [];
  for (const w of words) {
    await p.fill('[data-search-input]', w);
    await p.waitForTimeout(250);
    const n = await p.locator('[data-search-results] .search__item').count();
    if (!n) miss.push(w);
  }
  check(!miss.length, `search finds basic words (${words.length} tried)`, miss.length ? `nothing for: ${miss.join(', ')}` : '');
  await ctx.close();

  await b.close();
  console.log(bad ? `${bad} failed` : 'all passed');
})();
