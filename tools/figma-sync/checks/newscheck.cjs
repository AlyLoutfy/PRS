// News pages against Figma "Aktuelles", "Phone Aktuelles", "Aktuelles Bericht" and its phone frame (8 Dec, evening):
// the tiles (480 px at 1440 with a 397 px column 41.5 px in, phones 43 px in; title, picture, date, text, button
// 30 px apart, the pictures of a row on one line; straight between the introduction and the offices band), and a
// post (title centred 120/100 px below the bar, the date level with the text, photos 610/350 px centred 30/20 px
// apart, the row of other posts 120 px below, the arrows 30/20 px below it, 15/10 px apart, 90/40 px above the
// offices band; the arrows move the row by one tile). usage: node newscheck.cjs <base> (e.g. http://127.0.0.1:8766/PRS)
const { chromium } = require('playwright');
const base = process.argv[2];
let bad = 0;
const check = (ok, what, info = '') => { if (!ok) bad++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${what}${info ? ` (${info})` : ''}`); };
const near = (a, b, d = 0.6) => Math.abs(a - b) < d;
(async () => {
  const b = await chromium.launch();
  for (const [w, h] of [[1440, 900], [834, 1112], [390, 844]]) {
    const phone = w < 640, desk = w >= 1100;
    const p = await b.newPage({ viewport: { width: w, height: h } });
    await p.addInitScript(() => { try { sessionStorage.setItem('prs-intro', '1'); } catch {} });
    // page geometry in document coordinates; cap(): the trimmed box of a text (its capitals to its baseline)
    const geo = () => p.evaluate(() => {
      const r = (el) => { const x = el.getBoundingClientRect(); return { l: x.left, t: x.top + scrollY, w: x.width, h: x.height, r: x.right, b: x.bottom + scrollY }; };
      const cap = (el) => { const x = r(el), cs = getComputedStyle(el); return { ...x, t: x.t - parseFloat(cs.marginTop), b: x.b + parseFloat(cs.marginBottom) }; };
      const tiles = [...document.querySelectorAll('.news-tile')].map((t) => ({
        box: r(t), shadow: getComputedStyle(t).boxShadow, title: cap(t.querySelector('h2')), pic: r(t.querySelector('.card__media')), date: cap(t.querySelector('.b4')),
        text: cap(t.querySelector('.news-tile__text')), btn: r(t.querySelector('.btn')), label: t.querySelector('.btn').textContent.trim(),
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
        vp: q('[data-news-more-viewport]') && { left: q('[data-news-more-viewport]').scrollLeft, w: q('[data-news-more-viewport]').clientWidth },
        prev: q('[data-news-more-prev]')?.disabled, next: q('[data-news-more-next]')?.disabled,
      };
    });

    // ---- the news page
    await p.goto(base + '/de/news/', { waitUntil: 'networkidle' });
    let g = await geo();
    const per = desk ? 3 : phone ? 1 : 2, tw = w / per, t0 = g.tiles[0];
    check(g.intro.color === 'rgb(191, 71, 44)', `${w}: introduction text red`, g.intro.color);
    check(near(t0.box.t, g.intro.section.b) && g.tiles.length > 0, `${w}: tiles straight below the introduction (180/120 px below its text)`, `${(t0.box.t - g.intro.section.b).toFixed(1)}`);
    check(g.tiles.slice(0, per).every((t, i) => near(t.box.w, tw, 1) && near(t.box.l, i * tw, 1)), `${w}: ${per} tile${per > 1 ? 's' : ''} per row across the width (${tw.toFixed(1)} px)`, g.tiles.slice(0, per).map((t) => t.box.w.toFixed(1)).join(', '));
    const colX = phone ? 43 : desk ? Math.max(30, (tw - 397) / 2) : Math.max(30, (tw - 397) / 2);
    check(near(t0.pic.l - t0.box.l, colX, 1) && near(t0.pic.w, Math.min(397, tw - 2 * colX), 1), `${w}: content column ${Math.min(397, tw - 2 * colX).toFixed(1)} px, ${colX.toFixed(1)} px in`, `${(t0.pic.l - t0.box.l).toFixed(1)} / ${t0.pic.w.toFixed(1)}`);
    check(near(t0.title.t - t0.box.t, phone ? 24 : 30), `${w}: title ${phone ? 24 : 30} px below the frame`, (t0.title.t - t0.box.t).toFixed(1));
    const sp = g.tiles.every((t) => near(t.date.t - t.pic.b, 30) && near(t.text.t - t.date.b, 30) && near(t.btn.t - t.text.b, 30) && t.text.b - t.text.t < 4 * 27);
    check(sp, `${w}: picture, date, text (at most four lines) and button 30 px apart in every tile`);
    const rows = []; for (let i = 0; i < g.tiles.length; i += per) rows.push(g.tiles.slice(i, i + per));
    check(rows.every((row) => row.every((t) => near(t.pic.t, row[0].pic.t) && near(t.box.h, row[0].box.h))), `${w}: in each row the pictures on one line, the frames equally high`);
    check(rows.every((row) => row.some((t) => near(t.pic.t - t.title.b, 30))), `${w}: 30 px below the longest title of a row`);
    check(g.tiles.every((t) => t.label === 'Mehr lesen' && /inset/.test(t.shadow)), `${w}: "Mehr lesen", a frame on every tile`, g.tiles[0].shadow);
    const last = g.tiles[g.tiles.length - 1];
    check(near(last.box.b, g.offices.t), `${w}: offices band straight below the last row`, (g.offices.t - last.box.b).toFixed(1));

    // ---- a post (two paragraphs, a gallery of three pictures)
    await p.goto(base + '/de/news/frank-is-65/', { waitUntil: 'networkidle' });
    g = await geo();
    check(g.h1.size === (desk ? '55px' : '26px') && g.h1.align === 'center' && near(g.h1.l + g.h1.w / 2, w / 2, 1) && g.h1.w <= (phone ? 350 : 722) + 0.5, `${w}: title ${desk ? 55 : 26} px, centred, at most ${phone ? 350 : 722} px wide`, `${g.h1.size} ${g.h1.align} ${g.h1.w}`);
    check(near(g.h1.t - g.main.t, phone ? 100 : 120, 1), `${w}: title ${phone ? 100 : 120} px below the bar`, (g.h1.t - g.main.t).toFixed(1));
    if (phone) check(near(g.paras[0].t - g.date.b, 30) && near(g.date.t - g.h1.b, 120, 1), `${w}: date 120 px below the title, the text 30 px below it`, `${(g.date.t - g.h1.b).toFixed(1)} / ${(g.paras[0].t - g.date.b).toFixed(1)}`);
    else check(near(g.date.t, g.paras[0].t) && near(g.date.t - g.h1.b, 180, 1), `${w}: date level with the text, 180 px below the title`, `${g.date.t.toFixed(1)} / ${g.paras[0].t.toFixed(1)} / ${(g.date.t - g.h1.b).toFixed(1)}`);
    if (desk) check(near(g.paras[0].l, 415) && near(g.paras[0].w, 823), `${w}: text in the 823 px column at 415 px`, `${g.paras[0].l} ${g.paras[0].w}`);
    const lastPara = g.paras[g.paras.length - 1], pw = phone ? 350 : 610;
    check(near(g.photos[0].t - lastPara.b, phone ? 120 : 150, 1), `${w}: photos ${phone ? 120 : 150} px below the text`, (g.photos[0].t - lastPara.b).toFixed(1));
    check(g.photos.length === 3 && g.photos.every((f, i) => near(f.w, pw) && near(f.l + f.w / 2, w / 2, 1) && (i === 0 || near(f.t - g.photos[i - 1].b, phone ? 20 : 30))), `${w}: the gallery's three photos ${pw} px wide, centred, ${phone ? 20 : 30} px apart`, g.photos.map((f) => `${f.w.toFixed(0)}@${f.l.toFixed(1)}`).join(' '));
    const row = g.tiles[0].box;
    check(near(row.t - g.photos[2].b, 120, 1), `${w}: other posts 120 px below the photos`, (row.t - g.photos[2].b).toFixed(1));
    check(near(row.w, tw, 1) && near(g.vp.w, w, 1), `${w}: ${per} tile${per > 1 ? 's' : ''} in view`, `${row.w.toFixed(1)} of ${g.vp.w}`);
    const [a1, a2] = g.arrows;
    check(near(a1.t - row.b, phone ? 20 : 30) && near(a2.l - a1.r, phone ? 10 : 15) && near(g.offices.t - a1.b, phone ? 40 : 90) && near((a1.l + a2.r) / 2, w / 2, 1), `${w}: arrows ${phone ? 20 : 30} px below, ${phone ? 10 : 15} px apart, centred, ${phone ? 40 : 90} px above the offices`, `${(a1.t - row.b).toFixed(1)} ${(a2.l - a1.r).toFixed(1)} ${(g.offices.t - a1.b).toFixed(1)} x ${a1.l}/${a2.l}`);
    if (w === 1440 || w === 390) check(near(a1.l, w === 1440 ? 670.5 : 148) && near(a2.l, w === 1440 ? 727.5 : 200), `${w}: arrows where the file has them (${w === 1440 ? '670.5, 727.5' : '148, 200'})`);
    check(g.prev === true && g.next === false, `${w}: at the start the left arrow grey, the right one green`);
    await p.click('[data-news-more-next]');
    await p.waitForTimeout(900);
    g = await geo();
    check(near(g.vp.left, tw, 2) && g.prev === false, `${w}: right arrow moves the row by one tile`, `${g.vp.left} vs ${tw.toFixed(1)}`);
    await p.click('[data-news-more-prev]');
    await p.waitForTimeout(900);
    g = await geo();
    check(near(g.vp.left, 0, 2) && g.prev === true, `${w}: left arrow back`, `${g.vp.left}`);
    await p.evaluate(() => { const v = document.querySelector('[data-news-more-viewport]'); v.style.scrollBehavior = 'auto'; v.scrollLeft = v.scrollWidth; });
    await p.waitForTimeout(400);
    g = await geo();
    check(g.next === true && g.prev === false, `${w}: at the end the right arrow grey`);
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
