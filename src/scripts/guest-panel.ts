// The guest area's panel (GuestPanel.astro): its form. The password, with the lock's salt, gives the key that must
// open the lock's private key (lib/guest-crypto.ts), as on the guest area's page (guest.ts); the right one keeps the
// key for the visit (guest-key.ts) and goes on to that page, which opens with the course materials. A wrong one says
// so under the field, its text selected, so the visitor simply types again. The bar (header.ts) opens and closes the
// panel; once the area was opened in this visit, or where the browser cannot open it (no Web Crypto), the person icon
// goes straight to the page instead.
import { fromBase64, openPrivateKey, passwordKey, supported } from '../lib/guest-crypto';
import { recall, remember } from './guest-key';
import type { GuestLock } from '../cms/guest';
import { $ } from './dom';

interface Data { lock: GuestLock; href: string; wrong: string }

export interface GuestPanel {
  /** whether the icon should open the panel (false: it goes to the page) */
  wanted(): boolean;
  /** the panel has opened: the field takes the focus */
  opened(): void;
}

export function initGuestPanel(): GuestPanel | null {
  const panel = $('[data-guest-panel]');
  const form = panel && $<HTMLFormElement>('[data-guest-panel-form]', panel);
  const input = form && $<HTMLInputElement>('input[name="password"]', form);
  const field = form && $('[data-field="password"]', form);
  const error = form && $('.field__error', form);
  if (!panel || !form || !input || !field || !error) return null;
  const data = JSON.parse($('[data-guest-lock]', panel)?.textContent || '{}') as Data;
  const { lock } = data;
  if (!lock?.id) return null;
  let busy = false;

  const showError = (text: string) => {
    field.classList.toggle('has-error', !!text);
    input.setAttribute('aria-invalid', String(!!text));
    error.textContent = text;
    error.hidden = !text;
  };
  // the button fills green under the pointer once the field holds something (as the contact form's; global.css)
  const ready = () => form.toggleAttribute('data-ready', !!input.value);
  input.addEventListener('input', () => {
    ready();
    if (!error.hidden) showError('');
  });
  ready();

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (busy) return;
    if (!input.value) {
      input.focus();
      return;
    }
    busy = true;
    form.setAttribute('aria-busy', 'true');
    try {
      const key = await passwordKey(input.value, fromBase64(lock.salt), lock.rounds);
      const right = await openPrivateKey(key, fromBase64(lock.privateKey)).then(() => true, () => false);
      if (!right) {
        showError(data.wrong);
        input.select();
        input.focus();
        return;
      }
      remember(lock.id, key);
      location.assign(data.href);
    } catch {
      location.assign(data.href); // whatever went wrong here, the page asks again and says what it can
    } finally {
      busy = false;
      form.removeAttribute('aria-busy');
    }
  });

  return {
    wanted: () => supported() && !recall(lock.id),
    opened: () => input.focus({ preventScroll: true }),
  };
}
