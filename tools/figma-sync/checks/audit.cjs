// A page against its Figma frame, 1:1: every text of the frame (figaudit.py) is looked up on the page by its first
// characters (repeated texts in order) and compared — family, size, line height, weight, colour, underline, its left
// edge (centre for centred texts) and the top of its capitals (Figma's trimmed boxes; an untrimmed box is converted
// the way the browser sets a line). "step" is how much a text moved against the text matched before it, so a gap that
// differs shows once, where it starts. Texts of the frame the page does not have are listed, with the page's texts
// the frame does not have. The pictures (image fills) are listed with the page's pictures in order.
// usage: node audit.cjs <base url> <audit.json> [frame id …]   (prints only what differs; OUT=<dir> writes a JSON)
const { chromium } = require('playwright');
const fs = require('fs');
const [base, file, ...only] = process.argv.slice(2);
const figma = JSON.parse(fs.readFileSync(file, 'utf8'));
// frame → page, width, and what to do before measuring
const PAGES = {
  '817:12971': ['/de/', 1440], '824:5525': ['/de/about/', 1440], '824:7904': ['/de/expertise/', 1440], '824:8369': ['/de/team/', 1440, 'country'],
  '824:11326': ['/de/academy/', 1440], '827:12065': ['/de/curriculum/', 1440], '1099:7090': ['/de/curriculum/', 1440, 'list'],
  '828:17853': ['/de/contact/', 1440], '689:5366': ['/de/news/', 1440], '1030:8373': ['/de/news/frank-is-65/', 1440],
  '1091:4192': ['/de/legal/', 1440], '836:2760': ['/de/', 834], '828:18594': ['/de/', 390], '828:18780': ['/de/expertise/', 390],
  '832:5406': ['/de/team/', 390, 'country'], '832:5402': ['/de/academy/', 390], '832:5400': ['/de/curriculum/', 390],
  '1099:7001': ['/de/curriculum/', 390, 'list'], '828:18816': ['/de/about/', 390], '828:18814': ['/de/contact/', 390],
  '828:18810': ['/de/news/', 390], '1032:8793': ['/de/news/frank-is-65/', 390], '828:18812': ['/de/legal/', 390],
};
const norm = (t) => t.replace(/[­​]/g, '').replace(/[“”"„«»‘’']/g, '').replace(/\s+/g, ' ').trim().toLowerCase();
const key = (t) => norm(t).slice(0, 24);
const hex = (rgb) => { const m = rgb.match(/[\d.]+/g).map(Number); const h = '#' + m.slice(0, 3).map((v) => v.toString(16).padStart(2, '0')).join(''); return m.length > 3 && m[3] < 0.99 ? `${h}@${m[3].toFixed(2)}` : h; };

(async () => {
  const browser = await chromium.launch();
  const report = {};
  for (const [id, f] of Object.entries(figma)) {
    if (only.length && !only.includes(id)) continue;
    const [path, w, mode] = PAGES[id] || [];
    if (!path) continue;
    const page = await browser.newPage({ viewport: { width: w, height: 900 }, reducedMotion: 'reduce' });
    await page.addInitScript((mode) => {
      try {
        sessionStorage.setItem('prs-intro', '1');
        localStorage.setItem('prs-courses', mode === 'list' ? 'list' : 'grid');
      } catch {}
    }, mode);
    await page.goto(base + path, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    // the team in the frame's order: by country (the page starts in a random order)
    if (mode === 'country') {
      await page.click('[data-team-filter-toggle]');
      await page.click('input[name="team-order"][value="country"] + *, input[name="team-order"][value="country"]', { force: true }).catch(() => {});
      await page.evaluate(() => { const i = document.querySelector('input[name="team-order"][value="country"]'); if (i && !i.checked) i.click(); });
      await page.click('[data-team-filter-toggle]');
      await page.waitForTimeout(800);
    }
    // the event banner floats over the page: away while measuring
    await page.addStyleTag({ content: '.event-banner { display: none !important; }' });
    const site = await page.evaluate(() => {
      const out = [], pics = [];
      const block = (el) => !/^inline/.test(getComputedStyle(el).display) || getComputedStyle(el).display === 'inline-block' || getComputedStyle(el).display === 'inline-flex';
      const probe = document.createElement('span');
      probe.style.cssText = 'position:absolute;display:block;height:1cap;width:0;font:inherit;visibility:hidden;';
      for (const el of document.querySelectorAll('body *')) {
        if (!block(el) || ['SCRIPT', 'STYLE', 'svg', 'NOSCRIPT', 'TEMPLATE'].includes(el.tagName)) continue;
        if (!el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
        if (el.closest('.sr-only, [aria-hidden="true"] .sr-only, .hp')) continue;
        // a text block: it has text of its own (not only in blocks inside it)
        const own = [...el.childNodes].some((n) => (n.nodeType === 3 && n.textContent.trim()) || (n.nodeType === 1 && !block(n) && n.textContent.trim()));
        if (!own) continue;
        const cs = getComputedStyle(el), r = el.getBoundingClientRect();
        if (!r.width || !r.height) continue;
        el.append(probe);
        const cap = probe.getBoundingClientRect().height;
        probe.remove();
        const lh = parseFloat(cs.lineHeight) || parseFloat(cs.fontSize) * 1.2, fs = parseFloat(cs.fontSize);
        const up = (/SangBleu/i.test(cs.fontFamily) ? 0.0245 : 0.0535) * fs; // the fonts' metrics (global.css, vertical trim)
        // the first line of text inside: where the text starts (a box's padding, a flex item's alignment)
        const range = document.createRange();
        range.selectNodeContents(el);
        const rects = [...range.getClientRects()].filter((x) => x.width > 0 && x.height > 0);
        const first = rects.length ? Math.min(...rects.map((x) => x.top)) : r.top;
        const left = rects.length ? Math.min(...rects.map((x) => x.left)) : r.left;
        const right = rects.length ? Math.max(...rects.map((x) => x.right)) : r.right;
        // the line box of the first line: the browser centres the glyphs' content area in it
        const lineTop = first - (lh - (rects[0]?.height ?? lh)) / 2;
        const a = el.querySelector('a');
        out.push({
          t: el.innerText || el.textContent, tag: el.tagName.toLowerCase(), cls: el.className && typeof el.className === 'string' ? el.className.split(' ')[0] : '',
          x: left, xr: right, y: lineTop + (lh - cap) / 2 - up + scrollY, capR: cap / fs, fs, lh: Math.round(lh * 100) / 100, w: +cs.fontWeight,
          font: /SangBleu/i.test(cs.fontFamily) ? 'SangBleu' : 'Suisse', color: cs.color, deco: cs.textDecorationLine,
          adeco: a ? getComputedStyle(a).textDecorationLine : null, align: cs.textAlign,
        });
      }
      // the boxes' placeholders, set where the browser sets them (inputs: centred in the box; text areas: at the top)
      for (const el of document.querySelectorAll('input[placeholder], textarea[placeholder]')) {
        if (!el.checkVisibility({ visibilityProperty: true }) || !el.placeholder) continue;
        const cs = getComputedStyle(el), r = el.getBoundingClientRect(), fs = parseFloat(cs.fontSize), lh = parseFloat(cs.lineHeight) || fs * 1.2;
        el.parentElement.append(probe);
        probe.style.font = cs.font;
        const cap = probe.getBoundingClientRect().height;
        probe.remove();
        probe.style.font = 'inherit';
        const top = r.top + parseFloat(cs.borderTopWidth) + parseFloat(cs.paddingTop), inner = r.height - parseFloat(cs.borderTopWidth) - parseFloat(cs.borderBottomWidth) - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
        const lineTop = el.tagName === 'INPUT' ? top + (inner - lh) / 2 : top;
        const x = r.left + parseFloat(cs.borderLeftWidth) + parseFloat(cs.paddingLeft);
        out.push({ t: el.placeholder, tag: el.tagName.toLowerCase(), cls: 'placeholder', x, xr: x, y: lineTop + (lh - cap) / 2 - 0.0535 * fs + scrollY, capR: cap / fs, fs,
          lh, w: +cs.fontWeight, font: 'Suisse', color: getComputedStyle(el, '::placeholder').color, deco: 'none', adeco: null, align: 'left' });
      }
      for (const el of document.querySelectorAll('img, video, .member__photo, .card__media, .photo, .office-map__link')) {
        if (!el.checkVisibility({ visibilityProperty: true })) continue;
        const r = el.getBoundingClientRect();
        if (r.width < 8 || r.height < 8) continue;
        pics.push({ tag: el.tagName.toLowerCase(), cls: typeof el.className === 'string' ? el.className.split(' ')[0] : '', x: r.left, y: r.top + scrollY, w: r.width, h: r.height });
      }
      return { texts: out, pics, height: document.documentElement.scrollHeight };
    });
    await page.close();

    // match the frame's texts to the page's, in order of appearance
    const pool = new Map();
    for (const s of site.texts) { const k = key(s.t); if (!k) continue; (pool.get(k) || pool.set(k, []).get(k)).push(s); }
    const used = new Set();
    const rows = [], missing = [];
    const figTexts = [...f.texts].sort((a, b) => a.y - b.y || a.x - b.x);
    let prevDy = 0;
    const free = (s) => !used.has(s);
    for (const t of figTexts) {
      const k = key(t.t);
      let cands = (pool.get(k) || []).filter(free);
      // a chip with its number ("Alle 19"), or a list the page sets as one item per line
      if (!cands.length) cands = site.texts.filter((s) => free(s) && norm(s.t).startsWith(norm(t.t) + ' ') && norm(t.t).length > 2);
      if (!cands.length && t.t.includes('\n')) { const k1 = key(t.t.split('\n')[0]); cands = (pool.get(k1) || []).filter(free); }
      if (!cands.length) { missing.push(t); continue; }
      // the nearest in place among those with the same start
      // an untrimmed box of the file: its capitals where the browser would set them in a line of that height
      const capTop = (capR) => (t.trim ? t.y : t.y + (t.lh - t.fs * capR) / 2 - (t.font === 'SangBleu' ? 0.0245 : 0.0535) * t.fs);
      const s = cands.sort((a, b) => Math.abs(a.y - capTop(a.capR)) + Math.abs(a.x - t.x) - Math.abs(b.y - capTop(b.capR)) - Math.abs(b.x - t.x))[0];
      used.add(s);
      const figTop = capTop(s.capR);
      const dy = s.y - figTop;
      // a box as wide as its text: its left edge; a wider box: where its alignment puts the text
      const hug = t.auto === 'WIDTH_AND_HEIGHT';
      const dx = hug || t.align === 'LEFT' || t.align === 'JUSTIFIED' ? s.x - t.x : t.align === 'CENTER' ? (s.x + s.xr) / 2 - (t.x + t.w / 2) : s.xr - (t.x + t.w);
      const issues = [];
      if (s.font !== t.font) issues.push(`family ${s.font}≠${t.font}`);
      if (Math.abs(s.fs - t.fs) > 0.1) issues.push(`size ${s.fs}≠${t.fs}`);
      if (Math.abs(s.lh - t.lh) > 0.3) issues.push(`lh ${s.lh}≠${t.lh}`);
      if (s.w !== t.wt && !(t.font === 'SangBleu')) issues.push(`weight ${s.w}≠${t.wt}`);
      const sc = hex(s.color);
      if (t.color && sc !== t.color) issues.push(`colour ${sc}≠${t.color}`);
      const ul = s.deco.includes('underline') ? 'all' : s.adeco?.includes('underline') ? 'some' : 'none';
      if (ul !== t.ul) issues.push(`underline ${ul}≠${t.ul}`);
      if (Math.abs(dx) > 1.5) issues.push(`x ${dx > 0 ? '+' : ''}${dx.toFixed(1)}`);
      const step = dy - prevDy;
      if (Math.abs(step) > 1.5) issues.push(`step ${step > 0 ? '+' : ''}${step.toFixed(1)}`);
      prevDy = dy;
      rows.push({ t: t.t.replace(/\s+/g, ' ').slice(0, 40), fy: t.y, dy: +dy.toFixed(1), issues, site: `${s.tag}.${s.cls}` });
    }
    const extra = site.texts.filter((s) => !used.has(s) && norm(s.t).length > 1);
    report[id] = { name: f.name, path, w, figH: f.h, siteH: site.height, rows, missing, extra, pics: { fig: f.pics, site: site.pics } };
    console.log(`\n== ${id} ${f.name} → ${path} @${w}${mode ? ' ' + mode : ''}: frame ${f.h}, page ${site.height}; ${rows.length} matched, ${missing.length} missing`);
    for (const r of rows) if (r.issues.length) console.log(`  ${String(r.fy).padStart(7)} Δ${String(r.dy).padStart(6)}  «${r.t}» ${r.issues.join(', ')}  [${r.site}]`);
    for (const m of missing) console.log(`  ${String(m.y).padStart(7)} MISSING «${m.t.replace(/\s+/g, ' ').slice(0, 60)}» (${m.ps} ${m.fs}/${m.lh} ${m.color})`);
  }
  await browser.close();
  if (process.env.OUT) fs.writeFileSync(process.env.OUT, JSON.stringify(report));
})();
