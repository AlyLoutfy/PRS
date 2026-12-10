// The home page's hero: three slides that change every 8 s (3 Dec, review).
// As on swissre.com/institute (10 Dec): the new picture fades in over the old one (1.25 s; 0.6 s when the visitor
// switches), which stays until it is covered; the old text fades at once, and once the picture is in, the title rises
// and its text follows (proposal 1.2.1; global.css "hero"). The first slide arrives on its own: its picture settles
// (CSS), then its title rises — after the logo intro on a first visit. The circles at the bottom show the current
// slide and switch on click. The rotation stops while the pointer is over the hero (and while the keyboard is in it);
// on touch screens a swipe to the left or right changes the slide.
import { $, $$, reduced } from './dom';

const hero = $('[data-hero]');
if (hero) {
  const slides = $$('[data-slide]', hero);
  const dots = $$<HTMLButtonElement>('[data-dot]', hero);
  const INTERVAL = 8000;
  const intro = document.documentElement.classList.contains('is-intro');
  let current = 0;
  let timer = 0;
  let textTimer = 0;
  let paused = false;
  const textIn = (k: number, delay: number) => {
    clearTimeout(textTimer);
    textTimer = window.setTimeout(() => slides.forEach((s, j) => s.classList.toggle('is-in', j === k)), reduced ? 0 : delay);
  };
  const show = (i: number, quick = false) => {
    const next = (i + slides.length) % slides.length;
    if (next === current) return;
    const prev = slides[current];
    const cur = slides[next];
    // a change while the last one runs: the picture coming in is complete at once, and covers the one before
    prev.getAnimations().forEach((a) => a.finish());
    slides.forEach((s) => s.classList.remove('is-leaving'));
    prev.classList.remove('is-in', 'is-active');
    prev.classList.add('is-leaving');
    cur.classList.add('is-active');
    current = next;
    slides.forEach((s, k) => {
      if (k === current) s.removeAttribute('aria-hidden'); else s.setAttribute('aria-hidden', 'true');
    });
    dots.forEach((d, k) => d.setAttribute('aria-current', String(k === current)));
    const done = () => { if (prev !== slides[current]) prev.classList.remove('is-leaving'); };
    if (reduced) done();
    else cur.animate({ opacity: [0, 1] }, { duration: quick ? 600 : 1250, easing: 'cubic-bezier(0.645, 0.045, 0.355, 1)' }).finished.then(done, () => {});
    textIn(current, quick ? 450 : 1000);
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
  textIn(0, intro ? 2250 : 350);
  window.setTimeout(schedule, intro ? 2250 : 0);
}
