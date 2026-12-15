// Lists the visitor can sort or narrow down; the cards glide to their new places instead of jumping (dom.ts, flip).
// - Topic chips (proposals 4.1.2 and 5.1.5, 10 Dec): on the curriculum, the areas of the topics; on the news page, the
//   posts' topics. A chip shows only its cards: the others fade, the rest glide into place, and the number shown is
//   announced. "Alle" and a second press on the chosen chip show every card again. On the curriculum, as in the file,
//   none is chosen at first (12 Dec) and "Alle" is no toggle; on the news page "Alle" is chosen at first and whenever
//   every card shows (the client, 14 Dec, night; FilterChips.astro, allChosen). A card can belong to more than one
//   chip (its data-key, words apart: a post's topic and "interviews", 15 Dec). The chips appear with this script;
//   without it every card shows.
// - The curriculum (A4.4): cards or a list. The choice is kept for the next visit (where the browser allows); a link to
//   one topic shows the cards, which hold its text.
// - The team (Figma "Filter", 8 Dec; 4.4.5): random order (a new one when chosen again), A–Z by surname, or by country
//   (in the order of the Figma frame, then A–Z). The first random order is set before the page is painted (team.astro).
import { $, $$, flip } from './dom';

/** the element a link's #anchor points at */
const target = () => (location.hash ? document.getElementById(decodeURIComponent(location.hash.slice(1))) : null);

/* ------------------------------------------------------------------ topic chips */
$$('[data-filter]').forEach((root) => {
  const chips = $$<HTMLButtonElement>('[data-chip]', root);
  const cards = $$('[data-key]', root);
  const status = $('[data-filter-status]', root);
  if (!chips.length || !cards.length) return;
  let key = '';
  const choose = (k: string) => {
    if (k === key) return;
    key = k;
    chips.forEach((c) => { if (c.hasAttribute('aria-pressed')) c.setAttribute('aria-pressed', String((c.dataset.chip ?? '') === k)); });
    const shows = (el: HTMLElement) => !k || (el.dataset.key ?? '').split(' ').includes(k);
    flip(cards, () => cards.forEach((el) => { el.hidden = !shows(el); }), cards.filter((el) => !el.hidden && !shows(el)));
    const n = cards.filter(shows).length;
    if (status) status.textContent = (n === 1 ? status.dataset.one : status.dataset.many)?.replace('{n}', String(n)) ?? '';
  };
  chips.forEach((c) => c.addEventListener('click', () => choose(c.dataset.chip === key ? '' : c.dataset.chip ?? '')));
  $('[data-chips]', root)!.hidden = false;
  // a link to a card the chips hide (the search, the menu) shows them all again
  addEventListener('hashchange', () => {
    const t = target();
    if (t && root.contains(t) && t.closest('[hidden]')) choose('');
  });
});

/* ------------------------------------------------------------------ curriculum: cards or a list */
const courses = $('[data-courses]');
if (courses) {
  const views = $$<HTMLButtonElement>('[data-view]', courses);
  const show = (view: string, keep: boolean) => {
    courses.classList.toggle('is-list', view === 'list');
    views.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.view === view)));
    if (!keep) return;
    try { localStorage.setItem('prs-courses', view); } catch { /* storage blocked */ }
  };
  const atTopic = () => !!target()?.matches('.course');
  let saved = 'grid';
  try { saved = localStorage.getItem('prs-courses') ?? 'grid'; } catch { /* storage blocked */ }
  show(atTopic() ? 'grid' : saved, false);
  views.forEach((b) => b.addEventListener('click', () => show(b.dataset.view ?? 'grid', true)));
  $('[data-courses-bar]', courses)!.hidden = false;
  addEventListener('hashchange', () => { if (atTopic()) show('grid', false); });
}

/* ------------------------------------------------------------------ team: the order of the portraits */
const grid = $('[data-team-grid]');
const order = $('[data-team-filter]');
if (grid && order) {
  const toggle = $<HTMLButtonElement>('[data-team-filter-toggle]', order)!;
  const panel = $('[data-team-order]', order)!;
  const people = Array.from(grid.children) as HTMLElement[];
  const lang = document.documentElement.lang;
  const byName = (a: HTMLElement, b: HTMLElement) => (a.dataset.name ?? '').localeCompare(b.dataset.name ?? '', lang, { sensitivity: 'base' });
  const sorts: Record<string, (list: HTMLElement[]) => HTMLElement[]> = {
    random: (list) => {
      for (let i = list.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [list[i], list[j]] = [list[j], list[i]];
      }
      return list;
    },
    az: (list) => list.sort(byName),
    country: (list) => list.sort((a, b) => Number(a.dataset.country) - Number(b.dataset.country) || byName(a, b)),
  };
  let mode = 'random';
  const place = () => flip(people, () => grid.append(...sorts[mode](people.slice())));
  toggle.addEventListener('click', () => {
    const open = toggle.getAttribute('aria-expanded') !== 'true';
    toggle.setAttribute('aria-expanded', String(open));
    panel.hidden = !open;
  });
  // a click on the choice that is already ticked changes nothing, except "random": a new order
  panel.addEventListener('click', (e) => {
    const t = e.target as HTMLInputElement;
    if (t.name === 'team-order' && t.value === mode && mode === 'random') place();
  });
  panel.addEventListener('change', (e) => {
    mode = (e.target as HTMLInputElement).value;
    place();
  });
  order.hidden = false;
}
