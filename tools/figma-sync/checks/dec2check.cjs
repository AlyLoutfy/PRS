// Checks for the review comments of 1 Dec: logo intro (once per visit, not with reduced motion or at an anchor),
// hero (the first slide's text first, then its picture; on a change the picture first, then the text), painting
// captions on hover, team e-mail and LinkedIn links.
// usage: node dec2check.cjs <base url of the site, e.g. http://127.0.0.1:4400>
const { chromium } = require('playwright');
const base = process.argv[2];
const results = [];
const ok = (cond, msg) => results.push(`${cond ? 'PASS' : 'FAIL'}  ${msg}`);
(async () => {
  const browser = await chromium.launch();

  // 1) intro: first page of a visit shows it, it removes itself, the next page does not show it
  {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await ctx.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(base + '/de/', { waitUntil: 'domcontentloaded' });
    const at0 = await page.evaluate(() => ({ el: !!document.querySelector('[data-intro]'), cls: document.documentElement.classList.contains('is-intro') }));
    ok(at0.el && at0.cls, `intro shown on the first page of a visit (${JSON.stringify(at0)})`);
    // the first slide (the client, 10 Dec): its texts in place from the start, its picture appearing on its colour
    // once the intro has played
    await page.waitForTimeout(1200);
    const mid = await page.evaluate(() => {
      const s = document.querySelector('.hero__slide.is-active');
      return { op: getComputedStyle(s.querySelector('.hero__title')).opacity, pic: getComputedStyle(s.querySelector('img')).opacity };
    });
    ok(mid.op === '1' && mid.pic === '0', `hero: the first slide's text in place while the intro plays, its picture not yet (${JSON.stringify(mid)})`);
    await page.waitForTimeout(3000);
    const after = await page.evaluate(() => {
      const s = document.querySelector('.hero__slide.is-active');
      return { el: !!document.querySelector('[data-intro]'), cls: document.documentElement.classList.contains('is-intro'), op: getComputedStyle(s.querySelector('.hero__title')).opacity, pic: +getComputedStyle(s.querySelector('img')).opacity };
    });
    ok(!after.el && !after.cls, `intro removed after it played (${JSON.stringify({ el: after.el, cls: after.cls })})`);
    ok(after.op === '1' && after.pic > 0.9, `hero: its picture in after the intro (${JSON.stringify({ op: after.op, pic: after.pic })})`);
    // change slide: text leaves, the next slide's text comes in a little after its picture
    await page.click('.hero__dot[data-dot="1"]');
    await page.waitForTimeout(150);
    const sw0 = await page.evaluate(() => ({ active: [...document.querySelectorAll('.hero__slide')].findIndex((s) => s.classList.contains('is-active')), in: [...document.querySelectorAll('.hero__slide')].findIndex((s) => s.classList.contains('is-in')) }));
    await page.waitForTimeout(1700);
    const sw1 = await page.evaluate(() => ({ active: [...document.querySelectorAll('.hero__slide')].findIndex((s) => s.classList.contains('is-active')), in: [...document.querySelectorAll('.hero__slide')].findIndex((s) => s.classList.contains('is-in')), op: getComputedStyle(document.querySelector('.hero__slide.is-active .hero__title')).opacity }));
    ok(sw0.active === 1 && sw0.in === -1 && sw1.in === 1 && sw1.op === '1', `slide change: picture first, then text (${JSON.stringify([sw0, sw1])})`);
    // next page in the same visit: no intro
    await page.goto(base + '/de/about/', { waitUntil: 'domcontentloaded' });
    const next = await page.evaluate(() => ({ el: !!document.querySelector('[data-intro]'), cls: document.documentElement.classList.contains('is-intro') }));
    ok(!next.el && !next.cls, `no intro on the next page of the visit (${JSON.stringify(next)})`);
    ok(!errors.length, `no script errors (${errors.join('; ')})`);
    await ctx.close();
  }
  // 2) intro: not with reduced motion; not when arriving at an anchor
  {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
    const page = await ctx.newPage();
    await page.goto(base + '/de/', { waitUntil: 'domcontentloaded' });
    const r = await page.evaluate(() => ({ el: !!document.querySelector('[data-intro]'), op: getComputedStyle(document.querySelector('.hero__slide.is-active .hero__title')).opacity }));
    ok(!r.el && r.op === '1', `reduced motion: no intro, hero text shown (${JSON.stringify(r)})`);
    await ctx.close();
    const ctx2 = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const p2 = await ctx2.newPage();
    await p2.goto(base + '/de/expertise/#arbeitsweise', { waitUntil: 'domcontentloaded' });
    ok(!(await p2.evaluate(() => !!document.querySelector('[data-intro]'))), 'no intro when arriving at an anchor');
    await ctx2.close();
  }
  // 3) painting captions: hidden until the pointer is on the picture (mouse) or a finger touches it (3 Dec)
  {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
    const page = await ctx.newPage();
    await page.goto(base + '/de/about/', { waitUntil: 'networkidle' });
    const pic = page.locator('.pic').first();
    await pic.scrollIntoViewIfNeeded();
    await page.mouse.move(5, 5);
    await page.waitForTimeout(400);
    const before = await pic.evaluate((e) => getComputedStyle(e.querySelector('figcaption')).opacity);
    await pic.hover();
    await page.waitForTimeout(500);
    const during = await pic.evaluate((e) => getComputedStyle(e.querySelector('figcaption')).opacity);
    ok(before === '0' && during === '1', `caption on hover only (before ${before}, hovering ${during})`);
    await ctx.close();
    const tctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, reducedMotion: 'reduce' });
    const tp = await tctx.newPage();
    await tp.goto(base + '/de/about/', { waitUntil: 'networkidle' });
    const pic1 = tp.locator('.pic').first();
    await pic1.scrollIntoViewIfNeeded();
    await tp.waitForTimeout(300);
    const idle = await pic1.locator('figcaption').evaluate((e) => getComputedStyle(e).opacity);
    await pic1.tap();
    await tp.waitForTimeout(300);
    const tapped = await pic1.locator('figcaption').evaluate((e) => getComputedStyle(e).opacity);
    ok(idle === '0' && tapped === '1', `touch screens: caption hidden until the picture is touched (before ${idle}, after a tap ${tapped})`);
    await tctx.close();
  }
  // 4) team: e-mail to the person's own address (Sanity), else to the general one with the person in the subject;
  //    the LinkedIn logo to the person's own profile (Sanity), else to the company LinkedIn
  {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
    await page.goto(base + '/de/team/', { waitUntil: 'domcontentloaded' });
    const members = await page.$$eval('.member', (ms) => ms.map((m) => ({ name: m.querySelector('h2')?.textContent.trim(), hrefs: [...m.querySelectorAll('a.member__link')].map((a) => a.getAttribute('href')) })));
    const mail = (m) => m.hrefs.find((h) => h.startsWith('mailto:')), cv = (m) => m.hrefs.find((h) => h.includes('linkedin'));
    const general = (m) => { const h = mail(m); return h.startsWith('mailto:solutions@prs-zug.com?subject=') && decodeURIComponent(h).endsWith(m.name); };
    const own = (m) => /^mailto:[^@\s?]+@[^@\s?]+\.[a-z]{2,}$/i.test(mail(m));
    const company = (m) => cv(m).replace(/\/$/, '') === 'https://www.linkedin.com/company/prs-prime-re-solutions';
    const profile = (m) => /^https:\/\/([a-z]+\.)?linkedin\.com\/in\/\S+$/.test(cv(m)); // e.g. pe.linkedin.com/in/…/es
    ok(members.length > 0 && members.every((m) => mail(m) && (general(m) || own(m))),
      `${members.length} members, e-mail → own address or solutions@prs-zug.com with the name in the subject (${members.filter(own).length} own)`);
    ok(members.every((m) => cv(m) && (company(m) || profile(m))), `LinkedIn logo → own profile or the company LinkedIn (${members.filter(profile).length} own)`);
    const iconInside = await page.$$eval('a.member__link', (as) => as.every((a) => !!a.querySelector('svg') && !!a.getAttribute('aria-label')));
    ok(iconInside, 'each LinkedIn and e-mail link shows its icon and has a name');
    await page.close();
  }
  await browser.close();
  console.log(results.join('\n'));
})();
