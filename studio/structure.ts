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
  ['home', 'Startseite', HomeIcon],
  ['expertise', 'Expertise', StarIcon],
  ['academy', 'PRS Academy', BookIcon],
  ['curriculum', 'Lehrplan', ThListIcon],
  ['about', 'Über uns', InfoOutlineIcon],
  ['team', 'Team', UsersIcon],
  ['contact', 'Kontakt', EnvelopeIcon],
  ['legal', 'Impressum & Datenschutz', DocumentTextIcon],
]
const shared: Entry[] = [
  ['event', 'Kommende Veranstaltung', CalendarIcon],
  ['testimonials', 'Kundenstimmen', CommentIcon],
  ['clients', 'Kunden-Logos', ImagesIcon],
  ['offices', 'Standorte', PinIcon],
]
const settings: Entry[] = [['settings', 'Allgemein', CogIcon]]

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
