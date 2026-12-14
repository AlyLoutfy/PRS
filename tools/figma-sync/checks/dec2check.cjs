// Checks for the review comments of 1 Dec: logo intro (once per visit, not with reduced motion or at an anchor; the
// client's version B since 14 Dec, evening),
// hero (14 Dec: the first slide waits on its colour while the intro plays, then its picture fades in at once as the
// screen opens; on a change the slide comes with its picture; 14 Dec, evening: once the picture is whole it stands on
// its own for a second, then the title rises (0.8 s) and its text 0.3 s later; once both are in place a line closes
// around the current circle over 7 s, then the next slide comes; afresh around a pressed one),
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
    // the logo (the client's version B, chosen on 14 Dec, evening): the square fades in, the column opens in it from a
    // seam along its middle, then a mask uncovers the letters from the left; the screen opens as before
    const parts = await page.evaluate(() => {
      const anim = (sel) => document.querySelector(sel).getAnimations().map((a) => `${a.animationName} ${a.effect.getTiming().delay}+${a.effect.getTiming().duration}`).join(', ');
      return { square: anim('.intro-screen__square'), column: anim('.intro-screen__column'), word: anim('.intro-screen__word'), screen: anim('.intro-screen') };
    });
    ok(parts.square === 'intro-in 50+400' && parts.column === 'intro-part 500+800, intro-done 1300+0' && parts.word === 'intro-sweep 1300+650' && parts.screen === 'intro-open 2350+950',
      `intro: the square, then the column opens, then the letters are uncovered, then the screen opens (${JSON.stringify(parts)})`);
    // the first slide (the client, 14 Dec): it waits on its colour while the intro plays; as the intro's screen starts
    // to open, its picture fades in at once, quick at first so the colour shows only briefly; once it is whole it
    // stands on its own for about a second (14 Dec, evening), then its title rises and its text follows; once both are
    // in place its reading time starts. Every frame for 7 s, from here (the line's progress too)
    const frames = (slide, ring, ms) => page.evaluate(([slide, ring, ms]) => new Promise((done) => {
      const s = document.querySelectorAll('.hero__slide')[slide], img = s.querySelector('img');
      const circle = document.querySelector(`.hero__dot[data-dot="${ring}"] circle`);
      const sample = () => {
        const run = circle.getAnimations().find((x) => x.effect.getKeyframes().some((k) => 'strokeDashoffset' in k));
        return { slide: +getComputedStyle(s).opacity, title: +getComputedStyle(s.querySelector('.hero__title')).opacity, sub: +getComputedStyle(s.querySelector('.hero__sub')).opacity,
          go: +getComputedStyle(s.querySelector('.hero__go')).opacity, pic: +getComputedStyle(img).opacity, ring: run && run.playState !== 'idle' ? run.effect.getComputedTiming().progress : null,
          active: [...document.querySelectorAll('.hero__slide')].indexOf(document.querySelector('.hero__slide.is-active')), intro: document.documentElement.classList.contains('is-intro') };
      };
      const t0 = performance.now(), out = [];
      const step = () => {
        const t = performance.now() - t0;
        out.push({ t: Math.round(t), ...sample() });
        if (t < ms) requestAnimationFrame(step); else done(out);
      };
      step();
    }), [slide, ring, ms]);
    const first = await frames(0, 0, 7000);
    const at = (ms) => first.find((x) => x.t >= ms) ?? first.at(-1);
    const from = (f, key, v) => f.find((x) => x[key] !== null && x[key] >= v)?.t ?? Infinity;
    const waiting = at(1200), starts = from(first, 'pic', 0.05), lit = from(first, 'pic', 0.5), full = from(first, 'pic', 0.9), whole = from(first, 'pic', 1);
    const title = from(first, 'title', 0.02), titleIn = from(first, 'title', 1), subIn = from(first, 'sub', 1), goIn = from(first, 'go', 1), ringFrom = from(first, 'ring', 0), end = first.at(-1);
    ok(waiting.intro && waiting.title === 0 && waiting.pic === 0, `hero: the first slide waits on its colour while the intro plays (${JSON.stringify(waiting)})`);
    ok(starts > 1800 && starts < 3200 && lit - starts < 400 && full - starts < 900,
      `hero: as the intro's screen opens, the picture fades in at once, quick at first (from ${starts} ms, half ${lit}, nearly whole ${full})`);
    ok(title - whole > 850 && title - whole < 1350 && !first.some((x) => x.t < title && (x.sub > 0 || x.go > 0)),
      `hero: the whole picture on its own for about a second, then the title (picture whole at ${whole} ms, title from ${title})`);
    ok(titleIn - title > 650 && titleIn - title < 1100 && subIn - titleIn > 150 && subIn - titleIn < 500 && Math.abs(goIn - subIn) < 60,
      `hero: the title rises in 0.8 s, its text and button 0.3 s later (title ${title}–${titleIn} ms, text in place ${subIn}, button ${goIn})`);
    ok(ringFrom >= Math.max(subIn, goIn) - 60 && ringFrom - subIn < 300, `hero: the reading time starts once the texts and button are in place (line from ${ringFrom} ms, texts ${subIn})`);
    const after = await page.evaluate(() => ({ el: !!document.querySelector('[data-intro]'), cls: document.documentElement.classList.contains('is-intro') }));
    ok(!after.el && !after.cls, `intro removed after it played (${JSON.stringify(after)})`);
    ok(end.title === 1 && end.sub === 1 && end.go === 1 && end.pic === 1, `hero: the first slide complete after the intro (${JSON.stringify(end)})`);
    // the reading time: a line closes around the current circle, evenly over 7 s (the pointer stays off the hero,
    // which would hold it)
    const ring = (i) => page.evaluate((i) => {
      const a = document.querySelector(`.hero__dot[data-dot="${i}"] circle`).getAnimations().find((x) => x.effect.getKeyframes().some((k) => 'strokeDashoffset' in k));
      return a && a.playState !== 'idle' ? +a.effect.getComputedTiming().progress.toFixed(3) : null;
    }, i);
    const r1 = await ring(0);
    await page.waitForTimeout(1000);
    const r2 = await ring(0);
    ok(r1 > 0.05 && r1 < 0.6 && Math.abs(r2 - r1 - 1 / 7) < 0.04, `hero: a line closes around the current circle, 1/7 of it a second (${r1} → ${r2})`);
    // change slide: its texts leave; the next slide fades in over it with its picture (1.6 s), stands on its own for
    // a second, then its texts come (the same pacing as the first, 14 Dec, evening); the line around the pressed
    // circle starts once they are in place
    await page.click('.hero__dot[data-dot="1"]');
    await page.mouse.move(5, 5); // off the hero again
    const change = await frames(1, 1, 4300);
    const slideIn = from(change, 'slide', 1), cTitle = from(change, 'title', 0.02), cSub = from(change, 'sub', 1), cRing = from(change, 'ring', 0);
    ok(change.every((x) => x.active === 1) && slideIn > 1300 && slideIn < 1900 && cTitle - slideIn > 850 && cTitle - slideIn < 1350 && change.at(-1).title === 1 && change.at(-1).sub === 1,
      `slide change: the slide comes in (whole at ${slideIn} ms), stands on its own for a second, then its title (from ${cTitle} ms)`);
    ok(change.every((x) => x.pic === 1), `slide change: the slide comes with its picture, not its colour first (picture ${[...new Set(change.map((x) => x.pic))].join(', ')})`);
    const r3 = await ring(1), r0 = await ring(0);
    ok(cRing >= cSub - 60 && cRing - cSub < 300 && r3 > 0 && r3 < 0.3 && r0 === null,
      `slide change: the line starts afresh around the pressed circle once the texts are in place, the one before gone (from ${cRing} ms, texts ${cSub}; ${r3}, ${r0})`);
    // next page in the same visit: no intro
    await page.goto(base + '/de/about/', { waitUntil: 'domcontentloaded' });
    const next = await page.evaluate(() => ({ el: !!document.querySelector('[data-intro]'), cls: document.documentElement.classList.contains('is-intro') }));
    ok(!next.el && !next.cls, `no intro on the next page of the visit (${JSON.stringify(next)})`);
    // back on the home page without the intro: the first slide's picture fades in at once; once it is whole, a second
    // on its own, then its texts
    await page.goto(base + '/de/', { waitUntil: 'domcontentloaded' });
    const again = await frames(0, 0, 3800);
    const [p0, p9, pw, t0] = [from(again, 'pic', 0.05), from(again, 'pic', 0.9), from(again, 'pic', 1), from(again, 'title', 0.02)];
    ok(p0 < 600 && p9 - p0 < 900 && t0 - pw > 850 && t0 - pw < 1350 && again.at(-1).pic === 1 && again.at(-1).title === 1 && again.at(-1).sub === 1,
      `hero without the intro: the picture fades in at once, then a second on its own, then the title (picture from ${p0} ms, nearly whole ${p9}, whole ${pw}; title from ${t0} ms)`);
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
