/**
 * Vertical space of a section, as the Figma frames set it: [above, below] the content in px, for desktop (1440
 * frame), tablet (iPad frame) and phone (390 frames). Tablet falls back to desktop, phone to tablet.
 * Rendered as CSS variables that the `.sp` class turns into padding (see global.css, "section spacing").
 *
 * `ground` is the section's background where Figma gives it one (since 15 Dec, 19:15 UTC): the palette's #FAFAF8
 * (--warm) fading to white across the whole section, from the side named to the opposite side ('right' = the
 * #FAFAF8 side is on the left and the gradient runs to the right, as CSS `to right`), or 'solid' #FAFAF8.
 * Like the space, tablet falls back to desktop and phone to tablet.
 */
export type Gap = readonly [top: number, bottom: number];
export type Toward = 'right' | 'left' | 'bottom' | 'top' | 'solid';
export interface Ground { d: Toward; t?: Toward; p?: Toward }
export interface Space { d: Gap; t?: Gap; p?: Gap; ground?: Ground }

const fill = (w: Toward) =>
  w === 'solid' ? 'linear-gradient(var(--warm),var(--warm))' : `linear-gradient(to ${w},var(--warm),var(--white))`;

export function spaceStyle(s: Space | undefined): string | undefined {
  if (!s) return undefined;
  const v = (k: 'd' | 't' | 'p', g?: Gap) => (g ? `--sp-${k}t:${g[0]}px;--sp-${k}b:${g[1]}px;` : '');
  const g = (k: 'd' | 't' | 'p', w?: Toward) => (w ? `--sp-${k}g:${fill(w)};` : '');
  const gr = s.ground;
  return v('d', s.d) + v('t', s.t) + v('p', s.p) + (gr ? g('d', gr.d) + g('t', gr.t) + g('p', gr.p) : '');
}
