// Figma state of 3 Dec, 17:08: menu sub-links, smaller bar texts, the Academy's curriculum section, the new
// buttons (About card, Expertise clients), team envelope and names, card titles, home photos, curriculum label.
// 19:24: the search bar ("Search", "iPhone Search"; 56 px with 16 px icons since 9 Dec, 23:47 UTC; a palette on desktops
// and iPads since 10 Dec) and the topics under hairlines ("Lehrplan", "Phone Lehrplan"). The button "Kundenrezensionen lesen"
// since 9 Dec, 11:01 UTC ("Kundenstimmen lesen" since 15 Dec, refinement A5; below the client quote since that day). The menu of iPads and phones of Figma "Phone Drop-down" since 10 Dec, evening (a sheet from
// the bottom before that day), the bar 60 px high since 18:03 UTC that day, the drop-downs as boxes since that evening.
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
    lang: getComputedStyle(document.querySelector('.lang__label')).fontSize,
    nav: getComputedStyle(document.querySelector('.bar__nav a')).fontSize,
  }));
  check(bar.contact === '16px' && bar.lang === '16px' && bar.nav === '18px', 'bar: Kontakt and DE 16 px, Expertise / Über uns 18 px', JSON.stringify(bar));
  // PRS Academy's links (the event's only while there is one)
  const subs = await p.evaluate(() => [...document.querySelectorAll('#drop-expertise .links__subs a')].map((a) => [a.textContent.trim(), a.getAttribute('href'), getComputedStyle(a).fontSize]));
  const event = await p.evaluate(() => !!document.querySelector('.event-banner'));
  check(subs.length === (event ? 3 : 2) && subs[0][0] === 'PRS Academy kennenlernen' && /\/de\/academy\/$/.test(subs[0][1]) && subs[1][0] === 'Lehrplan' && /\/de\/curriculum\/$/.test(subs[1][1])
    && (!event || (subs[2][0] === 'Kommende Veranstaltung' && /\/de\/#aktuelles$/.test(subs[2][1]))) && subs.every((s) => s[2] === '16px'),
    `menu: PRS Academy's links at 16 px (kennenlernen, Lehrplan${event ? ', Kommende Veranstaltung' : ''})`, JSON.stringify(subs));
  const titles = await p.evaluate(() => [...document.querySelectorAll('.card h3, .card .h4')].map((e) => e.textContent.trim()).filter((t) => /Expertise/.test(t)));
  check(titles.includes('Practical Expertise') && titles.includes('Shared Expertise'), 'home: "Practical Expertise", "Shared Expertise"', titles.join(', '));
  const photos = await p.evaluate(() => [...document.querySelectorAll('.tb img')].map((i) => (i.currentSrc || i.src).split('/').pop().slice(0, 10)));
  // the files of the Figma frames (Sanity's file names are Figma's image refs); since 10 Dec, 11:00 UTC the larger files
  // of the same photos (98af207cb7 and d44144f9e9 before)
  check(photos[0] === 'e1d892f6b5' && photos[1] === '048cbc723e', 'home: glacier photo by "Genau in der Methode", the crevasse photo by "Für alle, die Risiken tragen"', photos.join(', '));

  await p.goto(base + '/de/academy/', { waitUntil: 'networkidle' });
  const ac = await p.evaluate(() => {
    const intros = [...document.querySelectorAll('.intro')];
    const first = intros[0], cur = document.querySelector('.topics').previousElementSibling;
    const lists = [...document.querySelectorAll('.topics__list')];
    const text = cur.querySelector('.intro__text');
    return {
      firstBtn: [...first.querySelectorAll('.btn')].filter((e) => e.checkVisibility()).length,
      curBtn: [...cur.querySelectorAll('.btn')].filter((e) => e.checkVisibility()).map((e) => e.getAttribute('href')),
      color: text && getComputedStyle(text).color,
      list: lists.map((u) => [u.children.length, Math.round(u.getBoundingClientRect().left), Math.round(u.getBoundingClientRect().width), getComputedStyle(u).listStyleType,
        // each topic's hairline at the top (a line drawn inside its ::before since 15 Dec, late evening, so the green
        // 1.2 px line can take its place on hover; a border before)
        [...u.children].every((li) => /^rgb\([^)]*\) 0px (1|0\.5)px 0px 0px inset$/.test(getComputedStyle(li, '::before').boxShadow)), getComputedStyle(u, '::after').display]),
      item: lists[0] && Math.round(lists[0].children[0].getBoundingClientRect().height),
    };
  });
  check(ac.firstBtn === 0 && ac.curBtn.length === 1 && /\/de\/curriculum\/$/.test(ac.curBtn[0]) && ac.color === 'rgb(53, 52, 47)',
    'Academy: "Lehrplan ansehen" under "Unser Lehrplan" with its text (in ink since 12 Dec; a red placeholder before), none in the page intro', JSON.stringify(ac));
  check(ac.list.length === 2 && ac.list[0][0] === 10 && ac.list[1][0] === 9 && ac.list[0][1] === 415 && ac.list[1][1] === 735 && ac.list.every((l) => l[2] === 290 && l[3] === 'none' && l[4] && l[5] === 'block') && ac.item === 33,
    'Academy: the 19 topics in two columns of 290 px (415 / 735 px, 10 + 9), each under a hairline, 33 px apart', JSON.stringify([ac.list, ac.item]));

  await p.goto(base + '/de/about/', { waitUntil: 'networkidle' });
  const story = await p.evaluate(() => { const a = document.querySelector('#story .btn'); return a && [a.textContent.trim(), a.getAttribute('href')]; });
  // «Zur PRS Academy» as in Figma since 15 Dec, 19:15 UTC («PRS Academy kennenlernen» before)
  check(story && story[0] === 'Zur PRS Academy' && /\/de\/academy\/$/.test(story[1]), 'About: "Unsere Geschichte" → "Zur PRS Academy"', JSON.stringify(story));

  await p.goto(base + '/de/expertise/', { waitUntil: 'networkidle' });
  // below the client quote since 15 Dec (Figma "Zitat"; below the text of "Unsere Kunden" before); named after where it
  // leads since refinement A5 (the file: "Kundenrezensionen lesen")
  const rev = await p.evaluate(() => { const a = document.querySelector('.quote-block .btn, #kunden .btn'); return a && [a.textContent.trim(), a.getAttribute('href'), a.checkVisibility()]; });
  check(rev && rev[0] === 'Kundenstimmen lesen' && /\/de\/#kunden$/.test(rev[1]) && rev[2], 'Expertise: "Kundenstimmen lesen" → the client quotes on the home page', JSON.stringify(rev));

  await p.goto(base + '/de/team/', { waitUntil: 'networkidle' });
  const team = await p.evaluate(() => [...document.querySelectorAll('.member')].map((m) => ({
    name: getComputedStyle(m.querySelector('.h4')).fontSize,
    mail: !!m.querySelector('.member__lines a[href^="mailto:"][aria-label] svg'),
    word: /E-Mail/.test(m.querySelector('.member__lines').textContent),
  })));
  check(team.length === 12 && team.every((t) => t.name === '18px' && t.mail && !t.word), 'team: names 18 px, an envelope instead of the word "E-Mail"', JSON.stringify(team[0]));

  await p.goto(base + '/de/curriculum/', { waitUntil: 'networkidle' });
  const lbl = await p.evaluate(() => getComputedStyle(document.querySelector('.intro__label')).fontSize);
  check(lbl === '18px', 'Lehrplan: "Unser Lehrplan" 18 px', lbl);

  // search (Figma "Search"; a palette since 10 Dec, proposal 2.1.1): a panel 680 px wide in the middle of the window,
  // 10 % of its height below the bar (90 px at 900, the bar 60 px high); its row 56 px high, the magnifier 30 px in (410), the text 30 px
  // after it (456), the cross 30 px from the right (1014) closes it
  await p.goto(base + '/de/', { waitUntil: 'networkidle' });
  await p.click('[data-search-toggle]');
  await p.waitForTimeout(700);
  const sb = await p.evaluate(() => {
    const r = (s) => document.querySelector(s).getBoundingClientRect();
    const i = document.querySelector('.search input');
    return { w: r('.search').width, left: r('.search').left, h: r('.search .palette__bar').height, top: r('.search .palette__bar').top, icon: Math.round(r('.search .palette__field svg').left),
      text: Math.round(r('.search input').left), x: Math.round(r('.search .palette__close svg').left), ph: i.placeholder, size: getComputedStyle(i).fontSize, focus: document.activeElement === i };
  });
  check(sb.w === 680 && sb.left === 380 && sb.h === 56 && sb.top === 150 && sb.icon === 410 && sb.text === 456 && sb.x === 1014 && sb.ph === 'Website durchsuchen …' && sb.size === '16px' && sb.focus,
    'search: the palette in the middle (680 px; row 56 px; magnifier at 410, "Website durchsuchen …" 16 px at 456, cross at 1014)', JSON.stringify(sb));
  await p.fill('[data-search-input]', 'Solvency');
  await p.waitForTimeout(600);
  const hitsLeft = await p.evaluate(() => [...document.querySelectorAll('.search__results a')].map((a) => Math.round(a.getBoundingClientRect().left)));
  await p.click('[data-search-close]');
  await p.waitForTimeout(600);
  const closed = await p.evaluate(() => !document.querySelector('[data-header]').classList.contains('is-search'));
  check(hitsLeft.length > 0 && hitsLeft.every((x) => x === 456) && closed, 'search: results in line with the text; the cross closes the palette', JSON.stringify({ hitsLeft, closed }));
  await p.close();

  // phone
  p = await page(390, 844, { isMobile: true, hasTouch: true });
  await p.goto(base + '/de/', { waitUntil: 'networkidle' });
  await p.click('[data-menu-toggle]');
  await p.waitForTimeout(800);
  // Figma "Phone Drop-down" (11 Dec): each section's title, 18 px sans, with its chevron; the language and Kontakt at
  // the menu's foot (the sizes: dec11check.cjs)
  const pm = await p.evaluate(() => ({
    groups: [...document.querySelectorAll('.menu__group')].map((g) => {
      const t = g.querySelector('.menu__title');
      return { title: [t.textContent.trim(), getComputedStyle(t).fontSize, getComputedStyle(t).fontFamily.split(',')[0]], shown: t.checkVisibility(),
        chevron: !!g.querySelector(':scope > .links__more')?.checkVisibility() };
    }),
    foot: [...document.querySelectorAll('.menu__foot :is(.lang__label, .menu__contact)')].map((e) => e.textContent.trim()),
  }));
  check(pm.groups.map((c) => c.title[0]).join() === 'Expertise,Über uns' && pm.groups.every((c) => c.title[1] === '18px' && !/SangBleu|Source Serif/.test(c.title[2]) && c.shown && c.chevron)
    && pm.foot.join() === 'Sprache: DE,Kontakt',
    'phone menu: Expertise and Über uns, each title 18 px sans with its chevron; the language and Kontakt at its foot', JSON.stringify(pm));
  // phone search (Figma "iPhone Search"): the bar's search and menu buttons give way to a cross that closes it
  await p.goto(base + '/de/', { waitUntil: 'networkidle' });
  await p.click('[data-search-toggle]');
  await p.waitForTimeout(700);
  const ps = await p.evaluate(() => {
    const vis = (s) => { const e = document.querySelector(s); return !!e && e.checkVisibility() && getComputedStyle(e).display !== 'none'; };
    const r = (s) => document.querySelector(s).getBoundingClientRect();
    return { searchIcon: vis('.icon-search'), cross: vis('.icon-menu .x'), lines: vis('.icon-menu .lines'), label: document.querySelector('[data-menu-toggle]').getAttribute('aria-label'),
      icon: Math.round(r('.search .palette__field svg').left), text: Math.round(r('.search input').left), x: Math.round(r('.search .palette__close svg').left) };
  });
  await p.click('[data-menu-toggle]');
  await p.waitForTimeout(600);
  const pClosed = await p.evaluate(() => { const h = document.querySelector('[data-header]'); return !h.classList.contains('is-search') && !h.classList.contains('is-open'); });
  check(!ps.searchIcon && ps.cross && !ps.lines && ps.label === 'Suche schliessen' && ps.icon === 20 && ps.text === 56 && ps.x === 354 && pClosed,
    'phone search: header cross instead of search and menu, bar at 20 / 56 / 354; the cross closes it', JSON.stringify({ ...ps, pClosed }));
  await p.goto(base + '/de/academy/', { waitUntil: 'networkidle' });
  const pa = await p.evaluate(() => ({
    introBtn: [...document.querySelector('.intro').querySelectorAll('.btn')].filter((e) => e.checkVisibility()).length,
    curVisible: [...document.querySelector('.topics').previousElementSibling.querySelectorAll('.btn, .intro__text')].filter((e) => e.checkVisibility()).length,
    lists: [...document.querySelectorAll('.topics__list')].map((u) => [Math.round(u.getBoundingClientRect().left), Math.round(u.getBoundingClientRect().width), getComputedStyle(u, '::after').display]),
  }));
  check(pa.introBtn === 0 && pa.curVisible === 2 && pa.lists.length === 2 && pa.lists.every((l) => l[0] === 20 && l[1] === 350) && pa.lists[0][2] === 'none' && pa.lists[1][2] === 'block',
    'phone Academy: no button in the page intro; "Unser Lehrplan" with its text and button; the topics in one column under hairlines', JSON.stringify(pa));
  await p.goto(base + '/de/expertise/', { waitUntil: 'networkidle' });
  check(await visible(p, '.quote-block .btn, #kunden .btn') === 1, 'phone Expertise: the reviews button (the quotes are on phones too since 11 Dec)');
  await p.close();

  await b.close();
  console.log(bad ? `${bad} failed` : 'all passed');
})();
