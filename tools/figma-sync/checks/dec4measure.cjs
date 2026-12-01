// Measurements for the Figma revision of 1 Dec (19:31 UTC): bar, menu, hero, type, offices band, footer, buttons,
// painting shade, at the three design widths. usage: node dec4measure.cjs <base url>
const { chromium } = require('playwright');
const base = process.argv[2];
(async () => {
  const browser = await chromium.launch();
  for (const [label, w, h] of [['desk', 1440, 900], ['ipad', 834, 1112], ['phone', 390, 844]]) {
    const page = await browser.newPage({ viewport: { width: w, height: h }, reducedMotion: 'reduce' });
    await page.goto(base + '/de/', { waitUntil: 'networkidle' });
    const home = await page.evaluate(() => {
      const r = (sel) => { const e = document.querySelector(sel); if (!e) return null; const b = e.getBoundingClientRect(); return { x: Math.round(b.left), y: Math.round(b.top + scrollY), w: Math.round(b.width), h: Math.round(b.height) }; };
      const cs = (sel, p) => { const e = document.querySelector(sel); return e ? getComputedStyle(e)[p] : null; };
      const hero = document.querySelector('.hero').getBoundingClientRect();
      const t = document.querySelector('.hero__slide.is-active .hero__text').getBoundingClientRect();
      const dot = document.querySelector('.hero__dot').getBoundingClientRect();
      const btn = document.querySelector('.btn');
      return {
        bar: r('.bar'), logo: r('.bar__logo img'),
        hero: { top: Math.round(hero.top + scrollY), h: Math.round(hero.height), textBottom: Math.round(hero.bottom - t.bottom), circleBottom: Math.round(hero.bottom - (dot.top + 17)),
          title: cs('.hero__slide.is-active .hero__title', 'fontSize') + '/' + cs('.hero__slide.is-active .hero__title', 'lineHeight'), textW: Math.round(t.width), round: getComputedStyle(document.querySelector('.hero__dot'), '::before').borderRadius },
        trioTitle: cs('.trio .card h3', 'fontSize'), duoTitle: cs('.cards--duo .card h3', 'fontSize'), quoteBy: cs('.quote__by', 'fontWeight'),
        btnPad: getComputedStyle(btn).paddingLeft,
        offices: { border: cs('.offices', 'borderTopWidth'), padTop: cs('.offices', 'paddingTop'), x: r('.offices')?.x, w: r('.offices')?.w, officeLines: document.querySelectorAll('.office .line').length },
        footerRow: r('.footer__row'), footerCopy: r('.footer__copy'), footerLinks: r('.footer__links'), copyAlign: cs('.footer__copy', 'textAlign'),
      };
    });
    console.log(label, 'HOME', JSON.stringify(home));
    // menu
    await page.click('[data-menu-toggle]'); await page.waitForTimeout(700);
    const menu = await page.evaluate(() => {
      const cols = [...document.querySelectorAll('.menu__col')].map((c) => { const b = c.getBoundingClientRect(); return [Math.round(b.left), Math.round(b.top)]; });
      const links = [...document.querySelectorAll('.menu__col:first-child .menu__links a')].map((a) => Math.round(a.getBoundingClientRect().top));
      const line = document.querySelector('.menu__col > .line');
      return { menuTop: Math.round(document.querySelector('.menu').getBoundingClientRect().top), cols, linkPitch: links[1] - links[0], linkSize: getComputedStyle(document.querySelector('.menu__links')).fontSize + '/' + getComputedStyle(document.querySelector('.menu__links')).fontWeight, lineShown: getComputedStyle(line).display !== 'none', title: getComputedStyle(document.querySelector('.menu__title')).fontSize, firstTitleTop: Math.round(document.querySelector('.menu__col:first-child .menu__title').getBoundingClientRect().top) };
    });
    console.log(label, 'MENU', JSON.stringify(menu));
    await page.close();
    const p2 = await browser.newPage({ viewport: { width: w, height: h }, reducedMotion: 'reduce' });
    await p2.goto(base + '/de/curriculum/', { waitUntil: 'networkidle' });
    console.log(label, 'LEHRPLAN', JSON.stringify(await p2.evaluate(() => ({ courseTitle: getComputedStyle(document.querySelector('.course h2')).fontSize, meta: getComputedStyle(document.querySelector('.course__meta')).fontWeight, eventDate: getComputedStyle(document.querySelector('.event .b4')).fontWeight }))));
    await p2.goto(base + '/de/team/', { waitUntil: 'networkidle' });
    console.log(label, 'TEAM', JSON.stringify(await p2.evaluate(() => ({ lines: getComputedStyle(document.querySelector('.member__lines')).fontSize, link: getComputedStyle(document.querySelector('.member__links a')).fontSize }))));
    await p2.goto(base + '/de/about/', { waitUntil: 'networkidle' });
    console.log(label, 'ABOUT', JSON.stringify(await p2.evaluate(() => {
      const sec = document.querySelector('.cards-section'); const pic = document.querySelector('.pic');
      return { cardsBottom: getComputedStyle(sec).paddingBottom, shadeH: getComputedStyle(pic, '::after').height, shade: getComputedStyle(pic, '::after').backgroundImage.slice(0, 80), caption: getComputedStyle(pic.querySelector('figcaption')).lineHeight, label: getComputedStyle(document.querySelector('.intro__label')).fontSize + '/' + getComputedStyle(document.querySelector('.intro__label')).fontWeight };
    })));
    await p2.goto(base + '/de/contact/', { waitUntil: 'networkidle' });
    console.log(label, 'CONTACT', JSON.stringify(await p2.evaluate(() => {
      const o = document.querySelector('.offices--page'); const b = o.getBoundingClientRect(); const bar = document.querySelector('.bar').getBoundingClientRect();
      return { gapAbove: Math.round(b.top - bar.bottom), border: getComputedStyle(o).borderTopWidth, bg: getComputedStyle(o).backgroundColor, lines: o.querySelectorAll('.line').length };
    })));
    await p2.close();
  }
  await browser.close();
})();
