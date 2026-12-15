// The home page's hero: three slides; each stays 7 s once its texts are in place (the client, 14 Dec, evening; 8 s
// from the change before). How they come (the client, 12 Dec, 12 Dec, night, and 14 Dec; global.css "hero"):
// - on arrival the first slide's picture fades in on its colour at once (1.2 s, quick at first, so the colour shows
//   only briefly), as the page opens: on a first visit as the logo intro's screen starts to open;
// - a change: the next slide fades in over the one before (1.6 s) with its picture, and the one before stays below
//   until covered. A picture that has not arrived yet fades in on the slide's colour once it has (0.5 s);
// - then the picture stands on its own for a second, once it is whole (and the intro has gone), before its title rises
//   into place, a touch slower than before (0.8 s; 0.6 until 14 Dec, evening), and its text with its button 0.3 s
//   after it (global.css). Until then the title came 1.3 s after a change and its text 1.5 s after it, and on
//   arrival with the picture;
// - the slide's reading time: once both texts are in place, a thin white line closes clockwise around the current
//   circle, evenly over 7 s, like a clock; when it is complete, the next slide comes. It stops while the pointer is
//   over the hero (and while the keyboard is in it) and goes on when it leaves; a circle pressed or a swipe (touch
//   screens: to the left the next slide, to the right the one before) brings that slide in the same way.
// With reduced motion every slide shows its picture and texts at once, and the slides do not change by themselves.
// The client's question of 15 Dec, on the preview only (lib/proposals.ts, PUBLIC_NOINDEX): "?hero=a", "b" or "c" plays
// one of three timings for the texts (PACES): the title a set time after its picture starts to show (the first as the
// page opens, the others as their change begins; not before the picture has arrived nor, on a first visit, before the
// intro's screen has gone), then the text and then the button, a step apart. The first picture comes as today.
import { $, $$, reduced, swipe } from './dom';

const PACES: Record<string, { first: number; change: number; step: number }> = {
  a: { first: 500, change: 1000, step: 400 },
  b: { first: 1000, change: 1600, step: 600 },
  c: { first: 1500, change: 2200, step: 800 },
};
const pace = import.meta.env.PUBLIC_NOINDEX === 'true' ? PACES[new URLSearchParams(location.search).get('hero') ?? ''] : undefined;

const hero = $('[data-hero]');
if (hero) {
  const slides = $$('[data-slide]', hero);
  if (pace) {
    hero.style.setProperty('--hero-text', `${pace.step}ms`);
    hero.style.setProperty('--hero-button', `${2 * pace.step}ms`);
  }
  const dots = $$<HTMLButtonElement>('[data-dot]', hero);
  const rings = dots.map((d) => $<SVGCircleElement>('circle', d));
  const READ = 7000; // a slide's reading time once its texts are in place, which its circle's line takes to close
  const FADE = 1600; // a slide coming in over the one before
  const EASE = 'cubic-bezier(0.45, 0, 0.55, 1)';
  const FIRST = 1200; // the first slide's picture on its colour: quick at first, so the colour shows only briefly
  const FIRST_EASE = 'cubic-bezier(0.33, 1, 0.68, 1)';
  const LATE = 500; // a picture that arrives after its slide has come fades in on the slide's colour
  const ALONE = 1000; // the picture on its own, once it is whole, before its texts come
  const TEXTS = pace ? 2 * pace.step + 800 : 1100; // the title rises over 0.8 s, its text and button 0.3 s after it (global.css): all in place
  const LONGEST = 4000; // a picture still on its way after this long: its texts come all the same
  // on a first visit the first picture comes as the intro's screen starts to open, and its texts not before the
  // screen has gone (global.css "intro": 2.35–3.3 s)
  const intro = document.documentElement.classList.contains('is-intro');
  const OPENS = intro ? 2350 : 0;
  const OPEN = intro ? 3300 : 0;
  let current = 0;
  let paused = false;
  let clock: Animation | undefined;
  let turn = 0; // counts the slides that came, so that the steps of one that has gone stop
  const wait = (ms: number) => new Promise<void>((done) => window.setTimeout(done, ms));

  /** the slide's picture shows: with its slide if it is there (first: fading in on its colour), otherwise fading in
   *  once it has arrived; settles when the picture is whole */
  const light = async (slide: HTMLElement, first = false): Promise<void> => {
    const img = $<HTMLImageElement>('img', slide);
    if (!img || slide.classList.contains('is-lit')) return;
    const ready = img.complete && img.naturalWidth > 0;
    if (ready && !first) {
      slide.classList.add('is-lit');
      return;
    }
    if (!ready) await img.decode().catch(() => undefined);
    if (slide !== slides[current] || slide.classList.contains('is-lit')) return;
    slide.classList.add('is-lit');
    if (reduced) return;
    const fade = img.animate({ opacity: [0, 1] }, first ? { duration: FIRST, easing: FIRST_EASE } : { duration: LATE, easing: 'ease' });
    await fade.finished.catch(() => undefined);
  };

  /** the line around the current circle starts to close; once it is complete the next slide comes */
  const tick = () => {
    if (reduced || slides.length < 2) return;
    const ring = rings[current];
    if (!ring) return;
    ring.getAnimations().forEach((a) => a.cancel());
    const run = ring.animate({ strokeDashoffset: ['1', '0'] }, { duration: READ, easing: 'linear', fill: 'forwards' });
    clock = run;
    if (paused) run.pause();
    run.finished.then(() => {
      if (clock !== run) return;
      if (document.hidden) tick(); // not while nobody sees it: the reading time starts again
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

  /** the slide's picture has arrived (it may still be fading in) */
  const arrived = (slide: HTMLElement): Promise<unknown> => {
    const img = $<HTMLImageElement>('img', slide);
    return img && !(img.complete && img.naturalWidth > 0) ? img.decode().catch(() => undefined) : Promise.resolve();
  };

  /** once the slide's picture is whole, it stands on its own for a second; then its texts come (global.css) and, once
   *  they are in place, its reading time starts. With a proposal's pace (`lead`): the title `lead` ms after the
   *  picture started to show, once the picture has arrived. */
  const read = (slide: HTMLElement, whole: Promise<unknown>, lead?: number) => {
    const mine = ++turn;
    const start = performance.now();
    const still = () => mine === turn && slide === slides[current];
    const ready = pace && lead !== undefined && !reduced
      ? Promise.race([arrived(slide), wait(LONGEST)]).then(() => wait(Math.max(0, start + lead - performance.now())))
      : Promise.race([whole, wait(LONGEST)]).then(() => wait(reduced ? 0 : ALONE));
    ready
      .then(() => {
        if (!still()) return;
        slide.classList.remove('is-waiting');
        return wait(reduced ? 0 : TEXTS).then(() => { if (still()) tick(); });
      });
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
    prev.classList.remove('is-active', 'is-in', 'is-waiting'); // its texts fade out
    prev.classList.add('is-leaving');
    cur.classList.add('is-active', 'is-in', 'is-waiting'); // its texts wait for its picture
    current = next;
    slides.forEach((s, k) => {
      if (k === current) s.removeAttribute('aria-hidden'); else s.setAttribute('aria-hidden', 'true');
    });
    dots.forEach((d, k) => d.setAttribute('aria-current', String(k === current)));
    const lit = light(cur);
    const covered = () => { if (prev !== slides[current]) prev.classList.remove('is-leaving', 'is-lit'); };
    if (reduced) {
      covered();
      read(cur, lit);
    } else {
      const fade = cur.animate({ opacity: [0, 1] }, { duration: FADE, easing: EASE }).finished.then(covered, () => {});
      read(cur, Promise.all([fade, lit]), pace?.change);
    }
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

  // the first slide: its picture, then its texts, then its reading time
  const first = slides[0];
  const begin = () => {
    if (first !== slides[current]) return; // a circle was pressed before
    const whole = light(first, !reduced);
    read(first, intro ? Promise.all([whole, wait(OPEN - OPENS)]) : whole, pace && Math.max(pace.first, OPEN - OPENS));
  };
  if (intro) window.setTimeout(begin, OPENS);
  else requestAnimationFrame(() => requestAnimationFrame(begin)); // once the waiting slide has been drawn
}
