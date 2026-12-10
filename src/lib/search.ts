// The search index (review of 3 Dec: "basic" words found nothing): every page and section with its whole text, the
// About cards, the Academy formats, the upcoming event, the offices, the news page and every news post (8 Dec), the
// legal pages, the 19 curriculum topics and the people — per language. Served as /<lang>/search.json (pages/[lang]/search.json.ts) and loaded by the search
// (main.ts) the first time it opens, so the pages stay light. `t` is the result's title, `m` the small line under
// it, `d` the text that is searched but not shown.
import { getContent, href, formatDate, newsHref, type Locale } from '../i18n';
import { courses } from '../data/courses';
import { team, personTitle } from '../data/team';
import { offices, EMAIL } from '../data/offices';
import { clients } from '../data/clients';
import { news, posts } from '../data/news';

export type SearchItem = { g: 'pages' | 'news' | 'courses' | 'people'; t: string; d: string; u: string; m?: string };

const strip = (html: string) =>
  html.replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&[a-z]+;/g, ' ').replace(/\s+/g, ' ').trim();
const join = (...parts: (string | number | undefined | null | false)[]) => parts.filter((x) => x || x === 0).join(' · ');

export function searchIndex(lang: Locale): SearchItem[] {
  const c = getContent(lang);
  const { home: h, expertise: x, about: ab, academy: a, curriculum: k, event: e, form: f } = c;
  const page = (t: string, d: string, u: string, m?: string): SearchItem => ({ g: 'pages', t, d, u, m });
  const stats = (list: { value: number; suffix: string; label: string }[]) => list.map((s) => `${s.value}${s.suffix} ${s.label}`);
  return [
    page(c.ui.home, join(
      ...h.slides.flatMap((s) => [s.title, s.sub]), h.intro.label, h.intro.text, ...stats(h.stats), h.services.title, h.services.label,
      h.services.text, h.method.title, h.method.text, ...h.trio.flatMap((s) => [s.title, s.text]), h.approach.title,
      h.approach.practice.title, h.approach.practice.text, h.approach.shared.title, h.approach.shared.text, h.audience.title,
      h.audience.text, h.clients.title, ...c.testimonials.flatMap((q) => [q.quote, q.by]), c.ui.news,
    ), href(lang, '')),
    page(x.title, join(x.intro.label, x.intro.text), href(lang, 'expertise')),
    ...x.services.map((s) => page(s.title, join(s.text, ...s.bullets), href(lang, 'expertise', 'leistungen'), x.title)),
    page(x.approach.title, join(x.approach.label, x.approach.text, x.approach.practice.title, x.approach.practice.text, x.approach.shared.title, x.approach.shared.text), href(lang, 'expertise', 'arbeitsweise'), x.title),
    page(x.academy.title, join(x.academy.label, x.academy.text, x.academy.card.title, x.academy.card.text), href(lang, 'expertise', 'academy'), x.title),
    page(x.clients.title, join(x.clients.label, x.clients.text, ...clients.map((cl) => cl.name)), href(lang, 'expertise', 'kunden'), x.title),
    page(ab.title, join(ab.intro.label, ab.intro.text), href(lang, 'about')),
    ...ab.cards.map((card) => page(card.title, card.text, href(lang, 'about'), ab.title)),
    page(c.team.title, join(c.team.label, c.team.text), href(lang, 'team')),
    page(a.title, join(a.intro.label, a.intro.text, ...stats(a.stats), a.offer, a.curriculum.title, a.enquiry.label, a.enquiry.text), href(lang, 'academy')),
    ...a.formats.map((fm) => page(fm.title, fm.text, href(lang, 'academy'), a.title)),
    ...(e.show ? [page(e.title, join(e.label, e.date, e.text, ...e.meta, c.ui.news), href(lang, 'academy', 'veranstaltung'), join(e.label, e.date))] : []),
    page(k.title, join(k.label, k.text, k.enquiry.label, k.enquiry.text), href(lang, 'curriculum')),
    page(c.contact.title, join(f.label, f.intro, EMAIL, f.firstName, f.lastName, f.email, f.company, f.message, f.submit), href(lang, 'contact', 'anfrage')),
    ...offices.map((o) => page(o.name[lang], join(...(o.address ?? []), o.country?.[lang], o.phone, EMAIL), href(lang, 'contact'), c.contact.title)),
    page(news.page[lang].title, join(news.page[lang].intro.label, news.page[lang].intro.text), href(lang, 'news')),
    ...posts.map((p) => ({
      g: 'news' as const, t: p.title, u: newsHref(lang, p.slug), m: formatDate(lang, p.date),
      d: join(p.text, p.author, ...p.categories.map((k) => c.news.categories[k])),
    })),
    page(c.footer.imprint, strip(c.legal.imprintHtml), href(lang, 'legal', 'impressum'), c.legal.title),
    page(c.footer.privacy, strip(c.legal.privacyHtml), href(lang, 'legal', 'datenschutz'), c.legal.title),
    page(c.footer.credits, join(...c.legal.artworks.flatMap((p) => [p.title, p.artist, p.year, p.collection])), href(lang, 'legal', 'bildnachweis'), c.legal.title),
    ...courses.map((co) => ({ g: 'courses' as const, t: co.title[lang], d: co.text[lang], u: href(lang, 'curriculum', co.id), m: `${c.ui.format[co.format]} · ${co.hours} ${c.ui.format.hours}` })),
    ...team.map((p) => ({ g: 'people' as const, t: p.name, d: join(personTitle(p, lang), c.ui.countries[p.country]), u: href(lang, 'team'), m: c.ui.countries[p.country] })),
  ];
}
