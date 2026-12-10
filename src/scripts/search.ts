// The search (rebuilt 3 Dec, review; a palette since 10 Dec, proposal 2.1.1): the whole site — pages and their sections,
// topics, news, people — from /<lang>/search.json, loaded when the search first opens. Until something is typed it
// suggests the main pages. Each word may be the start or part of a word on the site; umlauts may be written as
// ae/oe/ue, endings (plural, cases) are ignored, a small typo in a longer word is forgiven. Results that contain every
// word come first; if none does, those with most of the words are shown. For screen readers the field is a combobox:
// the results are a list of options, the arrows move through them while the focus stays in the field (the pointer
// moves with them), Enter opens the chosen one, and their number is announced.
import { $, $$ } from './dom';
import { esc } from '../lib/html';
import type { SearchItem } from '../lib/search';

type Prepared = { it: SearchItem; t: string; d: string; words: string[] };
type Meta = {
  groups: Record<SearchItem['g'], string>;
  empty: string;
  count: [one: string, many: string];
  quotes: [string, string];
  src: string;
  /** the main pages, shown until something is typed */
  suggest: { label: string; items: { t: string; u: string }[] };
};
const GROUPS: SearchItem['g'][] = ['pages', 'news', 'courses', 'people'];

const norm = (s: string) =>
  s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ß/g, 'ss').replace(/ae/g, 'a').replace(/oe/g, 'o').replace(/ue/g, 'u');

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
function find(index: Prepared[], words: string[]): SearchItem[] {
  const scored = index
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

/** the search in the header, or null on a page without it */
export function initSearch() {
  const input = $<HTMLInputElement>('[data-search-input]');
  const results = $('[data-search-results]');
  const status = $('[data-search-status]');
  const data = $('[data-search-index]');
  if (!input || !results || !data) return null;
  const meta: Meta = JSON.parse(data.textContent || '{}');

  let index: Prepared[] | null = null;
  let loading: Promise<void> | null = null;
  // a failed request leaves the index unloaded, so the next search tries again
  const load = () =>
    (loading ??= fetch(meta.src)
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

  let active = -1;
  const options = () => $$('[role="option"]', results);
  /** marks one result as chosen (-1: none), for the arrows, the pointer and Enter */
  const choose = (k: number, scroll = false) => {
    active = k;
    options().forEach((o, i) => {
      o.setAttribute('aria-selected', String(i === k));
      o.classList.toggle('is-active', i === k);
    });
    const o = options()[k];
    if (o) {
      input.setAttribute('aria-activedescendant', o.id);
      if (scroll) o.scrollIntoView({ block: 'nearest' });
    } else input.removeAttribute('aria-activedescendant');
  };

  let n = 0;
  const item = (u: string, t: string, m?: string) =>
    `<a class="search__item" id="search-hit-${n++}" role="option" aria-selected="false" href="${esc(u)}" tabindex="-1">${esc(t)}${m ? `<small>${esc(m)}</small>` : ''}</a>`;
  const group = (id: string, label: string, items: string) =>
    `<div class="search__group" role="group" aria-labelledby="search-${id}"><p id="search-${id}">${esc(label)}</p>${items}</div>`;

  async function run(q: string) {
    const words = norm(q).split(/[^a-z0-9+]+/).filter((w) => w.length > 1);
    if (words.length && !index) {
      await load();
      if (input!.value !== q) return; // typed on meanwhile: that search shows its results
    }
    const searched = words.length > 0 && index !== null;
    const hits = searched ? find(index!, words) : [];
    const [open, close] = meta.quotes;
    const empty = `${meta.empty} ${open}${q.trim()}${close}`;
    n = 0;
    results!.innerHTML = hits.length
      ? GROUPS.filter((g) => hits.some((h) => h.g === g))
          .map((g) => group(g, meta.groups[g], hits.filter((h) => h.g === g).map((h) => item(h.u, h.t, h.m)).join('')))
          .join('')
      : searched ? `<p class="search__empty">${esc(empty)}</p>`
      : group('suggest', meta.suggest.label, meta.suggest.items.map((s) => item(s.u, s.t)).join(''));
    const listed = options().length > 0;
    if (listed) {
      results!.setAttribute('role', 'listbox');
      results!.setAttribute('aria-labelledby', 'search-label');
    } else {
      results!.removeAttribute('role');
      results!.removeAttribute('aria-labelledby');
    }
    input!.setAttribute('aria-expanded', String(listed));
    choose(-1);
    if (status) status.textContent = !searched ? '' : !hits.length ? empty : hits.length === 1 ? meta.count[0] : meta.count[1].replace('{n}', String(hits.length));
  }

  input.addEventListener('focus', () => { load(); });
  input.addEventListener('input', () => run(input.value));
  input.addEventListener('keydown', (e) => {
    const list = options();
    if (!list.length) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      const k = list.length;
      choose(e.key === 'ArrowDown' ? (active + 1) % k : active <= 0 ? k - 1 : active - 1, true);
    }
    if (e.key === 'Enter') {
      e.preventDefault();
      list[Math.max(active, 0)].click();
    }
  });
  // the pointer chooses what it rests on, so the arrows go on from there
  results.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    const o = (e.target as Element).closest('[role="option"]');
    const k = o ? options().indexOf(o as HTMLElement) : -1;
    if (k >= 0 && k !== active) choose(k);
  });

  return {
    /** the search has opened: what is typed (or the suggestions) shows, and the field takes the focus */
    opened() {
      run(input.value);
      setTimeout(() => input.focus(), 60);
    },
  };
}
