// PRS website — Sanity Studio (the editing screens). Content model: schemaTypes/; menu: structure.ts.
import {defineConfig, isDev} from 'sanity'
import {structureTool} from 'sanity/structure'
import {visionTool} from '@sanity/vision'
import {deDELocale} from '@sanity/locale-de-de'
import {schemaTypes, SINGLETONS} from './schemaTypes'
import {structure} from './structure'

// A page can be edited and published, but not deleted or duplicated.
const SINGLETON_ACTIONS = new Set(['publish', 'discardChanges', 'restore'])

export default defineConfig({
  name: 'default',
  title: 'PRS Website',

  projectId: 'd4iofbqd',
  dataset: 'production',

  plugins: [
    structureTool({structure, title: 'Inhalte'}),
    deDELocale(),
    // GROQ playground for developers, only in the local Studio (npm run dev)
    ...(isDev ? [visionTool()] : []),
  ],

  schema: {
    types: schemaTypes,
    templates: (templates) => templates.filter(({schemaType}) => !SINGLETONS.has(schemaType)),
  },

  document: {
    actions: (actions, {schemaType}) =>
      SINGLETONS.has(schemaType)
        ? actions.filter(({action}) => action && SINGLETON_ACTIONS.has(action))
        : actions,
    newDocumentOptions: (options) => options.filter(({templateId}) => !SINGLETONS.has(templateId)),
  },
})
