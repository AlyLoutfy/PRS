import {defineCliConfig} from 'sanity/cli'

export default defineCliConfig({
  api: {
    projectId: 'd4iofbqd',
    dataset: 'production',
  },
  // The hosted Studio: https://prs-website.sanity.studio (npm run deploy, or the "Deploy Studio" GitHub workflow)
  studioHost: 'prs-website',
  deployment: {
    /**
     * Enable auto-updates for studios.
     * Learn more at https://www.sanity.io/docs/studio/latest-version-of-sanity#k47faf43faf56
     */
    autoUpdates: true,
  },
})
