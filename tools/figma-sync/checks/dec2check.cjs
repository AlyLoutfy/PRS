// Checks for the review comments of 1 Dec: logo intro (once per visit, not with reduced motion or at an anchor),
// hero (14 Dec: the first slide waits on its colour while the intro plays, then its picture fades in at once as the
// screen opens and its title rises; without the intro both at once; on a change the slide comes with its picture,
// then its title; a line closing around the current circle over the slide's 8 s, afresh around a pressed one),
// painting captions on hover, team e-mail and LinkedIn links.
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
    // the first slide (the client, 14 Dec): it waits on its colour while the intro plays; as the intro's screen starts
    // to open, its picture fades in at once, quick at first so the colour shows only briefly (until 14 Dec it came
    // 0.7 s after the title), and as the screen is half open its title rises. Every frame for 6.5 s, from here
    const first = await page.evaluate(() => new Promise((done) => {
      const s = document.querySelector('.hero__slide.is-active'), title = s.querySelector('.hero__title'), img = s.querySelector('img');
      const t0 = performance.now(), out = [];
      const step = () => {
        const t = performance.now() - t0;
        out.push({ t: Math.round(t), title: +getComputedStyle(title).opacity, pic: +getComputedStyle(img).opacity, intro: document.documentElement.classList.contains('is-intro') });
        if (t < 6500) requestAnimationFrame(step); else done(out);
      };
      step();
    }));
    const at = (ms) => first.find((x) => x.t >= ms) ?? first.at(-1);
    const from = (key, v) => first.find((x) => x[key] >= v)?.t ?? Infinity;
    const waiting = at(1200), risen = from('title', 0.9), starts = from('pic', 0.05), lit = from('pic', 0.5), full = from('pic', 0.9), end = first.at(-1);
    ok(waiting.intro && waiting.title === 0 && waiting.pic === 0, `hero: the first slide waits on its colour while the intro plays (${JSON.stringify(waiting)})`);
    ok(starts > 1800 && starts < 3200 && lit - starts < 400 && full - starts < 900 && starts < risen - 300 && risen > 2000 && risen < 4500,
      `hero: as the intro's screen opens, the picture fades in at once, quick at first, and the title rises (picture from ${starts} ms, half ${lit}, nearly whole ${full}; title ${risen} ms)`);
    const after = await page.evaluate(() => ({ el: !!document.querySelector('[data-intro]'), cls: document.documentElement.classList.contains('is-intro') }));
    ok(!after.el && !after.cls, `intro removed after it played (${JSON.stringify(after)})`);
    ok(end.title === 1 && end.pic > 0.95, `hero: the first slide complete after the intro (${JSON.stringify(end)})`);
    // the slide's time: a line closes around the current circle, evenly over 8 s (the pointer stays off the hero, which
    // would hold it)
    const ring = (i) => page.evaluate((i) => {
      const a = document.querySelector(`.hero__dot[data-dot="${i}"] circle`).getAnimations().find((x) => x.effect.getKeyframes().some((k) => 'strokeDashoffset' in k));
      return a && a.playState !== 'idle' ? +a.effect.getComputedTiming().progress.toFixed(3) : null;
    }, i);
    const r1 = await ring(0);
    await page.waitForTimeout(1000);
    const r2 = await ring(0);
    ok(r1 > 0.2 && r1 < 0.7 && Math.abs(r2 - r1 - 0.125) < 0.04, `hero: a line closes around the current circle, 1/8 of it a second (${r1} → ${r2})`);
    // change slide: its texts leave; the next slide fades in over it (1.6 s), its title 1.3 s after the change (the
    // client's timings, 12 Dec; global.css delays it, so the slide is marked is-in at once)
    await page.click('.hero__dot[data-dot="1"]');
    await page.mouse.move(5, 5); // off the hero again
    const change = await page.evaluate(() => new Promise((done) => {
      const slides = [...document.querySelectorAll('.hero__slide')], s = slides[1], title = s.querySelector('.hero__title');
      const t0 = performance.now(), out = [];
      const step = () => {
        const t = performance.now() - t0;
        out.push({ t: Math.round(t), active: slides.indexOf(document.querySelector('.hero__slide.is-active')), slide: +getComputedStyle(s).opacity, title: +getComputedStyle(title).opacity, pic: +getComputedStyle(s.querySelector('img')).opacity });
        if (t < 2600) requestAnimationFrame(step); else done(out);
      };
      step();
    }));
    const half = (key) => change.find((x) => x[key] >= 0.5)?.t ?? Infinity;
    ok(change.every((x) => x.active === 1) && half('slide') < half('title') && half('title') > 1000 && change.at(-1).title === 1,
      `slide change: the slide first, then its title (half in at ${half('slide')} and ${half('title')} ms)`);
    ok(change.every((x) => x.pic === 1), `slide change: the slide comes with its picture, not its colour first (picture ${[...new Set(change.map((x) => x.pic))].join(', ')})`);
    const r3 = await ring(1), r0 = await ring(0);
    ok(r3 > 0.2 && r3 < 0.5 && r0 === null, `slide change: the line starts afresh around the pressed circle, the one before gone (${r3}, ${r0})`);
    // next page in the same visit: no intro
    await page.goto(base + '/de/about/', { waitUntil: 'domcontentloaded' });
    const next = await page.evaluate(() => ({ el: !!document.querySelector('[data-intro]'), cls: document.documentElement.classList.contains('is-intro') }));
    ok(!next.el && !next.cls, `no intro on the next page of the visit (${JSON.stringify(next)})`);
    // back on the home page without the intro: the first slide's picture fades in at once, with its title
    await page.goto(base + '/de/', { waitUntil: 'domcontentloaded' });
    const again = await page.evaluate(() => new Promise((done) => {
      const s = document.querySelector('.hero__slide.is-active'), title = s.querySelector('.hero__title'), img = s.querySelector('img');
      const t0 = performance.now(), out = [];
      const step = () => {
        const t = performance.now() - t0;
        out.push({ t: Math.round(t), title: +getComputedStyle(title).opacity, pic: +getComputedStyle(img).opacity });
        if (t < 2500) requestAnimationFrame(step); else done(out);
      };
      step();
    }));
    const from2 = (key, v) => again.find((x) => x[key] >= v)?.t ?? Infinity;
    const [p0, p9, t0] = [from2('pic', 0.05), from2('pic', 0.9), from2('title', 0.05)];
    ok(p0 < 600 && Math.abs(p0 - t0) < 250 && p9 - p0 < 900 && again.at(-1).pic === 1 && again.at(-1).title === 1,
      `hero without the intro: the picture fades in at once, with the title (picture from ${p0} ms, nearly whole ${p9}; title from ${t0} ms)`);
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
