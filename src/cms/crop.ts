// The part of a Sanity picture to show, the same at build time (site.ts) and in the Studio's preview of a post
// (scripts/preview.ts): the editor's crop, narrowed to the aspect ratio wanted around the focus point ("hotspot").

/** a picture as Sanity holds it: its crop and focus point, as fractions of the source (none: all of it, the centre) */
export interface Cropped {
  crop?: { top?: number; bottom?: number; left?: number; right?: number };
  hotspot?: { x?: number; y?: number };
}

/** the size of the editor's crop of a source picture of W × H px */
export function cropSize(img: Cropped, W: number, H: number): { w: number; h: number } {
  const c = { top: 0, bottom: 0, left: 0, right: 0, ...img.crop };
  return { w: (1 - c.left - c.right) * W, h: (1 - c.top - c.bottom) * H };
}

/** the area to show at the given aspect ratio, [left, top, width, height] in px (the rule of Sanity's URL builder) */
export function region(img: Cropped, W: number, H: number, aspect: number): number[] {
  const c = { top: 0, bottom: 0, left: 0, right: 0, ...img.crop };
  const crop = { left: c.left * W, top: c.top * H, width: (1 - c.left - c.right) * W, height: (1 - c.top - c.bottom) * H };
  const hx = (img.hotspot?.x ?? 0.5) * W;
  const hy = (img.hotspot?.y ?? 0.5) * H;
  let { left, top, width, height } = crop;
  if (width / height > aspect) {
    width = height * aspect;
    left = Math.min(Math.max(hx - width / 2, crop.left), crop.left + crop.width - width);
  } else {
    height = width / aspect;
    top = Math.min(Math.max(hy - height / 2, crop.top), crop.top + crop.height - height);
  }
  return [left, top, width, height].map(Math.round);
}
