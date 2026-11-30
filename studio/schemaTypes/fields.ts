// Building blocks for the PRS content model: texts in German, English and Spanish side by side, pictures with
// a crop and focus point, and paintings with their museum label.
import {defineArrayMember, defineField, defineType, type Rule} from 'sanity'

export const LANGUAGES = [
  {id: 'de', title: 'Deutsch'},
  {id: 'en', title: 'English'},
  {id: 'es', title: 'Español'},
] as const

type Localized = Partial<Record<(typeof LANGUAGES)[number]['id'], unknown>> | undefined
const filled = (v: unknown) =>
  Array.isArray(v) ? v.length > 0 : typeof v === 'string' ? v.trim() !== '' : v != null

/** German is required (where the design needs the text); English and Spanish only warn: the site shows German until they are filled. */
const localizedRules = (required: boolean) => (rule: Rule) => [
  rule.custom((v: Localized) =>
    !required || filled(v?.de) ? true : 'Bitte den deutschen Text eingeben.',
  ),
  rule
    .custom((v: Localized) =>
      !filled(v?.de) || (filled(v?.en) && filled(v?.es))
        ? true
        : 'Englisch oder Spanisch fehlt – dort erscheint vorerst der deutsche Text.',
    )
    .warning(),
]

const localized = (name: string, title: string, field: Record<string, unknown>) =>
  defineType({
    name,
    title,
    type: 'object',
    options: {collapsible: false},
    fields: LANGUAGES.map((l) => defineField({name: l.id, title: l.title, ...field} as never)),
  })

export const localeString = localized('localeString', 'Text', {type: 'string'})
export const localeText = localized('localeText', 'Text', {type: 'text', rows: 3})
export const localeBlock = localized('localeBlock', 'Text', {
  type: 'array',
  of: [
    defineArrayMember({
      type: 'block',
      styles: [
        {title: 'Absatz', value: 'normal'},
        {title: 'Zwischentitel', value: 'h3'},
      ],
      lists: [
        {title: 'Aufzählung', value: 'bullet'},
        {title: 'Nummeriert', value: 'number'},
      ],
      marks: {
        decorators: [
          {title: 'Fett', value: 'strong'},
          {title: 'Kursiv', value: 'em'},
        ],
        annotations: [
          {
            name: 'link',
            title: 'Link',
            type: 'object',
            fields: [
              defineField({
                name: 'href',
                title: 'Adresse',
                type: 'url',
                validation: (r) => r.uri({scheme: ['http', 'https', 'mailto', 'tel']}),
              }),
            ],
          },
        ],
      },
    }),
  ],
})

interface FieldOptions {
  description?: string
  required?: boolean
  group?: string | string[]
  fieldset?: string
}

/** single-line text in DE / EN / ES */
export const ls = (name: string, title: string, o: FieldOptions = {}) =>
  defineField({
    name,
    title,
    type: 'localeString',
    description: o.description,
    group: o.group,
    fieldset: o.fieldset,
    validation: localizedRules(o.required ?? true),
  })

/** paragraph in DE / EN / ES */
export const lt = (name: string, title: string, o: FieldOptions = {}) =>
  defineField({
    name,
    title,
    type: 'localeText',
    description: o.description,
    group: o.group,
    fieldset: o.fieldset,
    validation: localizedRules(o.required ?? true),
  })

/** rich text (paragraphs, subheadings, lists, links) in DE / EN / ES */
export const lb = (name: string, title: string, o: FieldOptions = {}) =>
  defineField({
    name,
    title,
    type: 'localeBlock',
    description: o.description,
    group: o.group,
    fieldset: o.fieldset,
    validation: localizedRules(o.required ?? false),
  })

/** picture with crop and focus point ("Hotspot") */
export const picture = (name: string, title: string, o: FieldOptions = {}) =>
  defineField({
    name,
    title,
    type: 'image',
    options: {hotspot: true},
    description: o.description,
    group: o.group,
    fieldset: o.fieldset,
    validation: o.required ? (r) => r.required().assetRequired() : undefined,
  })

/** a section heading with its text: the "Einleitung" pattern of the design (small label, large text) */
export const labelText = (name: string, title: string, o: FieldOptions & {labelTitle?: string} = {}) =>
  defineField({
    name,
    title,
    type: 'object',
    description: o.description,
    group: o.group,
    options: {collapsible: true, collapsed: false},
    fields: [ls('label', o.labelTitle ?? 'Kleiner Titel'), lt('text', 'Text')],
  })

/** title + text (the cards of the design) */
export const titleText = (name: string, title: string, o: FieldOptions = {}, extra: ReturnType<typeof defineField>[] = []) =>
  defineField({
    name,
    title,
    type: 'object',
    description: o.description,
    group: o.group,
    options: {collapsible: true, collapsed: false},
    fields: [ls('title', 'Titel'), lt('text', 'Text'), ...extra],
  })

/** A painting with its museum label. The caption "Titel, Künstler, Jahr" is shown bottom left on the picture. */
export const painting = defineType({
  name: 'painting',
  title: 'Gemälde',
  type: 'object',
  options: {collapsible: true, collapsed: false},
  fields: [
    picture('image', 'Bild', {
      required: true,
      description:
        'Wird im Format 397 × 281 (Querformat) gezeigt. Mit dem Zuschneide-Werkzeug (Stift-Symbol) den sichtbaren Ausschnitt festlegen.',
    }),
    ls('title', 'Titel des Werks'),
    ls('artist', 'Künstler'),
    ls('year', 'Jahr', {description: 'z. B. «1566» oder «um 1668–1670».'}),
    defineField({
      name: 'collection',
      title: 'Sammlung / Museum',
      type: 'string',
      description: 'Erscheint im Bildnachweis (Impressum-Seite).',
    }),
  ],
  preview: {
    select: {title: 'title.de', artist: 'artist.de', year: 'year.de', media: 'image'},
    prepare: ({title, artist, year, media}) => ({
      title: title || 'Gemälde',
      subtitle: [artist, year].filter(Boolean).join(', '),
      media,
    }),
  },
})

export const fieldTypes = [localeString, localeText, localeBlock, painting]
