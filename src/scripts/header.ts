// The bar (Header.astro): it stays at the top of the window (the client, 10 Dec). From it open, one at a time:
// - desktop: the drop-downs of Expertise and Über uns, small boxes under their names (the client, 10 Dec, evening). With
//   a mouse they open on hover and a click goes to the page, as on enSoie; a tap or Enter opens a box, a second one goes
//   to the page. The language box is a <details> beside them.
// - iPads and phones: the menu, under the bar, with the page behind dimmed.
// - everywhere: the search (search.ts), from the magnifier (proposal 2.1.1; its key Ctrl K / ⌘ K went on 11 Dec).
// - everywhere: the guest area's panel (GuestPanel.astro, guest-panel.ts), from the person icon: the search's
//   variation with a password, opening and closing as it does (the client, 16 Dec; at the right edge, over the bar,
//   15 to 16 Dec). The icon again, its cross, Escape or a click on the page closes it and the focus goes back to the
//   icon (or, from the menu, to the menu button, which is its cross meanwhile on iPads and phones, as for the search).
// In the boxes and the menu, the chevron after "PRS Academy" shows and hides its links; they are hidden whenever a box
// or the menu opens (the client: only a press on the chevron shows them).
import { $, $$, desk, phone } from './dom';
import { initSearch } from './search';
import { initGuestPanel } from './guest-panel';

const header = $('[data-header]');
const scrim = $('[data-scrim]');
const menuBtn = $<HTMLButtonElement>('[data-menu-toggle]');
const searchBtn = $<HTMLButtonElement>('[data-search-toggle]');
const menuPanel = $('[data-menu]');
const langMenu = $<HTMLDetailsElement>('[data-lang-menu]');
const drops = $$('[data-drop]');
const search = initSearch();
const guest = initGuestPanel();
const guestOpeners = $$<HTMLAnchorElement>('[data-guest-opener]');
const guestClose = $<HTMLButtonElement>('[data-guest-close]');
let guestOpener: HTMLElement | null = null;

let lastPointer = '';
document.addEventListener('pointerdown', (e) => { lastPointer = e.pointerType; }, true);

/** closes the sub-links of every chevron within `root` */
function foldAll(root: ParentNode | null) {
  if (root) $$('[data-links-more]', root).forEach((b) => b.setAttribute('aria-expanded', 'false'));
}
$$<HTMLButtonElement>('[data-links-more]').forEach((b) => b.addEventListener('click', () => {
  b.setAttribute('aria-expanded', String(b.getAttribute('aria-expanded') !== 'true'));
}));

/* ------------------------------------------------------------------ iPads and phones: the menu; the search */
type Panel = 'menu' | 'search' | 'guest' | null;
let panel: Panel = null;

function setPanel(next: Panel) {
  if (!header) return;
  if (next) { closeLang(); setDrop(null); }
  if (next !== 'menu') foldAll(menuPanel);
  if (panel === 'guest' && next !== 'guest') guest?.closed();
  panel = next;
  header.classList.toggle('is-open', next === 'menu');
  header.classList.toggle('is-search', next === 'search');
  header.classList.toggle('is-guest', next === 'guest');
  scrim?.classList.toggle('is-on', next !== null);
  for (const [btn, key] of [[menuBtn, 'menu'], [searchBtn, 'search']] as const) {
    if (!btn) continue;
    const open = next === key;
    btn.setAttribute('aria-expanded', String(open));
    btn.setAttribute('aria-label', (open ? btn.dataset.labelClose : btn.dataset.labelOpen) ?? '');
  }
  guestOpeners.forEach((a) => a.setAttribute('aria-expanded', String(next === 'guest')));
  // iPads and phones (Figma "iPhone Search", 3 Dec): while the search is open, the menu button is a cross that closes
  // it; the guest panel's too (16 Dec)
  if (menuBtn) {
    menuBtn.setAttribute('aria-controls', next === 'search' ? 'search' : next === 'guest' ? 'guest-panel' : 'menu');
    if (next === 'search' || next === 'guest') {
      menuBtn.setAttribute('aria-expanded', 'true');
      menuBtn.setAttribute('aria-label', (next === 'search' ? searchBtn?.dataset.labelClose : guestClose?.getAttribute('aria-label')) ?? '');
    }
  }
  // the page stays still under a phone's menu, search or guest panel
  document.documentElement.style.overflow = next && phone.matches ? 'hidden' : '';
  // the panels cover the dimmed page: it is out of reach for the keyboard and screen readers meanwhile (the bar stays)
  for (const el of Array.from(document.body.children)) {
    if (el !== header && el !== scrim && el instanceof HTMLElement && el.tagName !== 'SCRIPT') el.inert = next !== null;
  }
  if (next === 'search') search?.opened();
  if (next === 'guest') guest?.opened();
}
/** closes what is open and gives the focus back to what opened it */
function closePanel() {
  const was = panel;
  if (!was) return;
  setPanel(null);
  (was === 'menu' ? menuBtn : was === 'search' ? searchBtn : guestOpener)?.focus();
}

// turning an iPad (menu button ↔ desktop bar) closes whatever is open, which the other layout shows differently
for (const mq of [desk, phone]) mq.addEventListener('change', () => { setPanel(null); setDrop(null); closeLang(); });
menuBtn?.addEventListener('click', () => {
  const was = panel;
  setPanel(panel ? null : 'menu'); // an open search or guest panel is closed by it (the button shows the cross then)
  if (was === 'search') searchBtn?.focus();
});
searchBtn?.addEventListener('click', () => setPanel(panel === 'search' ? null : 'search'));
$('[data-search-close]')?.addEventListener('click', () => { setPanel(null); searchBtn?.focus(); });
scrim?.addEventListener('click', () => (panel === 'guest' ? closePanel() : setPanel(null)));
// the person icon: the guest panel (closed again by the icon, as the magnifier closes the search), unless the area
// was opened in this visit (or cannot be): then its page
guestOpeners.forEach((a) => a.addEventListener('click', (e) => {
  if (!guest?.wanted()) return;
  e.preventDefault();
  if (panel === 'guest') { closePanel(); return; }
  guestOpener = a.closest('[data-menu]') ? menuBtn : a; // the menu closes: its button takes the focus back
  setPanel('guest');
}));
guestClose?.addEventListener('click', closePanel);
// links to a part of the page you are on close the menu and the boxes (not the person icon that opened the guest panel)
$$<HTMLAnchorElement>('.menu a, .drop__box a').forEach((a) => a.addEventListener('click', (e) => {
  if (e.defaultPrevented) return;
  setPanel(null);
  setDrop(null);
}));

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if (langMenu?.open) { closeLang(true); return; }
    if (openDrop) { const name = nameOf(openDrop); setDrop(null); name?.focus(); return; }
    closePanel();
  }
});

/* ------------------------------------------------------------------ desktop: a box per section */
let openDrop: HTMLElement | null = null;
let byHover = false; // the open box was opened by pointing at its name
let openTimer = 0;
let closeTimer = 0;
const nameOf = (drop: HTMLElement) => $<HTMLAnchorElement>('[data-drop-name]', drop);

/** opens one section's box (none: null), closing the other and whatever else is open */
function setDrop(drop: HTMLElement | null, hover = false) {
  clearTimeout(openTimer);
  clearTimeout(closeTimer);
  if (drop === openDrop) { byHover &&= hover; return; }
  if (drop) { closeLang(); if (panel) setPanel(null); }
  if (openDrop) { nameOf(openDrop)?.setAttribute('aria-expanded', 'false'); foldAll(openDrop); }
  openDrop = drop;
  byHover = hover;
  if (drop) nameOf(drop)?.setAttribute('aria-expanded', 'true');
}

drops.forEach((drop) => {
  const name = nameOf(drop);
  name?.addEventListener('click', (e) => {
    if (!desk.matches) return;
    if (e.detail > 0 && lastPointer === 'mouse') return; // a mouse click: the page (the box opened on hover)
    if (openDrop === drop && !byHover) return; // a second tap or Enter: the page
    e.preventDefault();
    setDrop(drop);
  });
  // hover: open after a short rest on the name (passing over the bar does not flash it open); switch at once
  drop.addEventListener('pointerenter', (e) => {
    if (e.pointerType !== 'mouse' || !desk.matches || panel === 'search' || panel === 'guest') return;
    clearTimeout(closeTimer);
    if (openDrop === drop) return;
    clearTimeout(openTimer);
    if (openDrop) setDrop(drop, true);
    else openTimer = window.setTimeout(() => setDrop(drop, true), 120);
  });
  // leaving the name and its box: a hover-opened box closes unless the pointer comes back within a moment (or the
  // keyboard has moved into it)
  drop.addEventListener('pointerleave', (e) => {
    if (e.pointerType !== 'mouse') return;
    clearTimeout(openTimer);
    if (openDrop !== drop || !byHover) return;
    closeTimer = window.setTimeout(() => {
      if (openDrop === drop && byHover && !$(':focus-visible', drop)) setDrop(null);
    }, 300);
  });
  // the keyboard moving on past the box closes it (a click elsewhere does too, below)
  drop.addEventListener('focusout', (e) => {
    const to = e.relatedTarget as Node | null;
    if (openDrop === drop && to && !drop.contains(to)) setDrop(null);
  });
});
document.addEventListener('click', (e) => {
  if (openDrop && !openDrop.contains(e.target as Node)) setDrop(null);
});

/* ------------------------------------------------------------------ desktop: the language box */
// A <details>, so it opens without JavaScript too; one thing open at a time; a click elsewhere, Escape or the focus
// leaving it closes it.
function closeLang(focus = false) {
  if (!langMenu?.open) return;
  langMenu.open = false;
  if (focus) langMenu.querySelector('summary')?.focus();
}
if (langMenu) {
  langMenu.addEventListener('toggle', () => { if (langMenu.open) { setDrop(null); if (panel) setPanel(null); } });
  langMenu.addEventListener('focusout', (e) => { if (!langMenu.contains(e.relatedTarget as Node | null)) closeLang(); });
  document.addEventListener('click', (e) => { if (!langMenu.contains(e.target as Node)) closeLang(); });
}
