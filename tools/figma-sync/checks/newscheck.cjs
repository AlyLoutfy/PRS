// News pages against Figma "Aktuelles", "Phone Aktuelles", "Aktuelles Bericht" and its phone frame (cards of 10 Dec,
// evening): white cards with a line and no shadow (397 px at 1440, in the content column 95 px from the sides, 30 px
// apart; iPads two per row, phones one, 20 px from the sides): the picture across the top, the post's topic 30 px below
// it, the title 30 px below that (phones 22: 40 below the top of the topic's full line, 11 Dec, evening), the date
// ("07 Dezember 2026") 30 px above the bottom edge (phones: its line 25.5), at least 40 px below the title (phones
// 46.5: its letters 51) and on desktop and iPads 217 px or more below the picture (the file's 396 × 528 card);
// the texts 30 px from the sides (phones 20); no line or button: one link over the card, named after the title.
// Since 14 Dec (the client: the news card shows the post's short introduction, until it has one its first
// paragraph) the introduction 20 px below the title, 16/24 light, three lines at most, and the date 40 px or more
// below it (phones 46.5) instead of below the title; the cards of a row equally tall, their dates on one line;
// rows 60 px apart (phones 40); the introduction's text in
// ink (12 Dec; red as a placeholder before), the topic chips (proposal 5.1.5, 10 Dec) 147 px below it on desktop with
// the introduction at least 382 px high (14 Dec, evening: every page's "Einleitung"; 180 before), 180 on iPads and 160
// on phones, no event card between them since 14 Dec, evening (Figma "Aktuelles"; 180/140 below the text and 120/100
// above the chips before), the cards 40 px below the chips; 120/90 px above the offices band (11 Dec, evening).
// A post in layout A (the client's choice of 14 Dec): in a centred column of 823 px (the page's column on iPads and
// phones), at the left edge of the page's column (the curriculum's place too; 15 Dec) the way back to the news page
// ("Aktuelles", to /de/news/), its capitals 60 px below the bar, and 60 px below its baseline the capitals of the
// topic, the date ("08 Juni 2026", 12/18 semibold) and the reading time ("1 Min. Lesezeit", 12/18 regular; "Min."
// since 15 Dec, A6), their line 129 px below the bar on every size (the legal pages' spaces, the client's proposal A of
// 17 Dec; 120/100 px below the bar and 40 px below the way back's line until then); the title
// (H1 55/63.25, iPads and phones 35/44) 30/20 px below them; 40/30 px below the title the post's short introduction
// (H2 26/36.4, iPads and phones 20/28; every post has one since the client approved them on 15 Dec, evening; without
// one, none); 150/140 px below it (80/60 until 17 Dec) the main picture: across the page's column, 16:9 (phones 3:2), when it is 1200 px wide or more and
// in landscape (world-bank-workshop-albania), else in the text column in its own proportions, no wider than its file
// nor higher than 85 % of the screen (frank-is-65, a portrait); 80/60 px below it the text (22/33 light, iPads and
// phones 18/27) in the column, its pictures where placed (the main picture left out where the text repeats it), 60 px
// from the paragraphs; 80/60 px below the text the sharing links under a hairline (LinkedIn, e-mail, copy link: the
// post's address; since 16 Dec without «Teilen» and their underlines, the partners' arrow after LinkedIn and e-mail, since
// 17 Dec a small copy icon after "Link kopieren", a tick for two seconds after a copy); 120/90 px below them "Alle Beiträge" (to the news page) on its own at the column's right edge (the
// client, 15 Dec, evening: no hairline nor "Weitere Beiträge" any more), the row of the other posts, newest first
// (since the old blog's posts came in, 15 Dec: the newest 12), 40/30 px below; the
// 50 px arrows 40 px below it (its
// tallest card), 15 px apart, 120/90 px above the offices band; the arrows move the row by one card and the space
// after it; the cards' focus ring is not cut off by the row's window. Since 12 Dec the row scrolls itself (the arrows
// follow it), its window reaches 25 px beyond the column (phones 20), and an arrow that cannot move the row turns
// white with a green chevron and cannot be pressed (aria-disabled; without the script both are disabled).
// Since 15 Dec (refinement B3) a space that does not break joins a number to its word ("08 Juni", "1 Min."; "ISO 27001"
// in a title), so the texts are matched with any space and a card's link is named after its title's words.
// usage: node newscheck.cjs <base> (e.g. http://127.0.0.1:8766/PRS); OUT=<dir> for the screenshots
const { chromium } = require('playwright');
const sharp = require('sharp');
const base = process.argv[2];
let bad = 0;
const check = (ok, what, info = '') => { if (!ok) bad++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${what}${info ? ` (${info})` : ''}`); };
const near = (a, b, d = 0.6) => Math.abs(a - b) < d;
// the dark runs along a strip of the screen one pixel thin (on white: lines), as [start, length]
async function runs(p, clip) {
  const png = await p.screenshot({ clip });
  const { data, info } = await sharp(png).raw().toBuffer({ resolveWithObject: true });
  const n = info.width * info.height, out = [];
  let start = -1;
  for (let i = 0; i <= n; i++) {
    const dark = i < n && data[i * info.channels] < 215;
    if (dark && start < 0) start = i;
    if (!dark && start >= 0) { out.push([start, i - start]); start = -1; }
  }
  return out;
}
// bring a document y to 150 px below the top of the window; returns the scroll offset
const bring = (p, y) => p.evaluate((y) => { scrollTo({ top: Math.max(0, y - 150), behavior: 'instant' }); return scrollY; }, y);
// the event banner floats over the corner of the window: away while the lines are looked at
const noBanner = (p) => p.addStyleTag({ content: '.event-banner { display: none !important; }' });
(async () => {
  const b = await chromium.launch();
  for (const [w, h] of [[1440, 900], [834, 1112], [390, 844]]) {
    const phone = w < 640, desk = w >= 1100;
    const side = phone ? 20 : desk ? Math.max(Math.min(Math.max(40, w * 0.06597), 95), (w - 1250) / 2) : Math.max(60, (w - 1250) / 2);
    const per = desk ? 3 : phone ? 1 : 2, tw = (w - 2 * side - (per - 1) * 30) / per;
    // measured without motion: the cards rise in as they come on screen (M1, 10 Dec)
    const p = await b.newPage({ viewport: { width: w, height: h }, reducedMotion: 'reduce' });
    await p.addInitScript(() => { try { sessionStorage.setItem('prs-intro', '1'); } catch {} });
    // page geometry in document coordinates; cap(): the trimmed box of a text (its capitals to its baseline)
    const geo = () => p.evaluate(() => {
      const r = (el) => { const x = el.getBoundingClientRect(); return { l: x.left, t: x.top + scrollY, w: x.width, h: x.height, r: x.right, b: x.bottom + scrollY }; };
      const cap = (el) => { const x = r(el), cs = getComputedStyle(el); return { ...x, t: x.t - parseFloat(cs.marginTop), b: x.b + parseFloat(cs.marginBottom) }; };
      const font = (el) => { const cs = getComputedStyle(el); return `${cs.fontSize}/${cs.lineHeight} ${cs.fontWeight} ${cs.textAlign}`; };
      const tiles = [...document.querySelectorAll('.news-tile')].map((t) => ({
        box: r(t), shadow: getComputedStyle(t).boxShadow, frame: getComputedStyle(t, '::after').boxShadow, bg: getComputedStyle(t).backgroundColor,
        title: { ...cap(t.querySelector('h2')), lines: Math.round(r(t.querySelector('h2')).h / parseFloat(getComputedStyle(t.querySelector('h2')).lineHeight)) },
        titleText: t.querySelector('h2').textContent.trim(), pic: r(t.querySelector('.card__media')),
        kind: { ...cap(t.querySelector('.news-tile__text > .b4')), text: t.querySelector('.news-tile__text > .b4').textContent.trim() },
        intro: t.querySelector('.news-tile__intro') && { ...cap(t.querySelector('.news-tile__intro')), font: font(t.querySelector('.news-tile__intro')),
          lines: Math.round(r(t.querySelector('.news-tile__intro')).h / parseFloat(getComputedStyle(t.querySelector('.news-tile__intro')).lineHeight)) },
        date: { ...cap(t.querySelector('.news-tile__foot .b4')), text: t.querySelector('.news-tile__foot .b4').textContent.trim() },
        links: t.querySelectorAll('a[href]').length, link: t.querySelector(':scope > a.card-link__a[href]') && r(t.querySelector(':scope > a.card-link__a[href]')),
        label: t.querySelector(':scope > a.card-link__a')?.getAttribute('aria-label'), extra: t.querySelectorAll('.btn, .line').length,
      }));
      const q = (s) => document.querySelector(s);
      return {
        main: r(q('#main')), offices: r(q('.offices')), tiles,
        intro: q('.news-grid') ? { box: r(q('.intro')), text: cap(q('.intro__text')), color: getComputedStyle(q('.intro__text')).color } : null,
        event: q('.event-section') && r(q('.event-section .event')),
        // the chips themselves (on phones their row has room above and below for the focus ring)
        chips: q('.news-list__chips') && (() => { const c = [...document.querySelectorAll('.news-list__chips .chip')].map(r); return { t: Math.min(...c.map((x) => x.t)), b: Math.max(...c.map((x) => x.b)), h: c[0]?.h }; })(),
        // a post (layout A): its parts' boxes, the texts trimmed to their capitals and baselines (cap)
        post: q('.news-post') && {
          back: { ...r(q('.news-post .back')), href: q('.news-post .back').getAttribute('href'), text: q('.news-post .back').textContent.trim() },
          meta: r(q('.news-post__meta')), topic: q('.news-post__meta > span.b4:not([hidden])')?.textContent.trim() ?? '',
          date: { font: font(q('.news-post__meta time')), text: q('.news-post__meta time').textContent.trim() },
          time: { font: font(q('.news-post__time')), text: q('.news-post__time').textContent.trim() },
          title: { ...cap(q('.news-post__title')), font: font(q('.news-post__title')) },
          lead: { ...cap(q('.news-post__lead')), hidden: q('.news-post__lead').hidden, font: font(q('.news-post__lead')) },
          cover: q('.news-post__cover:not([hidden])') && (() => {
            const pic = q('.news-post__cover .news-cover__pic, .news-post__cover .news-fig__pic'), img = pic.querySelector('img');
            return { ...r(pic), across: !!q('.news-post__cover .news-cover'), file: img.naturalWidth && [img.naturalWidth, img.naturalHeight], sizes: img.sizes };
          })(),
          col: r(q('.news-post__body .news-post__col')),
          parts: [...q('.news-post__text').children].map((e) => ({ tag: e.tagName, cls: e.className, ...cap(e), font: font(e), pic: e.querySelector('.news-fig__pic') && r(e.querySelector('.news-fig__pic')) })),
          share: { ...r(q('.news-share')), line: getComputedStyle(q('.news-share')).borderTopStyle, shown: q('.news-share').innerText.replace(/\s+/g, ' ').trim(),
            name: q('.news-share__list').getAttribute('aria-label'),
            links: [...q('.news-share').querySelectorAll('a, button')].map((a) => {
              const cs = getComputedStyle(a), after = getComputedStyle(a, '::after');
              return { text: a.textContent.trim(), href: a.getAttribute('href'), copy: a.dataset.copy, blank: a.target, deco: cs.textDecorationLine,
                font: `${cs.fontSize}/${cs.lineHeight}`, arrow: `${after.width} ${after.height} ${after.marginLeft} ${after.maskImage !== 'none' || after.webkitMaskImage !== 'none'}` };
            }) },
          canonical: q('link[rel="canonical"]')?.href,
          more: q('.news-more__top') && { ...r(q('.news-more__top .news-more__all')), bar: !!q('.news-more__bar, .news-more__head'),
            heads: [...document.querySelectorAll('.news-more h2')].filter((h) => !h.closest('.news-tile')).length,
            all: q('.news-more__all').getAttribute('href'), allText: q('.news-more__all').textContent.trim() },
          titles: [...document.querySelectorAll('.news-more .news-tile h2')].map((h) => h.textContent.trim()),
        },
        arrows: [...document.querySelectorAll('.news-more__nav .arrow')].map(r),
        vp: q('.news-more__track') && { ...r(q('.news-more__track')), left: q('.news-more__track').scrollLeft },
        prev: q('.news-more [data-slider-prev]')?.getAttribute('aria-disabled') === 'true', next: q('.news-more [data-slider-next]')?.getAttribute('aria-disabled') === 'true',
      };
    });
    // the cards' inner spacing, the same on both pages: the picture across the top (the line drawn over its edges), the
    // topic 30 px below it, the title 30 px (phones 20) below that, the texts 30 px (phones 20) from the side, the date
    // 30 px above the bottom, 40 px or more below the title (phones 51) and, on desktop and iPads, 217 px or more below
    // the picture; the frame only the line (one inset shadow over the card), no shadow
    // phones (11 Dec, evening): the topic and the date take their full 18 px line while the file's phone card keeps its
    // letters in place: the title 40 px below the top of the topic's line, the date's line 46.5 px below the title and
    // 25.5 px above the bottom
    const inX = phone ? 20 : 30, kindTitle = phone ? 22 : 30, dateBottom = phone ? 25.5 : 30, titleDate = 46.5;
    // (in the row of other posts the cards are as tall as the tallest, so there a phone's date may stand lower)
    // the short introduction (14 Dec): 20 px below the title, 16/24 light, three lines at most; the date below it
    const inner = (tiles, row = false) => tiles.every((t) => near(t.pic.t, t.box.t) && near(t.pic.l, t.box.l) && near(t.pic.w, t.box.w) && near(t.pic.h, t.pic.w * 281 / 397, 1)
      && near(t.kind.t - t.pic.b, 30) && near(t.title.t - t.kind.b, kindTitle) && [t.kind, t.title, t.intro, t.date].every((x) => near(x.l - t.box.l, inX))
      && near(t.intro.t - t.title.b, 20) && t.intro.lines >= 1 && t.intro.lines <= 3 && t.intro.font === '16px/24px 300 start'
      && near(t.box.b - t.date.b, dateBottom) && (phone ? (row ? t.date.t - t.intro.b > titleDate - 0.6 : near(t.date.t - t.intro.b, titleDate)) : t.date.t - t.intro.b > 39.4 && t.date.b - t.pic.b > 216.4)
      && /^\d{2}\s\S+\s\d{4}$/.test(t.date.text) && t.kind.text.length > 0 && t.bg === 'rgb(255, 255, 255)'
      && t.shadow === 'none' && /inset/.test(t.frame) && t.frame.split(/,(?![^(]*\))/).length === 1);
    // side by side: the cards equally tall, their pictures and dates on one line (taller than the file's 528 px since
    // the introduction, 14 Dec)
    const lined = (tiles) => tiles.every((t) => near(t.pic.t, tiles[0].pic.t) && near(t.box.t, tiles[0].box.t) && near(t.box.h, tiles[0].box.h) && near(t.date.b, tiles[0].date.b));

    // ---- the news page
    await p.goto(base + '/de/news/', { waitUntil: 'networkidle' });
    let g = await geo();
    const t0 = g.tiles[0];
    check(g.intro.color === 'rgb(53, 52, 47)', `${w}: introduction text in ink`, g.intro.color);
    check(!g.event, `${w}: no event card on the news page`);
    const chipsGap = phone ? 160 : w < 1100 ? 180 : 147, chipsAt = Math.max(g.intro.text.b + chipsGap, phone || w < 1100 ? 0 : g.intro.box.t + 382);
    check(g.tiles.length > 0 && g.chips?.h > 0 && near(g.chips.t, chipsAt, 1) && near(t0.box.t - g.chips.b, 40, 1),
      `${w}: the topic chips ${chipsGap} px below the introduction's text${phone || w < 1100 ? '' : ', 382 px or more below its top'}, the first cards 40 px below them`,
      g.chips && `${(g.chips.t - g.intro.text.b).toFixed(1)}, ${(g.chips.t - g.intro.box.t).toFixed(1)} / ${(t0.box.t - g.chips.b).toFixed(1)}`);
    check(g.tiles.slice(0, per).every((t, i) => near(t.box.w, tw, 1) && near(t.box.l, side + i * (tw + 30), 1)), `${w}: ${per} tile${per > 1 ? 's' : ''} per row, ${tw.toFixed(1)} px${per > 1 ? ', 30 px apart' : ''}, ${side.toFixed(1)} px from the sides`, g.tiles.slice(0, per).map((t) => `${t.box.w.toFixed(1)}@${t.box.l.toFixed(1)}`).join(', '));
    check(inner(g.tiles), `${w}: every card white with a line and no shadow: the picture across the top, the topic 30 px below it, the title ${kindTitle} px below that, the introduction 20 px below it (16/24 light, three lines at most), the date "07 Dezember 2026" ${dateBottom} px above the bottom and ${phone ? titleDate : '40 or more'} px below the introduction${phone ? '' : ', 217 px or more below the picture'}; the texts ${inX} px from the side`,
      JSON.stringify({ pic: [t0.pic.t - t0.box.t, t0.pic.w - t0.box.w].map((v) => v.toFixed(1)), kind: [(t0.kind.t - t0.pic.b).toFixed(1), t0.kind.text], title: (t0.title.t - t0.kind.b).toFixed(1), intro: t0.intro && [(t0.intro.t - t0.title.b).toFixed(1), t0.intro.lines, t0.intro.font], side: (t0.title.l - t0.box.l).toFixed(1), introDate: t0.intro && (t0.date.t - t0.intro.b).toFixed(1), picDate: (t0.date.b - t0.pic.b).toFixed(1), bottom: (t0.box.b - t0.date.b).toFixed(1), date: t0.date.text, frame: t0.frame, shadow: t0.shadow }));
    const rows = []; for (let i = 0; i < g.tiles.length; i += per) rows.push(g.tiles.slice(i, i + per));
    check(rows.every((r) => lined(r)), `${w}: in each row the cards equally tall, their pictures and dates on one line`,
      rows.map((r) => r.map((t) => `${t.box.h.toFixed(1)}:${t.title.lines}`).join('/')).join(' '));
    const lowest = (row) => Math.max(...row.map((t) => t.box.b)), rowGap = phone ? 40 : 60;
    check(rows.slice(1).every((row, i) => near(row[0].box.t - lowest(rows[i]), rowGap)), `${w}: rows ${rowGap} px apart`, rows.slice(1).map((row, i) => (row[0].box.t - lowest(rows[i])).toFixed(1)).join(' '));
    check(g.tiles.every((t) => t.links === 1 && t.link && near(t.link.t, t.box.t) && near(t.link.h, t.box.h) && near(t.link.w, t.box.w) && t.label === t.titleText.replace(/\s/g, ' ') && !t.extra),
      `${w}: no line or button; one link over the whole card, named after its title (the title is not a link)`);
    check(near(g.offices.t - lowest(rows[rows.length - 1]), phone ? 90 : 120), `${w}: offices band ${phone ? 90 : 120} px below the last row`, (g.offices.t - lowest(rows[rows.length - 1])).toFixed(1));
    // the frames on screen: a strip across the first row, 15 px below the pictures, meets only their side lines
    await noBanner(p);
    let sy = await bring(p, t0.box.t);
    const frames = await runs(p, { x: 0, y: Math.round(t0.pic.b - sy + 15), width: w, height: 1 });
    check(frames.length === 2 * per && frames.every(([s, n], i) => n <= 2 && near(s, i % 2 ? side + ((i - 1) / 2) * (tw + 30) + tw - 1 : side + (i / 2) * (tw + 30), 1.6)),
      `${w}: each card framed by its line (and nothing else across the row)`, JSON.stringify(frames));
    if (w === 1440) await p.screenshot({ path: `${process.env.OUT || '/tmp'}/news-1440.png`, clip: { x: 0, y: 150 - 60, width: 1440, height: 760 } });
    if (phone) await p.screenshot({ path: `${process.env.OUT || '/tmp'}/news-390.png`, clip: { x: 0, y: 90, width: 390, height: 754 } });

    // ---- a post in layout A: first one whose main picture goes across the page (world-bank-workshop-albania: 1280 × 960,
    // its gallery repeats it), then one whose portrait stands in the text column (frank-is-65: 2252 × 4000)
    const col = phone ? { l: 20, w: 350 } : desk ? { l: (w - 823) / 2, w: 823 } : { l: side, w: Math.min(823, w - 2 * side) };
    const prose = desk ? '22px/33px 300 start' : '18px/27px 300 start', h1 = desk ? '55px/63.25px 450 start' : '35px/44px 450 start';
    const step = (d, m) => (phone ? m : d);
    let a;
    for (const [slug, across] of [['world-bank-workshop-albania', true], ['frank-is-65', false]]) {
      await p.goto(`${base}/de/news/${slug}/`, { waitUntil: 'networkidle' });
      await p.evaluate(() => document.fonts.ready);
      g = await geo();
      a = g.post;
      // the way back's 16/24 line: its capitals 5 px below its top, its baseline 17; the meta's 12/18: capitals 3 px down
      check(near(a.back.t + 5 - g.main.t, 60, 1) && near(a.meta.t + 3 - (a.back.t + 17), 60, 1) && near(a.meta.t - g.main.t, 129, 1) && near(a.meta.l, col.l, 1) && near(a.back.l, phone ? 20 : side, 1)
        && /\/PRS\/de\/news\/$/.test(a.back.href) && a.back.text === 'Aktuelles',
        `${w} ${slug}: the way back ("Aktuelles", to the news page) at the page's left (${phone ? 20 : side}), its capitals 60 px below the bar; the topic, date and reading time's capitals 60 px below its baseline, at the column's left (${col.l.toFixed(1)})`,
        `${(a.back.t + 5 - g.main.t).toFixed(1)} / ${(a.meta.t + 3 - (a.back.t + 17)).toFixed(1)} (line ${(a.meta.t - g.main.t).toFixed(1)}) @${a.meta.l.toFixed(1)} / @${a.back.l.toFixed(1)} ${a.back.href}`);
      check(a.topic.length > 0 && a.date.font === '12px/18px 600 start' && a.time.font === '12px/18px 400 start' && /^\d{2}\s\S+\s\d{4}$/.test(a.date.text) && /^\d+\sMin\. Lesezeit$/.test(a.time.text),
        `${w} ${slug}: the topic and the date ("08 Juni 2026") 12/18 semibold, the reading time ("1 Min. Lesezeit") 12/18 regular`, `${a.topic} | ${a.date.font} ${a.date.text} | ${a.time.font} ${a.time.text}`);
      check(a.title.font === h1 && near(a.title.t - a.meta.b, step(30, 20), 1) && near(a.title.l, col.l, 1),
        `${w} ${slug}: the title ${h1.split(' ')[0]} ${step(30, 20)} px below the date`, `${a.title.font} ${(a.title.t - a.meta.b).toFixed(1)}`);
      const lead = desk ? '26px/36.4px 450 start' : '20px/28px 450 start';
      check(!a.lead.hidden && a.lead.font === lead && near(a.lead.t - a.title.b, step(40, 30), 1) && near(a.lead.l, col.l, 1),
        `${w} ${slug}: its short introduction ${lead.split(' ')[0]} ${step(40, 30)} px below the title`, `${a.lead.hidden ? 'hidden' : ''} ${a.lead.font} ${(a.lead.t - a.title.b).toFixed(1)} @${a.lead.l.toFixed(1)}`);
      const above = a.lead.hidden ? a.title.b : a.lead.b;
      const c = a.cover, ratio = c.file ? c.file[0] / c.file[1] : 0;
      if (across) check(c.across && near(c.t - above, step(150, 140), 1) && near(c.l, side, 1) && near(c.w, w - 2 * side, 1) && near(c.h, c.w / (phone ? 1.5 : 16 / 9), 1),
        `${w} ${slug}: the main picture ${step(150, 140)} px below the introduction, across the page's column (${(w - 2 * side).toFixed(1)} px), ${phone ? '3:2' : '16:9'}`,
        `${(c.t - above).toFixed(1)} ${c.w.toFixed(1)}@${c.l.toFixed(1)} × ${c.h.toFixed(1)}`);
      else check(!c.across && near(c.t - above, step(150, 140), 1) && near(c.l, col.l, 1) && near(c.w / c.h, ratio, 0.02) && c.w <= col.w + 0.5 && c.h <= 0.85 * h + 1 && c.w <= c.file[0] + 0.5,
        `${w} ${slug}: the main picture (a portrait) ${step(150, 140)} px below the introduction in the text column, in its own proportions, no higher than 85 % of the screen`,
        `${(c.t - above).toFixed(1)} ${c.w.toFixed(1)} × ${c.h.toFixed(1)}@${c.l.toFixed(1)} file ${c.file}`);
      const first = a.parts[0], paras = a.parts.filter((x) => x.tag === 'P'), figs = a.parts.filter((x) => x.pic);
      check(near(first.t - c.b, step(80, 60), 1) && near(a.col.l, col.l, 1) && near(a.col.w, col.w, 1) && paras.every((x) => x.font === prose && near(x.l, col.l, 1) && near(x.w, col.w, 1)),
        `${w} ${slug}: the text ${step(80, 60)} px below the picture, ${prose.split(' ').slice(0, 2).join(' ')} light, in the ${col.w.toFixed(0)} px column`,
        `${(first.t - c.b).toFixed(1)} col ${a.col.w.toFixed(1)}@${a.col.l.toFixed(1)} ${[...new Set(paras.map((x) => x.font))].join(',')}`);
      // the text's pictures where they are placed, 60 px from the paragraphs (the margin box is 20 px around them); none repeats the main picture
      const gaps = a.parts.slice(1).map((x, i) => x.t - a.parts[i].b);
      check(gaps.every((d) => near(d, 40, 1)) && figs.every((f) => near(f.pic.l, col.l, 1) && f.pic.w <= col.w + 0.5),
        `${w} ${slug}: the text's parts 40 px apart, its pictures (${figs.length}) 60 px from the paragraphs, in the column`, gaps.map((d) => d.toFixed(1)).join(' '));
      if (slug === 'world-bank-workshop-albania') check(figs.length === 2, `${w} ${slug}: of the gallery's three pictures the two that are not the main picture`, String(figs.length));
      const last = a.parts[a.parts.length - 1], url = a.canonical;
      const [li, mail, copy] = a.share.links;
      check(near(a.share.t - last.b, step(80, 60), 1) && a.share.line === 'solid' && near(a.share.l, col.l, 1) && near(a.share.w, col.w, 1)
        && a.share.shown === 'LinkedIn E-Mail Link kopieren' && a.share.name === 'Teilen'
        && li?.text === 'LinkedIn' && li.href === `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}` && li.blank === '_blank'
        && mail?.text === 'E-Mail' && mail.href.startsWith('mailto:?subject=') && mail.href.endsWith(`&body=${encodeURIComponent(url)}`)
        && copy?.text === 'Link kopieren' && copy.copy === url,
        `${w} ${slug}: ${step(80, 60)} px below the text, under a hairline, only LinkedIn (new tab), E-Mail and "Link kopieren" with the post's address (no «Teilen» shown since 16 Dec; screen readers hear it as the list's name)`,
        `${(a.share.t - last.b).toFixed(1)} ${a.share.line} "${a.share.shown}" (${a.share.name}) · ${url}`);
      // as the partners' links (the client, 16 Dec): no underline, 16/24, the 8 px arrow 8 px after LinkedIn and
      // e-mail; after "Link kopieren" the 11 px copy icon instead (17 Dec)
      check(a.share.links.length === 3 && a.share.links.every((x) => x.deco === 'none' && x.font === '16px/24px')
        && li.arrow === '8px 8px 8px true' && mail.arrow === '8px 8px 8px true' && copy.arrow === '11px 11px 8px true',
        `${w} ${slug}: the sharing links as the partners' links: no underline, the small arrow 8 px after LinkedIn and E-Mail, the 11 px copy icon after "Link kopieren"`, a.share.links.map((x) => `${x.text}: ${x.deco}, ${x.arrow}, ${x.font}`).join('; '));
      check(a.more && near(a.more.t - a.share.b, step(120, 90), 1) && !a.more.bar && a.more.heads === 0 && /\/PRS\/de\/news\/$/.test(a.more.all) && a.more.allText === 'Alle Beiträge',
        `${w} ${slug}: ${step(120, 90)} px below the sharing links "Alle Beiträge" (to the news page) on its own, without a hairline or "Weitere Beiträge"`, a.more && `${(a.more.t - a.share.b).toFixed(1)} ${a.more.bar} ${a.more.heads} · ${a.more.allText} ${a.more.all}`);
    }
    // the other posts, newest first, whatever their topic (the client, 14 Dec): the news page's order without this one,
    // its first 12 (15 Dec: 107 posts since the old blog's came in; the rest a click away, "Alle Beiträge")
    await p.goto(`${base}/de/news/`, { waitUntil: 'networkidle' });
    const order = await p.$$eval('.news-grid .news-tile h2', (hs) => hs.map((h) => h.textContent.trim()));
    await p.goto(`${base}/de/news/frank-is-65/`, { waitUntil: 'networkidle' });
    g = await geo();
    a = g.post;
    const self = await p.$eval('.news-post__title', (h) => h.textContent.trim());
    const others = order.filter((t) => t !== self).slice(0, 12);
    check(order.length > 12 && a.titles.join('|') === others.join('|'),
      `${w}: below a post the newest 12 of the ${order.length - 1} other posts, newest first`, `${a.titles.length} of ${order.length}`);
    if (w === 1440) {
      // "Link kopieren" puts the post's address on the clipboard and says "Link kopiert" for two seconds, with a tick in
      // the copy icon's place (17 Dec)
      await p.context().grantPermissions(['clipboard-read', 'clipboard-write'], { origin: new URL(base).origin });
      const icon = () => p.$eval('.news-share [data-copy]', (b) => getComputedStyle(b, '::after').maskImage || getComputedStyle(b, '::after').webkitMaskImage);
      const before = await icon();
      await p.click('.news-share [data-copy]');
      // the label changes once the clipboard has taken the address (a promise): wait up to a second for it
      await p.waitForFunction(() => document.querySelector('.news-share [data-copy]').textContent !== 'Link kopieren', null, { timeout: 1000 }).catch(() => {});
      const said = await p.textContent('.news-share [data-copy]');
      const tick = await icon();
      const clip = await p.evaluate(() => navigator.clipboard.readText());
      const heard = await p.textContent('.news-share [data-copy-status]');
      await p.waitForTimeout(2300);
      const back = await p.textContent('.news-share [data-copy]');
      const after = await icon();
      check(said === 'Link kopiert' && heard === 'Link kopiert' && clip === a.canonical && back === 'Link kopieren',
        `${w}: "Link kopieren" copies the post's address and says "Link kopiert" (screen readers too), then turns back`, `${said} / ${heard} / ${clip} / ${back}`);
      check(/M3\.5 3\.5h7v7h-7z/.test(before) && /M1 5\.8l3 3 6-6\.3/.test(tick) && after === before,
        `${w}: the copy icon becomes a tick while "Link kopiert" shows, then the copy icon again`, [before, tick, after].map((x) => (x.match(/d='([^']+)'/) || x.match(/d=%27([^%]+)/) || [, x.slice(0, 40)])[1]).join(' / '));
      await p.screenshot({ path: `${process.env.OUT || '/tmp'}/post-1440.png`, fullPage: false });
    }
    const seen = g.tiles.filter((t) => t.box.l >= 0 && t.box.r <= w + 0.5), row = g.tiles[0];
    // the row's window reaches 40 px above and below the cards and 25 px (phones 20, the screen's edge) beside the column
    const px = phone ? 20 : 25;
    check(near(row.box.t - a.more.b, phone ? 30 : 40, 1) && near(a.more.r, w - side, 1), `${w}: "Alle Beiträge" at the column's right edge, the other posts ${phone ? 30 : 40} px below it`, `${(row.box.t - a.more.b).toFixed(1)}, right ${a.more.r.toFixed(1)} / ${(w - side).toFixed(1)}`);
    check(seen.length === Math.min(per, g.tiles.length) && seen.every((t, i) => near(t.box.w, tw, 1) && near(t.box.l, side + i * (tw + 30), 1)) && near(g.vp.l, side - px, 1) && near(g.vp.w, w - 2 * side + 2 * px, 1),
      `${w}: ${per} card${per > 1 ? 's' : ''} in view, ${tw.toFixed(1)} px, in the column ${side.toFixed(1)} px from the sides; the window ${px} px beyond it`, `${seen.map((t) => `${t.box.w.toFixed(1)}@${t.box.l.toFixed(1)}`).join(', ')}; window ${g.vp.w.toFixed(1)} at ${g.vp.l.toFixed(1)}`);
    check(inner(g.tiles, true) && lined(g.tiles), `${w}: the other posts' cards as on the news page, their pictures on one line`);
    // the row is as high as its tallest card, in view or not, so the arrows stay put while it moves
    const [a1, a2] = g.arrows, rowEnd = g.vp.b - 40, tallest = Math.max(...g.tiles.map((t) => t.box.b)), gap = 40;
    // 15 px apart on every screen (the phone's 10 px went on 11 Dec)
    check(near(rowEnd, tallest) && g.tiles.every((t) => near(t.box.b, tallest)) && near(a1.t - rowEnd, gap) && near(a2.l - a1.r, 15) && near(g.offices.t - a1.b, phone ? 90 : 120) && near((a1.l + a2.r) / 2, w / 2, 1) && a1.w === 50, `${w}: the cards equally tall; arrows 50 px, ${gap} px below the row, 15 px apart, centred, ${phone ? 90 : 120} px above the offices`, `${(a1.t - rowEnd).toFixed(1)} ${(a2.l - a1.r).toFixed(1)} ${(g.offices.t - a1.b).toFixed(1)} x ${a1.l}/${a2.l}`);
    // the file's pair of 50 px arrows, 15 px apart, centred (662.5 / 727.5 at 1440, 137.5 / 202.5 at 390)
    if (w === 1440 || w === 390) check(near(a1.l, w === 1440 ? 662.5 : 137.5) && near(a2.l, w === 1440 ? 727.5 : 202.5), `${w}: arrows centred where the file has them (${w === 1440 ? '662.5, 727.5' : '137.5, 202.5'})`, `${a1.l} ${a2.l}`);
    const more = g.tiles.length > per;
    check(g.prev === true && g.next === !more, `${w}: at the start the left arrow white (cannot be pressed), the right one ${more ? 'green' : 'white'}`);
    // the focus ring (2 px, 3 px around the card) of the lifted card stays inside the scrolling window
    // back and forth with the keyboard, so the browser shows the ring
    await p.focus('.news-more .news-tile .card-link__a');
    await p.keyboard.press('Shift+Tab');
    await p.keyboard.press('Tab');
    await p.waitForTimeout(400);
    const ring = await p.evaluate(() => {
      const v = document.querySelector('.news-more__track').getBoundingClientRect(), x = document.activeElement.getBoundingClientRect(), cs = getComputedStyle(document.activeElement);
      return { left: x.left - v.left, top: x.top - v.top, bottom: v.bottom - x.bottom, ring: `${cs.outlineStyle} ${cs.outlineWidth} ${cs.outlineOffset}` };
    });
    check(ring.left >= px - 0.5 && ring.top >= 25 && ring.bottom >= 35 && ring.ring === 'solid 2px 3px', `${w}: the first card's focus ring not cut off by the row's window`, JSON.stringify(ring));
    await p.evaluate(() => document.activeElement.blur());
    await noBanner(p);
    if (more) {
      await p.click('.news-more [data-slider-next]');
      await p.waitForTimeout(900);
      g = await geo();
      const now = g.tiles.filter((t) => t.box.l >= -0.5 && t.box.r <= w + 0.5);
      check(near(g.vp.left, tw + 30, 2) && g.prev === false && near(now[0].box.l, side, 1), `${w}: right arrow moves the row by one tile and the space after it; the next tile at the column's edge`, `${g.vp.left} vs ${(tw + 30).toFixed(1)}; ${now[0].box.l.toFixed(1)}`);
      sy = await bring(p, now[0].box.t);
      if (w === 1440 || phone) await p.screenshot({ path: `${process.env.OUT || '/tmp'}/more-${w}.png`, clip: { x: 0, y: 150 - 40, width: w, height: Math.min(h - 110, row.box.h + 200) } });
      await p.click('.news-more [data-slider-prev]');
      await p.waitForTimeout(900);
      g = await geo();
      check(near(g.vp.left, 0, 2) && g.prev === true, `${w}: left arrow back`, `${g.vp.left}`);
      await p.evaluate(() => { const v = document.querySelector('.news-more__track'); v.style.scrollBehavior = 'auto'; v.scrollLeft = v.scrollWidth; });
      await p.waitForTimeout(400);
      g = await geo();
      const end = g.tiles.filter((t) => t.box.l >= -0.5 && t.box.r <= w + 0.5);
      check(g.next === true && g.prev === false && near(end[end.length - 1].box.r, w - side, 1), `${w}: at the end the right arrow white (cannot be pressed), the last tile at the column's edge`, end.length ? end[end.length - 1].box.r.toFixed(1) : 'none');
    }
    await p.close();
  }
  // without JavaScript: the tiles are there, the arrows cannot be pressed
  const ctx = await b.newContext({ javaScriptEnabled: false, viewport: { width: 1440, height: 900 } });
  const q = await ctx.newPage();
  await q.goto(base + '/de/news/frank-is-65/');
  const nojs = await q.evaluate(() => ({ tiles: document.querySelectorAll('.news-more .news-tile').length, arrows: [...document.querySelectorAll('.news-more__nav .arrow')].every((a) => a.disabled) }));
  check(nojs.tiles > 0 && nojs.arrows, 'without JavaScript: the other posts are there, the arrows disabled', JSON.stringify(nojs));
  await b.close();
  console.log(bad ? `${bad} failed` : 'all passed');
  process.exit(bad ? 1 : 0);
})();
