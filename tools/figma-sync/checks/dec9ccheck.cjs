// Revision of 9 Dec, 12:49 UTC: what the text gaps (gaps.cjs) do not cover.
// - every card at every size: the title 30 px below the card's line; on phones the cards 40 px apart (60 before);
// - where the iPad and phone stack the home page's services, the hairline 40 px below a text and 40 px above the next
//   title;
// - the cards of a row start on one line (desktop; the file centres the Expertise services and Workshop / Seminar
//   vertically, which puts the shorter left card 13.5 px lower: kept aligned);
// - Expertise: a text 30 px above its list (20 until 9 Dec, 23:47 UTC);
// - phone team page: the filter ("Sortierung" since 14 Dec, evening) 140 px below the introduction's text, the portraits 40 px below it;
// - phone Lehrplan: the first topic's card 140 px below the introduction's text (since 10 Dec the bar of the areas'
//   chips and the Grid / List switch, the topics 40 px below it, as on the news page), the event card 100 px below the
//   last topic's card (its line and button until 9 Dec, 19:08 UTC).
// usage: node dec9ccheck.cjs <base url>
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
// trimmed box of an element: its border box minus negative (trim) margins, in page coordinates
const BOX = `window.__box = (el) => { const r = el.getBoundingClientRect(), cs = getComputedStyle(el);
  const t = Math.max(0, -parseFloat(cs.marginTop)), u = Math.max(0, -parseFloat(cs.marginBottom));
  return { top: r.top + scrollY + t, bottom: r.bottom + scrollY - u, left: r.left, right: r.right, h: r.height }; };
  window.__raw = (el) => { const r = el.getBoundingClientRect(); return { top: r.top + scrollY, bottom: r.bottom + scrollY, left: r.left }; };
  window.__r = (x) => Math.round(x * 10) / 10;`;

(async () => {
  const b = await chromium.launch();
  const open = async (o, path) => {
    const ctx = await b.newContext({ ...o, reducedMotion: 'reduce' });
    await ctx.addInitScript(() => sessionStorage.setItem('prs-intro', '1'));
    const p = await ctx.newPage();
    await p.goto(base + path, { waitUntil: 'networkidle' });
    await p.addStyleTag({ content: '.event-banner { display: none !important; }' });
    await p.evaluate(BOX);
    return { ctx, p };
  };

  for (const [name, o] of sizes) {
    for (const path of ['/de/', '/de/about/', '/de/expertise/', '/de/academy/']) {
      const { ctx, p } = await open(o, path);
      const r = await p.evaluate(() => {
        const B = window.__box, W = window.__raw, R = window.__r;
        const out = { lineTitle: [], trio: [], apart: [], rows: [], list: [] };
        for (const grid of document.querySelectorAll('.cards')) {
          const cards = [...grid.querySelectorAll(':scope > .card')].filter((c) => c.offsetParent);
          const trio = grid.classList.contains('trio') && getComputedStyle(grid).display === 'flex';
          cards.forEach((c, i) => {
            const line = W(c.querySelector(':scope > .line')), title = B(c.querySelector(':scope > .h4'));
            if (!trio) out.lineTitle.push(R(title.top - line.bottom));
            else {
              const text = B(c.querySelector(':scope > .card__text'));
              out.trio.push(R(line.top - text.bottom));
              const next = cards[i + 1];
              if (next) out.trio.push(R(B(next.querySelector(':scope > .h4')).top - line.bottom));
            }
            const body = c.querySelector('.card__body');
            if (body) out.list.push(R(B(body.querySelector('.card__list')).top - B(body.querySelector('.card__text')).bottom));
          });
          if (getComputedStyle(grid).display === 'flex' && !trio) {
            for (let i = 1; i < cards.length; i++) {
              const last = [...cards[i - 1].children].filter((e) => e.offsetParent).pop();
              out.apart.push(R(W(cards[i].querySelector(':scope > .line')).top - (last.matches('.btn') ? W(last) : B(last)).bottom));
            }
          }
          if (getComputedStyle(grid).display === 'grid') {
            const tops = {};
            cards.forEach((c) => { const l = W(c.querySelector(':scope > .line')); const k = Math.round(l.top / 50); (tops[k] = tops[k] || []).push(l.top); });
            for (const k in tops) out.rows.push(R(Math.max(...tops[k]) - Math.min(...tops[k])));
          }
        }
        return out;
      });
      const what = `${name} ${path}`;
      check(r.lineTitle.length > 0 || r.trio.length > 0, `${what}: cards found`, JSON.stringify(r));
      if (r.lineTitle.length) check(r.lineTitle.every((g) => near(g, 30)), `${what}: every card's title 30 px below its line`, JSON.stringify(r.lineTitle));
      if (r.trio.length) check(r.trio.every((g) => near(g, 40)), `${what}: the services' hairlines 40 px below a text and above the next title`, JSON.stringify(r.trio));
      if (name === 'phone' && r.apart.length) check(r.apart.every((g) => near(g, 40)), `${what}: the cards 40 px apart`, JSON.stringify(r.apart));
      if (r.rows.length) check(r.rows.every((g) => g < 0.5), `${what}: the cards of a row start on one line`, JSON.stringify(r.rows));
      if (r.list.length) check(r.list.every((g) => near(g, 30)), `${what}: a text 30 px above its list`, JSON.stringify(r.list));
      await ctx.close();
    }
  }

  // phone: team filter and Lehrplan
  {
    const { ctx, p } = await open(sizes[2][1], '/de/team/');
    const r = await p.evaluate(() => {
      const B = window.__box, W = window.__raw, R = window.__r;
      const text = B(document.querySelector('.intro .intro__text')), label = B(document.querySelector('.team-filter__label'));
      const photo = W(document.querySelector('.member__photo'));
      return { filter: R(label.top - text.bottom), photos: R(photo.top - label.bottom), hidden: document.querySelector('[data-team-filter]').hidden };
    });
    check(!r.hidden && near(r.filter, 140) && near(r.photos, 40), 'phone team: the filter 140 px below the introduction, the portraits 40 px below it', JSON.stringify(r));
    await ctx.close();
  }
  {
    const { ctx, p } = await open(sizes[2][1], '/de/curriculum/');
    const r = await p.evaluate(() => {
      const B = window.__box, W = window.__raw, R = window.__r;
      const text = B(document.querySelector('.intro .intro__text')), courses = [...document.querySelectorAll('.course')];
      // the cards' own edges since 9 Dec, 19:08 UTC (the line above the title and the button below the text before);
      // since 10 Dec the bar (chips, Grid / List) takes the first topic's place, the topics 40 px below it
      const bar = W(document.querySelector('.courses__bar')), first = W(courses[0]), last = W(courses.at(-1)), ev = document.querySelector('.event');
      return { bar: R(bar.top - text.bottom), first: R(first.top - bar.bottom), event: ev && R(W(ev).top - last.bottom) };
    });
    check(near(r.bar, 140) && near(r.first, 40) && (r.event === null || near(r.event, 100)),
      `phone Lehrplan: the bar of chips and switch 140 px below the introduction, the first topic 40 px below it, ${r.event === null ? 'no event card on this build' : 'the event card 100 px below the last topic'}`, JSON.stringify(r));
    await ctx.close();
  }

  await b.close();
  console.log(bad ? `${bad} FAILED` : 'all passed');
  process.exit(bad ? 1 : 0);
})();
