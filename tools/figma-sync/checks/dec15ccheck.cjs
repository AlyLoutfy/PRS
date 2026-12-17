// Revision of 15 Dec, 14:20–19:15 UTC, as it stands since 17 Dec: the space the file gives around the Expertise quote (60
// px above and below it, phones 40; the logos 60 px below it, phones 40; "Unsere Kunden" 90 px below its text, phones 80)
// and the Academy's quotes and enquiry (the event card 90 / 30, phones 80 / 20; the quotes 90 / 90, phones 80 / 80; the
// enquiry's label 180 px below the quotes' arrows, phones 160), the hero's new sentences (slides 2 and 3) and the Academy
// buttons' words («Zur PRS Academy» everywhere, the Expertise card's too: «PRS Academy» is a name, never translated, the
// client, 16 Dec). That revision's grounds (#FAFAF8, --warm) gave way on 17 Dec to the chapters on #F7F7F4, which
// dec17check.cjs checks, with the pages that have none.
// usage: node dec15ccheck.cjs <base url>
const { chromium, devices } = require('playwright');
const base = process.argv[2];
let bad = 0;
const check = (ok, what, info = '') => { if (!ok) bad++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${what}${info ? ` (${info})` : ''}`); };
const SIZES = [
  ['desktop', { viewport: { width: 1440, height: 900 } }],
  ['iPad', { viewport: { width: 834, height: 1194 } }],
  ['phone', { ...devices['iPhone 13'] }],
];

(async () => {
  const b = await chromium.launch();
  for (const [name, opts] of SIZES) {
    const ctx = await b.newContext(opts);
    await ctx.addInitScript(() => sessionStorage.setItem('prs-intro', '1'));
    const p = await ctx.newPage();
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

  const ctx = await b.newContext(SIZES[0][1]);
  await ctx.addInitScript(() => sessionStorage.setItem('prs-intro', '1'));
  const p = await ctx.newPage();
  // the hero's new sentences (slides 2 and 3) and the Academy buttons' words, in the three languages (the Expertise
  // card's the same since 16 Dec: «PRS Academy» is never translated, the client)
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
    const card = academy;
    check(xa.length > 0 && xa.every((t) => t === card), `${lang} Expertise: the Academy card's button "${card}"`, xa.join(' | '));
  }
  await ctx.close();
  await b.close();
  console.log(bad ? `${bad} failed` : 'all passed');
})();
