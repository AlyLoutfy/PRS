// The licensed web fonts of v3 and v4 (Swiss Typefaces: Suisse Intl Light / Regular / Semibold, SangBleu Republic
// Book). PRS's licence allows them on PRS's website but not where third parties can take the files, and this
// repository is public, so the fonts are kept here only encrypted (licensed-fonts.enc, AES-256-GCM). The key is the
// repository secret PRS_FONT_KEY (GitHub → Settings → Secrets and variables → Actions); the Pages build unpacks the
// fonts with it into v3/public/fonts and v4/public/fonts (both ignored by git) and the sites load them from there.
// Without the key (or locally without the fonts) the sites use the free stand-ins (Inter, Source Serif 4).
//
//   node tools/fonts/fonts.mjs unpack            → writes the .woff2 files (needs PRS_FONT_KEY; skipped without it)
//   node tools/fonts/fonts.mjs pack <folder>     → encrypts the .woff2 files of <folder> (needs PRS_FONT_KEY)
//   node tools/fonts/fonts.mjs key               → prints a new random key
//
// Locally you can also copy the four .woff2 files of the PRS font package into v3/public/fonts and v4/public/fonts.
import { createCipheriv, createDecipheriv, randomBytes, scryptSync } from 'node:crypto';
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = fileURLToPath(new URL('.', import.meta.url));
const root = join(here, '../..');
const BUNDLE = join(here, 'licensed-fonts.enc');
const TARGETS = [join(root, 'v3/public/fonts'), join(root, 'v4/public/fonts')];
const MAGIC = Buffer.from('PRSFONT1');
// the files the sites expect (Base.astro); weights as in the design
export const FONT_FILES = ['SuisseIntl-Light.woff2', 'SuisseIntl-Regular.woff2', 'SuisseIntl-Semibold.woff2', 'SangBleuRepublic-Book.woff2'];

const key = (secret, salt) => scryptSync(secret, salt, 32, { N: 2 ** 15, r: 8, p: 1, maxmem: 64 * 1024 * 1024 });
const note = (msg) => console.log(process.env.GITHUB_ACTIONS ? `::notice::${msg}` : msg);

function pack(folder, secret) {
  const files = readdirSync(folder).filter((f) => f.endsWith('.woff2')).sort();
  const missing = FONT_FILES.filter((f) => !files.includes(f));
  if (missing.length) throw new Error(`missing in ${folder}: ${missing.join(', ')}`);
  const parts = FONT_FILES.map((f) => readFileSync(join(folder, f)));
  const header = Buffer.from(JSON.stringify(FONT_FILES.map((name, i) => ({ name, size: parts[i].length }))));
  const len = Buffer.alloc(4);
  len.writeUInt32BE(header.length);
  const salt = randomBytes(16);
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', key(secret, salt), iv);
  const body = Buffer.concat([cipher.update(Buffer.concat([len, header, ...parts])), cipher.final()]);
  writeFileSync(BUNDLE, Buffer.concat([MAGIC, salt, iv, cipher.getAuthTag(), body]));
  console.log(`packed ${FONT_FILES.length} fonts into ${basename(BUNDLE)}`);
}

function unpack(secret) {
  const data = readFileSync(BUNDLE);
  if (!data.subarray(0, 8).equals(MAGIC)) throw new Error(`${basename(BUNDLE)} is not a font bundle`);
  const salt = data.subarray(8, 24);
  const iv = data.subarray(24, 36);
  const tag = data.subarray(36, 52);
  const decipher = createDecipheriv('aes-256-gcm', key(secret, salt), iv);
  decipher.setAuthTag(tag);
  let plain;
  try {
    plain = Buffer.concat([decipher.update(data.subarray(52)), decipher.final()]);
  } catch {
    throw new Error('PRS_FONT_KEY does not open the font bundle (wrong key?)');
  }
  const headerLen = plain.readUInt32BE(0);
  const list = JSON.parse(plain.subarray(4, 4 + headerLen).toString());
  let at = 4 + headerLen;
  for (const dir of TARGETS) mkdirSync(dir, { recursive: true });
  for (const { name, size } of list) {
    const bytes = plain.subarray(at, at + size);
    at += size;
    for (const dir of TARGETS) writeFileSync(join(dir, basename(name)), bytes);
  }
  console.log(`unpacked ${list.length} licensed fonts into v3/public/fonts and v4/public/fonts`);
}

const [cmd, arg] = process.argv.slice(2);
const secret = process.env.PRS_FONT_KEY || '';
if (cmd === 'key') {
  console.log(randomBytes(32).toString('base64url'));
} else if (cmd === 'pack') {
  if (!arg || !secret) throw new Error('usage: PRS_FONT_KEY=… node tools/fonts/fonts.mjs pack <folder with the .woff2 files>');
  pack(arg, secret);
} else if (cmd === 'unpack') {
  const present = TARGETS.every((dir) => FONT_FILES.every((f) => existsSync(join(dir, f))));
  if (!secret) note(present ? 'Licensed fonts: using the files already in v3/public/fonts and v4/public/fonts.'
    : 'Licensed fonts not unpacked (PRS_FONT_KEY is not set): the sites use the stand-in fonts. See tools/fonts/fonts.mjs.');
  else {
    // a wrong key must not stop the deployment of new content: warn and build with the stand-ins
    try { unpack(secret); } catch (e) { console.log(process.env.GITHUB_ACTIONS ? `::warning::${e.message}` : e.message); }
  }
} else {
  console.log('usage: node tools/fonts/fonts.mjs unpack | pack <folder> | key');
  process.exitCode = 1;
}
