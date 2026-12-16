// The client's Figma notes of 15 Dec, evening, as revised that late evening (the Figma examples «PRS Academy ·
// Lehrplan modules», «Lehrplan · Raster» and «Lehrplan · Liste», each for every item of its layout; the green
// highlight lines 1.2 px, not 1):
// 1. PRS Academy, «Unser Lehrplan»: pointed at (or reached with the keyboard), a topic's rules above and below turn
//    1.2 px PRS green #5E8A68, its number and title green; nothing moves, the other rules stay as they were.
// 2. The boxed cards that lift on hover (the news cards, the curriculum's cards in the grid): the lift stays and the
//    whole frame turns 1.2 px #5E8A68, drawn inside the card, so its size and its text stay where they are; the
//    curriculum's card title turns green. In the list, a row's rules above and below turn 1.2 px green and its title
//    green (the facts and the caret stay ink); a row has no frame and does not move.
// usage: node dec15bcheck.cjs <base url>   (e.g. http://127.0.0.1:8766/PRS)
const { chromium } = require('playwright');
const base = process.argv[2];
let bad = 0;
const check = (ok, what, info = '') => { if (!ok) bad++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${what}${info ? ` (${info})` : ''}`); };
const near = (x, y, t = 0.5) => Math.abs(x - y) <= t;
const GREEN = 'rgb(94, 138, 104)', INK = 'rgb(53, 52, 47)';
const FRAME = `${GREEN} 0px 0px 0px 1.2px inset`;
const RULE = `${GREEN} 0px 1.2px 0px 0px inset`;

(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
  await ctx.addInitScript(() => sessionStorage.setItem('prs-intro', '1'));
  const p = await ctx.newPage();

  // 1. the Academy's topics
  await p.goto(`${base}/de/academy/`, { waitUntil: 'networkidle' });
  await p.evaluate(() => document.fonts.ready);
  const topics = await p.locator('.topics__list li').count();
  // a topic's rules: its own (above) and the one below it, the next topic's or, after the last of a column, the column's
  // closing line (on iPads the first topic of the second column takes that place); every other rule
  const topic = (i) => p.evaluate((i) => {
    const lis = [...document.querySelectorAll('.topics__list li')], li = lis[i], list = li.parentElement;
    const shadow = (e, pseudo) => getComputedStyle(e, pseudo).boxShadow;
    const below = li.nextElementSibling ? shadow(li.nextElementSibling, '::before') : shadow(list, '::after');
    const others = lis.filter((x) => x !== li && x !== li.nextElementSibling).map((x) => shadow(x, '::before'));
    return {
      above: shadow(li, '::before'), below, others: [...new Set(others)], title: getComputedStyle(li.querySelector('.topics__title')).color,
      no: getComputedStyle(li.querySelector('.topics__no')).color, box: (({ top, height }) => ({ top: top + scrollY, height }))(li.querySelector('a').getBoundingClientRect()),
      words: li.querySelector('.topics__title').textContent.trim(),
    };
  }, i);
  const rest = await topic(0);
  const heights = await p.$$eval('.topics__list li > a', (as) => as.map((a) => a.getBoundingClientRect().height));
  let all = true, info = '';
  for (let i = 0; i < topics; i++) {
    await p.hover(`.topics__list li >> nth=${i}`);
    await p.waitForTimeout(260);
    const t = await topic(i);
    const ok = t.above === RULE && t.below === RULE && t.title === GREEN && t.no === GREEN && !t.others.includes(RULE) && near(t.box.height, heights[i]);
    if (!ok && all) info = `${i + 1} ${t.words}: above ${t.above}, below ${t.below}, title ${t.title}, no ${t.no}, others ${t.others.join(' | ')}`;
    all &&= ok;
  }
  check(topics === 19 && all, 'the 19 topics: pointed at, the rules above and below turn 1.2 px green, number and title green, the other rules as they were', info || `${topics} topics, at rest ${rest.above}`);
  await p.mouse.move(0, 0);
  await p.waitForTimeout(300);
  const back = await topic(0);
  check(back.above === rest.above && back.below === rest.below && back.title === INK && near(back.box.top, rest.box.top) && near(back.box.height, rest.box.height), 'left again, the rules and the title are as before and nothing moved', back.above);
  await p.keyboard.press('Tab');
  await p.evaluate(() => document.querySelector('.topics__list a').focus({ focusVisible: true }));
  await p.waitForTimeout(260);
  const kb = await p.evaluate(() => { const li = document.querySelector('.topics__list li'); return li.matches(':has(> a:focus-visible)') ? `${getComputedStyle(li, '::before').boxShadow} / ${getComputedStyle(li.nextElementSibling, '::before').boxShadow}` : 'no focus ring'; });
  check(kb === `${RULE} / ${RULE}`, 'reached with the keyboard, the same green rules', kb);

  // 2. a news card
  await p.goto(`${base}/de/news/`, { waitUntil: 'networkidle' });
  await p.evaluate(() => document.fonts.ready);
  const tile = (sel) => p.evaluate((sel) => {
    const t = document.querySelector(sel), r = t.getBoundingClientRect(), h = t.querySelector('h2, h3').getBoundingClientRect();
    return { frame: getComputedStyle(t, '::after').boxShadow, w: r.width, h: r.height, top: r.top + scrollY, titleIn: h.top - r.top, titleLeft: h.left - r.left };
  }, sel);
  const SEL = 'main .news-tile';
  await p.locator(SEL).first().scrollIntoViewIfNeeded();
  await p.waitForTimeout(1500); // the cards' rise into place done
  const t0 = await tile(SEL);
  await p.hover(SEL);
  await p.waitForTimeout(450);
  const t1 = await tile(SEL);
  check(t1.frame === FRAME && near(t1.top, t0.top - 4) && near(t1.w, t0.w) && near(t1.h, t0.h) && near(t1.titleIn, t0.titleIn) && near(t1.titleLeft, t0.titleLeft),
    'a news card: lifts 4 px, its frame 1.2 px green inside, the same size, its title where it was', `${t0.frame} → ${t1.frame}; ${(t1.top - t0.top).toFixed(1)} px`);

  // 3. the curriculum's cards: the grid, then the list
  await p.goto(`${base}/de/curriculum/`, { waitUntil: 'networkidle' });
  await p.evaluate(() => document.fonts.ready);
  const course = () => p.evaluate(() => {
    const c = document.querySelector('.course'), r = c.getBoundingClientRect(), next = c.nextElementSibling;
    return {
      frame: getComputedStyle(c).boxShadow, w: r.width, h: r.height, top: r.top + scrollY, list: !!c.closest('.is-list'),
      above: getComputedStyle(c, '::before').boxShadow, below: getComputedStyle(c, '::after').boxShadow, nextAbove: next ? getComputedStyle(next, '::before').boxShadow : '',
      title: getComputedStyle(c.querySelector('.h4')).color, facts: getComputedStyle(c.querySelector('.course__meta') || c).color,
      go: c.querySelector('.course__go') ? getComputedStyle(c.querySelector('.course__go')).color : '',
    };
  });
  await p.locator('.course').first().scrollIntoViewIfNeeded();
  await p.waitForTimeout(1500);
  const c0 = await course();
  await p.hover('.course >> nth=0');
  await p.waitForTimeout(450);
  const c1 = await course();
  check(!c1.list && c1.frame === FRAME && c1.title === GREEN && near(c1.top, c0.top - 4) && near(c1.w, c0.w) && near(c1.h, c0.h), 'a curriculum card in the grid: lifts 4 px, its frame 1.2 px green, its title green, the same size', `${c0.frame} → ${c1.frame}, title ${c1.title}`);
  await p.mouse.move(0, 0);
  const listBtn = p.locator('.courses__view button').nth(1);
  if (await listBtn.isVisible()) {
    await listBtn.click();
    await p.waitForTimeout(700);
    await p.mouse.move(0, 0);
    await p.waitForTimeout(450);
    const c3 = await course();
    await p.hover('.course >> nth=0');
    await p.waitForTimeout(450);
    const c2 = await course();
    check(c2.list && c2.frame === 'none' && c2.above === RULE && c2.below === RULE && c2.nextAbove === c3.nextAbove && c2.title === GREEN && c2.facts === INK && c2.go === INK && near(c2.top, c3.top) && near(c2.h, c3.h),
      'in the list, a row pointed at: its rules above and below 1.2 px green, its title green, facts and caret ink, no frame, nothing moves', JSON.stringify({ above: c2.above, below: c2.below, title: c2.title, go: c2.go }));
  } else check(false, 'the list switch is there');

  await b.close();
  console.log(bad ? `${bad} FAILED` : 'all passed');
  process.exit(bad ? 1 : 0);
})();
