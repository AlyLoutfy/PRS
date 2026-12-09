// News pages against Figma "Aktuelles", "Phone Aktuelles", "Aktuelles Bericht" and its phone frame (8 Dec, 22:29 UTC;
// spacing of 9 Dec, 11:01 UTC): the tiles (a grid of 0.6 px frames, 46 px from the sides at 1440 and 20 px on phones,
// 449 px wide at 1440; the content 30 px from the top and bottom, 26 px from the sides, phones 20 px; the picture
// 40 px below the title (phones 30), the date and the text 30 px apart, the button 40 px below the text, the pictures
// of a row on one line; edges that tiles share drawn once; straight below the introduction, 90/80 px above the
// offices band; the texts in whole sentences), and a post (title centred 120/100 px below the bar, the date level
// with the text (phones: 40 px above it), photos 610/350 px centred 40 px apart, the row of other posts 120 px below
// and 46/20 px from the sides, the 50 px arrows 40 px below it, 15/10 px apart, 90/80 px above the offices band; the
// arrows move the row by one tile and its frame stays whole). usage: node newscheck.cjs <base> (e.g. http://127.0.0.1:8766/PRS)
const { chromium } = require('playwright');
const sharp = require('sharp');
const base = process.argv[2];
let bad = 0;
const check = (ok, what, info = '') => { if (!ok) bad++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${what}${info ? ` (${info})` : ''}`); };
const near = (a, b, d = 0.6) => Math.abs(a - b) < d;
const FRANK = '65 years and still going strong! Our co-founder, Frank Cuypers, has decided that retirement is just a word — certainly not for him!';
// the dark runs along a strip of the screen one pixel thin (on white: the frames' lines), as [start, length]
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
// the level lines along a tile's left padding: above it and below it, read in two parts when the tile is taller than
// the window (the window is left where it was); positions from 5 px above the tile
async function levels(p, box, sy, h) {
  const x = Math.round(box.l + 10);
  if (box.h + 10 <= h - 160) return runs(p, { x, y: box.t - sy - 5, width: 1, height: box.h + 10 });
  const top = await runs(p, { x, y: box.t - sy - 5, width: 1, height: 40 });
  const sy2 = await bring(p, box.b);
  const bottom = (await runs(p, { x, y: box.b - sy2 - 20, width: 1, height: 40 })).map(([s, n]) => [s + box.h - 15, n]);
  await bring(p, box.t);
  return [...top, ...bottom];
}
// the event banner floats over the corner of the window: away while the lines are looked at
const noBanner = (p) => p.addStyleTag({ content: '.event-banner { display: none !important; }' });
(async () => {
  const b = await chromium.launch();
  for (const [w, h] of [[1440, 900], [834, 1112], [390, 844]]) {
    const phone = w < 640, desk = w >= 1100;
    const side = Math.max(Math.min(Math.max(20, w * 0.03194), 46), (w - 1348) / 2), pad = phone ? 20 : 26, top = 30;
    const p = await b.newPage({ viewport: { width: w, height: h } });
    await p.addInitScript(() => { try { sessionStorage.setItem('prs-intro', '1'); } catch {} });
    // page geometry in document coordinates; cap(): the trimmed box of a text (its capitals to its baseline)
    const geo = () => p.evaluate(() => {
      const r = (el) => { const x = el.getBoundingClientRect(); return { l: x.left, t: x.top + scrollY, w: x.width, h: x.height, r: x.right, b: x.bottom + scrollY }; };
      const cap = (el) => { const x = r(el), cs = getComputedStyle(el); return { ...x, t: x.t - parseFloat(cs.marginTop), b: x.b + parseFloat(cs.marginBottom) }; };
      const tiles = [...document.querySelectorAll('.news-tile')].map((t) => ({
        box: r(t), title: cap(t.querySelector('h2')), pic: r(t.querySelector('.card__media')), date: cap(t.querySelector('.b4')),
        text: cap(t.querySelector('.news-tile__text')), words: t.querySelector('.news-tile__text').textContent.trim(), btn: r(t.querySelector('.btn')), label: t.querySelector('.btn').textContent.trim(), links: t.querySelectorAll('a[href]').length, btnLink: t.querySelector('.btn').matches('a[href]'),
      }));
      const q = (s) => document.querySelector(s);
      return {
        main: r(q('#main')), offices: r(q('.offices')), tiles,
        intro: q('.news-grid') ? { section: r(q('.intro')), color: getComputedStyle(q('.intro__text')).color } : null,
        h1: q('.news-post__head .h1') && { ...cap(q('.news-post__head .h1')), size: getComputedStyle(q('.news-post__head .h1')).fontSize, align: getComputedStyle(q('.news-post__head .h1')).textAlign },
        date: q('.news-post .intro__label') && cap(q('.news-post .intro__label')),
        paras: [...document.querySelectorAll('.news-prose > p')].map(cap),
        photos: [...document.querySelectorAll('.news-photo, .news-video')].map(r),
        arrows: [...document.querySelectorAll('.news-more__nav .arrow')].map(r),
        vp: q('[data-news-more-viewport]') && { ...r(q('[data-news-more-viewport]')), left: q('[data-news-more-viewport]').scrollLeft, cw: q('[data-news-more-viewport]').clientWidth },
        prev: q('[data-news-more-prev]')?.disabled, next: q('[data-news-more-next]')?.disabled,
      };
    });

    // ---- the news page
    await p.goto(base + '/de/news/', { waitUntil: 'networkidle' });
    let g = await geo();
    const per = desk ? 3 : phone ? 1 : 2, tw = (w - 2 * side) / per, t0 = g.tiles[0];
    check(g.intro.color === 'rgb(191, 71, 44)', `${w}: introduction text red`, g.intro.color);
    check(near(t0.box.t, g.intro.section.b) && g.tiles.length > 0, `${w}: tiles straight below the introduction (180/120 px below its text)`, `${(t0.box.t - g.intro.section.b).toFixed(1)}`);
    check(g.tiles.slice(0, per).every((t, i) => near(t.box.w, tw, 1) && near(t.box.l, side + i * tw, 1)), `${w}: ${per} tile${per > 1 ? 's' : ''} per row, ${tw.toFixed(1)} px, ${side.toFixed(1)} px from the sides`, g.tiles.slice(0, per).map((t) => `${t.box.w.toFixed(1)}@${t.box.l.toFixed(1)}`).join(', '));
    check(near(t0.pic.l - t0.box.l, pad, 1) && near(t0.pic.w, tw - 2 * pad, 1), `${w}: content ${(tw - 2 * pad).toFixed(1)} px, ${pad} px in${w === 1440 ? ' (397 in the file)' : ''}`, `${(t0.pic.l - t0.box.l).toFixed(1)} / ${t0.pic.w.toFixed(1)}`);
    check(near(t0.title.t - t0.box.t, top), `${w}: title ${top} px below the frame`, (t0.title.t - t0.box.t).toFixed(1));
    const sp = g.tiles.every((t) => near(t.date.t - t.pic.b, 30) && near(t.text.t - t.date.b, 30) && near(t.btn.t - t.text.b, 40) && t.text.b - t.text.t < 6 * 27);
    check(sp, `${w}: picture, date and text (at most six lines) 30 px apart, the button 40 px below the text in every tile`);
    const rows = []; for (let i = 0; i < g.tiles.length; i += per) rows.push(g.tiles.slice(i, i + per));
    check(rows.every((row) => row.every((t) => near(t.pic.t, row[0].pic.t) && near(t.box.h, row[0].box.h))), `${w}: in each row the pictures on one line, the frames equally high`);
    check(rows.every((row) => row.some((t) => near(t.pic.t - t.title.b, phone ? 30 : 40))), `${w}: the pictures ${phone ? 30 : 40} px below the longest title of a row`);
    check(rows.every((row) => row.some((t) => near(t.box.b - t.btn.b, top)) && row.every((t) => t.box.b - t.btn.b > top - 0.6)), `${w}: the frames end ${top} px below the lowest button of a row`);
    check(g.tiles.every((t) => t.label === 'Mehr lesen' && t.btnLink && t.links === 1), `${w}: "Mehr lesen" on every tile, its only link (the title is not one)`);
    check(t0.words === FRANK && g.tiles.every((t) => /[.!?…]["'”’»)]?$/.test(t.words) && t.words.length <= 172), `${w}: texts in whole sentences (Frank's as in the file)`, t0.words.slice(0, 40));
    const last = g.tiles[g.tiles.length - 1];
    check(near(g.offices.t - last.box.b, phone ? 80 : 90), `${w}: offices band ${phone ? 80 : 90} px below the last row`, (g.offices.t - last.box.b).toFixed(1));
    // the lines: across the first row in its top padding (the upright lines), down the first tile's left padding (the
    // level ones: above the first row and between the first two); every line one pixel, shared ones once
    await noBanner(p);
    let sy = await bring(p, t0.box.t);
    const across = await runs(p, { x: 0, y: t0.box.t - sy + 10, width: w, height: 1 });
    check(across.length === per + 1 && across.every(([, n]) => n === 1) && near(across[0][0], side, 1.1), `${w}: ${per + 1} upright lines across a row, one pixel each, the first ${side.toFixed(1)} px in`, JSON.stringify(across));
    const down = await levels(p, t0.box, sy, h);
    check(down.length === 2 && down.every(([, n]) => n === 1) && near(down[0][0], 5, 1.1) && near(down[1][0], 5 + t0.box.h - 1, 1.1), `${w}: level lines above the first row and between the first two, one pixel each`, JSON.stringify(down));
    if (w === 1440) {
      // a last row that is not full: the lone tile closed on all four sides, nothing below the empty places
      const lone = g.tiles.length % 3 ? last : null;
      if (lone) {
        sy = await bring(p, lone.box.t);
        const l = await runs(p, { x: 0, y: lone.box.t - sy + 10, width: w, height: 1 });
        const under = await runs(p, { x: Math.round(lone.box.r + 10), y: lone.box.t - sy - 5, width: 1, height: 40 });
        check(l.length === 2 && under.length === 1, `${w}: a last row with ${g.tiles.length % 3} tile${g.tiles.length % 3 > 1 ? 's' : ''} closed, the empty places open below the row above`, `${JSON.stringify(l)} ${JSON.stringify(under)}`);
      }
      await bring(p, t0.box.t);
      await p.screenshot({ path: `${process.env.OUT || '/tmp'}/news-1440.png`, clip: { x: 0, y: 150 - 60, width: 1440, height: 760 } });
    }
    if (phone) {
      await bring(p, t0.box.t);
      await p.screenshot({ path: `${process.env.OUT || '/tmp'}/news-390.png`, clip: { x: 0, y: 90, width: 390, height: 754 } });
    }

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
    const row = g.tiles[0].box;
    check(near(row.t - g.photos[2].b, 120, 1), `${w}: other posts 120 px below the photos`, (row.t - g.photos[2].b).toFixed(1));
    check(near(row.w, tw, 1) && near(g.vp.l, side, 1) && near(g.vp.w, w - 2 * side, 1), `${w}: ${per} tile${per > 1 ? 's' : ''} in view, ${side.toFixed(1)} px from the sides`, `${row.w.toFixed(1)} of ${g.vp.w.toFixed(1)} at ${g.vp.l.toFixed(1)}`);
    check(near(g.tiles[0].pic.l - row.l, pad, 1) && near(g.tiles[0].title.t - row.t, top), `${w}: content ${pad} px from the sides, ${top} px from the top`);
    const [a1, a2] = g.arrows;
    check(near(a1.t - row.b, 40) && near(a2.l - a1.r, phone ? 10 : 15) && near(g.offices.t - a1.b, phone ? 80 : 90) && near((a1.l + a2.r) / 2, w / 2, 1) && a1.w === 50, `${w}: arrows 50 px, 40 px below, ${phone ? 10 : 15} px apart, centred, ${phone ? 80 : 90} px above the offices`, `${(a1.t - row.b).toFixed(1)} ${(a2.l - a1.r).toFixed(1)} ${(g.offices.t - a1.b).toFixed(1)} x ${a1.l}/${a2.l}`);
    // centred on the file's pair of 42 px arrows (670.5 / 727.5 at 1440, 148 / 200 at 390), now 50 px
    if (w === 1440 || w === 390) check(near(a1.l, w === 1440 ? 662.5 : 140) && near(a2.l, w === 1440 ? 727.5 : 200), `${w}: arrows centred where the file has them (${w === 1440 ? '662.5, 727.5' : '140, 200'})`, `${a1.l} ${a2.l}`);
    check(g.prev === true && g.next === false, `${w}: at the start the left arrow grey, the right one green`);
    await noBanner(p);
    sy = await bring(p, row.t);
    const frame = async () => [await runs(p, { x: 0, y: row.t - sy + 10, width: w, height: 1 }), await levels(p, row, sy, h)];
    let [ac, dn] = await frame();
    check(ac.length === per + 1 && ac.every(([, n]) => n === 1) && near(ac[0][0], side, 1.1) && dn.length === 2 && dn.every(([, n]) => n === 1), `${w}: the row framed, ${per + 1} upright lines, one pixel each`, `${JSON.stringify(ac)} ${JSON.stringify(dn)}`);
    await p.click('[data-news-more-next]');
    await p.waitForTimeout(900);
    g = await geo();
    check(near(g.vp.left, tw, 2) && g.prev === false, `${w}: right arrow moves the row by one tile`, `${g.vp.left} vs ${tw.toFixed(1)}`);
    sy = await bring(p, row.t);
    [ac, dn] = await frame();
    check(ac.length === per + 1 && ac.every(([, n]) => n === 1) && near(ac[0][0], side, 1.1), `${w}: moved, the frame still whole`, JSON.stringify(ac));
    if (w === 1440 || phone) await p.screenshot({ path: `${process.env.OUT || '/tmp'}/more-${w}.png`, clip: { x: 0, y: 150 - 40, width: w, height: Math.min(h - 110, row.h + 200) } });
    await p.click('[data-news-more-prev]');
    await p.waitForTimeout(900);
    g = await geo();
    check(near(g.vp.left, 0, 2) && g.prev === true, `${w}: left arrow back`, `${g.vp.left}`);
    await p.evaluate(() => { const v = document.querySelector('[data-news-more-viewport]'); v.style.scrollBehavior = 'auto'; v.scrollLeft = v.scrollWidth; });
    await p.waitForTimeout(400);
    g = await geo();
    check(g.next === true && g.prev === false, `${w}: at the end the right arrow grey`);
    sy = await bring(p, row.t);
    [ac] = await frame();
    check(ac.length === per + 1 && ac.every(([, n]) => n === 1), `${w}: at the end the frame whole`, JSON.stringify(ac));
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
