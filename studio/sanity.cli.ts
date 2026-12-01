import {defineCliConfig} from 'sanity/cli'

export default defineCliConfig({
  api: {
    projectId: 'd4iofbqd',
    dataset: 'production',
  },
  // The hosted Studio: https://prs-website.sanity.studio (npm run deploy, or the "Deploy Studio" GitHub workflow)
  studioHost: 'prs-website',
  deployment: {
    // the deployed Studio (created by the first deployment, 1 Dec 2026); later deployments update it
    appId: 'fzdo2de89fyqdqyznu78skkb',
    /**
     * Enable auto-updates for studios.
     * Learn more at https://www.sanity.io/docs/studio/latest-version-of-sanity#k47faf43faf56
     */
    autoUpdates: true,
  },
})
