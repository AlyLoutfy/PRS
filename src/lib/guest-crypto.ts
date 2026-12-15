// The guest area's encryption (pages/[lang]/guest.astro; the client, 15 Dec, evening, answer 16): standard Web Crypto,
// the same in the visitor's browser (scripts/guest.ts) and in the build (cms/guest.ts). The Studio's "Guest area"
// writes the same formats (studio/components/guest/crypto.ts):
// - the lock: a key pair (RSA-OAEP, 3072 bits, SHA-256). Its public key is stored as it is (SPKI), so the Studio and
//   the build can seal things for the guest area without the password; its private key (PKCS #8) only sealed with
//   the key that the password gives (PBKDF2, SHA-256, the lock's salt and rounds, 600 000);
// - each course material, and the list of them, is sealed with a key of its own (AES-GCM, 256 bits), which is stored
//   sealed with the lock's public key. So the password opens the private key, the private key each file's key.
// Sealed bytes are the 12 bytes of the iv, then AES-GCM's output (the text and its 16-byte tag). The password is
// stored nowhere; a wrong one fails AES-GCM's check on the private key.
type Bytes = Uint8Array<ArrayBuffer>;
const subtle = () => globalThis.crypto.subtle;
const RSA = { name: 'RSA-OAEP', hash: 'SHA-256' } as const;

/** Web Crypto is there (browsers have it on https and on this computer's own addresses) */
export const supported = (): boolean => typeof globalThis.crypto?.subtle?.importKey === 'function';

export function toBase64(bytes: Uint8Array): string {
  let s = '';
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(s);
}
export const fromBase64 = (s: string): Bytes => Uint8Array.from(atob(s), (ch) => ch.charCodeAt(0));
export const random = (n: number): Bytes => globalThis.crypto.getRandomValues(new Uint8Array(n));

/** the key the password gives, 32 bytes (the same password in any Unicode form gives the same key) */
export async function passwordKey(password: string, salt: Bytes, rounds: number): Promise<Bytes> {
  const base = await subtle().importKey('raw', new TextEncoder().encode(password.normalize('NFC')), 'PBKDF2', false, ['deriveBits']);
  return new Uint8Array(await subtle().deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: rounds }, base, 256));
}

const aes = (key: Bytes, use: KeyUsage) => subtle().importKey('raw', key, 'AES-GCM', false, [use]);

/** data sealed with a 32-byte key: iv, then the sealed data with its tag */
export async function seal(key: Bytes, data: Bytes): Promise<Bytes> {
  const iv = random(12);
  const sealed = new Uint8Array(await subtle().encrypt({ name: 'AES-GCM', iv }, await aes(key, 'encrypt'), data));
  const out = new Uint8Array(12 + sealed.length);
  out.set(iv);
  out.set(sealed, 12);
  return out;
}

/** sealed data opened (fails if the key is wrong or a byte was changed) */
export async function open(key: Bytes, sealed: Bytes): Promise<Bytes> {
  return new Uint8Array(await subtle().decrypt({ name: 'AES-GCM', iv: sealed.subarray(0, 12) }, await aes(key, 'decrypt'), sealed.subarray(12)));
}

/** the lock's private key, opened with the password's key (fails with a wrong password) */
export async function openPrivateKey(passwordKey: Bytes, sealed: Bytes): Promise<CryptoKey> {
  return subtle().importKey('pkcs8', await open(passwordKey, sealed), RSA, false, ['decrypt']);
}

/** a new key, and the same sealed with the lock's public key (base64 SPKI) */
export async function newKey(publicKey: string): Promise<{ key: Bytes; locked: Bytes }> {
  const pub = await subtle().importKey('spki', fromBase64(publicKey), RSA, false, ['encrypt']);
  const key = random(32);
  return { key, locked: new Uint8Array(await subtle().encrypt(RSA, pub, key)) };
}

/** a key sealed with the public key, opened with the private key */
export async function openKey(privateKey: CryptoKey, locked: Bytes): Promise<Bytes> {
  return new Uint8Array(await subtle().decrypt(RSA, privateKey, locked));
}
