// The client's message of 17 Dec.
// 1. The chapters on #F7F7F4 (--chapter; #FAFAF8 and its gradients gone, space.ts `ground`): on the home page the
//    method with the three services below it, and the audience with «Unsere Kunden» (quotes and logos); on Expertise
//    from «Unsere Kunden» down to the offices band, the enquiry included; on PRS Academy «Unser Lehrplan» with its topics
//    and the next course; every other page white, About us with its partners too. A chapter's sections are #F7F7F4
//    across their own spaces; the tone fades in over the bottom space of the section before it and out over the top
//    space of the one after it (smoothstep in five stops), so no edge shows. Checked in the sections' styles (the three
//    languages) and in the pixels of a full-page screenshot, in the left margin where nothing stands: the tone in a
//    chapter's spaces; white, half-way and the tone along each fade, which changes by no more than 2 levels from one
//    pixel to the next and only one way; no step where two sections meet.
// 2. The preview's switches (lib/proposals.ts): the tone (?tone=f5f5f1|f3f3ef, kept from page to page) and a post's
//    smaller text (?text=a|b: 18/27 on desktop, 16/24 on iPads and phones; B in the 640 px column).
// 3. The way back on the curriculum and on a post in the design of «Alle Beiträge» (below a post): the same font, size,
//    weight and colour, the same arrow pointing left, 10 px from the text, green under the pointer without moving; its
//    capitals 60 px below the bar and 60 px from its baseline to the next capitals (the label, the post's topic and
//    date), at the left of the page's column; in the three languages.
// 4. No italics: every text upright, the post that had them too, and em, i, cite, dfn, var and address.
// 5. «PRS Academy» for «Prime Re Academy» in the older posts: none of the old name in the built pages, and the Studio
//    without an italic button (both with the dist folder given).
// usage: node dec17check.cjs <base url> [dist dir]   (e.g. http://127.0.0.1:8766/PRS /home/user/PRS/dist)
const { chromium, devices } = require('playwright');
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const base = process.argv[2], dist = process.argv[3];
let bad = 0;
const check = (ok, what, info = '') => { if (!ok) bad++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${what}${info ? ` (${info})` : ''}`); };
const near = (a, b, t = 1) => Math.abs(a - b) <= t;
// screenshots at one pixel per CSS pixel, so a pixel's place is the page's
const SIZES = [
  ['desktop', { viewport: { width: 1440, height: 900 } }],
  ['iPad', { viewport: { width: 834, height: 1194 } }],
  ['phone', { ...devices['iPhone 13'], deviceScaleFactor: 1 }],
];
const TONE = [247, 247, 244], WHITE = [255, 255, 255], MID = [251, 251, 249.5];
const GREEN = 'rgb(94, 138, 104)';
const POST = 'afsa-final-phase';

// a PNG screenshot's pixels (8-bit RGB or RGBA, not interlaced: what Chromium writes)
function png(buf) {
  let p = 8, w, h, ct;
  const idat = [];
  while (p < buf.length) {
    const len = buf.readUInt32BE(p), type = buf.toString('ascii', p + 4, p + 8), data = buf.subarray(p + 8, p + 8 + len);
    if (type === 'IHDR') {
      w = data.readUInt32BE(0); h = data.readUInt32BE(4); ct = data[9];
      if (data[8] !== 8 || data[12] !== 0) throw new Error('png: 8-bit, not interlaced only');
    } else if (type === 'IDAT') idat.push(data);
    else if (type === 'IEND') break;
    p += 12 + len;
  }
  const bpp = ct === 6 ? 4 : ct === 2 ? 3 : 0;
  if (!bpp) throw new Error(`png: colour type ${ct}`);
  const raw = zlib.inflateSync(Buffer.concat(idat)), stride = w * bpp, px = Buffer.alloc(h * stride);
  for (let y = 0; y < h; y++) {
    const f = raw[y * (stride + 1)], line = raw.subarray(y * (stride + 1) + 1, (y + 1) * (stride + 1)), o = y * stride;
    for (let x = 0; x < stride; x++) {
      const a = x >= bpp ? px[o + x - bpp] : 0, b = y ? px[o - stride + x] : 0, c = x >= bpp && y ? px[o - stride + x - bpp] : 0;
      let v = line[x];
      if (f === 1) v += a;
      else if (f === 2) v += b;
      else if (f === 3) v += (a + b) >> 1;
      else if (f === 4) { const q = a + b - c, pa = Math.abs(q - a), pb = Math.abs(q - b), pc = Math.abs(q - c); v += pa <= pb && pa <= pc ? a : pb <= pc ? b : c; }
      px[o + x] = v & 255;
    }
  }
  return { w, h, at: (x, y) => { const i = Math.round(Math.min(h - 1, Math.max(0, y))) * stride + Math.round(x) * bpp; return [px[i], px[i + 1], px[i + 2]]; } };
}
const close = (c, want, t = 1.5) => c.every((v, i) => Math.abs(v - want[i]) <= t);
const hex = (c) => `#${c.map((v) => v.toString(16).padStart(2, '0')).join('')}`;

// the grounds each page should have, in order (a section's id, else its first class): the rest of its sections white
const EXPECT = {
  '': [['intro', 'into'], ['tb', 'chapter'], ['cards-section', 'chapter'], ['#arbeitsweise', 'out'], ['cards-section', 'into'], ['tb', 'chapter'], ['#kunden', 'chapter'], ['quotes', 'chapter'], ['clients', 'chapter'], ['#aktuelles', 'out']],
  'expertise/': [['cards-section', 'into'], ['#kunden', 'chapter'], ['quote-block', 'chapter'], ['clients', 'chapter'], ['intro', 'chapter']],
  'academy/': [['cards-section', 'into'], ['intro', 'chapter'], ['topics', 'chapter'], ['#veranstaltung', 'chapter'], ['quotes', 'out']],
};
const WHITE_PAGES = ['about/', 'team/', 'curriculum/', 'news/', `news/${POST}/`, 'contact/', 'legal/', 'guest/'];

// every section with space (.sp): its key, its ground (space.ts writes it as --sp-g), its place on the page
const sections = () => [...document.querySelectorAll('.sp')].map((el) => {
  const g = el.style.getPropertyValue('--sp-g').replace(/\s+/g, '');
  const kind = !g ? '-' : g === 'linear-gradient(var(--chapter),var(--chapter))' ? 'chapter'
    : /^linear-gradient\(transparentcalc\(100%-var\(--bottom\)\*1\)/.test(g) ? 'into'
    : /^linear-gradient\(var\(--chapter\)calc\(var\(--top\)\*0\)/.test(g) ? 'out' : `?${g.slice(0, 60)}`;
  const r = el.getBoundingClientRect(), s = getComputedStyle(el);
  return {
    key: el.id ? `#${el.id}` : el.classList[0], kind, drawn: s.backgroundImage !== 'none', shown: el.checkVisibility(),
    top: r.top + scrollY, bottom: r.bottom + scrollY, pt: parseFloat(s.paddingTop), pb: parseFloat(s.paddingBottom),
  };
});
// hide what stays on screen (the bar, the event tab, back to top), so it does not cover a section in the screenshot
const unfix = () => {
  for (const el of document.querySelectorAll('body *')) {
    const p = getComputedStyle(el).position;
    if (p === 'fixed' || p === 'sticky') el.style.setProperty('visibility', 'hidden', 'important');
  }
};
const go = async (p, url) => {
  const res = await p.goto(url, { waitUntil: 'networkidle' });
  await p.evaluate(() => document.fonts.ready);
  return res && res.ok();
};

(async () => {
  const b = await chromium.launch();

  // 1. the chapters: their styles in the three languages (desktop), their pixels in German on every size
  {
    const ctx = await b.newContext(SIZES[0][1]);
    await ctx.addInitScript(() => sessionStorage.setItem('prs-intro', '1'));
    const p = await ctx.newPage();
    await go(p, `${base}/de/`);
    const pal = await p.evaluate(() => {
      const s = getComputedStyle(document.documentElement);
      const css = [...document.styleSheets].flatMap((x) => { try { return [...x.cssRules].map((r) => r.cssText); } catch { return []; } }).join('\n');
      return { chapter: s.getPropertyValue('--chapter').trim(), warm: s.getPropertyValue('--warm').trim(), old: /fafaf8|250,\s*250,\s*248/i.test(css) };
    });
    check(pal.chapter === '#f7f7f4' && !pal.warm && !pal.old, 'the palette: --chapter #f7f7f4; no --warm and no #FAFAF8 left in the styles', JSON.stringify(pal));
    for (const lang of ['de', 'en', 'es']) {
      for (const [page, want] of Object.entries(EXPECT)) {
        await go(p, `${base}/${lang}/${page}`);
        const got = await p.evaluate(sections);
        const present = new Set(got.map((s) => s.key));
        const exp = want.filter(([k]) => k !== '#veranstaltung' || present.has(k)); // the event, when it is on
        const have = got.filter((s) => s.kind !== '-').map((s) => [s.key, s.kind]);
        check(JSON.stringify(have) === JSON.stringify(exp) && got.every((s) => (s.kind === '-') !== s.drawn),
          `${lang}/${page}: the chapter's sections and fades as asked, the rest white`, have.map(([k, g]) => `${k} ${g}`).join(', '));
      }
      for (const page of WHITE_PAGES) {
        if (!(await go(p, `${base}/${lang}/${page}`))) { check(false, `${lang}/${page}: loads`); continue; }
        const got = (await p.evaluate(sections)).filter((s) => s.kind !== '-' || s.drawn);
        check(got.length === 0, `${lang}/${page}: white throughout`, got.map((s) => `${s.key} ${s.kind}`).join(', '));
      }
    }
    await ctx.close();
  }

  for (const [name, opts] of SIZES) {
    const ctx = await b.newContext(opts);
    await ctx.addInitScript(() => sessionStorage.setItem('prs-intro', '1'));
    const p = await ctx.newPage();
    for (const page of Object.keys(EXPECT)) {
      await go(p, `${base}/de/${page}`);
      await p.evaluate(unfix);
      // the pictures and cards that rise into place on scrolling are in place on a full-page screenshot
      const got = await p.evaluate(sections);
      const shot = png(await p.screenshot({ fullPage: true, animations: 'disabled' }));
      const at = (y) => shot.at(2, y);
      const fails = [], steps = [];
      for (const [i, s] of got.entries()) {
        if (!s.shown || s.kind === '-') continue;
        const { top: t, bottom: e, pt, pb } = s;
        if (s.kind === 'chapter') {
          const ys = [...(pt > 2 ? [t + 1, t + pt / 2] : []), ...(pb > 2 ? [e - pb / 2, e - 2] : [])];
          for (const y of ys) if (!close(at(y), TONE)) fails.push(`${s.key} ${y - t | 0}: ${hex(at(y))}`);
        } else {
          // a fade: from white to the tone (into, over the bottom space) or from the tone to white (out, the top space)
          const [y0, y1] = s.kind === 'into' ? [e - pb, e - 1] : [t, t + pt - 1];
          const [c0, c1] = s.kind === 'into' ? [WHITE, TONE] : [TONE, WHITE];
          const outer = s.kind === 'into' ? at(y0 - 2) : at(y1 + 2);
          if (!close(at(y0), c0) || !close(at(y1), c1) || !close(at((y0 + y1) / 2), MID, 2) || !close(outer, WHITE))
            fails.push(`${s.key} ${s.kind}: ${hex(at(y0))} ${hex(at((y0 + y1) / 2))} ${hex(at(y1))}, beyond ${hex(outer)}`);
          // the browser dithers a gradient (a level up or down here and there, so no bands show): from one pixel to the
          // next at most 2 levels, and on average over 9 pixels only one way
          let most = 0, back = 0;
          const mean = (y) => { let v = 0; for (let k = -4; k <= 4; k++) v += at(Math.min(y1, Math.max(y0, y + k)))[0]; return v / 9; };
          for (let y = y0; y < y1; y++) {
            const d = at(y + 1)[0] - at(y)[0], m = mean(y + 1) - mean(y);
            most = Math.max(most, Math.abs(d));
            if (s.kind === 'into' ? m > 0.5 : m < -0.5) back++;
          }
          steps.push(`${s.key} ${s.kind} ${y1 - y0 + 1} px, steps ≤ ${most}`);
          if (most > 2 || back) fails.push(`${s.key} ${s.kind}: a step of ${most}, ${back} back`);
        }
        // where it meets the next section: the same colour either side
        const n = got[i + 1];
        if (n && n.shown && near(n.top, e, 0.5) && !close(at(e - 1), at(e), 2)) fails.push(`${s.key} | ${n.key}: ${hex(at(e - 1))} | ${hex(at(e))}`);
      }
      // Expertise: the chapter down to the offices band
      if (page === 'expertise/') {
        const off = await p.evaluate(() => document.querySelector('.offices').getBoundingClientRect().top + scrollY);
        if (!close(at(off - 1), TONE)) fails.push(`above the offices band: ${hex(at(off - 1))}`);
      }
      check(fails.length === 0, `${name} de/${page}: the tone across the chapter's spaces, the fades from white to it and back without a step, no edge where sections meet${page === 'expertise/' ? ', down to the offices band' : ''}`,
        fails.length ? fails.slice(0, 6).join('; ') : steps.join('; '));
    }

    // 3. the way back, on a post and on the curriculum, in the three languages
    for (const lang of ['de', 'en', 'es']) {
      await go(p, `${base}/${lang}/news/${POST}/`);
      const g = await p.evaluate(() => {
        const st = (el) => { const s = getComputedStyle(el); return `${s.fontFamily.split(',')[0]} ${s.fontSize}/${s.lineHeight} ${s.fontWeight} ${s.fontStyle} ${s.color} ${s.textDecorationLine} gap ${s.columnGap}`; };
        const icon = (el) => { const i = el.querySelector('svg'), r = i.getBoundingClientRect(); return { html: i.innerHTML.replace(/\s+/g, ' ').trim(), w: r.width, h: r.height, l: r.left, r: r.right, flip: getComputedStyle(i).scale }; };
        const words = (el) => {
          const t = [...el.childNodes].find((n) => n.nodeType === 3 && n.textContent.trim()), range = document.createRange();
          range.selectNodeContents(t);
          const r = range.getBoundingClientRect();
          return { l: r.left, r: r.right, text: t.textContent.trim() };
        };
        const back = document.querySelector('.back'), all = document.querySelector('.news-more__all');
        const box = (el) => el.getBoundingClientRect();
        return {
          back: { st: st(back), icon: icon(back), words: words(back), t: box(back).top, l: box(back).left, href: back.getAttribute('href') },
          all: { st: st(all), icon: icon(all), words: words(all) },
          main: box(document.querySelector('#main')).top, meta: box(document.querySelector('.news-post__meta')).top,
          side: parseFloat(getComputedStyle(document.querySelector('.news-post__head')).paddingLeft),
        };
      });
      const label = { de: 'Aktuelles', en: 'News', es: 'Novedades' }[lang];
      check(g.back.st === g.all.st && g.back.icon.html === g.all.icon.html && near(g.back.icon.w, g.all.icon.w, 0.1) && near(g.back.icon.h, g.all.icon.h, 0.1)
        && g.back.icon.flip === '-1 1' && g.all.icon.flip === 'none' && near(g.back.words.l - g.back.icon.r, 10, 0.5) && near(g.all.icon.l - g.all.words.r, 10, 0.5),
        `${name} ${lang} post: the way back as «${g.all.words.text}»: ${g.back.st.split(' gap')[0]}, the same ${g.all.icon.w}×${g.all.icon.h} arrow pointing left, 10 px before the text`,
        `${g.back.st} | ${g.all.st} | ${g.back.icon.flip} ${(g.back.words.l - g.back.icon.r).toFixed(1)} / ${(g.all.icon.l - g.all.words.r).toFixed(1)}`);
      // its 16/24 line: capitals 5 px below the top, baseline at 17; the meta's 12/18: capitals 3 px below the top
      check(near(g.back.t + 5 - g.main, 60) && near(g.meta + 3 - (g.back.t + 17), 60) && near(g.back.l, g.side) && g.back.words.text === label && new RegExp(`/${lang}/news/$`).test(g.back.href),
        `${name} ${lang} post: «${label}» (to the news) at the column's left, its capitals 60 px below the bar, 60 px from its baseline to the topic and date`,
        `${(g.back.t + 5 - g.main).toFixed(1)} / ${(g.meta + 3 - (g.back.t + 17)).toFixed(1)} @${g.back.l.toFixed(1)} ${g.back.words.text} ${g.back.href}`);
      if (name === 'desktop' && lang === 'de') {
        // under the pointer: green, the arrow with it, nothing moves; «Alle Beiträge» the same
        for (const sel of ['.back', '.news-more__all']) {
          await p.locator(sel).scrollIntoViewIfNeeded();
          // the arrow's line is drawn in the link's colour (currentColor)
          const at = () => p.$eval(sel, (el) => { const r = el.getBoundingClientRect(), i = el.querySelector('svg').getBoundingClientRect(); return { c: getComputedStyle(el).color, s: getComputedStyle(el.querySelector('svg path')).stroke, box: [r.left, r.top, r.width, i.left, i.top].map((v) => v.toFixed(1)).join() }; });
          const rest = await at();
          await p.hover(sel);
          await p.waitForTimeout(400);
          const hov = await at();
          await p.mouse.move(5, 5);
          check(hov.c === GREEN && hov.s === GREEN && hov.box === rest.box && rest.c !== GREEN && rest.s === rest.c,
            `${name} post: ${sel === '.back' ? 'the way back' : '«Alle Beiträge»'} turns green under the pointer, the arrow with it, nothing moves`, `${rest.c} → ${hov.c} (${hov.s}) ${rest.box === hov.box ? 'still' : `${rest.box} → ${hov.box}`}`);
        }
      }
      await go(p, `${base}/${lang}/curriculum/`);
      const k = await p.evaluate(() => {
        const back = document.querySelector('.back'), label = back.closest('.intro').querySelector('.intro__label');
        const st = (el) => { const s = getComputedStyle(el); return `${s.fontFamily.split(',')[0]} ${s.fontSize}/${s.lineHeight} ${s.fontWeight} ${s.fontStyle} ${s.color} ${s.textDecorationLine} gap ${s.columnGap}`; };
        const r = back.getBoundingClientRect(), i = back.querySelector('svg').getBoundingClientRect();
        return {
          st: st(back), t: r.top, l: r.left, href: back.getAttribute('href'), text: back.textContent.trim(), flip: getComputedStyle(back.querySelector('svg')).scale, icon: [i.width, i.height],
          main: document.querySelector('#main').getBoundingClientRect().top,
          // the label's capitals: its box reaches above them by the trim its margin takes back
          caps: label.getBoundingClientRect().top - parseFloat(getComputedStyle(label).marginTop), labelL: label.getBoundingClientRect().left,
        };
      });
      check(k.st === g.all.st && k.flip === '-1 1' && near(k.icon[0], g.all.icon.w, 0.1) && near(k.t + 5 - k.main, 60) && near(k.caps - (k.t + 17), 60) && near(k.l, k.labelL)
        && k.text === 'PRS Academy' && new RegExp(`/${lang}/academy/$`).test(k.href),
        `${name} ${lang} curriculum: «PRS Academy» (to the Academy) as on a post: the same type and arrow, its capitals 60 px below the bar, 60 px from its baseline to the label's capitals, at the label's left`,
        `${k.st} ${k.flip} | ${(k.t + 5 - k.main).toFixed(1)} / ${(k.caps - (k.t + 17)).toFixed(1)} @${k.l.toFixed(1)}/${k.labelL.toFixed(1)} ${k.text} ${k.href}`);
    }

    // 2. the preview's switches (only on the preview)
    if (name !== 'phone') {
      await go(p, `${base}/de/news/${POST}/`);
      if (await p.$('.pbar')) {
        const text = async (q) => {
          await go(p, `${base}/de/news/${POST}/${q}`);
          return p.evaluate(() => {
            const s = getComputedStyle(document.querySelector('.news-prose p'));
            return `${s.fontSize}/${s.lineHeight} ${s.fontWeight} ${Math.round(document.querySelector('.news-post__text').getBoundingClientRect().width)}`;
          });
        };
        const desk = name === 'desktop';
        // the post's column: 823 px on desktop, the page's column on iPads
        const col = await p.evaluate(() => Math.round(document.querySelector('.news-post__head .news-post__col').getBoundingClientRect().width));
        const want = { today: desk ? `22px/33px 300 ${col}` : `18px/27px 300 ${col}`, a: desk ? `18px/27px 300 ${col}` : `16px/24px 300 ${col}`, b: desk ? '18px/27px 300 640' : '16px/24px 300 640' };
        const seen = { a: await text('?text=a'), b: await text('?text=b'), today: await text('?text=today') };
        check(Object.entries(want).every(([key, v]) => seen[key] === v), `${name}: a post's text today, A (one style smaller) and B (and in the 640 px column)`, JSON.stringify(seen));
        if (desk) {
          const tone = async (url) => {
            await go(p, url);
            await p.evaluate(unfix);
            const r = await p.evaluate(() => {
              const s = [...document.querySelectorAll('.sp')].find((el) => el.style.getPropertyValue('--sp-g').replace(/\s+/g, '') === 'linear-gradient(var(--chapter),var(--chapter))' && parseFloat(getComputedStyle(el).paddingTop) > 4);
              const b = s.getBoundingClientRect();
              return { y: b.top + scrollY + 2, tone: document.documentElement.dataset.tone ?? '', v: getComputedStyle(document.documentElement).getPropertyValue('--chapter').trim() };
            });
            const c = png(await p.screenshot({ fullPage: true, clip: { x: 0, y: r.y, width: 4, height: 2 } })).at(1, 0);
            return `${r.tone || 'today'} ${r.v} ${hex(c)}`;
          };
          const seen = [
            await tone(`${base}/de/academy/?tone=f5f5f1`), await tone(`${base}/de/`), await tone(`${base}/de/expertise/?tone=f3f3ef`), await tone(`${base}/de/?tone=today`),
          ];
          check(seen.join() === ['f5f5f1 #f5f5f1 #f5f5f1', 'f5f5f1 #f5f5f1 #f5f5f1', 'f3f3ef #f3f3ef #f3f3ef', 'today #f7f7f4 #f7f7f4'].join(),
            `${name}: the tone switch: #F5F5F1, kept on the next page, #F3F3EF, back to #F7F7F4`, seen.join(' | '));
        }
      }
    }
    await ctx.close();
  }

  // 4. no italics: every text in the page upright, also what em, i, cite, dfn, var and address would slant
  {
    const ctx = await b.newContext(SIZES[0][1]);
    await ctx.addInitScript(() => sessionStorage.setItem('prs-intro', '1'));
    const p = await ctx.newPage();
    for (const page of ['de/', 'de/legal/', 'en/news/prime-re-solutions-is-proud-sponsor-of-the-handball-club-einsiedeln-switzerland/', 'en/news/prof-dr-michel-dacorogna-interviewed-at-the-entreprise-romande-le-magazine/']) {
      if (!(await go(p, `${base}/${page}`))) { check(false, `${page}: loads`); continue; }
      const r = await p.evaluate(() => {
        const main = document.querySelector('#main');
        main.insertAdjacentHTML('beforeend', '<p id="slant-test"><em>a</em><i>b</i><cite>c</cite><dfn>d</dfn><var>e</var><address>f</address></p>');
        const slanted = [...document.querySelectorAll('body *')].filter((el) => getComputedStyle(el).fontStyle !== 'normal' && el.textContent.trim()).map((el) => `${el.tagName.toLowerCase()}.${el.className}`);
        document.querySelector('#slant-test').remove();
        return slanted;
      });
      check(r.length === 0, `${page}: every text upright`, r.slice(0, 5).join(', '));
    }
    await ctx.close();
  }

  // 5. the Academy's name in the built pages, and the Studio's text without an italic button
  if (dist && fs.existsSync(dist)) {
    const files = [];
    const walk = (d) => { for (const f of fs.readdirSync(d, { withFileTypes: true })) f.isDirectory() ? walk(path.join(d, f.name)) : f.name.endsWith('.html') && files.push(path.join(d, f.name)); };
    walk(dist);
    const old = files.filter((f) => /Prime Re (e-)?Academy/i.test(fs.readFileSync(f, 'utf8')));
    const post = path.join(dist, 'en/news/prime-re-academy-will-launch-its-e-academy-soon/index.html');
    const html = fs.existsSync(post) ? fs.readFileSync(post, 'utf8') : '';
    const title = (html.match(/<h1[^>]*news-post__title[^>]*>([^<]+)</) || [])[1];
    check(files.length > 300 && old.length === 0 && /^PRS Academy /.test(title || ''),
      `the built pages (${files.length}): no «Prime Re Academy» left; the older posts say «PRS Academy» (e.g. «${title}»)`, old.slice(0, 3).map((f) => path.relative(dist, f)).join(', '));
    const schemas = path.join(dist, '../studio/schemaTypes');
    if (fs.existsSync(schemas)) {
      const em = fs.readdirSync(schemas).filter((f) => /value:\s*'em'/.test(fs.readFileSync(path.join(schemas, f), 'utf8')));
      check(em.length === 0, 'the Studio: no italic button in any text field', em.join(', '));
    }
  }

  await b.close();
  console.log(bad ? `${bad} failed` : 'all passed');
})();
