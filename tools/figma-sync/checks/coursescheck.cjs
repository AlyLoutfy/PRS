// Lehrplan: the Grid / List switch (proposal A4.4, picked 10 Dec) and the areas' chips (4.1.2, second round), as in
// Figma "Lehrplan" since 12 Dec.
// - with scripts, a bar above the topics: on the left the chips, a group named "Nach Bereich filtern" starting with
//   "Alle" and the number of all topics (none chosen at first since 12 Dec), on the right the switch, a group named "Ansicht" of two buttons
//   ("Raster", "Liste"), the current one pressed (green); without scripts no bar, the cards as before;
// - a chip shows only the topics of its area, as many as it says, and the number is announced; "Alle" or a second
//   press on the chip shows all again;
// - "Liste" shows one row per topic between hairlines: number and title, the facts and a caret on one line on
//   desktops and iPads (title above the facts on phones), no card frame; pointed at, a row does not lift, its title
//   and caret turn green and the caret moves on (6.1.6: it slips out to the right while a second one takes its place);
// - the choice is kept for the next visit (local storage) and the buttons say which is on; a link to one topic always
//   shows the cards, where that topic is marked, without changing the stored choice.
// usage: node coursescheck.cjs <base url>   (e.g. http://127.0.0.1:8766/PRS)
const { chromium } = require('playwright');
const base = process.argv[2];
let bad = 0;
const check = (ok, what, info = '') => { if (!ok) bad++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${what}${info ? ` (${info})` : ''}`); };
const near = (x, y, t = 1) => Math.abs(x - y) <= t;
const GREEN = 'rgb(94, 138, 104)', INK = 'rgb(53, 52, 47)';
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
      const el = document.querySelector('.courses__bar'), chips = el.querySelector('[data-chips]'), view = el.querySelector('.courses__view');
      const all = chips?.querySelector('[data-chip=""]');
      return { shown: !!el.getClientRects().length, n: document.querySelectorAll('.course').length,
        chips: chips?.getClientRects().length ? chips.getAttribute('aria-label') : null, all: all && `${all.textContent}=${all.getAttribute('aria-pressed')}`,
        pressed: chips?.querySelectorAll('[aria-pressed="true"]').length,
        group: view.getAttribute('aria-label'), buttons: [...view.querySelectorAll('button')].map((x) => `${x.textContent.trim()}=${x.getAttribute('aria-pressed')}`).join(' '),
        colors: [...view.querySelectorAll('button')].map((x) => getComputedStyle(x).color).join(' '),
        list: document.querySelector('.courses').classList.contains('is-list') };
    });
    // none chosen at first, as in the file (12 Dec): "Alle" is no toggle
    check(bar.shown && bar.chips === 'Nach Bereich filtern' && bar.all === `Alle${bar.n}=null` && bar.pressed === 0 && bar.group === 'Ansicht' && bar.buttons === 'Raster=true Liste=false'
      && bar.colors === `${GREEN} ${INK}` && !bar.list,
      `${name}: the bar shows the areas' chips ("Alle" and the number of topics; none chosen) and the switch, the cards first`, JSON.stringify(bar));

    // a chip shows the topics of its area, as many as it says, and announces their number; "Alle" shows all again
    const shown = () => p.evaluate(() => [...document.querySelectorAll('.course')].filter((x) => x.getClientRects().length).length);
    const chip = p.locator('[data-chip]:not([data-chip=""])').first();
    const says = Number(await chip.locator('small').textContent());
    await chip.click();
    await p.waitForTimeout(900);
    const one = { shown: await shown(), says, pressed: await chip.getAttribute('aria-pressed'), status: await p.textContent('[data-filter-status]') };
    await p.click('[data-chip=""]');
    await p.waitForTimeout(900);
    const back = { shown: await shown(), pressed: await chip.getAttribute('aria-pressed') };
    await chip.click();
    await p.waitForTimeout(900);
    await chip.click();
    await p.waitForTimeout(900);
    const again = { shown: await shown(), pressed: await chip.getAttribute('aria-pressed') };
    check(one.says > 0 && one.shown === one.says && one.pressed === 'true' && one.status === (one.says === 1 ? '1 Thema' : `${one.says} Themen`)
      && back.shown === bar.n && back.pressed === 'false' && again.shown === bar.n && again.pressed === 'false',
      `${name}: a chip shows the topics of its area and announces their number; "Alle" or a second press shows all again`, JSON.stringify({ ...one, back, again }));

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
    check(list.arrow[0] === 5 && list.arrow[1] === INK && (oneLine
      ? near(list.title, list.rowMid, 2) && near(list.facts, list.rowMid, 2) && near(list.arrowMid, list.rowMid, 2)
      : list.titleBelow > 0 && near(list.arrowMid, list.rowMid, 2)),
      `${name}: ${oneLine ? 'title, facts and the caret on one line' : 'the title above the facts, the caret at the right'}`, JSON.stringify(list));

    if (name === 'desktop') {
      const row = p.locator('.course').nth(2);
      await row.hover();
      await p.waitForTimeout(400);
      const h = await row.evaluate((r) => {
        const go = r.querySelector('.course__go'), box = go.getBoundingClientRect(), [out, inn] = [...go.querySelectorAll('svg')].map((s) => s.getBoundingClientRect().left - box.left);
        return { translate: getComputedStyle(r).translate, shadow: getComputedStyle(r).boxShadow, title: getComputedStyle(r.querySelector('.h4')).color, go: getComputedStyle(go).color, out: Math.round(out), in: Math.round(inn), width: Math.round(box.width) };
      });
      check(h.translate === 'none' && h.shadow === 'none' && h.title === GREEN && h.go === INK && h.out >= h.width && Math.abs(h.in) <= 1,
        'desktop: a row pointed at stays in place, its title turns green (the caret ink, as in Figma «Lehrplan · Liste», 15 Dec, late evening), the caret moves on', JSON.stringify(h));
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
