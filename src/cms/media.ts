// Files the website serves itself, next to its pages, under /media/: the news posts' videos and downloads (the
// client, 15 Dec, evening: "the approach you think works best for hosting the videos"; served by the website's own
// host, no visitor's request reaches Sanity, and the privacy policy names no other service for them) and the guest
// area's course materials, which arrive locked (cms/guest.ts). Each file is fetched from Sanity's file service once
// per build and kept between builds in node_modules/.astro/media (pages.yml keeps that folder); pages/media/[file].ts
// writes it out with the pages. A file's name is the start of its hash, as Sanity names it, so a changed file gets a
// new address and nothing old is ever served from a browser's cache.
/// <reference types="node" />
import { createHash } from 'node:crypto';
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { withBase } from '../lib/url';

export interface MediaFile { name: string; url: string; type: string; size?: number }
/** a file asset of Sanity, as the queries read it */
export interface FileAsset { _id: string; url: string; originalFilename?: string; size?: number; extension?: string; mimeType?: string }

const files = new Map<string, MediaFile>();
const KEPT = join(process.cwd(), 'node_modules', '.astro', 'media');

/** the address of a Sanity file on this website (/media/<hash>.<extension>); the file is written with the pages */
export function selfHost(asset: FileAsset, extension = asset.extension): string {
  const ext = (extension || asset.url.split(/[?#]/)[0].split('.').pop() || 'bin').toLowerCase().replace(/[^a-z0-9]/g, '') || 'bin';
  const hash = asset._id.match(/^file-([0-9a-f]{40})-/)?.[1] ?? createHash('sha1').update(asset.url).digest('hex');
  const name = `${hash.slice(0, 20)}.${ext}`;
  files.set(name, { name, url: asset.url, type: asset.mimeType || 'application/octet-stream', size: asset.size });
  return withBase(`/media/${name}`);
}

const TYPES: Record<string, string> = {
  pdf: 'application/pdf', mp4: 'video/mp4', mov: 'video/quicktime', webm: 'video/webm', zip: 'application/zip',
  doc: 'application/msword', docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  xls: 'application/vnd.ms-excel', xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  ppt: 'application/vnd.ms-powerpoint', pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
};

/**
 * A link to one of this project's files in Sanity's file service, written into a text
 * (https://cdn.sanity.io/files/<project>/<dataset>/<hash>.<extension>, as the imported posts link to their PDFs):
 * its address on this website, the file served like the others; any other link: nothing.
 */
export function selfHostLink(href: string, project: string, dataset: string): string | undefined {
  const m = /^https:\/\/cdn\.sanity\.io\/files\/([\w-]+)\/([\w-]+)\/([0-9a-f]{40})\.([a-z0-9]{1,8})(?:[?#].*)?$/i.exec(href);
  if (!m || m[1] !== project || m[2] !== dataset) return undefined;
  const ext = m[4].toLowerCase();
  return selfHost({ _id: `file-${m[3]}-${ext}`, url: href.split(/[?#]/)[0], extension: ext, mimeType: TYPES[ext] });
}

/** every file a page links to so far (pages/media/[file].ts first loads the content that names them) */
export const mediaFiles = (): MediaFile[] => [...files.values()];

/** a file's content: kept from an earlier build, or fetched (a failed fetch stops the build, as content does) */
export async function mediaBytes(f: MediaFile): Promise<Uint8Array<ArrayBuffer>> {
  const path = join(KEPT, f.name);
  try {
    const kept = new Uint8Array(await readFile(path));
    if (f.size === undefined || kept.length === f.size) return kept;
  } catch {
    // not kept yet
  }
  let res: Response;
  try {
    res = await fetch(f.url);
  } catch (e) {
    throw new Error(`Sanity's file service could not be reached for ${f.name} (${(e as Error).message}).`);
  }
  if (!res.ok) throw new Error(`Sanity's file service answered ${res.status} for ${f.name}.`);
  const bytes = new Uint8Array(await res.arrayBuffer());
  if (f.size !== undefined && bytes.length !== f.size) throw new Error(`${f.name} arrived incomplete (${bytes.length} of ${f.size} bytes).`);
  await mkdir(KEPT, { recursive: true });
  await writeFile(`${path}.part`, bytes);
  await rename(`${path}.part`, path); // whole or not at all, should a build stop halfway
  return bytes;
}
