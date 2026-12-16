// The guest area (pages/[lang]/guest.astro): the password, with the lock's salt, gives the key that opens the lock's
// private key; that opens the list of course materials and each file (lib/guest-crypto.ts). A wrong password shows the
// short message under the field, its text selected, so the visitor simply types again. Opened, here or in the bar's
// panel (guest-panel.ts), the area stays open for the visit: the password's key (never the password) in the tab's
// session storage (guest-key.ts); a new password in the Studio (a new key) or "Leave the guest area" closes it. A link to a document
// (?doc=<id>) opens the area's form first and then the document. A document is fetched sealed, opened here and handed
// to the browser as a download, under the name it was uploaded with.
import { fromBase64, open, openKey, openPrivateKey, passwordKey, supported, toBase64 } from '../lib/guest-crypto';
import type { GuestData, GuestDoc } from '../cms/guest';
import { intlLocale, type Locale } from '../i18n/config';
import { STORE } from './guest-key';

interface Data extends GuestData { lang: Locale; wrong: string; gone: string; failed: string; unsupported: string }

export function initGuest(root: HTMLElement) {
  const data = JSON.parse(root.ownerDocument.querySelector('[data-guest-data]')?.textContent || '{}') as Data;
  const form = root.querySelector<HTMLFormElement>('[data-guest-form]')!;
  const input = form.querySelector<HTMLInputElement>('input[name="password"]')!;
  const field = form.querySelector<HTMLElement>('[data-field="password"]')!;
  const error = form.querySelector<HTMLElement>('.field__error')!;
  const area = root.querySelector<HTMLElement>('[data-guest-open]')!;
  const heading = area.querySelector<HTMLElement>('[data-guest-heading]')!;
  const list = area.querySelector<HTMLElement>('[data-guest-list]')!;
  const empty = area.querySelector<HTMLElement>('[data-guest-empty]')!;
  const message = area.querySelector<HTMLElement>('[data-guest-message]')!;
  const { lock } = data;
  let privateKey: CryptoKey | undefined;
  let docs: GuestDoc[] = [];
  let busy = false;

  const showError = (text: string) => {
    field.classList.toggle('has-error', !!text);
    input.setAttribute('aria-invalid', String(!!text));
    error.textContent = text;
    error.hidden = !text;
  };
  const say = (text: string) => {
    message.textContent = text;
    message.hidden = !text;
  };

  if (!supported()) {
    // without Web Crypto nothing can be opened: the field gives way to the note
    form.replaceChildren(Object.assign(document.createElement('p'), { className: 'b3 guest__note', textContent: data.unsupported }));
    return;
  }

  // the button fills green under the pointer once the field holds something (as the contact form's; global.css)
  const ready = () => form.toggleAttribute('data-ready', !!input.value);
  input.addEventListener('input', () => {
    ready();
    if (!error.hidden) showError('');
  });
  ready();

  /** the lock's private key from the password's key, or nothing (a wrong password, or no lock) */
  async function unlock(key: Uint8Array<ArrayBuffer>): Promise<CryptoKey | undefined> {
    if (!lock) return undefined;
    try {
      return await openPrivateKey(key, fromBase64(lock.privateKey));
    } catch {
      return undefined;
    }
  }

  async function openArea(key: CryptoKey) {
    privateKey = key;
    docs = [];
    if (data.list) {
      const listKey = await openKey(key, fromBase64(data.list.key));
      docs = JSON.parse(new TextDecoder().decode(await open(listKey, fromBase64(data.list.data)))) as GuestDoc[];
    }
    const number = new Intl.NumberFormat(intlLocale[data.lang], { maximumFractionDigits: 1 });
    list.replaceChildren(
      ...docs.map((d) => {
        const li = document.createElement('li');
        const a = document.createElement('a');
        a.className = 'guest__doc';
        a.href = `?doc=${encodeURIComponent(d.id)}`;
        a.dataset.doc = d.id;
        const title = Object.assign(document.createElement('span'), { className: 'guest__name', textContent: d.title[data.lang] });
        const ext = d.name.includes('.') ? d.name.split('.').pop()!.toUpperCase() : '';
        const meta = [ext, d.size ? `${number.format(Math.max(d.size / 1e6, 0.1))} MB` : ''].filter(Boolean).join(', ');
        a.append(title, Object.assign(document.createElement('span'), { className: 'guest__meta', textContent: meta }));
        li.append(a);
        return li;
      }),
    );
    empty.hidden = docs.length > 0;
    say('');
    form.hidden = true;
    area.hidden = false;
    // the document a link asked for
    const wanted = new URLSearchParams(location.search).get('doc');
    if (wanted) {
      const doc = docs.find((d) => d.id === wanted);
      if (doc) download(doc, list.querySelector<HTMLElement>(`[data-doc="${CSS.escape(doc.id)}"]`));
      else say(data.gone);
    }
  }

  async function download(doc: GuestDoc, link: HTMLElement | null) {
    if (!privateKey || link?.getAttribute('aria-busy') === 'true') return;
    link?.setAttribute('aria-busy', 'true');
    say('');
    try {
      const res = await fetch(doc.href);
      if (!res.ok) throw new Error(String(res.status));
      const sealed = new Uint8Array(await res.arrayBuffer());
      const bytes = await open(await openKey(privateKey, fromBase64(doc.key)), sealed);
      const url = URL.createObjectURL(new Blob([bytes], { type: doc.type }));
      const a = Object.assign(document.createElement('a'), { href: url, download: doc.name, hidden: true });
      document.body.append(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 60_000);
    } catch {
      say(data.failed);
    } finally {
      link?.removeAttribute('aria-busy');
    }
  }

  list.addEventListener('click', (e) => {
    const link = (e.target as Element).closest<HTMLElement>('[data-doc]');
    const doc = link && docs.find((d) => d.id === link.dataset.doc);
    if (!link || !doc) return;
    e.preventDefault();
    download(doc, link);
  });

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
      const key = lock && (await passwordKey(input.value, fromBase64(lock.salt), lock.rounds));
      const opened = key && (await unlock(key));
      if (!opened || !key) {
        showError(data.wrong);
        input.select();
        input.focus();
        return;
      }
      try {
        sessionStorage.setItem(STORE, JSON.stringify({ id: lock!.id, key: toBase64(key) }));
      } catch {
        // without storage the area stays open until the page is left
      }
      input.value = '';
      ready();
      showError('');
      await openArea(opened);
      heading.focus();
    } catch {
      showError(data.failed);
    } finally {
      busy = false;
      form.removeAttribute('aria-busy');
    }
  });

  area.querySelector('[data-guest-leave]')!.addEventListener('click', () => {
    try {
      sessionStorage.removeItem(STORE);
    } catch {
      // nothing stored
    }
    privateKey = undefined;
    docs = [];
    list.replaceChildren();
    say('');
    area.hidden = true;
    form.hidden = false;
    if (location.search) history.replaceState(history.state, '', location.pathname + location.hash);
    input.focus();
  });

  // opened earlier in this visit: straight to the list
  (async () => {
    let stored: { id?: string; key?: string } | null = null;
    try {
      stored = JSON.parse(sessionStorage.getItem(STORE) || 'null');
    } catch {
      // nothing stored
    }
    if (!stored?.key || stored.id !== lock?.id) return;
    form.hidden = true; // no glimpse of the field on the way to the list
    const opened = await unlock(fromBase64(stored.key));
    if (opened && (await openArea(opened).then(() => true, () => false))) return;
    try {
      sessionStorage.removeItem(STORE);
    } catch {
      // nothing stored
    }
    area.hidden = true;
    form.hidden = false;
  })();
}
