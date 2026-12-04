// The PRS website content: one document per page, plus the shared parts (event, testimonials, client logos,
// offices, settings). Every text is in German, English and Spanish. The layout itself stays in the website
// code, so nothing here can break the design.
import {defineArrayMember, defineField, defineType} from 'sanity'
import {labelText, lb, ls, lt, picture, titleText} from './fields'

const collapsible = {collapsible: true, collapsed: false}

/** text with a photograph next to it ("Text + Bild" in the design) */
const textPhoto = (name: string, title: string, group?: string) =>
  defineField({
    name,
    title,
    type: 'object',
    group,
    options: collapsible,
    fields: [
      lt('title', 'Titel (gross)'),
      lt('text', 'Text'),
      picture('image', 'Foto', {
        required: true,
        description: 'Gezeigt im Querformat 580 × 440 (Handy: über dem Text).',
      }),
      picture('imagePortrait', 'Foto für iPad (optional)', {
        description:
          'Eigener Ausschnitt im Hochformat (298 × 420) für iPads. Leer: der Fokuspunkt des Fotos bestimmt den Ausschnitt.',
      }),
      ls('alt', 'Bildbeschreibung', {description: 'Für Screenreader und Suchmaschinen: was ist auf dem Foto zu sehen?'}),
    ],
  })

const page = (name: string, title: string, group?: string) =>
  ls(name, title, {description: 'Im Browser-Tab und in Suchergebnissen.', group})

export const settings = defineType({
  name: 'settings',
  title: 'Allgemein',
  type: 'document',
  fields: [
    lt('metaDescription', 'Beschreibung für Suchmaschinen', {
      description: 'Erscheint in Suchergebnissen und beim Teilen von Links, wenn eine Seite keine eigene Beschreibung hat.',
    }),
    defineField({
      name: 'email',
      title: 'E-Mail-Adresse für Anfragen',
      type: 'string',
      description: 'Erscheint bei den Standorten; Anfragen gehen an diese Adresse.',
      validation: (r) => r.required().email(),
    }),
    defineField({name: 'linkedin', title: 'LinkedIn-Seite von PRS', type: 'url', validation: (r) => r.required()}),
    defineField({
      name: 'photoCredit',
      title: 'Fotografie (Bildnachweis)',
      type: 'string',
      description: 'Wer die Fotos der Startseite gemacht hat; erscheint im Bildnachweis.',
    }),
    defineField({
      name: 'buttons',
      title: 'Beschriftung der Buttons',
      type: 'object',
      options: {collapsible: true, collapsed: true},
      fields: [
        ls('more', '«Mehr erfahren»', {description: 'Startseite (Unsere Leistungen) und kommende Veranstaltung'}),
        ls('academy', '«Academy kennenlernen»', {description: 'Startseite, Karte «Shared Expertise»'}),
        ls('academyPrs', '«PRS Academy kennenlernen»', {description: 'Über uns, Karte «Unsere Geschichte»'}),
        ls('team', '«Uns kennenlernen»', {description: 'Über uns, Karte «Unser Team»'}),
        ls('overview', '«Expertise ansehen»', {description: 'Über uns, Karte «Expertise»'}),
        ls('news', '«Aktuelles lesen»', {description: 'Über uns, Karte «Aktuelles» (führt zur LinkedIn-Seite von PRS)'}),
        ls('academyFull', '«Die PRS Academy kennenlernen»', {description: 'Expertise, Karte «PRS Academy»'}),
        ls('reviews', '«Kundenrezensionen ansehen»', {
          description: 'Expertise, Einleitung «Unsere Kunden» (nur am Computer); führt zu den Kundenstimmen auf der Startseite',
        }),
        ls('curriculum', '«Lehrplan ansehen»', {description: 'PRS Academy, «Unser Lehrplan»'}),
        ls('workshop', '«Workshop anfragen»', {description: 'PRS Academy, Unser Angebot'}),
        ls('seminar', '«Seminar anfragen»', {description: 'PRS Academy, Unser Angebot'}),
        ls('enquiry', '«Anfrage stellen»', {description: 'Am Ende der Seiten PRS Academy und Lehrplan'}),
        ls('course', '«Anfragen»', {description: 'Lehrplan, auf jeder Themen-Karte'}),
      ],
    }),
  ],
  preview: {prepare: () => ({title: 'Allgemein'})},
})

/** a figure with its label (Figma "Zahlen"): the home page and the PRS Academy */
const stat = defineArrayMember({
  type: 'object',
  name: 'stat',
  title: 'Zahl',
  fields: [
    defineField({name: 'value', title: 'Zahl', type: 'number', validation: (r) => r.required().min(0)}),
    defineField({name: 'suffix', title: 'Zusatz', type: 'string', description: 'z. B. «+»'}),
    ls('label', 'Beschriftung'),
  ],
  preview: {
    select: {value: 'value', suffix: 'suffix', label: 'label.de'},
    prepare: ({value, suffix, label}) => ({title: `${value ?? ''}${suffix ?? ''}`, subtitle: label}),
  },
})

export const home = defineType({
  name: 'home',
  title: 'Startseite',
  type: 'document',
  groups: [
    {name: 'hero', title: 'Bilder oben', default: true},
    {name: 'sections', title: 'Abschnitte'},
  ],
  fields: [
    page('title', 'Seitentitel', 'sections'),
    defineField({
      name: 'slides',
      title: 'Wechselnde Bilder',
      type: 'array',
      group: 'hero',
      description: 'Die Bilder wechseln automatisch. Reihenfolge durch Ziehen ändern.',
      validation: (r) => r.required().min(1).max(5),
      of: [
        defineArrayMember({
          type: 'object',
          name: 'slide',
          title: 'Bild',
          fields: [
            lt('title', 'Titel'),
            lt('sub', 'Untertitel'),
            picture('image', 'Foto (Desktop)', {
              required: true,
              description: 'Gezeigt im Querformat 1440 × 700. Mit dem Zuschneide-Werkzeug den Ausschnitt festlegen.',
            }),
            picture('imageTablet', 'Foto für iPad (optional)', {
              description:
                'Eigener Ausschnitt für iPads (834 × 700). Leer: der Fokuspunkt des Desktop-Fotos bestimmt den Ausschnitt.',
            }),
            picture('imagePhone', 'Foto für Handy (optional)', {
              description:
                'Eigener Ausschnitt für Handys (Hochformat 390 × 600). Leer: der Fokuspunkt des Desktop-Fotos bestimmt den Ausschnitt.',
            }),
            defineField({
              name: 'link',
              title: 'Text führt zu',
              type: 'string',
              description: 'Die Seite, die sich öffnet, wenn man auf den Text des Bildes (Titel oder Untertitel) klickt.',
              options: {
                list: [
                  {title: 'Kein Link', value: 'none'},
                  {title: 'PRS Academy', value: 'academy'},
                  {title: 'Expertise', value: 'expertise'},
                  {title: 'Über uns', value: 'about'},
                  {title: 'Unser Team', value: 'team'},
                  {title: 'Lehrplan', value: 'curriculum'},
                  {title: 'Kontakt', value: 'contact'},
                ],
                layout: 'radio',
              },
              initialValue: 'none',
            }),
          ],
          preview: {select: {title: 'title.de', media: 'image'}},
        }),
      ],
    }),
    labelText('intro', 'Einleitung', {group: 'sections'}),
    defineField({
      name: 'stats',
      title: 'Zahlen',
      type: 'array',
      group: 'sections',
      description: 'Unter der Einleitung: drei Zahlen nebeneinander (iPad und Handy untereinander).',
      of: [stat],
    }),
    defineField({
      name: 'services',
      title: 'Unsere Leistungen',
      type: 'object',
      group: 'sections',
      options: collapsible,
      fields: [ls('title', 'Titel'), ls('label', 'Kleiner Titel'), lt('text', 'Text')],
    }),
    textPhoto('method', 'Text und Foto («Genau in der Methode»)', 'sections'),
    defineField({
      name: 'trio',
      title: 'Die drei Felder',
      type: 'object',
      group: 'sections',
      description: 'Die bewegten Illustrationen gehören fest zu den drei Feldern; hier stehen ihre Texte.',
      options: collapsible,
      fields: [
        titleText('models', 'Modelle'),
        titleText('products', 'Produkte & Prozesse'),
        titleText('standards', 'Standards & Regulierung'),
      ],
    }),
    defineField({
      name: 'approach',
      title: 'Unsere Arbeitsweise',
      type: 'object',
      group: 'sections',
      options: collapsible,
      fields: [
        ls('title', 'Titel'),
        titleText('practice', 'Karte links', {}, [
          picture('image', 'Bild (optional)', {description: 'Querformat 610 × 433. Leer: graue Fläche.'}),
        ]),
        titleText('shared', 'Karte rechts', {}, [
          picture('image', 'Bild (optional)', {description: 'Querformat 610 × 433. Leer: graue Fläche.'}),
        ]),
      ],
    }),
    textPhoto('audience', 'Text und Foto («Für alle, die Risiken tragen»)', 'sections'),
    defineField({
      name: 'clients',
      title: 'Unsere Kunden',
      type: 'object',
      group: 'sections',
      description: 'Kundenstimmen und Logos werden unter «Kundenstimmen» und «Kunden-Logos» gepflegt.',
      options: collapsible,
      fields: [ls('title', 'Titel')],
    }),
  ],
  preview: {prepare: () => ({title: 'Startseite'})},
})

const service = (name: string, title: string) =>
  titleText(name, title, {}, [
    defineField({
      name: 'bullets',
      title: 'Aufzählung',
      type: 'array',
      of: [defineArrayMember({type: 'localeString'})],
    }),
  ])

export const expertise = defineType({
  name: 'expertise',
  title: 'Expertise',
  type: 'document',
  fields: [
    page('title', 'Seitentitel'),
    labelText('intro', 'Einleitung'),
    defineField({
      name: 'services',
      title: 'Die drei Felder',
      type: 'object',
      description: 'Die bewegten Illustrationen gehören fest zu den drei Feldern.',
      options: collapsible,
      fields: [
        service('models', 'Modelle'),
        service('products', 'Produkte & Prozesse'),
        service('standards', 'Standards & Regulierung'),
      ],
    }),
    defineField({
      name: 'approach',
      title: 'Unsere Arbeitsweise',
      type: 'object',
      options: collapsible,
      fields: [
        ls('title', 'Titel', {description: 'Links in der Einleitung des Abschnitts.'}),
        ls('label', 'Kleiner Titel (rot)', {description: 'Seit 2. Dez. 2026 nicht angezeigt (der Titel steht links in der Einleitung).'}),
        lt('text', 'Text'),
        titleText('practice', 'Karte links', {}, [defineField({name: 'painting', title: 'Gemälde', type: 'painting'})]),
        titleText('shared', 'Karte rechts', {}, [defineField({name: 'painting', title: 'Gemälde', type: 'painting'})]),
      ],
    }),
    defineField({
      name: 'academy',
      title: 'PRS Academy',
      type: 'object',
      options: collapsible,
      fields: [
        ls('title', 'Titel', {description: 'Links in der Einleitung des Abschnitts.'}),
        ls('label', 'Kleiner Titel (rot)', {description: 'Seit 2. Dez. 2026 nicht angezeigt (der Titel steht links in der Einleitung).'}),
        lt('text', 'Text'),
        titleText('card', 'Karte', {}, [defineField({name: 'painting', title: 'Gemälde', type: 'painting'})]),
      ],
    }),
    defineField({
      name: 'clients',
      title: 'Unsere Kunden',
      type: 'object',
      options: collapsible,
      fields: [
        ls('title', 'Titel', {description: 'Links in der Einleitung des Abschnitts.'}),
        ls('label', 'Kleiner Titel (rot)', {description: 'Seit 2. Dez. 2026 nicht angezeigt (der Titel steht links in der Einleitung).'}),
        lt('text', 'Text'),
      ],
    }),
  ],
  preview: {prepare: () => ({title: 'Expertise'})},
})

export const about = defineType({
  name: 'about',
  title: 'Über uns',
  type: 'document',
  fields: [
    page('title', 'Seitentitel'),
    labelText('intro', 'Einleitung'),
    defineField({
      name: 'cards',
      title: 'Karten',
      type: 'array',
      description: 'Reihenfolge durch Ziehen ändern.',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'card',
          title: 'Karte',
          fields: [
            ls('title', 'Titel'),
            lt('text', 'Text'),
            defineField({name: 'painting', title: 'Gemälde', type: 'painting', validation: (r) => r.required()}),
            defineField({
              name: 'cta',
              title: 'Button',
              type: 'string',
              options: {
                list: [
                  {title: 'Kein Button', value: 'none'},
                  {title: '«PRS Academy kennenlernen» → PRS Academy', value: 'academy'},
                  {title: '«Uns kennenlernen» → Team', value: 'team'},
                  {title: '«Expertise ansehen» → Expertise', value: 'overview'},
                  {title: '«Aktuelles lesen» → LinkedIn', value: 'news'},
                ],
                layout: 'radio',
              },
              initialValue: 'none',
            }),
          ],
          preview: {select: {title: 'title.de', media: 'painting.image'}},
        }),
      ],
    }),
  ],
  preview: {prepare: () => ({title: 'Über uns'})},
})

export const COUNTRIES = [
  {title: 'Schweiz', value: 'ch'},
  {title: 'Slowenien', value: 'si'},
  {title: 'Mexiko', value: 'mx'},
  {title: 'Peru', value: 'pe'},
  {title: 'Ecuador', value: 'ec'},
]

export const team = defineType({
  name: 'team',
  title: 'Team',
  type: 'document',
  groups: [
    {name: 'people', title: 'Personen', default: true},
    {name: 'texts', title: 'Texte'},
  ],
  fields: [
    defineField({
      name: 'members',
      title: 'Personen',
      type: 'array',
      group: 'people',
      description: 'Die Website zeigt das Team bei jedem Besuch in zufälliger Reihenfolge.',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'person',
          title: 'Person',
          fields: [
            defineField({
              name: 'name',
              title: 'Name',
              type: 'string',
              description: 'Mit akademischem Titel, z. B. «Dr. Frank Cuypers».',
              validation: (r) => r.required(),
            }),
            ls('title', 'Funktion', {description: 'z. B. «Aktuarin SAV».'}),
            defineField({
              name: 'country',
              title: 'Land',
              type: 'string',
              options: {list: COUNTRIES},
              validation: (r) => r.required(),
            }),
            picture('photo', 'Foto', {description: 'Quadratisch gezeigt. Ohne Foto erscheinen die Initialen.'}),
            defineField({
              name: 'email',
              title: 'E-Mail',
              type: 'string',
              description: 'Leer: «E-Mail» schreibt an die allgemeine Adresse (Allgemein → E-Mail-Adresse für Anfragen).',
              validation: (r) => r.email(),
            }),
            defineField({
              name: 'linkedin',
              title: 'LinkedIn-Profil',
              type: 'url',
              description: 'Ohne Angabe führt «Lebenslauf» zur LinkedIn-Seite von PRS.',
            }),
          ],
          preview: {select: {title: 'name', subtitle: 'title.de', media: 'photo'}},
        }),
      ],
    }),
    page('title', 'Seitentitel', 'texts'),
    ls('label', 'Kleiner Titel', {group: 'texts'}),
    lt('text', 'Einleitung', {group: 'texts'}),
    ls('cv', 'Beschriftung «Lebenslauf»', {group: 'texts'}),
    ls('email', 'Beschriftung «E-Mail»', {group: 'texts'}),
  ],
  preview: {prepare: () => ({title: 'Team'})},
})

const format = (name: string, title: string) =>
  titleText(name, title, {}, [
    picture('image', 'Bild (optional)', {description: 'Querformat 610 × 433. Leer: graue Fläche.'}),
  ])

export const academy = defineType({
  name: 'academy',
  title: 'PRS Academy',
  type: 'document',
  fields: [
    page('title', 'Seitentitel'),
    labelText('intro', 'Einleitung'),
    defineField({
      name: 'stats',
      title: 'Zahlen',
      type: 'array',
      description: 'Die Zahlen zählen beim Scrollen hoch.',
      of: [
        stat,
      ],
    }),
    ls('offer', 'Titel «Unser Angebot»', {description: 'Seit 2. Dez. 2026 nicht sichtbar; nur noch für Screenreader (Workshop und Seminar).'}),
    defineField({
      name: 'formats',
      title: 'Workshop und Seminar',
      type: 'object',
      options: collapsible,
      fields: [format('workshop', 'Workshop'), format('seminar', 'Seminar')],
    }),
    defineField({
      name: 'curriculum',
      title: 'Lehrplan (Liste der Themen)',
      type: 'object',
      description: 'Die Themen selbst werden unter «Lehrplan» gepflegt.',
      options: collapsible,
      fields: [
        ls('title', 'Titel', {description: 'Links in der Einleitung über der Liste.'}),
        lt('text', 'Text', {
          description: 'Rechts in der Einleitung, über dem Button «Lehrplan ansehen» (im Entwurf noch ein Platzhalter, daher rot).',
        }),
        ls('label', 'Kleiner Titel', {description: 'Seit 2. Dez. 2026 nicht angezeigt.'}),
      ],
    }),
    labelText('enquiry', 'Anfrage (Ende der Seite)'),
  ],
  preview: {prepare: () => ({title: 'PRS Academy'})},
})

export const curriculum = defineType({
  name: 'curriculum',
  title: 'Lehrplan',
  type: 'document',
  groups: [
    {name: 'courses', title: 'Themen', default: true},
    {name: 'texts', title: 'Texte'},
  ],
  fields: [
    defineField({
      name: 'courses',
      title: 'Themen',
      type: 'array',
      group: 'courses',
      description: 'Reihenfolge durch Ziehen ändern.',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'course',
          title: 'Thema',
          fields: [
            ls('title', 'Titel'),
            lt('text', 'Beschreibung'),
            defineField({
              name: 'format',
              title: 'Format',
              type: 'string',
              options: {
                list: [
                  {title: 'Workshop', value: 'workshop'},
                  {title: 'Seminar', value: 'seminar'},
                ],
                layout: 'radio',
                direction: 'horizontal',
              },
              validation: (r) => r.required(),
            }),
            defineField({name: 'hours', title: 'Stunden', type: 'number', validation: (r) => r.required().min(1)}),
            defineField({
              name: 'anchor',
              title: 'Anker',
              type: 'slug',
              description: 'Kurzname in der Adresse (…/curriculum/#anker). Nach dem Veröffentlichen nicht mehr ändern.',
              options: {source: (_doc, ctx) => (ctx.parent as {title?: {de?: string}})?.title?.de ?? ''},
              validation: (r) => r.required(),
            }),
          ],
          preview: {
            select: {title: 'title.de', format: 'format', hours: 'hours'},
            prepare: ({title, format: f, hours}) => ({
              title,
              subtitle: `${f === 'seminar' ? 'Seminar' : 'Workshop'} · ${hours ?? '?'} Stunden`,
            }),
          },
        }),
      ],
    }),
    page('title', 'Seitentitel', 'texts'),
    ls('label', 'Kleiner Titel', {group: 'texts'}),
    lt('text', 'Einleitung', {group: 'texts'}),
    labelText('enquiry', 'Anfrage (Ende der Seite)', {group: 'texts'}),
  ],
  preview: {prepare: () => ({title: 'Lehrplan'})},
})

export const contact = defineType({
  name: 'contact',
  title: 'Kontakt',
  type: 'document',
  fields: [
    page('title', 'Seitentitel'),
    ls('formLabel', 'Titel der Kontaktseite', {description: 'Links in der Einleitung, z. B. «Kontakt».'}),
    lt('formIntro', 'Einleitung der Kontaktseite', {description: 'Text über dem Anfrageformular (rot, wie im Design).'}),
  ],
  preview: {prepare: () => ({title: 'Kontakt'})},
})

export const legal = defineType({
  name: 'legal',
  title: 'Impressum & Datenschutz',
  type: 'document',
  fields: [
    page('title', 'Seitentitel'),
    lb('imprint', 'Impressum', {
      description: 'Unter Firmenname, Adresse, Telefon und E-Mail. Leer: Hinweis, dass der Text folgt.',
    }),
    lb('privacy', 'Datenschutzerklärung', {description: 'Leer: Hinweis, dass der Text folgt.'}),
  ],
  preview: {prepare: () => ({title: 'Impressum & Datenschutz'})},
})

export const event = defineType({
  name: 'event',
  title: 'Kommende Veranstaltung',
  type: 'document',
  fields: [
    defineField({
      name: 'show',
      title: 'Auf der Website zeigen',
      type: 'boolean',
      description: 'Erscheint auf den Seiten PRS Academy und Lehrplan.',
      initialValue: true,
    }),
    defineField({
      name: 'end',
      title: 'Ende der Veranstaltung',
      type: 'datetime',
      description: 'Danach verschwindet die Karte von selbst.',
      options: {dateFormat: 'DD.MM.YYYY', timeFormat: 'HH:mm'},
      validation: (r) => r.required(),
    }),
    ls('label', 'Kleiner Titel', {description: 'z. B. «Kommende Veranstaltung».'}),
    ls('date', 'Datum (wie angezeigt)', {description: 'z. B. «27. November – 7. Dezember 2026».'}),
    ls('title', 'Titel'),
    lt('text', 'Text'),
    defineField({
      name: 'meta',
      title: 'Eckdaten',
      type: 'array',
      description: 'z. B. «15 Stunden», «5 Termine», «Auf Spanisch».',
      of: [defineArrayMember({type: 'localeString'})],
    }),
    picture('image', 'Bild (optional)', {description: 'Leer: graue Fläche.'}),
  ],
  preview: {select: {title: 'title.de', subtitle: 'date.de'}},
})

export const testimonials = defineType({
  name: 'testimonials',
  title: 'Kundenstimmen',
  type: 'document',
  fields: [
    defineField({
      name: 'items',
      title: 'Kundenstimmen',
      type: 'array',
      description: 'Erscheinen auf der Startseite und auf der Seite PRS Academy. Reihenfolge durch Ziehen ändern.',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'testimonial',
          title: 'Kundenstimme',
          fields: [lt('quote', 'Zitat'), ls('by', 'Person, Funktion, Unternehmen')],
          preview: {select: {title: 'by.de', subtitle: 'quote.de'}},
        }),
      ],
    }),
  ],
  preview: {prepare: () => ({title: 'Kundenstimmen'})},
})

export const clients = defineType({
  name: 'clients',
  title: 'Kunden-Logos',
  type: 'document',
  fields: [
    defineField({
      name: 'items',
      title: 'Logos',
      type: 'array',
      description: 'Laufen langsam durch, in dieser Reihenfolge. Reihenfolge durch Ziehen ändern.',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'client',
          title: 'Logo',
          fields: [
            defineField({name: 'name', title: 'Name', type: 'string', validation: (r) => r.required()}),
            defineField({
              name: 'logo',
              title: 'Logo',
              type: 'image',
              description: 'PNG oder SVG mit transparentem Hintergrund, in Schwarz/Grau. Wird 30 px hoch gezeigt.',
              validation: (r) => r.required().assetRequired(),
            }),
            defineField({
              name: 'scale',
              title: 'Grössenkorrektur',
              type: 'number',
              description: '1 = normal. Kleiner als 1 verkleinert ein Logo, das zu gross wirkt (z. B. 0.95).',
              initialValue: 1,
              validation: (r) => r.min(0.5).max(1.5),
            }),
          ],
          preview: {select: {title: 'name', media: 'logo'}},
        }),
      ],
    }),
  ],
  preview: {prepare: () => ({title: 'Kunden-Logos'})},
})

export const offices = defineType({
  name: 'offices',
  title: 'Standorte',
  type: 'document',
  fields: [
    defineField({
      name: 'items',
      title: 'Standorte',
      type: 'array',
      description: 'Erscheinen über der Fusszeile jeder Seite und auf der Seite Kontakt. Der erste Standort ist der Hauptsitz (Impressum).',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'office',
          title: 'Standort',
          fields: [
            ls('name', 'Name', {description: 'z. B. «Schweiz» oder «Lateinamerika».'}),
            defineField({
              name: 'address',
              title: 'Adresse (Zeilen)',
              type: 'array',
              of: [defineArrayMember({type: 'string'})],
              description: 'Eine Zeile pro Eintrag, z. B. «PRS», «Raingässli 1», «6300 Zug». Leer lassen, wenn nur Telefon.',
            }),
            ls('country', 'Land (unter der Adresse)', {required: false}),
            defineField({name: 'phone', title: 'Telefon', type: 'string', validation: (r) => r.required()}),
          ],
          preview: {select: {title: 'name.de', subtitle: 'phone'}},
        }),
      ],
    }),
  ],
  preview: {prepare: () => ({title: 'Standorte'})},
})

export const documentTypes = [
  home,
  expertise,
  academy,
  curriculum,
  about,
  team,
  contact,
  legal,
  event,
  testimonials,
  clients,
  offices,
  settings,
]
