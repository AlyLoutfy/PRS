// The Studio's left-hand menu: the pages in the order of the website's navigation, then the parts that appear
// on several pages, then the settings. Each entry opens its one document.
import type {StructureResolver} from 'sanity/structure'
import {BookIcon} from '@sanity/icons/Book'
import {CalendarIcon} from '@sanity/icons/Calendar'
import {CogIcon} from '@sanity/icons/Cog'
import {CommentIcon} from '@sanity/icons/Comment'
import {DocumentTextIcon} from '@sanity/icons/DocumentText'
import {EnvelopeIcon} from '@sanity/icons/Envelope'
import {HomeIcon} from '@sanity/icons/Home'
import {ImagesIcon} from '@sanity/icons/Images'
import {InfoOutlineIcon} from '@sanity/icons/InfoOutline'
import {PinIcon} from '@sanity/icons/Pin'
import {StarIcon} from '@sanity/icons/Star'
import {ThListIcon} from '@sanity/icons/ThList'
import {UsersIcon} from '@sanity/icons/Users'

type Entry = [type: string, title: string, icon: React.ComponentType]

const pages: Entry[] = [
  ['home', 'Home page', HomeIcon],
  ['expertise', 'Expertise', StarIcon],
  ['academy', 'PRS Academy', BookIcon],
  ['curriculum', 'Curriculum', ThListIcon],
  ['about', 'About us', InfoOutlineIcon],
  ['team', 'Team', UsersIcon],
  ['contact', 'Contact', EnvelopeIcon],
  ['legal', 'Imprint & privacy', DocumentTextIcon],
]
const shared: Entry[] = [
  ['event', 'Upcoming event', CalendarIcon],
  ['testimonials', 'Testimonials', CommentIcon],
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
      ...shared.map(item),
      S.divider(),
      ...settings.map(item),
    ])
}
