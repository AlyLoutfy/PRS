// News pages against Figma "Aktuelles", "Phone Aktuelles", "Aktuelles Bericht" and its phone frame (tiles of 9 Dec,
// 13:23 UTC): the tiles like the site's other cards, without a frame (397 px at 1440, in the content column 95 px from
// the sides, 30 px apart; iPads two per row, phones one, 20 px from the sides): the line, the date 30 px below it, the
// title 20 px below the date, then the picture, the text (at most six lines) and the button 40 px apart; the pictures
// of a row on one line; rows 60 px apart (phones 40); straight below the introduction (180 px below its text, phones
// 140), 90/80 px above the offices band; the texts in whole sentences. A post: the title centred 120/100 px below the
// bar, the date level with the text (phones: 40 px above it), photos 610/350 px centred 40 px apart, the row of other
// posts 120 px below them in the content column, the 50 px arrows 40 px below it (its tallest tile), 15/10 px apart, 90/80 px above the
// offices band; each tile there keeps its own spacing; the arrows move the row by one tile and the space after it;
// the buttons' focus ring is not cut off.
// usage: node newscheck.cjs <base> (e.g. http://127.0.0.1:8766/PRS); OUT=<dir> for the screenshots
const { chromium } = require('playwright');
const sharp = require('sharp');
const base = process.argv[2];
let bad = 0;
const check = (ok, what, info = '') => { if (!ok) bad++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${what}${info ? ` (${info})` : ''}`); };
const near = (a, b, d = 0.6) => Math.abs(a - b) < d;
const FRANK = '65 years and still going strong! Our co-founder, Frank Cuypers, has decided that retirement is just a word — certainly not for him!';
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
    const p = await b.newPage({ viewport: { width: w, height: h } });
    await p.addInitScript(() => { try { sessionStorage.setItem('prs-intro', '1'); } catch {} });
    // page geometry in document coordinates; cap(): the trimmed box of a text (its capitals to its baseline)
    const geo = () => p.evaluate(() => {
      const r = (el) => { const x = el.getBoundingClientRect(); return { l: x.left, t: x.top + scrollY, w: x.width, h: x.height, r: x.right, b: x.bottom + scrollY }; };
      const cap = (el) => { const x = r(el), cs = getComputedStyle(el); return { ...x, t: x.t - parseFloat(cs.marginTop), b: x.b + parseFloat(cs.marginBottom) }; };
      const tiles = [...document.querySelectorAll('.news-tile')].map((t) => ({
        box: r(t), line: r(t.querySelector('.line')), lineW: getComputedStyle(t.querySelector('.line')).borderTopWidth, frame: getComputedStyle(t).boxShadow + ' ' + getComputedStyle(t).borderTopWidth,
        title: cap(t.querySelector('h2')), pic: r(t.querySelector('.card__media')), date: cap(t.querySelector('.b4')),
        text: cap(t.querySelector('.news-tile__text')), words: t.querySelector('.news-tile__text').textContent.trim(), btn: r(t.querySelector('.btn')), label: t.querySelector('.btn').textContent.trim(), links: t.querySelectorAll('a[href]').length, btnLink: t.querySelector('.btn').matches('a[href]'),
      }));
      const q = (s) => document.querySelector(s);
      return {
        main: r(q('#main')), offices: r(q('.offices')), tiles,
        intro: q('.news-grid') ? { text: cap(q('.intro__text')), color: getComputedStyle(q('.intro__text')).color } : null,
        h1: q('.news-post__head .h1') && { ...cap(q('.news-post__head .h1')), size: getComputedStyle(q('.news-post__head .h1')).fontSize, align: getComputedStyle(q('.news-post__head .h1')).textAlign },
        date: q('.news-post .intro__label') && cap(q('.news-post .intro__label')),
        paras: [...document.querySelectorAll('.news-prose > p')].map(cap),
        photos: [...document.querySelectorAll('.news-photo, .news-video')].map(r),
        arrows: [...document.querySelectorAll('.news-more__nav .arrow')].map(r),
        vp: q('[data-news-more-viewport]') && { ...r(q('[data-news-more-viewport]')), left: q('[data-news-more-viewport]').scrollLeft },
        prev: q('[data-news-more-prev]')?.disabled, next: q('[data-news-more-next]')?.disabled,
      };
    });
    // the tiles' inner spacing, the same on both pages
    const inner = (tiles) => tiles.every((t) => near(t.line.w, t.box.w, 0.6) && near(t.line.t, t.box.t) && parseFloat(t.lineW) > 0 && near(t.date.t - t.line.b, 30) && near(t.title.t - t.date.b, 20)
      && t.pic.t - t.title.b > 39.4 && near(t.pic.w, t.box.w, 0.6) && near(t.pic.l, t.box.l, 0.6) && near(t.text.t - t.pic.b, 40) && near(t.btn.t - t.text.b, 40) && t.text.b - t.text.t < 6 * 27 && /^none 0px$/.test(t.frame));

    // ---- the news page
    await p.goto(base + '/de/news/', { waitUntil: 'networkidle' });
    let g = await geo();
    const t0 = g.tiles[0];
    check(g.intro.color === 'rgb(191, 71, 44)', `${w}: introduction text red`, g.intro.color);
    check(g.tiles.length > 0 && near(t0.line.t - g.intro.text.b, phone ? 140 : 180, 1), `${w}: the first tiles ${phone ? 140 : 180} px below the introduction's text`, (t0.line.t - g.intro.text.b).toFixed(1));
    check(g.tiles.slice(0, per).every((t, i) => near(t.box.w, tw, 1) && near(t.box.l, side + i * (tw + 30), 1)), `${w}: ${per} tile${per > 1 ? 's' : ''} per row, ${tw.toFixed(1)} px${per > 1 ? ', 30 px apart' : ''}, ${side.toFixed(1)} px from the sides`, g.tiles.slice(0, per).map((t) => `${t.box.w.toFixed(1)}@${t.box.l.toFixed(1)}`).join(', '));
    check(inner(g.tiles), `${w}: every tile without a frame: the line, the date 30 px below it, the title 20 px below the date, the picture (as wide as the tile), the text (at most six lines) and the button 40 px apart`,
      JSON.stringify({ lineDate: (t0.date.t - t0.line.b).toFixed(1), dateTitle: (t0.title.t - t0.date.b).toFixed(1), titlePic: (t0.pic.t - t0.title.b).toFixed(1), picText: (t0.text.t - t0.pic.b).toFixed(1), textBtn: (t0.btn.t - t0.text.b).toFixed(1), frame: t0.frame }));
    const rows = []; for (let i = 0; i < g.tiles.length; i += per) rows.push(g.tiles.slice(i, i + per));
    check(rows.every((row) => row.every((t) => near(t.pic.t, row[0].pic.t) && near(t.line.t, row[0].line.t)) && row.some((t) => near(t.pic.t - t.title.b, 40))), `${w}: in each row the lines and pictures on one line, the pictures 40 px below the longest title`);
    const lowest = (row) => Math.max(...row.map((t) => t.btn.b));
    check(rows.slice(1).every((row, i) => near(row[0].line.t - lowest(rows[i]), phone ? 40 : 60)), `${w}: rows ${phone ? 40 : 60} px apart (the lowest button to the next lines)`, rows.slice(1).map((row, i) => (row[0].line.t - lowest(rows[i])).toFixed(1)).join(' '));
    check(g.tiles.every((t) => t.label === 'Mehr lesen' && t.btnLink && t.links === 1), `${w}: "Mehr lesen" on every tile, its only link (the title is not one)`);
    check(t0.words === FRANK && g.tiles.every((t) => /[.!?…]["'”’»)]?$/.test(t.words) && t.words.length <= 172), `${w}: texts in whole sentences (Frank's as in the file)`, t0.words.slice(0, 40));
    check(near(g.offices.t - lowest(rows[rows.length - 1]), phone ? 80 : 90), `${w}: offices band ${phone ? 80 : 90} px below the last row's lowest button`, (g.offices.t - lowest(rows[rows.length - 1])).toFixed(1));
    // the lines on screen: across the first row, one line above each tile, as long as the tile; nothing upright
    // between the tiles (no frames)
    await noBanner(p);
    let sy = await bring(p, t0.box.t);
    const above = await runs(p, { x: 0, y: Math.round(t0.line.t - sy), width: w, height: 1 });
    check(above.length === per && above.every(([s, n], i) => near(s, side + i * (tw + 30), 1.1) && near(n, tw, 1.1)), `${w}: one line above each tile of a row, as long as the tile`, JSON.stringify(above));
    if (per > 1) {
      const between = await runs(p, { x: Math.round(t0.box.r + 15), y: Math.round(t0.line.t - sy + 5), width: 1, height: Math.min(h - 160, Math.round(t0.box.h - 10)) });
      check(between.length === 0, `${w}: nothing between the tiles (no frames)`, JSON.stringify(between));
    }
    if (w === 1440) await p.screenshot({ path: `${process.env.OUT || '/tmp'}/news-1440.png`, clip: { x: 0, y: 150 - 60, width: 1440, height: 760 } });
    if (phone) await p.screenshot({ path: `${process.env.OUT || '/tmp'}/news-390.png`, clip: { x: 0, y: 90, width: 390, height: 754 } });

    // ---- a post (two paragraphs, a gallery of three pictures)
    await p.goto(base + '/de/news/frank-is-65/', { waitUntil: 'networkidle' });
    g = await geo();
    check(g.h1.size === (desk ? '55px' : '26px') && g.h1.align === 'center' && near(g.h1.l + g.h1.w / 2, w / 2, 1) && g.h1.w <= (phone ? 350 : 722) + 0.5, `${w}: title ${desk ? 55 : 26} px, centred, at most ${phone ? 350 : 722} px wide`, `${g.h1.size} ${g.h1.align} ${g.h1.w}`);
    check(near(g.h1.t - g.main.t, phone ? 100 : 120, 1), `${w}: title ${phone ? 100 : 120} px below the bar`, (g.h1.t - g.main.t).toFixed(1));
    if (phone) check(near(g.paras[0].t - g.date.b, 40) && near(g.date.t - g.h1.b, 120, 1), `${w}: date 120 px below the title, the text 40 px below it`, `${(g.date.t - g.h1.b).toFixed(1)} / ${(g.paras[0].t - g.date.b).toFixed(1)}`);
    else check(near(g.date.t, g.paras[0].t) && near(g.date.t - g.h1.b, 180, 1), `${w}: date level with the text, 180 px below the title`, `${g.date.t.toFixed(1)} / ${g.paras[0].t.toFixed(1)} / ${(g.date.t - g.h1.b).toFixed(1)}`);
    if (desk) check(near(g.paras[0].l, 415) && near(g.paras[0].w, 823), `${w}: text in the 823 px column at 415 px`, `${g.paras[0].l} ${g.paras[0].w}`);
    const lastPara = g.paras[g.paras.length - 1], pw = phone ? 350 : 610;
    check(near(g.photos[0].t - lastPara.b, phone ? 120 : 150, 1), `${w}: photos ${phone ? 120 : 150} px below the text`, (g.photos[0].t - lastPara.b).toFixed(1));
    check(g.photos.length === 3 && g.photos.every((f, i) => near(f.w, pw) && near(f.l + f.w / 2, w / 2, 1) && (i === 0 || near(f.t - g.photos[i - 1].b, 40))), `${w}: the gallery's three photos ${pw} px wide, centred, 40 px apart`, g.photos.map((f) => `${f.w.toFixed(0)}@${f.l.toFixed(1)}`).join(' '));
    const seen = g.tiles.filter((t) => t.box.l >= 0 && t.box.r <= w + 0.5), row = g.tiles[0];
    check(near(row.line.t - g.photos[2].b, 120, 1), `${w}: other posts 120 px below the photos`, (row.line.t - g.photos[2].b).toFixed(1));
    check(seen.length === Math.min(per, g.tiles.length) && seen.every((t, i) => near(t.box.w, tw, 1) && near(t.box.l, side + i * (tw + 30), 1)) && near(g.vp.l, side - 6, 1) && near(g.vp.w, w - 2 * side + 12, 1),
      `${w}: ${per} tile${per > 1 ? 's' : ''} in view, ${tw.toFixed(1)} px, in the column ${side.toFixed(1)} px from the sides`, `${seen.map((t) => `${t.box.w.toFixed(1)}@${t.box.l.toFixed(1)}`).join(', ')}; window ${g.vp.w.toFixed(1)} at ${g.vp.l.toFixed(1)}`);
    check(inner(g.tiles) && g.tiles.every((t) => near(t.pic.t - t.title.b, 40)), `${w}: the other posts' tiles as on the news page, each picture 40 px below its own title (no row to line up with)`,
      g.tiles.map((t) => (t.pic.t - t.title.b).toFixed(0)).join(' '));
    // the row is as high as its tallest tile, in view or not, so the arrows stay put while it moves
    const [a1, a2] = g.arrows, rowEnd = g.vp.b - 6, tallest = Math.max(...g.tiles.map((t) => t.btn.b));
    check(near(rowEnd, tallest) && near(a1.t - rowEnd, 40) && near(a2.l - a1.r, phone ? 10 : 15) && near(g.offices.t - a1.b, phone ? 80 : 90) && near((a1.l + a2.r) / 2, w / 2, 1) && a1.w === 50, `${w}: arrows 50 px, 40 px below the row (its tallest tile), ${phone ? 10 : 15} px apart, centred, ${phone ? 80 : 90} px above the offices`, `${(a1.t - rowEnd).toFixed(1)} ${(a2.l - a1.r).toFixed(1)} ${(g.offices.t - a1.b).toFixed(1)} x ${a1.l}/${a2.l}`);
    // centred on the file's pair of 42 px arrows (670.5 / 727.5 at 1440, 148 / 200 at 390), now 50 px
    if (w === 1440 || w === 390) check(near(a1.l, w === 1440 ? 662.5 : 140) && near(a2.l, w === 1440 ? 727.5 : 200), `${w}: arrows centred where the file has them (${w === 1440 ? '662.5, 727.5' : '140, 200'})`, `${a1.l} ${a2.l}`);
    const more = g.tiles.length > per;
    check(g.prev === true && g.next === !more, `${w}: at the start the left arrow grey, the right one ${more ? 'green' : 'grey'}`);
    // the focus ring (4 px around the button) stays inside the scrolling window
    // back and forth with the keyboard, so the browser shows the ring
    await p.focus('.news-more .news-tile .btn');
    await p.keyboard.press('Shift+Tab');
    await p.keyboard.press('Tab');
    await p.waitForTimeout(400); // the ring fades in
    const ring = await p.evaluate(() => {
      const v = document.querySelector('[data-news-more-viewport]').getBoundingClientRect(), x = document.activeElement.getBoundingClientRect();
      return { left: x.left - v.left, bottom: v.bottom - x.bottom, ring: getComputedStyle(document.activeElement, '::before').boxShadow };
    });
    check(ring.left >= 4 && ring.bottom >= 4 && /4px/.test(ring.ring), `${w}: the first button's focus ring not cut off by the row's window`, JSON.stringify(ring));
    await p.evaluate(() => document.activeElement.blur());
    await noBanner(p);
    if (more) {
      await p.click('[data-news-more-next]');
      await p.waitForTimeout(900);
      g = await geo();
      const now = g.tiles.filter((t) => t.box.l >= -0.5 && t.box.r <= w + 0.5);
      check(near(g.vp.left, tw + 30, 2) && g.prev === false && near(now[0].box.l, side, 1), `${w}: right arrow moves the row by one tile and the space after it; the next tile at the column's edge`, `${g.vp.left} vs ${(tw + 30).toFixed(1)}; ${now[0].box.l.toFixed(1)}`);
      sy = await bring(p, now[0].box.t);
      if (w === 1440 || phone) await p.screenshot({ path: `${process.env.OUT || '/tmp'}/more-${w}.png`, clip: { x: 0, y: 150 - 40, width: w, height: Math.min(h - 110, row.box.h + 200) } });
      await p.click('[data-news-more-prev]');
      await p.waitForTimeout(900);
      g = await geo();
      check(near(g.vp.left, 0, 2) && g.prev === true, `${w}: left arrow back`, `${g.vp.left}`);
      await p.evaluate(() => { const v = document.querySelector('[data-news-more-viewport]'); v.style.scrollBehavior = 'auto'; v.scrollLeft = v.scrollWidth; });
      await p.waitForTimeout(400);
      g = await geo();
      const end = g.tiles.filter((t) => t.box.l >= -0.5 && t.box.r <= w + 0.5);
      check(g.next === true && g.prev === false && near(end[end.length - 1].box.r, w - side, 1), `${w}: at the end the right arrow grey, the last tile at the column's edge`, end.length ? end[end.length - 1].box.r.toFixed(1) : 'none');
    }
    await p.close();
  }
  // without JavaScript: the tiles are there, the arrows stay grey
  const ctx = await b.newContext({ javaScriptEnabled: false, viewport: { width: 1440, height: 900 } });
  const q = await ctx.newPage();
  await q.goto(base + '/de/news/frank-is-65/');
  const nojs = await q.evaluate(() => ({ tiles: document.querySelectorAll('.news-more .news-tile').length, arrows: [...document.querySelectorAll('.news-more__nav .arrow')].every((a) => a.disabled) }));
  check(nojs.tiles > 0 && nojs.arrows, 'without JavaScript: the other posts are there, the arrows grey', JSON.stringify(nojs));
  await b.close();
  console.log(bad ? `${bad} failed` : 'all passed');
})();
