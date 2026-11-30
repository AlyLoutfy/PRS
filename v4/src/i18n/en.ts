// English — translated from the German copy of the Figma file (for review).
import type { Content } from './de';

const en: Content = {
  code: 'en',
  htmlLang: 'en',
  name: 'English',
  meta: {
    siteName: 'PRS Prime Re Solutions',
    description:
      'PRS is an independent firm of experienced actuaries in Zug: models, products and processes, standards and regulation — and the PRS Academy.',
  },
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
    offices: { ch: 'Switzerland', latam: 'Latin America', mx: 'Mexico' },
    country: 'Switzerland',
    imprint: 'Imprint',
    privacy: 'Privacy',
    credits: 'Image credits',
    linkedin: 'PRS on LinkedIn',
    copyright: '© 2026 PRS Prime Re Solutions AG',
  },
  buttons: {
    more: 'Learn more',
    academy: 'Discover the Academy',
    team: 'Get to know us',
    overview: 'View the service overview',
    academyFull: 'Discover the PRS Academy',
    curriculum: 'View the curriculum',
    workshop: 'Request a workshop',
    seminar: 'Request a seminar',
    enquiry: 'Send an enquiry',
    course: 'Enquire',
  },
  mail: { subject: 'Enquiry', event: 'Event', general: 'General enquiry' },
  testimonials: [
    {
      quote: 'We valued the technical rigour, the constructive questioning and the pragmatic judgement of PRS.',
      by: 'Peter Middelkamp, Head of Financial Market and Credit Risk Modelling, Swiss Re',
    },
    {
      quote:
        'PRS not only built a sophisticated internal risk model in record time, it also trained the staff of Europa Re to use it.',
      by: 'Eugene Gurenko, Lead Insurance Specialist, World Bank',
    },
    {
      quote:
        'They presented the results to our board brilliantly. Beyond the first-class quality of their work, they won us over with charm and wit.',
      by: 'Alvaro Villamor, Chief Executive Officer, Telefónica Insurance',
    },
  ],
  event: {
    end: '2026-12-07T18:00:00+01:00',
    label: 'Upcoming event',
    date: '27 November – 7 December 2026',
    title: 'Actuarial oversight under IFRS 17',
    text: 'From the fundamentals to practical application: the workshop teaches methods for assessing and actuarially reviewing the implementation of IFRS 17. Hands-on exercises deepen the knowledge.',
    meta: ['15 hours', '5 sessions', 'In Spanish'],
  },
  home: {
    title: 'Actuarial expertise from Zug',
    slides: [
      {
        photo: 'a',
        title: 'Knowledge grows stronger when it is applied, questioned and shared.',
        sub: 'That is why we begin every mandate with a question and end it with knowledge that stays with you.',
      },
      {
        photo: 'b',
        title: 'A model is only as good as the questions you ask it.',
        sub: 'That is why we analyse every model thoroughly before we judge it.',
      },
      {
        photo: 'd',
        title: 'A judgement is worth only as much as its independence.',
        sub: 'That is why we have no external investors and are free from outside interests.',
      },
    ],
    intro: {
      label: 'Experts for Experts',
      text: 'PRS is an independent firm of experienced actuaries, built on the conviction that professionals deserve a counterpart who meets them as an equal. Founded in Zug in 2011, PRS now works in five countries and is wholly owned by its employees.',
    },
    services: {
      title: 'Our services',
      label: 'Tailored Thinking',
      text: 'No two situations are alike. That is why we derive every answer from your data and within your regulatory framework. Among several plausible options, we draw on our experience to choose the one that is most convincing on the merits.',
    },
    method: {
      title: 'Precise in method, uncomplicated to work with.',
      text: 'Since our founding, PRS has stood for actuarial work that asks, recalculates and remains traceable. You have direct access to us and work with the same people from the first conversation to the final sign-off.',
      alt: 'Snow-covered mountainside above a dam wall',
    },
    trio: [
      { key: 'models', title: 'Models', text: 'We develop and review models for pricing, reserving and solvency.' },
      { key: 'products', title: 'Products & Processes', text: 'We develop products and models, design processes and make data ready for analysis.' },
      { key: 'standards', title: 'Standards & Regulation', text: 'We check whether your models and processes meet the applicable rules — and show you where they do not.' },
    ],
    approach: {
      title: 'How we work',
      practice: {
        title: 'Expertise in Practice',
        text: 'We apply our knowledge: we develop and review actuarial models and take on actuarial functions. Where no ready-made method exists, we create one.',
      },
      shared: {
        title: 'Expertise Shared',
        text: 'We pass our knowledge on: to your teams during the mandate, to professionals at the PRS Academy and to the profession through the actuarial associations.',
      },
    },
    audience: {
      title: 'For everyone who carries or supervises risk.',
      text: 'We work for life, non-life, accident and health insurers, reinsurers and captives — from small companies to large groups. Some we have accompanied for more than ten years, others for a single, difficult question.',
      alt: 'Hikers crossing a glacier between steep slopes',
    },
    clients: { title: 'Our clients' },
  },
  expertise: {
    title: 'Expertise',
    intro: {
      label: 'Our expertise',
      text: 'Insurance decisions rest on models, data and regulations that are constantly changing. That is why we question assumptions before we use them, and produce results that hold up in practice. We work in three fields: models, products and processes, and standards and regulation.',
    },
    services: [
      {
        key: 'models',
        title: 'Models',
        text: 'We shape your financial and economic systems with actuarial models.',
        bullets: ['Pricing', 'Reserving', 'Risk, capital and solvency models'],
      },
      {
        key: 'products',
        title: 'Products & Processes',
        text: 'We develop products, optimise reinsurance and design actuarial workflows.',
        bullets: ['Product development', 'Reinsurance optimisation', 'Actuarial processes', 'Compliance and governance'],
      },
      {
        key: 'standards',
        title: 'Standards & Regulation',
        text: 'We make sure your products and processes comply with the applicable rules.',
        bullets: [
          'Solvency regimes: SST and Solvency II',
          'Responsible actuary and actuarial function',
          'Regulatory implementation',
          'Compliance and reporting',
        ],
      },
    ],
    approach: {
      title: 'How we work',
      label: 'The pillars of PRS',
      text: 'We solve actuarial questions and strengthen your teams in the process. That is why we apply our knowledge, question it in every mandate and pass it on. That way it does not stay with us — it grows with you and across the profession.',
      practice: {
        title: 'Expertise in Practice',
        text: 'We develop actuarial models. We take on tasks and roles such as that of the responsible actuary or the actuarial function. We review existing models and work on questions that do not yet have a standard answer. In doing so, we combine current scientific insight with pragmatic implementation in your organisation.',
      },
      shared: {
        title: 'Expertise Shared',
        text: 'At the end of a mandate we hand over models, tools and documentation in full and, where needed, train your teams to use them. This strengthens your own capabilities. The PRS Academy grew out of the same idea.',
      },
    },
    academy: {
      title: 'PRS Academy',
      label: 'Passing on knowledge',
      text: 'Knowledge should not only take effect in mandates. That is why, at the PRS Academy, we teach professionals who apply actuarial methods in their own work. Through tailored in-house training, external workshops and seminars, we connect the current state of the discipline with practice.',
      card: { title: 'PRS Academy', text: 'Continuing education in which you put actuarial theory into practice.' },
    },
    clients: {
      title: 'Our clients',
      label: 'Our clients',
      text: 'Since 2011 we have worked for primary insurers and reinsurers, captives and regulators. Our counterparts assess, manage or review risk: as actuaries, risk managers and CFOs, in internal audit or at the supervisory authority.',
    },
  },
  about: {
    title: 'About us',
    intro: {
      label: 'About us',
      text: 'We are experienced actuaries whom our clients can reach directly. That is why you deal with the same people from the first conversation to the final sign-off.',
    },
    cards: [
      { key: 'story', title: 'Our story', art: 'census', text: 'PRS was founded in Zug in 2011. Since 2015, the PRS Academy has been passing our knowledge on to professionals.' },
      { key: 'team', title: 'Our team', art: 'harvesters', text: 'Our team brings together actuaries with extensive experience across disciplines and markets.', cta: 'team' },
      { key: 'ownership', title: 'Ownership & independence', art: 'gisze', text: 'PRS is wholly owned by its employees. We have no external investors and are free from outside interests.' },
      { key: 'reach', title: 'International reach', art: 'ambassadors', text: 'We work in Switzerland, Slovenia, Mexico, Peru and Ecuador. Our clients are based all over the world, from small to large.' },
      { key: 'overview', title: 'Services at a glance', art: 'goldsmith', text: 'Our expertise ranges from models to products and processes, all the way to standards and regulation.', cta: 'overview' },
    ],
  },
  team: {
    title: 'Team',
    label: 'Our team',
    text: 'An actuarial question rarely calls for just one discipline. That is why PRS brings together actuaries with complementary expertise in five countries. For every mandate we assemble the right team — one you work with directly and as equals.',
    cv: 'CV',
    email: 'Email',
    cvOf: 'CV of',
    emailTo: 'Email',
  },
  academy: {
    title: 'PRS Academy',
    intro: {
      label: 'PRS Academy',
      text: 'Knowledge grows stronger when it is shared. That is why, since 2015, the PRS Academy has been teaching professionals who assess, manage or review risk. In workshops, seminars and in-house training at your company, we bring the academic state of the art into practice.',
    },
    stats: [
      { value: 900, suffix: '+', label: 'Alumni' },
      { value: 8, suffix: '', label: 'Teaching languages' },
      { value: 11, suffix: '', label: 'Years of PRS Academy' },
    ],
    offer: 'What we offer',
    formats: [
      {
        key: 'workshop',
        title: 'Workshop (16 hours)',
        text: 'A workshop covers one topic in 16 hours, from the fundamentals to advanced methods. Experienced PRS actuaries teach. On request, we also hold the workshop at your premises.',
      },
      {
        key: 'seminar',
        title: 'Seminar (3 hours)',
        text: 'A seminar gives a compact introduction to a topic in 3 hours. Experienced PRS actuaries teach. It is ideal if you want to explore a new field first. On request, we also hold the seminar at your premises.',
      },
    ],
    curriculum: { title: 'Our curriculum', label: 'Our curriculum' },
    enquiry: {
      label: 'Enquiry',
      text: 'Interested in a workshop or a seminar? Tell us your topic and we will get back to you.',
    },
  },
  curriculum: {
    title: 'Curriculum',
    label: 'Our curriculum',
    text: 'We teach 19 topics from risk modelling, solvency, reserving and reinsurance. You can request any of them, individually or combined — and, if you wish, at your own premises.',
    enquiry: {
      label: 'Enquiry',
      text: 'Would you like to combine several modules, or do you have questions about content and format? Tell us what your team needs and we will get back to you.',
    },
  },
  form: {
    label: 'Enquiry',
    intro: 'Tell us what it is about. You will work with the same people from the first conversation to the final sign-off.',
    topic: 'Subject',
    topicDefault: 'General enquiry',
    name: 'Name',
    email: 'Email',
    company: 'Company',
    phone: 'Phone',
    optional: 'optional',
    message: 'Message',
    consent: 'I agree that PRS may use my details to handle this enquiry.',
    privacy: 'Privacy',
    submit: 'Send enquiry',
    sending: 'Sending …',
    required: 'Fields without “optional” are required.',
    errors: {
      name: 'Please enter your name.',
      email: 'Please enter a valid email address.',
      message: 'Please describe your request briefly.',
      consent: 'Please agree to the use of your details.',
    },
    success: { title: 'Thank you.', text: 'We have received your enquiry and will get back to you personally.' },
    mail: {
      title: 'Almost done.',
      text: 'Your email app has opened with your message. Send it from there and your enquiry will reach us.',
      notOpened: 'Nothing opened? Copy the message and send it to',
      copy: 'Copy message',
      copied: 'Copied',
    },
    failure: 'Something went wrong. Please try again or write directly to',
    mailFields: { name: 'Name', company: 'Company', email: 'Email', phone: 'Phone' },
  },
  hero: { pause: 'Pause the slides', play: 'Play the slides' },
  contact: { title: 'Contact' },
  legal: {
    title: 'Imprint & Privacy',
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
