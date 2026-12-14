// The client's requests of 14 Dec:
// - shared links (01): the home page's title "PRS | Prime Re Solutions" in every language, every page's picture cut
//   from the first hero slide's photo (1200 × 630 JPEG) unless a news post has its own, the same title, description
//   and picture for X/Twitter, the old public/og.jpg gone;
// - partners (04.1): a name with a website leads there in a new tab; at rest exactly like the other names (no line),
//   the site's green under the pointer, the green focus ring for the keyboard, the list's lines unchanged;
// - search (05.1): every text in the site's font (no glyph from a system font), the key arrows drawn and centred in
//   their keys, "Esc" and the words beside the keys on one line, centred on the keys.
// (The hero's first photo, 02.2, is checked in dec2check.)
// usage: node dec14check.cjs <base url of the site, e.g. http://127.0.0.1:8766/PRS>
const { chromium, devices } = require('playwright');
const base = process.argv[2];
let bad = 0;
const check = (ok, what, info = '') => { if (!ok) bad++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${what}${info ? ` (${info})` : ''}`); };
const LANGS = ['de', 'en', 'es'];
const GREEN = 'rgb(94, 138, 104)';
// the partners and the websites their names lead to (the links set in Figma; PRS Prime Re Brokers' and Progressia's
// since the client confirmed them, 14 Dec, evening)
const PARTNERS = [
  ['PRS Prime Re Services', 'https://www.prs-zug.com/services-1'],
  ['PRS Capital Solutions', 'https://www.prs-capital.com/'],
  ['PRS Prime Re Brokers', 'https://www.prs-brokers.com/'],
  ['Abelica Global', 'https://www.abelicaglobal.com/'],
  ['CSF computer solutions facility', 'https://csf.ch/de'],
  ['Progressia', 'https://www.abelicaglobal.com/'],
  ['Trewitax', 'https://www.trewitax.com/'],
];

(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
  await ctx.addInitScript(() => sessionStorage.setItem('prs-intro', '1'));
  // nothing leaves the machine: other sites' pages (a partner's, in a new tab) are answered here with a blank page
  const stub = (r) => r.fulfill({ status: 200, contentType: 'text/html', body: '<!doctype html><title>stub</title>' });
  await ctx.route((u) => !u.href.startsWith(base), stub);
  const p = await ctx.newPage();
  const local = (abs) => base + new URL(abs).pathname.replace(/^\/PRS/, '');
  const meta = () => p.evaluate(() => {
    const m = (sel) => document.querySelector(sel)?.getAttribute('content') ?? null;
    return {
      title: m('meta[property="og:title"]'), xTitle: m('meta[name="twitter:title"]'), desc: m('meta[name="description"]'),
      ogDesc: m('meta[property="og:description"]'), xDesc: m('meta[name="twitter:description"]'), image: m('meta[property="og:image"]'),
      xImage: m('meta[name="twitter:image"]'), w: m('meta[property="og:image:width"]'), h: m('meta[property="og:image:height"]'),
      type: m('meta[property="og:image:type"]'), card: m('meta[name="twitter:card"]'), h1: document.querySelector('h1')?.textContent.trim(),
    };
  });
  const size = (url) => p.evaluate((u) => new Promise((done) => {
    const i = new Image(); i.onload = () => done([i.naturalWidth, i.naturalHeight]); i.onerror = () => done(null); i.src = u;
  }), url);

  // 1) shared links
  const homes = [];
  for (const l of LANGS) {
    await p.goto(`${base}/${l}/`, { waitUntil: 'domcontentloaded' });
    homes.push(await meta());
  }
  const [de] = homes;
  check(homes.every((m) => m.title === 'PRS | Prime Re Solutions' && m.xTitle === m.title),
    'share: the home page\'s title "PRS | Prime Re Solutions" in every language, for X too', homes.map((m) => m.title).join(' / '));
  check(homes.every((m) => m.desc && m.ogDesc === m.desc && m.xDesc === m.desc) && new Set(homes.map((m) => m.desc)).size === 3,
    'share: each language\'s description, the same for X', homes.map((m) => m.desc.slice(0, 30)).join(' / '));
  const dim = await size(local(de.image));
  check(homes.every((m) => m.image === de.image && m.xImage === m.image && m.w === '1200' && m.h === '630' && m.type === 'image/jpeg' && m.card === 'summary_large_image')
    && /\.jpg$/.test(de.image) && dim?.[0] === 1200 && dim?.[1] === 630,
    'share: one picture for every language and for X, a 1200 × 630 JPEG', `${de.image.split('/').pop()} ${dim}`);
  // it is the first hero slide's photo: the same source file as the slide's desktop picture
  await p.goto(`${base}/de/`, { waitUntil: 'domcontentloaded' });
  const heroSrc = await p.evaluate(() => document.querySelector('.hero__slide img')?.currentSrc || document.querySelector('.hero__slide img')?.src);
  const stem = (u) => (u ?? '').split('/').pop().split('_')[0];
  check(stem(heroSrc) === stem(de.image), 'share: cut from the first hero slide\'s photo', `${stem(de.image)} · hero ${stem(heroSrc)}`);
  await p.goto(`${base}/de/about/`, { waitUntil: 'domcontentloaded' });
  const about = await meta();
  check(about.image === de.image && about.title !== de.title && about.xTitle === about.title, 'share: another page has the same picture and its own title', about.title);
  // a news post with its own picture keeps it, with its own title
  await p.goto(`${base}/de/news/`, { waitUntil: 'domcontentloaded' });
  const posts = await p.$$eval('a[href*="/news/"]', (as) => [...new Set(as.map((a) => a.href).filter((h) => /\/news\/[^/]+\/$/.test(new URL(h).pathname)))]);
  let own = null;
  for (const u of posts) {
    await p.goto(u, { waitUntil: 'domcontentloaded' });
    const m = await meta();
    if (m.image !== de.image) { own = { ...m, url: u }; break; }
  }
  const ownDim = own && await size(local(own.image));
  check(!!own && own.title === own.h1 && own.xTitle === own.title && own.xImage === own.image && ownDim?.[0] === 1200 && ownDim?.[1] === 630,
    'share: a news post with a picture keeps its own (1200 × 630) and its title', own ? `${own.title} · ${ownDim}` : 'none found');
  const old = await p.request.get(`${base}/og.jpg`);
  check(old.status() === 404, 'share: the old picture (og.jpg) is gone', String(old.status()));

  // 2) partners
  for (const l of LANGS) {
    await p.goto(`${base}/${l}/about/#partner`, { waitUntil: 'domcontentloaded' });
    const list = await p.$$eval('#partner .intro__list li', (lis) => lis.map((li) => {
      const a = li.querySelector('a');
      const cs = getComputedStyle(a ?? li);
      return {
        name: li.textContent.trim(), href: a?.getAttribute('href') ?? null, target: a?.target ?? null, rel: a?.rel ?? null,
        color: cs.color, line: cs.textDecorationLine, font: `${cs.fontFamily.split(',')[0]} ${cs.fontSize}/${cs.lineHeight} ${cs.fontWeight}`, h: li.getBoundingClientRect().height,
      };
    }));
    const want = PARTNERS.map(([name, href]) => `${name} ${href}`).join(' | ');
    check(list.map((x) => `${x.name} ${x.href}`).join(' | ') === want && list.every((x) => !x.href || (x.target === '_blank' && /noopener/.test(x.rel))),
      `partners (${l}): the names with a website lead there, in a new tab`, list.filter((x) => x.href).length + ' links');
    // every name has a website since 14 Dec, evening: the links at rest exactly like the list's text
    const plain = await p.$eval('#partner .intro__list', (ul) => { const cs = getComputedStyle(ul); return { color: cs.color, font: `${cs.fontFamily.split(',')[0]} ${cs.fontSize}/${cs.lineHeight} ${cs.fontWeight}` }; });
    check(list.every((x) => x.color === plain.color && x.font === plain.font && x.line === 'none' && x.h === 27),
      `partners (${l}): the links at rest exactly like the list's text (colour, font, no line, 27 px lines)`, `${plain.color} ${plain.font}`);
  }
  // under the pointer: the site's green, a hand; the keyboard: the green ring; a click opens the site in a new tab
  const first = p.locator('#partner .intro__list a').first();
  await first.scrollIntoViewIfNeeded();
  await first.hover();
  await p.waitForTimeout(300);
  const hover = await first.evaluate((a) => ({ color: getComputedStyle(a).color, cursor: getComputedStyle(a).cursor }));
  check(hover.color === GREEN && hover.cursor === 'pointer', 'partners: under the pointer the site\'s green (#5E8A68), a hand', JSON.stringify(hover));
  await p.mouse.move(5, 5);
  await first.focus();
  await p.keyboard.press('Shift+Tab');
  await p.keyboard.press('Tab');
  const ring = await first.evaluate((a) => { const cs = getComputedStyle(a); return { focus: document.activeElement === a && a.matches(':focus-visible'), outline: `${cs.outlineWidth} ${cs.outlineStyle} ${cs.outlineColor}` }; });
  check(ring.focus && ring.outline === `2px solid ${GREEN}`, 'partners: the keyboard shows the green focus ring', JSON.stringify(ring));
  const [tab] = await Promise.all([ctx.waitForEvent('page', { timeout: 5000 }).catch(() => null), first.click()]);
  check(!!tab && tab.url() === PARTNERS[0][1], 'partners: a click opens the partner\'s site in a new tab', tab?.url());
  await tab?.close();
  // phones: the same list, no green left behind by a tap, and a tap opens the site
  const phone = await b.newContext({ ...devices['iPhone 13'] });
  await phone.route((u) => !u.href.startsWith(base), stub);
  const q = await phone.newPage();
  await q.goto(`${base}/de/about/#partner`, { waitUntil: 'domcontentloaded' });
  const pl = q.locator('#partner .intro__list a').first();
  await pl.scrollIntoViewIfNeeded();
  const [ptab] = await Promise.all([phone.waitForEvent('page', { timeout: 5000 }).catch(() => null), pl.tap()]);
  // every partner has a link now (14 Dec): the list's own colour is the one at rest
  const after = await pl.evaluate((a) => ({ color: getComputedStyle(a).color, plain: getComputedStyle(a.closest('ul')).color, h: a.getBoundingClientRect().height }));
  check(!!ptab && ptab.url() === PARTNERS[0][1] && after.color === after.plain && after.h === 27,
    'partners (phone): a tap opens the site; the name keeps its colour; the link as high as its line (27 px)', JSON.stringify({ url: ptab?.url(), ...after }));
  await phone.close();

  // 3) search
  for (const l of LANGS) {
    await p.goto(`${base}/${l}/`, { waitUntil: 'networkidle' });
    await p.click('[data-search-toggle]');
    await p.waitForTimeout(500);
    const cdp = await ctx.newCDPSession(p);
    await cdp.send('DOM.enable');
    await cdp.send('CSS.enable');
    const fontsOf = async (selector) => {
      const { root } = await cdp.send('DOM.getDocument', { depth: -1 });
      const { nodeIds } = await cdp.send('DOM.querySelectorAll', { nodeId: root.nodeId, selector });
      const out = new Set();
      for (const id of nodeIds) for (const f of (await cdp.send('CSS.getPlatformFontsForNode', { nodeId: id })).fonts) out.add(`${f.familyName}${f.isCustomFont ? '' : ' (system)'}`);
      return [...out];
    };
    const family = await p.evaluate(() => getComputedStyle(document.body).fontFamily.split(',')[0].replace(/["']/g, '').trim());
    const used = new Set();
    for (const f of await fontsOf('#search-q')) used.add(f); // the placeholder
    for (const f of await fontsOf('.search__keys, .search__keys *')) used.add(f);
    await p.fill('[data-search-input]', l === 'de' ? 'Aktuar' : 'Solvency');
    await p.waitForTimeout(400);
    for (const f of await fontsOf('.search__results, .search__results *')) used.add(f);
    await p.fill('[data-search-input]', 'qqqxxzz');
    await p.waitForTimeout(400);
    for (const f of await fontsOf('.search__empty')) used.add(f);
    check(used.size === 1 && [...used][0] === family, `search (${l}): every text in the site's font, none from the system`, [...used].join(', '));
    // the keys: the arrows drawn and centred in their keys (their ink too), "Esc" and the words centred on the keys
    const keys = await p.evaluate(() => {
      // the centre of an element's margin box: a text trimmed to its capitals (global.css) is centred by that box
      const c = (el) => {
        const r = el.getBoundingClientRect(), cs = getComputedStyle(el);
        const top = r.top - parseFloat(cs.marginTop), bottom = r.bottom + parseFloat(cs.marginBottom);
        return [r.left + r.width / 2, (top + bottom) / 2];
      };
      return [...document.querySelectorAll('.search__keys kbd')].map((k) => {
        const kr = k.getBoundingClientRect();
        const inner = k.querySelector('svg, span');
        const [kx, ky] = c(k);
        const [ix, iy] = c(inner);
        const word = k.parentElement.querySelector(':scope > span');
        const [, wy] = c(word);
        const out = { w: kr.width, h: kr.height, dx: +(ix - kx).toFixed(2), dy: +(iy - ky).toFixed(2), word: +(wy - ky).toFixed(2) };
        if (inner.tagName === 'svg') {
          // the drawing's own box, with its round ends (half the line), centred in the icon's 11 × 11
          const g = inner.querySelector('path').getBBox();
          out.ink = [+(g.x - 0.5 + (g.width + 1) / 2).toFixed(2), +(g.y - 0.5 + (g.height + 1) / 2).toFixed(2)];
        } else out.text = inner.textContent;
        return out;
      });
    });
    check(keys.length === 4 && keys.slice(0, 3).every((k) => k.w === 21 && k.h === 21 && k.dx === 0 && k.dy === 0 && k.ink?.[0] === 5.5 && k.ink?.[1] === 5.5)
      && keys[3].text === 'Esc' && keys[3].h === 21 && Math.abs(keys[3].dx) < 0.01 && Math.abs(keys[3].dy) < 0.01,
      `search (${l}): ↑ ↓ ↵ drawn and centred in their 21 px keys, "Esc" centred in its key`, JSON.stringify(keys.map(({ dx, dy, ink, text }) => ({ dx, dy, ink, text }))));
    check(keys.every((k) => Math.abs(k.word) < 0.01), `search (${l}): the words beside the keys centred on them, on one line with "Esc"`, keys.map((k) => k.word).join(', '));
    await p.keyboard.press('Escape');
  }

  await b.close();
  console.log(bad ? `${bad} FAILED` : 'all passed');
  process.exit(bad ? 1 : 0);
})();
