// The enquiry form's sending (the client, 12 Dec, night: straight to the PRS address, without the e-mail app), against
// FormSubmit's possible answers. Every request to formsubmit.co is answered here (route), so nothing leaves the machine
// and no enquiry or activation e-mail ever reaches PRS.
// - Without JavaScript the browser sends the form to FormSubmit's page for the PRS address, with the e-mail subject,
//   the table layout and the _honey bot trap; the script posts to FormSubmit's AJAX address.
// - The script sends one JSON POST: the subject with the topic of the link that led here, the table layout, the
//   visitor's address (FormSubmit's reply address), names, company, consent and language.
// - A 2xx answer shows the thanks and empties the form, unless its JSON says success "false" (FormSubmit sent nothing,
//   e.g. before PRS activated the form): then, as after an error, the page offers the address with the enquiry
//   written out, and the fields stay. A filled bot trap sends nothing.
// usage: node formcheck.cjs <base> (e.g. http://127.0.0.1:8766/PRS)
const { chromium } = require('playwright');
const base = process.argv[2];
const ADDRESS = 'solutions@prs-zug.com';
let bad = 0;
const check = (ok, what, info = '') => { if (!ok) bad++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${what}${info ? ` (${info})` : ''}`); };
const THANKS = 'Vielen Dank.', FAILED = 'Das hat leider nicht geklappt.';

(async () => {
  const b = await chromium.launch();

  // without JavaScript
  {
    const ctx = await b.newContext({ javaScriptEnabled: false });
    const p = await ctx.newPage();
    await p.goto(`${base}/de/contact/`, { waitUntil: 'load' });
    const f = await p.evaluate(() => {
      const form = document.querySelector('[data-form]');
      const v = (n) => form.querySelector(`[name="${n}"]`)?.value ?? null;
      return { action: form.getAttribute('action'), method: form.getAttribute('method'), enctype: form.getAttribute('enctype'),
        endpoint: form.dataset.endpoint, subject: v('_subject'), template: v('_template'), honey: v('_honey') };
    });
    check(f.action === `https://formsubmit.co/${ADDRESS}` && f.method === 'post' && !f.enctype, 'without JavaScript the form goes to FormSubmit’s page for the PRS address', `${f.action} ${f.method}`);
    check(f.endpoint === `https://formsubmit.co/ajax/${ADDRESS}`, 'the script posts to FormSubmit’s AJAX address', f.endpoint);
    check(f.subject === 'Anfrage – Allgemeine Anfrage' && f.template === 'table' && f.honey === '', 'hidden fields: the e-mail subject, the table layout, the empty _honey trap', JSON.stringify(f));
    await ctx.close();
  }

  /** fills the form, presses the button with FormSubmit answering `reply`; returns the requests and what the page shows */
  const send = async (reply, { honey = false, thema = '' } = {}) => {
    const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
    await ctx.addInitScript(() => { try { sessionStorage.setItem('prs-intro', '1'); } catch {} });
    const sent = [];
    await ctx.route(/formsubmit\.co/, async (route) => {
      const r = route.request();
      sent.push({ url: r.url(), method: r.method(), headers: r.headers(), body: r.postData() });
      await route.fulfill(reply);
    });
    const p = await ctx.newPage();
    await p.goto(`${base}/de/contact/${thema ? `?thema=${encodeURIComponent(thema)}` : ''}`, { waitUntil: 'networkidle' });
    const pre = await p.inputValue('#f-message');
    await p.fill('#f-first', 'Erika');
    await p.fill('#f-last', 'Muster');
    await p.fill('#f-email', 'erika@example.com');
    await p.fill('#f-company', 'Beispiel AG');
    await p.fill('#f-message', 'Testnachricht');
    await p.check('#f-consent');
    if (honey) await p.evaluate(() => { document.querySelector('[name="_honey"]').value = 'spam'; });
    await p.click('[data-form] [data-form-submit]'); // the contact form's (the guest panel's in the bar has one too)
    await p.waitForTimeout(800);
    const out = await p.evaluate(() => {
      const r = document.querySelector('[data-form-result]'), btn = document.querySelector('[data-form] [data-form-submit]');
      return { hidden: r.hidden, text: r.textContent.trim(), mailto: r.querySelector('a[href^="mailto:"]')?.getAttribute('href') ?? '',
        email: document.querySelector('#f-email').value, button: btn.textContent.trim(), disabled: btn.disabled };
    });
    await ctx.close();
    return { sent, out, pre };
  };
  const json = (o) => ({ status: 200, contentType: 'application/json', body: JSON.stringify(o) });

  {
    const r = await send(json({ success: 'true', message: 'The form was submitted successfully.' }), { thema: 'Solvency II' });
    const req = r.sent[0], body = req ? JSON.parse(req.body) : {};
    check(r.sent.length === 1 && req.url === `https://formsubmit.co/ajax/${ADDRESS}` && req.method === 'POST'
      && /application\/json/.test(req.headers['content-type']) && /application\/json/.test(req.headers.accept),
      'one JSON POST to FormSubmit’s AJAX address, asking for JSON', req && `${req.url} ${req.headers['content-type']} / ${req.headers.accept}`);
    check(body._subject === 'Anfrage – Solvency II' && body._template === 'table' && body.email === 'erika@example.com' && body.name === 'Erika Muster'
      && body.topic === 'Solvency II' && body.company === 'Beispiel AG' && body.message === 'Testnachricht' && body.consent === true && body.language === 'de'
      && r.pre.startsWith('Ich interessiere mich für «Solvency II».'),
      'the enquiry: subject with the topic of the link, table, reply address, names, company, consent, language', JSON.stringify(body).slice(0, 240));
    check(!r.out.hidden && r.out.text.startsWith(THANKS) && r.out.email === '' && r.out.button === 'Nachricht senden' && !r.out.disabled,
      'sent: the thanks, the form emptied, the button back', JSON.stringify(r.out).slice(0, 160));
  }
  {
    const r = await send(json({ success: 'false', message: 'This form needs Activation.' }));
    check(r.sent.length === 1 && r.out.text.startsWith(FAILED) && r.out.mailto.startsWith(`mailto:${ADDRESS}?subject=`)
      && decodeURIComponent(r.out.mailto).includes('Testnachricht') && r.out.email === 'erika@example.com',
      'success "false" (e.g. not activated yet): the address with the enquiry written out; the fields stay', r.out.text.slice(0, 80));
  }
  {
    const r = await send(json({ success: false }));
    check(r.out.text.startsWith(FAILED), 'success false as a boolean: not sent either', r.out.text.slice(0, 60));
  }
  {
    const r = await send({ status: 500, contentType: 'text/html', body: '<h1>Error</h1>' });
    check(r.out.text.startsWith(FAILED) && !r.out.disabled, 'an error: the failure message, the button usable again', r.out.text.slice(0, 60));
  }
  {
    const r = await send({ status: 200, contentType: 'text/plain', body: 'OK' });
    check(r.out.text.startsWith(THANKS), 'a 2xx without JSON (another service) counts as sent', r.out.text.slice(0, 60));
  }
  {
    const r = await send(json({}), { honey: true });
    check(r.sent.length === 0 && r.out.hidden, 'the bot trap filled: nothing sent, nothing shown', `${r.sent.length} requests`);
  }
  await b.close();
  console.log(bad ? `${bad} FAILED` : 'all passed');
  process.exit(bad ? 1 : 0);
})();
