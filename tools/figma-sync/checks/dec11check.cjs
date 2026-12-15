// Revision of 11 Dec, 09:20–15:23 UTC:
// - the bar's line a full 1 px in the text colour (0.6 px before);
// - hero ("Scroll Circles", as of 13 Dec, 17:47 UTC): three circles of 7 px, the current picture's white, the others
//   white rings, 10 px apart, the row's foot 60 px above the hero's (phones 30), the text 90 px above it (phones 60),
//   its shadow as in the file (since 13 Dec, 16:03 UTC); the row centred by layout, so its rings stay sharp at 1x;
// - home ("iPad Testimonials", "Phone Testimonials"): the quotes on iPads (two in view, 342 px, 30 apart) and phones
//   (one), 40 px above and below them: the line 80 px below the title, the quote 30 px below the line, the name 40 px
//   below the quote, the green arrows 40 px below the longest name; a swipe turns them; the Academy page keeps its
//   quotes on desktop only (since 12 Dec the row scrolls, a swipe moves it, and lines take no room: the quote 30 px
//   below the line's top);
// - Expertise: "Kundenrezensionen lesen" on phones (and iPads) too, 40 px below the text ("Kundenstimmen lesen" since
//   15 Dec, refinement A5, below the client quote since that day, 40 px below who said it: dec15check.cjs);
// - the menu of iPads and phones ("Phone Drop-down"): the section titles (18/27) 20 px apart, each with a chevron 30 px
//   after it that shows its links 20 px below and 20 px in (16/24, PRS Academy's 30 px further in); 30 px below them
//   the foot between two hairlines: globe, "DE" and chevron (the three languages unroll 20 px below, in line with the
//   globe, the current one green) and Kontakt at the other end; everything closed again when the menu reopens; "Über
//   uns" with Unsere Partner last, there and in the drop-down (14 Dec, 11:04 UTC);
// - news: the post's arrows green, 50 px, 15 px apart (the one that cannot move white with a green chevron, 12 Dec);
//   on phones the card's title
//   30 px below its topic (20 before), the card 10 px taller so the date stays 51 px below the title.
// Updated to the revision of 11 Dec, 17:19–21:44 UTC: the name 30 px below the quote (12/18 no longer trimmed); the
// Academy page's own quotes on every screen; on phones the news card's topic and date take their full 18 px line, the
// title 22 px below the topic's line and the date's line 46.5 px below the title (the letters where they were). Since
// 12 Dec, night (the home titles 80 / 60 on iPads and phones) the quotes' line is 100 px below the title.
// usage: node dec11check.cjs <base url>   (e.g. http://127.0.0.1:8766/PRS)
const { chromium } = require('playwright');
const base = process.argv[2];
let bad = 0;
const check = (ok, what, info = '') => { if (!ok) bad++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${what}${info ? ` (${info})` : ''}`); };
const near = (x, y, t = 1) => Math.abs(x - y) <= t;
const GREEN = 'rgb(94, 138, 104)';
const WHITE = 'rgb(255, 255, 255)';
const SIZES = [['desktop', 1440, 900], ['iPad', 834, 1194], ['phone', 390, 844]];

/** a trimmed text's box as the file draws it (its cap height: the box without the trim margins) */
const TRIM = () => {
  window.__t = (el) => {
    const r = el.getBoundingClientRect(), s = getComputedStyle(el);
    return { top: r.top - parseFloat(s.marginTop), bottom: r.bottom + parseFloat(s.marginBottom), left: r.left, right: r.right };
  };
};

(async () => {
  const b = await chromium.launch();
  for (const [name, w, h] of SIZES) {
    const phone = name === 'phone', desk = name === 'desktop', side = phone ? 20 : 30;
    const ctx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: !desk });
    await ctx.addInitScript(() => sessionStorage.setItem('prs-intro', '1')); // no logo intro
    await ctx.addInitScript(TRIM);
    const p = await ctx.newPage();
    await p.goto(`${base}/de/`, { waitUntil: 'networkidle' });
    await p.waitForTimeout(600);

    const bar = await p.evaluate(() => { const s = getComputedStyle(document.querySelector('.bar')); return `${s.borderBottomWidth} ${s.borderBottomColor}`; });
    check(bar === '1px rgb(53, 52, 47)', `${name}: the bar's line 1 px in the text colour`, bar);
    if (desk) { // "Über uns" in the drop-down and the phone menu (both in every page): Unsere Partner last since 14 Dec, 11:04 UTC
      const about = await p.evaluate(() => ['#drop-about', '#menu-about'].map((s) => [...document.querySelectorAll(`${s} .links a`)].map((a) => a.textContent.trim()).join(' | ')));
      check(about.every((l) => l === 'Unser Team | Aktuelles | Unsere Partner'), `"Über uns": Unser Team, Aktuelles, Unsere Partner, in the drop-down and the phone menu`, about.join(' / '));
    }

    // hero circles, text and button, once they are in place (they rise a second after the picture is whole, hero.ts)
    await p.waitForFunction(() => ['.hero__sub', '.hero__go'].every((s) => { const t = getComputedStyle(document.querySelector(`.hero__slide ${s}`)); return t.opacity === '1' && t.translate === 'none'; }), null, { timeout: 10000 });
    const hero = await p.evaluate(() => {
      const box = document.querySelector('.hero').getBoundingClientRect();
      const dots = [...document.querySelectorAll('.hero__dot')].map((d) => {
        const s = getComputedStyle(d, '::before'), r = d.getBoundingClientRect(), pad = parseFloat(getComputedStyle(d).paddingLeft);
        return { w: parseFloat(s.width), bg: s.backgroundColor, ring: s.boxShadow, left: r.left + pad, mid: r.top + r.height / 2 - box.top };
      });
      const row = document.querySelector('.hero__dots'), rr = row.getBoundingClientRect();
      const sub = window.__t(document.querySelector('.hero__slide .hero__sub')), go = document.querySelector('.hero__slide .hero__go');
      const g = go.getBoundingClientRect(), btn = go.querySelector('.btn').getBoundingClientRect();
      return { dots, h: box.height, foot: box.bottom - btn.bottom, gap: btn.top - sub.bottom, btn: [btn.height, g.height], btnLeft: btn.left - sub.left,
        shadow: getComputedStyle(document.querySelector('.hero__slide .hero__sub')).textShadow,
        rowMid: rr.left + rr.width / 2 - box.left, rowShift: getComputedStyle(row).transform, w: box.width };
    });
    const [d0, d1, d2] = hero.dots;
    check(hero.dots.every((d) => d.w === 7) && d0.bg === WHITE && d1.bg === 'rgba(0, 0, 0, 0)' && d2.bg === 'rgba(0, 0, 0, 0)' && d1.ring === `${WHITE} 0px 0px 0px 1px inset`,
      `${name}: hero circles all 7 px: the current one white, the others white rings`, hero.dots.map((d) => `${d.w} ${d.bg} ${d.ring}`).join(' | '));
    check(near(d1.left - d0.left - 7, 10, 0.6) && near(d2.left - d1.left - 7, 10, 0.6), `${name}: hero circles 10 px apart`);
    // the button (14 Dec, afternoon): 40 px below the text, its foot 40 px above the circles (30 on phones); the text's foot 90 (60) above them before
    check(near(hero.h - (d0.mid + 3.5), phone ? 30 : 60, 0.6) && near(hero.foot, phone ? 67 : 107, 1) && near(hero.gap, 40, 1) && hero.btn.every((x) => near(x, 50, 0.5)) && near(hero.btnLeft, 0, 0.5),
      `${name}: hero circles ${phone ? 30 : 60} px above the bottom, the 50 px button ${phone ? 30 : 40} above them and 40 below the text, in line with it`,
      `${(hero.h - d0.mid - 3.5).toFixed(1)}, ${hero.foot.toFixed(1)}, ${hero.gap.toFixed(1)}, ${hero.btn.join('/')}, ${hero.btnLeft.toFixed(1)}`);
    check(hero.shadow === 'rgb(0, 0, 0) 1px 1px 1px', `${name}: the hero's text with the file's shadow (black, 1 px down and right, 1 px blur)`, hero.shadow);
    // a shift would leave the 51 px row half a pixel off the grid, unrounded, and blur its 1 px rings at 1x
    check(near(hero.rowMid, hero.w / 2, 0.01) && hero.rowShift === 'none', `${name}: hero circles centred by layout, not shifted`, `${hero.rowMid} of ${hero.w}, ${hero.rowShift}`);

    // the quotes on the home page
    const q = await p.evaluate(() => {
      const T = window.__t, sec = document.querySelector('.quotes');
      if (!sec || !sec.checkVisibility()) return null;
      const v = sec.querySelector('.quotes__track').getBoundingClientRect();
      const all = [...sec.querySelectorAll('.quote')], shown = all.filter((x) => { const r = x.getBoundingClientRect(); return r.left >= v.left - 1 && r.right <= v.right + 1; });
      const title = T(document.querySelector('#kunden h2'));
      const line = shown[0].querySelector('.line').getBoundingClientRect(), text = T(shown[0].querySelector('.quote__text')), by = T(shown[0].querySelector('.quote__by'));
      const nav = sec.querySelector('.quotes__nav'), arrows = [...nav.querySelectorAll('.arrow')];
      const longest = Math.max(...all.map((x) => T(x.querySelector('.quote__by')).bottom));
      return {
        n: shown.length, w: shown.map((x) => Math.round(x.getBoundingClientRect().width)), gap: shown.length > 1 ? shown[1].getBoundingClientRect().left - shown[0].getBoundingClientRect().right : 0,
        title: line.top - title.bottom, line: text.top - line.top, text: by.top - text.bottom, arrows: arrows[0].getBoundingClientRect().top - longest,
        // at the start the left arrow cannot move the row: white (with a green chevron); the right one green
        green: arrows.every((a) => a.getBoundingClientRect().width === 50) && arrows[0].getAttribute('aria-disabled') === 'true'
          && getComputedStyle(arrows[0], '::before').backgroundColor === 'rgb(255, 255, 255)' && arrows[1].getAttribute('aria-disabled') === 'false'
          && getComputedStyle(arrows[1], '::before').backgroundColor === 'rgb(94, 138, 104)',
        after: document.querySelector('.clients').getBoundingClientRect().top - nav.getBoundingClientRect().bottom,
      };
    });
    if (desk) check(q?.n === 3, 'desktop: three quotes in view', q?.n);
    else {
      check(q?.n === (phone ? 1 : 2) && (phone ? near(q.w[0], 350, 2) : near(q.w[0], 342, 1) && near(q.gap, 30, 1)),
        `${name}: the quotes shown, ${phone ? 'one 350 px' : 'two of 342 px, 30 apart'}`, q && `${q.n}: ${q.w} / ${q.gap}`);
      // the line 100 px below the title since 12 Dec, night: the home titles 60 px above what follows (40 before)
      check(q && near(q.title, 100, 1) && near(q.line, 30, 1) && near(q.text, 30, 1) && near(q.arrows, 40, 1) && near(q.after, 40, 1) && q.green,
        `${name}: quotes 100 px below the title, the quote 30 px below the line, the name 30 below it, the arrows 40 below the longest name and 40 above the logos (at the start the left one white, the right one green)`,
        q && [q.title, q.line, q.text, q.arrows, q.after].map((x) => x.toFixed(1)).join(' '));
      // the first quote in view, then a finger's swipe to the left over the row (a real touch gesture)
      const by = () => p.evaluate(() => {
        const v = document.querySelector('.quotes__track').getBoundingClientRect();
        return [...document.querySelectorAll('.quotes .quote')].find((x) => x.getBoundingClientRect().left >= v.left - 1)?.querySelector('.quote__by').textContent ?? '';
      });
      const first = await by();
      const at = await p.evaluate(() => {
        const el = document.querySelector('.quotes__track');
        el.scrollIntoView({ block: 'center', behavior: 'instant' });
        const r = el.getBoundingClientRect();
        return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
      });
      const cdp = await ctx.newCDPSession(p), y = Math.round(at.y), x0 = Math.round(at.x + 100);
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: x0, y }] });
      for (let i = 1; i <= 10; i++) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x0 - i * 22, y }] }); await p.waitForTimeout(16); }
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      await p.waitForTimeout(1000);
      const next = await by();
      check(next !== first, `${name}: a swipe to the left brings the next quote`, `${first.split(',')[0]} → ${next.split(',')[0]}`);
    }

    // the menu of iPads and phones
    if (!desk) {
      await p.evaluate(() => scrollTo(0, 0));
      await p.click('[data-menu-toggle]');
      await p.waitForTimeout(800);
      const m = await p.evaluate(() => {
        const T = window.__t, menu = document.querySelector('.menu').getBoundingClientRect();
        const groups = [...document.querySelectorAll('.menu__group')].map((g) => {
          const t = g.querySelector('.menu__title'), ch = g.querySelector(':scope > .links__more svg').getBoundingClientRect();
          return { title: t.textContent.trim(), font: getComputedStyle(t).fontSize, t: T(t), ch: [ch.left, ch.width, ch.height], fold: g.querySelector('.links__fold').getBoundingClientRect().height };
        });
        const foot = document.querySelector('.menu__foot'), fr = foot.getBoundingClientRect(), globe = foot.querySelector('.lang__toggle svg').getBoundingClientRect();
        const person = foot.querySelector('.menu__person svg').getBoundingClientRect();
        return { top: menu.top, bottom: menu.bottom, groups, foot: { top: fr.top, bottom: fr.bottom, line: parseFloat(getComputedStyle(foot).borderTopWidth), person: [person.left, person.width, person.height], globe: [globe.left, globe.top - fr.top, globe.width], contact: foot.querySelector('.menu__contact').getBoundingClientRect().right, label: foot.querySelector('.lang__label').textContent.trim() } };
      });
      const [g0, g1] = m.groups;
      check(m.groups.map((g) => g.title).join() === 'Expertise,Über uns' && m.groups.every((g) => g.font === '18px' && near(g.t.left, side, 0.6) && near(g.ch[0] - g.t.right, 30, 1) && g.ch[1] === 5 && g.ch[2] === 10 && g.fold === 0),
        `${name} menu: Expertise and Über uns (18 px, ${side} px from the edge), each with a 5 × 10 chevron 30 px after it, closed`, JSON.stringify(m.groups.map((g) => [g.title, g.font, g.t.left, +(g.ch[0] - g.t.right).toFixed(1), g.fold])));
      check(near(g0.t.top - m.top, 30, 1) && near(g1.t.top - g0.t.bottom, 20, 1) && near(m.foot.top - g1.t.bottom, 30, 1),
        `${name} menu: 30 px above the first title, the titles 20 px apart, the foot 30 px below`, [g0.t.top - m.top, g1.t.top - g0.t.bottom, m.foot.top - g1.t.bottom].map((x) => x.toFixed(1)).join(' '));
      // the person at the left (Figma "Phone Drop-down", 14 Dec), the language 30 px after it
      check(m.foot.label === 'Sprache: DE' && near(m.foot.person[0], side, 0.6) && m.foot.person[1] === 14 && m.foot.person[2] === 16
        && near(m.foot.globe[0], side + 44, 0.6) && m.foot.globe[2] === 19 && near(m.foot.globe[1], 20 + m.foot.line, 1)
        && near(m.foot.contact, w - side, 1) && near(m.foot.bottom, m.bottom, 0.5) && near(m.foot.bottom - m.foot.top, 59 + 2 * m.foot.line, 0.6),
        `${name} menu: the foot between two hairlines ends the menu: the person ${side} px from the left, globe and DE 30 px after it, 20 px inside, Kontakt ${side} px from the right`, JSON.stringify(m.foot));

      await p.click('.menu__group:first-child > .links__more'); await p.waitForTimeout(600);
      await p.click('.menu .links__parent > .links__more'); await p.waitForTimeout(600);
      const o = await p.evaluate(() => {
        const T = window.__t, g = document.querySelector('.menu__group'), items = [...g.querySelectorAll(':scope > .links__fold > .links > li')];
        // every link in order, PRS Academy's sub-links after it: each one 20 px below the one before
        const all = [...g.querySelectorAll('.links a')].map(T), parent = items.find((li) => li.querySelector('.links__subs'));
        return {
          title: T(g.querySelector('.menu__title')), first: T(items[0].querySelector('a')), apart: all.slice(1).map((a, i) => a.top - all[i].bottom),
          sub: T(parent.querySelector('.links__subs a')), last: all[all.length - 1], next: T(document.querySelectorAll('.menu__title')[1]),
          font: [...new Set([...g.querySelectorAll('.links a')].map((a) => `${getComputedStyle(a).fontSize}/${getComputedStyle(a).lineHeight}`))].join(' '),
          turned: getComputedStyle(g.querySelector(':scope > .links__more svg')).rotate, shown: items.every((li) => getComputedStyle(li).opacity === '1'),
        };
      });
      check(near(o.first.top - o.title.bottom, 20, 1) && near(o.first.left, side + 20, 0.6) && o.apart.every((x) => near(x, 20, 1)) && o.font === '16px/24px'
        && near(o.sub.left, side + 50, 0.6) && near(o.next.top - o.last.bottom, 20, 1) && o.turned === '90deg' && o.shown,
        `${name} menu: a section's links 20 px below its title and 20 px in, 20 px apart (16/24), PRS Academy's 30 px further in; the next title 20 px below`,
        JSON.stringify({ first: +(o.first.top - o.title.bottom).toFixed(1), left: o.first.left, apart: o.apart.map((x) => +x.toFixed(1)), sub: o.sub.left, font: o.font, turned: o.turned }));

      await p.click('.menu__foot .lang__toggle'); await p.waitForTimeout(600);
      const l = await p.evaluate(() => {
        const T = window.__t, f = document.querySelector('.menu__foot'), globe = f.querySelector('.lang__toggle svg').getBoundingClientRect();
        const items = [...f.querySelectorAll('.links a')].map((a) => ({ ...T(a), name: a.textContent.trim(), green: getComputedStyle(a).color === 'rgb(94, 138, 104)', cur: a.hasAttribute('aria-current') }));
        return { items, globe: [globe.left, globe.bottom], bottom: f.getBoundingClientRect().bottom - parseFloat(getComputedStyle(f).borderBottomWidth), toggle: getComputedStyle(f.querySelector('.lang__toggle')).color };
      });
      check(l.items.map((i) => i.name).join() === 'Deutsch,English,Español' && near(l.items[0].left, l.globe[0], 0.6) && near(l.items[0].top - l.globe[1], 20, 1.5)
        && near(l.bottom - l.items[2].bottom, 20, 1.5) && l.items.every((i) => i.green === i.cur) && l.toggle === GREEN,
        `${name} menu: the language unrolls the three languages 20 px below, in line with the globe, the current one green`, JSON.stringify(l.items.map((i) => [i.name, +i.left.toFixed(1), +i.top.toFixed(1)])));

      await p.click('[data-menu-toggle]'); await p.waitForTimeout(600);
      await p.click('[data-menu-toggle]'); await p.waitForTimeout(600);
      const again = await p.evaluate(() => [...document.querySelectorAll('.menu [data-links-more]')].map((x) => x.getAttribute('aria-expanded')));
      check(again.every((x) => x === 'false'), `${name} menu: everything closed again when it reopens`, again.join());
      await p.click('[data-menu-toggle]'); await p.waitForTimeout(400);
    }

    // Expertise: the reviews button; the Academy page's quotes
    await p.goto(`${base}/de/expertise/`, { waitUntil: 'networkidle' });
    // (since 15 Dec below the client quote, 40 px below who said it, on every screen: dec15check.cjs; 40 px below the
    // text before)
    const rb = await p.evaluate(() => {
      const quote = document.querySelector('.quote-block'), btn = (quote ?? document.querySelector('#kunden')).querySelector('.btn');
      if (!btn?.checkVisibility()) return null;
      const r = btn.getBoundingClientRect();
      const above = quote ? quote.querySelector('.b4').getBoundingClientRect().bottom : window.__t(document.querySelector('#kunden .intro__text')).bottom;
      return { gap: r.top - above, h: r.height, href: btn.getAttribute('href'), text: btn.textContent.trim() };
    });
    check(rb && rb.h === 50 && /\/de\/#kunden$/.test(rb.href) && rb.text === 'Kundenstimmen lesen' && near(rb.gap, 40, 1), `${name}: Expertise shows "Kundenstimmen lesen", 40 px below who said the quote`, rb && `${rb.gap.toFixed(1)} ${rb.text} ${rb.href}`);
    await p.goto(`${base}/de/academy/`, { waitUntil: 'networkidle' });
    const aq = await p.evaluate(() => !!document.querySelector('.quotes')?.checkVisibility());
    check(aq, `${name}: the Academy page's quotes shown`);

    // news: the card's topic → title (phones: 22 px below the topic's full line, the date's line 46.5 px below the text
    // above it: the title, since 14 Dec the introduction below it); a post's arrows
    await p.goto(`${base}/de/news/`, { waitUntil: 'networkidle' });
    const card = await p.evaluate(() => {
      const t = document.querySelector('.news-tile'), [kind, title] = t.querySelector('.news-tile__text').children, date = t.querySelector('.news-tile__foot .b4');
      const above = t.querySelector('.news-tile__intro') ?? title;
      return [window.__t(title).top - window.__t(kind).bottom, window.__t(date).top - window.__t(above).bottom];
    });
    check(near(card[0], phone ? 22 : 30, 1) && (!phone || near(card[1], 46.5, 1)), `${name}: news cards: the title ${phone ? 22 : 30} px below the topic${phone ? ', the date 46.5 px below the introduction' : ''}`, card.map((v) => v.toFixed(1)).join(' / '));
    const post = await p.evaluate(() => document.querySelector('.news-grid a')?.href);
    await p.goto(post, { waitUntil: 'networkidle' });
    const na = await p.evaluate(() => {
      const bs = [...document.querySelectorAll('.news-more__nav .arrow')], r = bs.map((x) => x.getBoundingClientRect());
      const state = (x) => [x.getAttribute('aria-disabled'), getComputedStyle(x, '::before').backgroundColor, getComputedStyle(x).color];
      return { w: r.map((x) => x.width), gap: r[1].left - r[0].right, prev: state(bs[0]), next: state(bs[1]) };
    });
    check(na.w.every((x) => x === 50) && near(na.gap, 15, 0.5) && na.next.join() === `false,${GREEN},${WHITE}` && na.prev.join() === `true,${WHITE},${GREEN}`,
      `${name}: a post's arrows 50 px, 15 apart, green with a white chevron (at the start the left one white with a green chevron)`, JSON.stringify(na));
    await ctx.close();
  }
  await b.close();
  console.log(bad ? `${bad} failed` : 'all passed');
  process.exitCode = bad ? 1 : 0;
})();
