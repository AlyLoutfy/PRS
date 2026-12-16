// The guest area for course participants (the client, 15 Dec, answer 16): the header's person icon leads to
// /<lang>/guest/, a simple page in the site's design: the heading and the instruction above one password field, the
// button directly below it, all centred. Since 15 Dec, late evening, the icon opens the panel first (Figma
// «Gastbereich»): at the right edge, as high as the window, 351.2 px wide; the title and the 16 px cross 20.6 px from
// its top and sides, a line 56.6 px from its top, the field 40 px below it, «Passwort vergessen?» (to the contact form)
// and «Anmelden» 40 px apart; the cross, Escape and a click on the page close it, the focus back where it was; a wrong
// password says so under the field, the right one opens the page with the materials, and once open in the visit the
// icon goes straight there. A wrong password shows the short message under the field and lets the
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
  en: { title: 'Guest area', lead: 'Please enter the password below.', password: 'Password', enter: 'Sign in', wrong: 'The password is incorrect. Please try again.', forgot: 'Forgot your password?', close: 'Close the guest area' },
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

  // the panel
  const panelState = (p) => p.evaluate(() => {
    const panel = document.querySelector('#guest-panel');
    const box = (s) => { const e = panel.querySelector(s); return e && e.checkVisibility() ? e.getBoundingClientRect().toJSON() : null; };
    // a text trimmed to its capitals (global.css, "vertical trim"): from their top to its baseline
    const trimmed = (s) => {
      const e = panel.querySelector(s);
      if (!e || !e.checkVisibility()) return null;
      const r = e.getBoundingClientRect(), c = getComputedStyle(e);
      return { left: r.left, right: r.right, top: r.top - parseFloat(c.marginTop), bottom: r.bottom + parseFloat(c.marginBottom) };
    };
    const r = panel.getBoundingClientRect();
    return {
      open: document.querySelector('.site-header').classList.contains('is-guest') && getComputedStyle(panel).visibility === 'visible',
      panel: r.toJSON(), win: [innerWidth, innerHeight], y: scrollY, overflow: document.documentElement.scrollWidth > innerWidth,
      title: trimmed('.guest-panel__title'), cross: box('.guest-panel__close svg'), head: box('.guest-panel__head'), field: box('.guest-panel__field .field__input'),
      forgot: trimmed('.guest-panel__forgot'), button: box('.guest-panel__form .btn'), error: box('#guest-panel-error'),
      words: {
        title: panel.querySelector('.guest-panel__title').textContent.trim(), close: panel.querySelector('.guest-panel__close').getAttribute('aria-label'),
        forgot: panel.querySelector('.guest-panel__forgot').textContent.trim(), button: panel.querySelector('.guest-panel__form .btn').textContent.trim(),
        error: panel.querySelector('#guest-panel-error').textContent.trim(),
      },
      forgotHref: panel.querySelector('.guest-panel__forgot').getAttribute('href'),
      focus: document.activeElement?.id || document.activeElement?.className || '',
    };
  });
  for (const [name, o] of SIZES) {
    const ctx = await b.newContext(o);
    await ctx.addInitScript(() => sessionStorage.setItem('prs-intro', '1'));
    const p = await ctx.newPage();
    await p.goto(`${base}/en/expertise/`, { waitUntil: 'networkidle' });
    await p.evaluate(() => scrollTo(0, 400));
    await p.waitForTimeout(300);
    const desk = name === 'desktop';
    const opener = desk ? '.bar__person' : '[data-menu-toggle]';
    const attrs = await p.evaluate((s) => { const a = document.querySelector(s); return a && `${a.getAttribute('aria-haspopup')} ${a.getAttribute('aria-controls')}`; }, desk ? '.bar__person' : '.menu__person');
    check(attrs === 'dialog guest-panel', `${name}: the person icon announces the panel`, attrs);
    // a pointer's click where the icon is (Playwright's own click would first scroll the sticky bar's icon "into view")
    const tap = async (sel) => { const r = await p.locator(sel).boundingBox(); await p.mouse.click(r.x + r.width / 2, r.y + r.height / 2); };
    const open = async () => {
      if (desk) await tap('.bar__person');
      else { await tap('[data-menu-toggle]'); await p.waitForTimeout(500); await tap('.menu__person'); }
      await p.waitForTimeout(700);
    };
    const y0 = await p.evaluate(() => scrollY);
    await open();
    let s = await panelState(p);
    const w = Math.min(351.2, s.win[0]);
    check(s.open && near(s.panel.right, s.win[0], 0.5) && near(s.panel.top, 0, 0.5) && near(s.panel.height, s.win[1], 0.5) && near(s.panel.width, w, 0.5) && !s.overflow,
      `${name}: the icon opens the panel at the right, as high as the window, ${w} px wide`, `${s.panel.left.toFixed(1)},${s.panel.top} ${s.panel.width.toFixed(1)}×${s.panel.height} of ${s.win.join('×')}`);
    check(s.y === y0, `${name}: the page stays where it was`, `${y0} → ${s.y}`);
    const L = s.panel.left;
    const g = {
      title: s.title && [s.title.left - L, s.title.top].map((x) => +x.toFixed(1)),
      cross: s.cross && [s.panel.right - s.cross.right, s.cross.top, s.cross.width, s.cross.height].map((x) => +x.toFixed(1)),
      line: s.head && +s.head.bottom.toFixed(1),
      field: s.field && [s.field.left - L, s.field.top, s.field.width].map((x) => +x.toFixed(1)),
      forgot: s.forgot && s.field && +(s.forgot.top - s.field.bottom).toFixed(1),
      button: s.button && s.forgot && +(s.button.top - s.forgot.bottom).toFixed(1),
    };
    check(g.title && near(g.title[0], 20.6, 0.6) && near(g.title[1], 20.6, 1) && g.cross && near(g.cross[0], 20.6, 0.6) && near(g.cross[1], 20.6, 0.6) && near(g.cross[2], 16, 0.1)
      && near(g.line, 56.6, 0.6) && g.field && near(g.field[0], 20.6, 0.6) && near(g.field[1], 96.6, 1) && near(g.field[2], w - 41.2, 0.6) && near(g.forgot, 40, 1) && near(g.button, 40, 1),
      `${name}: as the Figma frame: title and 16 px cross 20.6 px in, the line at 56.6, the field at 96.6, 40 px between field, link and button`, JSON.stringify(g));
    const t = TEXTS.en;
    check(s.words.title === t.title && s.words.close === t.close && s.words.forgot === t.forgot && s.words.button === t.enter && s.focus === 'guest-panel-password',
      `${name}: "${t.title}", the cross "${t.close}", "${t.forgot}" and "${t.enter}"; the field takes the focus`, `${JSON.stringify(s.words)} focus ${s.focus}`);
    check(/\/en\/contact\/#anfrage$/.test(s.forgotHref), `${name}: "${t.forgot}" leads to the contact form`, s.forgotHref);
    const back = desk ? 'bar__person' : 'icon-btn icon-menu';
    // Escape
    await p.keyboard.press('Escape');
    await p.waitForTimeout(600);
    s = await panelState(p);
    check(!s.open && s.focus.includes(back), `${name}: Escape closes it, the focus back on ${desk ? 'the icon' : 'the menu button'}`, s.focus);
    // the cross
    await open();
    await p.click('.guest-panel__close');
    await p.waitForTimeout(600);
    s = await panelState(p);
    check(!s.open && s.focus.includes(back), `${name}: the cross closes it`, s.focus);
    // a click on the page beside it
    await open();
    s = await panelState(p);
    if (s.panel.left > 40) {
      await p.mouse.click(Math.max(10, s.panel.left / 2), s.win[1] / 2);
      await p.waitForTimeout(600);
      s = await panelState(p);
      check(!s.open, `${name}: a click on the page beside it closes it`);
    } else {
      // phones: the panel fills nearly the whole width; close it and let it slide away before the menu is opened again
      await p.keyboard.press('Escape');
      await p.waitForTimeout(600);
    }
    // a wrong password
    await open();
    await p.fill('#guest-panel-password', 'not-the-password-123');
    await p.click('.guest-panel__form .btn');
    await p.waitForSelector('#guest-panel-error:not([hidden])', { timeout: 20000 }).catch(() => {});
    s = await panelState(p);
    const sel = await p.evaluate(() => { const i = document.querySelector('#guest-panel-password'); return i.selectionStart === 0 && i.selectionEnd === i.value.length && document.activeElement === i && i.getAttribute('aria-invalid') === 'true'; });
    check(s.open && s.words.error === t.wrong && s.error && s.error.top >= s.field.bottom - 0.5 && sel && /\/en\/expertise\/$/.test(p.url()),
      `${name}: a wrong password says so under the field, its text selected, the panel open`, s.words.error);
    if (password && desk) {
      await p.fill('#guest-panel-password', password);
      await Promise.all([p.waitForURL(/\/en\/guest\/$/, { timeout: 20000 }).catch(() => {}), p.click('.guest-panel__form .btn')]);
      await p.waitForSelector('[data-guest-open]:not([hidden])', { timeout: 20000 }).catch(() => {});
      const gl = await layout(p);
      check(/\/en\/guest\/$/.test(p.url()) && !!gl.open && !gl.input && gl.docs.length > 0, 'desktop: the right password opens the guest page with the materials', p.url());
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
