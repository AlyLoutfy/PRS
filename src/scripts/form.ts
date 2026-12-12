// Enquiry form (EnquiryForm.astro): the subject from the link (?thema=…), validation, sending and the result message.
// With PUBLIC_LEAD_ENDPOINT the form POSTs this JSON:
//   { topic, firstName, lastName, name, email, company, message, consent: true, language, page, submittedAt, _subject }
// "name" is first and last name together (empty if both are). _subject is the e-mail subject for form services such
// as Formspree ("Anfrage – <topic>"); they also use "email" as the reply address. Any 2xx answer counts as sent.
// Without an endpoint, the visitor's e-mail app opens with the enquiry written out, and the page says so.
import { esc } from '../lib/html';

type Strings = {
  address: string;
  subject: string;
  topicDefault: string;
  /** first line of the message when a button sent the subject; {topic} is replaced */
  about: string;
  submit: string;
  sending: string;
  errors: { email: string; message: string; consent: string };
  success: { title: string; text: string };
  mail: { title: string; text: string; notOpened: string; copy: string; copied: string };
  failure: string;
  mailFields: { name: string; company: string; email: string };
};
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function initForm(form: HTMLFormElement) {
  const s = JSON.parse(form.querySelector('[data-form-strings]')?.textContent || '{}') as Strings;
  const endpoint = form.dataset.endpoint || '';
  const field = (name: string) => form.elements.namedItem(name) as HTMLInputElement | HTMLTextAreaElement;
  const result = form.querySelector<HTMLElement>('[data-form-result]')!;
  const submit = form.querySelector<HTMLButtonElement>('[data-form-submit]')!;
  const message = field('message') as HTMLTextAreaElement;

  // the message box grows with its text (browsers without field-sizing: content)
  const grow = () => {
    if (CSS.supports('field-sizing', 'content')) return;
    message.style.height = 'auto';
    message.style.height = `${message.scrollHeight + message.offsetHeight - message.clientHeight}px`;
  };
  message.addEventListener('input', grow);

  /* ------------------------------------------------------------------ from the link that led here */
  const thema = new URLSearchParams(location.search).get('thema')?.trim().slice(0, 200) ?? '';
  if (thema) {
    field('topic').value = thema;
    if (!message.value) message.value = `${s.about.replace('{topic}', thema)}\n\n`;
    grow();
  }

  /* ------------------------------------------------------------------ checks */
  const checks = {
    email: () => EMAIL_RE.test(field('email').value.trim()),
    message: () => !!message.value.trim(),
    consent: () => (field('consent') as HTMLInputElement).checked,
  };
  type Check = keyof typeof checks;
  const names = Object.keys(checks) as Check[];
  function setError(name: Check, show: boolean) {
    const wrap = form.querySelector<HTMLElement>(`[data-field="${name}"]`);
    const err = wrap?.querySelector<HTMLElement>('.field__error');
    if (!wrap || !err) return;
    wrap.classList.toggle('has-error', show);
    err.hidden = !show;
    err.textContent = show ? s.errors[name] : '';
    field(name).setAttribute('aria-invalid', String(show));
  }
  const check = () => {
    const bad = names.filter((n) => !checks[n]());
    names.forEach((n) => setError(n, bad.includes(n)));
    return bad;
  };
  // pressing the button shows what is missing; an error goes as soon as it is fixed
  names.forEach((n) =>
    field(n).addEventListener(n === 'consent' ? 'change' : 'input', () => {
      if (form.querySelector(`[data-field="${n}"]`)?.classList.contains('has-error')) check();
    }),
  );
  // the button fills green under the pointer only once everything with a * is filled (the client, 3 Dec; global.css)
  const ready = () => form.toggleAttribute('data-ready', names.every((n) => checks[n]()));
  form.addEventListener('input', ready);
  form.addEventListener('change', ready);
  ready();

  /* ------------------------------------------------------------------ the enquiry */
  const topic = () => thema || s.topicDefault;
  const name = () => [field('firstName').value.trim(), field('lastName').value.trim()].filter(Boolean).join(' ');
  const mailBody = () => {
    const f = s.mailFields;
    const company = field('company').value.trim();
    const text = message.value.trim();
    return [
      ...(text ? [text, ''] : []),
      '—',
      name() ? `${f.name}: ${name()}` : null,
      company ? `${f.company}: ${company}` : null,
      `${f.email}: ${field('email').value.trim()}`,
    ].filter((l) => l !== null).join('\n');
  };
  const show = (html: string) => {
    result.innerHTML = html;
    result.hidden = false;
    result.focus({ preventScroll: true });
    result.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  };
  const address = esc(s.address);

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const bad = check();
    if (bad.length) { field(bad[0]).focus(); return; }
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
            topic: topic(), firstName: field('firstName').value.trim(), lastName: field('lastName').value.trim(),
            name: name(), email: field('email').value.trim(), company: field('company').value.trim(), message: message.value.trim(),
            consent: true, language: form.dataset.lang, page: location.pathname, submittedAt: new Date().toISOString(),
            _subject: subject,
          }),
          signal: controller.signal,
        });
        clearTimeout(timer);
        if (!res.ok) throw new Error(String(res.status));
        form.reset();
        grow();
        ready();
        show(`<p class="h4">${esc(s.success.title)}</p><p>${esc(s.success.text)}</p>`);
      } catch {
        show(`<p>${esc(s.failure)} <a href="mailto:${address}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(mailBody())}">${address}</a>.</p>`);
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
        `<p>${esc(s.mail.notOpened)} <a href="mailto:${address}">${address}</a>.</p>` +
        `<button class="btn" type="button" data-copy>${esc(s.mail.copy)}</button>`,
    );
    result.querySelector<HTMLButtonElement>('[data-copy]')?.addEventListener('click', async (ev) => {
      const btn = ev.currentTarget as HTMLButtonElement;
      try { await navigator.clipboard.writeText(`${subject}\n\n${body}`); btn.textContent = s.mail.copied; } catch { /* clipboard blocked */ }
    });
  });
}
