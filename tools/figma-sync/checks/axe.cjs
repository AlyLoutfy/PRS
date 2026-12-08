const { chromium } = require('playwright');
const fs = require('fs');
const axe = fs.readFileSync(process.argv[3], 'utf8');
const base = process.argv[2];
const pages = ['/de/', '/de/expertise/', '/de/about/', '/de/team/', '/de/academy/', '/de/curriculum/', '/de/contact/', '/de/legal/', '/en/', '/es/academy/',
  // the news page and a post with a picture, a gallery and passages in another language (since 8 Dec)
  '/de/news/', '/en/news/praktikumserfahrung-von-theo/'];
(async () => {
  const b = await chromium.launch();
  const summary = {};
  for (const [w, h] of [[1440, 900], [390, 844]]) {
    const p = await b.newPage({ viewport: { width: w, height: h } });
    for (const u of pages) {
      await p.goto(base + u, { waitUntil: 'networkidle' });
      await p.addScriptTag({ content: axe });
      const r = await p.evaluate(async () => (await window.axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'best-practice'] })).violations.map((v) => ({ id: v.id, impact: v.impact, n: v.nodes.length, sample: v.nodes[0].target.join(' '), msg: v.nodes[0].failureSummary.slice(0, 160) })));
      for (const v of r) { const k = `${v.id} (${v.impact})`; summary[k] = summary[k] || []; summary[k].push(`${w} ${u} ×${v.n} ${v.sample} :: ${v.msg}`); }
    }
    await p.close();
  }
  await b.close();
  for (const [k, list] of Object.entries(summary)) { console.log('\n' + k); list.slice(0, 4).forEach((l) => console.log('  ' + l)); if (list.length > 4) console.log('  … ' + (list.length - 4) + ' more'); }
  if (!Object.keys(summary).length) console.log('no violations');
})();
