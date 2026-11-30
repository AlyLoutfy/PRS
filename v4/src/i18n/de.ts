// German (Swiss) — the copy of the Figma file (PRS_Rebranding / 03_Web Design), as it stands on 30 Nov 2026.
// Swiss orthography: "ss" instead of "ß". Strings the design does not contain (menu labels for screen readers,
// search, legal page) are marked "not in Figma".

const de = {
  code: 'de',
  htmlLang: 'de-CH',
  name: 'Deutsch',
  meta: {
    siteName: 'PRS Prime Re Solutions',
    description:
      'PRS ist ein unabhängiges Unternehmen erfahrener Aktuarinnen und Aktuare aus Zug: Modelle, Produkte und Prozesse, Standards und Regulierung – und die PRS Academy.',
  },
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
    // Figma "Drop-down" (desktop) and "Phone Drop-down"; "Aktuelles" is left out for now (no news on the site)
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
          { label: 'Kontakt', page: 'contact', phoneOnly: true },
        ],
      },
    ],
  },
  footer: {
    offices: { ch: 'Schweiz', latam: 'Lateinamerika', mx: 'Mexiko' },
    country: 'Schweiz',
    imprint: 'Impressum',
    privacy: 'Datenschutz',
    credits: 'Bildnachweis',
    linkedin: 'PRS auf LinkedIn',
    copyright: '© 2026 PRS Prime Re Solutions AG',
  },
  buttons: {
    more: 'Mehr erfahren',
    academy: 'Academy kennenlernen',
    team: 'Uns kennenlernen',
    overview: 'Leistungsüberblick ansehen',
    academyFull: 'Die PRS Academy kennenlernen',
    curriculum: 'Lehrplan ansehen',
    workshop: 'Workshop anfragen',
    seminar: 'Seminar anfragen',
    enquiry: 'Anfrage stellen',
    course: 'Anfragen',
  },
  // subject line of the e-mail the enquiry buttons open
  mail: { subject: 'Anfrage', event: 'Veranstaltung', general: 'Allgemeine Anfrage' },
  testimonials: [
    {
      quote: 'Wir schätzten die fachliche Strenge, das konstruktive Hinterfragen und das pragmatische Urteil von PRS.',
      by: 'Peter Middelkamp, Head of Financial Market and Credit Risk Modelling, Swiss Re',
    },
    {
      quote:
        'PRS hat nicht nur in Rekordzeit ein hochentwickeltes internes Risikomodell erstellt, sondern auch die Mitarbeitenden von Europa Re in dessen Anwendung geschult.',
      by: 'Eugene Gurenko, Lead Insurance Specialist, Weltbank',
    },
    {
      quote:
        'Sie haben die Ergebnisse unserem Verwaltungsrat brillant präsentiert. Über die erstklassige Qualität ihrer Arbeit hinaus haben sie uns mit Charme und Witz für sich gewonnen.',
      by: 'Alvaro Villamor, Chief Executive Officer, Telefónica Insurance',
    },
  ],
  event: {
    end: '2026-12-07T18:00:00+01:00',
    label: 'Kommende Veranstaltung',
    date: '27. November – 7. Dezember 2026',
    title: 'Aktuarielle Aufsicht im Rahmen von IFRS 17',
    text: 'Von den Grundlagen zur praktischen Anwendung: Der Workshop vermittelt Methoden zur Bewertung und aktuariellen Überprüfung der Umsetzung von IFRS 17. Praxisnahe Übungen vertiefen das Wissen.',
    meta: ['15 Stunden', '5 Termine', 'Auf Spanisch'],
  },
  home: {
    title: 'Aktuarielle Expertise aus Zug',
    slides: [
      {
        photo: 'a',
        title: 'Wissen wird stärker, wenn es angewendet, hinterfragt und geteilt wird.',
        sub: 'Deshalb beginnen wir jedes Mandat mit einer Frage und beenden es mit Wissen, das bei Ihnen bleibt.',
      },
      {
        photo: 'b',
        title: 'Ein Modell ist so gut wie die Fragen, die man ihm stellt.',
        sub: 'Deshalb analysieren wir jedes Modell gründlich, bevor wir es beurteilen.',
      },
      {
        photo: 'd',
        title: 'Ein Urteil ist so viel wert wie seine Unabhängigkeit.',
        sub: 'Deshalb haben wir keine externen Investoren und sind frei von fremden Interessen.',
      },
    ],
    intro: {
      label: 'Experts for Experts',
      text: 'PRS ist ein unabhängiges Unternehmen erfahrener Aktuarinnen und Aktuare mit der Überzeugung, dass Fachleute ein Gegenüber auf Augenhöhe verdienen. Gegründet 2011 in Zug, arbeitet PRS heute in fünf Ländern und gehört vollständig seinen Mitarbeitenden.',
    },
    services: {
      title: 'Unsere Leistungen',
      label: 'Tailored Thinking',
      text: 'Keine Situation gleicht der anderen. Deshalb erarbeiten wir jede Antwort aus Ihren Daten und innerhalb Ihres regulatorischen Rahmens. Unter mehreren plausiblen Optionen wählen wir auf Basis unserer Erfahrung die fachlich überzeugendste.',
    },
    method: {
      title: 'Genau in der Methode, unkompliziert in der Zusammenarbeit.',
      text: 'Seit unserer Gründung steht PRS für aktuarielle Arbeit, die nachfragt, nachrechnet und nachvollziehbar bleibt. Sie haben direkten Zugang zu uns und arbeiten vom ersten Gespräch bis zum Abschluss mit denselben Ansprechpersonen.',
      alt: 'Verschneiter Berghang über einer Staumauer',
    },
    trio: [
      { key: 'models', title: 'Modelle', text: 'Wir entwickeln und prüfen Modelle für Tarifierung, Reservierung und Solvenz.' },
      { key: 'products', title: 'Produkte & Prozesse', text: 'Wir entwickeln Produkte und Modelle, gestalten Prozesse und machen Daten auswertbar.' },
      { key: 'standards', title: 'Standards & Regulierung', text: 'Wir prüfen, ob Ihre Modelle und Prozesse den geltenden Vorschriften genügen, und zeigen, wo sie es nicht tun.' },
    ],
    approach: {
      title: 'Unsere Arbeitsweise',
      practice: {
        title: 'Expertise in Practice',
        text: 'Wir wenden unser Wissen an: Wir entwickeln und prüfen aktuarielle Modelle und übernehmen aktuarielle Funktionen. Wo keine fertige Methode existiert, erarbeiten wir sie.',
      },
      shared: {
        title: 'Expertise Shared',
        text: 'Wir geben unser Wissen weiter: an Ihre Teams im Mandat, an Fachleute in der PRS Academy und an den Berufsstand in den Aktuarvereinigungen.',
      },
    },
    audience: {
      title: 'Für alle, die Risiken tragen oder beaufsichtigen.',
      text: 'Wir arbeiten für Lebens-, Nichtlebens-, Unfall- und Krankenversicherer, Rückversicherer und Captives, von der kleinen Gesellschaft bis zum Konzern. Manche begleiten wir seit über zehn Jahren, andere für eine einzige, schwierige Frage.',
      alt: 'Wandernde auf einem Gletscher zwischen steilen Hängen',
    },
    clients: { title: 'Unsere Kunden' },
  },
  expertise: {
    title: 'Expertise',
    intro: {
      label: 'Unsere Expertise',
      text: 'Versicherungsentscheidungen beruhen auf Modellen, Daten und Vorschriften, die sich laufend ändern. Deshalb hinterfragen wir Annahmen, bevor wir sie verwenden, und erarbeiten Ergebnisse, die in der Praxis bestehen. Dafür arbeiten wir in drei Feldern: Modelle, Produkte und Prozesse sowie Standards und Regulierung.',
    },
    services: [
      {
        key: 'models',
        title: 'Modelle',
        text: 'Wir gestalten Ihre finanziellen und wirtschaftlichen Systeme mit aktuariellen Modellen.',
        bullets: ['Tarifierung', 'Reservierung', 'Risiko-, Kapital- und Solvenzmodelle'],
      },
      {
        key: 'products',
        title: 'Produkte & Prozesse',
        text: 'Wir entwickeln Produkte, optimieren Rückversicherung und gestalten aktuarielle Abläufe.',
        bullets: ['Produktentwicklung', 'Rückversicherungsoptimierung', 'Aktuarielle Prozesse', 'Compliance und Governance'],
      },
      {
        key: 'standards',
        title: 'Standards & Regulierung',
        text: 'Wir sorgen dafür, dass Ihre Produkte und Prozesse den geltenden Regeln entsprechen.',
        bullets: [
          'Solvenzregime SST und Solvency II',
          'Verantwortlicher Aktuar und Versicherungsmathematische Funktion',
          'Regulatorische Umsetzung',
          'Compliance und Berichterstattung',
        ],
      },
    ],
    approach: {
      title: 'Unsere Arbeitsweise',
      label: 'Die Säulen der PRS',
      text: 'Wir lösen aktuarielle Fragen und stärken dabei Ihre Teams. Deshalb wenden wir unser Wissen an, hinterfragen es in jedem Mandat und geben es weiter. So bleibt es nicht bei uns, sondern wächst bei Ihnen und im Berufsstand.',
      practice: {
        title: 'Expertise in Practice',
        text: 'Wir entwickeln aktuarielle Modelle. Wir übernehmen Aufgaben und Rollen wie die des Verantwortlichen Aktuars oder der Versicherungsmathematischen Funktion. Wir prüfen bestehende Modelle und arbeiten an Fragen, auf die es noch keine Standardantwort gibt. Dabei verbinden wir aktuelle Erkenntnisse aus der Wissenschaft mit einer pragmatischen Umsetzung bei Ihnen.',
      },
      shared: {
        title: 'Expertise Shared',
        text: 'Am Ende eines Mandats übergeben wir Modelle, Werkzeuge und Dokumentation vollständig und schulen bei Bedarf Ihre Teams in der Anwendung. So stärken wir Ihre eigenen Fähigkeiten. Aus demselben Gedanken entstand die PRS Academy.',
      },
    },
    academy: {
      title: 'PRS Academy',
      label: 'Wissen weitergeben',
      text: 'Wissen soll nicht nur in Mandaten wirken. Deshalb unterrichten wir in der PRS Academy Fachleute, die aktuarielle Methoden in ihrer eigenen Arbeit anwenden. In massgeschneiderten Inhouse-Ausbildungen bei Ihnen, externen Workshops und Seminaren verbinden wir den aktuellen Stand des Fachs mit der Praxis.',
      card: { title: 'PRS Academy', text: 'Weiterbildungen, in denen Sie aktuarielle Theorie in die Praxis umsetzen.' },
    },
    clients: {
      title: 'Unsere Kunden',
      label: 'Unsere Kunden',
      text: 'Seit 2011 arbeiten wir für Erst- und Rückversicherer, Captives und Regulatoren. Unsere Ansprechpersonen bewerten, steuern oder prüfen Risiken: als Aktuare, Risikomanager, Finanzverantwortliche, in der internen Revision oder bei der Aufsicht.',
    },
  },
  about: {
    title: 'Über uns',
    intro: {
      label: 'Über uns',
      text: 'Wir sind erfahrene Aktuarinnen und Aktuare mit direktem Zugang für unsere Kunden. Deshalb haben Sie vom ersten Gespräch bis zum Abschluss dieselben Ansprechpersonen.',
    },
    // the sixth card of the design ("Aktuelles") is left out for now
    cards: [
      { key: 'story', title: 'Unsere Geschichte', art: 'census', text: 'PRS wurde 2011 in Zug gegründet. Seit 2015 gibt die PRS Academy unser Wissen an Fachleute weiter.' },
      { key: 'team', title: 'Unser Team', art: 'harvesters', text: 'Unser Team vereint Aktuarinnen und Aktuare mit umfangreicher Erfahrung in verschiedenen Disziplinen und Märkten.', cta: 'team' },
      { key: 'ownership', title: 'Eigentum & Unabhängigkeit', art: 'gisze', text: 'PRS gehört vollständig seinen Mitarbeitenden. Wir haben keine externen Investoren und sind frei von fremden Interessen.' },
      { key: 'reach', title: 'Internationale Reichweite', art: 'ambassadors', text: 'Wir arbeiten in der Schweiz, Slowenien, Mexiko, Peru und Ecuador. Unsere Kunden sitzen weltweit, von klein bis gross.' },
      { key: 'overview', title: 'Leistungsüberblick', art: 'goldsmith', text: 'Unser Fachwissen reicht von Modellen über Produkte und Prozesse bis zu Standards und Regulierung.', cta: 'overview' },
    ],
  },
  team: {
    title: 'Team',
    label: 'Unser Team',
    text: 'Eine aktuarielle Frage verlangt selten nur ein Fachgebiet. Deshalb vereint PRS Aktuarinnen und Aktuare mit sich ergänzender Expertise in fünf Ländern. Für jedes Mandat stellen wir das passende Team zusammen, mit dem Sie direkt und auf Augenhöhe arbeiten.',
    cv: 'Lebenslauf',
    email: 'E-Mail',
    cvOf: 'Lebenslauf von',
    emailTo: 'E-Mail an',
  },
  academy: {
    title: 'PRS Academy',
    intro: {
      label: 'PRS Academy',
      text: 'Wissen wird stärker, wenn man es teilt. Deshalb unterrichten wir seit 2015 in der PRS Academy Fachleute, die Risiken bewerten, steuern oder prüfen. In Workshops, Seminaren und Inhouse-Ausbildungen bei Ihnen bringen wir den akademischen Stand des Fachs in die Praxis.',
    },
    stats: [
      { value: 900, suffix: '+', label: 'Alumni' },
      { value: 8, suffix: '', label: 'Unterrichtssprachen' },
      { value: 11, suffix: '', label: 'Jahre PRS Academy' },
    ],
    offer: 'Unser Angebot',
    formats: [
      {
        key: 'workshop',
        title: 'Workshop (16 Stunden)',
        text: 'Ein Workshop behandelt ein Thema in 16 Stunden, von den Grundlagen bis zu fortgeschrittenen Methoden. Erfahrene PRS-Aktuare unterrichten. Auf Anfrage führen wir den Workshop auch bei Ihnen im Haus durch.',
      },
      {
        key: 'seminar',
        title: 'Seminar (3 Stunden)',
        text: 'Ein Seminar vermittelt in 3 Stunden einen kompakten Einstieg in ein Thema. Erfahrene PRS-Aktuare unterrichten. Es eignet sich, wenn Sie ein neues Gebiet zuerst kennenlernen möchten. Auf Anfrage führen wir das Seminar auch bei Ihnen im Haus durch.',
      },
    ],
    curriculum: { title: 'Unser Lehrplan', label: 'Unser Lehrplan' },
    enquiry: {
      label: 'Anfrage',
      text: 'Sie interessieren sich für einen Workshop oder ein Seminar? Nennen Sie uns Ihr Thema, und wir melden uns bei Ihnen.',
    },
  },
  curriculum: {
    title: 'Lehrplan',
    label: 'Unser Lehrplan',
    text: 'Wir unterrichten 19 Themen aus Risikomodellierung, Solvenz, Reservierung und Rückversicherung. Jedes davon können Sie bei uns anfragen, einzeln oder kombiniert, auf Wunsch auch bei Ihnen im Haus.',
    enquiry: {
      label: 'Anfrage',
      text: 'Sie möchten mehrere Module kombinieren oder haben Fragen zu Inhalt und Ablauf? Schreiben Sie uns, was Ihr Team braucht, und wir melden uns bei Ihnen.',
    },
  },
  // v4: enquiry form on the contact page
  form: {
    label: 'Anfrage',
    intro: 'Schreiben Sie uns, worum es geht. Sie arbeiten vom ersten Gespräch bis zum Abschluss mit denselben Ansprechpersonen.',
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
  contact: { title: 'Kontakt' },
  // not in Figma
  legal: {
    title: 'Impressum & Datenschutz',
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

export type Content = typeof de;
export default de;
