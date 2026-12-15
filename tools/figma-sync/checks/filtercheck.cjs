// Team filter: positions against Figma (8 Dec, 22:29 UTC: "Filter" 137/88 px below the introduction's text, phones
// 140 px since 9 Dec, 12:49 UTC; the bar 54/52 px above the portraits (44/52 until 12 Dec), which are where they are
// without it; open: one row of 19 px boxes, 78/73 px apart,
// the icon 10 px right of the box, the row 30/20 px below the bar's text and 40 px above the portraits (desktop 30
// until 12 Dec)); since 14 Dec, evening: "Sortierung", on desktop 148 px below the introduction's text (iPads 137 as
// before), its row 16 px high 1 px down (the bar 17 px, 57 px above the portraits), the arrow 31 px after the text
// (phones 30; the file's 30 on every size since 15 Dec, 19:15 UTC, 61 on desktop and iPads before) and on the row's
// middle,
// the three orders, re-shuffle, keyboard. usage: node filtercheck.cjs <base> [screenshot dir]
const { chromium } = require('playwright');
const base = process.argv[2], out = process.argv[3];
let bad = 0;
const check = (ok, what, info = '') => { if (!ok) bad++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${what}${info ? ` (${info})` : ''}`); };
const AZ = ['Lucas Arceo Adaui', 'José Borrego', 'Moja Buholzer', 'Oscar Cerdán', 'Dr. Frank Cuypers', 'Prof. Dr. Michel Dacorogna', 'Simone Dalessi', 'Stéphane Gartenmann', 'Bor Harej', 'Rebeca Juárez', 'Guido Monteverde', 'Dr. Olivier Steiger'];
(async () => {
  const b = await chromium.launch();
  for (const [w, h] of [[1440, 900], [834, 1112], [390, 844]]) {
    const phone = w < 640;
    const p = await b.newPage({ viewport: { width: w, height: h } });
    await p.addInitScript(() => { try { sessionStorage.setItem('prs-intro', '1'); } catch {} });
    await p.goto(base + '/de/team/', { waitUntil: 'networkidle' });
    await p.waitForTimeout(800);
    const m = () => p.evaluate(() => {
      const r = (el) => el && el.getBoundingClientRect();
      const lab = r(document.querySelector('.team-filter__label')), arrow = r(document.querySelector('.team-filter__chevron path'));
      const sec = r(document.querySelector('.team')), tg = r(document.querySelector('.team-filter__toggle')), grid = r(document.querySelector('.team__grid'));
      const inputs = [...document.querySelectorAll('.team-filter__choice input')].map(r), icons = [...document.querySelectorAll('.team-filter__icon')].map(r);
      const names = [...document.querySelectorAll('.member .h4')].map((e) => e.textContent.trim());
      const countries = [...document.querySelectorAll('.member')].map((e) => e.dataset.country).join('');
      const filter = document.querySelector('[data-team-filter]');
      const label = document.querySelector('.team-filter__label');
      const cs = getComputedStyle(label);
      // the introduction's text to its last baseline, the label from its capitals (their trimmed boxes)
      const it = document.querySelector('.intro .intro__text'), itB = r(it).bottom + parseFloat(getComputedStyle(it).marginBottom);
      const labT = r(label).top - parseFloat(cs.marginTop);
      return { sec: sec.top, secPad: parseFloat(getComputedStyle(document.querySelector('.team')).paddingTop), tgTop: tg.top, tgH: tg.height, tgLeft: tg.left, gridTop: grid.top, gridLeft: grid.left, below: labT - itB,
        inputs: inputs.map((x) => [Math.round(x.left), Math.round(x.top * 10) / 10, x.width, x.height]), icons: icons.map((x) => [Math.round(x.left), Math.round(x.top * 10) / 10]),
        text: label.textContent.trim(), gap: arrow.left - lab.right, mid: (arrow.top + arrow.bottom) / 2 - labT,
        names, countries, hidden: filter.hidden, color: cs.color, font: cs.fontSize + ' ' + cs.fontWeight, expanded: document.querySelector('.team-filter__toggle').getAttribute('aria-expanded'),
        chevron: getComputedStyle(document.querySelector('.team-filter__chevron')).transform };
    });
    let a = await m();
    const top = a.sec + a.secPad, below = phone ? 140 : w < 1100 ? 137 : 148, bar = phone ? 52 : 57;
    check(!a.hidden && a.text === 'Sortierung' && a.color === 'rgb(94, 138, 104)' && a.font === '16px 400', `${w}: filter shown, "Sortierung" 16 px regular, green`, `${a.text} ${a.color} ${a.font}`);
    check(Math.abs(a.below - below) < 1 && Math.abs(a.tgH - (phone ? 12 : 17)) < 0.6, `${w}: "Sortierung" ${below} px below the introduction's text, the bar ${phone ? 12 : 17} px high`, `${a.below.toFixed(1)}, h ${a.tgH}`);
    check(Math.abs(a.gap - (phone ? 30 : 31)) < 0.5 && Math.abs(a.mid - (phone ? 5.5 : 7.5)) < 0.5, `${w}: the arrow ${phone ? 30 : 31} px after the text, ${phone ? 5.5 : 7.5} px below its capitals' top to its middle`, `${a.gap.toFixed(1)}, ${a.mid.toFixed(2)}`);
    check(Math.abs(a.gridTop - a.tgTop - bar) < 0.6 && Math.abs(a.gridTop - top) < 0.6, `${w}: portraits ${bar} px below the bar's top, at the top of the section (Figma)`, `${(a.gridTop - a.tgTop).toFixed(1)} / ${(a.gridTop - top).toFixed(1)}`);
    const closedGrid = a.gridTop + (await p.evaluate(() => scrollY));
    check(Math.abs(a.tgLeft - a.gridLeft) < 0.6, `${w}: "Sortierung" on the portraits' left edge`, `${a.tgLeft} / ${a.gridLeft}`);
    await p.click('.team-filter__toggle');
    await p.waitForTimeout(400);
    a = await m();
    const pitch = a.inputs[1][0] - a.inputs[0][0];
    check(a.expanded === 'true' && a.chevron !== 'none', `${w}: opens; arrow turned`, a.chevron.slice(0, 30));
    check(Math.abs(a.inputs[0][1] - (a.tgTop + a.tgH) - (phone ? 20 : 30)) < 0.6, `${w}: the row ${phone ? 20 : 30} px below the bar's text`, (a.inputs[0][1] - (a.tgTop + a.tgH)).toFixed(1));
    check(Math.abs(pitch - (phone ? 73 : 78)) < 0.6 && a.inputs.every((x) => x[2] === 19 && x[3] === 19 && Math.abs(x[1] - a.inputs[0][1]) < 0.1) && a.inputs[0][0] === Math.round(a.tgLeft), `${w}: boxes 19 px in one row, ${phone ? 25 : 30} px between the choices`, `pitch ${pitch}`);
    check(a.icons.every((ic, i) => ic[0] - a.inputs[i][0] === 29 && Math.abs(ic[1] - a.inputs[i][1]) < 0.6), `${w}: icons 10 px right of the boxes`, JSON.stringify(a.icons[0]));
    check(Math.abs(a.gridTop - a.tgTop - (phone ? 91 : 106)) < 1, `${w}: portraits pushed down by the row (40 px below it)`, (a.gridTop - a.tgTop).toFixed(1));
    if (out && w === 1440) await p.screenshot({ path: `${out}/open-1440.png`, clip: { x: 0, y: Math.max(0, a.tgTop - 80), width: 1440, height: 300 } });
    if (out && w === 390) await p.screenshot({ path: `${out}/open-390.png`, clip: { x: 0, y: Math.max(0, a.tgTop - 60), width: 390, height: 260 } });
    // orders
    await p.click('.team-filter__choice:nth-of-type(2)');
    a = await m();
    check(JSON.stringify(a.names) === JSON.stringify(AZ), `${w}: A–Z by surname`, a.names.slice(0, 4).join(', '));
    await p.click('.team-filter__choice:nth-of-type(3)');
    a = await m();
    check(a.countries === '000000112234', `${w}: by country (CH, PE, MX, SI, EC), then A–Z`, a.countries + ' ' + a.names.slice(0, 3).join(', '));
    const before = a.names.join('|');
    await p.click('.team-filter__choice:nth-of-type(1)');
    const r1 = (await m()).names.join('|');
    await p.click('.team-filter__choice:nth-of-type(1)');
    const r2 = (await m()).names.join('|');
    check(r1 !== before && r2 !== r1, `${w}: random, and random again shuffles anew`);
    // keyboard: arrow keys in the group
    await p.focus('.team-filter__choice input[value="random"]');
    await p.keyboard.press('ArrowDown');
    a = await m();
    check(JSON.stringify(a.names) === JSON.stringify(AZ), `${w}: arrow key to A–Z sorts`);
    await p.click('.team-filter__toggle');
    a = await m();
    check(a.expanded === 'false' && Math.abs(a.gridTop - a.tgTop - bar) < 0.6, `${w}: closes again`);
    // without JavaScript (no filter) the portraits are in the same place
    const ctx = await b.newContext({ javaScriptEnabled: false, viewport: { width: w, height: h } });
    const q = await ctx.newPage();
    await q.goto(base + '/de/team/');
    const plain = await q.evaluate(() => document.querySelector('.team__grid').getBoundingClientRect().top + scrollY);
    check(Math.abs(plain - closedGrid) < 0.6, `${w}: the portraits where they are without the filter`, `${closedGrid.toFixed(1)} / ${plain.toFixed(1)}`);
    await ctx.close();
    await p.close();
  }
  // without JavaScript: no filter, people listed
  const ctx = await b.newContext({ javaScriptEnabled: false, viewport: { width: 1440, height: 900 } });
  const q = await ctx.newPage();
  await q.goto(base + '/de/team/');
  const nojs = await q.evaluate(() => ({ filterVisible: !!document.querySelector('.team-filter')?.offsetParent, n: document.querySelectorAll('.member').length }));
  check(!nojs.filterVisible && nojs.n === 12, 'without JavaScript: no filter, all 12 people', JSON.stringify(nojs));
  await b.close();
  console.log(bad ? `${bad} failed` : 'all passed');
})();
