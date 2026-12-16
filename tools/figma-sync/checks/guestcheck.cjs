// The guest area for course participants (the client, 15 Dec, answer 16): the header's person icon leads to
// /<lang>/guest/, a simple page in the site's design: the heading and the instruction above one password field, the
// button directly below it, all centred. While a password is set, the icon opens the panel first: since 16 Dec the
// search's variation with a password (the client: "two variations of the same component"; at the right edge, as high
// as the window, 15 to 16 Dec): where the search opens and as wide, its row as the search's (the person, the field,
// the cross), the field's letters as the search's and the contact form's (16/24 light), only the password (no title,
// e-mail, link or button), Enter sends it, the keys at its foot for mice; the icon again, the cross, Escape and a click
// on the page close it, the focus back where it was; a wrong password says so below the row, the right one opens the
// page with the materials, and once open in the visit the icon goes straight there. On the page, a wrong password
// shows the short message under the field and lets the visitor type again; the right one opens the course materials,
// whose files arrive decrypted under their own names; a link to a document (?doc=) asks for the password first; the
// area stays open for the visit (a reload) and "Leave the guest area" closes it. The page and the files hold nothing
// readable: the list and the files are encrypted (README, *Guest area*).
// The password comes from GUEST_PASSWORD and is never stored in the repository; without it only the closed page is
// checked.
// usage: GUEST_PASSWORD=… node guestcheck.cjs <base url>   (e.g. http://127.0.0.1:8766/PRS)
const { chromium, devices } = require('playwright');
const fs = require('fs');
const base = process.argv[2];
const password = process.env.GUEST_PASSWORD || '';
let bad = 0;
const check = (ok, what, info = '') => { if (!ok) bad++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${what}${info ? ` (${info})` : ''}`); };
const near = (x, y, t = 1) => Math.abs(x - y) <= t;
const TEXTS = {
  de: { title: 'Gastbereich' },
  en: { title: 'Guest area', lead: 'Please enter the password below.', password: 'Password', enter: 'Sign in', wrong: 'The password is incorrect. Please try again.', close: 'Close the guest area' },
  es: { title: 'Área de invitados' },
};
const SIZES = [
  ['desktop', { viewport: { width: 1440, height: 900 } }],
  ['iPad', { viewport: { width: 834, height: 1194 } }],
  ['phone', { ...devices['iPhone 13'] }],
];

/** the page's parts and their boxes */
const layout = (p) => p.evaluate(() => {
  const box = (s) => { const e = document.querySelector(s); return e && e.checkVisibility() ? e.getBoundingClientRect().toJSON() : null; };
  const input = document.querySelector('#guest-password');
  return {
    title: box('#guest-title'), lead: box('#guest-lead'), field: box('.guest__field'), input: box('#guest-password'),
    button: box('.guest__form .btn'), open: box('[data-guest-open]'), error: box('#guest-error'),
    words: {
      title: document.querySelector('#guest-title')?.textContent.trim(), lead: document.querySelector('#guest-lead')?.textContent.trim(),
      label: input && document.querySelector(`label[for="${input.id}"]`)?.textContent.trim(), placeholder: input?.placeholder,
      button: document.querySelector('.guest__form .btn')?.textContent.trim(), error: document.querySelector('#guest-error')?.textContent.trim(),
    },
    robots: document.querySelector('meta[name="robots"]')?.content || '',
    overflow: document.documentElement.scrollWidth > innerWidth,
    stored: sessionStorage.getItem('prs-guest'),
    docs: [...document.querySelectorAll('.guest__doc')].map((a) => ({ id: a.dataset.doc, name: a.querySelector('.guest__name')?.textContent, meta: a.querySelector('.guest__meta')?.textContent })),
  };
});

(async () => {
  const b = await chromium.launch();
  // the closed page at the three sizes
  for (const [name, o] of SIZES) {
    const ctx = await b.newContext(o);
    await ctx.addInitScript(() => sessionStorage.setItem('prs-intro', '1'));
    const p = await ctx.newPage();
    await p.goto(`${base}/en/`, { waitUntil: 'networkidle' });
    const icon = await p.evaluate(() => {
      const a = [...document.querySelectorAll('header a')].find((e) => /\/en\/guest\/$/.test(e.getAttribute('href') || ''));
      return a ? { label: a.getAttribute('aria-label') || a.textContent.trim(), team: !!document.querySelector('header a[href$="/en/team/"] svg') } : null;
    });
    check(!!icon && icon.label === 'Guest area', `${name}: the header's person icon leads to the guest area`, JSON.stringify(icon));
    await p.goto(`${base}/en/guest/`, { waitUntil: 'networkidle' });
    await p.evaluate(() => document.fonts.ready);
    const g = await layout(p);
    const t = TEXTS.en;
    check(g.words.title === t.title && g.words.lead === t.lead && g.words.label === t.password && g.words.placeholder === t.password && g.words.button === t.enter,
      `${name}: "${t.title}", "${t.lead}", the field "${t.password}" and "${t.enter}"`, JSON.stringify(g.words));
    check(/noindex/.test(g.robots), `${name}: not for search engines`, g.robots);
    const centre = (r) => r.left + r.width / 2;
    const parts = [g.title, g.lead, g.input, g.button];
    check(parts.every(Boolean) && g.title.bottom <= g.lead.top && g.lead.bottom <= g.input.top && g.input.bottom <= g.button.top
      && parts.every((r) => near(centre(r), centre(g.title), 1.5)) && !g.open,
      `${name}: heading, instruction, field and button one below the other, centred; the materials hidden`,
      parts.every(Boolean) ? parts.map((r) => `${r.top.toFixed(0)}–${r.bottom.toFixed(0)} @${centre(r).toFixed(1)}`).join(' / ') : 'missing');
    check(g.button && g.input && g.button.top - g.input.bottom <= 40.5, `${name}: the button directly below the field`, g.button && g.input ? (g.button.top - g.input.bottom).toFixed(1) : '');
    check(!g.overflow, `${name}: nothing wider than the window`);
    await ctx.close();
  }

  // the other languages' titles
  {
    const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
    const p = await ctx.newPage();
    for (const lang of ['de', 'es']) {
      await p.goto(`${base}/${lang}/guest/`, { waitUntil: 'networkidle' });
      const title = await p.locator('#guest-title').textContent();
      check(title.trim() === TEXTS[lang].title, `${lang}: the page's title "${TEXTS[lang].title}"`, title.trim());
    }
    // the page holds no readable list: no title, no file name (they travel encrypted)
    const html = await (await p.request.get(`${base}/en/guest/`)).text();
    check(!/Sample document|Beispieldokument|\.pdf"/i.test(html), 'the page holds no readable title or file name of the materials');
    await ctx.close();
  }

  // the panel: the search's variation with a password (the client, 16 Dec): the search's panel, row, field and keys
  const panelState = (p) => p.evaluate(() => {
    const panel = document.querySelector('#guest-panel');
    const q = (s) => panel.querySelector(s);
    const rect = (e) => e && e.getBoundingClientRect().toJSON();
    const shown = (e) => !!e && e.checkVisibility();
    const input = q('#guest-panel-password');
    const cs = getComputedStyle(input);
    const menuX = document.querySelector('.icon-menu .x');
    return {
      open: document.querySelector('.site-header').classList.contains('is-guest') && getComputedStyle(panel).visibility === 'visible',
      panel: rect(panel), bar: rect(q('.palette__bar')), icon: rect(q('.palette__field svg')), input: rect(input), cross: rect(q('.palette__close svg')),
      note: shown(q('#guest-panel-error')) ? { ...rect(q('#guest-panel-error')), text: q('#guest-panel-error').textContent.trim() } : null,
      keys: shown(q('.palette__keys')) ? [...q('.palette__keys').querySelectorAll(':scope > span > span')].map((e) => e.textContent.trim()) : null,
      lines: [getComputedStyle(q('.palette__bar')).borderBottomWidth, shown(q('.palette__keys')) ? getComputedStyle(q('.palette__keys')).borderTopWidth : ''],
      font: `${cs.fontFamily.split(',')[0]} ${cs.fontSize}/${cs.lineHeight} ${cs.fontWeight} ${cs.color}`,
      ph: [getComputedStyle(input, '::placeholder').color, getComputedStyle(input, '::placeholder').opacity],
      words: {
        name: panel.getAttribute('aria-label'), role: panel.getAttribute('role'), modal: panel.getAttribute('aria-modal'), placeholder: input.placeholder,
        label: document.querySelector(`label[for="${input.id}"]`)?.textContent.trim(), close: q('.palette__close').getAttribute('aria-label'),
        enterkey: input.getAttribute('enterkeyhint'), type: input.type,
      },
      fields: panel.querySelectorAll('input, select, textarea').length,
      extra: panel.querySelectorAll('a, [type="submit"], .btn, h1, h2, h3, h4').length,
      value: input.value, invalid: input.getAttribute('aria-invalid'),
      selected: input.value.length > 0 && input.selectionStart === 0 && input.selectionEnd === input.value.length,
      expanded: [...document.querySelectorAll('[data-guest-opener]')].map((a) => a.getAttribute('aria-expanded')).join(),
      menuCross: shown(menuX) && getComputedStyle(menuX).display !== 'none',
      menuLabel: document.querySelector('[data-menu-toggle]').getAttribute('aria-label'),
      searchIcon: document.querySelector('[data-search-toggle]').checkVisibility(),
      win: [innerWidth, innerHeight], y: scrollY, overflow: document.documentElement.scrollWidth > innerWidth,
      focus: document.activeElement?.id || document.activeElement?.className || '',
    };
  });
  // the search's panel at the same size, to compare
  const searchState = (p) => p.evaluate(() => {
    const s = document.querySelector('#search');
    const rect = (e) => e && e.getBoundingClientRect().toJSON();
    const input = s.querySelector('input');
    const cs = getComputedStyle(input);
    return {
      panel: rect(s), bar: rect(s.querySelector('.palette__bar')), icon: rect(s.querySelector('.palette__field svg')), input: rect(input),
      cross: rect(s.querySelector('.palette__close svg')), font: `${cs.fontFamily.split(',')[0]} ${cs.fontSize}/${cs.lineHeight} ${cs.fontWeight} ${cs.color}`,
    };
  });
  // the two panels' look and motion while closed (the same rules: global.css «palette»)
  const closedStyle = (p) => p.evaluate(() => ['#search', '#guest-panel'].map((sel) => {
    const c = getComputedStyle(document.querySelector(sel));
    return [c.position, c.transition, c.boxShadow, c.backgroundColor, c.opacity, c.scale, c.clipPath, c.zIndex].join(' | ');
  }));
  const INPUT = '16px/24px 300 rgb(53, 52, 47)'; // the contact form's field (the client, 16 Dec)
  for (const [name, o] of SIZES) {
    const ctx = await b.newContext(o);
    await ctx.addInitScript(() => sessionStorage.setItem('prs-intro', '1'));
    const p = await ctx.newPage();
    await p.goto(`${base}/en/expertise/`, { waitUntil: 'networkidle' });
    await p.evaluate(() => scrollTo(0, 400));
    await p.waitForTimeout(300);
    const desk = name === 'desktop';
    const phone = name === 'phone';
    const attrs = await p.evaluate((s) => { const a = document.querySelector(s); return a && `${a.getAttribute('aria-haspopup')} ${a.getAttribute('aria-controls')} ${a.getAttribute('aria-expanded')}`; }, desk ? '.bar__person' : '.menu__person');
    check(attrs === 'dialog guest-panel false', `${name}: the person icon announces the panel`, attrs);
    // a pointer's click where the icon is (Playwright's own click would first scroll the sticky bar's icon "into view")
    const tap = async (sel) => { const r = await p.locator(sel).boundingBox(); await p.mouse.click(r.x + r.width / 2, r.y + r.height / 2); };
    const open = async () => {
      if (desk) await tap('.bar__person');
      else { await tap('[data-menu-toggle]'); await p.waitForTimeout(500); await tap('.menu__person'); }
      await p.waitForTimeout(700);
    };
    const shut = async () => { await p.keyboard.press('Escape'); await p.waitForTimeout(600); };
    // the search first, to compare
    const closed = await closedStyle(p);
    check(closed[0] === closed[1], `${name}: the guest panel looks and moves as the search while closed (position, motion, frame, colour)`, closed[1]);
    await tap('[data-search-toggle]');
    await p.waitForTimeout(700);
    const se = await searchState(p);
    await shut();
    const y0 = await p.evaluate(() => scrollY);
    await open();
    let s = await panelState(p);
    const same = (a, b, keys) => a && b && keys.every((k) => near(a[k], b[k], 0.5));
    check(s.open && same(s.panel, se.panel, ['left', 'top', 'width']) && near(s.bar.height, 56, 0.5) && !s.overflow,
      `${name}: the icon opens it where the search opens, as wide (${se.panel.width.toFixed(1)} px at ${se.panel.left.toFixed(1)},${se.panel.top.toFixed(1)}), its row 56 px high`,
      `${s.panel.left.toFixed(1)},${s.panel.top.toFixed(1)} ${s.panel.width.toFixed(1)} wide, row ${s.bar.height}`);
    check(same(s.icon, se.icon, ['left', 'top', 'width']) && same(s.input, se.input, ['left', 'top', 'height']) && same(s.cross, se.cross, ['left', 'top', 'width']),
      `${name}: the person, the field and the cross where the search has its magnifier, field and cross`,
      `icon ${s.icon.left.toFixed(1)}/${se.icon.left.toFixed(1)}, field ${s.input.left.toFixed(1)}/${se.input.left.toFixed(1)}, cross ${s.cross.left.toFixed(1)}/${se.cross.left.toFixed(1)}`);
    check(s.font === se.font && s.font.endsWith(INPUT) && s.ph[0] === 'rgb(53, 52, 47)' && s.ph[1] === '1',
      `${name}: the field's letters as the search's and the contact form's (16/24 light, the placeholder as dark)`, `${s.font}; search ${se.font}; placeholder ${s.ph.join(' ')}`);
    const t = TEXTS.en;
    check(s.fields === 1 && s.words.type === 'password' && s.extra === 0 && s.words.placeholder === t.password && s.words.label === t.password && s.words.name === t.title
      && s.words.close === t.close && s.words.role === 'dialog' && s.words.modal === null && s.words.enterkey === 'go',
      `${name}: only the password field ("${t.password}"): no title, e-mail, link or button; the panel named "${t.title}", the cross "${t.close}"`, JSON.stringify({ ...s.words, fields: s.fields, extra: s.extra }));
    check(s.focus === 'guest-panel-password' && s.y === y0 && s.expanded.split(',').every((x) => x === 'true'),
      `${name}: the field takes the focus, the page stays where it was, the icon says the panel is open`, `focus ${s.focus}, ${y0} → ${s.y}, ${s.expanded}`);
    if (phone) {
      check(s.keys === null && s.lines[0] === '1px', 'phone: no keys; the row over its line, as the search', `${JSON.stringify(s.keys)} ${s.lines}`);
    } else {
      check(JSON.stringify(s.keys) === JSON.stringify(['to sign in', 'to close']) && s.lines.join() === '0px,1px',
        `${name}: at its foot the keys "↵ to sign in", "Esc to close" over one line (none doubled under the row)`, `${JSON.stringify(s.keys)} ${s.lines}`);
    }
    if (!desk) check(s.menuCross && s.menuLabel === t.close && !s.searchIcon, `${name}: the menu button is the cross that closes it, as for the search`, `${s.menuCross} "${s.menuLabel}" search icon ${s.searchIcon}`);
    const back = desk ? 'bar__person' : 'icon-btn icon-menu';
    await shut();
    s = await panelState(p);
    check(!s.open && s.focus.includes(back) && s.expanded.split(',').every((x) => x === 'false'), `${name}: Escape closes it, the focus back on ${desk ? 'the icon' : 'the menu button'}`, s.focus);
    // the cross
    await open();
    await p.click('#guest-panel .palette__close');
    await p.waitForTimeout(600);
    s = await panelState(p);
    check(!s.open && s.focus.includes(back), `${name}: the cross closes it`, s.focus);
    // a click on the page beside or below it
    await open();
    s = await panelState(p);
    if (phone) await p.mouse.click(s.win[0] / 2, s.win[1] - 60);
    else await p.mouse.click(Math.max(10, s.panel.left / 2), s.win[1] - 60);
    await p.waitForTimeout(600);
    s = await panelState(p);
    check(!s.open, `${name}: a click on the page closes it`);
    if (phone) await p.waitForTimeout(300);
    // desktop: the icon again
    if (desk) {
      await open();
      await tap('.bar__person');
      await p.waitForTimeout(600);
      s = await panelState(p);
      check(!s.open && s.focus.includes(back), 'desktop: the person icon closes it again, as the magnifier the search');
    }
    // a wrong password, sent with Enter
    await open();
    await p.fill('#guest-panel-password', 'not-the-password-123');
    await p.press('#guest-panel-password', 'Enter');
    await p.waitForSelector('#guest-panel-error:not([hidden])', { timeout: 20000 }).catch(() => {});
    s = await panelState(p);
    check(s.open && s.note?.text === t.wrong && s.note.top >= s.bar.bottom - 0.5 && s.selected && s.invalid === 'true' && s.focus === 'guest-panel-password' && /\/en\/expertise\/$/.test(p.url()),
      `${name}: Enter sends it; a wrong password says so below the row, its text selected, the panel open`, s.note?.text);
    const textLeft = s.input.left;
    const noteText = await p.evaluate(() => { const n = document.querySelector('#guest-panel-error'); return n.getBoundingClientRect().left + parseFloat(getComputedStyle(n).paddingLeft); });
    check(near(noteText, textLeft, 1), `${name}: the note in line with the field's text, as the search's results`, `${noteText.toFixed(1)} / ${textLeft.toFixed(1)}`);
    // closed and opened again: an empty field
    await shut();
    await open();
    s = await panelState(p);
    check(s.open && s.value === '' && !s.note && s.invalid === null, `${name}: opened again, the field is empty and the note gone`, JSON.stringify({ value: s.value, note: s.note }));
    if (password && desk) {
      await p.fill('#guest-panel-password', password);
      await Promise.all([p.waitForURL(/\/en\/guest\/$/, { timeout: 20000 }).catch(() => {}), p.press('#guest-panel-password', 'Enter')]);
      await p.waitForSelector('[data-guest-open]:not([hidden])', { timeout: 20000 }).catch(() => {});
      const gl = await layout(p);
      check(/\/en\/guest\/$/.test(p.url()) && !!gl.open && !gl.input && gl.docs.length > 0, 'desktop: the right password, with Enter, opens the guest page with the materials', p.url());
      // once open in the visit, the icon goes straight to the page
      await p.goto(`${base}/en/expertise/`, { waitUntil: 'networkidle' });
      await Promise.all([p.waitForURL(/\/en\/guest\/$/, { timeout: 10000 }).catch(() => {}), p.click('.bar__person')]);
      check(/\/en\/guest\/$/.test(p.url()), 'desktop: once open in the visit, the icon goes straight to the page', p.url());
    }
    await ctx.close();
  }
  // no panel on the guest page itself: the icon is its link
  {
    const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
    const p = await ctx.newPage();
    await p.goto(`${base}/en/guest/`, { waitUntil: 'networkidle' });
    check(await p.evaluate(() => !document.querySelector('#guest-panel') && !document.querySelector('[data-guest-opener]')), 'no panel on the guest page itself');
    await ctx.close();
  }

  // a wrong password, then the right one
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
  await ctx.addInitScript(() => sessionStorage.setItem('prs-intro', '1'));
  const p = await ctx.newPage();
  await p.goto(`${base}/en/guest/`, { waitUntil: 'networkidle' });
  await p.fill('#guest-password', 'not-the-password-123');
  await p.click('.guest__form .btn');
  await p.waitForSelector('#guest-error:not([hidden])', { timeout: 20000 }).catch(() => {});
  let g = await layout(p);
  const sel = await p.evaluate(() => { const i = document.querySelector('#guest-password'); return { invalid: i.getAttribute('aria-invalid'), all: i.selectionStart === 0 && i.selectionEnd === i.value.length && i.value.length > 0, focused: document.activeElement === i, cls: i.closest('.field').classList.contains('has-error') }; });
  check(g.words.error === TEXTS.en.wrong && g.error && g.error.top >= g.input.bottom - 0.5 && !g.open && sel.invalid === 'true' && sel.all && sel.focused && sel.cls,
    'a wrong password: the short message under the field, the field marked, its text selected to type again', `${g.words.error} ${JSON.stringify(sel)}`);
  await p.type('#guest-password', 'x');
  g = await layout(p);
  check(!g.error, 'typing again hides the message');

  if (!password) {
    console.log('NOTE  GUEST_PASSWORD not set: the opened area is not checked');
  } else {
    await p.fill('#guest-password', password);
    await p.click('.guest__form .btn');
    await p.waitForSelector('[data-guest-open]:not([hidden])', { timeout: 20000 }).catch(() => {});
    g = await layout(p);
    const focus = await p.evaluate(() => document.activeElement?.matches('[data-guest-heading]'));
    check(!!g.open && !g.input && g.docs.length > 0 && focus, 'the right password opens the course materials, the focus on their heading', `${g.docs.length} documents`);
    check(!!g.stored && !g.stored.includes(password) && /"id":"[^"]+","key":"[^"]+"/.test(g.stored), 'the visit keeps the key, never the password', g.stored ? `${g.stored.length} characters` : 'nothing stored');
    const doc = g.docs[0];
    check(!!doc && /^[A-Z]+, \d+(\.\d)? MB$/.test(doc.meta), 'each document with its kind and size', doc && `${doc.name}: ${doc.meta}`);
    // a document arrives decrypted, under its own name
    const [dl] = await Promise.all([p.waitForEvent('download', { timeout: 20000 }).catch(() => null), p.click('.guest__doc')]);
    const bytes = dl && fs.readFileSync(await dl.path());
    check(!!dl && /\.pdf$/i.test(dl.suggestedFilename()) && bytes.subarray(0, 5).toString() === '%PDF-', 'a click downloads the document decrypted, under its own name', dl ? `${dl.suggestedFilename()}, ${bytes.length} bytes` : 'no download');
    // the file on the server is sealed
    const files = await p.evaluate(() => performance.getEntriesByType('resource').map((r) => r.name).filter((n) => /\/media\/[0-9a-f]{20}\.bin$/.test(n)));
    if (files.length) {
      const sealed = await (await p.request.get(files[0])).body();
      check(sealed.subarray(0, 5).toString() !== '%PDF-' && sealed.length > bytes.length, 'the file on the server is sealed (not a readable PDF)', `${files[0].split('/').pop()}: ${sealed.length} bytes`);
    } else check(false, 'the document came from /media/');
    // a reload in the same tab: open at once
    await p.reload({ waitUntil: 'networkidle' });
    await p.waitForSelector('[data-guest-open]:not([hidden])', { timeout: 20000 }).catch(() => {});
    g = await layout(p);
    check(!!g.open && !g.input && g.docs.length > 0, 'a reload during the visit opens the materials at once');
    // leaving
    await p.click('[data-guest-leave]');
    g = await layout(p);
    check(!g.open && !!g.input && !g.stored, '"Leave the guest area" closes it and forgets the key');
    // a link to a document, in a new visit: the password first, then the document
    const ctx2 = await b.newContext({ viewport: { width: 1440, height: 900 } });
    await ctx2.addInitScript(() => sessionStorage.setItem('prs-intro', '1'));
    const p2 = await ctx2.newPage();
    await p2.goto(`${base}/en/guest/?doc=${encodeURIComponent(doc.id)}`, { waitUntil: 'networkidle' });
    g = await layout(p2);
    check(!!g.input && !g.open, 'a link to a document asks for the password first');
    await p2.fill('#guest-password', password);
    const [dl2] = await Promise.all([p2.waitForEvent('download', { timeout: 20000 }).catch(() => null), p2.click('.guest__form .btn')]);
    check(!!dl2 && dl2.suggestedFilename() === dl?.suggestedFilename(), 'then the document arrives by itself', dl2 ? dl2.suggestedFilename() : 'no download');
    // a link to a document that is gone
    await p2.goto(`${base}/en/guest/?doc=gone`, { waitUntil: 'networkidle' });
    await p2.waitForSelector('[data-guest-message]:not([hidden])', { timeout: 20000 }).catch(() => {});
    const gone = await p2.evaluate(() => document.querySelector('[data-guest-message]')?.checkVisibility() && document.querySelector('[data-guest-message]').textContent.trim());
    check(gone === 'This document is no longer available.', 'a link to a document that is gone says so', String(gone));
    await ctx2.close();
  }
  await ctx.close();
  await b.close();
  console.log(bad ? `${bad} FAILED` : 'all passed');
  process.exit(bad ? 1 : 0);
})();
