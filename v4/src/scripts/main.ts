// v4 behaviour: v3 (menu and search panels, hero rotation, testimonial arrows, client-logo marquee, count-up
// figures, back-to-top button, service illustrations) plus: the bar hides while scrolling down and returns on
// the way up; hero timing follows the filling dash, with pause, swipe and arrow keys; testimonials can be
// swiped; the enquiry form; the event banner. (The two home photos drift with the scroll in CSS: global.css.)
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
let lastPointer = '';
document.addEventListener('pointerdown', (e) => { lastPointer = e.pointerType; }, true);
let byHover = false;
let openTimer = 0;
let closeTimer = 0;

function setPanel(next: 'menu' | 'search' | null) {
  if (!header) return;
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
  for (const a of sectionLinks) a.setAttribute('aria-expanded', String(next === 'menu' && desk.matches && header.dataset.section === a.dataset.sectionToggle));
  document.documentElement.style.overflow = next && matchMedia('(max-width: 639px)').matches ? 'hidden' : '';
  if (next === 'search') setTimeout(() => searchInput?.focus(), 60);
}
menuBtn?.addEventListener('click', () => { byHover = false; setPanel(panel === 'menu' ? null : 'menu'); });
sectionLinks.forEach((a) => {
  a.setAttribute('role', 'button');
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
$('[data-menu-close]')?.addEventListener('click', () => { setPanel(null); sectionLink()?.focus(); });
searchBtn?.addEventListener('click', () => setPanel(panel === 'search' ? null : 'search'));
scrim?.addEventListener('click', () => setPanel(null));
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && panel) {
    const was = panel;
    setPanel(null);
    (was === 'menu' ? (desk.matches ? sectionLink() : null) ?? menuBtn : searchBtn)?.focus();
  }
  if ((e.key === 'k' && (e.metaKey || e.ctrlKey)) || (e.key === '/' && !/input|textarea/i.test((e.target as HTMLElement).tagName))) {
    e.preventDefault();
    setPanel('search');
  }
});
// links to a section of the current page close the menu
$$<HTMLAnchorElement>('.menu a').forEach((a) => a.addEventListener('click', () => setPanel(null)));

/* the bar slides away while scrolling down and comes back on the way up */
if (header) {
  let lastY = window.scrollY;
  const onScroll = () => {
    const y = window.scrollY;
    header.classList.toggle('is-stuck', y > 2);
    if (!panel && Math.abs(y - lastY) > 4) header.classList.toggle('is-hidden', y > lastY && y > 320);
    lastY = y;
  };
  addEventListener('scroll', onScroll, { passive: true });
  header.addEventListener('focusin', () => header.classList.remove('is-hidden'));
  onScroll();
}

/* search: pages, curriculum topics, people */
type Item = { g: 'pages' | 'courses' | 'people'; t: string; d: string; u: string; m?: string };
const searchIndex = $('[data-search-index]');
const results = $('[data-search-results]');
const data: { groups: Record<string, string>; empty: string; items: Item[] } | null = searchIndex ? JSON.parse(searchIndex.textContent || 'null') : null;
const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const esc = (s: string) => s.replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]!);
let hits: Item[] = [];
let active = -1;
function runSearch(q: string) {
  if (!results || !data) return;
  const words = norm(q).split(/\s+/).filter(Boolean);
  active = -1;
  if (!words.length) { results.innerHTML = ''; hits = []; return; }
  hits = data.items
    .map((it) => {
      const t = norm(it.t), d = norm(`${it.d} ${it.m ?? ''}`);
      let score = 0;
      for (const w of words) {
        if (t.startsWith(w)) score += 6; else if (t.includes(w)) score += 4; else if (d.includes(w)) score += 1; else return null;
      }
      return { it, score };
    })
    .filter((x): x is { it: Item; score: number } => !!x)
    .sort((a, b) => b.score - a.score)
    .slice(0, 12)
    .map((x) => x.it);
  if (!hits.length) { results.innerHTML = `<p class="search__empty">${esc(data.empty)} «${esc(q)}»</p>`; return; }
  const order: Item['g'][] = ['pages', 'courses', 'people'];
  results.innerHTML = order
    .filter((g) => hits.some((h) => h.g === g))
    .map((g) => `<div class="search__group"><p>${esc(data.groups[g])}</p><ul>${hits
      .filter((h) => h.g === g)
      .map((h) => `<li class="search__item"><a href="${h.u}">${esc(h.t)}${h.m ? `<small>${esc(h.m)}</small>` : ''}</a></li>`)
      .join('')}</ul></div>`)
    .join('');
}
searchInput?.addEventListener('input', () => runSearch(searchInput.value));
searchInput?.addEventListener('keydown', (e) => {
  const links = $$<HTMLAnchorElement>('a', results ?? document.body);
  if (!links.length) return;
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
    e.preventDefault();
    active = (active + (e.key === 'ArrowDown' ? 1 : -1) + links.length) % links.length;
    links.forEach((l, i) => l.classList.toggle('is-active', i === active));
    links[active].scrollIntoView({ block: 'nearest' });
  }
  if (e.key === 'Enter') {
    e.preventDefault();
    links[Math.max(active, 0)].click();
  }
});

/* ------------------------------------------------------------------ hero: 3 slides, auto-rotating */
// An invisible animation on the current square runs for INTERVAL; when it ends the next slide comes. Hover, keyboard
// focus and the pause button pause that animation, so the timing pauses with it. Reduced motion: no rotation.
// Each picture comes first, then its text slides in (Swiss Re): on load — after the logo intro on a first visit —
// and on every change of slide.
const hero = $('[data-hero]');
if (hero) {
  const slides = $$('[data-slide]', hero);
  const dots = $$<HTMLButtonElement>('[data-dot]', hero);
  const pauseBtn = $<HTMLButtonElement>('[data-hero-pause]', hero);
  const INTERVAL = 6500;
  hero.style.setProperty('--interval', `${INTERVAL}ms`);
  const intro = document.documentElement.classList.contains('is-intro');
  let current = 0;
  let textTimer = 0;
  const textIn = (k: number, delay: number) => {
    clearTimeout(textTimer);
    textTimer = window.setTimeout(() => slides.forEach((s, j) => s.classList.toggle('is-in', j === k)), reduced ? 0 : delay);
  };
  const show = (i: number) => {
    slides[current]?.classList.remove('is-in'); // the old text fades with its picture
    current = (i + slides.length) % slides.length;
    slides.forEach((s, k) => {
      s.classList.toggle('is-active', k === current);
      if (k === current) s.removeAttribute('aria-hidden'); else s.setAttribute('aria-hidden', 'true');
    });
    dots.forEach((d, k) => d.setAttribute('aria-current', String(k === current)));
    textIn(current, 550);
  };
  // the first slide's time starts with its text (after the intro on a first visit)
  if (intro) hero.classList.add('is-waiting');
  textIn(0, intro ? 2250 : 350);
  window.setTimeout(() => hero.classList.remove('is-waiting'), intro ? 2250 : 0);
  dots.forEach((d) => {
    d.addEventListener('click', () => show(Number(d.dataset.dot)));
    d.addEventListener('animationend', (e) => { if (!reduced && e.animationName === 'dot-fill') show(current + 1); });
    d.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        show(current + (e.key === 'ArrowRight' ? 1 : -1));
        dots[current].focus();
      }
    });
  });
  pauseBtn?.addEventListener('click', () => {
    const paused = hero.classList.toggle('is-paused');
    pauseBtn.setAttribute('aria-pressed', String(paused));
    pauseBtn.setAttribute('aria-label', (paused ? pauseBtn.dataset.labelPlay : pauseBtn.dataset.labelPause) ?? '');
  });
  // swipe
  let x0 = 0, y0 = 0, tracking = false;
  hero.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') { tracking = true; x0 = e.clientX; y0 = e.clientY; } });
  hero.addEventListener('pointerup', (e) => {
    if (!tracking) return;
    tracking = false;
    const dx = e.clientX - x0, dy = e.clientY - y0;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) show(current + (dx < 0 ? 1 : -1));
  });
  hero.addEventListener('pointercancel', () => (tracking = false));
}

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
    return Math.max(1, Math.round((w + 30) / (item + 30)));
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
  // swipe (phones show one quote at a time)
  const vp = track.parentElement as HTMLElement;
  vp.style.touchAction = 'pan-y';
  let sx = 0, sy = 0, on = false;
  vp.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') { on = true; sx = e.clientX; sy = e.clientY; } });
  vp.addEventListener('pointerup', (e) => {
    if (!on) return;
    on = false;
    const dx = e.clientX - sx, dy = e.clientY - sy;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.5) { index += dx < 0 ? 1 : -1; update(); }
  });
  vp.addEventListener('pointercancel', () => (on = false));
  new ResizeObserver(update).observe(track.parentElement as HTMLElement);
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
  const fmt = (v: number, suffix: string) => `${Math.round(v).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '’')}${suffix}`;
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
// keeps it closed for this event (a new event shows again).
const banner = $('[data-event-banner]');
if (banner) {
  const KEY = 'prs-event-closed';
  let closed = false;
  try { closed = localStorage.getItem(KEY) === banner.dataset.event; } catch { /* storage blocked: show it */ }
  if (banner.dataset.ends && Date.now() > Date.parse(banner.dataset.ends)) banner.remove(); // v4: the event is over
  else if (!closed) {
    banner.hidden = false;
    const start = window.scrollY;
    const unfold = () => {
      if (window.scrollY < start + 60 && window.scrollY < 120) return;
      removeEventListener('scroll', unfold);
      banner.classList.add('is-in');
    };
    addEventListener('scroll', unfold, { passive: true });
    if (start > 120) requestAnimationFrame(() => banner.classList.add('is-in')); // the page opened further down
  }
  $('[data-event-close]', banner)?.addEventListener('click', () => {
    try { localStorage.setItem(KEY, banner.dataset.event ?? ''); } catch { /* storage blocked: closed for this page */ }
    banner.classList.remove('is-in');
    setTimeout(() => { banner.hidden = true; }, reduced ? 0 : 460);
  });
}
