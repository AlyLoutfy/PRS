// Building blocks for the PRS content model: texts in German, English and Spanish side by side, pictures with
// a crop and focus point, and paintings with their museum label. The Studio itself is in English.
import {defineArrayMember, defineField, defineType, type ImageRule, type Rule} from 'sanity'
import {filled, LANGUAGES, LocaleField, LocaleInput, localePreview} from '../languages'

type Localized = Partial<Record<(typeof LANGUAGES)[number]['id'], unknown>> | undefined

/** German is required (where the design needs the text); English and Spanish only warn: the site shows German until they are filled. */
const localizedRules = (required: boolean) => (rule: Rule) => [
  rule.custom((v: Localized) =>
    !required || filled(v?.de) ? true : 'Please enter the German text.',
  ),
  rule
    .custom((v: Localized) =>
      !filled(v?.de) || (filled(v?.en) && filled(v?.es))
        ? true
        : 'English or Spanish is missing – the German text is shown there for now.',
    )
    .warning(),
]

/** a text in the three languages; the form shows the language chosen at the top of the page (../languages.tsx) */
const localized = (name: string, title: string, field: Record<string, unknown>) =>
  defineType({
    name,
    title,
    type: 'object',
    options: {collapsible: false},
    components: {field: LocaleField, input: LocaleInput},
    fields: LANGUAGES.map((l) => defineField({name: l.id, title: l.title, ...field} as never)),
    // as an item of a list (e.g. bullet points): its text
    preview: localePreview({select: {title: 'de'}}),
  })

export const localeString = localized('localeString', 'Text', {type: 'string'})
export const localeText = localized('localeText', 'Text', {type: 'text', rows: 3})
export const localeBlock = localized('localeBlock', 'Text', {
  type: 'array',
  of: [
    defineArrayMember({
      type: 'block',
      styles: [
        {title: 'Paragraph', value: 'normal'},
        {title: 'Subheading', value: 'h3'},
      ],
      lists: [
        {title: 'Bullet list', value: 'bullet'},
        {title: 'Numbered list', value: 'number'},
      ],
      marks: {
        decorators: [
          {title: 'Bold', value: 'strong'},
          {title: 'Italic', value: 'em'},
        ],
        annotations: [
          {
            name: 'link',
            title: 'Link',
            type: 'object',
            fields: [
              defineField({
                name: 'href',
                title: 'Address',
                type: 'url',
                description: 'A web address (https://…), an e-mail address (mailto:…) or a phone number (tel:…).',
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

/**
 * What a picture shows, for screen readers and search engines (proposal 7.3.4, 10 Dec): a short description, or the
 * tick that the picture only decorates (the website then leaves it undescribed, so screen readers pass over it). In
 * German, English and Spanish for the pages' pictures; in the post's language for a news post's.
 */
export const pictureWords = (localized: boolean) => {
  const alt = {
    name: 'alt',
    title: 'Image description',
    description: 'For screen readers and search engines: what does the picture show? One short sentence.',
    hidden: ({parent}: {parent?: {decorative?: boolean}}) => parent?.decorative === true,
  } as const
  return [
    localized
      ? defineField({...alt, type: 'localeString', validation: localizedRules(false)})
      : defineField({...alt, type: 'string'}),
    defineField({
      name: 'decorative',
      title: 'Only decorates',
      type: 'boolean',
      description: 'Tick if the picture adds nothing to the text around it: it then needs no description.',
      initialValue: false,
    }),
  ]
}

/** a picture with neither a description nor the tick gets a warning; it can still be published */
export const describedRule = (rule: ImageRule) =>
  rule
    .custom((v: {asset?: unknown; alt?: unknown; decorative?: boolean} | undefined) => {
      const alt = v?.alt && typeof v.alt === 'object' ? (v.alt as Localized)?.de : v?.alt
      return !v?.asset || v.decorative || filled(alt) ? true : 'Describe the picture, or tick “Only decorates”.'
    })
    .warning()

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

/** picture with crop and focus point ("hotspot"); `describe`: with its description (pictureWords) */
export const picture = (name: string, title: string, o: FieldOptions & {describe?: boolean} = {}) =>
  defineField({
    name,
    title,
    type: 'image',
    options: {hotspot: true},
    description: o.description,
    group: o.group,
    fieldset: o.fieldset,
    fields: o.describe ? pictureWords(true) : undefined,
    validation: (r) => [...(o.required ? [r.required().assetRequired()] : []), ...(o.describe ? [describedRule(r)] : [])],
  })

/** a page's own description for search engines and shared links, below its title (the client, 14 Dec, night: About's) */
export const pageDescription = (group?: string) =>
  lt('description', 'Description for search engines (optional)', {
    description:
      'Shown in search results and when a link to the page is shared, e.g. on LinkedIn: one or two sentences. Empty: the text of the page’s introduction.',
    required: false,
    group,
  })

/** a section heading with its text: the "introduction" pattern of the design (small title, large text) */
export const labelText = (name: string, title: string, o: FieldOptions & {labelTitle?: string} = {}) =>
  defineField({
    name,
    title,
    type: 'object',
    description: o.description,
    group: o.group,
    options: {collapsible: true, collapsed: false},
    fields: [ls('label', o.labelTitle ?? 'Small title'), lt('text', 'Text')],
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
    fields: [ls('title', 'Title'), lt('text', 'Text'), ...extra],
  })

/** A painting with its museum label. The caption "Title, Artist, Year" is shown bottom left on the picture. */
export const painting = defineType({
  name: 'painting',
  title: 'Painting',
  type: 'object',
  options: {collapsible: true, collapsed: false},
  fields: [
    picture('image', 'Picture', {
      required: true,
      description: 'Shown in landscape format, 397 × 281. Choose the visible part with the crop tool.',
    }),
    ls('title', 'Title of the work'),
    ls('artist', 'Artist'),
    ls('year', 'Year', {description: 'e.g. “1566” or “c. 1668–1670”.'}),
    lt('credit', 'Image credit', {
      required: false,
      description:
        'Shown under the painting in the picture credits (imprint page): where it hangs and where the picture comes from, e.g. “Kunstmuseum Basel, Inv.-Nr. 319. Aufnahme von … (Public Domain Mark 1.0). Wikimedia Commons”.',
    }),
    defineField({
      name: 'source',
      title: 'Link to the picture’s source',
      type: 'url',
      description:
        'Optional: the page the picture comes from (https://…), e.g. on Wikimedia Commons or the museum’s website. In the picture credits, the words after the image credit’s last full stop (e.g. “Wikimedia Commons”) become this link.',
      validation: (r) => r.uri({scheme: ['https', 'http']}),
    }),
  ],
  preview: localePreview({
    select: {title: 'title.de', artist: 'artist.de', year: 'year.de', media: 'image'},
    prepare: ({title, artist, year, media}) => ({
      title: title || 'Painting',
      subtitle: [artist, year].filter(Boolean).join(', '),
      media,
    }),
  }),
})

export const fieldTypes = [localeString, localeText, localeBlock, painting]
