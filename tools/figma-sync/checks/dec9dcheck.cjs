// Revision of 9 Dec, 13:37–19:08 UTC: the cards without buttons, the team cards, the iPad and phone spacing.
// - news page and posts: their cards and spacing are checked in newscheck.cjs since the cards of 10 Dec, evening
//   (before: the title, the date 20 px below it and the picture 40 px below that, 30 px from the top and bottom, rows
//   60 px apart, the last card 90 px above the offices band, phones 100); here what it leaves: on desktop a card
//   lifts when pointed at; a post's row of other posts keeps room for a lifted card (the scrolling window reaches
//   40 px above and below the column and 25 px beside it, less than the 30 px between cards so the next one does not
//   peek in; phones 20 px, the screen's edge), its cards equally tall; phones: the post's title and
//   date on the left (the date alone until 12 Dec); neither page scrolls sideways;
// - curriculum cards: white with a line, no shadow, line or button; 30 / 20 px inside; since 10 Dec, evening, the title,
//   the text and the row 40 px apart on every size (12/18 semibold, 5 px apart, semibold separators; before: the row
//   20 px below the title (phones 15), 14/21, 10 px apart); since 12 Dec each card as tall as its own text, at the top
//   of its row (as tall as the tallest before); one link over the card;
// - the event card: no button, one link over it (its design of 10 Dec, evening: dec9check.cjs);
// - team: the title and the country 20 px below the name, 12 px apart (phones too). Since 9 Dec, 23:47 UTC the
//   LinkedIn logo (14 × 14) on the name's right, flush with the card and centred on the name's capitals, and the
//   envelope (17 × 14) 12 px below the country, the cards 440 px tall (before: both on the name's right, the logo
//   15 × 14, 414 px);
// - home on the iPad and phones: the new section spacing; the titles 80 / 60 (12 Dec, night; 60 / 40 before);
// - phones: page introductions' labels on the left (the bar's DE EN ES became the language menu on 9 Dec, 23:47 UTC);
// - the shadows: 10 % of the ink colour (black before), 0 5 30 (phones 0 5 20); the event pop-up 5 5 30, 10 % ink
//   (the news cards' shadow went on 10 Dec, 11:00 UTC; the event banner's soft shadows of 10 Dec, late evening, went
//   on 15 Dec, 22:22 UTC: dec9bcheck.cjs);
// - desktop: hovering a card lifts it 4 px (since 10 Dec; until the client's review of 10 Dec its shadow deepened too;
//   since 15 Dec, evening, its frame turns PRS green as it lifts, 1.2 px since late evening, its title stays:
//   dec15bcheck.cjs);
//   no page scrolls sideways.
// usage: node dec9dcheck.cjs <base url>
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
  window.__raw = (el) => { const r = el.getBoundingClientRect(); return { top: r.top + scrollY, bottom: r.bottom + scrollY, left: r.left, right: r.right, w: r.width, h: r.height }; };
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
  const wide = (p) => p.evaluate(() => document.documentElement.scrollWidth - innerWidth);

  for (const [name, o] of sizes) {
    const phone = name === 'phone', desk = name === 'desktop';

    // ---------------------------------------------------------------- news page
    {
      const { ctx, p } = await open(o, '/de/news/');
      if (desk) {
        // since 10 Dec (M4) the card lifts 4 px; since the client's review of 10 Dec no shadow and its title stays; since
        // 15 Dec, evening (Figma), its frame turns PRS green, 1.2 px since late evening (the client; 1 px before)
        const tile = () => p.evaluate(() => { const t = document.querySelectorAll('.news-grid > .news-tile')[1], cs = getComputedStyle(t); return [cs.boxShadow + ' | ' + getComputedStyle(t, '::after').boxShadow, cs.translate, getComputedStyle(t.querySelector('.h4')).color]; });
        const rest = await tile();
        await p.hover('.news-grid > .news-tile >> nth=1');
        await p.waitForTimeout(450);
        const hov = await tile();
        const green = 'rgb(94, 138, 104) 0px 0px 0px 1.2px inset';
        check(!rest[0].includes(green) && hov[0].includes(green) && rest[1] === 'none' && hov[1] === '0px -4px' && hov[2] === rest[2], 'news desktop: hovering a card lifts it 4 px, its frame turns 1.2 px green, its title stays', JSON.stringify({ rest, hov }));
      }
      check((await wide(p)) <= 0, `news ${name}: no sideways scrolling`);
      await ctx.close();
    }

    // ---------------------------------------------------------------- a post and the row of other posts
    {
      const { ctx, p } = await open(o, '/de/news/frank-is-65/');
      const g = await p.evaluate(() => {
        const W = window.__raw;
        const track = document.querySelector('.news-more__track'), cs = getComputedStyle(track);
        return {
          // the way back (BackLink, at the column's edge since 15 Dec), then the topic, date and reading time, and the title
          align: [...document.querySelectorAll('.news-post__head > .back, .news-post__head .news-post__col > :not([hidden])')].slice(0, 3).map((e) => getComputedStyle(e).textAlign).join(' '),
          pad: [cs.paddingTop, cs.paddingLeft, cs.paddingBottom, cs.paddingRight].map(parseFloat),
          vp: W(track), cards: [...track.querySelectorAll('.news-tile')].map((t) => W(t)),
          gutter: parseFloat(getComputedStyle(document.querySelector('.news-more')).paddingLeft),
        };
      });
      const px = phone ? 20 : 25;
      check(near(g.pad[0], 40, 0.1) && near(g.pad[2], 40, 0.1) && near(g.pad[1], px, 0.1) && near(g.pad[3], px, 0.1)
        && near(g.cards[0].left, g.gutter, 0.6) && near(g.vp.left, g.gutter - px, 0.6),
        `post ${name}: the row's window reaches 40 px above and below the cards and ${px} px beside the column, the first card on the column's edge`,
        JSON.stringify({ pad: g.pad, card: g.cards[0].left, gutter: g.gutter }));
      check(g.cards.every((c) => near(c.h, g.cards[0].h, 0.5)), `post ${name}: the row's cards equally tall`);
      // layout A (14 Dec): the way back, the topic, date and reading time, and the title
      if (phone) check(/^((start|left) ?){3}$/.test(g.align), 'post phone: the way back, the date and the title on the left', g.align);
      check((await wide(p)) <= 0, `post ${name}: no sideways scrolling`);
      await ctx.close();
    }

    // ---------------------------------------------------------------- curriculum cards
    {
      const { ctx, p } = await open(o, '/de/curriculum/');
      const g = await p.evaluate(() => {
        const B = window.__box, W = window.__raw;
        return [...document.querySelectorAll('.course')].map((c) => {
          const cs = getComputedStyle(c), meta = c.querySelector('.course__meta'), mcs = getComputedStyle(meta), sep = getComputedStyle(meta.querySelector('i'));
          const link = c.querySelector(':scope > .card-link__a');
          return {
            box: W(c), title: B(c.querySelector('.h4')), meta: B(meta), text: B(c.querySelector('.card__text')),
            bg: cs.backgroundColor, shadow: cs.boxShadow, size: mcs.fontSize, lh: mcs.lineHeight, weight: mcs.fontWeight, gap: mcs.columnGap, sepW: sep.fontWeight,
            spans: [...meta.querySelectorAll('span')].map((s) => getComputedStyle(s).fontWeight),
            links: c.querySelectorAll('a').length, cover: link ? JSON.stringify(W(link)) === JSON.stringify(W(c)) : false,
            label: link?.getAttribute('aria-label'), href: link?.getAttribute('href'), titleText: c.querySelector('.h4').textContent.trim(),
            extra: c.querySelectorAll('.btn, .line').length,
          };
        });
      });
      check(g.length === 19 && g.every((c) => c.bg === 'rgb(255, 255, 255)' && !/0px 5px 30px/.test(c.shadow) && /inset/.test(c.shadow)),
        `curriculum ${name}: 19 white cards with a line and no shadow`, g[0]?.shadow);
      check(g.every((c) => near(c.title.top - c.box.top, 30.6, 0.8) && near(c.title.left - c.box.left, 20.6, 0.6)
        && near(c.text.top - c.title.bottom, 40, 0.6) && near(c.meta.top - c.text.bottom, 40, 0.6) && near(c.box.bottom - c.meta.bottom, 30.6, 0.8)),
        `curriculum ${name}: the title 30 px from the top and 20 px from the side, the text 40 px below it, the row 40 px below the text and 30 px above the bottom`,
        JSON.stringify({ top: (g[0].title.top - g[0].box.top).toFixed(1), left: (g[0].title.left - g[0].box.left).toFixed(1), text: (g[0].text.top - g[0].title.bottom).toFixed(1), meta: (g[0].meta.top - g[0].text.bottom).toFixed(1), bottom: (g[0].box.bottom - g[0].meta.bottom).toFixed(1) }));
      check(g.every((c) => c.size === '12px' && c.lh === '18px' && c.spans.every((w) => w === '600') && c.gap === '5px' && c.sepW === '600'),
        `curriculum ${name}: the row 12/18 semibold, 5 px apart, semibold separators`, `${g[0].size}/${g[0].lh} ${g[0].gap} ${g[0].sepW}`);
      check(g.every((c) => c.links === 1 && c.cover && c.label === `Anfrage: ${c.titleText}` && /contact/.test(c.href) && !c.extra),
        `curriculum ${name}: no line or button; one link over the card ("Anfrage: <topic>") to the enquiry`, g[0]?.label);
      if (desk) {
        const rows = [];
        g.forEach((c, i) => { (rows[Math.floor(i / 3)] ??= []).push(c); });
        // as Figma "Lehrplan" (827:12065, 12 Dec): each card as tall as its own text, at the top of its row; rows 60 px
        // apart (the file's grid) below the tallest card of the row above
        check(rows.every((r, i) => !i || near(r[0].box.top - Math.max(...rows[i - 1].map((c) => c.box.bottom)), 60, 0.6))
          && rows.every((r) => r.every((c) => near(c.box.top, r[0].box.top, 0.5)))
          && rows.some((r) => r.some((c) => Math.abs(c.box.h - r[0].box.h) > 10)),
          'curriculum desktop: rows 60 px apart, each card as tall as its own text, at the top of its row');
      }
      await ctx.close();
    }

    // (the event card: dec9check.cjs, since its new design of 10 Dec, evening)

    // ---------------------------------------------------------------- team
    {
      const { ctx, p } = await open(o, '/de/team/');
      const g = await p.evaluate(() => {
        const B = window.__box, W = window.__raw;
        return [...document.querySelectorAll('.team__grid .member')].slice(0, 4).map((m) => {
          const name = B(m.querySelector('.member__head .h4'));
          const links = [m.querySelector('.member__head a.member__link'), m.querySelector('.member__lines a.member__link')];
          const lines = [...m.querySelectorAll('.member__lines > p')].map((l) => B(l));
          return {
            box: W(m), name, lines, n: lines.length,
            icons: links.map((a) => a && W(a.querySelector('svg'))),
            kinds: links.map((a) => a && a.getAttribute('href').replace(/^mailto:.*/, 'mailto').replace(/^https:\/\/([a-z]+\.)?linkedin\.com\/.*/, 'linkedin')),
            labels: links.map((a) => a && a.getAttribute('aria-label')),
          };
        });
      });
      const m = g[0], c = (r) => (r.top + r.bottom) / 2;
      check(g.every((x) => x.kinds.join() === 'linkedin,mailto' && x.labels.every(Boolean)), `team ${name}: the LinkedIn logo by the name, the envelope under the country`, m.kinds.join());
      check(g.every((x) => near(x.icons[0].w, 14, 0.2) && near(x.icons[0].h, 14, 0.2) && near(x.icons[1].w, 17, 0.2) && near(x.icons[1].h, 14, 0.2)
        && near(x.icons[0].right, x.box.right, 0.5) && near(c(x.icons[0]), c(x.name), 0.7)
        && near(x.icons[1].left, x.box.left, 0.5) && near(x.icons[1].top - x.lines[1].bottom, 12, 0.6)),
        `team ${name}: logo 14 × 14 on the right of the name and centred on it; envelope 17 × 14, 12 px below the country`,
        JSON.stringify({ sizes: m.icons.map((i) => `${i.w.toFixed(1)}x${i.h.toFixed(1)}`), right: (m.box.right - m.icons[0].right).toFixed(1), centre: (c(m.icons[0]) - c(m.name)).toFixed(2), below: (m.icons[1].top - m.lines[1].bottom).toFixed(1) }));
      check(g.every((x) => x.n === 2 && near(x.lines[0].top - x.name.bottom, 20, 0.6) && near(x.lines[1].top - x.lines[0].bottom, 12, 0.6)),
        `team ${name}: the title 20 px below the name, the country 12 px below the title`,
        JSON.stringify({ a: (m.lines[0].top - m.name.bottom).toFixed(1), b: (m.lines[1].top - m.lines[0].bottom).toFixed(1) }));
      if (desk) check(g.every((x) => near(x.box.h, 440, 1)), 'team desktop: cards 440 px tall (414 until 9 Dec, 23:47 UTC)', m.box.h.toFixed(1));
      await ctx.close();
    }

    // ---------------------------------------------------------------- home spacing (iPad and phone; since 10 Dec,
    // evening, the event's card under the title "Aktuelles" at the end, while there is an event; the titles 80 / 60
    // since 12 Dec, night, 60 / 40 before)
    if (!desk) {
      const { ctx, p } = await open(o, '/de/');
      const s = await p.evaluate(() => {
        const pad = (el) => { const cs = getComputedStyle(el); return [parseFloat(cs.paddingTop), parseFloat(cs.paddingBottom)]; };
        const intros = [...document.querySelectorAll('main .intro')], tbs = [...document.querySelectorAll('main .tb')];
        const cards = [...document.querySelectorAll('main .cards-section')];
        return {
          intro: pad(intros[0]), stats: pad(document.querySelector('main .stats')), titles: [...document.querySelectorAll('main .title-block')].map(pad),
          services: pad(intros[1]), method: pad(tbs[0]), trio: pad(cards[0]), duo: pad(cards[1]), audience: pad(tbs[1]),
          clients: pad(document.querySelector('main .clients')), event: document.querySelector('main .event-section') && pad(document.querySelector('main .event-section')),
        };
      });
      const want = name === 'iPad'
        ? { intro: [120, 80], stats: [80, 80], services: [40, 40], method: [40, 40], trio: [40, 80], duo: [40, 40], audience: [40, 80], clients: [40, 90], event: [40, 120] }
        : { intro: [100, 80], stats: [80, 80], services: [40, 40], method: [40, 40], trio: [40, 80], duo: [40, 40], audience: [40, 80], clients: [40, 80], event: [40, 90] };
      const t = [80, 60], titles = s.event ? 4 : 3;
      // the page's last section 120 px above the offices band (phones 90; 11 Dec, evening): the event's, or without one
      // the logos'
      if (!s.event) { want.clients[1] = want.event[1]; delete want.event; }
      const wrong = Object.entries(want).filter(([k, v]) => s[k][0] !== v[0] || s[k][1] !== v[1]).map(([k]) => `${k} ${s[k].join('/')}`);
      check(!wrong.length, `home ${name}: sections ${Object.entries(want).map(([k, v]) => `${k} ${v.join('/')}`).join(', ')}`, wrong.join('; '));
      check(s.titles.length === titles && s.titles.every((x) => x[0] === t[0] && x[1] === t[1]), `home ${name}: the ${titles} titles ${t.join(' / ')} px`, s.titles.map((x) => x.join('/')).join(' '));
      await ctx.close();
    }

    // ---------------------------------------------------------------- phone: the labels
    if (phone) {
      const off = [];
      for (const path of ['/de/', '/de/about/', '/de/expertise/', '/de/team/', '/de/academy/', '/de/curriculum/', '/de/contact/', '/de/news/']) {
        const { ctx: c2, p: q } = await open(o, path);
        const a = await q.evaluate(() => [...document.querySelectorAll('.intro__label')].filter((e) => e.offsetParent).map((e) => getComputedStyle(e).textAlign));
        if (!a.length || a.some((x) => !/^(start|left)$/.test(x))) off.push(`${path} ${a.join(',')}`);
        if ((await wide(q)) > 0) off.push(`${path} scrolls sideways`);
        await c2.close();
      }
      check(!off.length, 'phone: the introductions\' labels on the left on every page, nothing scrolls sideways', off.join('; '));
    }
  }
  await b.close();
  console.log(bad ? `${bad} FAILED` : 'ALL PASS');
  process.exit(bad ? 1 : 0);
})();
