// The back-to-top button (Figma "Moving Up"): it shows once the page has scrolled most of a window down, and takes the
// visitor back to the top, the keyboard's focus to the logo (which shows no ring, the client 12 Dec). (A news post's
// label of the minutes left to read, proposal 5.2.1, went in the client's answers of 11 Dec; the bar's reading line,
// 2.3.1, in the review of 10 Dec.)
import { $, reduced } from './dom';

const toTop = $<HTMLButtonElement>('[data-to-top]');
if (toTop) {
  let frame = 0;
  const update = () => { frame = 0; toTop.classList.toggle('is-on', scrollY > innerHeight * 0.8); };
  update();
  addEventListener('scroll', () => { frame ||= requestAnimationFrame(update); }, { passive: true });
  addEventListener('resize', update);
  toTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
    $('.bar__logo')?.focus({ preventScroll: true });
  });
}
