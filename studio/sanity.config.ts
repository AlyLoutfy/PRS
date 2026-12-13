// PRS website — Sanity Studio (the editing screens). Content model: schemaTypes/; menu: structure.ts.
import {defineConfig, isDev} from 'sanity'
import {structureTool} from 'sanity/structure'
import {visionTool} from '@sanity/vision'
import {schemaTypes, SINGLETONS} from './schemaTypes'
import {defaultDocumentNode, structure} from './structure'
import {LanguageSwitch, LocalePreview} from './languages'

// A page can be edited and published, but not deleted or duplicated.
const SINGLETON_ACTIONS = new Set(['publish', 'discardChanges', 'restore'])

export default defineConfig({
  name: 'default',
  title: 'PRS Website',

  projectId: 'd4iofbqd',
  dataset: 'production',

  plugins: [
    // The Studio is in English (Sanity's own language, no locale plugin); the content stays in DE / EN / ES.
    structureTool({structure, defaultDocumentNode, title: 'Content'}),
    // GROQ playground for developers, only in the local Studio (npm run dev)
    ...(isDev ? [visionTool()] : []),
  ],

  schema: {
    types: schemaTypes,
    templates: (templates) => templates.filter(({schemaType}) => !SINGLETONS.has(schemaType)),
  },

  // lists of items in the forms (pictures, cards, quotes, …) name each item in the language chosen at the top
  form: {components: {preview: LocalePreview}},

  document: {
    actions: (actions, {schemaType}) =>
      SINGLETONS.has(schemaType)
        ? actions.filter(({action}) => action && SINGLETON_ACTIONS.has(action))
        : actions,
    newDocumentOptions: (options) => options.filter(({templateId}) => !SINGLETONS.has(templateId)),
    // German | English | Spanish | All at the top of each page with texts: the form shows one language at a time
    unstable_languageFilter: (previous) => [...previous, LanguageSwitch],
  },
})
