// The guest area for course participants (the client, 15 Dec, answer 16): the header's person icon leads to
// /<lang>/guest/, a simple page in the site's design: the heading and the instruction above one password field, the
// button directly below it, all centred. A wrong password shows the short message under the field and lets the
// visitor type again; the right one opens the course materials, whose files arrive decrypted under their own names;
// a link to a document (?doc=) asks for the password first; the area stays open for the visit (a reload) and
// "Leave the guest area" closes it. The page and the files hold nothing readable: the list and the files are
// encrypted (README, *Guest area*).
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
  en: { title: 'Guest area', lead: 'Please enter the password below.', password: 'Password', enter: 'Enter', wrong: 'The password is incorrect. Please try again.' },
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
