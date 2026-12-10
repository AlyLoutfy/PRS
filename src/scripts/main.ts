// The site's behaviour: menu and search panels, hero rotation, testimonial arrows, the row of other posts under a news post,
// client-logo marquee, count-up figures, back-to-top button, the service illustrations and the event banner. (The two
// home photos drift with the scroll in CSS: global.css, "photo".)
import { esc } from '../lib/html';
import { groupDigits } from '../lib/format';
import type { SearchItem } from '../lib/search';

const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = <T extends Element = HTMLElement>(s: string, el: ParentNode = document) => el.querySelector<T>(s);
const $$ = <T extends Element = HTMLElement>(s: string, el: ParentNode = document) => Array.from(el.querySelectorAll<T>(s));

/* ------------------------------------------------------------------ menu + search */
const header = $('[data-header]');
const scrim = $('[data-scrim]');
const menuBtn = $<HTMLButtonElement>('[data-menu-toggle]');
const searchBtn = $<HTMLButtonElement>('[data-search-toggle]');
const searchInput = $<HTMLInputElement>('[data-search-input]');
let panel: 'menu' | 'search' | null = null;
// desktop (2 Dec): Expertise and Über uns in the bar each open their own links; the open one is green. With a mouse
// they open on hover and a click goes to the page, as on enSoie (2 Dec, evening); keyboard and touch screens open
// them with a press.
const desk = matchMedia('(min-width: 1100px)');
const sectionLinks = $$<HTMLAnchorElement>('[data-section-toggle]');
const menuPanel = $('[data-menu]');
const langMenu = $<HTMLDetailsElement>('[data-lang-menu]');
let lastPointer = '';
document.addEventListener('pointerdown', (e) => { lastPointer = e.pointerType; }, true);
let byHover = false;
let openTimer = 0;
let closeTimer = 0;

function setPanel(next: 'menu' | 'search' | null) {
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
  document.documentElement.style.overflow = next && matchMedia('(max-width: 639px)').matches ? 'hidden' : '';
  // the search, and the menu on iPads and phones, cover the dimmed page: it is out of reach for the keyboard and
  // screen readers meanwhile (the desktop drop-down is a plain disclosure under its link)
  const modal = next === 'search' || (next === 'menu' && !desk.matches);
  for (const el of Array.from(document.body.children)) {
    if (el !== header && el !== scrim && el instanceof HTMLElement && el.tagName !== 'SCRIPT') el.inert = modal;
  }
  if (next === 'search') setTimeout(() => searchInput?.focus(), 60);
}
// turning an iPad (menu button ↔ desktop bar) closes an open panel, which the other layout shows differently
desk.addEventListener('change', () => { if (panel) setPanel(null); });
menuBtn?.addEventListener('click', () => {
  byHover = false;
  const was = panel;
  setPanel(panel ? null : 'menu'); // an open search is closed by it (the button shows the cross then)
  if (was === 'search') searchBtn?.focus();
});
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
const sectionLink = () => $<HTMLElement>(`[data-section-toggle="${header?.dataset.section}"]`);
searchBtn?.addEventListener('click', () => setPanel(panel === 'search' ? null : 'search'));
// the cross at the end of the search bar
$('[data-search-close]')?.addEventListener('click', () => { setPanel(null); searchBtn?.focus(); });
scrim?.addEventListener('click', () => setPanel(null));

/* the language list of desktop and phones (a <details>, so it opens without JavaScript too): one thing open at a time;
   a click elsewhere, Escape or the focus leaving it closes it */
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
  if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
    e.preventDefault();
    setPanel('search');
  }
});
// links to a section of the current page close the menu
$$<HTMLAnchorElement>('.menu a').forEach((a) => a.addEventListener('click', () => setPanel(null)));

/* search (rebuilt 3 Dec, review): the whole site — pages and their sections, topics, people — from /<lang>/search.json,
   loaded when the search first opens. Each word may be the start or part of a word on the site; umlauts may be
   written as ae/oe/ue, endings (plural, cases) are ignored, a small typo in a longer word is forgiven. Results that
   contain every word come first; if none does, those with most of the words are shown. For screen readers the field is
   a combobox: the results are a list of options, the arrows move through them while the focus stays in the field, and
   their number is announced. */
type Prepared = { it: SearchItem; t: string; d: string; words: string[] };
type SearchMeta = { groups: Record<SearchItem['g'], string>; empty: string; count: [one: string, many: string]; quotes: [string, string]; src: string };
const searchIndex = $('[data-search-index]');
const results = $('[data-search-results]');
const status = $('[data-search-status]');
const meta: SearchMeta | null = searchIndex ? JSON.parse(searchIndex.textContent || 'null') : null;
const norm = (s: string) =>
  s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ß/g, 'ss').replace(/ae/g, 'a').replace(/oe/g, 'o').replace(/ue/g, 'u');
let index: Prepared[] | null = null;
let loading: Promise<void> | null = null;
// a failed request leaves the index unloaded, so the next search tries again
const loadIndex = () =>
  (loading ??= fetch(meta!.src)
    .then((r) => {
      if (!r.ok) throw new Error(`search.json: ${r.status}`);
      return r.json();
    })
    .then((items: SearchItem[]) => {
      index = items.map((it) => {
        const t = norm(it.t);
        const d = norm(`${it.d} ${it.m ?? ''}`);
        return { it, t, d, words: [...new Set(`${t} ${d}`.split(/[^a-z0-9+]+/).filter((w) => w.length > 2))] };
      });
    })
    .catch(() => { loading = null; }));
/** at most `max` edits apart (insert, delete, replace), comparing `w` with the start of `v` when that is longer */
function near(w: string, v: string, max: number) {
  const b = v.length > w.length + max ? v.slice(0, w.length + max) : v;
  if (Math.abs(w.length - b.length) > max) return false;
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= w.length; i++) {
    const cur = [i];
    let best = i;
    for (let j = 1; j <= b.length; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (w[i - 1] === b[j - 1] ? 0 : 1));
      best = Math.min(best, cur[j]);
    }
    if (best > max) return false;
    prev = cur;
  }
  // a prefix of v may match too (the visitor is still typing)
  return Math.min(...prev.slice(Math.max(0, w.length - max))) <= max;
}
const stem = (w: string) => (w.length >= 6 ? w.replace(/(ern|en|er|es|em|n|e|s)$/, '') : w);
function wordScore(w: string, p: Prepared): number {
  if (p.t.startsWith(w)) return 8;
  if (p.t.split(/[^a-z0-9+]+/).some((x) => x.startsWith(w))) return 6;
  if (p.t.includes(w)) return 4;
  if (p.words.some((x) => x.startsWith(w))) return 2;
  if (p.d.includes(w)) return 1;
  const s = stem(w);
  if (s !== w && (p.t.includes(s) || p.d.includes(s))) return 1;
  if (w.length >= 5 && p.words.some((x) => near(w, x, w.length >= 9 ? 2 : 1))) return 0.5;
  return 0;
}
const GROUPS: SearchItem['g'][] = ['pages', 'news', 'courses', 'people'];
let active = -1;
function find(words: string[]): SearchItem[] {
  const scored = index!
    .map((p) => {
      const scores = words.map((w) => wordScore(w, p));
      return { it: p.it, found: scores.filter((s) => s > 0).length, score: scores.reduce((a, b) => a + b, 0) };
    })
    .filter((x) => x.found > 0);
  const all = scored.filter((x) => x.found === words.length);
  const best = Math.max(0, ...scored.map((x) => x.found));
  return (all.length ? all : scored.filter((x) => x.found === best))
    .sort((a, b) => b.score - a.score)
    .slice(0, 12)
    .map((x) => x.it);
}
async function runSearch(q: string) {
  if (!results || !meta || !searchInput) return;
  const words = norm(q).split(/[^a-z0-9+]+/).filter((w) => w.length > 1);
  if (words.length && !index) {
    await loadIndex();
    if (searchInput.value !== q) return; // typed on meanwhile: that search shows its results
  }
  const searched = words.length > 0 && index !== null;
  const hits = searched ? find(words) : [];
  const [open, close] = meta.quotes;
  const empty = `${meta.empty} ${open}${q.trim()}${close}`;
  let n = 0;
  results.innerHTML = hits.length
    ? GROUPS.filter((g) => hits.some((h) => h.g === g))
        .map((g) => `<div class="search__group" role="group" aria-labelledby="search-${g}"><p id="search-${g}">${esc(meta.groups[g])}</p>${hits
          .filter((h) => h.g === g)
          .map((h) => `<a class="search__item" id="search-hit-${n++}" role="option" aria-selected="false" href="${esc(h.u)}" tabindex="-1">${esc(h.t)}${h.m ? `<small>${esc(h.m)}</small>` : ''}</a>`)
          .join('')}</div>`)
        .join('')
    : searched ? `<p class="search__empty">${esc(empty)}</p>` : '';
  if (hits.length) {
    results.setAttribute('role', 'listbox');
    results.setAttribute('aria-labelledby', 'search-label');
  } else {
    results.removeAttribute('role');
    results.removeAttribute('aria-labelledby');
  }
  searchInput.setAttribute('aria-expanded', String(hits.length > 0));
  searchInput.removeAttribute('aria-activedescendant');
  active = -1;
  if (status) status.textContent = !searched ? '' : !hits.length ? empty : hits.length === 1 ? meta.count[0] : meta.count[1].replace('{n}', String(hits.length));
}
searchInput?.addEventListener('focus', () => { if (meta) loadIndex(); });
searchInput?.addEventListener('input', () => runSearch(searchInput.value));
searchInput?.addEventListener('keydown', (e) => {
  const options = $$('[role="option"]', results ?? document.body);
  if (!options.length) return;
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
    e.preventDefault();
    const n = options.length;
    active = e.key === 'ArrowDown' ? (active + 1) % n : active <= 0 ? n - 1 : active - 1;
    options.forEach((o, i) => {
      o.setAttribute('aria-selected', String(i === active));
      o.classList.toggle('is-active', i === active);
    });
    searchInput.setAttribute('aria-activedescendant', options[active].id);
    options[active].scrollIntoView({ block: 'nearest' });
  }
  if (e.key === 'Enter') {
    e.preventDefault();
    options[Math.max(active, 0)].click();
  }
});

/* ------------------------------------------------------------------ hero: 3 slides, auto-rotating */
// Each picture comes first, then its text slides in (Swiss Re): on load — after the logo intro on a first visit —
// and on every change of slide. The circles at the bottom show the current slide and switch on click. Since 3 Dec
// (review): a calmer change (every 8 s, a 1.8 s cross-fade); the rotation stops while the pointer is over the hero,
// as the logo strip does (and while the keyboard is in it); on touch screens a swipe to the left or right changes
// the slide. Changes the visitor makes (circle, swipe) are quicker than the automatic ones.
const hero = $('[data-hero]');
if (hero) {
  const slides = $$('[data-slide]', hero);
  const dots = $$<HTMLButtonElement>('[data-dot]', hero);
  const INTERVAL = 8000;
  const intro = document.documentElement.classList.contains('is-intro');
  let current = 0;
  let timer = 0;
  let textTimer = 0;
  let paused = false;
  const textIn = (k: number, delay: number) => {
    clearTimeout(textTimer);
    textTimer = window.setTimeout(() => slides.forEach((s, j) => s.classList.toggle('is-in', j === k)), reduced ? 0 : delay);
  };
  const show = (i: number, quick = false) => {
    hero.classList.toggle('is-quick', quick);
    slides[current]?.classList.remove('is-in'); // the old text fades with its picture
    current = (i + slides.length) % slides.length;
    slides.forEach((s, k) => {
      s.classList.toggle('is-active', k === current);
      if (k === current) s.removeAttribute('aria-hidden'); else s.setAttribute('aria-hidden', 'true');
    });
    dots.forEach((d, k) => d.setAttribute('aria-current', String(k === current)));
    textIn(current, quick ? 400 : 900);
  };
  const schedule = () => {
    clearTimeout(timer);
    if (reduced || paused || slides.length < 2) return;
    timer = window.setTimeout(() => { if (!document.hidden) show(current + 1); schedule(); }, INTERVAL);
  };
  dots.forEach((d) => d.addEventListener('click', () => { show(Number(d.dataset.dot), true); schedule(); }));
  // stop while the pointer is over the hero (or the keyboard is in it), go on when it leaves
  const pause = (on: boolean) => { paused = on; if (on) clearTimeout(timer); else schedule(); };
  hero.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') pause(true); });
  hero.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') pause(false); });
  hero.addEventListener('focusin', () => pause(true));
  hero.addEventListener('focusout', (e) => { if (!hero.contains(e.relatedTarget as Node | null)) pause(false); });
  // swipe on touch screens: to the left → next slide, to the right → previous one (vertical scrolling stays free)
  let startX = 0;
  let startY = 0;
  let swiping = false;
  hero.addEventListener('touchstart', (e) => {
    swiping = e.touches.length === 1;
    startX = e.touches[0].clientX;
    startY = e.touches[0].clientY;
  }, { passive: true });
  hero.addEventListener('touchend', (e) => {
    if (!swiping) return;
    swiping = false;
    const dx = e.changedTouches[0].clientX - startX;
    const dy = e.changedTouches[0].clientY - startY;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.5) { show(current + (dx < 0 ? 1 : -1), true); schedule(); }
  }, { passive: true });
  textIn(0, intro ? 2250 : 350);
  window.setTimeout(schedule, intro ? 2250 : 0);
}

/* ------------------------------------------------------------------ painting captions on touch screens */
// Phones and iPads (3 Dec, review): the title of a painting shows while a finger rests on it and a moment after,
// or for a few seconds after a tap; scrolling across a picture does not show it (the browser cancels the touch).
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

/* ------------------------------------------------------------------ other posts under a post: move by one tile */
// The row scrolls natively (swipe, trackpad; tiles snap to the edge), so every tile can also be reached with Tab;
// the arrows scroll by one tile and the space after it, and turn grey at the ends.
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

/* ------------------------------------------------------------------ figures count up when they come into view */
const counters = $$('[data-count]');
if (counters.length) {
  const fmt = (v: number, suffix: string) => `${groupDigits(Math.round(v))}${suffix}`;
  const run = (el: HTMLElement) => {
    const end = Number(el.dataset.count);
    const suffix = el.dataset.suffix ?? '';
    if (reduced) { el.textContent = fmt(end, suffix); return; }
    const t0 = performance.now();
    const D = 2000;
    const frame = (now: number) => {
      const p = Math.min(1, (now - t0) / D);
      const e = p === 1 ? 1 : 1 - Math.pow(2, -10 * p); // expo out
      el.textContent = fmt(end * e, suffix);
      if (p < 1) requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  };
  const io = new IntersectionObserver(
    (entries) => entries.forEach((en) => {
      if (en.isIntersecting) { io.unobserve(en.target); run(en.target as HTMLElement); }
    }),
    { rootMargin: '0px 0px -8% 0px' },
  );
  counters.forEach((el) => {
    if (!reduced) el.textContent = `0${el.dataset.suffix ?? ''}`;
    io.observe(el);
  });
}

/* ------------------------------------------------------------------ back to top (Figma "Moving Up") */
const toTop = $<HTMLButtonElement>('[data-to-top]');
if (toTop) {
  const onScroll = () => toTop.classList.toggle('is-on', window.scrollY > window.innerHeight * 0.8);
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  toTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
    ($('.bar__logo') as HTMLElement | null)?.focus({ preventScroll: true });
  });
}

/* ------------------------------------------------------------------ service illustrations (canvas) */
const canvases = $$<HTMLCanvasElement>('canvas[data-illo]');
if (canvases.length) {
  import('./illustrations').then(({ initIllustrations }) => initIllustrations(canvases, { reduced }));
}

/* ------------------------------------------------------------------ enquiry form (contact page) */
const form = $<HTMLFormElement>('[data-form]');
if (form) import('./form').then(({ initForm }) => initForm(form));

/* ------------------------------------------------------------------ event banner (Figma "Event Banner", 2 Dec) */
// It stays folded until the visitor starts scrolling down, then unfolds from left to right; closing folds it back and
// keeps it closed for this event (a new event shows again). Since 4 Dec it also folds away while the offices band or
// the footer is on screen (on phones it covered the whole footer) and unfolds again above them.
const banner = $('[data-event-banner]');
if (banner) {
  const KEY = 'prs-event-closed';
  let closed = false;
  try { closed = localStorage.getItem(KEY) === banner.dataset.event; } catch { /* storage blocked: show it */ }
  let started = false; // the visitor has scrolled down
  let atFoot = false; // the offices band or the footer is on screen
  const update = () => banner.classList.toggle('is-in', started && !atFoot && !closed);
  if (!closed) {
    banner.hidden = false;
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
    if (foot.length && 'IntersectionObserver' in window) {
      const onScreen = new Set<Element>();
      const io = new IntersectionObserver((entries) => {
        entries.forEach((en) => (en.isIntersecting ? onScreen.add(en.target) : onScreen.delete(en.target)));
        atFoot = onScreen.size > 0;
        update();
      });
      foot.forEach((el) => io.observe(el));
    }
  }
  $('[data-event-close]', banner)?.addEventListener('click', () => {
    try { localStorage.setItem(KEY, banner.dataset.event ?? ''); } catch { /* storage blocked: closed for this page */ }
    closed = true;
    update();
    // the focus was on the cross, which goes with the banner: it continues at the page's content
    $('#main')?.focus({ preventScroll: true });
    setTimeout(() => { banner.hidden = true; }, reduced ? 0 : 460);
  });
}
