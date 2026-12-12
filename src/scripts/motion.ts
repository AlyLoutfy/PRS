// Things that come in as they reach the screen. With "motion" (dom.ts) they wait, hidden, until enough of them is on
// screen, then get "is-in" (global.css "motion"); "motion-on" tells the page that this script runs (without it,
// Base.astro takes "motion" away after 3 s, so nothing stays hidden). Titles and introductions stand still (the
// client, 12 Dec).
// - Cards come in one after the other, each as one piece (20 % on screen); the cylinders draw themselves (A3, 35 %).
// - The big pictures rise into place once 20 % on screen and arrived (data-appear).
// - The figures (the client, 12 Dec, night: the very first proposal again, as on the site of 23 Nov): once their band
//   is 35 % on screen each counts up from 0 to its value (a year from 15 below it), quickly at first and slowing into
//   place (2.4 s), its thousands grouped as it counts. The counting figure stands over the finished one, which keeps
//   its place, so it grows to the left from its last digit (global.css "figures"). Screen readers read the figure
//   all along; it is plain text again once the count has stopped.
import { $$, motion, reveal } from './dom';
import { groupDigits } from '../lib/format';

/** a picture's frame waits until its picture has arrived (or failed to) */
const arrived = (el: HTMLElement) => new Promise<void>((done) => {
  const img = el.querySelector('img');
  if (!img || img.complete) { done(); return; }
  img.addEventListener('load', () => done(), { once: true });
  img.addEventListener('error', () => done(), { once: true });
});

if (motion) {
  document.documentElement.classList.add('motion-on');
  reveal($$('[data-rise] > *'), 0.2);
  reveal($$('[data-appear]'), 0.2, { wait: arrived });

  // the cylinders: drawn once; then the dot passes while they are on screen
  const onScreen = new IntersectionObserver((entries) => entries.forEach((en) => en.target.classList.toggle('is-on', en.isIntersecting)));
  reveal($$('[data-cyl]'), 0.35, { then: (el) => onScreen.observe(el) });

  // the figures
  const COUNT = 2400;
  const expoOut = (t: number) => (t >= 1 ? 1 : 1 - 2 ** (-10 * t));
  const counters = new Map<HTMLElement, () => void>();
  $$<HTMLElement>('[data-figures] .stat__num').forEach((num) => {
    const to = Number(num.dataset.value);
    if (!Number.isFinite(to)) return;
    const year = num.hasAttribute('data-year');
    const suffix = num.dataset.suffix ?? '';
    const from = year ? to - 15 : 0;
    const text = (num.textContent ?? '').trim();
    const shown = (v: number) => `${year ? String(v) : groupDigits(v)}${suffix}`;
    const box = Object.assign(document.createElement('span'), { className: 'count' });
    box.setAttribute('aria-hidden', 'true');
    const now = Object.assign(document.createElement('span'), { className: 'count__now', textContent: shown(from) });
    box.append(Object.assign(document.createElement('span'), { className: 'count__end', textContent: text }), now);
    num.replaceChildren(Object.assign(document.createElement('span'), { className: 'sr-only', textContent: text }), box);
    counters.set(num, () => {
      let start = 0;
      const step = (ts: number) => {
        start ||= ts;
        const t = Math.min(1, (ts - start) / COUNT);
        now.textContent = shown(Math.round(from + (to - from) * expoOut(t)));
        if (t < 1) requestAnimationFrame(step);
        else num.textContent = text;
      };
      requestAnimationFrame(step);
    });
  });
  reveal($$('[data-figures]'), 0.35, { then: (band) => $$('.stat__num', band).forEach((n) => counters.get(n)?.()) });
}
