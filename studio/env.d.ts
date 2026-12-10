// The Studio's settings from SANITY_STUDIO_ variables (studio/.env.local, or the environment of `sanity dev`,
// `sanity build` and `sanity deploy`): written into the Studio's code, so never anything secret.
interface ImportMetaEnv {
  /** the website's address, for the news posts' preview (preview/NewsPreview.tsx) */
  readonly SANITY_STUDIO_SITE_URL?: string
}
interface ImportMeta {
  readonly env: ImportMetaEnv
}
