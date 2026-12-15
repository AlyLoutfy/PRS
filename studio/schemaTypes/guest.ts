// "Guest area": the website's guest area for course participants, behind the person icon in the bar (the client,
// 15 Dec, evening). Its password and its course materials (components/guest/GuestInputs.tsx).
import {defineArrayMember, defineField, defineType} from 'sanity'
import {GuestFileInput, GuestLockInput} from '../components/guest/GuestInputs'
import {localePreview} from '../languages'

const hidden = (name: string, type: 'string' | 'number') => defineField({name, type, hidden: true, readOnly: true})

export const guestArea = defineType({
  name: 'guestArea',
  title: 'Guest area',
  type: 'document',
  fields: [
    defineField({
      name: 'lock',
      title: 'Password',
      type: 'object',
      description:
        'The password that opens the guest area on the website (the person icon in the bar). Changes reach the website when you publish.',
      components: {input: GuestLockInput},
      fields: [hidden('id', 'string'), hidden('publicKey', 'string'), hidden('privateKey', 'string'), hidden('salt', 'string'), hidden('rounds', 'number'), hidden('setAt', 'string')],
    }),
    defineField({
      name: 'materials',
      title: 'Course materials',
      type: 'array',
      description:
        'The documents course participants can download once they have entered the password, in this order. Each file is sealed in your browser before it is uploaded, so it only opens with the password.',
      of: [
        defineArrayMember({
          name: 'material',
          title: 'Document',
          type: 'object',
          fields: [
            defineField({
              name: 'title',
              title: 'Title',
              type: 'localeString',
              description: 'As the list shows it, e.g. “Modul 3: Reservierung – Folien”. Empty: the file’s name.',
            }),
            defineField({
              name: 'file',
              title: 'File',
              type: 'file',
              components: {input: GuestFileInput},
              fields: [hidden('key', 'string'), hidden('lock', 'string'), hidden('name', 'string'), hidden('mime', 'string'), hidden('size', 'number')],
              validation: (rule) => rule.custom((v: {asset?: unknown} | undefined) => (v?.asset ? true : 'Please upload the file.')),
            }),
          ],
          preview: localePreview({select: {title: 'title.de', subtitle: 'file.name'}}),
        }),
      ],
    }),
  ],
  preview: {prepare: () => ({title: 'Guest area'})},
})
