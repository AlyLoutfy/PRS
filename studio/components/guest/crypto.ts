// The guest area's encryption, as the Studio writes it: the website reads the same formats (src/lib/guest-crypto.ts,
// where they are described). In short: the lock is a key pair (RSA-OAEP, 3072 bits, SHA-256); its public key is stored
// as it is, its private key sealed with the key the password gives (PBKDF2, SHA-256, 600 000 rounds, a salt of 16
// bytes). Each course material is sealed with a key of its own (AES-GCM, 256 bits) before it is uploaded, and that
// key is stored sealed with the public key. Sealed bytes: the 12 bytes of the iv, then AES-GCM's output. The
// password itself is stored nowhere.
type Bytes = Uint8Array<ArrayBuffer>
const subtle = () => globalThis.crypto.subtle
const RSA = {name: 'RSA-OAEP', hash: 'SHA-256'} as const
export const ROUNDS = 600_000
/** the shortest password the Studio accepts */
export const MIN_LENGTH = 10

/** what the Studio stores as the lock (the document's field "lock") */
export interface GuestLock {
  id: string
  publicKey: string
  privateKey: string
  salt: string
  rounds: number
  setAt: string
}
/** what the Studio stores with each uploaded material, besides the file itself */
export interface SealedFile {
  key: string
  lock: string
  name: string
  mime: string
  size: number
}

export function toBase64(bytes: Uint8Array): string {
  let s = ''
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000))
  return btoa(s)
}
export const fromBase64 = (s: string): Bytes => Uint8Array.from(atob(s), (ch) => ch.charCodeAt(0))
const random = (n: number): Bytes => globalThis.crypto.getRandomValues(new Uint8Array(n))

async function passwordKey(password: string, salt: Bytes, rounds: number): Promise<Bytes> {
  const base = await subtle().importKey('raw', new TextEncoder().encode(password.normalize('NFC')), 'PBKDF2', false, ['deriveBits'])
  return new Uint8Array(await subtle().deriveBits({name: 'PBKDF2', hash: 'SHA-256', salt, iterations: rounds}, base, 256))
}

async function seal(key: Bytes, data: Bytes): Promise<Bytes> {
  const iv = random(12)
  const aes = await subtle().importKey('raw', key, 'AES-GCM', false, ['encrypt'])
  const sealed = new Uint8Array(await subtle().encrypt({name: 'AES-GCM', iv}, aes, data))
  const out = new Uint8Array(12 + sealed.length)
  out.set(iv)
  out.set(sealed, 12)
  return out
}

async function open(key: Bytes, sealed: Bytes): Promise<Bytes> {
  const aes = await subtle().importKey('raw', key, 'AES-GCM', false, ['decrypt'])
  return new Uint8Array(await subtle().decrypt({name: 'AES-GCM', iv: sealed.subarray(0, 12)}, aes, sealed.subarray(12)))
}

/** the private key sealed with a password, with a new salt */
async function sealPrivateKey(pkcs8: Bytes, password: string) {
  const salt = random(16)
  const sealed = await seal(await passwordKey(password, salt, ROUNDS), pkcs8)
  return {privateKey: toBase64(sealed), salt: toBase64(salt), rounds: ROUNDS, setAt: new Date().toISOString()}
}

/** a new lock for a password (a new key pair: materials sealed under another lock have to be uploaded again) */
export async function makeLock(password: string): Promise<GuestLock> {
  const pair = await subtle().generateKey(
    {...RSA, modulusLength: 3072, publicExponent: new Uint8Array([1, 0, 1])},
    true,
    ['encrypt', 'decrypt'],
  )
  const publicKey = toBase64(new Uint8Array(await subtle().exportKey('spki', pair.publicKey)))
  const pkcs8 = new Uint8Array(await subtle().exportKey('pkcs8', pair.privateKey))
  return {id: toBase64(random(9)).replace(/\+/g, '-').replace(/\//g, '_'), publicKey, ...(await sealPrivateKey(pkcs8, password))}
}

/** the private key, opened with the current password; undefined if the password is wrong */
async function openPrivate(lock: GuestLock, password: string): Promise<Bytes | undefined> {
  try {
    return await open(await passwordKey(password, fromBase64(lock.salt), lock.rounds), fromBase64(lock.privateKey))
  } catch {
    return undefined
  }
}

/** whether a password opens the lock */
export const checkPassword = async (lock: GuestLock, password: string) => !!(await openPrivate(lock, password))

/** the same lock under a new password (the same key pair, so every material stays as it is); undefined if the current
 *  password is wrong */
export async function changePassword(lock: GuestLock, current: string, next: string): Promise<GuestLock | undefined> {
  const pkcs8 = await openPrivate(lock, current)
  return pkcs8 && {...lock, ...(await sealPrivateKey(pkcs8, next))}
}

/** a file sealed for the guest area: the sealed bytes to upload, and its key sealed with the lock's public key */
export async function sealFile(lock: GuestLock, file: File): Promise<{sealed: Bytes; meta: SealedFile}> {
  const pub = await subtle().importKey('spki', fromBase64(lock.publicKey), RSA, false, ['encrypt'])
  const key = random(32)
  const sealed = await seal(key, new Uint8Array(await file.arrayBuffer()))
  const locked = new Uint8Array(await subtle().encrypt(RSA, pub, key))
  return {
    sealed,
    meta: {key: toBase64(locked), lock: lock.id, name: file.name, mime: file.type || 'application/octet-stream', size: file.size},
  }
}
