// Revision of 9 Dec, 11:01 UTC: what the text gaps (gaps.cjs) do not cover.
// - every button 50 px high with 30 px each side of its label, every round arrow 50 × 50 px (all pages, all sizes);
// - (the upcoming event's card: dec9dcheck.cjs, since the cards without buttons of 9 Dec, 19:08 UTC);
// - the event banner (the client's answers of 12 Dec): open on arrival (on phones folded, as its small tab, until it is
//   tapped: refinement C2, 15 Dec), the Figma "Event Banner" (10 Dec, 21:24 UTC):
//   314 px wide, the label 20 px in, a 16 px cross 20 px from the side, the row 20 px below the top edge and 20 px
//   above a hairline across the frame, the date 30 px below the hairline, the title 40 px below the date, the button
//   40 px below the title and 30 px above the bottom edge, all 20 px from the side; its cross takes it off the page and
//   the next; on PRS Academy it stays as the folded tab (proposals A1.2 and M13): 15 px from the left and bottom edges,
//   52 px high and as wide as its content (the 7 px dot 20 px inside the frame's line, the label 10 px after it, the
//   short dates 12 px after that, the chevron 20 px further on and 20 px from the edge), the file's three soft shadows;
// - (news tiles and a post's arrows: newscheck.cjs, since the tiles of 9 Dec, 13:23 UTC);
// - team: the name 20 px above the lines (the cards 9 px inside their rows until 12:49 UTC, now flush: dec9ccheck);
// - (curriculum cards: dec9dcheck.cjs, since 9 Dec, 19:08 UTC);
// - (the menu of phones and iPads: dec11check.cjs, since Figma "Phone Drop-down" of 11 Dec);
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

  // the upcoming event's card: dec9dcheck.cjs (cards without buttons, 9 Dec, 19:08 UTC)

  // the event banner (desktop and phone; the client's answers of 12 Dec): it comes in open once the visitor scrolls
  // (the Figma "Event Banner"); its cross takes it off this page and the next, except PRS Academy, where it stays as
  // the folded tab (proposals A1.2 and M13), which a click opens again
  const opened = (p) => p.evaluate(() => {
    const B = window.__box, R = window.__r, el = document.querySelector('.event-banner'), cs = getComputedStyle(el), cr = el.getBoundingClientRect();
    const bw = parseFloat(cs.borderTopWidth), body = el.querySelector('.event-banner__body'), br = body.getBoundingClientRect();
    const line = br.top + parseFloat(getComputedStyle(body).borderTopWidth);
    const label = B(el.querySelector('.event-banner__label')), cross = el.querySelector('.event-banner__cross'), x = cross.getBoundingClientRect();
    const date = B(el.querySelector('.event-banner__head .b4')), title = B(el.querySelector('.event-banner__head .h4')), btn = el.querySelector('.btn').getBoundingClientRect();
    return { on: el.classList.contains('is-in'), open: el.querySelector('[data-event-toggle]').getAttribute('aria-expanded'), w: R(cr.width), lineL: R(br.left - cr.left - bw), lineR: R(cr.right - bw - br.right),
      label: R(label.left - cr.left - bw), dot: el.querySelector('.event-banner__dot').getBoundingClientRect().width, caret: getComputedStyle(el.querySelector('.event-banner__caret')).opacity,
      cross: [R(x.width), R(x.height), getComputedStyle(cross).opacity, R(x.top - cr.top - bw), R(cr.right - bw - x.right)], middle: R((label.top - scrollY + label.bottom - scrollY) / 2 - (x.top + x.bottom) / 2),
      rowLine: R(br.top - x.bottom), inset: R(btn.left - cr.left - bw), textInset: R(date.left - cr.left - bw), dateTop: R(date.top - scrollY - line), dateTitle: R(title.top - date.bottom), titleBtn: R(btn.top + scrollY - title.bottom),
      btnH: btn.height, bottom: R(cr.bottom - bw - btn.bottom), toTop: getComputedStyle(document.querySelector('.to-top')).visibility,
      crowded: el.classList.contains('is-crowded') };
  });
  const scrolled = async (p) => {
    await p.evaluate(BOX);
    await p.evaluate(() => window.scrollTo({ top: 1500, behavior: 'instant' }));
    await p.waitForTimeout(400);
  };
  for (const [name, o] of [sizes[0], sizes[2]]) {
    const { ctx, p } = await open(o, '/de/', true);
    if (!(await p.$('.event-banner'))) {
      console.log(`SKIP  event banner (${name}): no event on this build (SHOW_ENDED_EVENT=1 keeps an ended one)`);
      await ctx.close();
      continue;
    }
    await scrolled(p);
    let r = await opened(p);
    const folded = name === 'phone'; // phones: it arrives folded, as its small tab, which a tap opens (refinement C2, 15 Dec)
    if (folded) {
      check(r.on && r.open === 'false', `event banner (${name}): arrives folded once scrolled, as its small tab`, JSON.stringify({ on: r.on, open: r.open, w: r.w }));
      await p.click('[data-event-toggle]');
      await p.waitForTimeout(800);
      r = await opened(p);
    }
    check(r.on && r.open === 'true' && near(r.w, 314, 0.1), `event banner (${name}): open ${folded ? 'once its tab is tapped' : 'on arrival once scrolled'}, 314 px wide`, JSON.stringify({ on: r.on, open: r.open, w: r.w }));
    check(near(r.label, 20, 0.3) && r.dot === 0 && r.caret === '0' && r.cross[0] === 16 && r.cross[1] === 16 && r.cross[2] === '1' && near(r.cross[3], 20, 0.3) && near(r.cross[4], 20, 0.3) && near(r.middle, 0, 0.6) && near(r.rowLine, 20, 0.3),
      `event banner (${name}): the label 20 px in, no dot or chevron, the 16 px cross 20 px below the top edge and 20 px from the side, level with the label, the hairline 20 px below them`, JSON.stringify(r));
    check(near(r.lineL, 0, 0.1) && near(r.lineR, 0, 0.1) && near(r.inset, 20, 0.3) && near(r.textInset, 20, 0.3) && near(r.dateTop, 30, 0.8) && near(r.dateTitle, 40) && near(r.titleBtn, 40) && r.btnH === 50 && near(r.bottom, 30, 0.3),
      `event banner (${name}): the hairline across the frame, the date 30 px below it, the title 40, the button 40 px below and 30 px above the bottom, all 20 px in`, JSON.stringify(r));
    if (r.crowded) check(r.toTop === 'hidden', `event banner (${name}): the back-to-top button waits while the banner is open over it`, r.toTop);
    // the cross: off this page, and not back on the next
    await p.click('[data-event-toggle]');
    await p.waitForTimeout(800);
    const goneHere = await p.evaluate(() => !document.querySelector('.event-banner'));
    await p.goto(base + '/de/about/', { waitUntil: 'networkidle' });
    await scrolled(p);
    const goneNext = await p.evaluate(() => !document.querySelector('.event-banner'));
    check(goneHere && goneNext, `event banner (${name}): the cross takes it off the page, and it stays away on the next one`, JSON.stringify({ goneHere, goneNext }));
    // PRS Academy keeps the folded tab
    await p.goto(base + '/de/academy/', { waitUntil: 'networkidle' });
    await scrolled(p);
    const f = await p.evaluate(() => {
      const R = window.__r, el = document.querySelector('.event-banner');
      if (!el) return null;
      const cs = getComputedStyle(el), cr = el.getBoundingClientRect();
      const bw = parseFloat(cs.borderTopWidth), at = (q) => el.querySelector(q)?.getBoundingClientRect();
      const dot = at('.event-banner__dot'), label = at('.event-banner__label'), when = at('.event-banner__when'), caret = at('.event-banner__caret');
      const before = when?.width ? when : label;
      return { on: el.classList.contains('is-in'), left: R(cr.left), bottom: R(innerHeight - cr.bottom), w: R(cr.width), h: R(cr.height), shadow: cs.boxShadow,
        dot: [R(dot.width), R(dot.height), R(dot.left - cr.left - bw)], label: R(label.left - dot.right), when: when?.width ? R(when.left - label.right) : null,
        caret: R(caret.left - before.right), right: R(cr.right - bw - caret.right),
        sizes: [getComputedStyle(el.querySelector('.event-banner__label')).fontSize, when?.width ? getComputedStyle(el.querySelector('.event-banner__when')).fontSize : null],
        cross: getComputedStyle(el.querySelector('.event-banner__cross')).opacity };
    });
    if (!f) {
      check(false, `event tab (${name}): PRS Academy keeps the closed banner as the small tab`, 'no banner');
      await ctx.close();
      continue;
    }
    // the file's shadows: a 0.5 px ring at 15 % black, 0 3 7.5 px at 4 %, 0 0 20 px at 5 %
    const shadows = (s) => /rgba\(0, 0, 0, 0\.15\) 0px 0px 0px 0\.5px/.test(s) && /rgba\(0, 0, 0, 0\.04\) 0px 3px 7\.5px/.test(s) && /rgba\(0, 0, 0, 0\.05\) 0px 0px 20px/.test(s);
    check(f.on && near(f.left, 15, 0.1) && near(f.bottom, 15, 0.1) && near(f.h, 52, 0.1) && shadows(f.shadow) && f.cross === '0',
      `event tab (${name}, PRS Academy): folded once closed, 15 px from the left and bottom edges, 52 px high, the banner's three soft shadows, no cross`, JSON.stringify({ on: f.on, left: f.left, bottom: f.bottom, h: f.h, shadow: f.shadow, cross: f.cross }));
    const phone = name === 'phone';
    // (the short dates come from the event's start and end in the Studio; without a start there are none)
    const dates = !phone && f.when !== null;
    if (!phone && !dates) console.log('SKIP  event tab (desktop): the dates 12 px after the label (the event has no start in the Studio)');
    check(f.dot[0] === 7 && f.dot[1] === 7 && near(f.dot[2], 20, 0.3) && near(f.label, 10, 0.3) && (dates ? near(f.when, 12, 0.3) && f.sizes[1] === '12px' : f.when === null)
      && f.caret >= 19.7 && f.caret <= 21.3 && near(f.right, 20, 0.3) && f.sizes[0] === '18px',
      `event tab (${name}): as wide as its content: the dot 20 px inside, the label 10 px after it${dates ? ', the dates 12 px after that' : ''}, the chevron 20 px further and 20 px from the edge`, JSON.stringify(f));
    await p.click('[data-event-toggle]');
    await p.waitForTimeout(300);
    r = await opened(p);
    check(r.open === 'true' && near(r.w, 314, 0.1) && r.cross[2] === '1', `event tab (${name}, PRS Academy): a click opens it again to the banner's 314 px`, JSON.stringify({ open: r.open, w: r.w }));
    await ctx.close();
  }

  // news tiles, the news page's end, a post's arrows and pictures: newscheck.cjs (tiles of 9 Dec, 13:23 UTC)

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

  // curriculum cards: dec9dcheck.cjs (9 Dec, 19:08 UTC)

  // the menu of phones and iPads: dec11check.cjs ("Phone Drop-down", 11 Dec)

  // contact form (desktop; since 12 Dec only the file's boxes, no topic to choose: contactcheck.cjs)
  {
    const { ctx, p } = await open(sizes[0][1], '/de/contact/');
    const r = await p.evaluate(() => {
      const R = window.__r, f = [...document.querySelectorAll('.field__input')].map((x) => x.getBoundingClientRect());
      const box = document.querySelector('.consent input').getBoundingClientRect(), btn = document.querySelector('.form .btn').getBoundingClientRect();
      const rows = [...new Set(f.map((x) => x.top))].map((t) => f.find((x) => x.top === t));
      return { apart: rows.slice(1).map((x, i) => R(x.top - rows[i].bottom)), consent: R(box.top - rows.at(-1).bottom), btn: R(btn.top - box.bottom) };
    });
    check(r.apart.length === 3 && r.apart.every((g) => near(g, 40, 0.1)) && near(r.consent, 40, 0.1) && near(r.btn, 40, 0.1),
      'contact form: boxes 40 px apart, consent 40 px below, button 40 px below that', JSON.stringify(r));
    await ctx.close();
  }

  await b.close();
  console.log(bad ? `${bad} FAILED` : 'all passed');
  process.exit(bad ? 1 : 0);
})();
