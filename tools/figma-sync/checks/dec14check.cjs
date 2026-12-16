// The client's requests of 14 Dec:
// - shared links (01; the answers of 14 Dec, night): the tab's title, which a shared link shows too: "PRS Prime Re
//   Solutions | Independent actuarial expertise" on the home page, "About us | PRS Prime Re Solutions" on another page,
//   "<post's title> | PRS" for a news post; the home page's and About's descriptions the client's words (their own field
//   for About; a page without one its introduction's text, the contact page the home page's); every page's picture the
//   valley (General settings › Picture for shared links, 1200 × 630 JPEG) unless a news post has its own; the same
//   title, description and picture for X/Twitter; the old public/og.jpg gone;
// - partners (04.1): a name with a website leads there in a new tab; at rest exactly like the other names (no line),
//   the site's green under the pointer, the green focus ring for the keyboard, the list's lines unchanged; since 15 Dec,
//   late evening, in alphabetical order of the names shown (the client);
// - search (05.1): every text in the site's font (no glyph from a system font), the key arrows drawn and centred in
//   their keys, "Esc" and the words beside the keys on one line, centred on the keys.
// - news (the answers of 14 Dec, night): one list, the topic (Unternehmen, Projekte, Forschung & Lehre and, since
//   15 Dec, late evening, Interviews, the interviews' own category), on the cards (the old blog's categories gone), in
//   the filter, where "Alle" is chosen at first, and above a post's title; under a post the other posts, newest first
//   (the newest 12 since the old blog's posts came in, 15 Dec); the search finds a post by its topic.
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
// since 15 Dec, late evening, in alphabetical order of the names shown (the client; «Progressia» before «PRS», as the
// alphabet has it with capitals and small letters alike)
const PARTNERS = [
  ['Abelica Global', 'https://www.abelicaglobal.com/'],
  ['CSF computer solutions facility', 'https://csf.ch/de'],
  ['Progressia', 'https://www.abelicaglobal.com/'],
  ['PRS Capital Solutions', 'https://www.prs-capital.com/'],
  ['PRS Prime Re Brokers', 'https://www.prs-brokers.com/'],
  ['PRS Prime Re Services', 'https://www.prs-zug.com/services-1'],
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
      tab: document.title, title: m('meta[property="og:title"]'), xTitle: m('meta[name="twitter:title"]'), desc: m('meta[name="description"]'),
      ogDesc: m('meta[property="og:description"]'), xDesc: m('meta[name="twitter:description"]'), image: m('meta[property="og:image"]'),
      xImage: m('meta[name="twitter:image"]'), w: m('meta[property="og:image:width"]'), h: m('meta[property="og:image:height"]'),
      type: m('meta[property="og:image:type"]'), card: m('meta[name="twitter:card"]'), og: m('meta[property="og:type"]'),
      h1: document.querySelector('h1')?.textContent.trim(),
      // the page's introduction (soft hyphens, which the page may add, left out)
      intro: document.querySelector('.intro__text')?.textContent.replace(/­/g, '').trim(),
    };
  });
  const size = (url) => p.evaluate((u) => new Promise((done) => {
    const i = new Image(); i.onload = () => done([i.naturalWidth, i.naturalHeight]); i.onerror = () => done(null); i.src = u;
  }), url);
  // the same title for the tab, the shared link and X
  const titled = (m, want) => m.tab === want && m.title === want && m.xTitle === want;

  // 1) shared links
  const HOME = {
    de: 'PRS Prime Re Solutions | Unabhängige aktuarielle Expertise',
    en: 'PRS Prime Re Solutions | Independent actuarial expertise',
    es: 'PRS Prime Re Solutions | Experiencia actuarial independiente',
  };
  const ABOUT = { de: 'Über uns', en: 'About us', es: 'Quiénes somos' };
  const HOME_EN = 'PRS is an independent actuarial consultancy. We advise insurers and reinsurers worldwide and offer in-house training through the PRS Academy.';
  const ABOUT_EN = 'PRS is an independent, employee-owned actuarial consultancy. You work directly with the same actuaries from the first conversation to the end of the project.';
  const homes = {};
  for (const l of LANGS) {
    await p.goto(`${base}/${l}/`, { waitUntil: 'domcontentloaded' });
    homes[l] = await meta();
  }
  const de = homes.de;
  check(LANGS.every((l) => titled(homes[l], HOME[l])), 'share: the home page\'s title "PRS Prime Re Solutions | …" in the tab, the shared link and for X, in each language',
    LANGS.map((l) => homes[l].tab).join(' / '));
  check(LANGS.every((l) => homes[l].desc && homes[l].ogDesc === homes[l].desc && homes[l].xDesc === homes[l].desc) && new Set(LANGS.map((l) => homes[l].desc)).size === 3
    && homes.en.desc === HOME_EN, 'share: the home page\'s description the client\'s words (English), each language its own, the same for X', homes.de.desc.slice(0, 40));
  const dim = await size(local(de.image));
  check(LANGS.every((l) => homes[l].image === de.image && homes[l].xImage === de.image && homes[l].w === '1200' && homes[l].h === '630' && homes[l].type === 'image/jpeg' && homes[l].card === 'summary_large_image')
    && /\.jpg$/.test(de.image) && dim?.[0] === 1200 && dim?.[1] === 630,
    'share: one picture for every language and for X, a 1200 × 630 JPEG', `${de.image.split('/').pop()} ${dim}`);
  // the valley: the same source as the home page's photo beside "Präzise in der Methode …" (its first text with a photo)
  await p.goto(`${base}/de/`, { waitUntil: 'domcontentloaded' });
  const valley = await p.evaluate(() => document.querySelector('figure.photo img')?.getAttribute('src'));
  const stem = (u) => (u ?? '').split('/').pop().split('_')[0];
  check(!!valley && stem(valley) === stem(de.image), 'share: cut from the valley photo (the home page\'s "Präzise in der Methode …")', `${stem(de.image)} · ${stem(valley)}`);
  for (const l of LANGS) {
    await p.goto(`${base}/${l}/about/`, { waitUntil: 'domcontentloaded' });
    const about = await meta();
    check(titled(about, `${ABOUT[l]} | PRS Prime Re Solutions`) && about.image === de.image && about.xImage === de.image && about.desc && about.ogDesc === about.desc
      && about.desc !== about.intro && (l !== 'en' || about.desc === ABOUT_EN),
      `share (${l}): About's title "${ABOUT[l]} | PRS Prime Re Solutions", its own description${l === 'en' ? ' (the client\'s words)' : ''}, the same picture`, about.desc?.slice(0, 50));
  }
  // a page without a description of its own: its introduction's text; the contact page: the home page's
  await p.goto(`${base}/de/expertise/`, { waitUntil: 'domcontentloaded' });
  const ex = await meta();
  check(titled(ex, 'Expertise | PRS Prime Re Solutions') && ex.desc === ex.intro && ex.image === de.image, 'share: Expertise with its introduction\'s text as its description', ex.desc?.slice(0, 50));
  await p.goto(`${base}/de/contact/`, { waitUntil: 'domcontentloaded' });
  const contact = await meta();
  check(/^Kontakt \| PRS Prime Re Solutions$/.test(contact.tab) && contact.desc === de.desc && contact.image === de.image, 'share: the contact page with the home page\'s description', contact.tab);
  // news posts: "<title> | PRS"; with a picture of their own they keep it, without one they show the valley
  await p.goto(`${base}/de/news/`, { waitUntil: 'domcontentloaded' });
  const posts = await p.$$eval('a[href*="/news/"]', (as) => [...new Set(as.map((a) => a.href).filter((h) => /\/news\/[^/]+\/$/.test(new URL(h).pathname)))]);
  let own = null, none = null;
  for (const u of posts) {
    await p.goto(u, { waitUntil: 'domcontentloaded' });
    const m = await meta();
    if (m.image !== de.image) own ??= { ...m, url: u };
    else none ??= { ...m, url: u };
    if (own && none) break;
  }
  const ownDim = own && await size(local(own.image));
  check(!!own && titled(own, `${own.h1} | PRS`) && own.og === 'article' && own.xImage === own.image && ownDim?.[0] === 1200 && ownDim?.[1] === 630,
    'share: a news post with a picture keeps its own (1200 × 630), its title "<title> | PRS"', own ? `${own.tab} · ${ownDim}` : 'none found');
  // (every post has a picture of its own at the moment)
  check(!none || (titled(none, `${none.h1} | PRS`) && none.og === 'article'), 'share: a news post without a picture shows the valley, its title "<title> | PRS"', none?.tab ?? 'every post has its own picture');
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
    for (const f of await fontsOf('.search .palette__keys, .search .palette__keys *')) used.add(f);
    await p.fill('[data-search-input]', l === 'de' ? 'Aktuar' : 'Solvency');
    await p.waitForTimeout(400);
    for (const f of await fontsOf('.search__results, .search__results *')) used.add(f);
    await p.fill('[data-search-input]', 'qqqxxzz');
    await p.waitForTimeout(400);
    for (const f of await fontsOf('.search__empty')) used.add(f);
    // the site's own faces only: the field is Light since 16 Dec (the contact form's 16/24 Light), the rest Regular
    check(used.size > 0 && [...used].every((f) => f === family || f === `${family} Light`), `search (${l}): every text in the site's font, none from the system`, [...used].join(', '));
    // the keys: the arrows drawn and centred in their keys (their ink too), "Esc" and the words centred on the keys
    const keys = await p.evaluate(() => {
      // the centre of an element's margin box: a text trimmed to its capitals (global.css) is centred by that box
      const c = (el) => {
        const r = el.getBoundingClientRect(), cs = getComputedStyle(el);
        const top = r.top - parseFloat(cs.marginTop), bottom = r.bottom + parseFloat(cs.marginBottom);
        return [r.left + r.width / 2, (top + bottom) / 2];
      };
      return [...document.querySelectorAll('.search .palette__keys kbd')].map((k) => {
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

  // 4) news: one list, the topic; the interviews the fourth (the client, 15 Dec, late evening)
  const KEYS = ['company', 'projects', 'research', 'interviews'];
  const TOPICS = {
    de: ['Alle', 'Unternehmen', 'Projekte', 'Forschung & Lehre', 'Interviews'],
    en: ['All', 'Company', 'Projects', 'Research & teaching', 'Interviews'],
    es: ['Todas', 'Empresa', 'Proyectos', 'Investigación y docencia', 'Entrevistas'],
  };
  // the old blog's categories, as the cards showed them until 14 Dec, night
  const OLD = /^(News|Noticia|Interview|Entrevista|Publikation|Publication|Publicación|Workshop|Taller)$/;
  const grid = () => p.evaluate(() => ({
    cards: [...document.querySelectorAll('.news-grid .news-tile')].map((t) => ({
      key: t.dataset.key, label: t.querySelector('.news-tile__text > .b4')?.textContent.trim() ?? '', href: t.querySelector('a').href, shown: !t.hidden,
    })),
    chips: [...document.querySelectorAll('.news-list__chips .chip')].map((c) => ({ key: c.dataset.chip, text: c.textContent.trim(), pressed: c.getAttribute('aria-pressed') })),
  }));
  let order = [];
  for (const l of LANGS) {
    await p.goto(`${base}/${l}/news/`, { waitUntil: 'networkidle' });
    const g = await grid();
    const name = (k) => TOPICS[l][KEYS.indexOf(k) + 1];
    check(g.cards.length > 1 && g.cards.every((c) => KEYS.includes(c.key) && c.label === name(c.key)) && !g.cards.some((c) => OLD.test(c.label)),
      `news (${l}): every card shows its post's topic, no old category`, KEYS.map((k) => `${name(k)} ${g.cards.filter((c) => c.key === k).length}`).join(', '));
    check(g.chips.map((c) => c.text).join(' | ') === TOPICS[l].join(' | ') && g.chips[0].pressed === 'true' && g.chips.slice(1).every((c) => c.pressed === 'false') && g.cards.every((c) => c.shown),
      `news (${l}): the filter's chips are "${TOPICS[l][0]}" and the four topics, "${TOPICS[l][0]}" chosen at first, every post shown`, g.chips.map((c) => `${c.text}=${c.pressed}`).join(' '));
    if (l === 'de') order = g.cards.map((c) => c.href);
  }
  // choosing a topic shows its posts alone; a second press, or "Alle", every post again with "Alle" chosen
  await p.goto(`${base}/de/news/`, { waitUntil: 'networkidle' });
  const chip = (text) => p.locator('.news-list__chips .chip', { hasText: text });
  const state = async () => { await p.waitForTimeout(900); const g = await grid(); return { pressed: g.chips.filter((c) => c.pressed === 'true').map((c) => c.text).join(), shown: g.cards.filter((c) => c.shown), all: g.cards }; };
  await chip('Projekte').click();
  const one = await state();
  check(one.pressed === 'Projekte' && one.shown.length > 0 && one.shown.length < one.all.length && one.shown.every((c) => c.key === 'projects'),
    'news: "Projekte" shows only the project posts, "Alle" no longer chosen', `${one.pressed}: ${one.shown.length} of ${one.all.length}`);
  await chip('Projekte').click();
  const again = await state();
  check(again.pressed === 'Alle' && again.shown.length === again.all.length, 'news: a second press on "Projekte" shows every post, "Alle" chosen again', `${again.pressed}: ${again.shown.length}`);
  // "Interviews": the interviews alone (25 since 15 Dec, late evening), each card saying so; none under another topic
  await chip('Interviews').click();
  const talks = await state();
  check(talks.pressed === 'Interviews' && talks.shown.length >= 20 && talks.shown.length < talks.all.length && talks.shown.every((c) => c.key === 'interviews' && c.label === 'Interviews'),
    'news: "Interviews" shows only the interviews, each card labelled "Interviews"', `${talks.pressed}: ${talks.shown.length} of ${talks.all.length}`);
  await chip('Forschung & Lehre').click();
  const research = await state();
  check(research.pressed === 'Forschung & Lehre' && research.shown.length > 0 && research.shown.every((c) => c.key === 'research'),
    'news: "Forschung & Lehre" shows its own posts alone (no interviews)', `${research.shown.length} of ${research.all.length}`);
  await chip('Alle').click();
  const back = await state();
  check(back.pressed === 'Alle' && back.shown.length === back.all.length, 'news: "Alle" after a topic shows every post, "Alle" chosen', `${back.pressed}: ${back.shown.length}`);
  // above a post's title its topic, the card's word; below it the newest 12 other posts (the news page's order)
  const top = (await grid()).cards[0];
  await p.goto(top.href, { waitUntil: 'networkidle' });
  const post = await p.evaluate(() => ({
    topic: document.querySelector('.news-post__meta > span.b4:not([hidden])')?.textContent.trim(),
    more: [...document.querySelectorAll('.news-more .news-tile a')].map((a) => a.href),
  }));
  check(post.topic === top.label, 'news: above a post\'s title its topic, as on its card', `${post.topic} · ${top.label}`);
  // an interview: "Interviews" above its title too, its own headline as published
  const talk = talks.shown[0];
  if (talk) {
    await p.goto(talk.href, { waitUntil: 'networkidle' });
    const t = await p.evaluate(() => document.querySelector('.news-post__meta > span.b4:not([hidden])')?.textContent.trim());
    check(t === 'Interviews', 'news: above an interview\'s title "Interviews", as on its card and in the filter', t);
  }
  check(post.more.join() === order.filter((u) => u !== top.href).slice(0, 12).join(), 'below a post: the newest 12 other posts, newest first', `${post.more.length} of ${order.length - 1}`);
  // the home page's newest posts: the topic too
  await p.goto(`${base}/de/`, { waitUntil: 'domcontentloaded' });
  const home = await p.$$eval('.news-more .news-tile__text > .b4', (xs) => xs.map((x) => x.textContent.trim()));
  check(home.length > 0 && home.every((x) => TOPICS.de.slice(1).includes(x)), 'news: the home page\'s newest posts show their topic', home.join(', '));
  // the search finds a post by its topic
  const index = await (await p.request.get(`${base}/de/search.json`)).json();
  const found = index.filter((x) => x.g === 'news');
  check(found.length === order.length && found.every((x) => TOPICS.de.slice(1).some((t) => x.d.endsWith(` · ${t}`) || x.d === t)), 'search: every post is found by its topic', `${found.length} posts`);

  await b.close();
  console.log(bad ? `${bad} FAILED` : 'all passed');
  process.exit(bad ? 1 : 0);
})();
