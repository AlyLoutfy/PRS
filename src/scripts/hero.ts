// The home page's hero: three slides that change every 8 s (3 Dec, review). How they come (the client, 12 Dec;
// global.css "hero"):
// - on arrival the first slide's texts are in place and stay still; its picture fades in behind them (0.5 s) as soon
//   as it has arrived (on a first visit once the logo intro has opened);
// - a change (the rotation, a circle, a swipe): the next slide fades in over the one before (1.25 s), which stays below
//   until covered; its title comes 1.2 s after the change and its text 1.4 s after it (global.css). A picture that
//   has not arrived yet fades in on the slide's colour once it has (0.5 s).
// With reduced motion every slide shows its picture and texts at once, and the slides do not change by themselves.
// The circles at the bottom show the current slide and switch on click. The rotation stops while the pointer is over
// the hero (and while the keyboard is in it); on touch screens a swipe to the left or right changes the slide.
import { $, $$, reduced, swipe } from './dom';

const hero = $('[data-hero]');
if (hero) {
  const slides = $$('[data-slide]', hero);
  const dots = $$<HTMLButtonElement>('[data-dot]', hero);
  const INTERVAL = 8000;
  const FADE = 1250; // a slide coming in
  const LATE = 500; // a picture fading in on its slide: the first one on arrival, any that arrives late
  const intro = document.documentElement.classList.contains('is-intro');
  let current = 0;
  let timer = 0;
  let paused = false;
  /** the slide's picture shows: with its slide if it is there (fade false), otherwise fading in once it has arrived */
  const light = (slide: HTMLElement, fade: boolean) => {
    const img = $<HTMLImageElement>('img', slide);
    if (!img) return;
    if (!fade && img.complete && img.naturalWidth) {
      slide.classList.add('is-lit');
      return;
    }
    img.decode().catch(() => undefined).then(() => {
      if (slide !== slides[current] || slide.classList.contains('is-lit')) return;
      slide.classList.add('is-lit');
      if (!reduced) img.animate({ opacity: [0, 1] }, { duration: LATE, easing: 'ease' });
    });
  };
  const show = (i: number) => {
    const next = (i + slides.length) % slides.length;
    if (next === current) return;
    const prev = slides[current];
    const cur = slides[next];
    // a change while the last one runs: the slide coming in is complete at once, and covers the one before
    prev.getAnimations().forEach((a) => a.finish());
    slides.forEach((s) => { if (s !== prev) s.classList.remove('is-leaving', 'is-lit'); });
    prev.classList.remove('is-active', 'is-in'); // its texts fade at once
    prev.classList.add('is-leaving');
    cur.classList.add('is-active', 'is-in'); // its title and text follow (global.css)
    current = next;
    slides.forEach((s, k) => {
      if (k === current) s.removeAttribute('aria-hidden'); else s.setAttribute('aria-hidden', 'true');
    });
    dots.forEach((d, k) => d.setAttribute('aria-current', String(k === current)));
    light(cur, false);
    const covered = () => { if (prev !== slides[current]) prev.classList.remove('is-leaving', 'is-lit'); };
    if (reduced) covered();
    else cur.animate({ opacity: [0, 1] }, { duration: FADE, easing: 'ease' }).finished.then(covered, () => {});
  };
  const schedule = () => {
    clearTimeout(timer);
    if (reduced || paused || slides.length < 2) return;
    timer = window.setTimeout(() => { if (!document.hidden) show(current + 1); schedule(); }, INTERVAL);
  };
  dots.forEach((d) => d.addEventListener('click', () => { show(Number(d.dataset.dot)); schedule(); }));
  // stop while the pointer is over the hero (or the keyboard is in it), go on when it leaves
  const pause = (on: boolean) => { paused = on; if (on) clearTimeout(timer); else schedule(); };
  hero.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') pause(true); });
  hero.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') pause(false); });
  hero.addEventListener('focusin', () => pause(true));
  hero.addEventListener('focusout', (e) => { if (!hero.contains(e.relatedTarget as Node | null)) pause(false); });
  // swipe on touch screens: to the left → next slide, to the right → previous one
  swipe(hero, (dir) => { show(current + dir); schedule(); });
  // the first slide's texts are in place from the start (Hero.astro); its picture comes once the page (or the intro)
  // has opened
  window.setTimeout(() => light(slides[0], true), intro ? 2400 : 0);
  window.setTimeout(schedule, intro ? 2250 : 0);
}
