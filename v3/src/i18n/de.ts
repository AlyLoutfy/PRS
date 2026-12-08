// German (Swiss) interface texts: menus, labels for assistive technology, search, form messages, legal
// headings. The page content (texts and pictures) is edited in Sanity and read at build time (cms/site.ts);
// the copy of the Figma file it started from is in cms/seed.json. Swiss orthography: "ss" instead of "ß".

const de = {
  code: 'de',
  htmlLang: 'de-CH',
  name: 'Deutsch',
  meta: { siteName: 'PRS Prime Re Solutions' },
  // not in Figma: labels for assistive technology, search, version switch
  ui: {
    skip: 'Zum Inhalt springen',
    home: 'Startseite',
    language: 'Sprache',
    menu: 'Menü',
    menuOpen: 'Menü öffnen',
    menuClose: 'Menü schliessen',
    search: 'Suche',
    searchOpen: 'Suche öffnen',
    searchClose: 'Suche schliessen',
    searchPlaceholder: 'Website durchsuchen …', // Figma "Search" (3 Dec, evening)
    searchEmpty: 'Keine Treffer für',
    groups: { pages: 'Seiten', news: 'Aktuelles', courses: 'Lehrplan', people: 'Team' },
    prev: 'Zurück',
    next: 'Weiter',
    slide: 'Bild',
    slides: 'Bilder',
    toTop: 'Nach oben',
    facts: 'PRS in Zahlen',
    news: 'Aktuelles',
    close: 'Schliessen',
    version: 'Version',
    countries: { ch: 'Schweiz', si: 'Slowenien', mx: 'Mexiko', pe: 'Peru', ec: 'Ecuador' },
    format: { workshop: 'Workshop', seminar: 'Seminar', hours: 'Stunden' },
    figure: 'Abb.',
    flow: ['Daten', 'Modell', 'Produkt', 'Bericht'],
    band: ['Toleranzband', 'Abweichung', 'korrigiert'],
    illo: { models: 'Simulation', products: 'Prozess', standards: 'Prüfung' },
    voices: 'Kundenstimmen',
    placeholder: 'Bild folgt',
  },
  nav: {
    expertise: 'Expertise',
    about: 'Über uns',
    contact: 'Kontakt',
    // Figma "Drop-down Expertise", "Drop-down Über uns" and "Phone Drop-down" (3 Dec); "Aktuelles" leads to the news
    // page (since 8 Dec; until then the PRS LinkedIn page). `sub`: indented, smaller (16 px) under the link before it;
    // "Veranstaltung" leads to the event at the end of the home page (only while the event is shown). Since 4 Dec
    // "PRS Academy" leads to the Academy section of the Expertise page, "PRS Academy kennenlernen" to the Academy page.
    groups: [
      {
        title: 'Expertise',
        page: 'expertise',
        links: [
          { label: 'Unsere Leistung', page: 'expertise', hash: 'leistungen' },
          { label: 'Unsere Arbeitsweise', page: 'expertise', hash: 'arbeitsweise' },
          { label: 'PRS Academy', page: 'expertise', hash: 'academy' },
          { label: 'PRS Academy kennenlernen', page: 'academy', sub: true },
          { label: 'Lehrplan', page: 'curriculum', sub: true },
          { label: 'Unsere Kunden', page: 'expertise', hash: 'kunden' },
        ],
      },
      {
        title: 'Über uns',
        page: 'about',
        links: [
          { label: 'Über uns', page: 'about' },
          { label: 'Unser Team', page: 'team' },
          { label: 'Aktuelles', page: 'news' },
          { label: 'Veranstaltung', page: '', hash: 'aktuelles', sub: true, event: true },
        ],
      },
    ],
  },
  footer: {
    imprint: 'Impressum',
    privacy: 'Datenschutz',
    credits: 'Bildnachweis',
    linkedin: 'PRS auf LinkedIn',
    copyright: '© 2026 PRS Prime Re Solutions AG',
  },
  // subject line of the e-mail the enquiry buttons open
  mail: { subject: 'Anfrage', event: 'Veranstaltung', general: 'Allgemeine Anfrage' },
  // labels for screen readers on the team page: "Lebenslauf von <name>", "E-Mail an <name>"
  // the filter above the portraits (Figma "Filter", 8 Dec): its three choices are icons, named here for screen readers and tooltips
  team: { cvOf: 'Lebenslauf von', emailTo: 'E-Mail an', filter: 'Filter', order: 'Reihenfolge', random: 'Zufällige Reihenfolge', az: 'Alphabetisch (A–Z)', byCountry: 'Nach Land' },
  // enquiry form on the contact page (as in v4)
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
    mail: {
      title: 'Fast geschafft.',
      text: 'Ihr E-Mail-Programm hat sich mit Ihrer Nachricht geöffnet. Senden Sie sie dort ab, dann ist Ihre Nachricht bei uns.',
      notOpened: 'Hat sich nichts geöffnet? Kopieren Sie die Nachricht und senden Sie sie an',
      copy: 'Nachricht kopieren',
      copied: 'Kopiert',
    },
    failure: 'Das hat leider nicht geklappt. Bitte versuchen Sie es noch einmal oder schreiben Sie direkt an',
    mailFields: { name: 'Name', company: 'Firma', email: 'E-Mail' },
  },
  // not in Figma
  legal: {
    imprint: 'Impressum',
    privacy: 'Datenschutz',
    credits: 'Bildnachweis',
    placeholder: 'Platzhalter: Der rechtsverbindliche Text wird von PRS bereitgestellt.',
    photos: 'Fotografie (Startseite)',
    paintings: 'Gemälde',
    paintingsNote: 'Alle Gemälde sind gemeinfrei.',
  },
  // the news page and the posts (the posts themselves are not translated; their language is set in Sanity)
  news: {
    locale: 'de-CH',
    read: 'Beitrag lesen',
    all: 'Alle Beiträge',
    more: 'Weitere Beiträge',
    categories: { news: 'Aktuelles', interviews: 'Interviews', publications: 'Publikationen', workshops: 'Workshops' },
    empty: 'Zurzeit gibt es keine Beiträge.',
  },
  notFound: { title: 'Seite nicht gefunden', text: 'Diese Seite gibt es nicht (mehr).', cta: 'Zur Startseite' },
};

/** the interface texts; the page content is typed in cms/site.ts (Copy) */
export type Interface = typeof de;
export default de;
