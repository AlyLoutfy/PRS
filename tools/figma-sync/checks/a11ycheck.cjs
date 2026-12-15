// Code review of 10 Dec (since 12 Dec the magnifier opens the search; the Ctrl K shortcut is gone): the search for screen readers (a combobox: a named list of options; the arrows move through
// them while the focus stays in the field, Enter opens one, the number of results is announced); the page out of reach
// behind the open search and the phone menu, and free again once they close or the width changes; axe on the open
// search and menu; the team portraits (empty alt text beside the name, loaded lazily); the news downloads (Sanity's
// ?dl= until 15 Dec; since the client's answer 29 of 15 Dec, evening, served by the site from /media/, each with
// its own name to save under).
// usage: node a11ycheck.cjs <base url> <axe.min.js>   (e.g. http://127.0.0.1:8766/PRS)
const { chromium } = require('playwright');
const fs = require('fs');
const base = process.argv[2];
const axeSrc = fs.readFileSync(process.argv[3], 'utf8');
let fails = 0, n = 0;
const ok = (c, m) => { n++; if (!c) fails++; console.log(`${c ? 'PASS' : 'FAIL'} ${m}`); };

async function axe(p, label, include) {
  await p.addScriptTag({ content: axeSrc });
  const r = await p.evaluate(async (inc) => {
    const res = await window.axe.run(inc ? { include: [inc] } : document, { resultTypes: ['violations', 'incomplete'] });
    return { v: res.violations.map((x) => `${x.id} (${x.impact}): ${x.nodes.map((nd) => nd.target.join(' ')).slice(0, 4).join(' | ')}`),
             i: res.incomplete.filter((x) => x.id !== 'color-contrast').map((x) => `${x.id}: ${x.nodes.map((nd) => nd.target.join(' ')).slice(0, 3).join(' | ')}`) };
  }, include);
  const v = r.v.filter((x) => !x.startsWith('color-contrast'));
  ok(v.length === 0, `axe ${label}: ${v.length ? v.join(' ;; ') : 'no violations'}`);
  if (r.i.length) console.log(`  (needs review) ${r.i.join(' ;; ')}`);
}

(async () => {
  const b = await chromium.launch();
  const errors = [];
  // ---------- desktop search
  {
    const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
    const p = await ctx.newPage();
    p.on('pageerror', (e) => errors.push(String(e)));
    await p.goto(`${base}/de/`, { waitUntil: 'load' });
    const input = p.locator('#search-q');
    ok((await input.getAttribute('role')) === 'combobox', 'input role=combobox');
    ok((await input.getAttribute('aria-expanded')) === 'false', 'combobox collapsed at start');
    // the magnifier opens the search (the Ctrl K shortcut was dropped on 12 Dec); then Ctrl K does nothing more
    await p.click('[data-search-toggle]');
    await p.waitForTimeout(300);
    ok(await p.evaluate(() => document.activeElement?.id === 'search-q'), 'the magnifier opens the search and focuses the field');
    const inertMain = () => p.evaluate(() => document.querySelector('main')?.inert ?? null);
    ok((await inertMain()) === true, 'main is inert while the search is open');
    await axe(p, 'open search, nothing typed', '[data-header]');
    // a word with several results, so the arrows can wrap
    let query = '';
    for (const q of ['modell', 'versicherung', 'risiko', 'aktuar']) {
      await input.fill(q);
      await p.waitForTimeout(400);
      if ((await p.locator('#search-results [role="option"]').count()) >= 3) { query = q; break; }
    }
    ok(query !== '', `a search with at least 3 results ("${query}")`);
    const info = await p.evaluate(() => {
      const r = document.getElementById('search-results');
      const opts = [...r.querySelectorAll('[role="option"]')];
      return {
        role: r.getAttribute('role'), groups: r.querySelectorAll('[role="group"]').length, opts: opts.length,
        ids: opts.map((o) => o.id), tabs: opts.map((o) => o.getAttribute('tabindex')), links: opts.every((o) => o.tagName === 'A' && o.getAttribute('href') && !o.querySelector('a, button')),
        name: document.getElementById(r.getAttribute('aria-labelledby') ?? '')?.textContent ?? '',
        status: document.querySelector('[data-search-status]')?.textContent, expanded: document.getElementById('search-q').getAttribute('aria-expanded'),
        labelled: [...r.querySelectorAll('[role="group"]')].every((g) => document.getElementById(g.getAttribute('aria-labelledby') ?? '')?.textContent),
      };
    });
    ok(info.role === 'listbox', `results role=listbox (${info.role})`);
    ok(info.opts > 0 && info.ids.every((id, i) => id === `search-hit-${i}`), `${info.opts} options with ids search-hit-0…`);
    ok(info.tabs.every((t) => t === '-1'), 'options out of the Tab order');
    ok(info.links, 'each option is the link itself, nothing interactive inside');
    ok(info.name.length > 0, `the list is named by the field's label ("${info.name}")`);
    ok(info.groups > 0 && info.labelled, `${info.groups} groups, each named`);
    ok(info.expanded === 'true', 'combobox expanded with results');
    ok(/^\d+ Treffer$/.test(info.status ?? '') && info.status.startsWith(String(info.opts)), `status announces the count: "${info.status}"`);
    await axe(p, 'search with results', '[data-header]');
    await input.press('ArrowDown');
    let ad = await input.getAttribute('aria-activedescendant');
    ok(ad === 'search-hit-0', `ArrowDown → first option (${ad})`);
    ok((await p.getAttribute('#search-hit-0', 'aria-selected')) === 'true' && (await p.getAttribute('#search-hit-0', 'class')).includes('is-active'), 'first option aria-selected and highlighted');
    ok(await p.evaluate(() => document.activeElement?.id === 'search-q'), 'focus stays in the field');
    await input.press('ArrowUp');
    ad = await input.getAttribute('aria-activedescendant');
    ok(ad === `search-hit-${info.opts - 1}`, `ArrowUp from the first → last option (${ad})`);
    await input.press('ArrowDown');
    ad = await input.getAttribute('aria-activedescendant');
    ok(ad === 'search-hit-0', `ArrowDown from the last wraps to the first (${ad})`);
    const href = await p.evaluate(() => document.querySelector('#search-hit-0').getAttribute('href'));
    await input.fill('xqzvw');
    await p.waitForTimeout(300);
    const empty = await p.evaluate(() => ({ role: document.getElementById('search-results').getAttribute('role') ?? document.getElementById('search-results').getAttribute('aria-labelledby'), text: document.querySelector('.search__empty')?.textContent, status: document.querySelector('[data-search-status]')?.textContent, ad: document.getElementById('search-q').getAttribute('aria-activedescendant'), exp: document.getElementById('search-q').getAttribute('aria-expanded') }));
    ok(empty.role === null && empty.exp === 'false' && empty.ad === null, 'no results: no listbox, collapsed, no active option');
    ok(empty.text === empty.status && /«xqzvw»/.test(empty.text ?? ''), `no results message + status: "${empty.text}"`);
    await axe(p, 'search without results', '[data-header]');
    await input.fill(query);
    await p.waitForFunction(() => document.querySelectorAll('#search-results [role="option"]').length > 0);
    await input.press('ArrowDown');
    await Promise.all([p.waitForURL((u) => u.pathname === new URL(href, base + '/').pathname, { timeout: 5000 }).catch(() => null), input.press('Enter')]);
    ok(new URL(p.url()).pathname === new URL(href, p.url()).pathname, `Enter opens the active result (${new URL(p.url()).pathname})`);
    // Escape closes and returns focus to the search button
    await p.click('[data-search-toggle]');
    await p.waitForTimeout(300);
    await p.keyboard.press('Escape');
    ok(await p.evaluate(() => document.activeElement?.matches('[data-search-toggle]')), 'Escape closes the search, focus on the search button');
    ok((await inertMain()) === false, 'main is no longer inert after closing');
    // desktop drop-down is not modal
    const EX = '[data-drop-name][aria-controls="drop-expertise"]';
    await p.focus(EX);
    await p.keyboard.press('Enter');
    await p.waitForTimeout(150);
    ok((await p.getAttribute(EX, 'aria-expanded')) === 'true', 'desktop: Enter on Expertise opens its links');
    ok((await inertMain()) === false, 'desktop drop-down leaves the page reachable');
    await axe(p, 'desktop drop-down open', '[data-header]');
    await p.keyboard.press('Escape');
    ok(await p.evaluate((sel) => document.activeElement?.matches(sel), EX), 'Escape returns focus to Expertise');
    await ctx.close();
  }
  // ---------- phone menu
  {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
    const p = await ctx.newPage();
    p.on('pageerror', (e) => errors.push(String(e)));
    await p.goto(`${base}/en/about/`, { waitUntil: 'load' });
    await p.click('[data-menu-toggle]');
    await p.waitForTimeout(250);
    ok(await p.evaluate(() => document.querySelector('main').inert && document.querySelector('footer')?.inert !== false), 'phone menu: main and footer inert');
    // Tab through: focus must stay inside the header
    const outside = [];
    for (let i = 0; i < 40; i++) {
      await p.keyboard.press('Tab');
      const inHeader = await p.evaluate(() => !!document.activeElement?.closest('[data-header]') || document.activeElement === document.body);
      if (!inHeader) outside.push(await p.evaluate(() => document.activeElement?.outerHTML.slice(0, 80)));
    }
    ok(outside.length === 0, `phone menu: Tab stays in the header (${outside.length ? outside[0] : '40 presses'})`);
    await axe(p, 'phone menu open', '[data-header]');
    await p.keyboard.press('Escape');
    await p.waitForTimeout(150);
    ok(await p.evaluate(() => !document.querySelector('main').inert && document.activeElement?.matches('[data-menu-toggle]')), 'Escape closes, page reachable, focus on the menu button');
    // turning to the desktop width closes an open menu and frees the page
    await p.click('[data-menu-toggle]');
    await p.waitForTimeout(150);
    await p.setViewportSize({ width: 1200, height: 844 });
    await p.waitForTimeout(250);
    ok(await p.evaluate(() => !document.querySelector('[data-header]').classList.contains('is-open') && !document.querySelector('main').inert), 'width change to desktop closes the menu, page reachable');
    await ctx.close();
  }
  // ---------- team portraits and news downloads
  {
    const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
    const p = await ctx.newPage();
    p.on('pageerror', (e) => errors.push(String(e)));
    await p.goto(`${base}/de/team/`, { waitUntil: 'load' });
    const imgs = await p.evaluate(() => [...document.querySelectorAll('.member__photo img')].map((i) => [i.getAttribute('alt'), i.getAttribute('loading')]));
    ok(imgs.length > 0 && imgs.every(([a, l]) => a === '' && l === 'lazy'), `team portraits: alt="" and lazy (${imgs.length}; ${JSON.stringify(imgs.find(([a, l]) => a !== '' || l !== 'lazy') ?? 'all fine')})`);
    await p.goto(`${base}/de/news/master-thesis-of-marc-moneta-pricing-strategies-in-latvian-mtpl-insurance/`, { waitUntil: 'load' });
    const files = await p.evaluate(() => [...document.querySelectorAll('.news-file a')].map((a) => [a.getAttribute('href'), a.getAttribute('download')]));
    ok(files.length > 0 && files.every(([h, d]) => /^\/PRS\/media\/[0-9a-f]{20}\.pdf$/.test(h) && /\S\.pdf$/.test(d ?? '')), `news downloads: the site's own copy, saved under its name (${JSON.stringify(files)})`);
    const r = files.length ? await p.request.get(new URL(files[0][0], base).href) : null;
    ok(r && r.ok() && (await r.body()).subarray(0, 5).toString() === '%PDF-', `the download is served (${r && r.status()})`);
    await ctx.close();
  }
  ok(errors.length === 0, `no script errors (${errors.join(' | ')})`);
  await b.close();
  console.log(fails ? `${fails} of ${n} FAILED` : `all passed (${n})`);
  process.exit(fails ? 1 : 0);
})();
