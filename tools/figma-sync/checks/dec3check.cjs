// Figma state of 3 Dec, 17:08 (v3): menu sub-links, smaller bar texts, the Academy's curriculum section, the new
// buttons (About card, Expertise clients), team envelope and names, card titles, home photos, curriculum label.
// usage: node dec3check.cjs <base url>   (e.g. http://127.0.0.1:8766/PRS)
const { chromium } = require('playwright');
const base = process.argv[2];
let bad = 0;
const check = (ok, what, info = '') => { if (!ok) bad++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${what}${info ? ` (${info})` : ''}`); };

(async () => {
  const b = await chromium.launch();
  const page = async (w, h, o = {}) => {
    const p = await b.newPage({ viewport: { width: w, height: h }, ...o });
    await p.addInitScript(() => sessionStorage.setItem('prs-intro', '1'));
    return p;
  };
  const visible = (p, sel) => p.evaluate((s) => [...document.querySelectorAll(s)].filter((e) => e.checkVisibility()).length, sel);

  // desktop
  let p = await page(1440, 900);
  await p.goto(base + '/de/', { waitUntil: 'networkidle' });
  const bar = await p.evaluate(() => ({
    contact: getComputedStyle(document.querySelector('.bar__contact')).fontSize,
    lang: getComputedStyle(document.querySelector('.lang a')).fontSize,
    nav: getComputedStyle(document.querySelector('.bar__nav a')).fontSize,
  }));
  check(bar.contact === '16px' && bar.lang === '16px' && bar.nav === '18px', 'bar: Kontakt and DE EN ES 16 px, Expertise / Über uns 18 px', JSON.stringify(bar));
  const subs = await p.evaluate(() => [...document.querySelectorAll('.menu__sub a')].map((a) => [a.textContent.trim(), a.getAttribute('href'), getComputedStyle(a).fontSize]));
  check(subs.length === 3 && subs[0][0] === 'PRS Academy kennenlernen' && /\/de\/academy\/$/.test(subs[0][1]) && subs[1][0] === 'Lehrplan' && /\/de\/curriculum\/$/.test(subs[1][1])
    && subs[2][0] === 'Veranstaltung' && /\/de\/#aktuelles$/.test(subs[2][1]) && subs.every((s) => s[2] === '16px'), 'menu: sub-links at 16 px (Academy › kennenlernen, Lehrplan; Aktuelles › Veranstaltung)', JSON.stringify(subs));
  const titles = await p.evaluate(() => [...document.querySelectorAll('.card h3, .card .h4')].map((e) => e.textContent.trim()).filter((t) => /Expertise/.test(t)));
  check(titles.includes('Practical Expertise') && titles.includes('Shared Expertise'), 'home: "Practical Expertise", "Shared Expertise"', titles.join(', '));
  const photos = await p.evaluate(() => [...document.querySelectorAll('.tb img')].map((i) => (i.currentSrc || i.src).split('/').pop().slice(0, 10)));
  check(photos[0] === '98af207cb7' && photos[1] === 'd44144f9e9', 'home: glacier photo by "Genau in der Methode", the new photo by "Für alle, die Risiken tragen"', photos.join(', '));

  await p.goto(base + '/de/academy/', { waitUntil: 'networkidle' });
  const ac = await p.evaluate(() => {
    const intros = [...document.querySelectorAll('.intro')];
    const first = intros[0], cur = document.querySelector('.topics').previousElementSibling;
    const ol = document.querySelector('.topics ol');
    const red = cur.querySelector('.intro__text');
    return {
      firstBtn: [...first.querySelectorAll('.btn')].filter((e) => e.checkVisibility()).length,
      curBtn: [...cur.querySelectorAll('.btn')].filter((e) => e.checkVisibility()).map((e) => e.getAttribute('href')),
      red: red && getComputedStyle(red).color,
      list: ol && [getComputedStyle(ol).listStyleType, ol.children.length, Math.round(ol.getBoundingClientRect().left), Math.round(ol.querySelector('a').getBoundingClientRect().left)],
    };
  });
  check(ac.firstBtn === 0 && ac.curBtn.length === 1 && /\/de\/curriculum\/$/.test(ac.curBtn[0]) && ac.red === 'rgb(191, 71, 44)',
    'Academy: "Lehrplan ansehen" under "Unser Lehrplan" with its (red) text, none in the page intro', JSON.stringify(ac));
  check(ac.list && ac.list[0] === 'decimal' && ac.list[1] === 19 && ac.list[2] === 415 && ac.list[3] === 448, 'Academy: the 19 topics numbered in the text column (415 / 448 px)', JSON.stringify(ac.list));

  await p.goto(base + '/de/about/', { waitUntil: 'networkidle' });
  const story = await p.evaluate(() => { const a = document.querySelector('#story .btn'); return a && [a.textContent.trim(), a.getAttribute('href')]; });
  check(story && story[0] === 'PRS Academy kennenlernen' && /\/de\/academy\/$/.test(story[1]), 'About: "Unsere Geschichte" → "PRS Academy kennenlernen"', JSON.stringify(story));

  await p.goto(base + '/de/expertise/', { waitUntil: 'networkidle' });
  const rev = await p.evaluate(() => { const a = document.querySelector('#kunden .btn'); return a && [a.textContent.trim(), a.getAttribute('href'), a.checkVisibility()]; });
  check(rev && rev[0] === 'Kundenrezensionen ansehen' && /\/de\/#kunden$/.test(rev[1]) && rev[2], 'Expertise: "Kundenrezensionen ansehen" → the client quotes on the home page', JSON.stringify(rev));

  await p.goto(base + '/de/team/', { waitUntil: 'networkidle' });
  const team = await p.evaluate(() => [...document.querySelectorAll('.member')].map((m) => ({
    name: getComputedStyle(m.querySelector('.h4')).fontSize,
    mail: !!m.querySelector('.member__mail a[href^="mailto:"][aria-label] svg'),
    word: /E-Mail/.test(m.querySelector('.member__lines').textContent),
  })));
  check(team.length === 12 && team.every((t) => t.name === '18px' && t.mail && !t.word), 'team: names 18 px, an envelope instead of the word "E-Mail"', JSON.stringify(team[0]));

  await p.goto(base + '/de/curriculum/', { waitUntil: 'networkidle' });
  const lbl = await p.evaluate(() => getComputedStyle(document.querySelector('.intro__label')).fontSize);
  check(lbl === '18px', 'Lehrplan: "Unser Lehrplan" 18 px', lbl);
  await p.close();

  // phone
  p = await page(390, 844, { isMobile: true, hasTouch: true });
  await p.goto(base + '/de/', { waitUntil: 'networkidle' });
  await p.click('[data-menu-toggle]');
  await p.waitForTimeout(800);
  const pm = await p.evaluate(() => [...document.querySelectorAll('.menu__col')].map((c) => {
    const t = c.querySelector('.menu__title'), l = c.querySelector('.line'), first = c.querySelector('.menu__links li');
    const tr = t.getBoundingClientRect(), lr = l.getBoundingClientRect(), fr = first.getBoundingClientRect();
    return { title: [t.textContent.trim(), getComputedStyle(t).fontSize, getComputedStyle(t).fontFamily.split(',')[0]], line: l.checkVisibility(), order: tr.bottom < lr.top && lr.bottom < fr.top };
  }));
  check(pm.length === 2 && pm.every((c) => c.title[1] === '18px' && !/SangBleu|Source Serif/.test(c.title[2]) && c.line && c.order), 'phone menu: section titles 18 px sans with a hairline under them', JSON.stringify(pm));
  await p.goto(base + '/de/academy/', { waitUntil: 'networkidle' });
  const pa = await p.evaluate(() => ({
    introBtn: [...document.querySelector('.intro').querySelectorAll('.btn')].filter((e) => e.checkVisibility()).length,
    curVisible: [...document.querySelector('.topics').previousElementSibling.querySelectorAll('.btn, .intro__text')].filter((e) => e.checkVisibility()).length,
    list: getComputedStyle(document.querySelector('.topics ol')).listStyleType,
  }));
  check(pa.introBtn === 1 && pa.curVisible === 0 && pa.list === 'disc', 'phone Academy: button in the page intro, topics with bullets (phone frame unchanged)', JSON.stringify(pa));
  await p.goto(base + '/de/expertise/', { waitUntil: 'networkidle' });
  check(await visible(p, '#kunden .btn') === 0, 'phone Expertise: no reviews button (no quotes on phones)');
  await p.close();

  await b.close();
  console.log(bad ? `${bad} failed` : 'all passed');
})();
