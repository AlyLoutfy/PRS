// News pages against Figma "Aktuelles", "Phone Aktuelles", "Aktuelles Bericht" and its phone frame (cards of 10 Dec,
// evening): white cards with a line and no shadow (397 px at 1440, in the content column 95 px from the sides, 30 px
// apart; iPads two per row, phones one, 20 px from the sides): the picture across the top, the post's kind 30 px below
// it, the title 30 px below that (phones 22: 40 below the top of the kind's full line, 11 Dec, evening), the date
// ("07 Dezember 2026") 30 px above the bottom edge (phones: its line 25.5), at least 40 px below the title (phones
// 46.5: its letters 51) and on desktop and iPads 217 px or more below the picture (the file's 396 × 528 card);
// the texts 30 px from the sides (phones 20); no line, text or button: one link over the card, named after the title;
// the cards of a row equally tall, their dates on one line; rows 60 px apart (phones 40); the introduction's text in
// ink (12 Dec; red as a placeholder before), the upcoming event's card centred 180/140 px below it (when it is on) and
// the topic chips (proposal 5.1.5, 10 Dec) 120/100 px below that (without the card 180/160 px below the text), the cards
// 40 px below them; 120/90 px above the offices band (11 Dec, evening).
// A post (12 Dec): on the left of the text, as an introduction's label, the title (18/27 regular) 120/100 px below the
// bar and level with the text, a blank line below it (25.5 px, as the file sets it: the date's capitals 49.5 px below
// the title's) the date ("08 Juni 2026", 12/18 semibold) and the reading time
// ("1 Min Lesezeit", 12/18 regular); phones: the text 40 px below the reading time; photos 610/350 px centred 40 px apart
// (150/140 px below the text), the row of other posts 180/120 px below them in the content column, the 50 px arrows 40 px below it (its
// tallest card), 15 px apart, 120/90 px above the offices band; the arrows move the row by one card and the space
// after it; the cards' focus ring is not cut off by the row's window. Since 12 Dec the row scrolls itself (the arrows
// follow it), its window reaches 25 px beyond the column (phones 20), and an arrow that cannot move the row turns
// white with a green chevron and cannot be pressed (aria-disabled; without the script both are disabled).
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
        date: { ...cap(t.querySelector('.news-tile__foot .b4')), text: t.querySelector('.news-tile__foot .b4').textContent.trim() },
        links: t.querySelectorAll('a[href]').length, link: t.querySelector(':scope > a.card-link__a[href]') && r(t.querySelector(':scope > a.card-link__a[href]')),
        label: t.querySelector(':scope > a.card-link__a')?.getAttribute('aria-label'), extra: t.querySelectorAll('.btn, .line').length,
      }));
      const q = (s) => document.querySelector(s);
      return {
        main: r(q('#main')), offices: r(q('.offices')), tiles,
        intro: q('.news-grid') ? { text: cap(q('.intro__text')), color: getComputedStyle(q('.intro__text')).color } : null,
        event: q('.event-section') && r(q('.event-section .event')),
        // the chips themselves (on phones their row has room above and below for the focus ring)
        chips: q('.news-list__chips') && (() => { const c = [...document.querySelectorAll('.news-list__chips .chip')].map(r); return { t: Math.min(...c.map((x) => x.t)), b: Math.max(...c.map((x) => x.b)), h: c[0]?.h }; })(),
        // the title: its trimmed top, the bottom of its last line; the date and the time: their lines (the time's to its baseline)
        title: q('.news-post__title') && { ...r(q('.news-post__title')), t: cap(q('.news-post__title')).t, font: font(q('.news-post__title')) },
        date: q('.news-post__head .b4') && { ...cap(q('.news-post__head .b4')), font: font(q('.news-post__head .b4')), text: q('.news-post__head .b4').textContent.trim() },
        time: q('.news-post__time') && { ...cap(q('.news-post__time')), font: font(q('.news-post__time')), text: q('.news-post__time').textContent.trim() },
        paras: [...document.querySelectorAll('.news-prose > p')].map(cap),
        photos: [...document.querySelectorAll('.news-photo, .news-video')].map(r),
        arrows: [...document.querySelectorAll('.news-more__nav .arrow')].map(r),
        vp: q('.news-more__track') && { ...r(q('.news-more__track')), left: q('.news-more__track').scrollLeft },
        prev: q('.news-more [data-slider-prev]')?.getAttribute('aria-disabled') === 'true', next: q('.news-more [data-slider-next]')?.getAttribute('aria-disabled') === 'true',
      };
    });
    // the cards' inner spacing, the same on both pages: the picture across the top (the line drawn over its edges), the
    // kind 30 px below it, the title 30 px (phones 20) below that, the texts 30 px (phones 20) from the side, the date
    // 30 px above the bottom, 40 px or more below the title (phones 51) and, on desktop and iPads, 217 px or more below
    // the picture; the frame only the line (one inset shadow over the card), no shadow
    // phones (11 Dec, evening): the kind and the date take their full 18 px line while the file's phone card keeps its
    // letters in place: the title 40 px below the top of the kind's line, the date's line 46.5 px below the title and
    // 25.5 px above the bottom
    const inX = phone ? 20 : 30, kindTitle = phone ? 22 : 30, dateBottom = phone ? 25.5 : 30, titleDate = 46.5;
    // (in the row of other posts the cards are as tall as the tallest, so there a phone's date may stand lower)
    const inner = (tiles, row = false) => tiles.every((t) => near(t.pic.t, t.box.t) && near(t.pic.l, t.box.l) && near(t.pic.w, t.box.w) && near(t.pic.h, t.pic.w * 281 / 397, 1)
      && near(t.kind.t - t.pic.b, 30) && near(t.title.t - t.kind.b, kindTitle) && [t.kind, t.title, t.date].every((x) => near(x.l - t.box.l, inX))
      && near(t.box.b - t.date.b, dateBottom) && (phone ? (row ? t.date.t - t.title.b > titleDate - 0.6 : near(t.date.t - t.title.b, titleDate)) : t.date.t - t.title.b > 39.4 && t.date.b - t.pic.b > 216.4)
      && /^\d{2} \S+ \d{4}$/.test(t.date.text) && t.kind.text.length > 0 && t.bg === 'rgb(255, 255, 255)'
      && t.shadow === 'none' && /inset/.test(t.frame) && t.frame.split(/,(?![^(]*\))/).length === 1);
    // side by side: the cards equally tall, their pictures and dates on one line; at 1440 a row whose titles take three
    // lines or fewer is the file's 528 px high
    const lined = (tiles) => tiles.every((t) => near(t.pic.t, tiles[0].pic.t) && near(t.box.t, tiles[0].box.t) && near(t.box.h, tiles[0].box.h) && near(t.date.b, tiles[0].date.b))
      && (w !== 1440 || tiles.some((t) => t.title.lines > 3) || near(tiles[0].box.h, 528, 1.2));

    // ---- the news page
    await p.goto(base + '/de/news/', { waitUntil: 'networkidle' });
    let g = await geo();
    const t0 = g.tiles[0];
    check(g.intro.color === 'rgb(53, 52, 47)', `${w}: introduction text in ink`, g.intro.color);
    if (g.event) check(near(g.event.t - g.intro.text.b, phone ? 140 : 180, 1) && near(g.event.l + g.event.w / 2, w / 2, 1),
      `${w}: the event's card centred, ${phone ? 140 : 180} px below the introduction's text`, `${(g.event.t - g.intro.text.b).toFixed(1)} @${g.event.l.toFixed(1)}`);
    else console.log(`SKIP  ${w}: the event's card (none on this build)`);
    const above = g.event ? g.event.b : g.intro.text.b, chipsGap = g.event ? (phone ? 100 : 120) : (phone ? 160 : 180);
    check(g.tiles.length > 0 && g.chips?.h > 0 && near(g.chips.t - above, chipsGap, 1) && near(t0.box.t - g.chips.b, 40, 1),
      `${w}: the topic chips ${chipsGap} px below the ${g.event ? "event's card" : "introduction's text"}, the first cards 40 px below them`, g.chips && `${(g.chips.t - above).toFixed(1)} / ${(t0.box.t - g.chips.b).toFixed(1)}`);
    check(g.tiles.slice(0, per).every((t, i) => near(t.box.w, tw, 1) && near(t.box.l, side + i * (tw + 30), 1)), `${w}: ${per} tile${per > 1 ? 's' : ''} per row, ${tw.toFixed(1)} px${per > 1 ? ', 30 px apart' : ''}, ${side.toFixed(1)} px from the sides`, g.tiles.slice(0, per).map((t) => `${t.box.w.toFixed(1)}@${t.box.l.toFixed(1)}`).join(', '));
    check(inner(g.tiles), `${w}: every card white with a line and no shadow: the picture across the top, the kind 30 px below it, the title ${kindTitle} px below that, the date "07 Dezember 2026" ${dateBottom} px above the bottom and ${phone ? titleDate : '40 or more'} px below the title${phone ? '' : ', 217 px or more below the picture'}; the texts ${inX} px from the side`,
      JSON.stringify({ pic: [t0.pic.t - t0.box.t, t0.pic.w - t0.box.w].map((v) => v.toFixed(1)), kind: [(t0.kind.t - t0.pic.b).toFixed(1), t0.kind.text], title: (t0.title.t - t0.kind.b).toFixed(1), side: (t0.title.l - t0.box.l).toFixed(1), titleDate: (t0.date.t - t0.title.b).toFixed(1), picDate: (t0.date.b - t0.pic.b).toFixed(1), bottom: (t0.box.b - t0.date.b).toFixed(1), date: t0.date.text, frame: t0.frame, shadow: t0.shadow }));
    const rows = []; for (let i = 0; i < g.tiles.length; i += per) rows.push(g.tiles.slice(i, i + per));
    check(rows.every((r) => lined(r)), `${w}: in each row the cards equally tall${w === 1440 ? ' (528 px with titles of three lines or fewer)' : ''}, their pictures and dates on one line`,
      rows.map((r) => r.map((t) => `${t.box.h.toFixed(1)}:${t.title.lines}`).join('/')).join(' '));
    const lowest = (row) => Math.max(...row.map((t) => t.box.b)), rowGap = phone ? 40 : 60;
    check(rows.slice(1).every((row, i) => near(row[0].box.t - lowest(rows[i]), rowGap)), `${w}: rows ${rowGap} px apart`, rows.slice(1).map((row, i) => (row[0].box.t - lowest(rows[i])).toFixed(1)).join(' '));
    check(g.tiles.every((t) => t.links === 1 && t.link && near(t.link.t, t.box.t) && near(t.link.h, t.box.h) && near(t.link.w, t.box.w) && t.label === t.titleText && !t.extra),
      `${w}: no line, text or button; one link over the whole card, named after its title (the title is not a link)`);
    check(near(g.offices.t - lowest(rows[rows.length - 1]), phone ? 90 : 120), `${w}: offices band ${phone ? 90 : 120} px below the last row`, (g.offices.t - lowest(rows[rows.length - 1])).toFixed(1));
    // the frames on screen: a strip across the first row, 15 px below the pictures, meets only their side lines
    await noBanner(p);
    let sy = await bring(p, t0.box.t);
    const frames = await runs(p, { x: 0, y: Math.round(t0.pic.b - sy + 15), width: w, height: 1 });
    check(frames.length === 2 * per && frames.every(([s, n], i) => n <= 2 && near(s, i % 2 ? side + ((i - 1) / 2) * (tw + 30) + tw - 1 : side + (i / 2) * (tw + 30), 1.6)),
      `${w}: each card framed by its line (and nothing else across the row)`, JSON.stringify(frames));
    if (w === 1440) await p.screenshot({ path: `${process.env.OUT || '/tmp'}/news-1440.png`, clip: { x: 0, y: 150 - 60, width: 1440, height: 760 } });
    if (phone) await p.screenshot({ path: `${process.env.OUT || '/tmp'}/news-390.png`, clip: { x: 0, y: 90, width: 390, height: 754 } });

    // ---- a post (two paragraphs, a gallery of three pictures)
    await p.goto(base + '/de/news/frank-is-65/', { waitUntil: 'networkidle' });
    g = await geo();
    check(g.title.font === '18px/27px 400 start' && g.date.font === '12px/18px 600 start' && g.time.font === '12px/18px 400 start'
      && /^\d{2} \S+ \d{4}$/.test(g.date.text) && /^\d+ Min Lesezeit$/.test(g.time.text),
      `${w}: the title 18/27 regular, the date ("08 Juni 2026") 12/18 semibold, the reading time ("1 Min Lesezeit") 12/18 regular`, `${g.title.font} | ${g.date.font} ${g.date.text} | ${g.time.font} ${g.time.text}`);
    check(near(g.title.t - g.main.t, phone ? 100 : 120, 1) && near(g.title.l, side, 1) && near(g.date.t - g.title.b, 25.5) && near(g.time.t, g.date.b) && [g.date, g.time].every((x) => near(x.l, g.title.l)),
      `${w}: the title ${phone ? 100 : 120} px below the bar at the column's left, a blank line below it the date and the reading time`,
      `${(g.title.t - g.main.t).toFixed(1)} @${g.title.l} / ${(g.date.t - g.title.b).toFixed(1)} / ${(g.time.t - g.date.b).toFixed(1)}`);
    if (phone) check(near(g.paras[0].t - g.time.b, 40), `${w}: the text 40 px below the reading time`, (g.paras[0].t - g.time.b).toFixed(1));
    else check(near(g.title.t, g.paras[0].t), `${w}: the title level with the text`, `${g.title.t.toFixed(1)} / ${g.paras[0].t.toFixed(1)}`);
    if (desk) check(near(g.paras[0].l, 415) && near(g.paras[0].w, 823), `${w}: text in the 823 px column at 415 px`, `${g.paras[0].l} ${g.paras[0].w}`);
    const lastPara = g.paras[g.paras.length - 1], pw = phone ? 350 : 610;
    check(near(g.photos[0].t - lastPara.b, phone ? 140 : 150, 1), `${w}: photos ${phone ? 140 : 150} px below the text`, (g.photos[0].t - lastPara.b).toFixed(1));
    check(g.photos.length === 3 && g.photos.every((f, i) => near(f.w, pw) && near(f.l + f.w / 2, w / 2, 1) && (i === 0 || near(f.t - g.photos[i - 1].b, 40))), `${w}: the gallery's three photos ${pw} px wide, centred, 40 px apart`, g.photos.map((f) => `${f.w.toFixed(0)}@${f.l.toFixed(1)}`).join(' '));
    const seen = g.tiles.filter((t) => t.box.l >= 0 && t.box.r <= w + 0.5), row = g.tiles[0];
    // the row's window reaches 40 px above and below the cards and 25 px (phones 20, the screen's edge) beside the column
    const px = phone ? 20 : 25;
    check(near(row.box.t - g.photos[2].b, phone ? 120 : 180, 1), `${w}: other posts ${phone ? 120 : 180} px below the photos`, (row.box.t - g.photos[2].b).toFixed(1));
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
})();
