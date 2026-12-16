// The guest area's panel (GuestPanel.astro): its password. Enter sends it (the form's own submission: the field is
// its only one, and the panel has no button, as the client asked, 16 Dec). The password, with the lock's salt, gives
// the key that must open the lock's private key (lib/guest-crypto.ts), as on the guest area's page (guest.ts); the
// right one keeps the key for the visit (guest-key.ts) and goes on to that page, which opens with the course
// materials. A wrong one says so below the row, its text selected, so the visitor simply types again. The bar
// (header.ts) opens and closes the panel; closing it clears the field. Once the area was opened in this visit, or
// where the browser cannot open it (no Web Crypto), the person icon goes straight to the page instead.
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
  /** the panel has closed: the field and its note are cleared */
  closed(): void;
}

export function initGuestPanel(): GuestPanel | null {
  const panel = $('[data-guest-panel]');
  const form = panel && $<HTMLFormElement>('[data-guest-panel-form]', panel);
  const input = form && $<HTMLInputElement>('input[name="password"]', form);
  const note = panel && $('#guest-panel-error', panel);
  if (!panel || !form || !input || !note) return null;
  const data = JSON.parse($('[data-guest-lock]', panel)?.textContent || '{}') as Data;
  const { lock } = data;
  if (!lock?.id) return null;
  let busy = false;

  const showError = (text: string) => {
    if (text) input.setAttribute('aria-invalid', 'true');
    else input.removeAttribute('aria-invalid');
    note.textContent = text;
    note.hidden = !text;
  };
  input.addEventListener('input', () => { if (!note.hidden) showError(''); });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (busy) return;
    if (!input.value) {
      input.focus();
      return;
    }
    busy = true;
    panel.setAttribute('aria-busy', 'true');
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
      panel.removeAttribute('aria-busy');
    }
  });

  return {
    wanted: () => supported() && !recall(lock.id),
    opened: () => input.focus({ preventScroll: true }),
    closed: () => {
      if (busy) return; // on its way to the page
      input.value = '';
      showError('');
    },
  };
}
