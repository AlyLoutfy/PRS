// Enquiry form (as in v4): subject from the link (?thema=…), validation, sending and the result message.
// With PUBLIC_LEAD_ENDPOINT the form POSTs this JSON (same shape as v2):
//   { topic, name, email, company, phone, message, consent: true, language, page, submittedAt, _subject }
// _subject is the e-mail subject for form services such as Formspree ("Anfrage – <topic>"); they also use
// "email" as the reply address. Any 2xx answer counts as sent.
// Without it, the visitor's e-mail app opens with the enquiry written out, and the page says so.
type Strings = {
  address: string;
  subject: string;
  topicDefault: string;
  submit: string;
  sending: string;
  errors: { name: string; email: string; message: string; consent: string };
  success: { title: string; text: string };
  mail: { title: string; text: string; notOpened: string; copy: string; copied: string };
  failure: string;
  mailFields: { name: string; company: string; email: string; phone: string };
};
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function initForm(form: HTMLFormElement) {
  const s = JSON.parse(form.querySelector('[data-form-strings]')?.textContent || '{}') as Strings;
  const endpoint = form.dataset.endpoint || '';
  const field = (name: string) => form.elements.namedItem(name) as HTMLInputElement | HTMLTextAreaElement;
  const result = form.querySelector<HTMLElement>('[data-form-result]')!;
  const submit = form.querySelector<HTMLButtonElement>('[data-form-submit]')!;

  // subject from the button that led here
  const thema = new URLSearchParams(location.search).get('thema');
  if (thema) field('topic').value = thema.slice(0, 200);

  const setError = (name: keyof Strings['errors'], show: boolean) => {
    const wrap = form.querySelector<HTMLElement>(`[data-field="${name}"]`);
    const err = wrap?.querySelector<HTMLElement>('.field__error');
    const input = name === 'consent' ? field('consent') : field(name);
    if (!wrap || !err) return;
    wrap.classList.toggle('has-error', show);
    err.hidden = !show;
    err.textContent = show ? s.errors[name] : '';
    input.setAttribute('aria-invalid', String(show));
  };
  const check = () => {
    const bad: (keyof Strings['errors'])[] = [];
    if (!field('name').value.trim()) bad.push('name');
    if (!EMAIL_RE.test(field('email').value.trim())) bad.push('email');
    if (!field('message').value.trim()) bad.push('message');
    if (!(field('consent') as HTMLInputElement).checked) bad.push('consent');
    (['name', 'email', 'message', 'consent'] as const).forEach((n) => setError(n, bad.includes(n)));
    return bad;
  };
  // clear an error as soon as it is fixed
  ['name', 'email', 'message', 'consent'].forEach((n) =>
    field(n).addEventListener(n === 'consent' ? 'change' : 'input', () => {
      if (form.querySelector(`[data-field="${n}"]`)?.classList.contains('has-error')) check();
    }),
  );

  const topic = () => field('topic').value.trim() || s.topicDefault;
  const mailBody = () => {
    const f = s.mailFields;
    const company = field('company').value.trim();
    const phone = field('phone').value.trim();
    return [
      field('message').value.trim(),
      '',
      '—',
      `${f.name}: ${field('name').value.trim()}`,
      company ? `${f.company}: ${company}` : null,
      `${f.email}: ${field('email').value.trim()}`,
      phone ? `${f.phone}: ${phone}` : null,
    ].filter((l) => l !== null).join('\n');
  };
  const show = (html: string) => {
    result.innerHTML = html;
    result.hidden = false;
    result.focus({ preventScroll: true });
    result.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  };
  const esc = (t: string) => t.replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]!);

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const bad = check();
    if (bad.length) { field(bad[0] === 'consent' ? 'consent' : bad[0]).focus(); return; }
    if ((field('website') as HTMLInputElement).value) return; // bot trap
    const subject = `${s.subject} – ${topic()}`;
    if (endpoint) {
      submit.disabled = true;
      submit.textContent = s.sending;
      try {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 15000);
        const res = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({
            topic: topic(), name: field('name').value.trim(), email: field('email').value.trim(),
            company: field('company').value.trim(), phone: field('phone').value.trim(), message: field('message').value.trim(),
            consent: true, language: form.dataset.lang, page: location.pathname, submittedAt: new Date().toISOString(),
            _subject: subject,
          }),
          signal: controller.signal,
        });
        clearTimeout(timer);
        if (!res.ok) throw new Error(String(res.status));
        form.reset();
        show(`<p class="h4">${esc(s.success.title)}</p><p>${esc(s.success.text)}</p>`);
      } catch {
        show(`<p>${esc(s.failure)} <a href="mailto:${s.address}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(mailBody())}">${s.address}</a>.</p>`);
      } finally {
        submit.disabled = false;
        submit.textContent = s.submit;
      }
      return;
    }
    const body = mailBody();
    location.href = `mailto:${s.address}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    show(
      `<p class="h4">${esc(s.mail.title)}</p><p>${esc(s.mail.text)}</p>` +
        `<p>${esc(s.mail.notOpened)} <a href="mailto:${s.address}">${s.address}</a>.</p>` +
        `<button class="btn" type="button" data-copy>${esc(s.mail.copy)}</button>`,
    );
    result.querySelector<HTMLButtonElement>('[data-copy]')?.addEventListener('click', async (ev) => {
      const btn = ev.currentTarget as HTMLButtonElement;
      try { await navigator.clipboard.writeText(`${subject}\n\n${body}`); btn.textContent = s.mail.copied; } catch { /* clipboard blocked */ }
    });
  });
}
