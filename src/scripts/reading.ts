// Where the visitor is on the page.
// - On a news post (proposal 5.2.1, 10 Dec), while the visitor scrolls through its text, a small label under the bar
//   says how many minutes are left ("Gelesen" at the end); it fades once the scrolling stops, so it never covers the
//   text being read. The whole reading time stands under the date (NewsArticle.astro). (The bar's hairline filled
//   with green as a page was read, proposal 2.3.1, until the client's review of 10 Dec.)
// - The back-to-top button (Figma "Moving Up") once the page has scrolled most of a window down.
import { $, reduced } from './dom';

const text = $('[data-read]');
const left = $('[data-read-left]');
const toTop = $<HTMLButtonElement>('[data-to-top]');

// where reading the post begins and ends: from the text's top reaching the bar to its end reaching the bottom of the
// window
let start = 0;
let end = 1;
function measure() {
  if (!text) return;
  const bar = $('.bar')?.getBoundingClientRect().height ?? 0;
  const r = text.getBoundingClientRect();
  start = r.top + scrollY - bar;
  end = Math.max(start + 1, r.bottom + scrollY - innerHeight);
}

let leftTimer = 0;
let frame = 0;
function update(scrolled: boolean) {
  frame = 0;
  if (left && scrolled) {
    const p = Math.min(1, Math.max(0, (scrollY - start) / (end - start)));
    const minutes = Number(left.dataset.minutes);
    const done = p > 0.985;
    left.textContent = done ? left.dataset.done ?? '' : (left.dataset.left ?? '').replace('{n}', String(Math.max(1, Math.ceil((1 - p) * minutes))));
    left.classList.toggle('is-done', done);
    left.classList.toggle('is-on', p > 0 && scrollY > start);
    clearTimeout(leftTimer);
    leftTimer = window.setTimeout(() => left.classList.remove('is-on'), 1500);
  }
  toTop?.classList.toggle('is-on', scrollY > innerHeight * 0.8);
}

measure();
update(false);
addEventListener('scroll', () => { frame ||= requestAnimationFrame(() => update(true)); }, { passive: true });
// the page grows as pictures and fonts arrive; a phone's window grows as its address bar hides
const remeasure = () => { measure(); update(false); };
if (text) new ResizeObserver(remeasure).observe(document.body);
addEventListener('resize', remeasure);

toTop?.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
  $('.bar__logo')?.focus({ preventScroll: true });
});
