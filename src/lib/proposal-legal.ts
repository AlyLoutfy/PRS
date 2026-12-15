// The privacy policy of the legal page as proposed in the review of 12 Dec ("Privacy policy – review version", the
// client's "earlier proposal", 15 Dec), for the three presentations of the legal notice, privacy policy and picture
// credits (pages/[lang]/proposals/legal/[v].astro; the preview only). The website's text today is the old website's,
// in English in all three languages, and so is this. Each part is marked as in the review:
// - same: unchanged;
// - out: no longer accurate, proposed to go (the review's red);
// - old: a paragraph replaced as a whole by the one after it, its inaccurate words in red (<s>);
// - new: proposed new or replacement wording (the review's blue);
// - note: a note for the review, not part of the policy (grey).
// The proposed text is what is "same" and "new"; "Show the changes" shows all of it, marked. Two notes are new since
// 12 Dec (the videos of the old website's posts, which came in on 15 Dec); nothing here is on the website.
export type Mark = 'same' | 'out' | 'old' | 'new' | 'note';
export interface PrivacyBlock { mark: Mark; html: string; tag?: 'p' | 'ul' }
export interface PrivacySection { title: string; mark: Mark; blocks: PrivacyBlock[] }

const out = (href: string, text: string) => `<a href="${href}" target="_blank" rel="noopener">${text}</a>`;
const mail = (address: string, text: string) => `<a href="mailto:${address}">${text}</a>`;
const p = (mark: Mark, html: string): PrivacyBlock => ({ mark, html });
const ul = (mark: Mark, items: string[]): PrivacyBlock => ({ mark, html: items.map((i) => `<li>${i}</li>`).join(''), tag: 'ul' });

export const PRIVACY: PrivacySection[] = [
  { title: 'Privacy Policy', mark: 'same', blocks: [p('same', 'By using this website, you agree to our Privacy Policy listed below.')] },
  {
    title: 'Privacy and Data Protection',
    mark: 'same',
    blocks: [
      p('same', 'Along with our business and internal computer systems, this website is designed to comply with the EU General Data Protection Regulation 2018 (GDPR). This site’s compliance with the above legislation, all of which are stringent in nature, means that this site is likely compliant with the data protection and user privacy legislation set out by many other countries and territories as well.'),
      p('note', 'PRS is based in Zug, so its adviser may want to check the policy against the Swiss Federal Act on Data Protection (FADP) as well as the GDPR.'),
    ],
  },
  {
    title: 'Visitor Analytics',
    mark: 'out',
    blocks: [
      p('out', 'We use Visitor Analytics to track visitors on our website. Visitor Analytics is a simple website analytics service which measures the traffic and visitors’ general details of the customers’ websites. Collecting these statistics, a website can make their visitors’ experience better (e.g. which pages they visit and when, where they are approximately located, where does a user land first or if they are coming from a specific referral).'),
      p('out', 'As a website owner using Visitor Analytics, we are using cookies to collect data about visitors’ device type and screen size, approximate location, browser, OS, IPs, page visits, bounce rate, conversions and popular content on the website. All this data is pseudonymized and Visitor Analytics will never use the collected data to identify individual users or to match it with additional information on an individual user.'),
      p('out', `Each visitor has control over the cookies placement: You can control and/or delete cookies as you wish by checking your browser settings on each device - for details, ${out('https://www.aboutcookies.org/', 'see aboutcookies.org')}. For further information, please check Visitor Analytics’ ${out('https://www.visitor-analytics.io/wix-terms-of-use/', 'Terms Of Use')} and ${out('https://www.visitor-analytics.io/cookie-information/', 'Cookie Information')}.`),
      p('note', 'The new website uses no analytics service and sets no cookies. The Terms Of Use and Cookie Information links end on “page not found” at twipla.com (checked 12 Dec 2026). The section below is proposed in place of this one.'),
    ],
  },
  {
    title: 'Cookies and storage in your browser',
    mark: 'new',
    blocks: [
      p('new', 'This website sets no cookies and uses no analytics or tracking service. It keeps three small entries in your browser, which are never sent to us:'),
      ul('new', [
        '“prs-intro” remembers that the opening animation has been shown during your visit; it is deleted when you close the tab.',
        '“prs-courses” remembers whether you chose the grid or the list view of our curriculum.',
        '“prs-event-closed” remembers that you closed the notice of an upcoming event.',
      ]),
      p('new', 'You can delete these entries at any time in your browser settings.'),
    ],
  },
  {
    title: 'News',
    mark: 'out',
    blocks: [
      p('out', 'Should you choose to add a comment or a like to any news that we have published on our news section, the name and email address you enter with your comment and/or like will be saved to this website’s database, along with your computer’s IP address and the time and date that you submitted the comment. This information is only used to identify you as a contributor to the comment and like section of the respective news post and is not passed on to any third party data processor.'),
      p('out', `Only your name will be shown on the public-facing website although if the supplied email address is linked to a Gravatar account, your Gravatar photo will also be displayed. Your comment and/or like and it’s associated personal data will remain on this site until we see fit to either 1.) remove the comment or 2.) remove the blog post. Should you wish to have the comment and it’s associated personal data deleted, please email us ${mail('solutions@prs-zug.com', 'here')} using the email address that you commented with.`),
      p('note', 'News posts on the new website have no comments or likes. Since the old website’s posts came in (15 Dec), 18 posts show YouTube videos (on 12 Dec: two), so the section below is proposed in place of this one.'),
    ],
  },
  {
    title: 'Videos in our news posts',
    mark: 'new',
    blocks: [
      p('new', `Some of our news posts show videos from YouTube, embedded in YouTube’s privacy-enhanced mode (youtube-nocookie.com). When you view such a post, your browser loads the video player from YouTube’s servers, and YouTube (Google) receives your IP address. YouTube’s ${out('https://policies.google.com/privacy', 'privacy policy')} applies.`),
      p('note', 'New since 12 Dec: four of the old website’s posts show its own video files, which now come from the file service of Sanity (the content system; cdn.sanity.io): when such a post opens, the browser asks Sanity for the start of the video, and Sanity receives the visitor’s IP address. Either the policy names Sanity here, or the four videos are served from the website’s own host, which needs no change to the policy (our suggestion).'),
    ],
  },
  {
    title: 'Contact forms and email links',
    mark: 'same',
    blocks: [
      p('old', `Should you choose to contact us using the contact forms on our website or an email link like ${mail('solutions@prs-zug.com', 'this one')}, none of the data that you supply will be stored by this website <s>or passed to / be processed by any third party data processor</s>. Instead the data will be collated into an email and sent to us over the Simple Mail Transfer Protocol (SMTP).`),
      p('note', 'Once FormSubmit is connected, data from the contact form passes through a third party, so the words in red will be wrong. Proposed replacement for this paragraph:'),
      p('new', `Should you choose to contact us using an email link like ${mail('solutions@prs-zug.com', 'this one')}, your email goes from your own email program directly to us. Should you use the contact form on our website, the data you enter is passed to our form service FormSubmit (see “Our form service FormSubmit” below), which sends it to us by email. This website itself does not store the data you supply.`),
      p('same', 'Our own SMTP servers are protected by TLS (sometimes known as SSL) meaning that the email content is encrypted using SHA-2, 256-bit cryptography before being sent across the internet. The email content is then decrypted by our local computers and devices. However, not all mail servers are secured in such a way. Therefore, we would suggest that you always consider email as an insecure medium and not include personal, confidential or otherwise sensitive information within an email.'),
      p('note', 'Unchanged, as it concerns PRS’s own mail servers. One detail for PRS’s IT to check: SHA-2 is a hashing method, not encryption.'),
    ],
  },
  {
    title: 'Our form service FormSubmit',
    mark: 'new',
    blocks: [
      p('new', `Our contact form is processed by FormSubmit (formsubmit.co). When you send the form, your browser transmits the following data to FormSubmit over an encrypted connection: the topic you chose, your email address and message, your name and company if you give them, your consent to this privacy policy, the language and address of the page, and the time of sending. Like any server, FormSubmit also receives your IP address. FormSubmit forwards the data to us by email at solutions@prs-zug.com. According to its documentation, FormSubmit keeps form submissions for 30 days. We use the data to answer your enquiry or to handle your workshop registration. Please check FormSubmit’s ${out('https://formsubmit.co/privacy.pdf', 'Privacy Policy')} for how it processes your data.`),
      p('new', 'If JavaScript is switched off in your browser, the form opens FormSubmit’s own page, which uses Google reCAPTCHA to check that the form is not sent by a robot.'),
      p('note', 'FormSubmit’s privacy policy (effective 17 January 2019) does not say where FormSubmit is based or where it processes data; its website names Devro LABS in the footer. Swiss and EU data protection law ask a policy to name the country when data goes abroad, so it is worth asking FormSubmit (support@formsubmit.co) before launch.'),
    ],
  },
  {
    title: 'Workshops',
    mark: 'same',
    blocks: [
      p('old', 'If you choose to register to one of our workshops through our website, your data will be stored <s>within our events app we use on this website and</s> on our internal computer system to prepare personal workshop material for you and send you further information on the workshop via email. For statistical reasons, your data will remain stored after the workshop finishes <s>either on this website and</s> on our internal computer system at Prime Re Solutions AG.'),
      p('old', `If you wish to be removed from <s>either our events app and/or</s> our internal computer system please contact us directly via ${mail('workshop@prime-re-academy.swiss', 'email')}.`),
      p('note', 'The new website has no events app; workshop registrations reach PRS through the contact form, and so through FormSubmit. The email link (workshop@prime-re-academy.swiss) appears nowhere else on the new website; PRS to confirm the address is still in use. Proposed replacement for both paragraphs, changing only what is no longer accurate:'),
      p('new', 'If you choose to register to one of our workshops through our website, your data will be sent to us through our contact form (see “Our form service FormSubmit”) and stored on our internal computer system to prepare personal workshop material for you and send you further information on the workshop via email. For statistical reasons, your data will remain stored after the workshop finishes on our internal computer system at Prime Re Solutions AG.'),
      p('new', `If you wish to be removed from our internal computer system please contact us directly via ${mail('workshop@prime-re-academy.swiss', 'email')}.`),
    ],
  },
  {
    title: 'Our third party data processor Mailchimp',
    mark: 'out',
    blocks: [
      p('out', `We solely use Mailchimp as a third party processor to process your personal data on our behalf. Please check Mailchimp’s ${out('https://mailchimp.com/legal/privacy/', 'Privacy Policy')} for more information on how your data is being processed and stored by them.`),
      p('note', 'The new website has no Mailchimp sign-up, and once FormSubmit is connected Mailchimp is no longer the only processor. If PRS still sends newsletters through Mailchimp, this section can stay without “solely”. The Privacy Policy link now opens the privacy statement of Intuit, which owns Mailchimp.'),
    ],
  },
  {
    title: 'Links to other websites',
    mark: 'new',
    blocks: [p('new', 'Our website links to other services, such as LinkedIn and Google Maps. They receive data about you only when you follow such a link; their own privacy policies then apply.')],
  },
  {
    title: 'Changes to our privacy policy',
    mark: 'same',
    blocks: [
      p('same', 'This privacy policy may change from time to time inline with legislation or industry developments. We will not explicitly inform our clients or website users of these changes. Instead, we recommend that you check this page occasionally for any policy changes.'),
      p('note', 'Unchanged. One typo to check: “inline with” would read “in line with”.'),
    ],
  },
];

/** the review's open points before launch (notes, shown with the changes) */
export const PRIVACY_OPEN = [
  'Host: the policy should name the company that hosts the website once PRS has chosen it. Every visit reaches its servers, which usually log IP addresses; the current preview runs on GitHub Pages.',
  'Visitor numbers: if PRS chooses a service for visitor numbers, the policy needs a section on it, and the sentence on analytics changes.',
  'FormSubmit: where it is based and processes data (see the note under its section).',
  'Responsibility and rights: the policy does not name PRS as responsible for the data, or say how visitors can ask to see, correct or delete it. Worth checking with PRS’s adviser.',
  'New since 12 Dec: the four video files of the old website’s posts (see the note under “Videos in our news posts”).',
];

/** the proposed text only: what stays and what is new */
export const proposed = (s: PrivacySection) => s.mark !== 'out';
