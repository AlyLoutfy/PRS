// The bar (Header.astro): it stays at the top of the window (the client, 10 Dec), and from it open the menu, the search
// and the language list, one at a time; the page behind is dimmed meanwhile.
// - Desktop (2 Dec): Expertise and Über uns in the bar each open their own panel; the open one is green. With a mouse
//   they open on hover and a click goes to the page, as on enSoie; keyboard and touch screens open them with a press.
// - iPads: the menu button unrolls both sections under the bar.
// - Phones (proposal 2.2.5, 10 Dec): the menu rises from the bottom of the screen as a sheet, within reach of the thumb.
//   Each section opens and closes with a tap on its name (the one of the current page is open); the handle, or
//   dragging it down, closes the sheet.
// - The search (search.ts) opens from the bar's magnifier or, anywhere, with Ctrl K / ⌘ K (proposal 2.1.1).
import { $, $$, desk, phone } from './dom';
import { initSearch } from './search';

const header = $('[data-header]');
const scrim = $('[data-scrim]');
const menuBtn = $<HTMLButtonElement>('[data-menu-toggle]');
const searchBtn = $<HTMLButtonElement>('[data-search-toggle]');
const menuPanel = $('[data-menu]');
const langMenu = $<HTMLDetailsElement>('[data-lang-menu]');
const sectionLinks = $$<HTMLAnchorElement>('[data-section-toggle]');
const search = initSearch();

type Panel = 'menu' | 'search' | null;
let panel: Panel = null;
let byHover = false; // the desktop panel was opened by pointing at its name
let lastPointer = '';
document.addEventListener('pointerdown', (e) => { lastPointer = e.pointerType; }, true);

function setPanel(next: Panel) {
  if (!header) return;
  if (next) closeLang();
  if (next !== 'menu') byHover = false;
  panel = next;
  header.classList.toggle('is-open', next === 'menu');
  header.classList.toggle('is-search', next === 'search');
  scrim?.classList.toggle('is-on', next !== null);
  for (const [btn, key] of [[menuBtn, 'menu'], [searchBtn, 'search']] as const) {
    if (!btn) continue;
    const open = next === key;
    btn.setAttribute('aria-expanded', String(open));
    btn.setAttribute('aria-label', (open ? btn.dataset.labelClose : btn.dataset.labelOpen) ?? '');
  }
  // iPads and phones (Figma "iPhone Search", 3 Dec): while the search is open, the menu button is a cross that closes it
  if (menuBtn) {
    menuBtn.setAttribute('aria-controls', next === 'search' ? 'search' : 'menu');
    if (next === 'search') {
      menuBtn.setAttribute('aria-expanded', 'true');
      menuBtn.setAttribute('aria-label', searchBtn?.dataset.labelClose ?? '');
    }
  }
  for (const a of sectionLinks) a.setAttribute('aria-expanded', String(next === 'menu' && desk.matches && header.dataset.section === a.dataset.sectionToggle));
  if (next === 'menu' && phone.matches) openFold($('[data-current] [data-menu-fold]', menuPanel ?? undefined));
  if (next !== 'menu') resetSheet();
  // the page stays still under a phone's menu or search
  document.documentElement.style.overflow = next && phone.matches ? 'hidden' : '';
  // the search, and the menu on iPads and phones, cover the dimmed page: it is out of reach for the keyboard and
  // screen readers meanwhile (the desktop drop-down is a plain disclosure under its link)
  const modal = next === 'search' || (next === 'menu' && !desk.matches);
  for (const el of Array.from(document.body.children)) {
    if (el !== header && el !== scrim && el instanceof HTMLElement && el.tagName !== 'SCRIPT') el.inert = modal;
  }
  if (next === 'search') search?.opened();
}

// turning an iPad (menu button ↔ desktop bar) closes an open panel, which the other layout shows differently
desk.addEventListener('change', () => { if (panel) setPanel(null); });
phone.addEventListener('change', () => { if (panel) setPanel(null); });
menuBtn?.addEventListener('click', () => {
  byHover = false;
  const was = panel;
  setPanel(panel ? null : 'menu'); // an open search is closed by it (the button shows the cross then)
  if (was === 'search') searchBtn?.focus();
});
searchBtn?.addEventListener('click', () => setPanel(panel === 'search' ? null : 'search'));
$('[data-search-close]')?.addEventListener('click', () => { setPanel(null); searchBtn?.focus(); });
scrim?.addEventListener('click', () => setPanel(null));
// links to a part of the page you are on close the menu
$$<HTMLAnchorElement>('.menu a').forEach((a) => a.addEventListener('click', () => setPanel(null)));

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && langMenu?.open) {
    closeLang(true);
    return;
  }
  if (e.key === 'Escape' && panel) {
    const was = panel;
    setPanel(null);
    (was === 'menu' ? (desk.matches ? sectionLink() : null) ?? menuBtn : searchBtn)?.focus();
  }
  // the search from anywhere; pressed again while it is open, it closes
  if (String(e.key).toLowerCase() === 'k' && (e.metaKey || e.ctrlKey) && !e.altKey) {
    e.preventDefault();
    setPanel(panel === 'search' ? null : 'search');
    if (panel === null) searchBtn?.focus();
  }
});

/* ------------------------------------------------------------------ desktop: a panel per section */
const sectionLink = () => $<HTMLElement>(`[data-section-toggle="${header?.dataset.section}"]`);
let openTimer = 0;
let closeTimer = 0;
sectionLinks.forEach((a) => {
  a.setAttribute('aria-controls', 'menu');
  a.setAttribute('aria-expanded', 'false');
  a.addEventListener('click', (e) => {
    if (!header || !desk.matches) return;
    if (e.detail > 0 && lastPointer === 'mouse') return; // a mouse click: the page (the links opened on hover)
    e.preventDefault();
    const s = a.dataset.sectionToggle!;
    const same = panel === 'menu' && header.dataset.section === s;
    header.dataset.section = s;
    byHover = false;
    setPanel(same ? null : 'menu');
  });
  // hover: open after a short rest on the name (passing over the bar does not flash it open); switch at once
  a.addEventListener('pointerenter', (e) => {
    if (e.pointerType !== 'mouse' || !header || !desk.matches || panel === 'search') return;
    clearTimeout(closeTimer);
    clearTimeout(openTimer);
    const open = () => {
      header.dataset.section = a.dataset.sectionToggle!;
      if (panel !== 'menu') byHover = true;
      setPanel('menu');
    };
    if (panel === 'menu') open();
    else openTimer = window.setTimeout(open, 120);
  });
  a.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') leave(); });
});
/** the pointer left the name or the links: close a hover-opened panel unless it comes back within a moment */
function leave() {
  clearTimeout(openTimer);
  clearTimeout(closeTimer);
  if (!byHover || panel !== 'menu') return;
  closeTimer = window.setTimeout(() => {
    if (panel === 'menu' && byHover && !menuPanel?.contains(document.activeElement)) setPanel(null);
  }, 300);
}
menuPanel?.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') clearTimeout(closeTimer); });
menuPanel?.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse' && desk.matches) leave(); });

/* ------------------------------------------------------------------ phones: the sheet */
const folds = $$<HTMLButtonElement>('[data-menu-acc]');
/** opens one section of the sheet (none: null) and closes the other */
function openFold(fold: HTMLElement | null) {
  folds.forEach((b) => b.setAttribute('aria-expanded', String(b.nextElementSibling === fold)));
}
folds.forEach((b) => b.addEventListener('click', () => {
  const open = b.getAttribute('aria-expanded') === 'true';
  openFold(open ? null : (b.nextElementSibling as HTMLElement));
}));

// The handle: a tap closes the sheet; dragged down, the sheet follows the finger and closes once it has gone a quarter
// of its height (or was flicked), else it springs back.
const grab = $<HTMLButtonElement>('[data-menu-grab]');
let drag: { y: number; t: number; d: number; v: number } | null = null;
let dragged = false;
function resetSheet() {
  drag = null;
  menuPanel?.style.removeProperty('translate');
  menuPanel?.style.removeProperty('transition');
}
grab?.addEventListener('click', () => {
  if (dragged) { dragged = false; return; }
  setPanel(null);
  menuBtn?.focus();
});
grab?.addEventListener('pointerdown', (e) => {
  if (!menuPanel || panel !== 'menu' || e.button > 0) return;
  grab.setPointerCapture(e.pointerId);
  drag = { y: e.clientY, t: e.timeStamp, d: 0, v: 0 };
  dragged = false;
  menuPanel.style.transition = 'none';
});
grab?.addEventListener('pointermove', (e) => {
  if (!drag || !menuPanel) return;
  const d = Math.max(0, e.clientY - drag.y);
  const dt = e.timeStamp - drag.t;
  if (dt > 0) drag.v = (d - drag.d) / dt;
  drag.d = d;
  drag.t = e.timeStamp;
  if (d > 4) dragged = true;
  menuPanel.style.translate = `0 ${d}px`;
});
const release = () => {
  if (!drag || !menuPanel) return;
  const { d, v } = drag;
  drag = null;
  menuPanel.style.removeProperty('transition');
  if (!dragged) { menuPanel.style.removeProperty('translate'); return; }
  if (d > menuPanel.offsetHeight / 4 || v > 0.6) {
    setPanel(null);
    menuBtn?.focus();
  } else menuPanel.style.removeProperty('translate');
};
grab?.addEventListener('pointerup', release);
grab?.addEventListener('pointercancel', release);

/* ------------------------------------------------------------------ the language list */
// Desktop and phones: a <details>, so it opens without JavaScript too; one thing open at a time; a click elsewhere,
// Escape or the focus leaving it closes it.
function closeLang(focus = false) {
  if (!langMenu?.open) return;
  langMenu.open = false;
  if (focus) langMenu.querySelector('summary')?.focus();
}
if (langMenu) {
  langMenu.addEventListener('toggle', () => { if (langMenu.open && panel) setPanel(null); });
  langMenu.addEventListener('focusout', (e) => { if (!langMenu.contains(e.relatedTarget as Node | null)) closeLang(); });
  document.addEventListener('click', (e) => { if (!langMenu.contains(e.target as Node)) closeLang(); });
}
