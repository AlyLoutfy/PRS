// Things that come in as they reach the screen. With "motion" (dom.ts) they wait, hidden, until enough of them is on
// screen, then get "is-in" (global.css "motion"); "motion-on" tells the page that this script runs (without it,
// Base.astro takes "motion" away after 3 s, so nothing stays hidden).
// - Cards rise in one after the other (M1, 15 % on screen); the texts of the card rows fade in (M7, 35 %); the
//   cylinders draw themselves (A3, 35 %).
// - The big pictures rise into place once 20 % on screen and arrived, the home page's big titles once wholly on screen
//   (data-appear; the client, 10 Dec).
// - The figures (proposal M3): once their band is 35 % on screen each digit rolls up from 0 into place (global.css
//   "figures"). Each digit gets a slot as wide as itself (hidden) with a column of 0–9 over it; screen readers keep
//   the figure, and it is plain text again once the last column has stopped (1.2 s, 90 ms more per digit).
import { $$, motion, reveal } from './dom';

/** a picture's frame waits until its picture has arrived (or failed to) */
const arrived = (el: HTMLElement) => new Promise<void>((done) => {
  const img = el.querySelector('img');
  if (!img || img.complete) { done(); return; }
  img.addEventListener('load', () => done(), { once: true });
  img.addEventListener('error', () => done(), { once: true });
});

if (motion) {
  document.documentElement.classList.add('motion-on');
  reveal($$('[data-rise] > *'), 0.15);
  reveal($$('[data-lines] > *'), 0.35);
  const appear = $$('[data-appear]');
  reveal(appear.filter((el) => el.querySelector('img')), 0.2, { wait: arrived });
  reveal(appear.filter((el) => !el.querySelector('img')), 1);

  // the cylinders: drawn once; then the dot passes while they are on screen
  const onScreen = new IntersectionObserver((entries) => entries.forEach((en) => en.target.classList.toggle('is-on', en.isIntersecting)));
  reveal($$('[data-cyl]'), 0.35, { then: (el) => onScreen.observe(el) });

  // the figures
  const plain = new Map<HTMLElement, string>();
  $$('[data-figures] .stat__num').forEach((num) => {
    const text = (num.textContent ?? '').trim();
    plain.set(num, text);
    const roll = Object.assign(document.createElement('span'), { className: 'roll' });
    roll.setAttribute('aria-hidden', 'true');
    let i = 0;
    for (const ch of text) {
      if (!/\d/.test(ch)) { roll.append(ch); continue; }
      const col = Object.assign(document.createElement('span'), { className: 'roll__col' });
      col.style.cssText = `--d: ${ch}; --i: ${i++}`;
      col.append(...[...'0123456789'].map((n) => Object.assign(document.createElement('span'), { textContent: n })));
      const slot = Object.assign(document.createElement('span'), { className: 'roll__digit' });
      slot.append(Object.assign(document.createElement('span'), { className: 'roll__end', textContent: ch }), col);
      roll.append(slot);
    }
    num.replaceChildren(Object.assign(document.createElement('span'), { className: 'sr-only', textContent: text }), roll);
  });
  reveal($$('[data-figures]'), 0.35, {
    then: (band) => {
      const nums = $$('.stat__num', band);
      const digits = Math.max(0, ...nums.map((n) => $$('.roll__col', n).length));
      setTimeout(() => nums.forEach((n) => { n.textContent = plain.get(n) ?? n.textContent; }), 1300 + 90 * digits);
    },
  });
}
