// News: the posts of the news page (Website → News). Unlike the pages, these are many documents: editors create,
// publish, unpublish and delete them. The form is the article template (the client, 12 Dec; layout A, 14 Dec): a
// title, its web address, a short introduction, an optional main picture and the text (subheadings, paragraphs, links,
// pictures, videos, quotations and files, shown where they are placed) and its topic (Company, Projects or Research &
// teaching: on its card, in the news page's filter and above its title; the client, 14 Dec, night, in place of the old
// blog's categories); the date is filled in with the moment the post is created and the reading time is counted by
// the website. Each post has its own address (…/news/web-address/); shared on LinkedIn, the link shows the title, the
// introduction and the picture (or General settings › Picture for shared links). The author is kept but not shown (the
// client, 14 Dec). A post is not translated: its one text is shown unchanged on the German, English and Spanish site;
// "Language of the post" tells browsers and screen readers which language it is in.
// The texts of the news page itself (title, description, introduction) are in German, English and Spanish: the
// singleton "newsPage" (in documents.ts' list, so it has a fixed id and cannot be deleted).
import {defineArrayMember, defineField, defineType} from 'sanity'
import {DocumentTextIcon} from '@sanity/icons/DocumentText'
import {describedRule, labelText, ls, pageDescription, pictureWords} from './fields'

/** the posts' topics (the website names them in each language) */
export const NEWS_TOPICS = [
  {title: 'Company', value: 'company'},
  {title: 'Projects', value: 'projects'},
  {title: 'Research & teaching', value: 'research'},
]

export const POST_LANGUAGES = [
  {title: 'English', value: 'en'},
  {title: 'German', value: 'de'},
  {title: 'Spanish', value: 'es'},
]

/** a picture inside the text, with an optional caption below it */
const bodyImage = defineArrayMember({
  type: 'image',
  name: 'image',
  title: 'Picture',
  options: {hotspot: true},
  fields: [
    defineField({
      name: 'caption',
      title: 'Caption (optional)',
      type: 'string',
      description: 'Shown below the picture.',
    }),
    ...pictureWords(false),
  ],
  validation: describedRule,
})

export const news = defineType({
  name: 'news',
  title: 'News post',
  type: 'document',
  icon: DocumentTextIcon,
  // the basics first (title, web address, picture, text); the rest is filled in or optional (the client, 12 Dec)
  fieldsets: [{name: 'more', title: 'Date, language and more', options: {collapsible: true, collapsed: true}}],
  fields: [
    defineField({
      name: 'title',
      title: 'Title',
      type: 'string',
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'slug',
      title: 'Web address',
      type: 'slug',
      description:
        'The end of the post’s web address (…/news/web-address/). Click “Generate” to make it from the title. Don’t change it once the post is published: links to it would stop working.',
      options: {source: 'title', maxLength: 96},
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'intro',
      title: 'Short introduction',
      type: 'text',
      rows: 3,
      description:
        'One to three sentences that sum up the post: shown below its title, on its card on the news page and as the description when its link is shared, e.g. on LinkedIn. Until it is filled in, the card and a shared link show the beginning of the first paragraph.',
      validation: (r) => [
        r.required().warning('Recommended: one to three sentences that sum up the post.'),
        r.max(320).warning('Long for an introduction: one to three sentences read best.'),
      ],
    }),
    defineField({
      name: 'mainImage',
      title: 'Main picture (optional)',
      type: 'image',
      description:
        'Shown at the top of the post: across the page when it is at least 1200 pixels wide and in landscape format, otherwise at its own size above the text. Also on the post’s card on the news page (397 × 281) and when its link is shared, e.g. on LinkedIn (1200 × 630); choose the visible part with the crop tool. If the same picture is also in the text, it is shown only once, at the top. Empty: a grey area on the card, and a shared link shows General settings › Picture for shared links.',
      options: {hotspot: true},
      fields: [
        defineField({
          name: 'caption',
          title: 'Caption (optional)',
          type: 'string',
          description: 'Shown below the picture at the top of the post.',
        }),
        ...pictureWords(false),
      ],
      validation: describedRule,
    }),
    defineField({
      name: 'body',
      title: 'Text',
      type: 'array',
      description:
        'Paragraphs, subheadings, lists, bold, italic and links. The buttons on the right of the toolbar add a picture, a picture gallery, a YouTube video, a quotation or a file to download (on a narrow screen some are under “…”); each appears where it is placed in the text. Shift + Enter starts a new line inside a paragraph.',
      validation: (r) => r.required(),
      of: [
        defineArrayMember({
          type: 'block',
          styles: [
            {title: 'Paragraph', value: 'normal'},
            {title: 'Subheading', value: 'h2'},
            {title: 'Smaller subheading', value: 'h3'},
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
              {
                name: 'language',
                title: 'Other language',
                type: 'object',
                description: 'Marks a passage written in another language than the post.',
                fields: [
                  defineField({
                    name: 'lang',
                    title: 'Language of this passage',
                    type: 'string',
                    options: {list: POST_LANGUAGES, layout: 'radio', direction: 'horizontal'},
                    validation: (r) => r.required(),
                  }),
                ],
              },
            ],
          },
        }),
        bodyImage,
        defineArrayMember({
          type: 'object',
          name: 'gallery',
          title: 'Picture gallery',
          fields: [
            defineField({
              name: 'images',
              title: 'Pictures',
              type: 'array',
              description: 'Shown one below the other, each with its caption. Drag to change the order.',
              of: [bodyImage],
              options: {layout: 'grid'},
              validation: (r) => r.required().min(1),
            }),
          ],
          preview: {
            select: {images: 'images', media: 'images.0'},
            prepare: ({images, media}) => ({
              title: 'Picture gallery',
              subtitle: `${Object.keys(images ?? {}).length} pictures`,
              media,
            }),
          },
        }),
        defineArrayMember({
          type: 'object',
          name: 'video',
          title: 'YouTube video',
          fields: [
            defineField({
              name: 'url',
              title: 'YouTube address',
              type: 'url',
              description: 'e.g. https://youtu.be/… or https://www.youtube.com/watch?v=…',
              validation: (r) =>
                r
                  .required()
                  .custom((v?: string) =>
                    !v || /(youtu\.be\/|youtube\.com\/(watch\?v=|embed\/|shorts\/))[\w-]{6,}/.test(v)
                      ? true
                      : 'Please enter the address of a YouTube video.',
                  ),
            }),
            defineField({
              name: 'title',
              title: 'Title of the video',
              type: 'string',
              description: 'Read out by screen readers.',
            }),
          ],
          preview: {
            select: {title: 'title', subtitle: 'url'},
            prepare: ({title, subtitle}) => ({title: title || 'YouTube video', subtitle}),
          },
        }),
        defineArrayMember({
          type: 'object',
          name: 'videoFile',
          title: 'Video file',
          fields: [
            defineField({
              name: 'file',
              title: 'Video',
              type: 'file',
              description: 'An MP4 video, played on the page (the old website’s videos are kept like this). For a video on YouTube use “YouTube video”.',
              options: {accept: 'video/mp4,video/webm'},
              validation: (r) => r.required().assetRequired(),
            }),
            defineField({
              name: 'poster',
              title: 'Still picture',
              type: 'image',
              description: 'Shown until the video is played; the video takes its proportions. Empty: a grey 16:9 box.',
            }),
            defineField({
              name: 'title',
              title: 'Title of the video',
              type: 'string',
              description: 'Read out by screen readers.',
            }),
          ],
          preview: {
            select: {title: 'title', subtitle: 'file.asset.originalFilename', media: 'poster'},
            prepare: ({title, subtitle, media}) => ({title: title || subtitle || 'Video file', subtitle: 'Video file', media}),
          },
        }),
        defineArrayMember({
          type: 'object',
          name: 'quote',
          title: 'Quotation',
          fields: [
            defineField({
              name: 'text',
              title: 'Quoted words',
              type: 'text',
              rows: 3,
              description: 'Shown larger than the text, in the font of the titles.',
              validation: (r) => r.required(),
            }),
            defineField({
              name: 'source',
              title: 'Who said it (optional)',
              type: 'string',
              description: 'Shown below the quotation, e.g. “World Bank”.',
            }),
          ],
          preview: {
            select: {title: 'text', subtitle: 'source'},
            prepare: ({title, subtitle}) => ({title: title || 'Quotation', subtitle: subtitle ? `Quotation · ${subtitle}` : 'Quotation'}),
          },
        }),
        defineArrayMember({
          type: 'object',
          name: 'download',
          title: 'File to download',
          fields: [
            defineField({
              name: 'file',
              title: 'File',
              type: 'file',
              description: 'e.g. a PDF.',
              validation: (r) => r.required().assetRequired(),
            }),
            defineField({
              name: 'title',
              title: 'Link text',
              type: 'string',
              description: 'e.g. the name of the document. Empty: the file name.',
            }),
          ],
          preview: {
            select: {title: 'title', subtitle: 'file.asset.originalFilename'},
            prepare: ({title, subtitle}) => ({title: title || subtitle || 'File', subtitle: 'File to download'}),
          },
        }),
      ],
    }),
    defineField({
      name: 'topic',
      title: 'Topic',
      type: 'string',
      description:
        'Shown on the post’s card, above its title and in the news page’s filter, in the visitor’s language: the filter’s buttons show the posts of one topic (“All”: every post).',
      options: {list: NEWS_TOPICS, layout: 'radio', direction: 'horizontal'},
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'interview',
      title: 'Interview',
      type: 'boolean',
      description:
        'Ticked: the post is also listed under “Interviews” in the news page’s filter, as well as under its topic.',
      initialValue: false,
    }),
    defineField({
      fieldset: 'more',
      name: 'date',
      title: 'Date',
      type: 'datetime',
      description:
        'Shown with the post. The news page lists the newest post first. A date in the future keeps the post off the website until then: it appears within the hour after.',
      options: {dateFormat: 'DD.MM.YYYY', timeFormat: 'HH:mm'},
      initialValue: () => new Date().toISOString(),
      validation: (r) => r.required(),
    }),
    defineField({
      fieldset: 'more',
      name: 'author',
      title: 'Author (optional)',
      type: 'string',
      description: 'Kept with the post, not shown on the website for now.',
    }),
    defineField({
      fieldset: 'more',
      name: 'lang',
      title: 'Language of the post',
      type: 'string',
      description:
        'The language the post is written in. Posts are not translated: the same text appears on the German, English and Spanish website.',
      options: {list: POST_LANGUAGES, layout: 'radio', direction: 'horizontal'},
      initialValue: 'en',
      validation: (r) => r.required(),
    }),
  ],
  orderings: [{title: 'Date, newest first', name: 'dateDesc', by: [{field: 'date', direction: 'desc'}]}],
  preview: {
    select: {title: 'title', date: 'date', media: 'mainImage'},
    prepare: ({title, date, media}) => ({
      title,
      subtitle: date
        ? new Date(date).toLocaleDateString('en-GB', {day: 'numeric', month: 'long', year: 'numeric'})
        : 'No date',
      media,
    }),
  },
})

/** the news page's own texts (DE / EN / ES); the posts are separate documents */
export const newsPage = defineType({
  name: 'newsPage',
  title: 'News page',
  type: 'document',
  fields: [
    ls('title', 'Page title', {
      description:
        'Shown in the browser tab, in search results and when a link to the page is shared, together with “PRS Prime Re Solutions”.',
    }),
    pageDescription(),
    labelText('intro', 'Introduction', {
      description:
        'At the top of the news page: a small title on the left, the text on the right. The posts follow below.',
    }),
  ],
  preview: {prepare: () => ({title: 'News page'})},
})
