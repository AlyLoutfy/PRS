// The guest area's key for the visit, shared by its page (guest.ts) and the bar's panel (guest-panel.ts): the
// password's key (never the password) in the tab's session storage, "prs-guest", with the lock's id. A new password
// in the Studio (a new lock) leaves a stored key unused.
import { toBase64 } from '../lib/guest-crypto';

export const STORE = 'prs-guest';

/** keeps the key for the visit; false where the browser keeps nothing (then the area stays open until it is left) */
export function remember(id: string, key: Uint8Array): boolean {
  try {
    sessionStorage.setItem(STORE, JSON.stringify({ id, key: toBase64(key) }));
    return true;
  } catch {
    return false;
  }
}

/** the key kept for this lock in this visit, as stored (base64), or nothing */
export function recall(id: string | undefined): string | undefined {
  if (!id) return undefined;
  try {
    const stored = JSON.parse(sessionStorage.getItem(STORE) || 'null') as { id?: string; key?: string } | null;
    return stored?.id === id && typeof stored.key === 'string' ? stored.key : undefined;
  } catch {
    return undefined;
  }
}
