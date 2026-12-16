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
  /** the name of the site (`short`: in a news post's tab, "… | PRS") and, in the imprint and the footer, of the company */
  meta: { siteName: 'PRS Prime Re Solutions', short: 'PRS', company: 'PRS Prime Re Solutions AG' },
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
    /** quotation marks: around a search term, the client quotes (A4, 15 Dec) and the picture credits */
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
    map: { open: 'In Google Maps öffnen' },
    figure: 'Abb.',
    flow: ['Daten', 'Modell', 'Produkt', 'Bericht'],
    band: ['Toleranzband', 'Abweichung', 'Korrigiert'],
    /** the ends of the Academy formats' rulers: where the course starts and where it leads (Sanity texts of the formats) */
    course: { workshop: ['Grundlagen', 'Fortgeschrittene Methoden'], seminar: ['Neues Gebiet', 'Überblick'] },
    illo: { models: 'Simulation', products: 'Prozess', standards: 'Prüfung', workshop: 'Vertiefung', seminar: 'Einstieg' },
    voices: 'Kundenstimmen',
    placeholder: 'Bild folgt',
  },
  nav: {
    contact: 'Kontakt',
    // Figma "Drop-down Expertise", "Drop-down Über uns" and "Phone Drop-down" (10 Dec, evening). The bar's sections are
    // these groups; on iPads and phones each section's title leads to its page. "PRS Academy" leads to the Academy section
    // of the Expertise page; the chevron after it shows its three links (`subs`): "PRS Academy kennenlernen" (the Academy
    // page), "Lehrplan" and "Kommende Veranstaltung", the event at the end of the home page, only while it is shown.
    // "Unsere Partner" (11 Dec, evening) leads to the partners at the end of the About page; the last of its section since
    // 14 Dec, 11:04 UTC, in the drop-down and the phone menu alike (second in the drop-down and missing from the phone
    // menu's frame before).
    groups: [
      {
        title: 'Expertise',
        page: 'expertise',
        links: [
          { label: 'Unsere Leistungen', page: 'expertise', hash: 'leistungen' }, // plural: several services (A6, 15 Dec)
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
          { label: 'Aktuelles', page: 'news' },
          { label: 'Unsere Partner', page: 'about', hash: 'partner' },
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
  team: { cvOf: 'Lebenslauf von', emailTo: 'E-Mail an', filter: 'Sortierung', order: 'Reihenfolge', random: 'Zufällige Reihenfolge', az: 'Alphabetisch (A–Z)', byCountry: 'Nach Land' },
  // enquiry form on the contact page
  form: {
    topicDefault: 'Allgemeine Anfrage',
    about: 'Ich interessiere mich für «{topic}».',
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
    failure: 'Das hat leider nicht geklappt. Bitte versuchen Sie es noch einmal oder schreiben Sie direkt an',
    mailFields: { name: 'Name', company: 'Firma', email: 'E-Mail' },
  },
  // not in Figma
  legal: {
    imprint: 'Impressum',
    privacy: 'Datenschutz',
    credits: 'Bildnachweis',
    placeholder: 'Platzhalter: Der rechtsverbindliche Text wird von PRS bereitgestellt.',
    // the picture credits' labels (Figma "Impressum, Datenschutz, Bildnachweis", 11 Dec, evening): the photographer;
    // the paintings; the website's designers (12 Dec). The imprint's and privacy policy's come with their texts.
    photos: 'Fotografie',
    paintings: 'Kunstwerke',
    designers: 'Design',
  },
  // the news page and the posts (the posts themselves are not translated; their language is set in Sanity)
  news: {
    more: 'Weitere Beiträge',
    /** the posts' topics (src/cms/site.ts, NEWS_TOPICS): on a post's card, above its title and as the chips above the
     *  posts (proposal 5.1.5, 10 Dec; the client, 14 Dec, night: the one list; `interviews` the fourth since 15 Dec,
     *  late evening); `all`: the chip chosen at first */
    topics: { label: 'Nach Thema filtern', all: 'Alle', company: 'Unternehmen', projects: 'Projekte', research: 'Forschung & Lehre', interviews: 'Interviews' },
    count: ['1 Beitrag', '{n} Beiträge'],
    /** a post's reading time beside its date (layout A, 14 Dec) */
    read: { time: '{n} Min. Lesezeit' }, // "Min." with its full stop (A6, 15 Dec; "Min" from 12 Dec)
    /** below a post (layout A, 14 Dec): its sharing links, and the way to all posts beside "Weitere Beiträge" */
    share: { label: 'Teilen', email: 'E-Mail', copy: 'Link kopieren', copied: 'Link kopiert' },
    all: 'Alle Beiträge',
    empty: 'Zurzeit gibt es keine Beiträge.',
    /** the Studio's preview of a post (proposal 7.4.1, 10 Dec; pages/[lang]/preview.astro), before the post arrives */
    preview: { title: 'Vorschau', text: 'Hier erscheint der Beitrag, der im Studio geöffnet ist.' },
  },
  notFound: { title: 'Seite nicht gefunden', cta: 'Zur Startseite' },
  // the guest area for course participants, behind the person icon (pages/[lang]/guest.astro; the client, 15 Dec,
  // evening, answer 16: title, instruction, field and button as given in English, localised; «Anmelden» since 15 Dec,
  // «Weiter» before); the panel the icon opens, the search's variation with a password (GuestPanel.astro, the client,
  // 16 Dec): its name for screen readers (the title), the cross that closes it and the word beside its Enter key, as
  // the search's keys say what they do
  guest: {
    title: 'Gastbereich',
    lead: 'Bitte geben Sie unten das Passwort ein.',
    password: 'Passwort',
    enter: 'Anmelden',
    keyEnter: 'anmelden',
    close: 'Gastbereich schliessen',
    wrong: 'Das Passwort ist nicht korrekt. Bitte versuchen Sie es erneut.',
    materials: 'Kursunterlagen',
    empty: 'Zurzeit sind keine Kursunterlagen verfügbar.',
    gone: 'Dieses Dokument ist nicht mehr verfügbar.',
    failed: 'Das Dokument konnte nicht geöffnet werden. Bitte versuchen Sie es erneut.',
    leave: 'Gastbereich verlassen',
    unsupported: 'Ihr Browser unterstützt den Gastbereich nicht. Bitte verwenden Sie einen aktuellen Browser.',
    script: 'Der Gastbereich benötigt JavaScript. Bitte aktivieren Sie es in Ihrem Browser.',
  },
};

/** the interface texts; the page content is typed in src/cms/site.ts (Copy) */
export type Interface = typeof de;
export default de;
