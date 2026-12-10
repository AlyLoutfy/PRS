// Things that come in as they reach the screen. With "motion" (dom.ts) they wait, hidden, until enough of them is on
// screen, then get "is-in" (global.css "motion"); "motion-on" tells the page that this script runs (without it,
// Base.astro takes "motion" away after 3 s, so nothing stays hidden).
// - Cards rise in (M1, 15 % on screen); card rows draw their hairlines (M7, 35 %); the cylinders draw themselves (A3).
// - The figures (proposal 3.1.1, 10 Dec): once their band is 35 % on screen they count up (1.3 s, 140 ms apart; a
//   year from the hundred below it) while a hairline draws under each; pointing at one counts it again.
import { $$, motion, reveal } from './dom';
import { groupDigits } from '../lib/format';

if (motion) {
  document.documentElement.classList.add('motion-on');
  reveal($$('[data-rise] > *'), 0.15);
  reveal($$('[data-lines] > *'), 0.35);

  // the cylinders: drawn once; then the dot passes while they are on screen
  const onScreen = new IntersectionObserver((entries) => entries.forEach((en) => en.target.classList.toggle('is-on', en.isIntersecting)));
  reveal($$('[data-cyl]'), 0.35, (el) => onScreen.observe(el));

  // the figures: the page holds each one as text for screen readers and, hidden from them, the one that counts
  const figures = $$('[data-count]').map((el) => {
    const to = Number(el.dataset.count);
    const from = Number(el.dataset.from ?? 0);
    const year = el.dataset.year !== undefined;
    const suffix = el.dataset.suffix ?? '';
    const show = (v: number) => { el.textContent = `${year ? String(v) : groupDigits(v)}${suffix}`; };
    let frame = 0;
    const count = (delay = 0) => {
      cancelAnimationFrame(frame);
      const t0 = performance.now() + delay;
      const step = (now: number) => {
        const k = Math.min(1, Math.max(0, (now - t0) / 1300));
        show(Math.round(from + (to - from) * (1 - Math.pow(1 - k, 3)))); // ease out
        frame = k < 1 ? requestAnimationFrame(step) : 0;
      };
      frame = requestAnimationFrame(step);
    };
    show(from);
    el.closest<HTMLElement>('.stat')?.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse' && !frame) count(); });
    return { el, count };
  });
  reveal($$('[data-figures]'), 0.35, (band) => {
    figures.filter((f) => band.contains(f.el)).forEach((f, i) => f.count(i * 140));
  });
}
