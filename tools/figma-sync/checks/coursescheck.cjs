// Lehrplan: the Grid / List switch (proposal A4.4, picked 10 Dec).
// - with scripts, a bar above the topics: their number on the left ("19 Themen"), on the right the switch, a group
//   named "Ansicht" of two buttons ("Kacheln", "Liste"), the current one pressed (dark); without scripts no bar, the
//   cards as before;
// - "Liste" shows one row per topic between hairlines: number and title, the facts and a green arrow on one line on
//   desktops and iPads (title above the facts on phones), no card frame; pointed at, a row does not lift, its title
//   turns green and its arrow moves 3 px to the right;
// - the choice is kept for the next visit (local storage) and the buttons say which is on; a link to one topic always
//   shows the cards, where that topic is marked, without changing the stored choice.
// usage: node coursescheck.cjs <base url>   (e.g. http://127.0.0.1:8766/PRS)
const { chromium } = require('playwright');
const base = process.argv[2];
let bad = 0;
const check = (ok, what, info = '') => { if (!ok) bad++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${what}${info ? ` (${info})` : ''}`); };
const near = (x, y, t = 1) => Math.abs(x - y) <= t;
const url = `${base}/de/curriculum/`;

(async () => {
  const b = await chromium.launch();
  for (const [name, vp] of [['desktop', { width: 1440, height: 900 }], ['iPad', { width: 834, height: 1112 }], ['phone', { width: 390, height: 844 }]]) {
    const ctx = await b.newContext({ viewport: vp, reducedMotion: 'reduce' });
    await ctx.addInitScript(() => sessionStorage.setItem('prs-intro', '1'));
    const p = await ctx.newPage();
    const errors = [];
    p.on('pageerror', (e) => errors.push(e.message));
    await p.goto(url, { waitUntil: 'networkidle' });
    const bar = await p.evaluate(() => {
      const el = document.querySelector('.courses__bar'), group = el.querySelector('[role="group"]');
      return { shown: !!el.getClientRects().length, count: el.querySelector('.courses__count').textContent, n: document.querySelectorAll('.course').length,
        group: group.getAttribute('aria-label'), buttons: [...group.querySelectorAll('button')].map((x) => `${x.textContent.trim()}=${x.getAttribute('aria-pressed')}`).join(' '),
        list: document.querySelector('.courses').classList.contains('is-list') };
    });
    check(bar.shown && bar.count === `${bar.n} Themen` && bar.group === 'Ansicht' && bar.buttons === 'Kacheln=true Liste=false' && !bar.list,
      `${name}: the bar shows the number of topics and the switch, the cards first`, JSON.stringify(bar));

    await p.click('[data-view="list"]');
    await p.waitForTimeout(200);
    const list = await p.evaluate(() => {
      const rows = [...document.querySelectorAll('.course')], r = rows[0], rr = r.getBoundingClientRect(), cs = getComputedStyle(r);
      const mid = (el) => { const x = el.getBoundingClientRect(); return x.top + x.height / 2; };
      const title = r.querySelector('.h4'), facts = r.querySelector('.course__meta span'), arrow = r.querySelector('.course__go');
      return { pressed: [...document.querySelectorAll('[data-view]')].map((x) => x.getAttribute('aria-pressed')).join(' '), stored: localStorage.getItem('prs-courses'),
        rows: rows.length, shadow: cs.boxShadow, line: cs.borderBottomWidth, text: !!r.querySelector('.card__text')?.getClientRects().length,
        arrow: [Math.round(arrow.getBoundingClientRect().width), getComputedStyle(arrow).color], rowMid: rr.top + rr.height / 2,
        title: mid(title), facts: mid(facts), arrowMid: mid(arrow), titleBelow: facts.getBoundingClientRect().top - title.getBoundingClientRect().bottom };
    });
    const oneLine = name !== 'phone';
    check(list.pressed === 'false true' && list.stored === 'list' && list.rows === bar.n && list.shadow === 'none' && list.line === '1px' && !list.text,
      `${name}: "Liste" shows one row per topic between hairlines, no frame, no text; the choice is stored`, JSON.stringify(list));
    check(list.arrow[0] === 14 && list.arrow[1] === 'rgb(94, 138, 104)' && (oneLine
      ? near(list.title, list.rowMid, 2) && near(list.facts, list.rowMid, 2) && near(list.arrowMid, list.rowMid, 2)
      : list.titleBelow > 0 && near(list.arrowMid, list.rowMid, 2)),
      `${name}: ${oneLine ? 'title, facts and the green arrow on one line' : 'the title above the facts, the green arrow at the right'}`, JSON.stringify(list));

    if (name === 'desktop') {
      const row = p.locator('.course').nth(2);
      await row.hover();
      await p.waitForTimeout(400);
      const h = await row.evaluate((r) => ({ translate: getComputedStyle(r).translate, shadow: getComputedStyle(r).boxShadow, title: getComputedStyle(r.querySelector('.h4')).color, arrow: getComputedStyle(r.querySelector('.course__go')).translate }));
      check(h.translate === 'none' && h.shadow === 'none' && h.title === 'rgb(94, 138, 104)' && h.arrow === '3px',
        'desktop: a row pointed at stays in place, its title turns green, its arrow moves 3 px', JSON.stringify(h));
    }

    await p.reload({ waitUntil: 'networkidle' });
    const kept = await p.evaluate(() => [document.querySelector('.courses').classList.contains('is-list'), document.querySelector('[data-view="list"]').getAttribute('aria-pressed')]);
    check(kept[0] && kept[1] === 'true', `${name}: the list is kept for the next visit`, JSON.stringify(kept));
    const id = await p.evaluate(() => document.querySelectorAll('.course')[5].id);
    await p.goto(`${url}#${id}`, { waitUntil: 'networkidle' });
    const topic = await p.evaluate(() => [document.querySelector('.courses').classList.contains('is-list'), document.querySelector('[data-view="grid"]').getAttribute('aria-pressed'), localStorage.getItem('prs-courses')]);
    check(!topic[0] && topic[1] === 'true' && topic[2] === 'list', `${name}: a link to one topic shows the cards, the stored choice stays`, JSON.stringify(topic));
    check(!errors.length, `${name}: no script errors`, errors.join(' | '));
    await ctx.close();
  }

  // without scripts: no bar, the cards
  {
    const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, javaScriptEnabled: false });
    const p = await ctx.newPage();
    await p.goto(url, { waitUntil: 'load' });
    const r = await p.evaluate(() => ({ bar: !!document.querySelector('.courses__bar').getClientRects().length, list: document.querySelector('.courses').classList.contains('is-list'), arrows: [...document.querySelectorAll('.course__go')].filter((a) => a.getClientRects().length).length }));
    check(!r.bar && !r.list && !r.arrows, 'without scripts: no bar, the cards as before', JSON.stringify(r));
    await ctx.close();
  }

  await b.close();
  console.log(bad ? `${bad} failed` : 'all passed');
  process.exitCode = bad ? 1 : 0;
})();
