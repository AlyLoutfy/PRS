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
    searchPlaceholder: 'Suchen – z. B. Solvency II, Copulas, Team',
    searchEmpty: 'Keine Treffer für',
    groups: { pages: 'Seiten', courses: 'Lehrplan', people: 'Team' },
    prev: 'Zurück',
    next: 'Weiter',
    slide: 'Bild',
    slides: 'Bilder',
    toTop: 'Nach oben',
    facts: 'PRS in Zahlen',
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
    // Figma "Drop-down" (desktop) and "Phone Drop-down" (1 Dec); "Aktuelles" is left out for now (no news on the site)
    groups: [
      {
        title: 'Expertise',
        page: 'expertise',
        links: [
          { label: 'Unsere Leistung', page: 'expertise', hash: 'leistungen' },
          { label: 'Unsere Arbeitsweise', page: 'expertise', hash: 'arbeitsweise' },
          { label: 'PRS Academy', page: 'academy' },
          { label: 'Lehrplan', page: 'curriculum' },
          { label: 'Unsere Kunden', page: 'expertise', hash: 'kunden' },
        ],
      },
      {
        title: 'Über uns',
        page: 'about',
        links: [
          { label: 'Über uns', page: 'about' },
          { label: 'Unser Team', page: 'team' },
          { label: 'Aktuelles', news: true },
          { label: 'Kontakt', page: 'contact', phoneOnly: true },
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
  team: { cvOf: 'Lebenslauf von', emailTo: 'E-Mail an' },
  // v4: enquiry form on the contact page
  form: {
    topic: 'Betreff',
    topicDefault: 'Allgemeine Anfrage',
    name: 'Name',
    email: 'E-Mail',
    company: 'Unternehmen',
    phone: 'Telefon',
    optional: 'optional',
    message: 'Nachricht',
    consent: 'Ich bin einverstanden, dass PRS meine Angaben zur Bearbeitung dieser Anfrage verwendet.',
    privacy: 'Datenschutz',
    submit: 'Anfrage senden',
    sending: 'Wird gesendet …',
    required: 'Felder ohne «optional» sind Pflichtfelder.',
    errors: {
      name: 'Bitte geben Sie Ihren Namen an.',
      email: 'Bitte geben Sie eine gültige E-Mail-Adresse an.',
      message: 'Bitte beschreiben Sie kurz Ihr Anliegen.',
      consent: 'Bitte stimmen Sie der Verwendung Ihrer Angaben zu.',
    },
    success: { title: 'Vielen Dank.', text: 'Ihre Anfrage ist bei uns eingegangen. Wir melden uns persönlich bei Ihnen.' },
    mail: {
      title: 'Fast geschafft.',
      text: 'Ihr E-Mail-Programm hat sich mit Ihrer Nachricht geöffnet. Senden Sie sie dort ab, dann ist Ihre Anfrage bei uns.',
      notOpened: 'Hat sich nichts geöffnet? Kopieren Sie die Nachricht und senden Sie sie an',
      copy: 'Nachricht kopieren',
      copied: 'Kopiert',
    },
    failure: 'Das hat leider nicht geklappt. Bitte versuchen Sie es noch einmal oder schreiben Sie direkt an',
    mailFields: { name: 'Name', company: 'Unternehmen', email: 'E-Mail', phone: 'Telefon' },
  },
  hero: { pause: 'Bilder anhalten', play: 'Bilder abspielen' },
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
  notFound: { title: 'Seite nicht gefunden', text: 'Diese Seite gibt es nicht (mehr).', cta: 'Zur Startseite' },
};

/** the interface texts; the page content is typed in cms/site.ts (Copy) */
export type Interface = typeof de;
export default de;
