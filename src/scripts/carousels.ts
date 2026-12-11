// Rows that move sideways: the testimonials (by one quote, round and round), the other posts under a post (by one card)
// and the client logos (an endless slow scroll).
import { $, $$, reduced, swipe } from './dom';

/* ------------------------------------------------------------------ testimonials: move by one quote, round and round */
// The arrows move the row by one quote; the quote that leaves on one side comes back on the other (the arrows are green
// in the file, as ones that can always be pressed, 10 Dec, evening), so they also turn the quotes that fit on the
// screen (three on a desktop, two on an iPad, one on a phone); on touch screens a swipe does the same. While the row
// glides, a copy of the quote that comes back fills its place; then the quote itself takes it. Quotes outside the
// window are inert. With less motion the row changes at once.
$$('[data-quotes]').forEach((root) => {
  const track = $('[data-quotes-track]', root);
  const prev = $<HTMLButtonElement>('[data-quotes-prev]', root);
  const next = $<HTMLButtonElement>('[data-quotes-next]', root);
  if (!track || !prev || !next) return;
  const quotes = () => Array.from(track.children) as HTMLElement[];
  if (quotes().length < 2) return;
  const perView = () => {
    const w = (track.parentElement as HTMLElement).clientWidth;
    const item = quotes()[0].getBoundingClientRect().width || w;
    const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
    return Math.max(1, Math.round((w + gap) / (item + gap)));
  };
  const settle = () => {
    const n = perView();
    quotes().forEach((q, i) => q.toggleAttribute('inert', i >= n));
  };
  const place = (x: number, glide: boolean) => {
    track.style.transition = glide ? '' : 'none';
    track.style.transform = x ? `translateX(${x}px)` : '';
    if (!glide) void track.offsetWidth; // the jump is drawn before the next glide starts
  };
  let moving = false;
  const go = (dir: 1 | -1) => {
    if (moving) return;
    const list = quotes();
    const quote = dir > 0 ? list[0] : list[list.length - 1]; // the quote that comes back on the other side
    if (reduced) {
      if (dir > 0) track.append(quote); else track.prepend(quote);
      settle();
      return;
    }
    moving = true;
    const step = list[1].offsetLeft - list[0].offsetLeft;
    const copy = quote.cloneNode(true) as HTMLElement;
    copy.setAttribute('aria-hidden', 'true');
    copy.removeAttribute('inert');
    if (dir > 0) track.append(copy);
    else { track.prepend(copy); place(-step, false); }
    const end = () => {
      if (!moving) return;
      track.removeEventListener('transitionend', onEnd);
      copy.replaceWith(quote);
      place(0, false);
      track.style.transition = '';
      settle();
      moving = false;
    };
    const onEnd = (e: TransitionEvent) => { if (e.target === track && e.propertyName === 'transform') end(); };
    track.addEventListener('transitionend', onEnd);
    setTimeout(end, 800); // should the glide not end (a hidden row)
    requestAnimationFrame(() => place(dir > 0 ? -step : 0, true));
  };
  prev.addEventListener('click', () => go(-1));
  next.addEventListener('click', () => go(1));
  swipe(track.parentElement as HTMLElement, go);
  prev.disabled = next.disabled = false;
  new ResizeObserver(settle).observe(track.parentElement as HTMLElement);
  settle();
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
