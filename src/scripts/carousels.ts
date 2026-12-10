// Rows that move sideways: the testimonials (by one quote), the other posts under a post (by one card) and the client
// logos (an endless slow scroll).
import { $, $$, reduced } from './dom';

/* ------------------------------------------------------------------ testimonials: move by one quote */
$$('[data-quotes]').forEach((root) => {
  const track = $('[data-quotes-track]', root);
  const prev = $<HTMLButtonElement>('[data-quotes-prev]', root);
  const next = $<HTMLButtonElement>('[data-quotes-next]', root);
  if (!track || !prev || !next) return;
  const items = Array.from(track.children) as HTMLElement[];
  let index = 0;
  const perView = () => {
    const w = (track.parentElement as HTMLElement).clientWidth;
    const item = items[0]?.getBoundingClientRect().width || w;
    const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
    return Math.max(1, Math.round((w + gap) / (item + gap)));
  };
  const update = () => {
    const max = Math.max(0, items.length - perView());
    index = Math.min(Math.max(index, 0), max);
    const x = items[index] ? items[index].offsetLeft - items[0].offsetLeft : 0;
    track.style.transform = `translateX(${-x}px)`;
    prev.disabled = index <= 0;
    next.disabled = index >= max;
    items.forEach((it, i) => it.toggleAttribute('inert', i < index || i >= index + perView()));
  };
  prev.addEventListener('click', () => { index--; update(); });
  next.addEventListener('click', () => { index++; update(); });
  new ResizeObserver(update).observe(track.parentElement as HTMLElement);
  update();
});

/* ------------------------------------------------------------------ other posts under a post: move by one card */
// The row scrolls natively (swipe, trackpad; cards snap to the edge), so every card can also be reached with Tab; the
// arrows scroll by one card and the space after it, and turn grey at the ends.
$$('[data-news-more]').forEach((root) => {
  const viewport = $('[data-news-more-viewport]', root);
  const prev = $<HTMLButtonElement>('[data-news-more-prev]', root);
  const next = $<HTMLButtonElement>('[data-news-more-next]', root);
  if (!viewport || !prev || !next) return;
  const step = () => {
    const tile = $('.news-tile', viewport);
    if (!tile) return viewport.clientWidth;
    return tile.getBoundingClientRect().width + (parseFloat(getComputedStyle(viewport).columnGap) || 0);
  };
  const update = () => {
    const max = viewport.scrollWidth - viewport.clientWidth;
    prev.disabled = viewport.scrollLeft <= 1;
    next.disabled = viewport.scrollLeft >= max - 1;
  };
  const go = (dir: number) => viewport.scrollBy({ left: dir * step(), behavior: reduced ? 'auto' : 'smooth' });
  prev.addEventListener('click', () => go(-1));
  next.addEventListener('click', () => go(1));
  let frame = 0;
  viewport.addEventListener('scroll', () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(update); }, { passive: true });
  new ResizeObserver(update).observe(viewport);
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
