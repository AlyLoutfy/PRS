// English interface texts (see de.ts). Page content comes from Sanity.
import type { Interface } from './de';

const en: Interface = {
  code: 'en',
  htmlLang: 'en',
  name: 'English',
  meta: { siteName: 'PRS Prime Re Solutions' },
  ui: {
    skip: 'Skip to content',
    home: 'Home',
    language: 'Language',
    menu: 'Menu',
    menuOpen: 'Open menu',
    menuClose: 'Close menu',
    search: 'Search',
    searchOpen: 'Open search',
    searchClose: 'Close search',
    searchPlaceholder: 'Search — e.g. Solvency II, copulas, team',
    searchEmpty: 'No results for',
    groups: { pages: 'Pages', courses: 'Curriculum', people: 'Team' },
    prev: 'Previous',
    next: 'Next',
    slide: 'Slide',
    slides: 'Slides',
    toTop: 'Back to top',
    version: 'Version',
    countries: { ch: 'Switzerland', si: 'Slovenia', mx: 'Mexico', pe: 'Peru', ec: 'Ecuador' },
    format: { workshop: 'Workshop', seminar: 'Seminar', hours: 'hours' },
    figure: 'Fig.',
    flow: ['Data', 'Model', 'Product', 'Report'],
    band: ['Tolerance band', 'Deviation', 'corrected'],
    illo: { models: 'Simulation', products: 'Process', standards: 'Review' },
    voices: 'Client testimonials',
    placeholder: 'Picture to follow',
  },
  nav: {
    expertise: 'Expertise',
    about: 'About us',
    contact: 'Contact',
    groups: [
      {
        title: 'Expertise',
        page: 'expertise',
        links: [
          { label: 'Our services', page: 'expertise', hash: 'leistungen' },
          { label: 'How we work', page: 'expertise', hash: 'arbeitsweise' },
          { label: 'PRS Academy', page: 'academy' },
          { label: 'Curriculum', page: 'curriculum' },
          { label: 'Our clients', page: 'expertise', hash: 'kunden' },
        ],
      },
      {
        title: 'About us',
        page: 'about',
        links: [
          { label: 'About us', page: 'about' },
          { label: 'Our team', page: 'team' },
          { label: 'Contact', page: 'contact', phoneOnly: true },
        ],
      },
    ],
  },
  footer: {
    imprint: 'Imprint',
    privacy: 'Privacy',
    credits: 'Image credits',
    linkedin: 'PRS on LinkedIn',
    copyright: '© 2026 PRS Prime Re Solutions AG',
  },
  mail: { subject: 'Enquiry', event: 'Event', general: 'General enquiry' },
  // labels for screen readers on the team page: "CV of <name>", "Email <name>"
  team: { cvOf: 'CV of', emailTo: 'Email' },
  legal: {
    imprint: 'Imprint',
    privacy: 'Privacy',
    credits: 'Image credits',
    placeholder: 'Placeholder: PRS will provide the legally binding text.',
    photos: 'Photography (home page)',
    paintings: 'Paintings',
    paintingsNote: 'All paintings are in the public domain.',
  },
  notFound: { title: 'Page not found', text: 'This page does not exist (any more).', cta: 'Go to the home page' },
};

export default en;
