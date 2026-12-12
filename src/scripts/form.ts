// Enquiry form (EnquiryForm.astro): the subject from the link (?thema=…), validation, sending and the result message.
// The form POSTs this JSON to its service (FormSubmit, or PUBLIC_LEAD_ENDPOINT):
//   { topic, firstName, lastName, name, email, company, message, consent: true, language, page, submittedAt,
//     _subject, _template }
// "name" is first and last name together (empty if both are). _subject is the e-mail subject ("Anfrage – <topic>"),
// _template FormSubmit's table layout; the services use "email" as the reply address. A 2xx answer counts as sent
// unless its JSON says success "false" (FormSubmit's answer when it sent nothing, e.g. before PRS activated the form).
// If sending fails, the page offers the PRS address, with the enquiry written out in the link.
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
  failure: string;
  mailFields: { name: string; company: string; email: string };
};
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function initForm(form: HTMLFormElement) {
  const s = JSON.parse(form.querySelector('[data-form-strings]')?.textContent || '{}') as Strings;
  const endpoint = form.dataset.endpoint || form.action;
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
    if ((field('_honey') as HTMLInputElement).value) return; // bot trap
    const subject = `${s.subject} – ${topic()}`;
    submit.disabled = true;
    submit.textContent = s.sending;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          topic: topic(), firstName: field('firstName').value.trim(), lastName: field('lastName').value.trim(),
          name: name(), email: field('email').value.trim(), company: field('company').value.trim(), message: message.value.trim(),
          consent: true, language: form.dataset.lang, page: location.pathname, submittedAt: new Date().toISOString(),
          _subject: subject, _template: 'table',
        }),
        signal: controller.signal,
      });
      if (!res.ok) throw new Error(String(res.status));
      const answer = (await res.json().catch(() => null)) as { success?: unknown } | null;
      if (answer?.success === false || answer?.success === 'false') throw new Error('not sent');
      form.reset();
      grow();
      ready();
      show(`<p class="h4">${esc(s.success.title)}</p><p>${esc(s.success.text)}</p>`);
    } catch {
      show(`<p>${esc(s.failure)} <a href="mailto:${address}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(mailBody())}">${address}</a>.</p>`);
    } finally {
      clearTimeout(timer);
      submit.disabled = false;
      submit.textContent = s.submit;
    }
  });
}
