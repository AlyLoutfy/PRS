// The guest area for course participants (pages/[lang]/guest.astro; the client, 15 Dec, evening, answer 16), from the
// Studio's "Guest area": its lock, set there with the password, and the course materials, which the Studio seals
// before it uploads them (lib/guest-crypto.ts), so Sanity holds them only sealed. The build copies the sealed files
// to the website (cms/media.ts) and writes their list into the page, sealed too: the titles, file names and
// addresses, and each file's key. Without the password the page and the files hold nothing readable. A material
// sealed under an earlier lock (the Studio's "Start again", for a forgotten password) is left out until it is
// uploaded again; so is one without its file.
import { query } from './site';
import { selfHost, type FileAsset } from './media';
import { newKey, seal, toBase64 } from '../lib/guest-crypto';
import { locales, type Locale } from '../i18n/config';

/** what the page needs to open the lock (all but the public key) */
export interface GuestLock { id: string; salt: string; rounds: number; privateKey: string }
/** the page's data: nothing while no password is set */
export interface GuestData { lock?: GuestLock; list?: { key: string; data: string } }
/** a course material, as the opened page lists it (sealed in GuestData.list) */
export interface GuestDoc { id: string; title: Record<Locale, string>; name: string; type: string; size: number; href: string; key: string }

interface Material {
  _key: string;
  title?: Partial<Record<Locale, string>>;
  file?: { key?: string; lock?: string; name?: string; mime?: string; size?: number; asset?: FileAsset };
}
interface Area { lock?: Partial<GuestLock> & { publicKey?: string }; materials?: Material[] }

async function build(): Promise<GuestData> {
  const area = await query<Area | null>(
    '*[_id == "guestArea"][0]{lock, materials[]{_key, title, file{key, lock, name, mime, size, asset->{_id, url, originalFilename, size, extension, mimeType}}}}',
  );
  const lock = area?.lock;
  if (!lock?.id || !lock.publicKey || !lock.privateKey || !lock.salt || !lock.rounds) return {};
  const docs: GuestDoc[] = (area!.materials ?? []).flatMap((m) => {
    const f = m.file;
    if (!f?.asset?.url || !f.key || f.lock !== lock.id) return [];
    const name = f.name?.trim() || 'document';
    const title = (l: Locale) => m.title?.[l]?.trim() || m.title?.de?.trim() || name;
    return [{
      id: m._key,
      title: Object.fromEntries(locales.map((l) => [l, title(l)])) as Record<Locale, string>,
      name,
      type: f.mime || 'application/octet-stream',
      size: f.size ?? 0,
      href: selfHost(f.asset, 'bin'),
      key: f.key,
    }];
  });
  // the list, sealed with a new key each build, that key sealed with the lock's public key
  const { key, locked } = await newKey(lock.publicKey);
  const data = await seal(key, new TextEncoder().encode(JSON.stringify(docs)));
  return {
    lock: { id: lock.id, salt: lock.salt, rounds: lock.rounds, privateKey: lock.privateKey },
    list: { key: toBase64(locked), data: toBase64(data) },
  };
}

let guest: Promise<GuestData> | undefined;
/** the guest area's page data, made once per build */
export const loadGuest = (): Promise<GuestData> => (guest ??= build());
