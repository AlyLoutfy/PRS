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
├── pages/              /<lang>/… for de, en and es (/ opens /de/), the news posts, 404, search.json per language
├── layouts/Base.astro  the page frame: head, fonts, first-visit intro, header, footer, event tab
├── components/         the Figma components (Header, Hero, Footer, EnquiryForm, NewsCard, …)
├── styles/global.css   all styles: tokens first, one block per component, the iPad and phone layouts last
├── scripts/            behaviour (main.ts), the enquiry form (form.ts), the service illustrations (illustrations.ts)
├── cms/                the build-time Sanity loader (site.ts) and Portable Text to HTML (portable-text.ts)
├── content.ts, data/   the loaded content as the pages use it (team, courses, offices, clients, news)
├── i18n/               the languages (config.ts), interface texts in de, en and es (menus, labels, form messages)
│                       and the URL helpers (index.ts)
└── lib/                base-path URLs (url.ts), section spacing (space.ts), the search index (search.ts),
                        HTML escaping and safe links (html.ts), digit grouping (format.ts)
public/                 logo, favicon, share picture; fonts/ is filled at build time and never committed
studio/                 the Sanity Studio: content model (schemaTypes/) and menu (structure.ts)
tools/
├── fonts/              the licensed fonts, encrypted, and their unpacker
├── figma-sync/         keeps the site in step with the Figma file; checks/ holds the browser checks
└── v3-redirects.mjs    forwarding pages for the addresses the site had until 2 Dec (/v3/…)
.github/workflows/      pages.yml builds and deploys the site, studio.yml deploys the Studio
```

## Content (Sanity)

The content lives in the Sanity project **`d4iofbqd`** (dataset `production`) and is edited in the Studio: page
texts in German, English and Spanish side by side, pictures with their crop and focus point, the team, the
curriculum, the upcoming event, testimonials, client logos, offices, news, the Impressum and Datenschutz texts,
button labels and the search engine description. Layout, design, menus and interface texts (`src/i18n`) stay in the
code, so editing cannot break the design. Missing English or Spanish texts fall back to German.

**How content reaches the site.** The site stays static. At build time `src/cms/site.ts` reads the published content
(the dataset is public, no token) and fetches every picture in the sizes the design needs; Astro saves them with the
site (`/_astro/…`), so visitors never load anything from Sanity. Publishing in the Studio calls a Sanity webhook,
which starts `.github/workflows/pages.yml`; about two minutes later the change is online. If Sanity cannot be
reached, the build stops and the previous deployment stays online.

**News.** `/<lang>/news/` lists the posts, newest first; each post has its own page, `/<lang>/news/<web address>/`.
Posts are not translated: the same text appears on every language's site, marked with the language it is written
in. A post's page shows its text, then its pictures, galleries and videos in their order. Don't change the web
address of a published post: links to it would break.

**The upcoming event** (Studio: *Upcoming event*) shows as a small tab at the bottom left of every page, which opens
into a card, as the first card of the home page's news row, and as a card on the PRS Academy and Lehrplan pages,
until its *End*: from then on visitors' browsers hide it, and the nightly build takes it off the pages. With a
*Start*, the tab and the home page show the dates in short ("27 Nov – 7 Dec").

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
its end) and a manual run (Actions → *Deploy preview to GitHub Pages* → *Run workflow*) build the site and publish it
to GitHub Pages. Pictures already fetched are kept between runs.

| Variable | Set in | Purpose |
| --- | --- | --- |
| `BASE_PATH`, `SITE_URL` | the workflow | serve the site under `/PRS/`; every internal URL goes through `withBase()` (`src/lib/url.ts`) |
| `PUBLIC_NOINDEX` | the workflow | `noindex` on the preview, so search engines skip it |
| `PUBLIC_LEAD_ENDPOINT` | repository variable | where the enquiry form sends to (see *Enquiry form*) |
| `PRS_FONT_KEY` | repository secret | opens the licensed fonts (see *Fonts*) |
| `SANITY_AUTH_TOKEN` | repository secret | deploys the Studio |
| `SHOW_ENDED_EVENT` | local builds only | `1` keeps an event on the pages after its end, to look at it |

Locally, and on a host that serves the site from the domain root, leave `BASE_PATH`, `SITE_URL` and
`PUBLIC_NOINDEX` unset. **Production:** build at the domain root without `BASE_PATH` and `PUBLIC_NOINDEX`, with
`SITE_URL` set to the real domain.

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
on the contact page (`#anfrage`) with the subject filled in. It works in three ways, so no enquiry is lost:

1. With `PUBLIC_LEAD_ENDPOINT` set at build time, it POSTs JSON to that address:
   `{ topic, firstName, lastName, name, email, company, message, consent, language, page, submittedAt, _subject }`
   (`name` is both names together, `_subject` the e-mail subject for form services). Any 2xx answer counts as sent.
2. Without it (today), it opens the visitor's e-mail app with the enquiry written out, and the page says so.
3. Without JavaScript, the browser sends the form itself as an e-mail (`mailto:`).

To connect a form service such as **Formspree**: create a form there with PRS's address as the recipient, put its
address (`https://formspree.io/f/…`) into the repository variable `PUBLIC_LEAD_ENDPOINT` (Settings → Secrets and
variables → Actions → *Variables*) and run the deployment again. The endpoint must allow cross-origin POSTs from the
site. A hidden `website` field catches bots. The privacy policy has to say where enquiries are sent.

## Design

Layouts: desktop from 1100 px wide (content up to 1250 px), iPad from 640 to 1099 px, phone below 640 px. Values
come from the Figma frames at 1440, 834 and 390 px; where a row has to shrink between those widths it does so
proportionally. Texts are trimmed to cap height and baseline as in the file (`global.css`, "vertical trim"), and
each section's spacing per layout is set where the page uses it (`src/lib/space.ts`). A date in a comment names the
Figma revision a value comes from; the revisions are listed in [CHANGELOG.md](CHANGELOG.md). The hourly Figma sync
is described in `tools/figma-sync/README.md`.

**Motion** (picked from the proposals on 10 Dec): cards rise in as they come on screen (news, About us, curriculum);
on the home and Expertise pages a card's hairline draws first, then its texts fade in (`?m7=vertical` after an
address shows the second way in that browser tab, the card unrolling from its line; `?m7=horizontal` goes back); the
home page's figures roll into place; a card lifts when pointed at or reached with the keyboard; the desktop
drop-down's links arrive one after another; the pages change with a soft fade where the browser can (Chrome, Edge,
Safari). All of it only with JavaScript and where the visitor's system allows motion; otherwise everything is simply
there. The Lehrplan page shows its topics as cards or as a list (the visitor's choice is remembered in the browser).

**Where the design was open or inconsistent:**
- Grey picture placeholders stay grey boxes, except the three service fields, which show the moving illustrations
  (desktop home and the Expertise page; the iPad and phone home show the services without pictures, as designed),
  and the two cards of *Unsere Arbeitsweise* on the home page, which show line drawings of cylinders (10 Dec) until
  their pictures are added in the Studio.
- Red text where the file has it: the Academy testimonials and the contact page introduction (2 Dec).
- Hero pictures are stretched in Figma (the hero grew to 710 px without new crops), and two home photos next to the
  text by about 7 % (*Genau in der Methode* on desktop, *Für alle, die Risiken tragen* on phones). They are shown
  undistorted with the same framing.
- Copy: Rebeca Juárez is "Aktuarin" (Figma: "Aktuar"); the phone Academy frame repeats the Expertise introduction, so
  the Academy text is used; "Unsere Angebot" → "Unser Angebot"; the Academy testimonials in Figma are three copies of
  one quote, so the three real ones are shown.
- The iPad and phone frames leave out the testimonials, so the site does too.
- "Expertise ansehen" (Über uns) opens the Expertise page (Figma: "Expterise ansehen", a typo).
- Startseite introduction (1 Dec, evening): the Figma frame held Swiss Re's company text as a placeholder; the PRS
  text stayed (since 7 Dec, evening, the frame has the PRS text too).
- Hero shade (2 Dec): 20 % black over the upper half of every hero picture, 70 % at the bottom, on desktop, iPad
  and phone (as the file's page frames; the hero components of *02_Components* still have 10 %).
- Card titles: 20 px everywhere since 2 Dec ("Kommende Veranstaltung" 26 px on iPads, as in the iPad frame).
- 2 Dec: the iPad home frame lists "Standards & Regulierung" twice; the second service stays "Produkte & Prozesse".
  The new frame of hero picture 2 carries the text of picture A; the slide keeps its own text. The phone Academy
  figures use 16 px semibold for all three labels (the file has one at 18 px regular). The phone contact frame still
  has the earlier "Kontakt aufnehmen" button and white offices; phones show the designed form and the offices band
  like the desktop. iPad buttons stay 44 px high (55 px in the file).
- iPad home (1 Dec): "Mehr erfahren" under the introduction (→ Über uns) and under both cards of *Unsere
  Arbeitsweise* (→ Expertise, → Academy). The desktop and phone frames don't have them, so they show on iPads only.

**Pictures** are the original files of the Figma file, uploaded to Sanity with the design's framing stored as each
picture's crop and focus point, and a crop of their own per screen size where the design has one (hero: desktop,
iPad, phone; the photos beside a text: landscape and the iPad's portrait). Phones render the landscape crop at their
own frame's proportions (350 × 249, since 7 Dec).

## Before launch

1. **Hosting:** the GitHub Pages site is a preview; see *Deployment* for the production build.
2. **Enquiry form:** connect a form service (see *Enquiry form*); until then enquiries go through the visitor's
   e-mail app.
3. **Logo:** Figma only holds a raster logo; ask for the SVG master.
4. **Photography:** confirm the photographer and usage rights of the hero pictures (credited on the legal page).
5. **Client logos:** confirm permission to show them.
6. **Legal:** the form's consent sentence should match the final privacy policy.
7. **LinkedIn profiles:** in the Studio, *Team* → person → *LinkedIn profile*; until then the LinkedIn logo opens the
   PRS company page.
8. **Pictures still missing in Figma:** the placeholders (Arbeitsweise, shown as cylinder drawings; Academy formats;
   event card) and Rebeca Juárez's portrait. Each can be added in the Studio.
9. **Track record:** decide whether "Leistungsüberblick ansehen" gets its own page; it opens the Expertise page now.
10. **Green and contrast:** the style-guide green `#5E8A68` reaches 3.95 : 1 against white, below the 4.5 : 1 that
    WCAG AA asks for small text (white labels on green, green text on white). A slightly darker green (for example
    `#557D5E`, 4.7 : 1) would pass; the site keeps the style-guide colour until that is decided.
