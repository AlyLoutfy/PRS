// Picture captions on phones and iPads (3 Dec, review): the title of a painting, or of a photo beside a text (12 Dec),
// shows while a finger rests on it and a moment after, or for a few seconds after a tap; scrolling across a picture
// does not show it (the browser cancels the touch). (How the big pictures come in: motion.ts.)
import { $$ } from './dom';

$$('.pic, .photo').forEach((pic) => {
  if (!pic.querySelector('figcaption')) return;
  let showTimer = 0;
  let hideTimer = 0;
  const show = () => {
    $$('.is-shown:is(.pic, .photo)').forEach((other) => other !== pic && other.classList.remove('is-shown'));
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
