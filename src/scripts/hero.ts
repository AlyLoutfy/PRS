// The home page's hero: three slides that change every 8 s (3 Dec, review). How they come (the client, 12 Dec,
// 12 Dec, night, and 14 Dec; global.css "hero"):
// - on arrival the first slide's picture fades in on its colour at once (1.2 s, quick at first, so the colour shows
//   only briefly), as the page opens: on a first visit as the logo intro's screen starts to open, before its title
//   rises into place as the screen is half open (its text 0.2 s later); otherwise together with them (until 14 Dec
//   the picture came 0.7 s after the texts, over 1.6 s);
// - a change: the next slide fades in over the one before (1.6 s) with its picture, and the one before stays below
//   until covered; its title comes 1.3 s after the change and its text 1.5 s after it (global.css). A picture that
//   has not arrived yet fades in on the slide's colour once it has (0.5 s);
// - the slide's time: a thin white line closes clockwise around the current circle, evenly over the 8 s, like a
//   clock; when it is complete, the next slide comes and the line starts around the next circle. It stops while the
//   pointer is over the hero (and while the keyboard is in it) and goes on when it leaves; a circle pressed or a swipe
//   (touch screens: to the left the next slide, to the right the one before) starts it afresh around the new circle.
// With reduced motion every slide shows its picture and texts at once, and the slides do not change by themselves.
import { $, $$, reduced, swipe } from './dom';

const hero = $('[data-hero]');
if (hero) {
  const slides = $$('[data-slide]', hero);
  const dots = $$<HTMLButtonElement>('[data-dot]', hero);
  const rings = dots.map((d) => $<SVGCircleElement>('circle', d));
  const INTERVAL = 8000; // a slide's time, which its circle's line takes to close
  const FADE = 1600; // a slide coming in over the one before
  const EASE = 'cubic-bezier(0.45, 0, 0.55, 1)';
  const FIRST = 1200; // the first slide's picture on its colour: quick at first, so the colour shows only briefly
  const FIRST_EASE = 'cubic-bezier(0.33, 1, 0.68, 1)';
  const LATE = 500; // a picture that arrives after its slide has come fades in on the slide's colour
  // on a first visit the first picture comes as the intro's screen starts to open, its texts when it is half open
  // (global.css "intro": 2.35–3.3 s)
  const intro = document.documentElement.classList.contains('is-intro');
  const OPENS = intro ? 2350 : 0;
  const START = intro ? 2900 : 0;
  let current = 0;
  let paused = false;
  let clock: Animation | undefined;

  /** the slide's picture shows: with its slide if it is there (first: fading in on its colour), otherwise fading in
   *  once it has arrived */
  const light = (slide: HTMLElement, first = false) => {
    const img = $<HTMLImageElement>('img', slide);
    if (!img || slide.classList.contains('is-lit')) return;
    const ready = img.complete && img.naturalWidth > 0;
    if (ready && !first) {
      slide.classList.add('is-lit');
      return;
    }
    (ready ? Promise.resolve() : img.decode().catch(() => undefined)).then(() => {
      if (slide !== slides[current] || slide.classList.contains('is-lit')) return;
      slide.classList.add('is-lit');
      if (!reduced) img.animate({ opacity: [0, 1] }, first ? { duration: FIRST, easing: FIRST_EASE } : { duration: LATE, easing: 'ease' });
    });
  };

  /** the line around the current circle starts to close; once it is complete the next slide comes */
  const tick = () => {
    if (reduced || slides.length < 2) return;
    const ring = rings[current];
    if (!ring) return;
    ring.getAnimations().forEach((a) => a.cancel());
    const run = ring.animate({ strokeDashoffset: ['1', '0'] }, { duration: INTERVAL, easing: 'linear', fill: 'forwards' });
    clock = run;
    if (paused) run.pause();
    run.finished.then(() => {
      if (clock !== run) return;
      if (document.hidden) tick(); // not while nobody sees it: the slide's time starts again
      else show(current + 1);
    }, () => {});
  };

  /** the line around the circle that is left fades (0.4 s) */
  const stop = () => {
    const run = clock;
    clock = undefined;
    const ring = rings[current];
    if (!run || !ring) return;
    run.pause();
    const fade = ring.animate({ opacity: [1, 0] }, { duration: 400, easing: 'ease', fill: 'forwards' });
    const end = () => { run.cancel(); fade.cancel(); };
    fade.finished.then(end, end);
  };

  const show = (i: number) => {
    const next = (i + slides.length) % slides.length;
    if (next === current) return;
    const prev = slides[current];
    const cur = slides[next];
    stop();
    // a change while the last one runs: the slide coming in is complete at once, and covers the one before
    prev.getAnimations().forEach((a) => a.finish());
    slides.forEach((s) => { if (s !== prev) s.classList.remove('is-leaving', 'is-lit'); });
    prev.classList.remove('is-active', 'is-in', 'is-first', 'is-waiting'); // its texts fade out
    prev.classList.add('is-leaving');
    cur.classList.add('is-active', 'is-in'); // its title and text follow (global.css)
    current = next;
    slides.forEach((s, k) => {
      if (k === current) s.removeAttribute('aria-hidden'); else s.setAttribute('aria-hidden', 'true');
    });
    dots.forEach((d, k) => d.setAttribute('aria-current', String(k === current)));
    light(cur);
    const covered = () => { if (prev !== slides[current]) prev.classList.remove('is-leaving', 'is-lit'); };
    if (reduced) covered();
    else cur.animate({ opacity: [0, 1] }, { duration: FADE, easing: EASE }).finished.then(covered, () => {});
    tick();
  };

  dots.forEach((d) => d.addEventListener('click', () => show(Number(d.dataset.dot))));
  // stop while the pointer is over the hero (or the keyboard is in it), go on when it leaves
  const pause = (on: boolean) => {
    paused = on;
    if (on) clock?.pause(); else clock?.play();
  };
  hero.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') pause(true); });
  hero.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') pause(false); });
  hero.addEventListener('focusin', () => pause(true));
  hero.addEventListener('focusout', (e) => { if (!hero.contains(e.relatedTarget as Node | null)) pause(false); });
  swipe(hero, (dir) => show(current + dir));

  // the first slide: its picture and its texts, and its time starts
  const first = slides[0];
  const begin = () => {
    if (first !== slides[current]) return; // a circle was pressed before
    first.classList.remove('is-waiting');
    if (!OPENS) light(first, !reduced);
    tick();
  };
  if (intro) {
    window.setTimeout(() => light(first, true), OPENS);
    window.setTimeout(begin, START);
  } else requestAnimationFrame(() => requestAnimationFrame(begin)); // once the waiting slide has been drawn
}
