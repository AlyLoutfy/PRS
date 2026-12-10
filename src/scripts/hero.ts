// The home page's hero: three slides that change every 8 s (3 Dec, review). How they come (the client, 10 Dec;
// global.css "hero"):
// - on arrival the first slide shows its colour (its picture's main colour) with its texts in place, and its picture
//   appears on the colour (after the logo intro on a first visit);
// - a change: the next slide comes in as its colour over the one before, which stays below until covered; its picture
//   appears on the colour, then its title and, right after it, its text. Quicker when the visitor switches.
// The circles at the bottom show the current slide and switch on click. The rotation stops while the pointer is over
// the hero (and while the keyboard is in it); on touch screens a swipe to the left or right changes the slide.
import { $, $$, reduced } from './dom';

const hero = $('[data-hero]');
if (hero) {
  const slides = $$('[data-slide]', hero);
  const dots = $$<HTMLButtonElement>('[data-dot]', hero);
  const INTERVAL = 8000;
  const intro = document.documentElement.classList.contains('is-intro');
  let current = 0;
  let timer = 0;
  let pictureTimer = 0;
  let textTimer = 0;
  let paused = false;
  /** the slide's picture appears once `delay` has passed and the picture has arrived */
  const pictureIn = (slide: HTMLElement, delay: number) => {
    clearTimeout(pictureTimer);
    pictureTimer = window.setTimeout(() => {
      const img = $<HTMLImageElement>('img', slide);
      const arrived = img && !img.complete ? img.decode().catch(() => undefined) : Promise.resolve();
      arrived.then(() => { if (slide === slides[current]) slide.classList.add('is-lit'); });
    }, reduced ? 0 : delay);
  };
  const textIn = (k: number, delay: number) => {
    clearTimeout(textTimer);
    textTimer = window.setTimeout(() => slides.forEach((s, j) => s.classList.toggle('is-in', j === k)), reduced ? 0 : delay);
  };
  const show = (i: number, quick = false) => {
    const next = (i + slides.length) % slides.length;
    if (next === current) return;
    const prev = slides[current];
    const cur = slides[next];
    hero.classList.toggle('is-quick', quick);
    // a change while the last one runs: the slide coming in is complete at once, and covers the one before
    prev.getAnimations().forEach((a) => a.finish());
    slides.forEach((s) => { if (s !== prev) s.classList.remove('is-leaving', 'is-lit'); });
    prev.classList.remove('is-active', 'is-in'); // its texts fade at once
    prev.classList.add('is-leaving');
    cur.classList.add('is-active');
    current = next;
    slides.forEach((s, k) => {
      if (k === current) s.removeAttribute('aria-hidden'); else s.setAttribute('aria-hidden', 'true');
    });
    dots.forEach((d, k) => d.setAttribute('aria-current', String(k === current)));
    const covered = () => { if (prev !== slides[current]) prev.classList.remove('is-leaving', 'is-lit'); };
    if (reduced) covered();
    else cur.animate({ opacity: [0, 1] }, { duration: quick ? 400 : 900, easing: 'ease' }).finished.then(covered, () => {});
    pictureIn(cur, quick ? 150 : 400);
    textIn(current, quick ? 600 : 1500);
  };
  const schedule = () => {
    clearTimeout(timer);
    if (reduced || paused || slides.length < 2) return;
    timer = window.setTimeout(() => { if (!document.hidden) show(current + 1); schedule(); }, INTERVAL);
  };
  dots.forEach((d) => d.addEventListener('click', () => { show(Number(d.dataset.dot), true); schedule(); }));
  // stop while the pointer is over the hero (or the keyboard is in it), go on when it leaves
  const pause = (on: boolean) => { paused = on; if (on) clearTimeout(timer); else schedule(); };
  hero.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') pause(true); });
  hero.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') pause(false); });
  hero.addEventListener('focusin', () => pause(true));
  hero.addEventListener('focusout', (e) => { if (!hero.contains(e.relatedTarget as Node | null)) pause(false); });
  // swipe on touch screens: to the left → next slide, to the right → previous one (vertical scrolling stays free)
  let startX = 0;
  let startY = 0;
  let swiping = false;
  hero.addEventListener('touchstart', (e) => {
    swiping = e.touches.length === 1;
    startX = e.touches[0].clientX;
    startY = e.touches[0].clientY;
  }, { passive: true });
  hero.addEventListener('touchend', (e) => {
    if (!swiping) return;
    swiping = false;
    const dx = e.changedTouches[0].clientX - startX;
    const dy = e.changedTouches[0].clientY - startY;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.5) { show(current + (dx < 0 ? 1 : -1), true); schedule(); }
  }, { passive: true });
  // the first slide's texts are in place (Hero.astro); its picture comes once the page (or the intro) has opened
  pictureIn(slides[0], intro ? 2400 : 300);
  window.setTimeout(schedule, intro ? 2250 : 0);
}
