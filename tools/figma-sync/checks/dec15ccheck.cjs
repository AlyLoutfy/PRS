// Revision of 15 Dec, 14:20–19:15 UTC. The style guide's new "Background Colour" #FAFAF8 (--warm) and the sections the
// file grounds with it: #FAFAF8 fading to white across the whole section (linear, stops at 0 and 1), in the direction
// the file gives on each size, or plain #FAFAF8 (the Academy's enquiry). Home: "how we work" from the left (phones from
// below), "for whom" from the top (iPads from the right), the event (or the posts in its place) from the bottom;
// Expertise: the quote from the top; Academy: the quotes from the bottom, the enquiry plain. No other section has one.
// Each ground is checked twice: its computed background, and its pixels at the start, middle and end of the gradient
// (in the section's side margins and its space above and below, where nothing stands). Also the new space around the
// Expertise quote (60 px above and below it, phones 40; the logos 40 px below it on phones) and the Academy's quotes
// and enquiry (phones: the event card 80 / 20, the quotes 80 / 80, the enquiry 80 px above its label), the hero's new
// sentences (slides 2 and 3) and the Academy buttons' words («Zur PRS Academy»; on the Expertise card «Zur PRS
// Akademie» since 15 Dec, late evening, the client's words, its own field in the Studio).
// usage: node dec15ccheck.cjs <base url> [screenshot dir]
const { chromium, devices } = require('playwright');
const zlib = require('zlib');
const base = process.argv[2], out = process.argv[3];
let bad = 0;
const check = (ok, what, info = '') => { if (!ok) bad++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${what}${info ? ` (${info})` : ''}`); };
const SIZES = [
  ['desktop', { viewport: { width: 1440, height: 900 } }],
  ['iPad', { viewport: { width: 834, height: 1194 } }],
  ['phone', { ...devices['iPhone 13'] }],
];
const WARM = [250, 250, 248], WHITE = [255, 255, 255];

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
  return { w, h, at: (x, y) => { const i = Math.round(y) * stride + Math.round(x) * bpp; return [px[i], px[i + 1], px[i + 2]]; } };
}
const close = (c, want, t = 1.5) => c.every((v, i) => Math.abs(v - want[i]) <= t);
const mid = WARM.map((v, i) => (v + WHITE[i]) / 2);

// the grounds the file gives, per page and size: the section (as named by `key` below) and its direction
const GROUNDS = {
  '/de/': {
    desktop: { 'tb#0': 'right', 'tb#1': 'bottom', event: 'top', news: 'top' },
    iPad: { 'tb#0': 'right', 'tb#1': 'left', event: 'top', news: 'top' },
    phone: { 'tb#0': 'top', 'tb#1': 'bottom', event: 'top', news: 'top' },
  },
  '/de/expertise/': { desktop: { quote: 'bottom' }, iPad: { quote: 'bottom' }, phone: { quote: 'bottom' } },
  '/de/academy/': {
    desktop: { quotes: 'top', enquiry: 'solid' }, iPad: { quotes: 'top', enquiry: 'solid' }, phone: { quotes: 'top', enquiry: 'solid' },
  },
};
const OTHERS = ['/de/about/', '/de/team/', '/de/contact/', '/de/news/', '/de/curriculum/', '/de/legal/', '/de/guest/'];

// every section with space (.sp) on the page: a name, its computed ground (direction or 'solid'), whether it is shown
const grounds = () => {
  const all = [...document.querySelectorAll('.sp')], tb = [...document.querySelectorAll('.tb.sp')], intros = [...document.querySelectorAll('.intro.sp')];
  const academy = /\/academy\/$/.test(location.pathname);
  const key = (el) => el.matches('.tb') ? `tb#${tb.indexOf(el)}` : el.id === 'veranstaltung' ? 'event' : el.matches('.news-more') ? 'news'
    : el.matches('.quote-block') ? 'quote' : el.matches('.quotes') ? 'quotes' : academy && el === intros[intros.length - 1] ? 'enquiry'
    : `${el.className.split(' ')[0]}${el.id ? '#' + el.id : ''}`;
  return all.map((el) => {
    const bg = getComputedStyle(el).backgroundImage;
    const m = /^linear-gradient\((?:to (right|left|top|bottom), )?rgb\(250, 250, 248\), rgb\((\d+), (\d+), (\d+)\)\)$/.exec(bg);
    // (the browser leaves out "to bottom", the default: a gradient without a direction runs from the top)
    const end = m && m.slice(2).join();
    const dir = bg === 'none' ? null : !m ? `?${bg}` : end === '255,255,255' ? m[1] || 'bottom' : end === '250,250,248' && !m[1] ? 'solid' : `?${bg}`;
    return { key: key(el), dir, shown: el.checkVisibility() };
  });
};
// hide what stays on screen (the bar, the event tab, back to top), so it does not cover a section in its screenshot
const unfix = () => {
  for (const el of document.querySelectorAll('body *')) {
    const p = getComputedStyle(el).position;
    if (p === 'fixed' || p === 'sticky') el.style.setProperty('visibility', 'hidden', 'important');
  }
};

(async () => {
  const b = await chromium.launch();
  for (const [name, opts] of SIZES) {
    const ctx = await b.newContext(opts);
    await ctx.addInitScript(() => sessionStorage.setItem('prs-intro', '1'));
    const p = await ctx.newPage();
    for (const [path, want] of Object.entries(GROUNDS)) {
      await p.goto(base + path, { waitUntil: 'networkidle' });
      if (path === '/de/' && name === 'desktop') {
        check(await p.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--warm').trim()) === '#fafaf8', 'the palette has --warm: #fafaf8');
      }
      const got = await p.evaluate(grounds);
      const w = want[name], have = Object.fromEntries(got.filter((g) => g.dir).map((g) => [g.key, g.dir]));
      const exp = Object.fromEntries(Object.entries(w).filter(([k]) => got.some((g) => g.key === k)));
      check(JSON.stringify(Object.entries(have).sort()) === JSON.stringify(Object.entries(exp).sort()) && Object.keys(exp).length >= (path === '/de/' ? 3 : Object.keys(w).length),
        `${name} ${path}: grounds as in the file, no others`, JSON.stringify(have));
      // the pixels of each ground that is shown: #FAFAF8 at its start, half-way at its middle, white at its end
      await p.evaluate(unfix);
      for (const [i, g] of got.entries()) {
        if (!g.dir || !g.shown || g.dir.startsWith('?')) continue;
        const el = (await p.$$('.sp'))[i];
        await el.scrollIntoViewIfNeeded();
        await p.waitForTimeout(150);
        // the whole section, also where it reaches beyond the window: a screenshot of the page, cut to the section (a
        // screenshot of the element leaves what lies below the window blank where the element is nearly as high)
        const r = await el.evaluate((e) => { const b = e.getBoundingClientRect(); return { x: b.left + scrollX, y: b.top + scrollY, width: b.width, height: b.height }; });
        const img = png(await p.screenshot({ fullPage: true, clip: r, animations: 'disabled' })), s = img.w / r.width;
        const W = r.width, H = r.height, at = (x, y) => img.at(Math.min(img.w - 1, x * s), Math.min(img.h - 1, y * s));
        const P = { right: [[2, 2], [W / 2, 2], [W - 3, 2]], left: [[W - 3, 2], [W / 2, 2], [2, 2]], bottom: [[2, 2], [2, H / 2], [2, H - 3]], top: [[2, H - 3], [2, H / 2], [2, 2]], solid: [[2, 2], [W / 2, H - 3], [W - 3, H - 3]] }[g.dir];
        const [a, m, z] = P.map(([x, y]) => at(x, y));
        const ok = g.dir === 'solid' ? [a, m, z].every((c) => close(c, WARM)) : close(a, WARM) && close(m, mid, 2) && close(z, WHITE);
        check(ok, `${name} ${path} ${g.key}: ${g.dir === 'solid' ? 'plain #FAFAF8' : `#FAFAF8 to white, to ${g.dir}`} across ${Math.round(W)} × ${Math.round(H)}`, `${a} … ${m} … ${z}`);
        if (out && name === 'desktop') await p.screenshot({ fullPage: true, clip: r, path: `${out}/ground-${path.replace(/\W+/g, '-')}${g.key.replace('#', '')}.png` });
      }
    }

    // the space the file gives around the Expertise quote and the Academy's quotes and enquiry (paddings, and the
    // Academy's enquiry label below the quotes' arrows)
    const phone = name === 'phone';
    await p.goto(`${base}/de/expertise/`, { waitUntil: 'networkidle' });
    const x = await p.evaluate(() => {
      const pad = (el) => el && [parseFloat(getComputedStyle(el).paddingTop), parseFloat(getComputedStyle(el).paddingBottom)];
      return { quote: pad(document.querySelector('.quote-block')), intro: pad(document.querySelector('#kunden')), logos: pad(document.querySelector('.clients')) };
    });
    const q = phone ? 40 : 60;
    check(x.quote && x.quote[0] === q && x.quote[1] === q && x.intro[1] === (phone ? 80 : 90) && x.logos[0] === (phone ? 40 : 60),
      `${name} Expertise: the quote's section ${q} px above and below it, "Unsere Kunden" ${phone ? 80 : 90} px below its text, the logos ${phone ? 40 : 60} px below the quote`, JSON.stringify(x));
    await p.goto(`${base}/de/academy/`, { waitUntil: 'networkidle' });
    const a = await p.evaluate(() => {
      const pad = (el) => el && [parseFloat(getComputedStyle(el).paddingTop), parseFloat(getComputedStyle(el).paddingBottom)];
      const intros = document.querySelectorAll('.intro'), enq = intros[intros.length - 1];
      return {
        topics: pad(document.querySelector('.topics')), event: pad(document.querySelector('#veranstaltung')), quotes: pad(document.querySelector('.quotes')), enquiry: pad(enq),
        // the label's capitals (its box reaches above them by the trim its margin takes back)
        gap: enq.querySelector('.intro__label').getBoundingClientRect().top - parseFloat(getComputedStyle(enq.querySelector('.intro__label')).marginTop)
          - document.querySelector('.quotes__nav').getBoundingClientRect().bottom,
      };
    });
    const want = phone ? { topics: 20, event: [80, 20], quotes: [80, 80], enquiry: [80, 90], gap: 160 } : { topics: 30, event: [90, 30], quotes: [90, 90], enquiry: [90, 120], gap: 180 };
    check(a.topics[1] === want.topics && (!a.event || (a.event[0] === want.event[0] && a.event[1] === want.event[1])) && a.quotes.join() === want.quotes.join() && a.enquiry.join() === want.enquiry.join() && Math.abs(a.gap - want.gap) <= 1,
      `${name} Academy: the topics ${want.topics} px above the next section, the event ${want.event.join(' / ')}, the quotes ${want.quotes.join(' / ')}, the enquiry ${want.enquiry.join(' / ')}: its label ${want.gap} px below the quotes' arrows`, JSON.stringify(a));
    await ctx.close();
  }

  // the pages without a ground
  const ctx = await b.newContext(SIZES[0][1]);
  await ctx.addInitScript(() => sessionStorage.setItem('prs-intro', '1'));
  const p = await ctx.newPage();
  for (const path of OTHERS) {
    const res = await p.goto(base + path, { waitUntil: 'networkidle' });
    if (!res || !res.ok()) { check(false, `${path}: loads`); continue; }
    const got = (await p.evaluate(grounds)).filter((g) => g.dir);
    check(got.length === 0, `desktop ${path}: no ground`, JSON.stringify(got));
  }

  // the hero's new sentences (slides 2 and 3) and the Academy buttons' words, in the three languages (the Expertise
  // card's in German its own: «Zur PRS Akademie», the client, 15 Dec, late evening)
  const EXPERTISE = { de: 'Zur PRS Akademie' };
  const T = {
    de: ['Deshalb prüfen wir, auf welchen Annahmen ein Modell beruht und wann seine Ergebnisse belastbar sind.', 'PRS gehört vollständig seinen Mitarbeitenden. Es gibt keine externen Investoren.', 'Zur PRS Academy', 'Zu den Beiträgen'],
    en: ['That is why we examine the assumptions a model rests on and when its results are reliable.', 'PRS is wholly owned by its employees. There are no external investors.', 'Explore the PRS Academy', 'Read the news'],
    es: ['Por eso examinamos en qué supuestos se basa un modelo y cuándo sus resultados son fiables.', 'PRS pertenece íntegramente a sus colaboradores. No hay inversores externos.', 'Conoce la PRS Academy', 'Leer las novedades'],
  };
  for (const [lang, [s2, s3, academy, news]] of Object.entries(T)) {
    await p.goto(`${base}/${lang}/`, { waitUntil: 'networkidle' });
    const h = await p.evaluate(() => ({
      subs: [...document.querySelectorAll('.hero__sub')].map((e) => e.textContent.trim()),
      duo: document.querySelector('.cards--duo .card__cta')?.textContent.trim(),
    }));
    check(h.subs[1] === s2 && h.subs[2] === s3 && h.duo === academy, `${lang}: the hero's slides 2 and 3 in their new words; the duo card's button "${academy}"`, `${h.subs.slice(1).map((s) => s.slice(0, 40)).join(' | ')} | ${h.duo}`);
    await p.goto(`${base}/${lang}/about/`, { waitUntil: 'networkidle' });
    const btns = await p.evaluate(() => [...document.querySelectorAll('main .btn')].map((e) => [e.textContent.trim(), e.getAttribute('href')]));
    const toAcademy = btns.filter(([, u]) => /\/academy\/$/.test(u)), toNews = btns.filter(([, u]) => /\/news\/$/.test(u));
    check(toAcademy.length > 0 && toAcademy.every(([t]) => t === academy) && toNews.every(([t]) => t === news),
      `${lang} About: the buttons to the Academy say "${academy}"${toNews.length ? `, to the news "${news}"` : ''}`, JSON.stringify(btns.map(([t]) => t)));
    await p.goto(`${base}/${lang}/expertise/`, { waitUntil: 'networkidle' });
    const xa = await p.evaluate(() => [...document.querySelectorAll('main .btn')].filter((e) => /\/academy\/$/.test(e.getAttribute('href'))).map((e) => e.textContent.trim()));
    const card = EXPERTISE[lang] || academy;
    check(xa.length > 0 && xa.every((t) => t === card), `${lang} Expertise: the Academy card's button "${card}"`, xa.join(' | '));
  }
  await ctx.close();
  await b.close();
  console.log(bad ? `${bad} failed` : 'all passed');
})();
