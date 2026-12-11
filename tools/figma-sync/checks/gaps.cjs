// Vertical gaps between texts on a page compared with a Figma frame. Since 2 Dec the design trims texts to cap height
// and baseline, so a gap is measured from the baseline of one text to the capitals of the text below it; on the page
// the trimmed box of a text is its border box minus its (negative) trim margins. Texts are matched by their first
// characters; each text is compared with the nearest matched text above it in the same column, so different line
// wrapping (other fonts) does not matter. Prints the pairs whose gap differs by more than 1.5 px.
// usage: node gaps.cjs <base url> <texts.json from the Figma frames> [frame id …]
const { chromium } = require('playwright');
const fs = require('fs');
const [base, textsFile, ...only] = process.argv.slice(2);
const figma = JSON.parse(fs.readFileSync(textsFile, 'utf8'));
const PAGES = {
  '817:12971': ['/de/', 1440], '824:5525': ['/de/about/', 1440], '824:7904': ['/de/expertise/', 1440], '824:8369': ['/de/team/', 1440],
  '824:11326': ['/de/academy/', 1440], '827:12065': ['/de/curriculum/', 1440], '828:17853': ['/de/contact/', 1440], '836:2760': ['/de/', 834],
  '828:18594': ['/de/', 390], '828:18780': ['/de/expertise/', 390], '832:5406': ['/de/team/', 390], '832:5402': ['/de/academy/', 390],
  '832:5400': ['/de/curriculum/', 390], '828:18816': ['/de/about/', 390], '828:18814': ['/de/contact/', 390],
  '828:17468': ['/de/', 1440, 'menu', '[aria-controls="drop-expertise"]'], '899:12092': ['/de/', 1440, 'menu', '[aria-controls="drop-about"]'],
  '836:3149': ['/de/', 390, 'menu', '[data-menu-toggle]'],
};
const key = (t) => t.replace(/[“”"„«»\s]+/g, ' ').trim().toLowerCase().slice(0, 18);
const SEL = '.h1,.h2,.h4,.b2,.b3,.b4,.intro__label,.intro__text,.intro__list,.card__text,.card__list,.quote__text,.quote__by,' +
  '.course__meta,.member__lines > p,.office__lines,.menu__title,.menu__contact,.links a,.menu__foot .lang__label,.topics__list a,.footer__copy,.footer__links a,.stat .b3,.btn';

/** the text just above: in the same column (overlapping x) unless something else ends much lower above it */
function gaps(items) {
  const out = [];
  for (const a of items) {
    let any = null, col = null;
    for (const b of items) {
      if (b === a || b.bottom > a.top + 1) continue;
      if (!any || b.bottom > any.bottom) any = b;
      if (Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x) > 4 && (!col || b.bottom > col.bottom)) col = b;
    }
    const b = col && col.bottom >= any.bottom - 60 ? col : any;
    if (b) out.push({ k: a.k, prev: b.k, gap: a.top - b.bottom });
  }
  return out;
}

(async () => {
  const browser = await chromium.launch();
  let bad = 0;
  for (const [id, [path, width, mode, opener]] of Object.entries(PAGES)) {
    if (only.length && !only.includes(id)) continue;
    const fr = figma[id];
    const page = await browser.newPage({ viewport: { width, height: 900 }, reducedMotion: 'reduce' });
    await page.addInitScript(() => sessionStorage.setItem('prs-intro', '1'));
    await page.goto(base + path, { waitUntil: 'load' });
    await page.waitForTimeout(600);
    // desktop drop-downs open on hover (a mouse click goes to the page); the phone menu with its button
    const box = opener?.match(/drop-\w+/)?.[0];
    if (mode === 'menu') { await (box ? page.hover(opener) : page.click(opener)); await page.waitForTimeout(800); }
    // the phone menu as the frame draws it: its sections and PRS Academy's links open (11 Dec)
    if (mode === 'menu' && !box) {
      for (const sel of ['.menu__group > [data-links-more]', '.menu .links__parent > [data-links-more]']) for (const b of await page.$$(sel)) await b.click();
      await page.waitForTimeout(600);
    }
    const dom = await page.evaluate(({ SEL, mode, box }) => {
      const scope = mode === 'menu' ? (box ? document.getElementById(box) : document.querySelector('.menu')) : document;
      return [...scope.querySelectorAll(SEL)].filter((el) => el.checkVisibility({ visibilityProperty: true, opacityProperty: true }) && !(mode !== 'menu' && el.closest('.menu, .search')))
        .map((el) => {
          const r = el.getBoundingClientRect(); const cs = getComputedStyle(el);
          let t = Math.max(0, -parseFloat(cs.marginTop)), u = Math.max(0, -parseFloat(cs.marginBottom));
          // a button: its label, trimmed (cap height of the sans 0.727 em)
          if (el.classList.contains('btn')) t = u = (r.height - 0.727 * parseFloat(cs.fontSize)) / 2;
          const text = el.matches('ul, ol') ? el.querySelector('li')?.innerText ?? '' : el.innerText;
          return { text, x: r.left, w: r.width, top: r.top + scrollY + t, bottom: r.bottom + scrollY - u };
        }).filter((e) => e.w > 0 && e.text.trim());
    }, { SEL, mode, box });
    const fk = new Map(); fr.texts.forEach((t) => { const k = key(t.t); if (!fk.has(k)) fk.set(k, t); });
    const dk = new Map(); dom.forEach((t) => { const k = key(t.text); if (!dk.has(k)) dk.set(k, t); });
    const common = [...fk.keys()].filter((k) => dk.has(k));
    const F = common.map((k) => ({ k, x: fk.get(k).x, w: fk.get(k).w, top: fk.get(k).y, bottom: fk.get(k).y + fk.get(k).h }));
    const D = common.map((k) => ({ k, x: dk.get(k).x, w: dk.get(k).w, top: dk.get(k).top, bottom: dk.get(k).bottom }));
    const gf = new Map(gaps(F).map((g) => [g.k, g])); const gd = gaps(D);
    const rows = [];
    for (const g of gd) {
      const f = gf.get(g.k);
      if (!f || f.prev !== g.prev) continue;
      const diff = g.gap - f.gap;
      if (Math.abs(diff) > 1.5) rows.push(`   ${diff > 0 ? '+' : ''}${diff.toFixed(1).padStart(6)}  figma ${f.gap.toFixed(1).padStart(6)}  site ${g.gap.toFixed(1).padStart(6)}  ${g.prev.padEnd(18)} → ${g.k}`);
    }
    bad += rows.length;
    console.log(`${fr.name} (${width}px ${path}${mode ? ' menu' : ''}): ${common.length} texts matched, ${gd.length} gaps, ${rows.length} off`);
    rows.forEach((r) => console.log(r));
    await page.close();
  }
  await browser.close();
  console.log(bad ? `${bad} gaps differ` : 'all matched gaps within 1.5 px');
})();
