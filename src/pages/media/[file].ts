// The files the website serves itself (cms/media.ts): the news posts' videos and downloads and the guest area's locked
// course materials, written next to the pages at /media/<name>. The content that names them is loaded first, so the
// list is complete.
import type { APIRoute, GetStaticPaths } from 'astro';
import { loadGuest } from '../../cms/guest';
import { mediaBytes, mediaFiles, type MediaFile } from '../../cms/media';
import { loadNews } from '../../cms/site';

export const getStaticPaths: GetStaticPaths = async () => {
  await Promise.all([loadNews(), loadGuest()]);
  return mediaFiles().map((f) => ({ params: { file: f.name }, props: { f } }));
};

export const GET: APIRoute = async ({ props }) => {
  const f = props.f as MediaFile;
  return new Response(await mediaBytes(f), { headers: { 'Content-Type': f.type } });
};
