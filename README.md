# PRS Prime Re Solutions — website

The website of PRS Prime Re Solutions in German (default), English and Spanish. It is the Figma file
**PRS_Rebranding** (*03_Web Design*, with *02_Components* and *01_Style Guide*) built 1:1 as a static
[Astro](https://astro.build) site. Its content is edited in Sanity and written into the pages at build time.

- Preview: **https://alyloutfy.github.io/PRS/** (deployed from `main`)
- Content editing (Sanity Studio): **https://prs-website.sanity.studio**

## Getting started

Node 24. Builds read the content from Sanity, so they need network access.

```bash
npm install
npm run dev       # development server, http://localhost:4321
npm run build     # type check (astro check), then the site into dist/
npm run preview   # serves dist/
npm run check     # type check only
```

## Project structure

```text
src/
├── pages/              /<lang>/… for de, en and es (/ opens /de/), the news posts, the guest area (/<lang>/guest/),
│                       the Studio's preview of a post (/<lang>/preview/), 404, search.json per language, the files
│                       the site serves itself (media/[file].ts, /media/…); the proposals for the client
│                       (/<lang>/proposals/, on the preview only, see *Proposals* under *Deployment*)
├── layouts/Base.astro  the page frame: head, fonts, visitor numbers, first-visit intro, header, footer, event tab
├── components/         the Figma components (Header, Hero, Footer, EnquiryForm, NewsArticle, NewsCard, Picture, …)
├── styles/global.css   all styles: tokens first, one block per component, the iPad and phone layouts last
├── scripts/            behaviour, one module per part of the site, loaded by main.ts (header, search, hero, motion,
│                       pictures, filters, carousels, to-top, event; shared helpers in dom.ts); the enquiry form
│                       (form.ts), a news post's "copy link" (share.ts), the moving illustrations (illustrations.ts),
│                       the guest area (guest.ts) and the Studio's preview (preview.ts)
├── cms/                the build-time Sanity loader (site.ts), Portable Text to HTML (portable-text.ts), a news
│                       post's cover, pictures, videos, quotations and files as HTML (news-html.ts) and the crop of a
│                       picture (crop.ts), both shared with the Studio's preview; the files served from /media/
│                       (media.ts) and the guest area's locked materials (guest.ts)
├── content.ts, data/   the loaded content as the pages use it (team, courses, offices, clients, news)
├── i18n/               the languages (config.ts), interface texts in de, en and es (menus, labels, form messages)
│                       and the URL helpers (index.ts)
└── lib/                base-path URLs (url.ts), section spacing (space.ts), the search index (search.ts),
                        HTML escaping and safe links (html.ts), digit grouping (format.ts), the guest area's
                        encryption (guest-crypto.ts, shared by the build and the browser)
public/                 logo (brand/), favicon; fonts/ is filled at build time and never committed
studio/                 the Sanity Studio: content model (schemaTypes/), menu (structure.ts), the news posts' Preview
                        tab (preview/), the guest area's password and lock fields (components/guest/)
tools/
├── fonts/              the licensed fonts, encrypted, and their unpacker
├── figma-sync/         keeps the site in step with the Figma file; checks/ holds the browser checks
├── map/                draws the contact page's map pictures from OpenStreetMap data (draw.cjs, MapLibre)
└── v3-redirects.mjs    forwarding pages for the addresses the site had until 2 Dec (/v3/…)
.github/workflows/      pages.yml builds and deploys the site, studio.yml deploys the Studio, news-schedule.yml
                        publishes news posts on their date
```

## Content (Sanity)

The content lives in the Sanity project **`d4iofbqd`** (dataset `production`) and is edited in the Studio: page
texts in German, English and Spanish, pictures with their crop and focus point, the team, the
curriculum, the upcoming event, testimonials, client logos, offices, news, the Impressum and Datenschutz texts (each
subheading starts a row of the legal page), the picture credits (each painting's *Image credit* and the link to its
source; the photographer and the web design, with what they made and a link each, under *General settings ›
Credits*), the partners on *About us* (each name with its website, if the name should open it; the page lists them in
alphabetical order of their names, the client, 15 Dec), button labels, the
descriptions for search engines and the picture for shared links. Layout, design, menus and interface texts (`src/i18n`) stay in the
code, so editing cannot break the design. Missing English or Spanish texts fall back to German.

**One language at a time** (the client, 13 Dec). A page with texts has *German*, *English*, *Spanish* and *All* in the
bar at its top, next to its menu (on phones one button, *DE*, that opens them). Its texts then show in that language
only, each under its own name; pictures, dates, links and the like show in every language. Lists name their items
in that language too (the rotating pictures, figures, cards, roles, quotes, topics, offices, bullet points), as does
the line above an opened item. *All* shows the three under each other, as before, to compare a translation. The choice holds for every page and is remembered in the
browser (German at first); it changes what the form shows, not the content. The Studio's messages show in every
language: a missing German text, and a missing English or Spanish one (the site shows the German there until it is
filled). News posts are written in one language and have no switch. The code is `studio/languages.tsx`, used by the
three text types (`localized()` in `studio/schemaTypes/fields.ts`), by the lists' previews (`localePreview()`: write
a preview's `select` with the German paths, e.g. `title.de`, and it selects and prepares all three; `LocalePreview`,
the forms' preview component in `studio/sanity.config.ts`, shows the chosen one) and placed in the bar by
`document.unstable_languageFilter` in `studio/sanity.config.ts`, where Sanity's own language filter goes. Sanity still
marks that place as unstable, and the deployed Studio updates itself: should an update ever drop it, the forms show
all three languages again.

**How content reaches the site.** The site stays static. At build time `src/cms/site.ts` reads the published content
(the dataset is public, no token) and fetches every picture in the sizes the design needs; Astro saves them with the
site as AVIF and WebP (`/_astro/…`, see *Pictures* under *Design*), so visitors load nothing from Sanity. The files a
news post links to, the old website's video files and the guest area's encrypted files are fetched at build time too
and served by the site itself, at `/media/<name>` (`src/cms/media.ts`, `src/pages/media/[file].ts`; the client,
15 Dec: host the videos as works best and say where in the privacy policy); the build keeps them in
`node_modules/.astro/media`, which the deployment caches with the pictures.
Publishing in the Studio calls a Sanity webhook, which starts `.github/workflows/pages.yml`; about two minutes later
the change is online. If Sanity cannot be reached, the build stops and the previous deployment stays online.

**News.** `/<lang>/news/` lists the posts, newest first, with buttons above them that show the posts of one topic
(*News › Topic*: Unternehmen, Projekte, Forschung & Lehre and, since the client's message of 15 Dec, late evening,
Interviews, the interviews' own topic; *All*, chosen at first, every post; the client, 15 Dec: as it is). The topic is
also the word on each post's card and above its title (the client, 14 Dec, night: one list, in place of the old blog's
categories). Each post has its own page, `/<lang>/news/<web address>/`. Posts are not translated: each stays in the
language it was written in (the client, 15 Dec) and appears on every language's site, marked with its language. A
post's page (layout A, the client's choice of 14 Dec) shows the way back to the news page («← Aktuelles», in the
design of *Alle Beiträge*: its font, size and arrow, pointing left, and its hover; the client, 17 Dec, like the
curriculum's way back to the Academy), the post's topic, date and reading time, its title and its *Short
introduction*, then its main picture (across the page when it is large and in landscape, otherwise at its own size),
its text with its pictures, galleries, videos and quotations where they are placed, the links to share it (LinkedIn,
e-mail, copy link; no label or underline; LinkedIn and e-mail with the partner links' small diagonal arrow, the copy
link with a small copy icon that turns into a tick, with «Link kopiert», for 2 s once the link is copied; the client,
16 and 17 Dec) and the newest 12 other posts, with *Alle Beiträge* above them at the right (`MORE` in
`pages/[lang]/news/[slug].astro`; no heading or divider since the client's answer of 15 Dec). Its spaces are the legal
pages' (the client's choice of 17 Dec, spacing A): 60 px from the bar to the way back's capitals and 60 px from its
line to the topic and date, the main picture 150 px below the introduction (phones 140). No text is set in italics
(the client, 17 Dec: italics are not part of the visual identity): the Studio's text editor has no italic button, and
what older posts marked so is set upright. Its card shows the short introduction too, on the news page and, since 15
Dec, on the home page's *Aktuelles* (topic, title, introduction and date, no picture; *Alle Beiträge* above the cards
at the right, the arrows below them); until a post has one, the beginning of its first paragraph, which is also the
description of a shared link. Don't change the web address of a published post: links to it would break.

**The old website's posts** (15 Dec): all 107 are in the Studio, 16 entered by 14 Dec and the other 91 imported on
15 Dec, with their pictures, YouTube videos and files (both copies of each paper kept, the client, 15 Dec). Four
play the old website's own video files (*Video file*: the file and a still picture), served by the site like the
files (see above). Their links to the old website lead to the matching pages here, in the page's language (a post to
its post, a person to the team page …; `oldSiteLink` in `src/cms/news-html.ts`); their hashtags stay as words. Each
has a short introduction, drafted from the post itself and approved by the client on 15 Dec with their notes: Moja
Buholzer (not Monika; corrected in the three posts that named her), the posts' own dates and wording where two drafts
had changed them, and one introduction based only on what its article says.

**Preview.** A news post opens in the Studio with two tabs, *Editor* and *Preview*. The preview shows the post as its
page will look, in the post's language and as it is typed, unpublished changes included, at a phone's, an iPad's or
the desktop's width. It is the site's page `/<lang>/preview/` (not for search engines, linked from nowhere), to which
the Studio sends the post within the editor's browser; the page takes a post only from the Studio
(`prs-website.sanity.studio`, and `localhost:3333` while the Studio is developed). Its pictures come from Sanity's
image CDN until the post is published. The Studio finds the site at `SANITY_STUDIO_SITE_URL` (the repository variable
of the same name for the deployed Studio, `studio/.env.local` locally, e.g. `http://localhost:4321` with `npm run dev`),
else at `https://alyloutfy.github.io/PRS`. The other pages have no preview: their content is less often changed, and
a preview of them would need a second copy of the site, built from the unpublished changes.

**Publishing on a date.** A post dated in the future stays off the site until then: publish it when it is ready, and
it appears within the hour after its date. Every hour (at minute 47) `.github/workflows/news-schedule.yml` asks Sanity
whether the date of a published post has come in the last two hours and, if so, builds the site. Until its date the
post is in Sanity's public data, so nothing confidential should go into it ahead of time. (Sanity's own scheduling,
*Scheduled drafts* and *Content Releases*, needs a paid plan.) GitHub pauses the schedules of a public repository that
has had no changes for 60 days, this one and the nightly build: Actions → the workflow → *Enable workflow* turns it
back on, and until then such a post appears with the next build (any publish).

**Topics, areas and picture descriptions** (10 Dec). The buttons above the news posts and the curriculum's topics
show one topic or area: a post's *Topic* (Company, Projects, Research & teaching, Interviews; every post needs one) and, under
*Curriculum › Topics*, a topic's *Area* (Risk models, Calibration, Solvency, Reserving, Reinsurance); a topic without
an area shows under *All* only. Pictures that carry meaning — a news post's, the home page's *How we work* cards, the PRS Academy formats
and the event — have an *Image description* for screen readers and search engines, or are ticked *Only decorates*;
the Studio warns while neither is done. The hero pictures and team photos only decorate (their text says what they
show), the paintings are described by their caption, the two home page photos by their *Photo title*, which shows on
the photo as a painting's caption does: when pointed at, and on phones and iPads when touched (the client, 12 Dec).

**Titles, descriptions and shared links** (the client, 14 Dec, night). A page's title in the browser's tab is also its
title in search results and when a link to it is shared: "PRS Prime Re Solutions | Unabhängige aktuarielle Expertise"
on the home page (its *Page title*), "Über uns | PRS Prime Re Solutions" on another page, "World Bank workshop Albania
| PRS" for a news post. The description is the page's own (*Description for search engines*, below its *Page title*;
About has the client's), else its introduction's text; the home page, the contact page and the legal page take
*General settings › Description for search engines*, a news post its short introduction. A shared link shows *General
settings › Picture for shared links* (the valley beside "Präzise in der Methode", the client's choice), cut to
1200 × 630 with the crop tool; a news post with a main picture shows that one.

**The upcoming event** (Studio: *Upcoming event*) comes in open at the bottom left of every page as the file's *Event
Banner* (its date, title and *Zur Veranstaltung*; on phones it arrives folded, as its small tab: refinement C2 of
15 Dec), and shows as a card on the home page under *Aktuelles* and on the PRS
Academy and Lehrplan pages, until its *End*: from then on visitors' browsers hide it, and the nightly build takes it
off the pages. Its cross takes it off every page for that visitor, except the PRS Academy page, where it stays as a
small tab that opens it again (the client, 12 Dec). With a *Start*, the tab shows the dates in short ("27 Nov – 07
Dez"). While there is no upcoming event, the home page's *Aktuelles* shows the latest news instead, without pictures,
with the same arrows as the testimonials.

**Changing the Studio** (fields, menu): `studio/schemaTypes/` and `studio/structure.ts`. Run it locally with
`npm --prefix studio install`, then `npm --prefix studio run dev` (http://localhost:3333). Changes to `studio/` on
`main` deploy it (`.github/workflows/studio.yml`). A new field also needs a line in `src/cms/site.ts` and in the page
that shows it.

**Setup** (once per Sanity project):
1. **Webhook** — sanity.io/manage → project → API → Webhooks → *Create webhook*: URL
   `https://api.github.com/repos/AlyLoutfy/PRS/dispatches`, dataset `production`, trigger on create, update and
   delete, projection `{"event_type": "sanity-publish"}`, method POST, headers `Authorization: Bearer <token>` and
   `Accept: application/vnd.github+json`. The token is a GitHub fine-grained token for this repository only, with
   *Contents: Read and write*.
2. **Studio deployments** — sanity.io/manage → API → Tokens → *Add API token* with *Deploy Studio*, saved in GitHub as
   the repository secret `SANITY_AUTH_TOKEN`.
3. **Editors** — sanity.io/manage → Members → *Invite*. On the free plan a person is either *Administrator* (can edit
   and publish, and change project settings) or *Viewer*; the paid plan adds *Editor* (content only).

## Deployment

Every push to `main`, every publish in the Studio, every night (03:17 UTC, so that an event leaves the pages after
its end), the hour after a news post's date (*Publish dated news*) and a manual run (Actions → *Deploy preview to
GitHub Pages* → *Run workflow*) build the site and publish it to GitHub Pages. Pictures already fetched and converted
are kept between runs.

| Variable | Set in | Purpose |
| --- | --- | --- |
| `BASE_PATH`, `SITE_URL` | the workflow | serve the site under `/PRS/`; every internal URL goes through `withBase()` (`src/lib/url.ts`) |
| `PUBLIC_NOINDEX` | the workflow | `noindex` on the preview, so search engines skip it; also builds the proposals (see *Proposals*), which a production build leaves out |
| `PUBLIC_LEAD_ENDPOINT` | repository variable | optional: another address for the enquiry form than FormSubmit's for the PRS address (see *Enquiry form*) |
| `PUBLIC_ANALYTICS_SCRIPT` | repository variable | visitor numbers (see *Visitor numbers*) |
| `SANITY_STUDIO_SITE_URL` | repository variable | the site's address for the Studio's Preview tab (see *Content*) |
| `PRS_FONT_KEY` | repository secret | opens the licensed fonts (see *Fonts*) |
| `SANITY_AUTH_TOKEN` | repository secret | deploys the Studio |
| `SHOW_ENDED_EVENT` | local builds only | `1` keeps an event on the pages after its end, to look at it |

Locally, and on a host that serves the site from the domain root, leave `BASE_PATH`, `SITE_URL` and
`PUBLIC_NOINDEX` unset. **Production:** build at the domain root without `BASE_PATH` and `PUBLIC_NOINDEX`, with
`SITE_URL` set to the real domain.

**Proposals** (the client, 15 to 17 Dec): options for the client to compare before one goes into the site, on the
preview only, listed at `/<lang>/proposals/` (linked from nowhere). Open since 17 Dec:

- The chapters' tone (the client: "#F7F7F4 is still extremely light. I am wondering whether we could go a tiny bit
  darker"): `?tone=f5f5f1` or `?tone=f3f3ef` on any page, `?tone=today` back (`styles/proposals-tone.css`, which only
  changes `--chapter`). The choice stays on for the visit, so the chapters can be followed from page to page.
- A smaller text for the news posts, from the file's own styles (the client: "Could we test a smaller body text size
  … using our existing Figma typography styles"): `?text=a|b` on a post, `?text=today` back
  (`styles/proposals-text.css`). A: B2 18/27 on desktop (B1 22/33 today), B4 16/24 on iPads and phones (Phone/B1 18/27
  today), in today's 823 px column, about 100 characters a line on desktop (80 today); B: the same in the legal
  text's 640 px column, about 75 characters a line.

Chosen before and on the website: the news post's layout A and spacing A, hero timing B, the legal page's
presentation B and the tone #F7F7F4; the news cards' introductions are in the Studio.

A small box at the top right switches between the options (`ProposalBar.astro`, inside `SiteOptions.astro`, which
`Base.astro` puts on every page of the preview: the tone's row everywhere, the text's on a post). Everything hangs on
`proposals` in `src/lib/proposals.ts` (`PUBLIC_NOINDEX`), and the proposals' styles are written into their pages
(`ProposalStyles.astro`, `SiteOptions.astro`) rather than imported, since Astro would build an imported stylesheet
into the site's files even without its pages; so a production build has none of it. Once the client has chosen, the
chosen option goes into the site and the rest is removed.

## Fonts

The design uses **SangBleu Republic** (headings) and **Suisse Intl** (text) by Swiss Typefaces, under a company
licence PRS bought on 2 Dec 2026: Suisse Intl Light (300), Regular (400) and Semibold (600), and SangBleu Republic
Book (450), self-hosted as WOFF2.

**The font files are not in this repository in readable form.** The licence allows them on PRS's website but not
anywhere third parties can take the files, and the repository is public. They are stored encrypted in
`tools/fonts/licensed-fonts.enc`; the build unpacks them into `public/fonts/` (ignored by git) with the key in the
repository secret **`PRS_FONT_KEY`**. Without the key the build goes on with the free stand-ins, **Source Serif 4**
and **Inter** (chosen so lines break where they break in the design), and says so in the Actions log. Locally, either
set `PRS_FONT_KEY` and run `npm run fonts`, or copy the four `.woff2` files of the PRS font package into
`public/fonts/`. New font files: `PRS_FONT_KEY=… node tools/fonts/fonts.mjs pack <folder>`. The licence also asks
that the site runs on a domain of PRS (the preview runs on github.io).

## Enquiry form

`src/components/EnquiryForm.astro` and `src/scripts/form.ts`. Every "anfragen" button of the site leads to the form
on the contact page (`#anfrage`) with the subject filled in.

The form is the one of Figma *Kontakt* (12 Dec): first and last name, e-mail *, company, message *, the consent box
and *Nachricht senden*. The subject of the button that led to it goes into the e-mail subject and the message's first
line. The button looks like every other button, but fills green under the pointer only once the fields marked * and
the consent box are filled (the client's wish of 3 Dec; `form.ts` sets `data-ready` on the form); pressing it before
names what is missing.

Enquiries go straight to the PRS address of the Studio's *General settings* (solutions@prs-zug.com), without the
visitor's e-mail app (the client, 12 Dec, night: free, sent directly). They go through **FormSubmit**
(formsubmit.co, by Devro LABS): free, no account, no stated limit on submissions; it keeps submissions for 30 days.

1. With JavaScript, the form POSTs JSON to `https://formsubmit.co/ajax/<address>`:
   `{ topic, firstName, lastName, name, email, company, message, consent, language, page, submittedAt, _subject,
   _template }` (`name` is both names together, `_subject` the e-mail subject, `_template` FormSubmit's table layout;
   `email` becomes the reply address). A 2xx answer counts as sent unless its JSON says `success: "false"`.
2. Without JavaScript, the browser sends the form to FormSubmit's page (`https://formsubmit.co/<address>`), which
   asks for a captcha and then thanks the visitor.
3. If sending fails, the page says so and offers the address, with the enquiry written out in the link.

A hidden `_honey` field catches bots (FormSubmit drops anything that fills it). **Activation:** the first enquiry to
a new address is not delivered: FormSubmit sends PRS an e-mail with an *Activate Form* link instead, and the visitor
sees the failure message with the address. Once PRS has clicked it, enquiries arrive. The activation e-mail also
brings a random alias for the address; put `https://formsubmit.co/ajax/<alias>` into the repository variable
`PUBLIC_LEAD_ENDPOINT` to keep the address out of the page's code (the page without JavaScript then uses the alias
too). The same variable switches to another service (e.g. Formspree, `https://formspree.io/f/…`); it must accept
cross-origin JSON POSTs. Changing the address in the Studio needs a new activation. The privacy policy has to say
where enquiries are sent (see *Before launch*).

## Guest area

The person icon in the header opens the guest area (the client, 15 Dec: a password-protected area for course
participants; it led to the team page before). Since 16 Dec it opens as a second version of the search (the client:
"the search function and Gästebereich should feel like two variations of the same component"): the same panel in the
middle of the screen, 680 px wide at most, 30 to 120 px below the bar, with the same opening and closing, the same
row (an icon, here the person, the field and the cross) and, with a mouse or trackpad, the same keys at its foot
(↵ «anmelden», Esc «schliessen»); on a phone the same bar under the header as the search's. One field only, the
password, in the contact form's type (16/24 Light), with no title, no button and no other link: Enter sends it
(`GuestPanel.astro`, `scripts/guest-panel.ts`, `scripts/header.ts`; the shared styles are `.palette` in
`global.css`, the search's `Header.astro`). The page stays where it was, behind it; the cross, Esc, a click beside
the panel or the icon again closes it, and the keyboard focus returns to the icon. The right password goes on to
`/<lang>/guest/` with the list of course materials open; a wrong one shows a short message under the row, the field's
text selected to type again. Once the area is open, the icon leads straight to that page. The page itself works on
its own as before: the heading and the instruction above one password field, the button directly below it
(`pages/[lang]/guest.astro`, `scripts/guest.ts`); there, a click on a material downloads it under the name it was
uploaded with. A link to a document (`?doc=…`, the list's own links) asks for the password first. The area stays open
while the browser tab is open; *Leave the guest area* closes it.

**In the Studio**, *Guest area* (one document):
1. *Password*: set it once (at least 10 characters; four or five unrelated words are best). *Change the password*
   asks for the current one and keeps the materials as they are. *Forgot it? Start again* sets a new password, after
   which every file has to be uploaded again: the old ones can no longer be opened.
2. *Course materials*: a title in each language and the file. The Studio encrypts the file in the browser before
   uploading it, so Sanity only ever holds the encrypted copy.
3. *Publish*. The site is rebuilt as after any change (about two minutes).

**How it is protected.** The site is static and its Sanity data are public, so no server checks the password.
Instead the list of materials and the files are encrypted (AES-256-GCM): the area's lock is a key pair whose private
key is sealed with a key derived from the password (PBKDF2-SHA-256, 600,000 rounds); the build seals the list with
the public key, and the visitor's browser opens both with the password (`lib/guest-crypto.ts`, `cms/guest.ts`,
`studio/components/guest/`). The password itself is stored nowhere; the tab keeps the key derived from it (session
storage, `prs-guest`) until it is closed or the visitor leaves the area. The files are served by the site
(`/media/<name>.bin`), encrypted. Limits: the materials' titles, file names and sizes are readable in Sanity's public
data (`guestArea`), though not on the site; anyone who has the password can pass the files on; and a short or common
password could be found by trying many against the public data, so choose a long one and change it when a course
group changes. Stronger protection would need a private dataset, read with a token at build time, or a host that
checks access on its server.

## Visitor numbers

Off until set up. The site is prepared for **Plausible** (plausible.io), hosted in the EU, which counts the pages read
and where visitors came from without cookies and without personal data, so it needs no consent banner (downloads and
links to other sites too, if switched on in Plausible's site settings). To switch it on, create the site in Plausible,
copy the script address from *Site settings › Site installation* (`https://plausible.io/js/pa-….js`) into the
repository variable `PUBLIC_ANALYTICS_SCRIPT` and run the deployment again; the privacy policy should then name it.
The Studio's preview page is not counted (`src/components/Analytics.astro`).

## Design

Layouts: desktop from 1100 px wide (content up to 1250 px), iPad from 640 to 1099 px, phone below 640 px. Values
come from the Figma frames at 1440, 834 and 390 px; where a row has to shrink between those widths it does so
proportionally. Texts are trimmed to cap height and baseline as in the file (`global.css`, "vertical trim"), and
each section's spacing per layout is set where the page uses it (`src/lib/space.ts`). A date in a comment names the
Figma revision a value comes from; the revisions are listed in [CHANGELOG.md](CHANGELOG.md). The hourly Figma sync
is described in `tools/figma-sync/README.md`.

**Rules from the client** (12 Dec, night): Figma is the single source of truth. Designs are built 1:1 from the
corresponding desktop, iPad and phone frames, even where something there looks inconsistent; inconsistencies,
possible mistakes and technical limits are flagged to the client, not fixed on our own. Texts and translations the
client wrote or approved, in Figma or in the Studio, stay exactly as they are: never translated, corrected or replaced
automatically (e.g. «Weltbank» in the English and Spanish quotes); anything that looks wrong is flagged instead.

**First visit:** a white screen shows the logo being built, once per visit (`Base.astro`, `global.css` "intro"; not
with reduced motion or when a link leads to a section), the client's version B of 14 Dec: the solid square fades in,
the column opens in it as its two sides draw apart from a seam along its middle, then a soft-edged mask uncovers
"PRS" from the left while the letters stand still; the logo lifts and the screen opens (about 3.3 s).

**Motion** (picked from the proposals on 10 Dec, timed as the client described on 12 and 14 Dec): on arrival, the
hero's first picture fades in on its colour at once (1.2 s, quick at first, so the colour shows only briefly; on a
first visit as the intro's screen starts to open); each next slide fades in over the one before (1.6 s, easing in
and out) with its picture. Once a picture is whole (and the intro has gone), it stands on its own for a second, then
its title rises into place (0.8 s) and its text with its button follows 0.3 s later. From then the slide stays 7 s: a thin white ring
around the active dot closes clockwise over that time, like a clock, and the next slide comes when it is closed;
pressing a dot brings its slide in the same way, and pointing at the hero (or moving the keyboard focus into it)
holds the ring and the slide (`hero.ts`). Headings and introductions stay where they are; cards come in one after another, a quarter of a second
apart, fading in as they rise 16 px into place (home, Expertise, About us, news, curriculum; 32 px until refinement C3
of 15 Dec); the figures count up from 0 to their value (a year from 15 below it), quickly at first and slowing into place (2.4 s; the very first proposal of
23 Nov, which the client chose again on 12 Dec); the home page's two big photos and a news post's
picture rise a little into place as they come on screen (a picture's frame moves; the picture in it never zooms); a
card lifts when pointed at or reached with the keyboard, and nothing else about it changes; arrows move on when
pointed at; a desktop drop-down unrolls, its links arriving one after another; the team's portraits, the curriculum's
topics and the news posts glide to their new places when sorted or filtered; the pages change with a soft fade where
the browser can (Chrome, Edge, Safari). Lines next to titles never move. All of it only with JavaScript and where the
visitor's system allows motion; otherwise everything is simply there. The Lehrplan page shows its topics as cards or
as a list (the visitor's choice is remembered in the browser); a module opened from the Academy page is marked with a
green outline.

**Sliders** (testimonials, the news under a post, the home page's news): the arrows move one card at a time and stop
at the ends (the client, 12 Dec: no endless loop); an arrow that cannot move is white with a green chevron and line,
one that can is green. Swiping and the trackpad move the row as well (`carousels.ts`, `data-slider`).

**Header, search** (10 Dec): the bar, 60 px high, stays at the top of the window (the client's wish), without a line
under it. On desktop it holds *Expertise*, *Über uns*, *Kontakt*, the language, the magnifier and the person; *Expertise*
and *Über uns* each open a small white box under the bar when pointed at (a tap on touch screens, Enter with the
keyboard; on an iPad held across, a first tap opens the box, a second the page), and the language opens one with the
three languages (the client's drop-downs of 10 Dec, evening). *PRS
Academy* is followed by a chevron: its three links show only once it is pressed (`MenuLinks.astro`, `header.ts`). On
iPads and phones the bar has the magnifier and the menu; the menu opens under the bar with each section's title and a
chevron that shows its links (PRS Academy's behind their own chevron), and at its foot, between two hairlines, the
person, the language (the three languages unroll below it) and *Kontakt* (the client, 15 Dec: the latest Figma;
checked on iPads too). The section a page belongs to is green in the bar and the menu, and the page itself in its
list (refinement C1). The person leads to the team page until PRS says what it should open. The search opens as a
palette in the middle of the screen, from the magnifier; every text in it is in Suisse Intl, and the keys at its foot
(mouse and trackpad only) show drawn arrows centred in 21 px keys (the font has no ↵; the client, 14 Dec). Its field
is set as the contact form's fields, 16/24 Light in the ink colour, the placeholder too, and centred on its row
(the client, 16 Dec: Regular before); the guest area's field is the same (see *Guest area*). A page
starts loading while the pointer
rests on a link to it, or the link has the keyboard's focus (not on slow connections or with data saving on;
`astro.config.mjs`).

**Map** (contact page): the file's picture box beside the address (below it on iPads and phones) holds a picture of the
streets around the Zug office in the look of OpenStreetMap's own map, simplified and toned down, with the logo's
square as the marker (the client's version C of 14 Dec; `src/assets/map/`, one picture for each size it is shown at,
drawn with `tools/map/draw.cjs` after `npm install` in `tools/map`). Below it the shortest credit line the licences
allow, «© OpenMapTiles © OpenStreetMap», the same in every language, 12/18 on every size (the client, 16 Dec: as
little as the licences allow; «© OpenMapTiles» alone, the Figma file's line, 15 to 16 Dec). Both are required:
- OpenMapTiles is the schema the picture's vector tiles follow (which layers, roads, water, buildings, names); its
  licence (CC BY 4.0) asks for «© OpenMapTiles» with a link to openmaptiles.org, beside a static map too;
- OpenStreetMap is the data in those tiles (every street, building, lake and name); its licence (ODbL) asks for
  «OpenStreetMap» with a link to openstreetmap.org/copyright, in a corner of the map or next to it. «© OpenStreetMap»
  is one of the forms its Attribution Guidelines name, so the line is not translated.
OpenFreeMap, which serves the tiles while the picture is drawn, leaves its own name optional, so it is not shown.
Pointed at, the map zooms in a little. Nothing is loaded from Google until the map or the address is clicked; then
Google Maps opens with the office's address, in a new tab.

**Where the design was open or inconsistent:**
- Picture placeholders: the file's empty pictures of the three service fields and of the Academy's workshop and
  seminar show moving drawings after their titles (`Illustration.astro`, `illustrations.ts`; the client, 12 Dec:
  "look at the Title and create a fitting animated grafic"), with their words in the site's 12 px text; each plays
  once as it comes into view and rests in its final state (refinement C4, 15 Dec). The
  Academy's give way to pictures set in the Studio. The iPad and phone home show the services without pictures, as
  designed. Portraits without a photo stay grey.
  The two cards of *Unsere Arbeitsweise* on the home page show two paintings with their captions (Massys, *The
  Moneylender and His Wife*; Bruegel, *Children's Games*), as the desktop home frame does since 10 Dec, evening; they
  are the home page's own in the Studio (*Home page › How we work › Painting*), and a card without one shows the line
  drawings of cylinders (proposal A3).
- Lines take no room, as in Figma: what follows a hairline starts at its top (cards, the offices band, list rows 58 px
  apart, the footer). Figma rounds each text box to whole pixels; the site keeps the exact heights, so a block of
  several texts can end up to about 2 px higher than in the file.
- Long words break with a hyphen (the client's wish of 3 Dec), so some texts take a line less than in the file, where
  they don't (the Expertise and curriculum introductions, a few titles). The breaks follow the page's language.
- Chips: on the curriculum none is chosen at first, as in the file; on the news page "Alle" is (the client, 14 Dec,
  night), drawn as a chosen chip. A second press on the chosen topic shows all again. The client confirmed both on
  15 Dec: the highlight shows the topic the visitor has chosen.
- Lists use the font's own dot, centred in the indent, as the file draws them (Expertise, news posts, legal page).
- Legal page: the imprint and privacy policy are the file's text 1:1 (12 Dec, evening), the current website's in
  English, on all three language sites until PRS settles them, in a column of at most 640 px (refinement B5, 15 Dec,
  for lines easier to read). Desktop and iPads: 60 px from the bar to the three buttons, 60 px from the buttons to the
  title and 150 px from the title to the text (the client, 15 Dec, late evening; desktops 120 / 40 / 90 before, iPads
  60 / 40 / 90); phones 60 / 60 / 140 (the client, 16 Dec; 60 / 30 / 90 before). The links the file underlines are underlined, the
  picture sources (Wikimedia Commons, The Met, Städel) link to the pages their pictures come from (Studio: each
  painting's *Link to the picture's source*).
- Hero buttons (14 Dec, afternoon): each slide has a button 40 px below its text, naming the page it opens, as the
  latest frames do: «Zur PRS Academy», «Expertise ansehen» and «Über PRS» (15 Dec, 19:15 UTC); in English "Explore the
  PRS Academy", "Explore our expertise" and "About PRS", in Spanish «Conoce la PRS Academy», «Ver nuestra expertise»
  and «Sobre PRS» (the second ones since 15 Dec, late evening: "Our expertise", «Nuestra experiencia» before; Studio:
  *Home page › Rotating pictures › Button*; empty: "Mehr erfahren"; no *Button leads to*: no button). Only the button
  is a link (the client, 15 Dec; it reached over the slide's text before), and it turns green only under the pointer
  itself. With the button the text stands 40 px higher, so the hero is at least 600 px high on narrow desktops and
  640 px on narrow iPads (560 and 600 before): the longest titles keep 50 px or more below the bar.
- The file's two frames "PRS Prime Re Solutions — Proposals" (500 and 1440 px wide, 14 Dec) are captures of the
  proposals page, not website frames; they are not applied. Neither is "Albania: AFSA final phase — PRS Prime Re
  Solutions" (14 Dec, evening), a capture of the live English post page.
- Page introductions (14 Dec, evening): every desktop page frame's introduction is 382 px high, whatever its text.
  The site makes it at least that high (`Intro.astro`), so a longer text, in English or Spanish say, pushes what
  follows down rather than coming closer to it than 147 px. iPads and phones keep 180 and 140 px below the text.
- Person icon (14 Dec, evening): the desktop bar shows a person after the magnifier, the phone menu one at the left of
  its foot. It opens the guest area for course participants (the client, 15 Dec, evening; the team page before;
  `PERSON` in `Header.astro`): since 16 Dec as a second version of the search (the client; see *Guest area*), not the
  Figma component "Gastbereich" at the right edge of the window (15 Dec, late evening, until 16 Dec; on 16 Dec,
  13:26 UTC, the file dropped its e-mail field and «Passwort vergessen?» but kept its title and «Anmelden» button):
  one password field, no e-mail or user name (the client, 16 Dec: "We only need a password field"), no title, button
  or «Passwort vergessen»; Enter signs in, as the client asked. The guest page's own button says «Anmelden» («Weiter»
  before).
- News page (14 Dec, evening): the desktop frame no longer has the upcoming event's card, the phone frame still does.
  The card is left out on every screen until PRS says otherwise.
- Team filter: every frame puts the arrow 30 px after "Sortierung" (15 Dec, 19:15 UTC; the desktop frame 60 px
  before); iPads follow the desktop. "Sort order" and "Ordenar" are ours.
- Chapters (the client, 17 Dec, in place of the file's #FAFAF8 grounds of 15 Dec): the tone #F7F7F4 (`--chapter` in
  `global.css`; the style guide's swatch since 16 Dec, 13:26 UTC) marks a page's thematic chapters, and the rest of
  the website is white. Home: the method («Genau in der Methode…», as in the file; the client's message says
  «Präzise…») with the three services below it, and the audience («Für alle, die Risiken tragen oder beaufsichtigen»)
  with «Unsere Kunden», its quotes and logos. Expertise: from «Unsere Kunden» to the offices band, the enquiry
  included. PRS Academy: from «Unser Lehrplan» through its topics and the next course; the quotes and the enquiry
  white. About us (its partners too), the team, the curriculum, the news, the posts, contact, the legal pages and the
  guest area are white throughout. A chapter's sections are #F7F7F4 across their own spaces; the tone fades in over
  the bottom space of the section before the chapter and out over the top space of the one after it (smoothstep in
  five stops, 60 to 120 px on desktop, 40 to 80 on phones), so no edge shows (`ground` in `src/lib/space.ts`:
  `chapter`, `into`, `out`). The frames still use #FAFAF8 in 15 layers (gradients in the home page's «Text + Bild»,
  the Expertise quote and the Academy's testimonials and introduction, and their iPad and phone frames): the
  client asked for them to be replaced with #F7F7F4 in the file, which needs edit access to it.
- Academy buttons (15 Dec, 19:15 UTC): in the file the hero (on every size), the home page's card and About us now
  say «Zur PRS Academy»; the Expertise frame's card still says «Die PRS Academy kennenlernen». Every button to the
  Academy says «Zur PRS Academy» (English "Explore the PRS Academy", Spanish «Conoce la PRS Academy»), the Expertise
  card's too (Studio: *Settings › Buttons › “Explore the PRS Academy” (Expertise)*; «Zur PRS Akademie» 15 to 16 Dec).
  The menu keeps «PRS Academy kennenlernen», as in the file's menus.
- «PRS Academy» is a name (the client, 16 Dec): written so, in English with a Y, in every language, like the company's
  name; never «Akademie» or «Academia», in the menus, titles, buttons, forms and texts alike. The news archive writes
  it so too since 17 Dec (the client asked for «PRS Academy» in the older posts as well), in place of the Academy's
  former name «Prime Re Academy» (45 places in 22 posts: titles, introductions and texts; «Prime Re e-Academy» became
  «PRS e-Academy»); the posts' web addresses and hashtags are unchanged.
- Highlight lines (the client, 15 Dec, late evening): every green line that marks what is pointed at or chosen is
  1.2 px (1 px before): the boxed cards' frame (news, event, the curriculum's cards and the module opened from the
  Academy page), the Lehrplan list's rules and the Academy's topics' rules, the chips' and the back-to-top button's
  line.
  The Lehrplan hovers follow the file's examples, for every item of each layout: «Lehrplan · Raster» the card's frame
  and its title green; «Lehrplan · Liste» the rules above and below the row and its title green, its facts and
  chevron ink; «PRS Academy · Lehrplan modules» the rules above and below the topic and its number and title green.
- Removed in the file on 15 Dec, 22:22 UTC, and on the site: the event banner's three soft shadows (also on its
  folded tab) and the iPad home introduction's «Mehr erfahren» button.
- Hero pictures are stretched in Figma (the hero grew to 710 px without new crops), and two home photos next to the
  text by about 7 % (*Genau in der Methode* on desktop, *Für alle, die Risiken tragen* on phones). They are shown
  undistorted with the same framing.
- Copy: Rebeca Juárez is "Aktuarin" (Figma: "Aktuar" until 14 Dec, evening; "Aktuarin CONAC" since); the phone
  Academy frame repeats the Expertise introduction, so the Academy text is used; "Unsere Angebot" → "Unser Angebot";
  the Academy testimonials in Figma are three copies of one quote, so the three real ones are shown; the phone
  Academy's "ahre PRS Academy" is "Jahre PRS Academy".
- Testimonials: on the home page on every screen (iPads and phones since 11 Dec: *iPad Testimonials*, *Phone
  Testimonials*); the Academy page shows them on desktop only, as its phone frame leaves them out.
- Expertise quote (15 Dec, *Zitat* and *Phone Zitat*): below *Unsere Kunden* one client's words, large, then who said
  it and the button to the home page's quotes (`QuoteBlock.astro`; Studio: *Expertise › Our clients › Quote* and *Quote
  by*; left empty, the button follows the text again). The phone frame still names the component's sample, Peter
  Middelkamp of Swiss Re, under Eugene Gurenko's words; the site names Eugene Gurenko on every screen. iPads have no
  frame and follow the desktop, in the 35/44 type of their other large titles. The button keeps the Studio's
  "Kundenstimmen lesen" (refinement A5); the file still says "Kundenrezensionen lesen". The English and Spanish words
  are those of the same quote on the home page; "World Bank" is the file's, "Banco Mundial" ours (the home page's quote
  says "Weltbank" in all three languages).
- Menu of iPads and phones (*Phone Drop-down*, 11 Dec): the file draws it with every section and PRS Academy's links
  open and the chevrons all pointing right; on the site each chevron opens its links, and everything is closed when
  the menu opens (the client: PRS Academy's links only after a press on the chevron). The file shows no open language
  list there: the three languages unroll below the language, in line with the globe, as in the desktop box. iPads have
  no frame of their own and follow the phone's, in line with the bar's logo.
- "Expertise ansehen" (Über uns) opens the Expertise page (Figma: "Expterise ansehen", a typo).
- Startseite introduction (1 Dec, evening): the Figma frame held Swiss Re's company text as a placeholder; the PRS
  text stayed (since 7 Dec, evening, the frame has the PRS text too).
- Hero shade (2 Dec): 20 % black over the upper half of every hero picture, 70 % at the bottom, on desktop, iPad
  and phone (as the file's page frames; the hero components of *02_Components* still have 10 %).
- Card titles: 20 px everywhere since 2 Dec.
- Header: the bar is 60 px high everywhere; the phone *Aktuelles*, legal and one news post frame keep an older 50 px
  copy of it (its bar inside is 60 px).
- News cards (10 Dec, evening): the file labels every card "News"; each card shows its post's topic (Unternehmen,
  Projekte, Forschung & Lehre; Studio: the post's *Topic*), as the filter and the post's page do (the client, 14 Dec,
  night, in place of the old blog's categories). Since 14 Dec
  it also shows the post's short introduction, three lines at most, which the file's cards don't have (the client). Dates are
  written the same way everywhere, "07 Dezember 2026" (the client, 12 Dec). On the phone card the file sets the date 30 px from the side, its label
  and title 20 px; all three are 20 px.
- 2 Dec: the iPad home frame lists "Standards & Regulierung" twice; the second service stays "Produkte & Prozesse".
  The new frame of hero picture 2 carries the text of picture A; the slide keeps its own text.
- iPad home (1 Dec): "Mehr erfahren" under the introduction (→ Über uns) and under both cards of *Unsere
  Arbeitsweise* (→ Expertise, → Academy). The desktop and phone frames don't have them, so they show on iPads only.

**Pictures** are the original files of the Figma file, uploaded to Sanity with the design's framing stored as each
picture's crop and focus point, and a crop of their own per screen size where the design has one (hero: desktop,
iPad, phone; the photos beside a text: landscape and the iPad's portrait). Phones render the landscape crop at their
own frame's proportions (350 × 249, since 7 Dec). Sanity and Figma both name a file after its content (its SHA-1),
so a picture on the site and in the file are the same file when their names match; where the file swaps a picture
for a larger copy of the same photo, the larger one replaces it in Sanity with the same crops (10 Dec: the hero and
the two home photos, up to 4096 px), and where it swaps in another painting, that painting replaces the old one with
its caption from the museum's own page (10 Dec: Massys, Jordaens, Bruegel's *Children's Games*, Vermeer's *The Art
of Painting*, Rembrandt's *Self Portrait at the Age of 34*). Figma keeps no names for its picture files, so a
painting's title, artist, year and museum are written in the Studio, where the caption takes them from. Each is saved as AVIF and as WebP (`src/components/Picture.astro`;
the clients' logos as WebP only); browsers that show AVIF, nearly all, take it. At a quality 22 below the WebP's the
AVIF looks the same (the site's pictures compared side by side, 10 Dec) and the pictures weigh about a third less
(14.0 → 9.6 MB). Converting takes a while, so the converted files are kept between builds (`node_modules/.astro`).

## Before launch

1. **Hosting:** the GitHub Pages site is a preview; see *Deployment* for the production build. On the new address,
   set the repository variable `SANITY_STUDIO_SITE_URL` to it, so the Studio's Preview tab shows the site there.
2. **Enquiry form:** enquiries go to solutions@prs-zug.com through FormSubmit (see *Enquiry form*). PRS has to click
   *Activate Form* in the e-mail FormSubmit sends with the first enquiry; until then a visitor sees the failure
   message with the address. Best: someone at PRS sends the first enquiry themselves.
3. **Legal:** the legal page shows the imprint, the privacy policy and the picture credits one at a time, chosen with
   three buttons, each with its own address for the footer's links (presentation B, the client, 15 Dec), in English
   in all three languages until PRS settles them (the client, 12 Dec). The privacy policy is the review version the
   client approved on 15 Dec: it no longer names what the new website doesn't use (Visitor Analytics, comments and
   likes with Gravatar, Mailchimp, the events app) and names what it does (FormSubmit for the form, the browser's
   storage, YouTube for the posts' YouTube videos, the site's own host for the other videos and the files, the guest
   area's entry). The form's consent sentence should match it. PRS should also check the English and Spanish picture
   credits and the English and Spanish texts of the news page's introduction, the Academy's curriculum and the web
   design credit (translated from the file's German).
4. **Pictures still missing:** the portraits of Oscar Cerdán and Guido Monteverde (grey until set in the Studio; the
   client sends them later) and the Academy formats' pictures (moving drawings until then).
5. **Visitor numbers:** choose the service (the site is prepared for Plausible, see *Visitor numbers*) and name it
   in the privacy policy.
6. **Guest area:** it has a temporary password and a sample document for testing (both given to PRS directly, never
   written here). In the Studio, *Guest area*: *Change the password* to PRS's own, delete the sample document, add
   the course materials and publish (see *Guest area*).

Settled on 12 Dec: the rights to the hero and all other photos and the permission to show the client logos are
confirmed; the style-guide green `#5E8A68` stays (3.95 : 1 against white, below the 4.5 : 1 WCAG AA asks for small
text; `#557D5E` would reach 4.7 : 1); there is no "Leistungsüberblick" page (its button is gone from the design). The
client set the LinkedIn profiles, e-mail addresses, painting titles and photo titles in the Studio (11 Dec), and
confirmed the reading time on news posts, six posts on the home page's *Aktuelles*, hyphenation in all texts, the
Lehrplan's cards and spacing, the testimonials' fixed arrows and the chips 10 px apart. In the night they settled the
form service (free, straight to PRS), the phone header (60 px, as it is), "gegründet in Zug" (12/18 on the desktop
home, as in Figma then; the file sets it 16/24 like the other figures' labels since 13 Dec) and «Weltbank» (as
written). The logo (`public/brand/prs-logo.svg`, the client's SVG of 12 Dec) has
its letters set from the client's font, Berthold Akzidenz Grotesk Medium, as outlines (with the font's kerning, which
the client's file also used); the font itself is licensed and not in the repository.

Settled on 15 Dec: the titles Aktuar CONAC / Aktuarin CONAC, Actuary CONAC and Actuario CONAC / Actuaria CONAC, as in
the Studio (checked with the team); the PRS Prime Re Services link stays as it is; *Sortierung* stays; all 107 posts
show at once on the news page (no *Show more*); no upcoming-event card at any size.
