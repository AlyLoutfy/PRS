// Review of 3 Dec: hero (calmer change, stops on hover, swipe on touch screens), contact form button (green under the
// pointer only once the * fields are filled; grey until then before 12 Dec), search (basic words), the event at the
// end of the home page, team photos (grey square without a photo), hyphenation, painting captions on touch screens.
// Brought up to date on 14 Dec: the hero's pacing of 12 and 14 Dec (picture first) and its button, and the home
// page's news waiting behind the event (12 Dec); on 15 Dec, evening: the hero's timing B.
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
    return { pic: op(s.querySelector('img')), title: op(s.querySelector('.hero__title')), sub: op(s.querySelector('.hero__sub')), go: op(s.querySelector('.hero__go')) };
  });
  await p.addInitScript(() => sessionStorage.setItem('prs-intro', '1'));
  await p.goto(base + '/de/', { waitUntil: 'domcontentloaded' });
  // on arrival (the client, 12 and 14 Dec; texts first until then): the first slide's picture fades in on its colour
  // at once; a second later the title rises, then its text and then its button (timing B, 15 Dec)
  const arrive0 = await look();
  await p.waitForFunction(() => +getComputedStyle(document.querySelector('.hero__slide.is-active .hero__title')).opacity > 0.3, null, { timeout: 8000 });
  const arrive1 = await look();
  check(arrive0.title === 0 && arrive0.sub === 0 && arrive0.go === 0 && arrive1.pic > 0.9 && arrive1.title > arrive1.sub && arrive1.sub >= arrive1.go,
    'hero: on arrival the picture comes first, then the title, then the text and the button', JSON.stringify([arrive0, arrive1]));
  await p.mouse.move(700, 300);
  await p.waitForTimeout(9000);
  check(await active(p) === 0, 'hero: no change while the mouse is over it (9 s)', `slide ${await active(p)}`);
  await p.mouse.move(700, 850);
  const left = Date.now();
  await p.waitForFunction(() => document.querySelectorAll('.hero__slide')[1].classList.contains('is-active'), null, { timeout: 12000, polling: 'raf' });
  const after = Date.now() - left;
  check(after > 6500 && after < 8200, 'hero: goes on 7 s after the mouse leaves (its texts were in place before)', `${after} ms`);
  // how the slides come (the client, 12 and 14 Dec; as its colour over 0.9 s from 10 Dec): the next slide fades in
  // with its picture over the one before (1.6 s); as it is whole its title rises, then its text (0.6 s later) and its
  // button (0.6 s after the text; timing B, 15 Dec)
  const fade = await p.evaluate(() => {
    const a = document.querySelector('.hero__slide.is-active').getAnimations().find((x) => x.effect.getKeyframes().some((k) => 'opacity' in k));
    return { duration: a?.effect.getTiming().duration, state: a?.playState, under: document.querySelectorAll('.hero__slide.is-leaving').length };
  });
  const early = await look();
  await p.waitForTimeout(2000 - (Date.now() - left - after));
  const mid = await look();
  await p.waitForTimeout(600);
  const later = await look();
  await p.waitForTimeout(1500);
  const late = await look();
  check(fade.duration === 1600 && fade.state === 'running' && fade.under === 1, 'hero: the next slide fades in with its picture over the one before (1.6 s)', JSON.stringify(fade));
  check(early.title === 0 && early.sub === 0 && early.go === 0 && mid.title > 0 && mid.sub === 0 && mid.go === 0 && later.title === 1 && later.sub > 0 && later.go === 0
    && late.pic === 1 && late.title === 1 && late.sub === 1 && late.go === 1,
    'hero: as it is whole its title rises, then its text, then its button', JSON.stringify({ early, mid, later, late }));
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

  // home: since 10 Dec, evening (Figma "Startseite"), "Aktuelles" at the end holds the upcoming event's card while
  // there is an event; the newest posts, without pictures, wait hidden to take its place when it ends, and show
  // there while no event is on (the client, 12 Dec: "more like a preview")
  const homeNews = (page) => page.evaluate(() => {
    const t = [...document.querySelectorAll('.title-block .h1')].pop(), card = document.querySelector('main .event-section .event');
    const tiles = [...document.querySelectorAll('main .news-tile')];
    return {
      title: t?.textContent.trim(), cardAfterTitle: !!(t && card && t.getBoundingClientRect().top < card.getBoundingClientRect().top),
      cards: document.querySelectorAll('main .event').length, posts: tiles.length, shown: tiles.filter((x) => x.getClientRects().length > 0).length,
      pictures: tiles.filter((x) => x.querySelector('img, picture')).length,
    };
  });
  {
    const news = await homeNews(p);
    const dctx = await b.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
    const d = await dctx.newPage();
    await d.addInitScript(() => sessionStorage.setItem('prs-intro', '1'));
    await d.goto(base + '/de/', { waitUntil: 'networkidle' });
    const dnews = await homeNews(d);
    for (const [name, n] of [['phone', news], ['desktop', dnews]]) {
      check(n.title === 'Aktuelles' && !n.pictures && (n.cards ? n.cardAfterTitle && n.cards === 1 && n.posts > 0 && !n.shown : n.shown > 0),
        `home (${name}): "Aktuelles" at the end with the event's card, the newest posts (no pictures) waiting to take its place; without an event the posts`, JSON.stringify(n));
    }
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

  // contact form: the button as every button (grey until the * fields were filled, 3 Dec – 12 Dec); under the pointer
  // it fills green only once they are filled (3 Dec); pressing it names what is missing
  await p.goto(base + '/de/contact/', { waitUntil: 'networkidle' });
  const btnColor = await p.evaluate(() => getComputedStyle(document.querySelector('[data-form] [data-form-submit]')).color);
  await p.hover('[data-form] [data-form-submit]');
  await p.waitForTimeout(300);
  const hoverBg = await p.evaluate(() => getComputedStyle(document.querySelector('[data-form] [data-form-submit]'), '::before').backgroundColor);
  await p.click('[data-form] [data-form-submit]');
  const missing = await p.evaluate(() => [...document.querySelectorAll('[data-form] .field__error')].filter((e) => !e.hidden).length);
  check(btnColor === 'rgb(94, 138, 104)' && hoverBg === 'rgb(255, 255, 255)' && missing === 3,
    'form: button green, not filled on hover while fields with * are empty; pressing it names the three missing fields', `${btnColor}, hover ${hoverBg}, ${missing} missing`);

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
