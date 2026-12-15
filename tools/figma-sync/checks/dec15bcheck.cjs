// The client's Figma notes of 15 Dec, evening, and the guest icon:
// 1. PRS Academy, «Unser Lehrplan»: pointed at (or reached with the keyboard), each of the 19 topics changes only its
//    top rule, from 0.6 pt to 1 pt PRS green #5E8A68; the title stays ink, nothing moves, the next topic's rule stays.
// 2. The boxed cards that lift on hover (the news cards, the curriculum's cards in the grid): the lift stays and the
//    whole frame turns 1 px #5E8A68, drawn inside the card, so its size and its text stay where they are; the
//    curriculum's list (rows, no frame) keeps neither.
// usage: node dec15bcheck.cjs <base url>   (e.g. http://127.0.0.1:8766/PRS)
const { chromium } = require('playwright');
const base = process.argv[2];
let bad = 0;
const check = (ok, what, info = '') => { if (!ok) bad++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${what}${info ? ` (${info})` : ''}`); };
const near = (x, y, t = 0.5) => Math.abs(x - y) <= t;
const GREEN = 'rgb(94, 138, 104)', INK = 'rgb(53, 52, 47)';
const FRAME = `${GREEN} 0px 0px 0px 1px inset`;

(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
  await ctx.addInitScript(() => sessionStorage.setItem('prs-intro', '1'));
  const p = await ctx.newPage();

  // 1. the Academy's topics
  await p.goto(`${base}/de/academy/`, { waitUntil: 'networkidle' });
  await p.evaluate(() => document.fonts.ready);
  const topics = await p.locator('.topics__list li').count();
  const topic = (i) => p.evaluate((i) => {
    const li = document.querySelectorAll('.topics__list li')[i], next = li.nextElementSibling;
    const rule = (e) => { const s = getComputedStyle(e, '::before'); return `${s.borderTopWidth} ${s.borderTopColor}`; };
    return {
      rule: rule(li), next: next ? rule(next) : null, title: getComputedStyle(li.querySelector('.topics__title')).color,
      no: getComputedStyle(li.querySelector('.topics__no')).color, box: (({ top, height }) => ({ top: top + scrollY, height }))(li.querySelector('a').getBoundingClientRect()),
      words: li.querySelector('.topics__title').textContent.trim(),
    };
  }, i);
  const rest = await topic(0);
  let all = true, info = '';
  for (let i = 0; i < topics; i++) {
    await p.hover(`.topics__list li >> nth=${i}`);
    await p.waitForTimeout(260);
    const t = await topic(i);
    const ok = t.rule === `1px ${GREEN}` && t.title === INK && t.no === INK && (!t.next || t.next === rest.rule);
    if (!ok && all) info = `${i + 1} ${t.words}: ${t.rule}, title ${t.title}, next ${t.next}`;
    all &&= ok;
  }
  check(topics === 19 && all, `the 19 topics: pointed at, only the top rule turns 1 px green (title ink, the next rule as it was: ${rest.rule})`, info || `${topics} topics`);
  await p.mouse.move(0, 0);
  await p.waitForTimeout(300);
  const back = await topic(0);
  check(back.rule === rest.rule && near(back.box.top, rest.box.top) && near(back.box.height, rest.box.height), 'left again, the rule is as before and nothing moved', back.rule);
  await p.keyboard.press('Tab');
  await p.evaluate(() => document.querySelector('.topics__list a').focus({ focusVisible: true }));
  await p.waitForTimeout(260);
  const kb = await p.evaluate(() => { const li = document.querySelector('.topics__list li'); return li.matches(':has(> a:focus-visible)') ? getComputedStyle(li, '::before').borderTopColor : 'no focus ring'; });
  check(kb === GREEN, 'reached with the keyboard, the same green rule', kb);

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
    'a news card: lifts 4 px, its frame 1 px green inside, the same size, its title where it was', `${t0.frame} → ${t1.frame}; ${(t1.top - t0.top).toFixed(1)} px`);

  // 3. the curriculum's cards: the grid, then the list
  await p.goto(`${base}/de/curriculum/`, { waitUntil: 'networkidle' });
  await p.evaluate(() => document.fonts.ready);
  const course = () => p.evaluate(() => { const c = document.querySelector('.course'), r = c.getBoundingClientRect(); return { frame: getComputedStyle(c).boxShadow, w: r.width, h: r.height, top: r.top + scrollY, list: !!c.closest('.is-list') }; });
  await p.locator('.course').first().scrollIntoViewIfNeeded();
  await p.waitForTimeout(1500);
  const c0 = await course();
  await p.hover('.course >> nth=0');
  await p.waitForTimeout(450);
  const c1 = await course();
  check(!c1.list && c1.frame === FRAME && near(c1.top, c0.top - 4) && near(c1.w, c0.w) && near(c1.h, c0.h), 'a curriculum card in the grid: lifts 4 px, its frame 1 px green, the same size', `${c0.frame} → ${c1.frame}`);
  await p.mouse.move(0, 0);
  const listBtn = p.locator('.courses__view button').nth(1);
  if (await listBtn.isVisible()) {
    await listBtn.click();
    await p.waitForTimeout(700);
    await p.hover('.course >> nth=0');
    await p.waitForTimeout(450);
    const c2 = await course();
    check(c2.list && c2.frame === 'none', 'in the list, a row keeps no frame', c2.frame);
  } else check(false, 'the list switch is there');

  await b.close();
  console.log(bad ? `${bad} FAILED` : 'all passed');
  process.exit(bad ? 1 : 0);
})();
