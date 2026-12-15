// Revision of 9 Dec, 00:17 UTC:
// - the upcoming event ("Kommende Veranstaltung") is a white card, 457 px wide (content 397 px, 30 px from the edges;
//   phones 23), its 0.6 px line inside, shadow 0 5 px 30 px at 10 % black; it sits 60 / 90 px from its neighbours on
//   the home page (iPad 60 / 120, phone 40 / 40), 60 / 60 on PRS Academy (phone 40 / 40) and 150 / 60 on Lehrplan
//   (phone 100 / 40), whose last introduction now starts 90 px lower than the card's section (150 before);
// - the desktop footer row is 30 px from each hairline (75 px high with the 14 px LinkedIn logo of 9 Dec, 23:47 UTC;
//   80 px with the 19 px picture before);
// - the back-to-top button is 50 px, 30 px from the right and bottom edges (iPad too; phones 20), shadow 0 0 5 px
//   at 10 %, its chevron 11.9 × 6 px with a 1.6 px line;
// - the testimonials' arrows are 50 px (15 px apart, 30 px below the quotes); the news post's stay 42 px.
// Updated to the revision of 9 Dec, 11:01 UTC (see dec9bcheck.cjs): the card 462 px wide (iPad 454; content 397 px,
// 32.6 px from the sides, iPad 28.6, phones 23.6), the home page's 60 / 90 px on iPads and 40 / 80 px on phones, the
// testimonials' arrows 40 px below the quotes and the news post's arrows 50 px too.
// Updated on 10 Dec: the back-to-top button waits 10 px above the event tab where the tab would reach it (phones);
// that evening the event card of Figma "Kommende Veranstaltung" (below), on the home page too, under "Aktuelles";
// later that evening, on phones, PRS Academy and Lehrplan put it 100 px below the topics and 120 above the enquiry.
// Updated on 11 Dec, evening: the home page's card ends the page 120 px above the offices band (phones 90), and on
// PRS Academy the page's own quotes follow it, 90 px below it (phones 100).
// Updated on 14 Dec, afternoon: on PRS Academy the card is 90 px below the topics and 30 above its section's end, so
// the quotes follow 120 px below it; on Lehrplan 120 px below the courses and nothing below it, the enquiry 180 px
// lower (90 before); on phones Lehrplan's card ends 30 px above its section's end, 150 above the enquiry's label.
// usage: node dec9check.cjs <base url> [screenshot dir]
const { chromium, devices } = require('playwright');
const base = process.argv[2];
const out = process.argv[3];
let bad = 0;
const check = (ok, what, info = '') => { if (!ok) bad++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${what}${info ? ` (${info})` : ''}`); };
const near = (x, y, t = 1) => Math.abs(x - y) <= t;
const sizes = [
  ['desktop', { viewport: { width: 1440, height: 900 } }],
  ['iPad', { viewport: { width: 834, height: 1194 } }],
  ['phone', { ...devices['iPhone 13'] }],
];

(async () => {
  const b = await chromium.launch();
  // the event tab is hidden, except where a test needs it ("tab")
  const open = async (o, path, tab = false) => {
    const ctx = await b.newContext(o);
    await ctx.addInitScript(() => sessionStorage.setItem('prs-intro', '1')); // no logo intro
    const p = await ctx.newPage();
    await p.goto(base + path, { waitUntil: 'networkidle' });
    if (!tab) await p.addStyleTag({ content: '.event-banner { display: none !important; }' });
    return { ctx, p };
  };

  // event card and its section, per page and size (Figma "Kommende Veranstaltung", 10 Dec, evening; on the home page
  // under the title "Aktuelles"): a white card in the hairline frame, no shadow, 396 px wide (iPad 342, phones the
  // column), centred; the label (18/27) 20 px below the top edge and 20 px from the sides, a hairline across the card
  // 20 px below it, 30 px further the format, the title, the text and the date (12/18 semibold labels), 30 px apart
  // (phones 40, 23 px from the sides), 30 px above the bottom edge; one link over the card, to the enquiry
  const spaces = {
    '/de/': { desktop: [60, 120], iPad: [40, 120], phone: [40, 90] },
    // phones: 80 / 20 since Figma 15 Dec, 19:15 UTC, so still 100 px below the topics and above the quotes (0 / 0
    // before, the sections around the card giving that space: 10 Dec, evening; Lehrplan 150 since 14 Dec, afternoon);
    // desktop and iPads: since 14 Dec, afternoon, PRS Academy 90 / 30 (60 / 0 from 12 Dec, night) and Lehrplan 120 / 0
    // (150 / 60 before)
    '/de/academy/': { desktop: [90, 30], iPad: [90, 30], phone: [80, 20] },
    '/de/curriculum/': { desktop: [120, 0], iPad: [120, 0], phone: [100, 30] },
  };
  for (const [path, want] of Object.entries(spaces)) {
    for (const [name, o] of sizes) {
      const { ctx, p } = await open(o, path);
      const r = await p.evaluate(() => {
        const s = document.querySelector('.event-section'), e = s?.querySelector('.event');
        if (!e) return null;
        const r1 = (x) => Math.round(x * 10) / 10;
        // trimmed boxes (the texts' negative margins taken off)
        const T = (el) => { const r = el.getBoundingClientRect(), cs = getComputedStyle(el); return { top: r.top - Math.min(0, parseFloat(cs.marginTop)), bottom: r.bottom + Math.min(0, parseFloat(cs.marginBottom)), left: r.left }; };
        const sr = s.getBoundingClientRect(), er = e.getBoundingClientRect(), label = e.querySelector('.event__label'), body = e.querySelector('.event__body');
        const lt = T(label), br = body.getBoundingClientRect(), items = [...body.children].map(T);
        const range = document.createRange(); range.selectNodeContents(label); const ink = range.getBoundingClientRect(); // the label's text
        const cs = getComputedStyle(e), ls = getComputedStyle(label), link = e.querySelector(':scope > .card-link__a');
        const smalls = [...body.querySelectorAll('.b4')].map((x) => `${getComputedStyle(x).fontSize}/${getComputedStyle(x).lineHeight} ${getComputedStyle(x).fontWeight}`);
        return {
          top: r1(er.top - sr.top), bottom: r1(sr.bottom - er.bottom), width: r1(er.width), centred: r1((er.left - sr.left) - (sr.right - er.right)),
          label: { top: r1(lt.top - er.top), left: r1(ink.left - er.left), font: `${ls.fontSize}/${ls.lineHeight}` },
          line: { below: r1(br.top - lt.bottom), width: r1(br.width), border: getComputedStyle(body).borderTopWidth },
          first: r1(items[0].top - br.top), gaps: items.slice(1).map((x, i) => r1(x.top - items[i].bottom)), left: r1(items[0].left - er.left), end: r1(er.bottom - items.at(-1).bottom),
          smalls, n: items.length, bg: cs.backgroundColor, shadow: cs.boxShadow,
          links: e.querySelectorAll('a').length, cover: link ? JSON.stringify(link.getBoundingClientRect()) === JSON.stringify(er) : false,
          name: link?.getAttribute('aria-label'), href: link?.getAttribute('href'), extra: e.querySelectorAll('.btn, img, .event__media, .event__meta').length,
        };
      });
      if (!r) { console.log(`SKIP  event card on ${path} (${name}): no event on this build (SHOW_ENDED_EVENT=1 keeps an ended one)`); await ctx.close(); continue; }
      const [t, bt] = want[name];
      const vw = o.viewport?.width ?? 390;
      const w = name === 'phone' ? vw - 40 : name === 'iPad' ? 342 : 396, gap = name === 'phone' ? 40 : 30, side = name === 'phone' ? 23 : 20.6;
      check(near(r.top, t) && near(r.bottom, bt), `event ${path} (${name}): card ${t} px below its section's top, ${bt} px above its end`, JSON.stringify({ top: r.top, bottom: r.bottom }));
      check(near(r.width, w, 0.6) && near(r.centred, 0, 1), `event ${path} (${name}): card ${w} px wide, centred`, JSON.stringify({ width: r.width, centred: r.centred }));
      check(r.bg === 'rgb(255, 255, 255)' && /inset/.test(r.shadow) && r.shadow.split(/,(?![^(]*\))/).length === 1, `event ${path} (${name}): white, its line inside, no shadow`, `${r.bg} | ${r.shadow}`);
      check(near(r.label.top, 20.6, 0.8) && near(r.label.left, 20.6, 0.6) && r.label.font === '18px/27px' && near(r.line.below, 20, 0.6) && near(r.line.width, r.width, 0.6) && parseFloat(r.line.border) > 0,
        `event ${path} (${name}): the label 18/27, 20 px from the top and sides; a hairline across the card 20 px below it`, JSON.stringify({ label: r.label, line: r.line }));
      check(near(r.first, 30.6, 0.8) && r.gaps.every((g) => near(g, gap, 0.6)) && near(r.left, side, 0.6) && near(r.end, 30.6, 0.8) && r.smalls.every((x) => x === '12px/18px 600'),
        `event ${path} (${name}): format, title, text and date 30 px below the line, ${gap} px apart, ${side} px from the sides, 30 px above the bottom; the labels 12/18 semibold`,
        JSON.stringify({ first: r.first, gaps: r.gaps, left: r.left, end: r.end, smalls: r.smalls }));
      check(r.links === 1 && r.cover && !r.extra && /^Anfrage stellen: /.test(r.name) && /contact/.test(r.href),
        `event ${path} (${name}): no picture, facts or button; one link over the card ("Anfrage stellen: <title>", refinement A6) to the enquiry`, r.name);
      if (path === '/de/curriculum/') {
        const s2 = await p.evaluate(() => { const n = document.querySelector('.event-section').nextElementSibling; return n && `${n.className.split(' ')[0]} ${getComputedStyle(n).paddingTop}`; });
        const np = name === 'phone' ? '120px' : '180px'; // desktop and iPads 180 since 14 Dec, afternoon (90 before)
        check(s2?.endsWith(np), `curriculum (${name}): the last introduction ${np} below the card's section`, s2);
      }
      if (name === 'phone' && path !== '/de/') {
        // from the topics (their last card on Lehrplan) to the card, and from the card to the enquiry's label (trimmed)
        const g = await p.evaluate(() => {
          const e = document.querySelector('.event'), s = e.closest('section'), er = e.getBoundingClientRect();
          const shown = (n, dir) => { while (n && getComputedStyle(n).display === 'none') n = n[dir]; return n; };
          const prev = shown(s.previousElementSibling, 'previousElementSibling'), next = shown(s.nextElementSibling, 'nextElementSibling');
          const last = Math.max(...[...prev.querySelectorAll('.course, .topics__list li')].map((x) => x.getBoundingClientRect().bottom));
          const r1 = (x) => Math.round(x * 10) / 10;
          // PRS Academy: its quotes follow the card (their line); Lehrplan: the enquiry (its trimmed label)
          if (next.matches('.quotes')) return { above: r1(er.top - last), below: r1(next.querySelector('.line').getBoundingClientRect().top - er.bottom), quotes: true };
          const t = next.querySelector('.intro__label');
          return { above: r1(er.top - last), below: r1(t.getBoundingClientRect().top - parseFloat(getComputedStyle(t).marginTop) - er.bottom) };
        });
        const below = g.quotes ? 100 : 150; // Lehrplan: the card's 30 and the enquiry's 120 (14 Dec, afternoon; 120 before)
        check(near(g.above, 100) && near(g.below, below), `event ${path} (phone): 100 px below the topics, ${below} above ${g.quotes ? 'the quotes' : "the enquiry's label"}`, JSON.stringify(g));
      }
      if (out && name !== 'iPad' && path === '/de/academy/') {
        await p.evaluate(() => document.querySelector('.event-section').scrollIntoView({ behavior: 'instant', block: 'center' }));
        await p.waitForTimeout(300);
        await (await p.$('.event-section')).screenshot({ path: `${out}/event-academy-${name}.png` });
      }
      await ctx.close();
    }
  }

  // desktop footer: the row 30 px from each hairline
  {
    const { ctx, p } = await open(sizes[0][1], '/de/');
    const f = await p.evaluate(() => {
      const row = document.querySelector('.footer__row'), li = row.querySelector('.footer__linkedin svg');
      const rr = row.getBoundingClientRect(), lr = li.getBoundingClientRect();
      const bt = parseFloat(getComputedStyle(row).borderTopWidth), bb = parseFloat(getComputedStyle(row).borderBottomWidth);
      return { h: rr.height, above: lr.top - rr.top - bt, below: rr.bottom - bb - lr.bottom, logo: lr.height };
    });
    check(near(f.h, 75, 0.6) && near(f.above, 29.5, 0.8) && near(f.below, 29.5, 0.8) && f.logo === 14, 'desktop footer: 75 px, the row (LinkedIn logo, 14 px) 30 px from each hairline', JSON.stringify(f));
    await ctx.close();
  }

  // back-to-top: 50 px, 30 px from the right and bottom (iPad too; phones 20), chevron 11.9 × 6, line 1.6 px; where the
  // event tab would reach it (phones, 10 Dec), it waits 10 px above the tab instead. The tab: the banner closed on PRS
  // Academy (the client, 12 Dec; dec9bcheck.cjs)
  for (const [name, o] of sizes) {
    const { ctx, p } = await open(o, '/de/academy/', true);
    const key = await p.evaluate(() => document.querySelector('[data-event-banner]')?.dataset.eventKey);
    if (key) {
      await p.evaluate((k) => localStorage.setItem('prs-event-closed', k), key);
      await p.reload({ waitUntil: 'networkidle' });
    }
    await p.evaluate(() => window.scrollTo({ top: 1500, behavior: 'instant' }));
    await p.waitForTimeout(900);
    const t = await p.evaluate(() => {
      const el = document.querySelector('.to-top'), r = el.getBoundingClientRect(), path = el.querySelector('path'), pr = path.getBoundingClientRect();
      const r1 = (x) => Math.round(x * 100) / 100;
      const tab = document.querySelector('.event-banner.is-in.is-crowded');
      return {
        on: el.classList.contains('is-on'), w: r1(r.width), h: r1(r.height),
        right: r1(document.documentElement.clientWidth - r.right), bottom: r1(window.innerHeight - r.bottom),
        edge: parseFloat(getComputedStyle(el).bottom), clear: tab ? r1(tab.getBoundingClientRect().top - r.bottom) : null,
        shadow: getComputedStyle(el, '::before').boxShadow,
        chev: [r1(pr.left - r.left), r1(pr.top - r.top), r1(pr.width), r1(pr.height)],
        stroke: getComputedStyle(path).strokeWidth, ve: getComputedStyle(path).vectorEffect,
      };
    });
    const e = name === 'phone' ? 20 : 30;
    check(t.on && t.w === 50 && t.h === 50 && near(t.right, e, 0.5) && (t.clear === null ? near(t.bottom, e, 0.5) : t.edge === e),
      `back-to-top (${name}): 50 px, ${e} px from the right and bottom edges`, JSON.stringify({ w: t.w, h: t.h, right: t.right, bottom: t.bottom, edge: t.edge }));
    if (t.clear !== null) check(t.clear >= 9.5 && t.clear < 11.5, `back-to-top (${name}): 10 px above the event tab that would reach it`, JSON.stringify({ clear: t.clear, bottom: t.bottom }));
    check(/rgba\(0, 0, 0, 0\.1\) 0px 0px 5px/.test(t.shadow), `back-to-top (${name}): shadow 0 0 5 px at 10 %`, t.shadow);
    check(near(t.chev[0], 19.05, 0.1) && near(t.chev[1], 21.43, 0.1) && near(t.chev[2], 11.9, 0.1) && near(t.chev[3], 5.95, 0.1) && t.stroke === '1.6px' && t.ve === 'non-scaling-stroke',
      `back-to-top (${name}): chevron as in the file (19.0 / 21.4, 11.9 × 6.0, 1.6 px)`, JSON.stringify({ chev: t.chev, stroke: t.stroke }));
    if (out && name !== 'iPad') await p.screenshot({ path: `${out}/totop-${name}.png`, clip: name === 'phone' ? { x: 230, y: 640, width: 160, height: 204 } : { x: 1240, y: 740, width: 200, height: 160 } });
    await ctx.close();
  }

  // arrows: testimonials 50 px, 15 apart, 30 below the quotes; the news post's 42 px
  {
    const { ctx, p } = await open(sizes[0][1], '/de/');
    const q = await p.evaluate(() => {
      const nav = document.querySelector('.quotes__nav'), a = [...nav.querySelectorAll('.arrow')].map((x) => x.getBoundingClientRect());
      const vp = document.querySelector('.quotes__track').getBoundingClientRect();
      const path = nav.querySelector('path').getBoundingClientRect();
      return { w: a.map((r) => r.width), gap: a[1].left - a[0].right, below: a[0].top - vp.bottom, chev: [path.left - a[0].left, path.top - a[0].top, path.width, path.height].map((x) => Math.round(x * 100) / 100) };
    });
    check(q.w.every((w) => w === 50) && near(q.gap, 15, 0.1) && near(q.below, 40, 0.6), 'testimonials: arrows 50 px, 15 px apart, 40 px below the quotes', JSON.stringify(q));
    check(near(q.chev[0], 21.43, 0.1) && near(q.chev[1], 19.05, 0.1) && near(q.chev[2], 5.95, 0.1) && near(q.chev[3], 11.9, 0.1), 'testimonials: left chevron as in the file (21.4 / 19.0, 6.0 × 11.9)', JSON.stringify(q.chev));
    if (out) {
      await p.evaluate(() => document.querySelector('.quotes__nav').scrollIntoView({ behavior: 'instant', block: 'center' }));
      await p.waitForTimeout(300);
      const r = await p.evaluate(() => { const x = document.querySelector('.quotes__nav').getBoundingClientRect(); return { x: x.left + x.width / 2 - 120, y: x.top - 60, width: 240, height: 140 }; });
      await p.screenshot({ path: `${out}/quotes-arrows.png`, clip: r });
    }
    await p.goto(base + '/de/news/', { waitUntil: 'networkidle' });
    const href = await p.evaluate(() => document.querySelector('.news-tile a')?.getAttribute('href'));
    await p.goto(new URL(href, p.url()).href, { waitUntil: 'networkidle' });
    const n = await p.evaluate(() => [...document.querySelectorAll('.news-more .arrow')].map((x) => x.getBoundingClientRect().width));
    check(n.length === 2 && n.every((w) => w === 50), 'news post: the arrows 50 px (the designer, 9 Dec; 42 in the file)', JSON.stringify(n));
    await ctx.close();
  }

  await b.close();
  console.log(bad ? `${bad} FAILED` : 'all passed');
  process.exit(bad ? 1 : 0);
})();
