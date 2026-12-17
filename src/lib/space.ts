/**
 * Vertical space of a section, as the Figma frames set it: [above, below] the content in px, for desktop (1440
 * frame), tablet (iPad frame) and phone (390 frames). Tablet falls back to desktop, phone to tablet.
 * Rendered as CSS variables that the `.sp` class turns into padding (see global.css, "section spacing").
 *
 * `ground` puts the section in a chapter (the client, 17 Dec): the palette's #F7F7F4 (--chapter) behind a run of
 * sections that opens a new subject, white everywhere else.
 *  - 'chapter': the section belongs to the chapter, #F7F7F4 across all of it, its own space above and below included;
 *  - 'into': the white section just before a chapter, whose space below fades from white into the chapter's ground;
 *  - 'out': the white section just after a chapter, whose space above fades from the chapter's ground back to white.
 * So a chapter's texts, cards and pictures stand on the full ground with their own space around them, and the change
 * of ground happens in the white space of the section next to it, never over a text, a picture or a graphic. The fades
 * ease in and out (smoothstep), so neither end of a fade shows as a line.
 */
export type Gap = readonly [top: number, bottom: number];
export type Ground = 'chapter' | 'into' | 'out';
export interface Space { d: Gap; t?: Gap; p?: Gap; ground?: Ground }

const steps = [0, 0.25, 0.5, 0.75, 1];
const smooth = (t: number) => t * t * (3 - 2 * t);
const mix = (a: number) =>
  a === 0 ? 'transparent' : a === 1 ? 'var(--chapter)' : `color-mix(in srgb,var(--chapter) ${+(a * 100).toFixed(1)}%,transparent)`;

/** the section's background: --top and --bottom are its space above and below at the current size (global.css) */
const fill: Record<Ground, string> = {
  chapter: 'linear-gradient(var(--chapter),var(--chapter))',
  into: `linear-gradient(${steps.map((t) => `${mix(smooth(t))} calc(100% - var(--bottom) * ${1 - t})`).join(',')})`,
  out: `linear-gradient(${steps.map((t) => `${mix(1 - smooth(t))} calc(var(--top) * ${t})`).join(',')})`,
};

export function spaceStyle(s: Space | undefined): string | undefined {
  if (!s) return undefined;
  const v = (k: 'd' | 't' | 'p', g?: Gap) => (g ? `--sp-${k}t:${g[0]}px;--sp-${k}b:${g[1]}px;` : '');
  return v('d', s.d) + v('t', s.t) + v('p', s.p) + (s.ground ? `--sp-g:${fill[s.ground]};` : '');
}
