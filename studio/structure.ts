// The Studio's left-hand menu: the pages in the order of the website's navigation, then the news posts, then the
// parts that appear on several pages, then the settings. Each page entry opens its one document; "News" opens the
// list of posts (newest first), where posts are created and deleted. A post opens with a second tab, "Preview".
import type {DefaultDocumentNodeResolver, StructureResolver} from 'sanity/structure'
import {BookIcon} from '@sanity/icons/Book'
import {CalendarIcon} from '@sanity/icons/Calendar'
import {CogIcon} from '@sanity/icons/Cog'
import {CommentIcon} from '@sanity/icons/Comment'
import {DocumentTextIcon} from '@sanity/icons/DocumentText'
import {EnvelopeIcon} from '@sanity/icons/Envelope'
import {EyeOpenIcon} from '@sanity/icons/EyeOpen'
import {HomeIcon} from '@sanity/icons/Home'
import {ImagesIcon} from '@sanity/icons/Images'
import {ComposeIcon} from '@sanity/icons/Compose'
import {InfoOutlineIcon} from '@sanity/icons/InfoOutline'
import {LockIcon} from '@sanity/icons/Lock'
import {PinIcon} from '@sanity/icons/Pin'
import {StarIcon} from '@sanity/icons/Star'
import {ThListIcon} from '@sanity/icons/ThList'
import {UsersIcon} from '@sanity/icons/Users'
import {NewsPreview} from './preview/NewsPreview'

type Entry = [type: string, title: string, icon: React.ComponentType]

const pages: Entry[] = [
  ['home', 'Home page', HomeIcon],
  ['expertise', 'Expertise', StarIcon],
  ['academy', 'PRS Academy', BookIcon],
  ['curriculum', 'Curriculum', ThListIcon],
  ['about', 'About us', InfoOutlineIcon],
  ['team', 'Team', UsersIcon],
  ['newsPage', 'News page', DocumentTextIcon],
  ['contact', 'Contact', EnvelopeIcon],
  ['legal', 'Imprint & privacy', DocumentTextIcon],
  ['guestArea', 'Guest area', LockIcon],
]
const shared: Entry[] = [
  ['event', 'Upcoming event', CalendarIcon],
  ['testimonials', 'Testimonials (company)', CommentIcon],
  ['clients', 'Client logos', ImagesIcon],
  ['offices', 'Offices', PinIcon],
]
const settings: Entry[] = [['settings', 'General settings', CogIcon]]

export const structure: StructureResolver = (S) => {
  const item = ([type, title, icon]: Entry) =>
    S.listItem()
      .id(type)
      .title(title)
      .icon(icon)
      .child(S.document().schemaType(type).documentId(type).title(title))
  return S.list()
    .title('Website')
    .items([
      ...pages.map(item),
      S.divider(),
      S.listItem()
        .id('news')
        .title('News')
        .icon(ComposeIcon)
        .schemaType('news')
        .child(
          S.documentTypeList('news')
            .title('News posts')
            .defaultOrdering([{field: 'date', direction: 'desc'}]),
        ),
      S.divider(),
      ...shared.map(item),
      S.divider(),
      ...settings.map(item),
    ])
}

/** a news post, wherever it is opened: its form, and the post as its page will look (preview/NewsPreview.tsx) */
export const defaultDocumentNode: DefaultDocumentNodeResolver = (S, {schemaType}) =>
  schemaType === 'news'
    ? S.document().views([S.view.form(), S.view.component(NewsPreview).id('preview').title('Preview').icon(EyeOpenIcon)])
    : S.document()
