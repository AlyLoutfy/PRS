// The upcoming event (proposals A1.2 and M13, 10 Dec).
// It leaves the site when it ends: a build after its end leaves it out (site.ts; the site is built every night), and
// until then this removes it from that moment on: the tab, the event card (PRS Academy, Lehrplan), the home page's
// event tile, whose place the third post takes, and the menu's "Veranstaltung", whose chevron on "Aktuelles" goes with
// it. (main.ts imports this first, before anything measures the page.)
// The tab unfolds from the left once the visitor starts scrolling down and folds away while the offices band or the
// footer is on screen (4 Dec); the keyboard reaches it at the end of the page, where it shows while it has the focus.
// A click on the tab opens the card (M13) and closes it again; Escape closes it too.
import { $, $$ } from './dom';

const gone = $$('[data-event-end]').filter((el) => Date.now() >= Date.parse(el.dataset.eventEnd ?? ''));
for (const el of gone) {
  const before = el.previousElementSibling;
  el.remove();
  if (before?.matches('.menu__links li') && !before.nextElementSibling?.matches('.menu__sub')) $('.menu__caret', before)?.remove();
}
if (gone.length) $$('[data-event-spare]').forEach((el) => { el.hidden = false; });

const banner = $('[data-event-banner]');
const tab = banner && $<HTMLButtonElement>('[data-event-toggle]', banner);
if (banner && tab) {
  banner.hidden = false;
  const toTop = $('[data-to-top]');
  let started = false; // the visitor has scrolled down
  let atFoot = false; // the offices band or the footer is on screen
  let open = false;
  let tabW = 0;
  // Where the tab would reach the back-to-top arrow (phones, in the longer languages), the arrow moves up above it,
  // 10 px clear; while the card is open there, the arrow waits.
  const crowd = () => {
    if (!toTop) return;
    const w = Math.min(open ? Math.max(351, tabW) : tabW, document.documentElement.clientWidth - 30);
    const crowded = banner.getBoundingClientRect().left + w + 10 > toTop.getBoundingClientRect().left;
    banner.classList.toggle('is-crowded', crowded);
    // the tab's top edge (its frame included) above the bottom of the window, and 10 px more
    const clear = innerHeight - banner.getBoundingClientRect().bottom + tab.offsetHeight + 2 + 10;
    const lift = crowded ? Math.max(0, Math.ceil(clear - parseFloat(getComputedStyle(toTop).bottom))) : 0;
    toTop.style.setProperty('--tab-lift', `${-lift}px`);
  };
  const setOpen = (on: boolean) => {
    open = on;
    banner.classList.toggle('is-open', on);
    tab.setAttribute('aria-expanded', String(on));
    crowd();
  };
  const update = () => {
    const shown = started && !atFoot;
    if (!shown && open && !banner.matches(':has(:focus-visible)')) setOpen(false); // it goes away closed
    banner.classList.toggle('is-in', shown);
  };
  // folded, the frame is as wide as the tab's content (and its two lines); opened, at least the card's 351 px
  const fit = () => {
    tab.style.width = 'max-content';
    tabW = Math.ceil(tab.getBoundingClientRect().width) + 2;
    tab.style.width = '';
    banner.style.setProperty('--tab-w', `${tabW}px`);
    crowd();
  };
  fit();
  document.fonts.addEventListener('loadingdone', fit);
  document.fonts.ready.then(fit);
  let resizing = 0;
  addEventListener('resize', () => { cancelAnimationFrame(resizing); resizing = requestAnimationFrame(fit); });
  const start = window.scrollY;
  const unfold = () => {
    if (window.scrollY < start + 60 && window.scrollY < 120) return;
    removeEventListener('scroll', unfold);
    started = true;
    update();
  };
  addEventListener('scroll', unfold, { passive: true });
  if (start > 120) requestAnimationFrame(() => { started = true; update(); }); // the page opened further down
  const foot = $$('.offices, .footer');
  if (foot.length) {
    const onScreen = new Set<Element>();
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => (en.isIntersecting ? onScreen.add(en.target) : onScreen.delete(en.target)));
      atFoot = onScreen.size > 0;
      update();
    });
    foot.forEach((el) => io.observe(el));
  }
  tab.addEventListener('click', () => setOpen(!open));
  banner.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || !open) return;
    setOpen(false);
    tab.focus();
  });
}
