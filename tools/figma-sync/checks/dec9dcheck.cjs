// Revision of 9 Dec, 13:37–19:08 UTC: the cards without buttons, the team cards, the iPad and phone spacing.
// - news page: white cards (0.6 px line; since 10 Dec, 11:00 UTC no shadow, the title, the date 20 px below it and the
//   picture 40 px below that, 30 px from the top and bottom; before: the 0 5 30 shadow, the date, picture and title
//   40 px apart, 40 px from the top and bottom, phones 30), 20 px from the sides; three / two / one per row, 30 px
//   apart, the rows 60 px apart, the pictures of a row on one line;
//   phones: the first card 160 px below the introduction's text (since 10 Dec the topic chips there, the cards 40 px
//   below them), 100 px above the offices band (90 on desktop / iPad);
//   no line, text or button: one link over the whole card, named after the post's title;
// - a post: the row of other posts keeps room for a lifted card's shadow (the scrolling window reaches 40 px beyond
//   the column, phones 20 px, the screen's edge); the arrows 40 px below the cards (phones 60); phones: the title 40 px
//   below the bar, the date on the left; no sideways scrolling of the page;
// - curriculum cards: white with a line, no shadow, line or button; 30 / 20 px inside; title, 20 px (phones 15), the
//   row (14/21 semibold, 10 px apart; phones 5 px apart on regular separators, 21 px high), 40 px, the text; one link
//   over the card;
// - the event card: no button, one link over it; the label 20/28 on every size; the facts 10 px apart (phones too);
// - team: the title and the country 20 px below the name, 12 px apart (phones too). Since 9 Dec, 23:47 UTC the
//   LinkedIn logo (14 × 14) on the name's right, flush with the card and centred on the name's capitals, and the
//   envelope (17 × 14) 12 px below the country, the cards 440 px tall (before: both on the name's right, the logo
//   15 × 14, 414 px);
// - home on the iPad and phones: the new section spacing; the titles 60 / 20 (iPad) and 40 / 20 (phones);
// - phones: page introductions' labels on the left (the bar's DE EN ES became the language menu on 9 Dec, 23:47 UTC);
// - the shadows: 10 % of the ink colour (black before), 0 5 30 (phones 0 5 20); the event pop-up 5 5 30, 10 % ink
//   (the news cards' shadow went on 10 Dec, 11:00 UTC);
// - desktop: hovering a card lifts it 4 px (since 10 Dec; until the client's review of 10 Dec its shadow deepened too);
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
    const inX = phone ? 20.6 : 19.6, inY = 30.6;

    // ---------------------------------------------------------------- news page
    {
      const { ctx, p } = await open(o, '/de/news/');
      const g = await p.evaluate(() => {
        const B = window.__box, W = window.__raw, R = window.__r;
        const tiles = [...document.querySelectorAll('.news-grid > .news-tile')].map((t) => {
          const box = W(t), cs = getComputedStyle(t), a = [...t.querySelectorAll('a')];
          const link = t.querySelector(':scope > .card-link__a');
          return {
            box, date: B(t.querySelector('.b4')), pic: W(t.querySelector('.news-tile__pic')), title: B(t.querySelector('.h4')),
            titleText: t.querySelector('.h4').textContent.trim(), bg: cs.backgroundColor, shadow: cs.boxShadow,
            links: a.length, label: link?.getAttribute('aria-label'), cover: link ? JSON.stringify(W(link)) === JSON.stringify(box) : false,
            extra: t.querySelectorAll('.btn, .line, .news-tile__text').length,
          };
        });
        const intro = B(document.querySelector('.intro .intro__text')), band = W(document.querySelector('.offices'));
        // the chips themselves (on phones their row has room above and below for the focus ring)
        const c = [...document.querySelectorAll('.news-list__chips .chip')].map(W), chips = { top: Math.min(...c.map((x) => x.top)), bottom: Math.max(...c.map((x) => x.bottom)) };
        return { tiles, intro, band, chips, n: tiles.length };
      });
      const t = g.tiles, perRow = desk ? 3 : name === 'iPad' ? 2 : 1;
      const w = desk ? (1250 - 60) / 3 : name === 'iPad' ? (834 - 120 - 30) / 2 : 390 - 40;
      check(t.length > 3 && t.every((x) => near(x.box.w, w, 0.6)), `news ${name}: ${perRow} per row, ${w.toFixed(1)} px wide`, t.slice(0, 3).map((x) => x.box.w.toFixed(1)).join(' '));
      check(t.every((x) => x.bg === 'rgb(255, 255, 255)' && /inset/.test(x.shadow) && x.shadow.match(/px/g).length === 4), `news ${name}: white cards with a line and no shadow`, t[0].shadow);
      check(t.every((x) => near(x.title.top - x.box.top, inY, 0.8) && near(x.title.left - x.box.left, inX, 0.6) && near(x.pic.left - x.box.left, inX, 0.6)
        && near(x.box.right - x.pic.right, inX, 0.6) && near(x.date.top - x.title.bottom, 20) && x.pic.top - x.date.bottom > 39 && near(x.box.bottom - x.pic.bottom, inY, 0.8)),
        `news ${name}: the title ${inY} px from the top, the date 20 px below it, the picture 40 px or more below that and ${inY} px from the bottom, ${inX} px from the sides`,
        JSON.stringify({ top: (t[0].title.top - t[0].box.top).toFixed(1), left: (t[0].title.left - t[0].box.left).toFixed(1), titleDate: (t[0].date.top - t[0].title.bottom).toFixed(1), datePic: (t[0].pic.top - t[0].date.bottom).toFixed(1), bottom: (t[0].box.bottom - t[0].pic.bottom).toFixed(1) }));
      const rows = [];
      t.forEach((x, i) => { (rows[Math.floor(i / perRow)] ??= []).push(x); });
      const full = rows.filter((r) => r.length === perRow);
      check(full.every((r) => r.every((x) => near(x.box.h, r[0].box.h, 0.5) && near(x.box.top, r[0].box.top, 0.5) && near(x.pic.top, r[0].pic.top, 0.5)))
        && full.every((r) => near(Math.min(...r.map((x) => x.pic.top - x.date.bottom)), 40)),
        `news ${name}: the cards of a row as tall as the tallest, their pictures on one line, 40 px below the lowest date`);
      check(rows.every((r) => r.every((x, i) => !i || near(x.box.left - r[i - 1].box.right, 30, 0.6)))
        && rows.every((r, i) => !i || near(r[0].box.top - rows[i - 1][0].box.bottom, 60, 0.6)),
        `news ${name}: 30 px between the cards, 60 px between the rows`,
        rows.length > 1 ? (rows[1][0].box.top - rows[0][0].box.bottom).toFixed(1) : '');
      // (the topic chips, proposal 5.1.5 of 10 Dec, where the cards began; the cards 40 px below them)
      const last = t.at(-1).box.bottom, first = t[0].box.top;
      check(near(g.band.top - last, phone ? 100 : 90, 0.6) && near(g.chips.top - g.intro.bottom, phone ? 160 : 180, 1) && near(first - g.chips.bottom, 40, 1),
        `news ${name}: the topic chips ${phone ? 160 : 180} px below the introduction's text, the first card 40 px below them, the last ${phone ? 100 : 90} px above the offices band`,
        JSON.stringify({ chips: (g.chips.top - g.intro.bottom).toFixed(1), first: (first - g.chips.bottom).toFixed(1), last: (g.band.top - last).toFixed(1) }));
      check(t.every((x) => x.links === 1 && x.cover && x.label === x.titleText && !x.extra),
        `news ${name}: no line, text or button; one link over the whole card, named after the title`);
      if (desk) {
        // since 10 Dec (M4) the card lifts 4 px; since the client's review of 10 Dec its frame (no shadow) and title stay
        const tile = () => p.evaluate(() => { const t = document.querySelectorAll('.news-grid > .news-tile')[1], cs = getComputedStyle(t); return [cs.boxShadow, cs.translate, getComputedStyle(t.querySelector('.h4')).color]; });
        const rest = await tile();
        await p.hover('.news-grid > .news-tile >> nth=1');
        await p.waitForTimeout(450);
        const hov = await tile();
        check(hov[0] === rest[0] && rest[1] === 'none' && hov[1] === '0px -4px' && hov[2] === rest[2], 'news desktop: hovering a card lifts it 4 px; its frame and title stay', JSON.stringify({ rest, hov }));
      }
      check((await wide(p)) <= 0, `news ${name}: no sideways scrolling`);
      await ctx.close();
    }

    // ---------------------------------------------------------------- a post and the row of other posts
    {
      const { ctx, p } = await open(o, '/de/news/frank-is-65/');
      const g = await p.evaluate(() => {
        const B = window.__box, W = window.__raw;
        const track = document.querySelector('.news-more__track'), cs = getComputedStyle(track);
        const cards = [...track.querySelectorAll('.news-tile')].map((t) => W(t));
        const arrow = W(document.querySelector('.news-more__nav .arrow')), band = W(document.querySelector('.offices'));
        const head = document.querySelector('.site-header, header');
        return {
          title: B(document.querySelector('.news-post__head .h1')), bar: W(document.querySelector('.bar') ?? head),
          align: getComputedStyle(document.querySelector('.news-post .intro__label')).textAlign,
          pad: [cs.paddingTop, cs.paddingLeft, cs.paddingBottom, cs.paddingRight].map(parseFloat),
          vp: W(track), cards, arrow, band, col: W(document.querySelector('.news-more')),
          gutter: parseFloat(getComputedStyle(document.querySelector('.news-more')).paddingLeft),
        };
      });
      const px = phone ? 20 : 40;
      check(near(g.pad[0], 40, 0.1) && near(g.pad[2], 40, 0.1) && near(g.pad[1], px, 0.1) && near(g.pad[3], px, 0.1)
        && near(g.cards[0].left, g.gutter, 0.6) && near(g.vp.left, g.gutter - px, 0.6),
        `post ${name}: the row's window reaches 40 px above and below the cards and ${px} px beside the column, the first card on the column's edge`,
        JSON.stringify({ pad: g.pad, card: g.cards[0].left, gutter: g.gutter }));
      check(g.cards.every((c) => near(c.h, g.cards[0].h, 0.5)), `post ${name}: the row's cards equally tall`);
      const cardsBottom = Math.max(...g.cards.map((c) => c.bottom));
      check(near(g.arrow.top - cardsBottom, phone ? 60 : 40, 0.6) && near(g.band.top - g.arrow.bottom, phone ? 80 : 90, 0.6),
        `post ${name}: the arrows ${phone ? 60 : 40} px below the cards, ${phone ? 80 : 90} px above the offices band`,
        JSON.stringify({ above: (g.arrow.top - cardsBottom).toFixed(1), below: (g.band.top - g.arrow.bottom).toFixed(1) }));
      if (phone) {
        check(near(g.title.top - g.bar.bottom, 40, 1), 'post phone: the title 40 px below the bar', (g.title.top - g.bar.bottom).toFixed(1));
        check(/^(start|left)$/.test(g.align), 'post phone: the date on the left', g.align);
      }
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
            box: W(c), title: B(c.querySelector('.h4')), metaT: B(meta), metaW: W(meta), text: B(c.querySelector('.card__text')),
            bg: cs.backgroundColor, shadow: cs.boxShadow, size: mcs.fontSize, weight: mcs.fontWeight, gap: mcs.columnGap, sepW: sep.fontWeight,
            spans: [...meta.querySelectorAll('span')].map((s) => getComputedStyle(s).fontWeight),
            links: c.querySelectorAll('a').length, cover: link ? JSON.stringify(W(link)) === JSON.stringify(W(c)) : false,
            label: link?.getAttribute('aria-label'), href: link?.getAttribute('href'), titleText: c.querySelector('.h4').textContent.trim(),
            extra: c.querySelectorAll('.btn, .line').length,
          };
        });
      });
      const m = (c) => (phone ? c.metaW : c.metaT);
      check(g.length === 19 && g.every((c) => c.bg === 'rgb(255, 255, 255)' && !/0px 5px 30px/.test(c.shadow) && /inset/.test(c.shadow)),
        `curriculum ${name}: 19 white cards with a line and no shadow`, g[0]?.shadow);
      check(g.every((c) => near(c.title.top - c.box.top, 30.6, 0.8) && near(c.title.left - c.box.left, 20.6, 0.6)
        && near(m(c).top - c.title.bottom, phone ? 15 : 20, 0.6) && near(c.text.top - m(c).bottom, 40, 0.6)),
        `curriculum ${name}: the title 30 px from the top and 20 px from the side, the row ${phone ? 15 : 20} px below it, the text 40 px below the row`,
        JSON.stringify({ top: (g[0].title.top - g[0].box.top).toFixed(1), left: (g[0].title.left - g[0].box.left).toFixed(1), meta: (m(g[0]).top - g[0].title.bottom).toFixed(1), text: (g[0].text.top - m(g[0]).bottom).toFixed(1) }));
      check(g.every((c) => c.size === '14px' && c.spans.every((w) => w === '600') && c.gap === (phone ? '5px' : '10px') && c.sepW === (phone ? '400' : '600')
        && (!phone || near(c.metaW.h, 21, 0.1))),
        `curriculum ${name}: the row 14/21 semibold, ${phone ? '5 px apart, regular separators, 21 px high' : '10 px apart, semibold separators'}`, `${g[0].gap} ${g[0].sepW}`);
      check(g.every((c) => c.links === 1 && c.cover && c.label === `Anfrage: ${c.titleText}` && /contact/.test(c.href) && !c.extra),
        `curriculum ${name}: no line or button; one link over the card ("Anfrage: <topic>") to the enquiry`, g[0]?.label);
      if (desk) {
        const rows = [];
        g.forEach((c, i) => { (rows[Math.floor(i / 3)] ??= []).push(c); });
        check(rows.every((r, i) => !i || near(r[0].box.top - Math.max(...rows[i - 1].map((c) => c.box.bottom)), 60, 0.6))
          && rows.every((r) => near(Math.min(...r.map((c) => c.box.bottom - c.text.bottom)), 30.6, 0.8)),
          'curriculum desktop: rows 60 px apart, the longest text 30 px above its card\'s bottom');
      }
      await ctx.close();
    }

    // ---------------------------------------------------------------- the event card (academy, curriculum; on the home
    // page a tile among the news since 10 Dec: review3check)
    for (const path of ['/de/academy/', '/de/curriculum/']) {
      const { ctx, p } = await open(o, path);
      const e = await p.evaluate(() => {
        const B = window.__box, W = window.__raw, ev = document.querySelector('.event');
        const label = ev.querySelector('.event__label'), meta = ev.querySelector('.event__meta'), link = ev.querySelector(':scope > .card-link__a');
        const head = ev.querySelector('.event__head');
        return {
          box: W(ev), label: B(label), size: getComputedStyle(label).fontSize, lh: getComputedStyle(label).lineHeight, shadow: getComputedStyle(ev).boxShadow,
          pic: W(ev.querySelector('.event__media')), date: B(head.querySelector('.b4')), title: B(head.querySelector('.h4')),
          text: B(ev.querySelector('.card__text')), meta: B(meta), gap: getComputedStyle(meta).columnGap,
          seps: [...meta.querySelectorAll('i')].map((i) => getComputedStyle(i).fontWeight),
          links: ev.querySelectorAll('a').length, cover: link ? JSON.stringify(W(link)) === JSON.stringify(W(ev)) : false,
          label2: link?.getAttribute('aria-label'), href: link?.getAttribute('href'), btn: ev.querySelectorAll('.btn').length,
        };
      });
      check(e.size === '20px' && e.lh === '28px', `event ${name} ${path}: the label 20/28`, `${e.size}/${e.lh}`);
      check(e.shadow.includes(`rgba(53, 52, 47, 0.1) 0px 5px ${phone ? 20 : 30}px`), `event ${name} ${path}: the shadow 0 5 ${phone ? 20 : 30}, 10 % ink`, e.shadow);
      check(near(e.pic.top - e.label.bottom, 40, 0.6) && near(e.date.top - e.pic.bottom, 40, 0.6) && near(e.title.top - e.date.bottom, 20, 0.6)
        && near(e.text.top - e.title.bottom, 40, 0.6) && near(e.meta.top - e.text.bottom, 40, 0.6) && near(e.box.bottom - e.meta.bottom, 30.6, 0.8),
        `event ${name} ${path}: label, picture, date (title 20 px below), text and facts 40 px apart, 30 px above the bottom`,
        JSON.stringify({ a: (e.pic.top - e.label.bottom).toFixed(1), b: (e.date.top - e.pic.bottom).toFixed(1), c: (e.title.top - e.date.bottom).toFixed(1), d: (e.text.top - e.title.bottom).toFixed(1), e: (e.meta.top - e.text.bottom).toFixed(1), f: (e.box.bottom - e.meta.bottom).toFixed(1) }));
      check(e.gap === '10px' && e.seps.every((w) => w === '600'), `event ${name} ${path}: the facts 10 px apart, semibold separators`, `${e.gap} ${e.seps.join(',')}`);
      check(e.links === 1 && e.cover && !e.btn && /^Mehr erfahren: /.test(e.label2) && /contact/.test(e.href),
        `event ${name} ${path}: no button; one link over the card ("Mehr erfahren: <title>") to the enquiry`, e.label2);
      await ctx.close();
    }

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
            kinds: links.map((a) => a && a.getAttribute('href').replace(/^mailto:.*/, 'mailto').replace(/^https:\/\/www\.linkedin\.com\/.*/, 'linkedin')),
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

    // ---------------------------------------------------------------- the event tab's shadow
    {
      const ctx = await b.newContext({ ...o, reducedMotion: 'reduce' });
      await ctx.addInitScript(() => sessionStorage.setItem('prs-intro', '1'));
      const p = await ctx.newPage();
      await p.goto(base + '/de/', { waitUntil: 'networkidle' });
      const sh = await p.evaluate(() => { const el = document.querySelector('.event-banner'); return el && getComputedStyle(el).boxShadow; });
      check(sh === null || sh.includes('rgba(53, 52, 47, 0.1) 5px 5px 30px'), `event tab ${name}: shadow 5 5 30, 10 % ink`, String(sh));
      await ctx.close();
    }

    // ---------------------------------------------------------------- home spacing (iPad and phone; since 10 Dec the
    // news row in the event section's place, with its spacing)
    if (!desk) {
      const { ctx, p } = await open(o, '/de/');
      const s = await p.evaluate(() => {
        const pad = (el) => { const cs = getComputedStyle(el); return [parseFloat(cs.paddingTop), parseFloat(cs.paddingBottom)]; };
        const intros = [...document.querySelectorAll('main .intro')], tbs = [...document.querySelectorAll('main .tb')];
        const cards = [...document.querySelectorAll('main .cards-section')];
        return {
          intro: pad(intros[0]), stats: pad(document.querySelector('main .stats')), titles: [...document.querySelectorAll('main .title-block')].map(pad),
          services: pad(intros[1]), method: pad(tbs[0]), trio: pad(cards[0]), duo: pad(cards[1]), audience: pad(tbs[1]),
          clients: pad(document.querySelector('main .clients')), news: pad(document.querySelector('main .home-news')),
        };
      });
      const want = name === 'iPad'
        ? { intro: [120, 80], stats: [80, 80], services: [40, 40], method: [40, 40], trio: [40, 80], duo: [40, 40], audience: [40, 80], clients: [40, 90], news: [40, 90] }
        : { intro: [100, 80], stats: [80, 80], services: [40, 40], method: [40, 40], trio: [40, 80], duo: [40, 40], audience: [40, 80], clients: [40, 80], news: [40, 80] };
      const t = name === 'iPad' ? [60, 20] : [40, 20];
      const wrong = Object.entries(want).filter(([k, v]) => s[k][0] !== v[0] || s[k][1] !== v[1]).map(([k]) => `${k} ${s[k].join('/')}`);
      check(!wrong.length, `home ${name}: sections ${Object.entries(want).map(([k, v]) => `${k} ${v.join('/')}`).join(', ')}`, wrong.join('; '));
      check(s.titles.length === 4 && s.titles.every((x) => x[0] === t[0] && x[1] === t[1]), `home ${name}: the four titles ${t.join(' / ')} px`, s.titles.map((x) => x.join('/')).join(' '));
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
