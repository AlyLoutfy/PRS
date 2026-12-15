// The upcoming event (proposals A1.2 and M13, 10 Dec; the client's answers of 11 and 12 Dec).
// It leaves the site when it ends: a build after its end leaves it out (site.ts; the site is built every night), and
// until then this removes it from that moment on: the banner, the event card (the home page, PRS Academy, Lehrplan and
// the news page) and the menu's "Kommende Veranstaltung"; on the home page the newest posts take its place. (main.ts
// imports this first, before anything measures the page.)
// The banner comes in open from the left once the visitor starts scrolling down (on phones folded, as its small tab,
// which a tap opens: open, it covered a third of the screen; refinement C2, the client, 15 Dec) and moves away while
// the offices band or the footer is on screen (4 Dec); the keyboard reaches it at the end of the page, where it shows while it has the
// focus. The cross (or Escape) closes it for this event, and the browser remembers that: on the PRS Academy page it
// folds into the small tab, which opens it again; on every other page it leaves and does not come back.
import { $, $$ } from './dom';

const ended = $$('[data-event-end]').filter((el) => Date.now() >= Date.parse(el.dataset.eventEnd ?? ''));
ended.forEach((el) => el.remove());
// what shows while no event is on (the home page's newest posts) takes the place of the one that ended
if (ended.length) $$('[data-event-instead]').forEach((el) => { el.hidden = false; });

const CLOSED = 'prs-event-closed'; // the key of the event whose banner the visitor closed
const closedKey = (): string | null => {
  try { return localStorage.getItem(CLOSED); } catch { return null; } // storage blocked: it shows as on a first visit
};

const banner = $('[data-event-banner]');
const stays = !!banner?.hasAttribute('data-event-stay'); // the PRS Academy page keeps the small tab
const closed = !!banner && closedKey() === banner.dataset.eventKey;
if (banner && closed && !stays) banner.remove();
const tab = banner?.isConnected ? $<HTMLButtonElement>('[data-event-toggle]', banner) : null;
if (banner && tab) {
  banner.hidden = false;
  const toTop = $('[data-to-top]');
  let started = false; // the visitor has scrolled down
  let atFoot = false; // the offices band or the footer is on screen
  let gone = false; // closed here, on a page that does not keep the tab
  let open = !closed && !matchMedia('(max-width: 639px)').matches; // phones: folded first (C2)
  let tabW = 0;
  const OPEN_W = 314;
  // Where the banner would reach the back-to-top arrow (phones, in the longer languages), the arrow moves up above
  // the tab, 10 px clear; while the banner is open there, the arrow waits.
  const crowd = () => {
    if (!toTop) return;
    const w = Math.min(open ? OPEN_W : tabW, document.documentElement.clientWidth - 30);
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
  const update = () => banner.classList.toggle('is-in', started && !atFoot && !gone);
  // folded, the frame is as wide as the tab's content (and its two lines); opened, 314 px (global.css). Measured
  // folded, with the transitions held, so it can be measured while open too.
  const fit = () => {
    banner.classList.add('is-measuring');
    banner.classList.remove('is-open');
    tab.style.width = 'max-content';
    tabW = Math.ceil(tab.getBoundingClientRect().width) + 2;
    tab.style.width = '';
    banner.classList.toggle('is-open', open);
    void banner.offsetWidth; // in place before the transitions come back
    banner.classList.remove('is-measuring');
    banner.style.setProperty('--tab-w', `${tabW}px`);
    crowd();
  };
  setOpen(open);
  fit();
  document.fonts.addEventListener('loadingdone', fit);
  document.fonts.ready.then(fit);
  let resizing = 0;
  addEventListener('resize', () => { cancelAnimationFrame(resizing); resizing = requestAnimationFrame(fit); });
  const start = window.scrollY;
  const comeIn = () => {
    if (window.scrollY < start + 60 && window.scrollY < 120) return;
    removeEventListener('scroll', comeIn);
    started = true;
    update();
  };
  addEventListener('scroll', comeIn, { passive: true });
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
  const close = () => {
    try { localStorage.setItem(CLOSED, banner.dataset.eventKey ?? ''); } catch { /* blocked: closed on this page only */ }
    if (stays) return setOpen(false);
    gone = true;
    tab.blur(); // the frame stays while it has the focus
    update(); // it moves away to the left (global.css), then leaves the page
    setTimeout(() => banner.remove(), 600);
  };
  tab.addEventListener('click', () => (open ? close() : setOpen(true)));
  banner.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || !open) return;
    close();
    if (stays) tab.focus();
  });
}
