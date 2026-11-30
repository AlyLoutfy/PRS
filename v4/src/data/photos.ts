// Alpine photography from the Figma file (layer "portfolio_alps_V2_2026_timothe_beuret"), cropped as the design
// crops it (scripts/figma-assets.mjs). The hero has its own crop for desktop, iPad and phone.
import { withBase } from '../lib/url';

export const PHOTO_CREDIT = 'Timothé Beuret';

export type HeroKey = 'a' | 'b' | 'd';

export const heroSources = (k: HeroKey) => ({
  desktop: `${withBase(`/photos/hero-${k}-desktop-960.webp`)} 960w, ${withBase(`/photos/hero-${k}-desktop-1520.webp`)} 1520w`,
  ipad: `${withBase(`/photos/hero-${k}-ipad-834.webp`)} 834w, ${withBase(`/photos/hero-${k}-ipad-1520.webp`)} 1520w`,
  phone: `${withBase(`/photos/hero-${k}-phone-780.webp`)} 780w, ${withBase(`/photos/hero-${k}-phone-1170.webp`)} 1170w`,
  fallback: withBase(`/photos/hero-${k}-desktop-1520.webp`),
});

/** average colours, shown while a photo loads */
export const heroTone: Record<HeroKey, string> = { a: '#8f8c80', b: '#9a8a68', d: '#8fb3ae' };

export type PhotoKey = 'lake' | 'glacier';
export const photoSources = (k: PhotoKey) => ({
  landscape: `${withBase(`/photos/${k}-610.webp`)} 610w, ${withBase(`/photos/${k}-1220.webp`)} 1220w`,
  portrait: `${withBase(`/photos/${k}-portrait-536.webp`)} 536w, ${withBase(`/photos/${k}-portrait-804.webp`)} 804w`,
  fallback: withBase(`/photos/${k}-1220.webp`),
});
export const photoTone: Record<PhotoKey, string> = { lake: '#c9cac6', glacier: '#9fa39c' };
