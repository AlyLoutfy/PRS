// Rows that move sideways: the testimonials and the rows of post cards (by one card, to their ends) and the client
// logos (an endless slow scroll).
import { $, $$, reduced } from './dom';

/* ------------------------------------------------------------------ testimonials and post cards: by one card */
// The testimonials and the rows of post cards (the other posts under a post, the home page's newest posts). Since the
// client's request of 12 Dec they do not come round: the row scrolls natively (swipe, trackpad; the cards snap to its
// edge), so every card can also be reached with the keyboard, and each arrow moves it by one card: five cards with
// three in view go [1 2 3] → [2 3 4] → [3 4 5]. An arrow that cannot move the row (at its first card the left one, at
// its last the right one, and both when all cards are in view) turns white and cannot be pressed (global.css "round
// arrow buttons"); it keeps the keyboard's focus (aria-disabled), so the focus does not jump away at the row's end.
// Presses that follow each other quickly add up while the row glides. Without the script the arrows stay disabled
// and the row still scrolls.
$$('[data-slider]').forEach((root) => {
  const row = $('[data-slider-row]', root);
  const prev = $<HTMLButtonElement>('[data-slider-prev]', root);
  const next = $<HTMLButtonElement>('[data-slider-next]', root);
  if (!row || !prev || !next) return;
  /** one card and the space after it */
  const step = () => {
    const [a, b] = Array.from(row.children);
    return a && b ? b.getBoundingClientRect().left - a.getBoundingClientRect().left : row.clientWidth;
  };
  let target: number | null = null; // where the last press sends the row while it glides there
  let settle = 0;
  const update = () => {
    const at = target ?? row.scrollLeft;
    const max = row.scrollWidth - row.clientWidth;
    prev.setAttribute('aria-disabled', String(at <= 1));
    next.setAttribute('aria-disabled', String(at >= max - 1));
  };
  const arrived = () => { clearTimeout(settle); target = null; update(); };
  const go = (dir: 1 | -1) => {
    if ((dir > 0 ? next : prev).getAttribute('aria-disabled') === 'true') return;
    const s = step();
    const max = row.scrollWidth - row.clientWidth;
    target = Math.min(Math.max((Math.round((target ?? row.scrollLeft) / s) + dir) * s, 0), max);
    row.scrollTo({ left: target, behavior: reduced ? 'auto' : 'smooth' });
    update();
    clearTimeout(settle);
    settle = window.setTimeout(arrived, 900); // where the browser does not say when a scroll ends
  };
  prev.addEventListener('click', () => go(-1));
  next.addEventListener('click', () => go(1));
  let frame = 0;
  row.addEventListener('scroll', () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(update); }, { passive: true });
  row.addEventListener('scrollend', arrived);
  // the visitor scrolls the row themselves: the arrows follow it at once
  ['pointerdown', 'wheel'].forEach((type) => row.addEventListener(type, () => { if (target !== null) arrived(); }, { passive: true }));
  new ResizeObserver(() => arrived()).observe(row);
  prev.disabled = next.disabled = false;
  update();
});

/* ------------------------------------------------------------------ client logos: slow endless scroll */
$$('[data-marquee]').forEach((track) => {
  const set = track.firstElementChild as HTMLElement | null;
  if (!set) return;
  const SPEED = 32; // px per second — slow
  const measure = () => {
    const w = set.getBoundingClientRect().width;
    track.style.setProperty('--shift', `${-w}px`);
    track.style.setProperty('--dur', `${(w / SPEED).toFixed(1)}s`);
  };
  measure();
  new ResizeObserver(measure).observe(set);
  $$<HTMLImageElement>('img', set).forEach((img) => img.complete || img.addEventListener('load', measure, { once: true }));
});
