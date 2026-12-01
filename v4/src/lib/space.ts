/**
 * Vertical space of a section, as the Figma frames set it: [above, below] the content in px, for desktop (1440
 * frame), tablet (iPad frame) and phone (390 frames). Tablet falls back to desktop, phone to tablet.
 * Rendered as CSS variables that the `.sp` class turns into padding (see global.css, "section spacing").
 */
export type Gap = readonly [top: number, bottom: number];
export interface Space { d: Gap; t?: Gap; p?: Gap }

export function spaceStyle(s: Space | undefined): string | undefined {
  if (!s) return undefined;
  const v = (k: 'd' | 't' | 'p', g?: Gap) => (g ? `--sp-${k}t:${g[0]}px;--sp-${k}b:${g[1]}px;` : '');
  return v('d', s.d) + v('t', s.t) + v('p', s.p);
}
