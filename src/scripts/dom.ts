// What the site's scripts share: finding elements, the visitor's motion setting, the three layouts, swipes, things
// that come in as they reach the screen, and things that glide to new places.

export const $ = <T extends Element = HTMLElement>(s: string, el: ParentNode = document) => el.querySelector<T>(s);
export const $$ = <T extends Element = HTMLElement>(s: string, el: ParentNode = document) => Array.from(el.querySelectorAll<T>(s));

/** the visitor asked for less motion */
export const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
/** things move in as they reach the screen (Base.astro sets "motion": scripts run, and less motion was not asked for) */
export const motion = document.documentElement.classList.contains('motion');
/** the desktop layout (from 1100 px) and the phone layout (below 640 px); the iPad layout lies between */
export const desk = matchMedia('(min-width: 1100px)');
export const phone = matchMedia('(max-width: 639px)');

/**
 * On touch screens: calls `go` with 1 after a swipe to the left over the element (the next one) and with -1 after one
 * to the right (the previous one). Moves that are mostly up or down are left to the page's scrolling.
 */
export function swipe(el: HTMLElement, go: (dir: 1 | -1) => void) {
  let startX = 0;
  let startY = 0;
  let swiping = false;
  el.addEventListener('touchstart', (e) => {
    swiping = e.touches.length === 1;
    startX = e.touches[0].clientX;
    startY = e.touches[0].clientY;
  }, { passive: true });
  el.addEventListener('touchend', (e) => {
    if (!swiping) return;
    swiping = false;
    const dx = e.changedTouches[0].clientX - startX;
    const dy = e.changedTouches[0].clientY - startY;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.5) go(dx < 0 ? 1 : -1);
  }, { passive: true });
}

/** the curve things settle on (the cards that move to new places, below) */
export const SETTLE = 'cubic-bezier(0.16, 1, 0.3, 1)';

/** the time between two cards coming in one after the other (global.css "motion": --n × 250 ms) */
const STEP = 250;
/** the most steps a card waits for those that came on screen before it: a fast scroll down a long page (the
    curriculum) does not leave the cards at its end waiting for seconds */
const QUEUE = 4;

/**
 * Gives each element "is-in" once enough of it is on screen ("share", 0–1), and --n, its place in the line of those
 * coming in (for the steps of STEP ms between them, global.css "motion"): those arriving while others are still
 * waiting for their turn go on after them (a second row arriving just after the first comes after it, not with it),
 * though never more than QUEUE steps after them.
 * Then calls `then` with it. With `wait`, an element comes in once what it waits for is done as well (a picture: once
 * it has arrived). An element too tall for that share (a long card on a phone held sideways) comes in once it fills
 * that much of the window: hence the steps of 5 % below the share.
 */
export function reveal(
  els: Element[],
  share: number,
  { then, wait }: { then?: (el: HTMLElement) => void; wait?: (el: HTMLElement) => Promise<unknown> } = {},
) {
  if (!els.length) return;
  let last = { at: -Infinity, n: -1 };
  const io = new IntersectionObserver((entries) => {
    const now = performance.now();
    let n = Math.min(QUEUE, Math.max(0, Math.ceil(last.n + 1 - (now - last.at) / STEP)));
    entries
      .filter((en) => en.isIntersecting && (en.intersectionRatio > share - 0.01 || en.intersectionRect.height > share * (en.rootBounds?.height ?? innerHeight)))
      .forEach((en) => {
        const el = en.target as HTMLElement, k = n++;
        io.unobserve(el);
        last = { at: now, n: k };
        const show = () => {
          el.style.setProperty('--n', String(k));
          el.classList.add('is-in');
          then?.(el);
        };
        if (wait) wait(el).then(show, show); else show();
      });
  }, { threshold: Array.from({ length: Math.round(share * 20) }, (_, i) => (i + 1) / 20) });
  els.forEach((el) => io.observe(el));
}

const shown = (el: HTMLElement) => el.getClientRects().length > 0;
const runs = new WeakMap<object, number>();

/**
 * Lets `change` move, hide or show the elements (all children of one list) and makes it visible (FLIP; proposals
 * 4.1.2, 4.4.5 and 5.1.5, 10 Dec): those about to be hidden fade out first (160 ms), then those that stay glide from
 * their old place to the new one (560 ms) and those that appear fade in, rising and growing a little. A change made
 * while the last one runs takes over from it. Without motion, the change just happens.
 */
export function flip(els: HTMLElement[], change: () => void, leaving: HTMLElement[] = []) {
  if (reduced || !els.length) { change(); return; }
  const list = els[0].parentElement ?? els[0];
  const run = (runs.get(list) ?? 0) + 1;
  runs.set(list, run);
  els.forEach((el) => el.getAnimations().forEach((a) => a.cancel()));
  const before = new Map(els.filter(shown).map((el) => [el, el.getBoundingClientRect()]));
  const going = leaving.filter(shown);
  const swap = () => {
    if (runs.get(list) !== run) return;
    going.forEach((el) => el.getAnimations().forEach((a) => a.cancel()));
    change();
    els.filter(shown).forEach((el) => {
      // moved or shown again, a card and its picture would replay the way they first came in (global.css "motion")
      el.getAnimations({ subtree: true }).forEach((a) => a.cancel());
      const a = before.get(el);
      if (!a || going.includes(el)) {
        el.animate({ opacity: [0, 1], translate: ['0 10px', '0 0'], scale: [0.96, 1] }, { duration: 440, delay: 120, easing: SETTLE, fill: 'backwards' });
        return;
      }
      const b = el.getBoundingClientRect();
      const dx = a.left - b.left;
      const dy = a.top - b.top;
      if (Math.abs(dx) + Math.abs(dy) > 1) el.animate({ translate: [`${dx}px ${dy}px`, '0 0'] }, { duration: 560, easing: SETTLE });
    });
  };
  if (!going.length) { swap(); return; }
  going.forEach((el) => el.animate({ opacity: [1, 0], scale: [1, 0.96] }, { duration: 160, easing: 'ease-in', fill: 'forwards' }));
  setTimeout(swap, 160);
}
