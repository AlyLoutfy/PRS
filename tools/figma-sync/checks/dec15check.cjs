// Revision of 14 Dec 21:44 – 15 Dec 11:42 UTC: Expertise, a client's words below "Unsere Kunden" (Figma "Zitat",
// "Phone Zitat"; no iPad frame: as desktop, in the iPad's type). The introduction without its button, 150 px (phones
// 120 since 15 Dec, 19:15 UTC; 100 before) above the quote; the quote in the intro's text column (x 415 at 1440,
// phones 20), as wide as the column (823 px at 1440 since 19:15 UTC; at most 610 before), in the
// titles' type (55/63.25, iPads and phones 35/44) and in ink, in its language's marks; 40 px below it who said it
// (12/18, as the testimonials since the client's answer of 15 Dec, evening: the name semibold, the rest regular;
// Weltbank, World Bank, Banco Mundial), 40 px below that the button to the client quotes on the home page ("Kundenstimmen lesen", the
// Studio's label since refinement A5; the file still says "Kundenrezensionen lesen"), 120 px (phones 80 since 19:15
// UTC; 90 before) above the logos' hairline. The texts from the Studio (Expertise › Our clients › Quote, Quote by).
// usage: node dec15check.cjs <base url>   (e.g. http://127.0.0.1:8766/PRS)
const { chromium, devices } = require('playwright');
const base = process.argv[2];
let bad = 0;
const check = (ok, what, info = '') => { if (!ok) bad++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${what}${info ? ` (${info})` : ''}`); };
const near = (x, y, t = 1) => Math.abs(x - y) <= t;
const SIZES = [
  ['desktop', { viewport: { width: 1440, height: 900 } }],
  ['iPad', { viewport: { width: 834, height: 1194 } }],
  ['phone', { ...devices['iPhone 13'] }],
];

(async () => {
  const b = await chromium.launch();
  for (const [name, o] of SIZES) {
    const ctx = await b.newContext(o);
    await ctx.addInitScript(() => sessionStorage.setItem('prs-intro', '1')); // no logo intro
    const p = await ctx.newPage();
    const phone = name === 'phone';
    await p.goto(`${base}/de/expertise/`, { waitUntil: 'networkidle' });
    await p.evaluate(() => document.fonts.ready);
    const g = await p.evaluate(() => {
      // a trimmed text's box: from the top of its capitals to its baseline (its margins take the rest back)
      const t = (el) => {
        const r = el.getBoundingClientRect(), s = getComputedStyle(el);
        return { top: r.top - parseFloat(s.marginTop), bottom: r.bottom + parseFloat(s.marginBottom), left: r.left, width: r.width };
      };
      const font = (el) => { const s = getComputedStyle(el); return `${s.fontSize}/${s.lineHeight} ${s.fontWeight}`; };
      const intro = document.querySelector('#kunden'), q = document.querySelector('.quote-block__text');
      if (!q) return null;
      const by = q.parentElement.querySelector('.quote__by'), name = by.querySelector('strong'), btn = q.parentElement.querySelector('.btn');
      return {
        introBtns: [...intro.querySelectorAll('.btn')].filter((e) => e.checkVisibility()).length,
        text: t(intro.querySelector('.intro__text')), col: intro.querySelector('.intro__body').getBoundingClientRect().width,
        quote: { ...t(q), font: font(q), color: getComputedStyle(q).color, words: q.textContent, lines: Math.round(q.getBoundingClientRect().height / parseFloat(getComputedStyle(q).lineHeight)) },
        by: { ...by.getBoundingClientRect().toJSON(), font: font(by), name: name && font(name), nameWords: name?.textContent, words: by.textContent.trim() },
        btn: { ...btn.getBoundingClientRect().toJSON(), words: btn.textContent.trim(), href: btn.getAttribute('href') },
        logos: document.querySelector('.clients__rule').getBoundingClientRect().top,
      };
    });
    if (!g) { check(false, `${name}: the client quote on Expertise`); await ctx.close(); continue; }
    const type = name === 'desktop' ? '55px/63.25px 450' : '35px/44px 450', above = phone ? 120 : 150, below = phone ? 80 : 120;
    check(g.introBtns === 0 && near(g.quote.top - g.text.bottom, above) && near(g.quote.left, g.text.left) && (!phone || near(g.quote.left, 20))
      && (name !== 'desktop' || near(g.quote.left, 415)) && near(g.quote.width, g.col, 0.5) && (name !== 'desktop' || near(g.quote.width, 823, 0.5)),
      `${name}: "Unsere Kunden" without a button; the quote ${above} px below its text, in its column${name === 'desktop' ? ' (415)' : phone ? ' (20)' : ''}, as wide as the column${name === 'desktop' ? ' (823)' : ''}`,
      `${g.introBtns} buttons, ${(g.quote.top - g.text.bottom).toFixed(1)} @${g.quote.left.toFixed(1)} ${g.quote.width.toFixed(1)} wide, ${g.quote.lines} lines`);
    check(g.quote.font === type && g.quote.color === 'rgb(53, 52, 47)' && /^«[^«»]+»$/.test(g.quote.words),
      `${name}: the quote ${type.split(' ')[0]} in ink, in «»`, `${g.quote.font} ${g.quote.color} ${g.quote.words.slice(0, 24)}…`);
    // who said it as the testimonials (the client, 15 Dec, evening): one size, the name semibold, the rest regular
    check(near(g.by.top - g.quote.bottom, 40) && g.by.font === '12px/18px 400' && g.by.name === '12px/18px 600' && g.by.nameWords === 'Eugene Gurenko' && g.by.words === 'Eugene Gurenko, Weltbank' && near(g.by.left, g.quote.left),
      `${name}: who said it 40 px below the quote, 12/18: "Eugene Gurenko" semibold, ", Weltbank" regular`, `${(g.by.top - g.quote.bottom).toFixed(1)} ${g.by.font} / ${g.by.name} ${g.by.words}`);
    check(near(g.btn.top - g.by.bottom, 40) && near(g.btn.height, 50, 0.5) && near(g.btn.left, g.quote.left) && g.btn.words === 'Kundenstimmen lesen' && /\/de\/#kunden$/.test(g.btn.href),
      `${name}: 40 px below it "Kundenstimmen lesen", 50 px high, to the client quotes on the home page`, `${(g.btn.top - g.by.bottom).toFixed(1)} ${g.btn.height} ${g.btn.words} ${g.btn.href}`);
    check(near(g.logos - g.btn.bottom, below), `${name}: the logos' hairline ${below} px below the button`, (g.logos - g.btn.bottom).toFixed(1));
    await ctx.close();
  }

  // English and Spanish: their marks; who said it in their words
  const ctx = await b.newContext(SIZES[0][1]);
  await ctx.addInitScript(() => sessionStorage.setItem('prs-intro', '1'));
  const p = await ctx.newPage();
  for (const [lang, marks, who, label] of [['en', /^“[^“”]+”$/, 'Eugene Gurenko, World Bank', 'Read client testimonials'], ['es', /^«[^«»]+»$/, 'Eugene Gurenko, Banco Mundial', 'Leer testimonios de clientes']]) {
    await p.goto(`${base}/${lang}/expertise/`, { waitUntil: 'networkidle' });
    const q = await p.evaluate(() => {
      const el = document.querySelector('.quote-block');
      return el && [el.querySelector('blockquote').textContent, el.querySelector('.quote__by').textContent.trim(), el.querySelector('.btn').textContent.trim(), el.querySelector('.btn').getAttribute('href')];
    });
    check(q && marks.test(q[0]) && q[1] === who && q[2] === label && new RegExp(`/${lang}/#kunden$`).test(q[3]),
      `${lang}: the quote in its marks, "${who}", "${label}"`, q && `${q[0].slice(0, 30)}… | ${q[1]} | ${q[2]} ${q[3]}`);
  }
  await ctx.close();
  await b.close();
  console.log(bad ? `${bad} failed` : 'all passed');
})();
