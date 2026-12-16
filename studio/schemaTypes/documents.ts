// The PRS website content: one document per page, plus the shared parts (event, testimonials, client logos,
// offices, settings). Every text is in German, English and Spanish. The layout itself stays in the website
// code, so nothing here can break the design. The Studio's labels and hints are in English.
import {defineArrayMember, defineField, defineType} from 'sanity'
import {localePreview} from '../languages'
import {labelText, lb, ls, lt, pageDescription, picture, titleText} from './fields'
import {newsPage} from './news'

const collapsible = {collapsible: true, collapsed: false}

/** shown in a field's hint when the website does not display that field at the moment */
const NOT_SHOWN = 'Not shown on the website at the moment.'

/** text with a photograph next to it ("text + picture" in the design) */
const textPhoto = (name: string, title: string, group?: string) =>
  defineField({
    name,
    title,
    type: 'object',
    group,
    options: collapsible,
    fields: [
      lt('title', 'Title (large)'),
      lt('text', 'Text'),
      picture('image', 'Photo', {
        required: true,
        description: 'Shown in landscape format, 580 × 440 (on phones above the text).',
      }),
      picture('imagePortrait', 'Photo for iPad (optional)', {
        description:
          'Its own portrait crop (298 × 420) for iPads. Empty: the focus point of the photo above decides the crop.',
      }),
      ls('alt', 'Photo title', {
        description:
          'Shown bottom left on the photo when pointed at (on phones and iPads when touched), like the paintings’ titles, and read out by screen readers: the place and the photographer, e.g. “Gletscherspalten auf dem Glacier de Pièce bei Arolla, Wallis, Timothé Beuret”.',
      }),
    ],
  })

const page = (name: string, title: string, group?: string) =>
  ls(name, title, {
    description:
      'Shown in the browser tab, in search results and when a link to the page is shared, together with “PRS Prime Re Solutions”.',
    group,
  })

/** a name's link on the legal page (optional): a web address */
const creditLink = (name: string, title: string) =>
  defineField({
    name,
    title,
    type: 'url',
    fieldset: 'credits',
    description: 'Where the name leads, e.g. a website or an Instagram page (https://…). Optional.',
    validation: (r) => r.uri({scheme: ['https', 'http']}),
  })

export const settings = defineType({
  name: 'settings',
  title: 'General settings',
  type: 'document',
  fieldsets: [
    {name: 'credits', title: 'Credits on the legal page', options: {collapsible: true, collapsed: false}},
  ],
  fields: [
    lt('metaDescription', 'Description for search engines', {
      description:
        'The description of the home page, the contact page and the legal page: shown in search results and when a link to one of them is shared, e.g. on LinkedIn. The other pages show their own (Description for search engines, below their title) or their introduction’s text.',
    }),
    picture('shareImage', 'Picture for shared links', {
      description:
        'Shown when a link to the website is shared, e.g. on LinkedIn or in WhatsApp, for every page; a news post with a main picture shows that picture instead. Cut to 1200 × 630: choose the visible part with the crop tool. Empty: the first photo of Home page › Rotating pictures.',
    }),
    defineField({
      name: 'email',
      title: 'E-mail address for enquiries',
      type: 'string',
      description:
        'Shown with the offices; enquiries go to this address, and so do the e-mails to team members without an address of their own.',
      validation: (r) => r.required().email(),
    }),
    defineField({name: 'linkedin', title: 'PRS LinkedIn page', type: 'url', validation: (r) => r.required()}),
    defineField({
      name: 'photoCredit',
      title: 'Photography',
      type: 'string',
      fieldset: 'credits',
      description: 'Who took the photos; the first line of the row “Fotografie”. Empty: no row.',
    }),
    creditLink('photoCreditUrl', 'Photography: link'),
    ls('photoSubject', 'Photography: what the photos show', {
      required: false,
      fieldset: 'credits',
      description: 'The second line, e.g. “Alpenfotografien aus dem Wallis, Schweiz.”',
    }),
    defineField({
      name: 'designCredit',
      title: 'Design',
      type: 'string',
      fieldset: 'credits',
      description: 'Who designed the website, e.g. “G&SH”; the first line of the row “Design”. Empty: no row.',
    }),
    creditLink('designCreditUrl', 'Design: link'),
    ls('designSubject', 'Design: what they did', {
      required: false,
      fieldset: 'credits',
      description: 'The second line, e.g. “Webdesign und visuelle Identität”.',
    }),
    defineField({
      name: 'buttons',
      title: 'Button labels',
      type: 'object',
      options: {collapsible: true, collapsed: true},
      fields: [
        ls('more', '“Learn more”', {
          description: 'The rotating pictures at the top of the home page, on a picture without words of its own for its button',
        }),
        ls('about', '“More about us”', {
          description: 'Not shown at the moment: it stood under the home page’s introduction on iPads until Figma left it out (15 Dec)',
        }),
        ls('event', '“View the event”', {
          description: 'The upcoming event’s banner at the bottom of the screen; opens the event on the PRS Academy page',
        }),
        ls('academyPrs', '“Explore the PRS Academy”', {
          description: 'Home page (card “Shared Expertise”) and About us (card “Our story”)',
        }),
        ls('academyExpertise', '“Explore the PRS Academy” (Expertise)', {
          description: 'Expertise, card “PRS Academy” (German: «Zur PRS Akademie», the client, 15 Dec, late evening)',
        }),
        ls('team', '“Meet the team”', {description: 'About us, card “Our team”'}),
        ls('overview', '“View our expertise”', {description: 'Home page (Our services) and About us (card “Expertise”)'}),
        ls('news', '“Read the news”', {description: 'About us, card “News” (opens the news page)'}),
        ls('reviews', '“Read client reviews”', {
          description: 'Expertise, introduction “Our clients” (computers only); leads to the testimonials on the home page',
        }),
        ls('curriculum', '“View the curriculum”', {description: 'PRS Academy, “Our curriculum”'}),
        ls('workshop', '“Request a workshop”', {description: 'PRS Academy, card “Workshop”'}),
        ls('seminar', '“Request a seminar”', {description: 'PRS Academy, card “Seminar”'}),
        ls('enquiry', '“Send an enquiry”', {description: 'At the end of the Expertise, PRS Academy and Curriculum pages'}),
        ls('course', '“Enquiry”', {description: 'Curriculum, on every topic'}),
      ],
    }),
  ],
  preview: {prepare: () => ({title: 'General settings'})},
})

/** a figure with its label (Figma "Zahlen"): the home page and the PRS Academy */
const stat = defineArrayMember({
  type: 'object',
  name: 'stat',
  title: 'Figure',
  fields: [
    defineField({name: 'value', title: 'Number', type: 'number', validation: (r) => r.required().min(0)}),
    defineField({name: 'suffix', title: 'Suffix', type: 'string', description: 'e.g. “+”'}),
    ls('label', 'Label'),
  ],
  preview: localePreview({
    select: {value: 'value', suffix: 'suffix', label: 'label.de'},
    prepare: ({value, suffix, label}) => ({title: `${value ?? ''}${suffix ?? ''}`, subtitle: label}),
  }),
})

export const home = defineType({
  name: 'home',
  title: 'Home page',
  type: 'document',
  groups: [
    {name: 'hero', title: 'Pictures at the top', default: true},
    {name: 'sections', title: 'Sections'},
  ],
  fields: [
    page('title', 'Page title', 'sections'),
    defineField({
      name: 'slides',
      title: 'Rotating pictures',
      type: 'array',
      group: 'hero',
      description:
        'The pictures change automatically (1 to 5 pictures). Drag to change the order. The first one’s desktop photo is also the picture a shared link to the site shows, e.g. on LinkedIn (cut to 1200 × 630 around its focus point).',
      validation: (r) => r.required().min(1).max(5),
      of: [
        defineArrayMember({
          type: 'object',
          name: 'slide',
          title: 'Picture',
          fields: [
            lt('title', 'Title'),
            lt('sub', 'Subtitle'),
            picture('image', 'Photo (desktop)', {
              required: true,
              description: 'Shown in landscape format, 1440 × 700. Choose the visible part with the crop tool.',
            }),
            picture('imageTablet', 'Photo for iPad (optional)', {
              description:
                'Its own crop for iPads (834 × 700). Empty: the focus point of the desktop photo decides the crop.',
            }),
            picture('imagePhone', 'Photo for phones (optional)', {
              description:
                'Its own crop for phones (portrait, 390 × 600). Empty: the focus point of the desktop photo decides the crop.',
            }),
            defineField({
              name: 'link',
              title: 'Button leads to',
              type: 'string',
              description:
                'The page that the button below the text opens; a click on the title or subtitle opens it too. “No link”: no button.',
              options: {
                list: [
                  {title: 'No link', value: 'none'},
                  {title: 'PRS Academy', value: 'academy'},
                  {title: 'Expertise', value: 'expertise'},
                  {title: 'About us', value: 'about'},
                  {title: 'Our team', value: 'team'},
                  {title: 'Curriculum', value: 'curriculum'},
                  {title: 'Contact', value: 'contact'},
                ],
                layout: 'radio',
              },
              initialValue: 'none',
            }),
            ls('button', 'Button', {
              required: false,
              description:
                'The words on the button, naming the page it opens, e.g. “Zur PRS Academy”. Empty: “Mehr erfahren”.',
            }),
          ],
          preview: localePreview({select: {title: 'title.de', media: 'image'}}),
        }),
      ],
    }),
    labelText('intro', 'Introduction', {group: 'sections'}),
    defineField({
      name: 'stats',
      title: 'Figures',
      type: 'array',
      group: 'sections',
      description: 'Below the introduction: three figures side by side (one below the other on iPads and phones).',
      of: [stat],
    }),
    defineField({
      name: 'services',
      title: 'Our services',
      type: 'object',
      group: 'sections',
      options: collapsible,
      fields: [ls('title', 'Title'), ls('label', 'Small title'), lt('text', 'Text')],
    }),
    textPhoto('method', 'Text and photo (“Precise in method …”)', 'sections'),
    defineField({
      name: 'trio',
      title: 'The three fields',
      type: 'object',
      group: 'sections',
      description: 'The animated illustrations belong to the three fields; their texts are here.',
      options: collapsible,
      fields: [
        titleText('models', 'Models'),
        titleText('products', 'Products & processes'),
        titleText('standards', 'Standards & regulation'),
      ],
    }),
    defineField({
      name: 'approach',
      title: 'How we work',
      type: 'object',
      group: 'sections',
      options: collapsible,
      fields: [
        ls('title', 'Title'),
        titleText('practice', 'Left card', {}, [
          defineField({name: 'painting', title: 'Painting (optional)', type: 'painting', description: 'Empty: a line drawing.'}),
        ]),
        titleText('shared', 'Right card', {}, [
          defineField({name: 'painting', title: 'Painting (optional)', type: 'painting', description: 'Empty: a line drawing.'}),
        ]),
      ],
    }),
    textPhoto('audience', 'Text and photo (“For everyone who carries …”)', 'sections'),
    defineField({
      name: 'clients',
      title: 'Our clients',
      type: 'object',
      group: 'sections',
      description: 'The quotes and logos are edited under “Testimonials (company)” and “Client logos”.',
      options: collapsible,
      fields: [ls('title', 'Title')],
    }),
  ],
  preview: {prepare: () => ({title: 'Home page'})},
})

const service = (name: string, title: string) =>
  titleText(name, title, {}, [
    defineField({
      name: 'bullets',
      title: 'Bullet points',
      type: 'array',
      of: [defineArrayMember({type: 'localeString'})],
    }),
  ])

export const expertise = defineType({
  name: 'expertise',
  title: 'Expertise',
  type: 'document',
  fields: [
    page('title', 'Page title'),
    pageDescription(),
    labelText('intro', 'Introduction'),
    defineField({
      name: 'services',
      title: 'The three fields',
      type: 'object',
      description: 'The animated illustrations belong to the three fields.',
      options: collapsible,
      fields: [
        service('models', 'Models'),
        service('products', 'Products & processes'),
        service('standards', 'Standards & regulation'),
      ],
    }),
    defineField({
      name: 'approach',
      title: 'How we work',
      type: 'object',
      options: collapsible,
      fields: [
        ls('title', 'Title', {description: 'On the left of the section’s introduction.'}),
        ls('label', 'Small title (red)', {description: NOT_SHOWN}),
        lt('text', 'Text'),
        titleText('practice', 'Left card', {}, [defineField({name: 'painting', title: 'Painting', type: 'painting'})]),
        titleText('shared', 'Right card', {}, [defineField({name: 'painting', title: 'Painting', type: 'painting'})]),
      ],
    }),
    defineField({
      name: 'academy',
      title: 'PRS Academy',
      type: 'object',
      options: collapsible,
      fields: [
        ls('title', 'Title', {description: 'On the left of the section’s introduction.'}),
        ls('label', 'Small title (red)', {description: NOT_SHOWN}),
        lt('text', 'Text'),
        titleText('card', 'Card', {}, [defineField({name: 'painting', title: 'Painting', type: 'painting'})]),
      ],
    }),
    defineField({
      name: 'clients',
      title: 'Our clients',
      type: 'object',
      options: collapsible,
      fields: [
        ls('title', 'Title', {description: 'On the left of the section’s introduction.'}),
        ls('label', 'Small title (red)', {description: NOT_SHOWN}),
        lt('text', 'Text'),
        lt('quote', 'Quote', {
          required: false,
          description:
            'Large, below the text, without quotation marks (the website adds them); then who said it and the button “Read client testimonials” (General settings › Button labels), which leads to the quotes on the home page. Left empty, the button follows the text.',
        }),
        ls('quoteBy', 'Quote by', {required: false, description: 'Name and organisation, e.g. “Eugene Gurenko, Weltbank”. The name (up to the first comma) is shown in semibold, the rest in regular, as on the home page’s testimonials.'}),
      ],
    }),
    labelText('enquiry', 'Enquiry (end of the page)', {
      description: 'After the clients’ logos: the small title, one sentence and the button “Send an enquiry” (General settings › Button labels), which opens the contact form.',
    }),
  ],
  preview: {prepare: () => ({title: 'Expertise'})},
})

export const about = defineType({
  name: 'about',
  title: 'About us',
  type: 'document',
  fields: [
    page('title', 'Page title'),
    pageDescription(),
    labelText('intro', 'Introduction'),
    defineField({
      name: 'cards',
      title: 'Cards',
      type: 'array',
      description: 'Drag to change the order.',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'card',
          title: 'Card',
          fields: [
            ls('title', 'Title'),
            lt('text', 'Text'),
            defineField({name: 'painting', title: 'Painting', type: 'painting', validation: (r) => r.required()}),
            defineField({
              name: 'cta',
              title: 'Button',
              type: 'string',
              options: {
                list: [
                  {title: 'No button', value: 'none'},
                  {title: '“Explore the PRS Academy” → PRS Academy', value: 'academy'},
                  {title: '“Meet the team” → Team', value: 'team'},
                  {title: '“Explore our expertise” → Expertise', value: 'overview'},
                  {title: '“Read the news” → News page', value: 'news'},
                ],
                layout: 'radio',
              },
              initialValue: 'none',
            }),
          ],
          preview: localePreview({select: {title: 'title.de', media: 'painting.image'}}),
        }),
      ],
    }),
    defineField({
      name: 'partners',
      title: 'Partners',
      type: 'object',
      description: 'After the cards; the menu “About us” leads to it.',
      options: collapsible,
      fields: [
        ls('label', 'Title', {description: 'On the left, e.g. “Unsere Partner”.'}),
        defineField({
          name: 'list',
          title: 'Partners',
          type: 'array',
          description:
            'One per line, as each partner writes its name (the same in every language), with its website if the name should open it. The website lists them in alphabetical order.',
          of: [
            defineArrayMember({
              type: 'object',
              name: 'partner',
              title: 'Partner',
              fields: [
                defineField({name: 'name', title: 'Name', type: 'string', validation: (r) => r.required()}),
                defineField({
                  name: 'url',
                  title: 'Website (optional)',
                  type: 'url',
                  description: 'Opens in a new tab when the name is clicked (https://…). Empty: the name is not a link.',
                  validation: (r) => r.uri({scheme: ['https', 'http']}),
                }),
              ],
              preview: {select: {title: 'name', subtitle: 'url'}},
            }),
          ],
        }),
      ],
    }),
  ],
  preview: {prepare: () => ({title: 'About us'})},
})

export const COUNTRIES = [
  {title: 'Switzerland', value: 'ch'},
  {title: 'Slovenia', value: 'si'},
  {title: 'Mexico', value: 'mx'},
  {title: 'Peru', value: 'pe'},
  {title: 'Ecuador', value: 'ec'},
]

export const team = defineType({
  name: 'team',
  title: 'Team',
  type: 'document',
  groups: [
    {name: 'people', title: 'People', default: true},
    {name: 'texts', title: 'Texts'},
  ],
  fields: [
    defineField({
      name: 'members',
      title: 'People',
      type: 'array',
      group: 'people',
      description: 'The website shows the team in a new random order on every visit.',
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
              description: 'With academic title, e.g. “Dr. Frank Cuypers”.',
              validation: (r) => r.required(),
            }),
            ls('title', 'Role', {description: 'e.g. “Actuary SAV”.'}),
            defineField({
              name: 'country',
              title: 'Country',
              type: 'string',
              options: {list: COUNTRIES},
              validation: (r) => r.required(),
            }),
            picture('photo', 'Photo', {description: 'Shown square. Without a photo, a plain grey square is shown.'}),
            defineField({
              name: 'email',
              title: 'E-mail',
              type: 'string',
              description:
                'Empty: the envelope icon writes to the general address (General settings → E-mail address for enquiries).',
              validation: (r) => r.email(),
            }),
            defineField({
              name: 'linkedin',
              title: 'LinkedIn profile',
              type: 'url',
              description: 'Empty: the LinkedIn icon opens the PRS LinkedIn page.',
            }),
          ],
          preview: localePreview({select: {title: 'name', subtitle: 'title.de', media: 'photo'}}),
        }),
      ],
    }),
    page('title', 'Page title', 'texts'),
    pageDescription('texts'),
    ls('label', 'Small title', {group: 'texts'}),
    lt('text', 'Introduction', {group: 'texts'}),
    ls('cv', 'Label “CV”', {group: 'texts', description: `${NOT_SHOWN} (The links are icons.)`}),
    ls('email', 'Label “E-mail”', {group: 'texts', description: `${NOT_SHOWN} (The links are icons.)`}),
  ],
  preview: {prepare: () => ({title: 'Team'})},
})

const format = (name: string, title: string) =>
  titleText(name, title, {}, [
    picture('image', 'Picture (optional)', {description: 'Landscape format, 610 × 433. Empty: a grey area.', describe: true}),
  ])

export const academy = defineType({
  name: 'academy',
  title: 'PRS Academy',
  type: 'document',
  fields: [
    page('title', 'Page title'),
    pageDescription(),
    labelText('intro', 'Introduction'),
    defineField({
      name: 'stats',
      title: 'Figures',
      type: 'array',
      description: 'The figures count up when they come into view.',
      of: [
        stat,
      ],
    }),
    ls('offer', 'Title “Our offer”', {
      description: 'Not visible on the website; only read out by screen readers (before Workshop and Seminar).',
    }),
    defineField({
      name: 'formats',
      title: 'Workshop and seminar',
      type: 'object',
      options: collapsible,
      fields: [format('workshop', 'Workshop'), format('seminar', 'Seminar')],
    }),
    defineField({
      name: 'curriculum',
      title: 'Curriculum (list of topics)',
      type: 'object',
      description: 'The topics themselves are edited under “Curriculum”.',
      options: collapsible,
      fields: [
        ls('title', 'Title', {description: 'On the left of the introduction above the list.'}),
        lt('text', 'Text', {
          description:
            'On the right of the introduction, above the button “View the curriculum” (shown in red: still a placeholder in the design).',
        }),
        ls('label', 'Small title', {description: NOT_SHOWN}),
      ],
    }),
    defineField({
      name: 'testimonials',
      title: 'Testimonials (PRS Academy)',
      type: 'array',
      description:
        'The academy’s quotes, below the event (the quotes about PRS’s consulting are under “Testimonials (company)”). Drag to change the order.',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'testimonial',
          title: 'Testimonial',
          fields: [
            lt('quote', 'Quote', {description: 'Without quotation marks: the website adds them.'}),
            ls('by', 'Who said it', {description: 'First line, in semibold, e.g. “Jacques Burri, damals CEO von Peak Re AG”.'}),
            ls('context', 'Occasion', {description: 'Second line, e.g. “Inhouse-Workshop”.', required: false}),
          ],
          preview: localePreview({select: {title: 'by.de', subtitle: 'quote.de'}}),
        }),
      ],
    }),
    labelText('enquiry', 'Enquiry (end of the page)'),
  ],
  preview: {prepare: () => ({title: 'PRS Academy'})},
})

/** the areas of the curriculum's topics (the website names them in each language) */
export const COURSE_AREAS = [
  {title: 'Risk models', value: 'models'},
  {title: 'Calibration', value: 'calibration'},
  {title: 'Solvency', value: 'solvency'},
  {title: 'Reserving', value: 'reserving'},
  {title: 'Reinsurance', value: 'reinsurance'},
]

export const curriculum = defineType({
  name: 'curriculum',
  title: 'Curriculum',
  type: 'document',
  groups: [
    {name: 'courses', title: 'Topics', default: true},
    {name: 'texts', title: 'Texts'},
  ],
  fields: [
    defineField({
      name: 'courses',
      title: 'Topics',
      type: 'array',
      group: 'courses',
      description: 'Drag to change the order.',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'course',
          title: 'Topic',
          fields: [
            ls('title', 'Title'),
            lt('text', 'Description'),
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
            defineField({name: 'hours', title: 'Hours', type: 'number', validation: (r) => r.required().min(1)}),
            defineField({
              name: 'area',
              title: 'Area',
              type: 'string',
              description:
                'The buttons above the topics on the curriculum page show the topics of one area. Without an area, the topic shows only under “All”.',
              options: {list: COURSE_AREAS, layout: 'radio'},
            }),
            defineField({
              name: 'anchor',
              title: 'Anchor',
              type: 'slug',
              description:
                'Short name in the web address (…/curriculum/#anchor). “Generate” makes it from the German title. Don’t change it once published: links to the topic would break.',
              options: {source: (_doc, ctx) => (ctx.parent as {title?: {de?: string}})?.title?.de ?? ''},
              validation: (r) => r.required(),
            }),
          ],
          preview: localePreview({
            select: {title: 'title.de', format: 'format', hours: 'hours', area: 'area'},
            prepare: ({title, format: f, hours, area}) => ({
              title,
              subtitle: [
                f === 'seminar' ? 'Seminar' : 'Workshop',
                `${hours ?? '?'} hours`,
                COURSE_AREAS.find((x) => x.value === area)?.title ?? 'no area',
              ].join(' · '),
            }),
          }),
        }),
      ],
    }),
    page('title', 'Page title', 'texts'),
    pageDescription('texts'),
    ls('label', 'Small title', {group: 'texts'}),
    lt('text', 'Introduction', {group: 'texts'}),
    labelText('enquiry', 'Enquiry (end of the page)', {group: 'texts'}),
  ],
  preview: {prepare: () => ({title: 'Curriculum'})},
})

export const contact = defineType({
  name: 'contact',
  title: 'Contact',
  type: 'document',
  fields: [
    page('title', 'Page title'),
    ls('formLabel', 'Title of the contact page', {description: 'On the left of the address, e.g. “Kontakt”.'}),
    lt('formIntro', 'Introduction of the contact page', {
      description: `${NOT_SHOWN} (Since 11 Dec the page opens with the address and the map.)`,
      required: false,
    }),
  ],
  preview: {prepare: () => ({title: 'Contact'})},
})

export const legal = defineType({
  name: 'legal',
  title: 'Imprint & privacy',
  type: 'document',
  fields: [
    page('title', 'Page title'),
    lb('imprint', 'Imprint', {
      description:
        'Each subheading starts a row: the subheading on the left, the text below it on the right, e.g. “Registered Office” and the address. Empty: a note says that the text will follow.',
    }),
    lb('privacy', 'Privacy policy', {
      description:
        'Each subheading starts a row, as in the imprint: the subheading on the left, the text below it on the right. Empty: a note says that the text will follow.',
    }),
  ],
  preview: {prepare: () => ({title: 'Imprint & privacy'})},
})

export const event = defineType({
  name: 'event',
  title: 'Upcoming event',
  type: 'document',
  fields: [
    defineField({
      name: 'show',
      title: 'Show on the website',
      type: 'boolean',
      description:
        'On: the event appears on the home page, the PRS Academy and Curriculum pages, and as a banner at the bottom of every page, until its end. A visitor who closes the banner no longer sees it, except on the PRS Academy page, where it folds into a small tab. While no event is shown, the home page shows the newest posts instead.',
      initialValue: true,
    }),
    defineField({
      name: 'start',
      title: 'Start of the event',
      type: 'datetime',
      description:
        'With a start and an end, the website writes the dates itself, e.g. “27 November – 07 Dezember 2026” (in the small tab “27 Nov – 07 Dez”, which needs both).',
      options: {dateFormat: 'DD.MM.YYYY', timeFormat: 'HH:mm'},
    }),
    defineField({
      name: 'end',
      title: 'End of the event',
      type: 'datetime',
      description:
        'At this time the event disappears from the website by itself (the pages are updated every night).',
      options: {dateFormat: 'DD.MM.YYYY', timeFormat: 'HH:mm'},
      validation: (r) =>
        r.required().custom((end: string | undefined, ctx) => {
          const start = (ctx.document as {start?: string} | undefined)?.start
          return !start || !end || Date.parse(end) >= Date.parse(start)
            ? true
            : 'The end lies before the start.'
        }),
    }),
    ls('label', 'Small title', {description: 'At the top of the card, e.g. “Upcoming event”.'}),
    defineField({
      name: 'format',
      title: 'Format',
      type: 'string',
      description: 'Shown above the title. Empty: left out.',
      options: {
        list: [
          {title: 'Workshop', value: 'workshop'},
          {title: 'Seminar', value: 'seminar'},
        ],
        layout: 'radio',
        direction: 'horizontal',
      },
    }),
    ls('title', 'Title'),
    lt('text', 'Text'),
    ls('date', 'Date (as shown)', {
      description:
        'Only needed when the start is empty: with a start and an end, the website writes the dates itself. Style: “27 November – 07 Dezember 2026”.',
      required: false,
    }),
  ],
  preview: localePreview({select: {title: 'title.de', subtitle: 'date.de'}}),
})

export const testimonials = defineType({
  name: 'testimonials',
  title: 'Testimonials (company)',
  type: 'document',
  fields: [
    defineField({
      name: 'items',
      title: 'Testimonials',
      type: 'array',
      description:
        'The quotes about PRS’s consulting, on the home page. The PRS Academy’s are on its page (PRS Academy › Testimonials). Drag to change the order.',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'testimonial',
          title: 'Testimonial',
          fields: [
            lt('quote', 'Quote', {description: 'Without quotation marks: the website adds them.'}),
            ls('by', 'Person, role, company', {description: 'The person (up to the first comma) is shown in semibold.'}),
          ],
          preview: localePreview({select: {title: 'by.de', subtitle: 'quote.de'}}),
        }),
      ],
    }),
  ],
  preview: {prepare: () => ({title: 'Testimonials (company)'})},
})

export const clients = defineType({
  name: 'clients',
  title: 'Client logos',
  type: 'document',
  fields: [
    defineField({
      name: 'items',
      title: 'Logos',
      type: 'array',
      description: 'They scroll slowly across the page in this order. Drag to change the order.',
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
              description: 'PNG or SVG with a transparent background, in black or grey. Shown 30 px high.',
              validation: (r) => r.required().assetRequired(),
            }),
            defineField({
              name: 'scale',
              title: 'Size correction',
              type: 'number',
              description: '1 = normal. Below 1 makes a logo that looks too big smaller (e.g. 0.95).',
              initialValue: 1,
              validation: (r) => r.min(0.5).max(1.5),
            }),
          ],
          preview: {select: {title: 'name', media: 'logo'}},
        }),
      ],
    }),
  ],
  preview: {prepare: () => ({title: 'Client logos'})},
})

export const offices = defineType({
  name: 'offices',
  title: 'Offices',
  type: 'document',
  fields: [
    defineField({
      name: 'items',
      title: 'Offices',
      type: 'array',
      description:
        'Shown in the grey band above the footer of every page. The first office is the head office (used in the imprint).',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'office',
          title: 'Office',
          fields: [
            ls('name', 'Name', {description: 'e.g. “Switzerland” or “Latin America”.'}),
            defineField({
              name: 'address',
              title: 'Address (lines)',
              type: 'array',
              of: [defineArrayMember({type: 'string'})],
              description: 'One line per entry, e.g. “PRS”, “Raingässli 1”, “6300 Zug”. Leave empty if there is only a phone number.',
            }),
            ls('country', 'Country (below the address)', {required: false}),
            defineField({name: 'phone', title: 'Phone', type: 'string', validation: (r) => r.required()}),
          ],
          preview: localePreview({select: {title: 'name.de', subtitle: 'phone'}}),
        }),
      ],
    }),
  ],
  preview: {prepare: () => ({title: 'Offices'})},
})

export const documentTypes = [
  home,
  expertise,
  academy,
  curriculum,
  about,
  team,
  contact,
  newsPage,
  legal,
  event,
  testimonials,
  clients,
  offices,
  settings,
]
