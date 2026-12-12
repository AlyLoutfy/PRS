// German (Swiss) interface texts: menus, labels for assistive technology, search, form messages, legal
// headings. The page content (texts and pictures) is edited in Sanity and read at build time (src/cms/site.ts).
// Swiss orthography: "ss" instead of "ß".
import type { PageSlug } from './config';

/** a link of the menu (nav.groups) */
export interface NavLink {
  label: string;
  page: PageSlug;
  hash?: string;
  /** the links behind the chevron after this one, hidden until it is pressed (smaller, indented) */
  subs?: NavLink[];
  /** shown only while the event is switched on (Studio: "Upcoming event") */
  event?: boolean;
}
export interface NavGroup { title: string; page: PageSlug; links: NavLink[] }

const de = {
  htmlLang: 'de-CH',
  name: 'Deutsch',
  /** the name of the site and, in the imprint and the footer, of the company */
  meta: { siteName: 'PRS Prime Re Solutions', company: 'PRS Prime Re Solutions AG' },
  // not in Figma: labels for assistive technology, the search
  ui: {
    skip: 'Zum Inhalt springen',
    home: 'Startseite',
    language: 'Sprache',
    menu: 'Menü',
    mainMenu: 'Hauptmenü',
    /** the chevron that shows a link's sub-links in the menu, for screen readers: "PRS Academy: weitere Links" */
    moreLinks: 'weitere Links',
    menuOpen: 'Menü öffnen',
    menuClose: 'Menü schliessen',
    search: 'Suche',
    searchOpen: 'Suche öffnen',
    searchClose: 'Suche schliessen',
    searchPlaceholder: 'Website durchsuchen …', // Figma "Search" (3 Dec, evening)
    searchEmpty: 'Keine Treffer für',
    /** the number of results, for screen readers: one, several ({n}) */
    searchCount: ['1 Treffer', '{n} Treffer'],
    /** quotation marks around a search term */
    quotes: ['«', '»'],
    groups: { pages: 'Seiten', news: 'Aktuelles', courses: 'Lehrplan', people: 'Team' },
    searchSuggest: 'Vorschläge',
    /** the search's keys, shown to mouse and trackpad users: ↑↓ move, ↵ open, Esc close */
    searchKeys: ['auswählen', 'öffnen', 'schliessen'],
    prev: 'Zurück',
    next: 'Weiter',
    slide: 'Bild',
    slides: 'Bilder',
    toTop: 'Nach oben',
    facts: 'PRS in Zahlen',
    news: 'Aktuelles',
    countries: { ch: 'Schweiz', si: 'Slowenien', mx: 'Mexiko', pe: 'Peru', ec: 'Ecuador' },
    format: { workshop: 'Workshop', seminar: 'Seminar', hours: 'Stunden' },
    /** the curriculum's switch between cards and a list (proposal A4.4, 10 Dec): the number of topics ({n}) */
    view: { label: 'Ansicht', grid: 'Raster', list: 'Liste', count: ['1 Thema', '{n} Themen'] },
    /** the chips above the curriculum's topics (proposal 4.1.2, 10 Dec): the areas (src/cms/site.ts, COURSE_AREAS) */
    areas: { label: 'Nach Bereich filtern', all: 'Alle', models: 'Risikomodelle', calibration: 'Kalibrierung', solvency: 'Solvenz', reserving: 'Reservierung', reinsurance: 'Rückversicherung' },
    /** the map beside the enquiry form, and the credit its drawing needs */
    map: { open: 'In Google Maps öffnen', credit: 'OpenStreetMap-Mitwirkende' },
    figure: 'Abb.',
    flow: ['Daten', 'Modell', 'Produkt', 'Bericht'],
    band: ['Toleranzband', 'Abweichung', 'korrigiert'],
    illo: { models: 'Simulation', products: 'Prozess', standards: 'Prüfung' },
    voices: 'Kundenstimmen',
    placeholder: 'Bild folgt',
  },
  nav: {
    contact: 'Kontakt',
    // Figma "Drop-down Expertise", "Drop-down Über uns" and "Phone Drop-down" (10 Dec, evening). The bar's sections are
    // these groups; on iPads and phones each section's title leads to its page. "PRS Academy" leads to the Academy section
    // of the Expertise page; the chevron after it shows its three links (`subs`): "PRS Academy kennenlernen" (the Academy
    // page), "Lehrplan" and "Kommende Veranstaltung", the event at the end of the home page, only while it is shown.
    // "Unsere Partner" (11 Dec, evening) leads to the partners at the end of the About page.
    groups: [
      {
        title: 'Expertise',
        page: 'expertise',
        links: [
          { label: 'Unsere Leistung', page: 'expertise', hash: 'leistungen' },
          { label: 'Unsere Arbeitsweise', page: 'expertise', hash: 'arbeitsweise' },
          {
            label: 'PRS Academy', page: 'expertise', hash: 'academy',
            subs: [
              { label: 'PRS Academy kennenlernen', page: 'academy' },
              { label: 'Lehrplan', page: 'curriculum' },
              { label: 'Kommende Veranstaltung', page: '', hash: 'aktuelles', event: true },
            ],
          },
          { label: 'Unsere Kunden', page: 'expertise', hash: 'kunden' },
        ],
      },
      {
        title: 'Über uns',
        page: 'about',
        links: [
          { label: 'Unser Team', page: 'team' },
          { label: 'Unsere Partner', page: 'about', hash: 'partner' },
          { label: 'Aktuelles', page: 'news' },
        ],
      },
    ] satisfies NavGroup[],
  },
  footer: {
    imprint: 'Impressum',
    privacy: 'Datenschutz',
    credits: 'Bildnachweis',
    linkedin: 'PRS auf LinkedIn',
  },
  // subject line of the e-mail the enquiry buttons open
  mail: { subject: 'Anfrage', event: 'Veranstaltung' },
  // labels for screen readers on the team page: "Lebenslauf von <name>", "E-Mail an <name>"
  // the filter above the portraits (Figma "Filter", 8 Dec): its three choices are icons, named here for screen readers and tooltips
  team: { cvOf: 'Lebenslauf von', emailTo: 'E-Mail an', filter: 'Filter', order: 'Reihenfolge', random: 'Zufällige Reihenfolge', az: 'Alphabetisch (A–Z)', byCountry: 'Nach Land' },
  // enquiry form on the contact page
  form: {
    topicDefault: 'Allgemeine Anfrage',
    about: 'Ich interessiere mich für «{topic}».',
    /** topic first (proposal 5.4.3, 10 Dec): the choice above the boxes, and what each choice asks */
    choice: { question: 'Worum geht es?', expertise: 'Expertise', academy: 'PRS Academy', other: 'Etwas anderes' },
    services: 'Leistungen',
    course: 'Thema',
    courseChoose: 'Thema wählen',
    participants: 'Teilnehmende',
    firstName: 'Vorname',
    lastName: 'Nachname',
    email: 'E-Mail',
    company: 'Firma',
    message: 'Nachricht',
    consent: ['Ich stimme der ', ' zu.'],
    privacy: 'Datenschutzerklärung',
    submit: 'Nachricht senden',
    sending: 'Wird gesendet …',
    errors: {
      email: 'Bitte geben Sie eine gültige E-Mail-Adresse an.',
      message: 'Bitte beschreiben Sie kurz Ihr Anliegen.',
      consent: 'Bitte stimmen Sie der Datenschutzerklärung zu.',
    },
    success: { title: 'Vielen Dank.', text: 'Ihre Nachricht ist bei uns eingegangen. Wir melden uns persönlich bei Ihnen.' },
    mail: {
      title: 'Fast geschafft.',
      text: 'Ihr E-Mail-Programm hat sich mit Ihrer Nachricht geöffnet. Senden Sie sie dort ab, dann ist Ihre Nachricht bei uns.',
      notOpened: 'Hat sich nichts geöffnet? Kopieren Sie die Nachricht und senden Sie sie an',
      copy: 'Nachricht kopieren',
      copied: 'Kopiert',
    },
    failure: 'Das hat leider nicht geklappt. Bitte versuchen Sie es noch einmal oder schreiben Sie direkt an',
    mailFields: { name: 'Name', company: 'Firma', email: 'E-Mail', choice: 'Anliegen', services: 'Leistungen', course: 'Thema', participants: 'Teilnehmende' },
  },
  // not in Figma
  legal: {
    imprint: 'Impressum',
    privacy: 'Datenschutz',
    credits: 'Bildnachweis',
    placeholder: 'Platzhalter: Der rechtsverbindliche Text wird von PRS bereitgestellt.',
    // the rows' labels (Figma "Impressum, Datenschutz, Bildnachweis", 11 Dec, evening): the head office, its phone
    // and e-mail; the photographer; the paintings; the website's designers (12 Dec)
    office: 'Sitz',
    phone: 'Telefon',
    email: 'E-Mail',
    photos: 'Fotografie',
    paintings: 'Kunstwerke',
    designers: 'Design',
  },
  // the news page and the posts (the posts themselves are not translated; their language is set in Sanity)
  news: {
    more: 'Weitere Beiträge',
    categories: { news: 'Aktuelles', interviews: 'Interviews', publications: 'Publikationen', workshops: 'Workshops' },
    /** a card's label (Figma "Aktuelles", 10 Dec, evening: "News"): the post's kind (Studio: News post › Categories),
     *  "News" when it has no other */
    kinds: { news: 'News', interviews: 'Interview', publications: 'Publikation', workshops: 'Workshop' },
    /** the chips above the posts (proposal 5.1.5, 10 Dec): the topics (src/cms/site.ts, NEWS_TOPICS) */
    topics: { label: 'Nach Thema filtern', all: 'Alle', company: 'Unternehmen', projects: 'Projekte', research: 'Forschung & Lehre' },
    count: ['1 Beitrag', '{n} Beiträge'],
    /** a post's reading time beside its date, and while it is read (proposal 5.2.1, 10 Dec) */
    read: { time: '{n} Min Lesezeit', left: 'Noch {n} Min', done: 'Gelesen' },
    empty: 'Zurzeit gibt es keine Beiträge.',
    /** the Studio's preview of a post (proposal 7.4.1, 10 Dec; pages/[lang]/preview.astro), before the post arrives */
    preview: { title: 'Vorschau', text: 'Hier erscheint der Beitrag, der im Studio geöffnet ist.' },
  },
  notFound: { title: 'Seite nicht gefunden', cta: 'Zur Startseite' },
};

/** the interface texts; the page content is typed in src/cms/site.ts (Copy) */
export type Interface = typeof de;
export default de;
