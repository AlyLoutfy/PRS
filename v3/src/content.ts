// The site's content from Sanity (texts, pictures, team, curriculum, offices, client logos), fetched once at build
// time — see cms/site.ts. Page templates read it through getContent() (src/i18n) and the src/data modules.
import { loadSite } from '../../cms/site';

export const site = await loadSite();
