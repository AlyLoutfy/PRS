const { chromium } = require('playwright');
const fs = require('fs');
const axe = fs.readFileSync(process.argv[3], 'utf8');
const base = process.argv[2];
const pages = ['/de/', '/de/expertise/', '/de/about/', '/de/team/', '/de/academy/', '/de/curriculum/', '/de/contact/', '/de/legal/', '/en/', '/es/academy/',
  // the news page and a post with a picture, a gallery and passages in another language (since 8 Dec)
  '/de/news/', '/en/news/praktikumserfahrung-von-theo/'];
// known and settled (README, "Before launch", settled on 12 Dec): the style-guide green on white is 3.95 : 1, the
// team filter's label, the chips (news, curriculum) and the Lehrplan's chosen view (Grid / List) included. The button
// labels have it too; axe cannot see their background (a pseudo-element) and does not list them.
const known = [['color-contrast', '.team-filter__label'], ['color-contrast', '[data-chip'], ['color-contrast', '[data-view']];
(async () => {
  const b = await chromium.launch();
  const summary = {};
  const knownSeen = {};
  for (const [w, h] of [[1440, 900], [390, 844]]) {
    // without motion: the pages as they end up (with it, a text still fading in would be measured half-transparent)
    const p = await b.newPage({ viewport: { width: w, height: h }, reducedMotion: 'reduce' });
    for (const u of pages) {
      await p.goto(base + u, { waitUntil: 'networkidle' });
      await p.addScriptTag({ content: axe });
      const r = await p.evaluate(async () => (await window.axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'best-practice'] })).violations.map((v) => ({ id: v.id, impact: v.impact, nodes: v.nodes.map((n) => ({ target: n.target.join(' '), msg: n.failureSummary.slice(0, 160) })) })));
      for (const v of r) {
        const isKnown = (n) => known.some(([id, sel]) => id === v.id && n.target.includes(sel));
        for (const [list, nodes] of [[summary, v.nodes.filter((n) => !isKnown(n))], [knownSeen, v.nodes.filter(isKnown)]]) {
          if (!nodes.length) continue;
          const k = `${v.id} (${v.impact})`;
          list[k] = list[k] || [];
          list[k].push(`${w} ${u} ×${nodes.length} ${nodes[0].target} :: ${nodes[0].msg}`);
        }
      }
    }
    await p.close();
  }
  await b.close();
  for (const [k, list] of Object.entries(summary)) { console.log('\n' + k); list.slice(0, 4).forEach((l) => console.log('  ' + l)); if (list.length > 4) console.log('  … ' + (list.length - 4) + ' more'); }
  if (!Object.keys(summary).length) console.log('no violations');
  for (const [k, list] of Object.entries(knownSeen)) console.log(`known (README, Before launch, settled on 12 Dec: the green stays): ${k} on ${list.length} page views, e.g. ${list[0].split(' :: ')[0]}`);
})();
