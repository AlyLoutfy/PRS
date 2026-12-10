// Pictures.
// - As on swissre.com/institute (10 Dec): each picture marked data-settle settles once, as it reaches the screen and
//   has arrived: it fades in and shrinks from 105 % to its size (global.css "pictures"). Until then its frame shows the
//   picture's main colour.
// - Phones and iPads (3 Dec, review): the title of a painting shows while a finger rests on it and a moment after, or
//   for a few seconds after a tap; scrolling across a picture does not show it (the browser cancels the touch).
import { $$, motion } from './dom';

if (motion) {
  const io = new IntersectionObserver((entries) => entries.forEach((en) => {
    if (!en.isIntersecting) return;
    io.unobserve(en.target);
    const show = () => en.target.classList.add('is-in');
    const img = en.target.querySelector('img');
    if (!img || img.complete) show();
    else {
      img.addEventListener('load', show, { once: true });
      img.addEventListener('error', show, { once: true });
    }
  }), { threshold: 0.15 });
  $$('[data-settle]').forEach((el) => io.observe(el));
}

$$('.pic').forEach((pic) => {
  if (!pic.querySelector('figcaption')) return;
  let showTimer = 0;
  let hideTimer = 0;
  const show = () => {
    $$('.pic.is-shown').forEach((other) => other !== pic && other.classList.remove('is-shown'));
    pic.classList.add('is-shown');
  };
  pic.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'touch') return;
    clearTimeout(hideTimer);
    showTimer = window.setTimeout(show, 150);
  });
  pic.addEventListener('pointerup', (e) => {
    if (e.pointerType !== 'touch') return;
    clearTimeout(showTimer);
    show();
    hideTimer = window.setTimeout(() => pic.classList.remove('is-shown'), 2500);
  });
  pic.addEventListener('pointercancel', () => { clearTimeout(showTimer); pic.classList.remove('is-shown'); });
});
