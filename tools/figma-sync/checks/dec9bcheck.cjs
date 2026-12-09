// Revision of 9 Dec, 11:01 UTC (v3): what the text gaps (gaps.cjs) do not cover.
// - every button 50 px high with 30 px each side of its label, every round arrow 50 × 50 px (all pages, all sizes);
// - the upcoming event: label, picture and heading 30 px apart (date 20 px above the title), then the text, the facts
//   (a 24 px row, phones 21) and the button, 40 px apart;
// - the event pop-up: 351 px wide (phones too), shadow 5 5 30 px at 10 %, the tab 1 px further in (the label 16 px
//   inside the frame's line, the hairline 1 px short of it), the date 30 px below the hairline, the title 30 px below
//   the date, the button 40 px below the title and 30 px above the bottom edge (the frame's line: 0.6 px in the file,
//   the site's hairline on the page);
// - news tiles: 30 px from the top and bottom of their frames, 26 px from the sides (phones 20), the picture 40 px
//   below the title (phones 30), the date 30, the text 30, the button 40 px below the text; the news page's grid 90 px
//   above the offices band (phones 80); a post's arrows 40 px below the tiles and 90 px above the band (phones 40 / 80);
// - team: the name 20 px above the lines (the cards 9 px inside their rows until 12:49 UTC, now flush: dec9ccheck);
// - curriculum: the title 30 px below the line, its format row (24 px, phones 21) 15 px below it, the text 40 px
//   below the row (30 until 12:49 UTC), the button 40 px below the text;
// - phone menu: the sections 80 px apart, the hairline 20 px below a section's title, the links 40 px below it;
// - contact form: the boxes 40 px apart, the consent box 40 px below the last, the button 40 px below that.
// usage: node dec9bcheck.cjs <base url>
const { chromium, devices } = require('playwright');
const base = process.argv[2];
let bad = 0;
const check = (ok, what, info = '') => { if (!ok) bad++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${what}${info ? ` (${info})` : ''}`); };
const near = (x, y, t = 1) => Math.abs(x - y) <= t;
const sizes = [
  ['desktop', { viewport: { width: 1440, height: 900 } }],
  ['iPad', { viewport: { width: 834, height: 1194 } }],
  ['phone', { ...devices['iPhone 13'] }],
];
// trimmed box of an element: its border box minus negative (trim) margins
const BOX = `window.__box = (el) => { const r = el.getBoundingClientRect(), cs = getComputedStyle(el);
  const t = Math.max(0, -parseFloat(cs.marginTop)), u = Math.max(0, -parseFloat(cs.marginBottom));
  return { top: r.top + scrollY + t, bottom: r.bottom + scrollY - u, left: r.left, right: r.right, w: r.width, h: r.height }; };
  window.__r = (x) => Math.round(x * 10) / 10;`;

(async () => {
  const b = await chromium.launch();
  const open = async (o, path, banner = false) => {
    const ctx = await b.newContext({ ...o, reducedMotion: 'reduce' });
    await ctx.addInitScript(() => sessionStorage.setItem('prs-intro', '1'));
    const p = await ctx.newPage();
    await p.goto(base + path, { waitUntil: 'networkidle' });
    if (!banner) await p.addStyleTag({ content: '.event-banner { display: none !important; }' });
    await p.evaluate(BOX);
    return { ctx, p };
  };
  const news = await (async () => {
    const { ctx, p } = await open(sizes[0][1], '/de/news/');
    const h = await p.evaluate(() => document.querySelector('.news-tile a')?.getAttribute('href'));
    const u = new URL(h, p.url()); await ctx.close();
    return u.pathname.replace(/^\/PRS/, '');
  })();

  // buttons and arrows everywhere
  const pages = ['/de/', '/de/about/', '/de/expertise/', '/de/team/', '/de/academy/', '/de/curriculum/', '/de/contact/', '/de/news/', news, '/de/legal/'];
  for (const [name, o] of sizes) {
    const wrong = [];
    let n = 0, a = 0;
    for (const path of pages) {
      const { ctx, p } = await open(o, path);
      const r = await p.evaluate(() => {
        const vis = (el) => el.checkVisibility({ visibilityProperty: true }) && el.getBoundingClientRect().width > 0;
        const btn = [...document.querySelectorAll('.btn')].filter(vis).map((el) => {
          const r = el.getBoundingClientRect(), cs = getComputedStyle(el);
          return { t: el.textContent.trim().slice(0, 24), h: r.height, pl: cs.paddingLeft, pr: cs.paddingRight };
        });
        const arr = [...document.querySelectorAll('.arrow')].filter((el) => el.getBoundingClientRect().width > 0).map((el) => {
          const r = el.getBoundingClientRect(); return { t: el.getAttribute('aria-label'), w: r.width, h: r.height };
        });
        return { btn, arr };
      });
      n += r.btn.length; a += r.arr.length;
      r.btn.filter((x) => x.h !== 50 || x.pl !== '30px' || x.pr !== '30px').forEach((x) => wrong.push(`${path} «${x.t}» ${x.h} ${x.pl}/${x.pr}`));
      r.arr.filter((x) => x.w !== 50 || x.h !== 50).forEach((x) => wrong.push(`${path} arrow ${x.t} ${x.w}×${x.h}`));
      await ctx.close();
    }
    check(!wrong.length && n > 10, `buttons (${name}): all ${n} buttons 50 px high, 30 px each side; all ${a} round arrows 50 × 50`, wrong.slice(0, 6).join('; '));
  }

  // the upcoming event (PRS Academy)
  for (const [name, o] of sizes) {
    const { ctx, p } = await open(o, '/de/academy/');
    const r = await p.evaluate(() => {
      const e = document.querySelector('.event'), B = window.__box, R = window.__r;
      const label = B(e.querySelector('.event__label')), pic = B(e.querySelector('.event__media')), head = e.querySelector('.event__head');
      const date = B(head.querySelector('.b4')), title = B(head.querySelector('.h4')), text = B(e.querySelector(':scope > .card__text'));
      const meta = B(e.querySelector('.event__meta')), btn = B(e.querySelector(':scope > .btn'));
      return { labelPic: R(pic.top - label.bottom), picDate: R(date.top - pic.bottom), dateTitle: R(title.top - date.bottom),
        titleText: R(text.top - title.bottom), textMeta: R(meta.top - text.bottom), metaBtn: R(btn.top - meta.bottom), metaH: R(meta.h) };
    });
    const mh = name === 'phone' ? 21 : 24;
    check(near(r.labelPic, 30) && near(r.picDate, 30) && near(r.dateTitle, 20) && near(r.titleText, 40) && near(r.textMeta, 40) && near(r.metaBtn, 40) && near(r.metaH, mh, 0.5),
      `event card (${name}): 30 / 30 / 20 px in the heading, then 40 px to the text, the facts (${mh} px) and the button`, JSON.stringify(r));
    await ctx.close();
  }

  // the event pop-up (desktop and phone)
  for (const [name, o] of [sizes[0], sizes[2]]) {
    const { ctx, p } = await open(o, '/de/', true);
    const r = await p.evaluate(() => {
      const el = document.querySelector('.event-banner'); el.hidden = false; el.classList.add('is-in');
      const B = window.__box, R = window.__r, cr = el.getBoundingClientRect(), cs = getComputedStyle(el);
      const tab = el.querySelector('.event-banner__tab'), tr = tab.getBoundingClientRect();
      const label = B(el.querySelector('.event-banner__label')), date = B(el.querySelector('.event-banner__head .b4'));
      const title = B(el.querySelector('.event-banner__head .h4')), btn = el.querySelector('.btn').getBoundingClientRect();
      const bw = parseFloat(cs.borderTopWidth), lw = parseFloat(getComputedStyle(tab).borderBottomWidth);
      return { w: R(cr.width), shadow: cs.boxShadow, bw, labelX: R(label.left - cr.left - bw), lineL: R(tr.left - cr.left - bw), lineR: R(cr.right - bw - tr.right),
        labelTop: R(label.top - scrollY - cr.top - bw), lineBelow: R(tr.bottom - lw - (label.bottom - scrollY)), dateTop: R(date.top - scrollY - tr.bottom),
        dateTitle: R(title.top - date.bottom), titleBtn: R(btn.top + scrollY - title.bottom), btnH: btn.height, bottom: R(cr.bottom - bw - btn.bottom) };
    });
    const w = 351;
    check(near(r.w, w, 0.1) && /rgba\(0, 0, 0, 0\.1\) 5px 5px 30px/.test(r.shadow), `event pop-up (${name}): ${w} px wide, shadow 5 5 30 px at 10 %`, `${r.w} | ${r.shadow}`);
    check(near(r.labelX, 16, 0.3) && near(r.lineL, 1, 0.1) && near(r.lineR, 1, 0.1) && near(r.labelTop, 20, 0.8) && near(r.lineBelow, 20, 0.8),
      `event pop-up (${name}): the tab 1 px further in (label 16 px inside the frame's line, the hairline 1 px short of it)`, JSON.stringify(r));
    check(near(r.dateTop, 30, 0.8) && near(r.dateTitle, 30) && near(r.titleBtn, 40) && r.btnH === 50 && near(r.bottom, 30, 0.3),
      `event pop-up (${name}): date 30 px below the hairline, title 30, button 40 px below and 30 px above the bottom`, JSON.stringify({ dateTop: r.dateTop, dateTitle: r.dateTitle, titleBtn: r.titleBtn, btnH: r.btnH, bottom: r.bottom }));
    await ctx.close();
  }

  // news tiles, the news page's end, a post's arrows and pictures
  for (const [name, o] of [sizes[0], sizes[2]]) {
    const ph = name === 'phone';
    const { ctx, p } = await open(o, '/de/news/');
    const r = await p.evaluate(() => {
      const B = window.__box, R = window.__r, t = document.querySelector('.news-grid .news-tile'), cs = getComputedStyle(t);
      const tr = t.getBoundingClientRect(), title = B(t.querySelector('.h4')), pic = B(t.querySelector('.news-tile__pic'));
      const date = B(t.querySelector('.b4')), text = B(t.querySelector('.news-tile__text')), btn = t.querySelector('.btn').getBoundingClientRect();
      const grid = document.querySelector('.news-grid').getBoundingClientRect(), band = document.querySelector('.offices').getBoundingClientRect();
      const last = [...document.querySelectorAll('.news-grid .news-tile')].pop().getBoundingClientRect();
      return { pad: [cs.paddingTop, cs.paddingLeft, cs.paddingBottom], titleTop: R(title.top - scrollY - tr.top), titlePic: R(pic.top - title.bottom),
        picDate: R(date.top - pic.bottom), dateText: R(text.top - date.bottom), textBtn: R(btn.top + scrollY - text.bottom), end: R(band.top - last.bottom), gridEnd: R(band.top - grid.bottom) };
    });
    check(r.pad.join() === (ph ? '30px,20px,30px' : '30px,26px,30px') && near(r.titleTop, 30) && near(r.titlePic, ph ? 30 : 40) && near(r.picDate, 30) && near(r.dateText, 30) && near(r.textBtn, 40),
      `news tiles (${name}): 30 px from the top and bottom, ${ph ? 20 : 26} px from the sides; picture ${ph ? 30 : 40} px below the title, date 30, text 30, button 40`, JSON.stringify(r));
    check(near(r.end, ph ? 80 : 90, 0.6), `news page (${name}): the last tile ${ph ? 80 : 90} px above the offices band`, JSON.stringify({ end: r.end, gridEnd: r.gridEnd }));
    await p.goto(base + news, { waitUntil: 'networkidle' });
    await p.evaluate(BOX);
    const q = await p.evaluate(() => {
      const R = window.__r, vp = document.querySelector('.news-more__viewport').getBoundingClientRect(), a = document.querySelector('.news-more .arrow').getBoundingClientRect();
      const band = document.querySelector('.offices').getBoundingClientRect();
      const ph = [...document.querySelectorAll('.news-photos > *')].map((x) => x.getBoundingClientRect());
      return { below: R(a.top - vp.bottom), above: R(band.top - a.bottom), photos: ph.slice(1).map((x, i) => R(x.top - ph[i].bottom)) };
    });
    check(near(q.below, 40, 0.6) && near(q.above, ph ? 80 : 90, 0.6) && q.photos.every((g) => near(g, 40, 0.6)),
      `news post (${name}): arrows 40 px below the tiles, ${ph ? 80 : 90} px above the band; pictures 40 px apart`, JSON.stringify(q));
    await ctx.close();
  }

  // team: rows and names
  for (const [name, o] of sizes) {
    const { ctx, p } = await open(o, '/de/team/');
    const r = await p.evaluate(() => {
      const B = window.__box, R = window.__r, m = document.querySelector('.team__grid .member'), mr = m.getBoundingClientRect();
      const photo = m.querySelector('.member__photo').getBoundingClientRect(), name = B(m.querySelector('.h4')), line = B(m.querySelector('.member__lines > p'));
      return { inset: R(photo.top - mr.top), nameLines: R(line.top - name.bottom), pad: getComputedStyle(m).paddingTop };
    });
    const inset = 0; // 9 px on desktop and iPad until 9 Dec, 12:49 UTC
    check(near(r.inset, inset, 0.1) && near(r.nameLines, 20), `team (${name}): the card ${inset} px inside its row, the name 20 px above the lines`, JSON.stringify(r));
    await ctx.close();
  }

  // curriculum cards
  for (const [name, o] of sizes) {
    const { ctx, p } = await open(o, '/de/curriculum/');
    const r = await p.evaluate(() => {
      const B = window.__box, R = window.__r, c = document.querySelector('.course');
      const line = c.querySelector('.line').getBoundingClientRect(), title = B(c.querySelector('.h4')), meta = B(c.querySelector('.course__meta'));
      const text = B(c.querySelector('.card__text')), btn = c.querySelector('.btn').getBoundingClientRect();
      return { lineTitle: R(title.top - scrollY - line.bottom), titleMeta: R(meta.top - title.bottom), metaH: R(meta.h), metaText: R(text.top - meta.bottom), textBtn: R(btn.top + scrollY - text.bottom) };
    });
    const mh = name === 'phone' ? 21 : 24;
    check(near(r.lineTitle, 30, 1) && near(r.titleMeta, 15) && near(r.metaH, mh, 0.1) && near(r.metaText, 40) && near(r.textBtn, 40),
      `curriculum (${name}): title 30 px below the line, the ${mh} px row 15 px below it, text 40, button 40`, JSON.stringify(r));
    await ctx.close();
  }

  // phone menu
  {
    const { ctx, p } = await open(sizes[2][1], '/de/');
    await p.click('[data-menu-toggle]'); await p.waitForTimeout(800);
    const r = await p.evaluate(() => {
      const B = window.__box, R = window.__r, cols = [...document.querySelectorAll('.menu__col')];
      return cols.map((c, i) => {
        const t = B(c.querySelector('.menu__title')), l = c.querySelector('.line').getBoundingClientRect(), first = B(c.querySelector('.menu__links li'));
        const prev = i ? [...cols[i - 1].querySelectorAll('.menu__links li')].pop() : null;
        return { titleLine: R(l.top + scrollY - t.bottom), lineLinks: R(first.top - (l.bottom + scrollY)), apart: prev ? R(t.top - B(prev).bottom) : null };
      });
    });
    check(r.length === 2 && r.every((c) => near(c.titleLine, 20, 1) && near(c.lineLinks, 40, 1)) && near(r[1].apart, 80, 1),
      'phone menu: the sections 80 px apart, the hairline 20 px below the title, the links 40 px below it', JSON.stringify(r));
    await ctx.close();
  }

  // contact form (desktop)
  {
    const { ctx, p } = await open(sizes[0][1], '/de/contact/');
    const r = await p.evaluate(() => {
      const R = window.__r, f = [...document.querySelectorAll('.field__input')].map((x) => x.getBoundingClientRect());
      const box = document.querySelector('.consent input').getBoundingClientRect(), btn = document.querySelector('.form .btn').getBoundingClientRect();
      const rows = [...new Set(f.map((x) => x.top))].map((t) => f.find((x) => x.top === t));
      return { apart: rows.slice(1).map((x, i) => R(x.top - rows[i].bottom)), consent: R(box.top - rows.at(-1).bottom), btn: R(btn.top - box.bottom) };
    });
    check(r.apart.every((g) => near(g, 40, 0.1)) && near(r.consent, 40, 0.1) && near(r.btn, 40, 0.1), 'contact form: boxes 40 px apart, consent 40 px below, button 40 px below that', JSON.stringify(r));
    await ctx.close();
  }

  await b.close();
  console.log(bad ? `${bad} FAILED` : 'all passed');
  process.exit(bad ? 1 : 0);
})();
