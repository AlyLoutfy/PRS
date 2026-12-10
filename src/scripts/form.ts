// Enquiry form (EnquiryForm.astro): what it is about, the subject from the link (?thema=…, ?bereich=…), validation,
// sending and the result message.
// With PUBLIC_LEAD_ENDPOINT the form POSTs this JSON:
//   { topic, about, services, course, participants, firstName, lastName, name, email, company, message, consent: true,
//     language, page, submittedAt, _subject }
// "about" is "expertise", "academy", "other" or null; "services" the ticked services (Expertise), "course" the chosen
// topic and "participants" their number (PRS Academy), each null or empty otherwise. "name" is first and last name
// together (empty if both are). _subject is the e-mail subject for form services such as Formspree ("Anfrage – <topic>");
// they also use "email" as the reply address. Any 2xx answer counts as sent. Without an endpoint, the visitor's e-mail
// app opens with the enquiry written out, and the page says so.
import { esc } from '../lib/html';

type About = 'expertise' | 'academy' | 'other';
type Strings = {
  address: string;
  subject: string;
  topicDefault: string;
  /** first line of the message when a button sent the subject; {topic} is replaced */
  about: string;
  choice: Record<About, string>;
  message: string;
  submit: string;
  sending: string;
  errors: { email: string; message: string; consent: string };
  success: { title: string; text: string };
  mail: { title: string; text: string; notOpened: string; copy: string; copied: string };
  failure: string;
  mailFields: { name: string; company: string; email: string; choice: string; services: string; course: string; participants: string };
};
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function initForm(form: HTMLFormElement) {
  const s = JSON.parse(form.querySelector('[data-form-strings]')?.textContent || '{}') as Strings;
  const endpoint = form.dataset.endpoint || '';
  const field = (name: string) => form.elements.namedItem(name) as HTMLInputElement | HTMLTextAreaElement;
  const result = form.querySelector<HTMLElement>('[data-form-result]')!;
  const submit = form.querySelector<HTMLButtonElement>('[data-form-submit]')!;
  const message = field('message') as HTMLTextAreaElement;
  const course = form.querySelector<HTMLSelectElement>('#f-course');
  const courseMeta = form.querySelector<HTMLElement>('[data-course-meta]');
  const parts = Array.from(form.querySelectorAll<HTMLElement>('[data-about]'));

  // the message box grows with its text (browsers without field-sizing: content)
  const grow = () => {
    if (CSS.supports('field-sizing', 'content')) return;
    message.style.height = 'auto';
    message.style.height = `${message.scrollHeight + message.offsetHeight - message.clientHeight}px`;
  };
  message.addEventListener('input', grow);

  /* ------------------------------------------------------------------ what it is about */
  const about = () => (form.querySelector<HTMLInputElement>('[name="about"]:checked')?.value ?? null) as About | null;
  const services = () => Array.from(form.querySelectorAll<HTMLInputElement>('[name="services"]:checked'), (i) => i.value);
  const chosenCourse = () => (about() === 'academy' && course?.value) || '';
  const participants = () => {
    const n = Math.round(Number(field('participants')?.value));
    return about() === 'academy' && n >= 1 ? n : null;
  };
  /** the part of the chosen answer is usable, the others are not (they are closed: global.css) */
  const sync = () => {
    const a = about();
    for (const part of parts) part.querySelector('fieldset')!.disabled = part.dataset.about !== a;
    const meta = course?.selectedOptions[0]?.dataset.meta ?? '';
    if (courseMeta) {
      courseMeta.textContent = meta;
      courseMeta.hidden = !meta;
    }
    // with a topic of the Academy the message may stay empty
    message.required = !chosenCourse();
    message.placeholder = `${s.message}${message.required ? ' *' : ''}`;
    if (!message.required) setError('message', false);
  };

  /* ------------------------------------------------------------------ from the link that led here */
  const params = new URLSearchParams(location.search);
  const bereich = params.get('bereich');
  const thema = params.get('thema')?.trim().slice(0, 200) ?? '';
  const radio = form.querySelector<HTMLInputElement>(`[name="about"][value="${bereich === 'expertise' || bereich === 'academy' ? bereich : ''}"]`);
  if (radio) radio.checked = true;
  if (thema) {
    field('topic').value = thema;
    const isCourse = bereich === 'academy' && course && Array.from(course.options).some((o) => o.value && o.value === thema);
    if (isCourse) course.value = thema;
    else if (!message.value) message.value = `${s.about.replace('{topic}', thema)}\n\n`;
    grow();
  }

  /* ------------------------------------------------------------------ checks */
  const checks = {
    email: () => EMAIL_RE.test(field('email').value.trim()),
    message: () => !message.required || !!message.value.trim(),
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
  // the button turns green on hover only once the fields with * are filled (3 Dec, review); until then it is grey,
  // and pressing it shows what is missing
  const ready = () => submit.setAttribute('aria-disabled', String(!names.every((n) => checks[n]())));
  // clear an error as soon as it is fixed
  names.forEach((n) =>
    field(n).addEventListener(n === 'consent' ? 'change' : 'input', () => {
      if (form.querySelector(`[data-field="${n}"]`)?.classList.contains('has-error')) check();
      ready();
    }),
  );
  form.addEventListener('change', (e) => {
    const t = e.target as HTMLInputElement | HTMLSelectElement;
    if (t.name === 'about' || t.name === 'course') { sync(); ready(); }
  });
  sync();
  ready();

  /* ------------------------------------------------------------------ the enquiry */
  const topic = () => {
    const a = about();
    if (a === 'academy') return chosenCourse() ? `${s.choice.academy}: ${chosenCourse()}` : thema || s.choice.academy;
    if (a === 'expertise') return services().length ? `${s.choice.expertise}: ${services().join(', ')}` : thema || s.choice.expertise;
    return thema || s.topicDefault;
  };
  const name = () => [field('firstName').value.trim(), field('lastName').value.trim()].filter(Boolean).join(' ');
  const mailBody = () => {
    const f = s.mailFields;
    const a = about();
    const meta = course?.selectedOptions[0]?.dataset.meta;
    const company = field('company').value.trim();
    const text = message.value.trim();
    return [
      ...(text ? [text, ''] : []),
      '—',
      a ? `${f.choice}: ${s.choice[a]}` : null,
      chosenCourse() ? `${f.course}: ${chosenCourse()}${meta ? ` (${meta})` : ''}` : null,
      participants() ? `${f.participants}: ${participants()}` : null,
      a === 'expertise' && services().length ? `${f.services}: ${services().join(', ')}` : null,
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
            topic: topic(), about: about(), services: about() === 'expertise' ? services() : [], course: chosenCourse() || null,
            participants: participants(), firstName: field('firstName').value.trim(), lastName: field('lastName').value.trim(),
            name: name(), email: field('email').value.trim(), company: field('company').value.trim(), message: message.value.trim(),
            consent: true, language: form.dataset.lang, page: location.pathname, submittedAt: new Date().toISOString(),
            _subject: subject,
          }),
          signal: controller.signal,
        });
        clearTimeout(timer);
        if (!res.ok) throw new Error(String(res.status));
        form.reset();
        sync();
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
