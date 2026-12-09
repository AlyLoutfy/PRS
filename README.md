# PRS Prime Re Solutions — website

Built from the Figma file **PRS_Rebranding** (pages *01_Style Guide*, *02_Components*, *03_Web Design*).
Static Astro sites in German (default), English and Spanish.

**v3 is the main site** (since 2 Dec 2026). The repository still holds the four versions that were compared; the
others are built too, but nothing links to them any more (the version switch is gone):

| | Where | URL | What it is |
| --- | --- | --- | --- |
| **v3** | `v3/` | `/` | **the site:** the Figma file (*03_Web Design*) built 1:1, with the review comments applied — see *v3* |
| **v1** | repository root (`src/`, `public/`) | `/v1/` | the first site |
| **v2** | `v2/` (`v2/src/`, `v2/public/`) | `/v2/` | the redesign |
| **v4** | `v4/` | `/v4/` | v3 plus improvements — see *v4* |

Old v3 addresses (`/v3/…`) forward to the same page at its new address (`tools/v3-redirects.mjs`, run by
`npm run build`).

The **content of v3 and v4** (texts, pictures, team, curriculum, event, …) is edited in **Sanity** and shared by
both — see *Content (Sanity)*. v1 and v2 keep their content in their code.

```bash
npm install
npm run dev       # v3 → http://localhost:4323
npm run dev:v1    # v1 → http://localhost:4321/v1/
npm run dev:v2    # v2 → http://localhost:4322/v2/
npm run dev:v4    # v4 → http://localhost:4324/v4/
npm run build     # builds v3 into dist/, the others into dist/v1/, dist/v2/, dist/v4/, and the /v3/ forwarding pages
npm run preview   # serves dist/ → http://localhost:4323 (v3), /v1/, /v2/, /v4/
```

## Preview deployment

Every push to `main` builds all versions and publishes them to GitHub Pages (`.github/workflows/pages.yml`):
**https://alyloutfy.github.io/PRS/** (v3, the site); the others at **…/PRS/v1/**, **…/PRS/v2/** and **…/PRS/v4/**,
unlinked. Pages serves the site
under `/PRS/`, so the workflow sets `BASE_PATH` and `SITE_URL`, and every internal URL goes through `withBase()`
(`src/lib/url.ts` in each version). It also sets `PUBLIC_NOINDEX=true`, which adds a `noindex` tag so search
engines skip the preview. Locally, and on a host that serves the site from the domain root, leave all three unset.

## Removing the other versions

v3 is the site. To take v1, v2 and v4 offline as well: delete their `build:` steps from the `build` script in
`package.json` (and their `dev:` scripts); the folders can stay or go. To make the repository v3-only, move
`v3/src/` and `v3/public/` to the root, adapt the root `astro.config.mjs` (v3's `image` setting, no `outDir`), fix
the relative imports of `cms/` (one folder up less) and keep `cms/` and `studio/`; GSAP, Lenis, the globe packages
and Crimson Pro are then no longer needed.

## Stack

Astro 7 (static output) · TypeScript · GSAP 3.15 (ScrollTrigger, SplitText, in v2 also Flip) · Lenis smooth scroll ·
self-hosted variable fonts via Fontsource (stand-ins, see *Fonts*) · WebGL2 (hero) · Canvas 2D (illustrations, globe).
v2, v3 and v4 have their own `astro.config.mjs` and share the root `node_modules`. v3 and v4 use no animation
library: their few scripts are plain TypeScript (`src/scripts/main.ts`).

## Pages (v1 and v2; v3 and v4 have the same routes except `/news/`, which v3 has again since 8 Dec)

| Route | Figma frame |
| --- | --- |
| `/{lang}/` | Homepage |
| `/{lang}/expertise/` | Expertise |
| `/{lang}/academy/` | PRS Academy |
| `/{lang}/curriculum/` | Lehrplan (19 topics, filterable) |
| `/{lang}/about/` | Über uns + Übersicht component |
| `/{lang}/team/` | Team |
| `/{lang}/contact/` | Kontakt |
| `/{lang}/news/` | Aktuelles; a post: Aktuelles Bericht (both since 8 Dec, evening) |
| `/{lang}/legal/` | Impressum / Datenschutz / image credits |

## What v2 changes

**Finding the way and getting in touch**
- Floating white header bar on every screen size (the pattern of the mobile reference in the Figma file) with the four
  main destinations, language switch, search and a **Kontakt** button; it steps aside while scrolling down and returns
  on the way up. A hairline along its lower edge shows the reading position.
- The menu opens out of the bar; everything behind it is inert, focus is kept inside and returned on close.
- **Enquiry form** (see below): on the contact page, and as the closing section of the home, expertise, Academy and
  curriculum pages. The other pages end with a slim call to action.
- Hero with two calls to action; client logos directly under it.

**Curriculum**
- Filters stay in reach from tablets up; on phones the chips scroll sideways.
- Topics can be **collected into one enquiry** ("einzeln oder kombiniert"): *Zur Anfrage hinzufügen* on each topic, a
  bar with the count, and the selection arrives in the form as removable tags. Workshop / seminar and the upcoming
  event hand themselves to the form the same way.

**Notes from the Figma file that v2 acts on**
- *"Aktuelles"* (homepage): news teaser with the upcoming event.
- *"Neue Grafiken zeichnen"* (homepage): drawn, animated line graphics for *Unsere Arbeitsweise* instead of the
  placeholder icons.
- *"Pop up Black für Upcoming Event?"* (PRS Academy): a small dark notice for the upcoming event, shown once the
  visitor is reading, dismissible, remembered, and gone when the event has ended.
- *"Kundenstimmen / Allgemeine Anfrage"* (Lehrplan): the curriculum page ends with both.
- *"Auto Rotation of Names"* (Team): within each country the order moves on by one place per day
  (`data-rotate` on the grid in `v2/src/pages/[lang]/team.astro`; remove the attribute to switch it off).
- *"Button: Turns full green when hovered over"*: unchanged from v1, with a green dark enough for white text.

**Every screen**
- Written mobile-first; checked from 280 px (folded phones) to 3440 px, portrait and landscape, in all three languages.
- Safe areas (notch, home indicator), 44 px touch targets for buttons, list links and form controls, no hover-only
  information (painting labels are always visible on touch screens), 16 px form text (no zoom on iOS), long German
  compounds hyphenate.
- Phones get their own layouts where columns do not fit: figures as rows, service cards as rows on tablets, the search
  as a full-screen sheet, offices in one column.
- The contact globe no longer traps vertical scrolling on touch screens; tapping an office turns the globe to it.

**Motion** (all of it off with `prefers-reduced-motion`)
- Header and menu choreography, line-by-line headlines, drawn hairlines and contours, picture reveals with parallax,
  count-up figures, filtered lists that glide into place (GSAP Flip), a carousel with snap, form feedback (underline
  sweep, check marks, drawn success icon), magnetic primary buttons for mouse users.
- The WebGL hero is skipped on devices without graphics acceleration, with little memory or in data-saver mode; on
  the others it measures its first frames and lowers its resolution, or hands over to the photograph, if they are slow.

**Under the hood**
- Paintings are **self-hosted** (`v2/public/art/`, WebP in three widths) instead of hot-linked from Wikimedia.
- Photographs, portraits and logos come in sizes that fit the screen (`v2/scripts/optimize-images.mjs`); the logo
  mask is 17 kB instead of 43 kB.
- Text contrast meets WCAG AA (meta grey, green and error colours were adjusted); headings follow one outline per
  page; definition lists, landmarks and labels are in place; print and Windows high-contrast styles exist.
- Web fonts are preloaded and have metric-matched fallbacks, so text does not jump when they arrive.
- Social preview image (`v2/public/og.jpg`), canonical and `hreflang` links.

### How v2 was checked

Automated, in Chromium with device emulation (a pass on real iOS Safari and Firefox is still worth doing):

- Layout: all 10 pages × 3 languages × 17 screen sizes from 280 × 653 to 3440 × 1440 (510 combinations) — no
  horizontal overflow, no broken images, no script errors.
- Accessibility: axe-core (WCAG 2.1 A/AA and best practices) on every page in all three languages at phone and
  desktop size, plus the open menu, the open search and the form with errors — no violations. Keyboard-only walk
  through header, menu, search and form; content and form also work with JavaScript switched off.
- Interactions: menu, search, form validation, the e-mail fallback, the backend path against a test endpoint
  (success, server error, bot trap), curriculum selection, filters, upcoming-event notice.
- Lighthouse (phone profile): accessibility, best practices and SEO 100 on the pages tested; performance 90 on the
  home page and 94–97 on inner pages (the test machine has no graphics acceleration, so the hero shows its photograph).

## Enquiry form (v2)

Files: `v2/src/components/LeadForm.astro`, `LeadSection.astro`, `v2/src/scripts/form.ts`, `lead-store.ts`.

Fields: topic (general · models · products & processes · standards & regulation · PRS Academy), name, e-mail,
company (optional), phone (optional), message, consent. With a selection from the curriculum the message is optional.

**Today, without a backend**, submitting opens the visitor's e-mail app with the enquiry prefilled and addressed to
`solutions@prs-zug.com`; the page then says *"send it from there"* and offers to copy the message. Nothing claims to
have been delivered. Without JavaScript the browser does the same through the form's `mailto:` action.

**To connect a backend**, set one variable at build time:

```bash
PUBLIC_LEAD_ENDPOINT=https://example.com/api/leads npm run build
```

On GitHub the deployment reads it from the repository variable `PUBLIC_LEAD_ENDPOINT` (Settings → Secrets and
variables → Actions → *Variables*); without it the e-mail app opens as described above. The payload suits form
services such as **Formspree** as it is: create a form there with solutions@prs-zug.com as the recipient, put its
address (`https://formspree.io/f/…`) into the variable and deploy again (Actions → *Deploy preview to GitHub Pages*
→ *Run workflow*, or publish anything in the Studio). Each enquiry then arrives as an e-mail with the subject
"Anfrage – <topic>" (the `_subject` field) and the visitor's address to reply to (`email`), and the service keeps a
copy. The privacy policy has to say where enquiries are sent. The form then POSTs JSON:

```json
{
  "topic": "academy",
  "topicLabel": "PRS Academy",
  "selection": ["Standardformel von Solvency II", "Format: Workshop (16 Stunden)"],
  "name": "…", "email": "…", "company": "…", "phone": "…", "message": "…",
  "consent": true,
  "language": "de",
  "page": "/de/curriculum/",
  "submittedAt": "2026-11-23T12:00:00.000Z",
  "_subject": "Anfrage: PRS Academy"
}
```

Any `2xx` answer shows the confirmation; anything else shows a retry message with an e-mail fallback. The endpoint
must allow cross-origin POSTs from the site (`Access-Control-Allow-Origin`, and `Content-Type` in
`Access-Control-Allow-Headers`). A hidden `website` field catches bots: when it is filled, nothing is sent.
Unfinished entries survive a reload (sessionStorage) and are cleared after sending.

## Taken from the Figma file

- **Assets** (exported via the Figma connector, in `public/`): logo artwork (`brand/`), the three alpine photographs
  (`photos/` — hero, lake, glacier), 12 team portraits (`team/`), client logos Swiss Re · Munich Re · Zurich ·
  Allianz · helvetia (`clients/`), Ionicons *server-outline* icons, search / menu icons and the carousel chevron (`icons/`).
- **Styles** from *01_Style Guide*: palette `5E8A68 · F2F2F2 · 35342F · 006FB5 · EEEEEE · BF472C`; type scale
  H1 45 · H2 27 · H3 23 · H4 20 · B1 27 · B2 23 · B3 20 · B4 16 (line-height 1.5 headings / 1.65 text);
  0.6 px ink hairlines; pill buttons with a 0.6 px sage border; 112 px section rhythm.
- **Copy**: all German text, names (with diacritics as in the layers), testimonials, offices, 19 curriculum topics,
  upcoming IFRS 17 event.

When v1 and v2 were built, the Figma file had no PRS layouts for phones or tablets (its phone frames were reference
captures of other sites), so their small-screen layouts are designed here. The file now has iPad and phone frames;
v3 and v4 follow them.

## Fonts

The design uses **SangBleu Republic** (headings) and **Suisse Intl** (text) by Swiss Typefaces. PRS bought a company
licence on 2 Dec 2026; since then v3 and v4 use them: Suisse Intl Light (300, the 22 px text),
Regular (400) and Semibold (600), and SangBleu Republic Book (450), self-hosted as WOFF2.

**The font files are not in this repository in readable form.** The licence allows them on PRS's website but not
anywhere third parties can take the files (EULA C.3, D.1), and the repository is public. They are stored encrypted
in `tools/fonts/licensed-fonts.enc`; the build unpacks them into `v3/public/fonts` and `v4/public/fonts` (ignored by
git) with the key in the repository secret **`PRS_FONT_KEY`** (Settings → Secrets and variables → Actions →
*Secrets*), see `tools/fonts/fonts.mjs`. Without the key the build goes on with the free stand-ins and says so in
the Actions log. Locally, either set `PRS_FONT_KEY` and run `npm run fonts`, or copy the four `.woff2` files of the
PRS font package into both folders. New font files: `PRS_FONT_KEY=… node tools/fonts/fonts.mjs pack <folder>`. For
launch, the licence also asks that the site runs on a domain of PRS (the preview runs on github.io).

Stand-ins, used when the licensed files are missing:

- v1 and v2 (always): Crimson Pro and Inter. v2 tightens heading line-height (1.16–1.3 instead of 1.5) for the
  stand-in serif.
- v3 and v4: **Source Serif 4** (weight 450, as the design) and **Inter** (Regular), chosen by setting the design's
  texts in candidate fonts and comparing the widths with the Figma text boxes, so lines break where they break in the
  design. Sizes and line heights are the style guide's (since 1 Dec, evening: H1 47/125 %, H2 26/140 %, H3 20/140 %
  serif; B1 22 light, B2 18, B3 16 semibold, B4 12, all 150 %; since 2 Dec trimmed to cap height and baseline).

## v3 — the Figma file, 1:1

Built from *03_Web Design* (desktop 1440, iPad 834 and phone 390 frames): font sizes, line heights, spacing,
colours, hairlines and picture crops come from the file's layers, and every page was compared side by side with
the Figma renders at the three sizes. Up to date with the file as of 9 Dec 2026, 19:08 UTC (revisions of 1 Dec:
lighter serif headings, the 22 px text light, a 50 px bar with a hairline and a smaller logo, the menu as two
centred columns with 18 px links, a 700 px hero with round indicators (the iPad like desktop, the phone below the
bar), 16 px text semibold, team details 18 px, buttons 30 px to the sides, the client strip 47 px from the edges,
the offices band and footer with full-width hairlines, the first section after each page introduction moved up,
more space inside blocks on phones; revision of 2 Dec, below). Each
section's spacing per layout is set where the page uses it (`space` / `spaceStyle()`, `src/lib/space.ts`). Layouts: desktop from 1100 px wide (content up to 1250 px), the iPad layout
from 640 to 1099 px, the phone layout below 640 px.

**Revision of 9 Dec, afternoon and evening (13:37–19:08 UTC; v3): cards without buttons**
- The news cards, the event card and the curriculum cards have no buttons any more in the file. The whole card is
  now the link (named after the old button and the title for screen readers); with a mouse its shadow deepens under
  the pointer.
- News overview: white cards with a hairline and a soft shadow, 40 px inside (phones 30 × 20 px), the date,
  picture, title and text 40 px apart; three per row (iPad two, phones one), 30 px apart with 60 px between rows;
  the first row 180 px below the introduction (phones 160), the last 90 px above the offices band (phones 100).
- News post: the row of other posts uses the same cards. The row's window leaves 40 px of room (phones 20 px at the
  sides), so the shadows and the focus ring are not cut off; the arrows sit 40 px below (phones 60) and 90 px above
  the offices band (phones 80). On phones the title starts 40 px below the bar.
- Curriculum: the courses as white cards with a hairline (30 × 20 px inside); format and hours 14 px semibold, 20 px
  below the title (phones 15), the text 40 px below them. The cards of a row are equally tall (in the file each card
  takes its text's height). Phones keep the meta line of the phone card, which the file has not updated.
- Event card: the label 20/28 on every size; date, place and time 10 px apart with semibold separators; 30.6 px to
  the bottom edge.
- Shadows in 10 % of the ink colour instead of black: cards 0 5 30 (phones 0 5 20; the phones' news cards stay
  black), the event pop-up 5 5 30.
- Team: the LinkedIn logo (15 × 14 px) and an envelope (17 × 14 px) beside the name, 10 px apart and flush right;
  title and country 20 px below the name, 12 px apart.
- Spacing: the home page sections on iPad and phone; the four section titles 60/20 px on iPad and 40/20 px on
  phones.
- Phones: labels and the post date left-aligned (centred before); the language switch shows DE EN ES, the current
  language included (it was hidden).
- About: the two new pictures are in Sanity with their captions (Vermeer, *The Geographer*; workshop of Robert
  Campin, *Merode Altarpiece*, detail).
- Not applied: the button labels' weight 450 (Book). PRS's font licence covers Suisse Intl 300, 400 and 600 only, so
  the labels stay Regular (400).
- Checks: `tools/figma-sync/checks/dec9dcheck.cjs` (new: the cards, links and shadows on the news, post,
  curriculum, event and team blocks, the home spacing on iPad and phone, the phone labels and language switch);
  `newscheck.cjs`, `dec9check.cjs`, `dec9bcheck.cjs` and `dec9ccheck.cjs` updated. The file's comments could not be
  read (403).

**Requested on 9 Dec, afternoon (v3)**
- *Skip to content* (the link for keyboard users) appears only on computers, when Tab is pressed (`:focus-visible`);
  on phones and iPads it is hidden: Safari there could move the focus to it by itself, which showed it at the top
  with its green ring.
- English and Spanish reworked from the German across the site, following PRS's corporate language guide (tone,
  terms, button verbs): 58 texts in Sanity (English 42, Spanish 45; German unchanged; the Studio's history keeps the
  previous versions) and the interface texts in `src/i18n`. English (British): "engagement" instead of "mandate",
  "company" instead of "firm", *Legal notice* instead of *Imprint*, the Responsible Actuary and the Actuarial Function
  as named roles. Spanish: *usted* throughout, terms that read naturally in Latin America as well (*tasas de interés*,
  *proyecto* instead of *mandato*), *Quiénes somos*, *Exalumnos*; buttons with the guide's verbs (*Leer*, *Ver*,
  *Conocer*, *Solicitar*). The concept names (*Experts for Experts*, *Tailored Thinking*, *Practical Expertise*,
  *Shared Expertise*) stay in English in all three languages, as in the German. News posts are not translated (one
  language per post).

**Revision of 9 Dec, early afternoon (12:49–13:23 UTC; v3): news tiles**
- News tiles (*Aktuelles*, *Phone Aktuelles*): like the site's other cards, without a frame (until now a grid of
  0.6 px frames, 46 px from the sides): the line, the date 30 px below it (14/21 semibold), the title 20 px below the
  date (20/28 serif), then the picture, the beginning of the text (18/27 light) and *Mehr lesen*, 40 px apart. The
  date is now above the title (was below the picture).
- News page: three tiles per row in the content column (397 px, 30 px apart, 95 px from the sides at 1440; iPads two;
  phones one, 20 px from the sides), the rows 60 px apart (phones 40), 180 px below the introduction (phones 140) and
  90 px above the offices band (phones 80).
- Under a post (*Aktuelles Blog*): the other posts in the content column too, three in view (iPads two, phones one),
  30 px apart, each tile with its own spacing (the tiles in view change as the row moves, so there is no row of
  pictures to line up); the arrows move the row by one tile and the space after it, 40 px below the row (its tallest
  tile, so they stay put while it moves) and 90 px above the band (phones 80), as before. The row reaches 6 px beyond
  the column on every side, so the scrolling window does not cut off the buttons' focus ring.
- Kept: the posts' own titles, texts and *Mehr lesen* where the file shows placeholders (*Titel*; on the phone tiles
  *Expertise Shared* with the text of the home page's card of that name and *Mehr erfahren*). On the news page the
  pictures of a row stay on one line when the titles wrap differently (the file's titles are all one line). The
  arrows stay 50 px (the frame still shows 42 px).
- Checks: `tools/figma-sync/checks/newscheck.cjs` rewritten for the new tiles (at 1440, 834 and 390 px: where the tiles
  sit and how wide they are, the spacing inside them, the rows, one line above each tile and no frames on screen, the
  row under a post with its arrows and scrolling, the focus ring); `dec9bcheck.cjs` leaves the news tiles to it.

**Revision of 9 Dec, midday (11:01–12:49 UTC; v3)**
The designer settled the differences between components that the morning revision left open:
- Cards, on every page and at every size: the line 30 px above the title (was 40 px, except on the home page's three
  services, the About page's first row and the iPad home cards), then 40 px between the title, picture, text and
  button, phones included (were 30 px). A text and its list 20 px apart (Expertise; was 30).
- Phones: cards 40 px apart (were 60), the Lehrplan topics too. iPads and phones: the hairline below each of the home
  page's three services 40 px below the text and 40 px above the next title (was 30 above).
- Lehrplan (*Workshop* / *Seminar*): the text 40 px below the format row (was 30). The file now lays the desktop topics
  out as a grid, three columns 30 px apart and rows 60 px apart, as the site already did.
- Team: rows as high as their cards, so the cards are 60 px apart (were 78 px: 9 px above and below each card; desktop
  and iPad). On phones the *Filter* is 140 px below the introduction (was 88), the portraits 40 px below it as before.
- Between sections on phones: 140 px below the page introductions (was 120; the home page, and Kontakt, where the
  form follows, unchanged); on Lehrplan the first topic 140 px below the introduction (was 160) and the event card
  100 px below the last topic's button (was 120); the home page's two cards 40 px above the *Unsere Kunden* band (was
  60); Expertise's two cards 120 px above *PRS Academy* (was 140). About: 94 px below the cards (was 90; phones 80,
  was 100).
- Not followed on purpose: the About page's second row shows placeholder pictures (a grey checkerboard), so the site
  keeps the photos; in the Expertise services and the PRS Academy *Workshop* / *Seminar* rows the file centres the
  cards, so the left one sits 13.5 px lower, while the site keeps them top-aligned.
- Known difference: on Lehrplan the tallest card of the first two rows wraps one line fewer on the site (hyphenation),
  so the next rows start 26 px higher than in the file.
- Checks: `tools/figma-sync/checks/dec9ccheck.cjs` (new: the line 30 px above every card's title on the home, About,
  Expertise and PRS Academy pages at 1440, 834 and 390 px; the iPad and phone service hairlines; phone cards 40 px
  apart; rows top-aligned; Expertise text and list 20 px apart; the phone team filter and Lehrplan spacing);
  `dec7check.cjs`, `dec9bcheck.cjs` and `filtercheck.cjs` updated. The file's comments could not be read (403).

**Revision of 9 Dec, morning (00:17–11:01 UTC; v3)**
- Buttons: every button is 50 px high (was 44 px), 30 px to the sides, the label 16/24 as before; the event pop-up's
  too (was 25 px to the sides). All round arrows are 50 px, the news post's included: the designer asked for one size
  everywhere, although that frame still shows 42 px.
- Spacing inside the components, which the designer corrected: 40 px (was 30 px) between a card's line, title,
  picture, text and button; from a hero's title to its text; from an introduction's text to its button; inside
  *Text + Bild*; from a figure to its label; from a testimonial to its name (now 14/21 semibold, was 16/24) and from
  the names to the arrows. A text and its list stay 30 px apart (Expertise). The file keeps 30 px from the line to the
  title on the home page's three services, the About page's first row (desktop) and the home page's two cards on
  iPads, and the site follows it there. Phones keep 30 px inside cards, except the three services of the home page and
  of Expertise (40 px; on Expertise the line stays 30 px above the title).
- Dates are 14/21 semibold (were 16/24): event card, pop-up and news tiles.
- Title bands (*Titel*): the title 128 px below the band's top and 48 px above its end (were 133 / 43); iPads 120 / 40,
  phones 100 / 40 (were 120 / 30 and 100 / 20).
- Event card (*Kommende Veranstaltung* and its iPad and phone versions): 462 px wide (iPads 454 px, phones the column),
  the content 397 px wide, 30.6 px from the top and bottom and 32.6 px from the sides (iPads 28.6, phones 23.6). Four
  parts 40 px apart: the label, picture, date and title (30 px apart, the date 20 px above the title); the text; the
  facts; the button. The facts: 14/21 semibold, the bars 16/24 regular (phones 14/21), not trimmed. Home page: 90 px
  below the card on iPads (was 120), 80 px on phones (was 40).
- Event pop-up (*Event Banner*): 351 px wide (was 341), a softer shadow (5 5 30 px at 10 %; was 1 1 4 px at 30 %), the
  hairline under the label 1 px short of the frame; the title 30 px below the date, the button 40 px below the title
  (was 30).
- Back-to-top (*Moving Up*): no change since the 00:17 revision (50 px, 30 px from the right and bottom edges).
- Lehrplan (*Workshop* / *Seminar*): the line, 30 px, the title with the format row 15 px below it, 30 px, the text,
  40 px, the button. The format row (14/21 semibold, a 16/24 bar, 5 px apart) is 24 px high and not trimmed (phones
  21 px). The button reads *Anfrage* (EN *Enquiry*, ES *Consulta*; were *Anfragen*, *Enquire*, *Consultar*), in Sanity
  and `cms/seed.json`.
- Team: rows of 482 px for 464 px of content, so 9 px above and below each card (was 4 px); the name 20 px above the
  lines (was 30 px).
- News tiles: 30 px from the top and bottom of the frame, 26 px from the sides (phones 20 px); the picture 40 px below
  the title (phones 30 px) and the button 40 px below the text (was 30). The news page ends 90 px above the offices
  band (phones 80; were 60 and 40). Post: the pictures 40 px apart (were 30, phones 20); the arrows 40 px below the
  tiles (were 30, phones 20) and on phones 80 px above the band (was 40).
- Contact form: the fields 40 px apart (were 60), the consent box and the button 40 px below them (were 30).
- Menu: the line 20 px below a section's title and 40 px above its links (were 15 and 30); on phones the two sections
  80 px apart (was 90). iPads follow the phone menu (the file has no iPad menu).
- iPads and phones: the figures and the offices 80 px apart (were 60). Client logos 30 px below their line (was 42).
- Between sections: on desktop the home page's three services 100 px above the next title band (was 90; iPads 90 as
  before); on iPads the home introduction 120 px above the next section (was 90); on phones 80 px (was 40) below the
  enquiry introductions of PRS Academy and Lehrplan, the client logos and the home page's event, and 100 px (was 60)
  below the About cards and the team.
- Home page on iPads: the two cards (*Arbeitsweise*) show one button, *Academy kennenlernen* under the right card, as in
  *iPad Home* (until now *Mehr erfahren* under each card).
- Expertise: the button under *Unsere Kunden* reads *Kundenrezensionen lesen* (was *ansehen*; ES *Leer opiniones de
  clientes*), in Sanity.
- Left out on purpose: the file shows a button under the introductions of Lehrplan (*Mehr erfahren*), Aktuelles
  (*Mehr erfahren*) and Kontakt (*Kontakt aufnehmen*) on desktop, without saying where they lead; they wait for the
  designer's answer.
- In the file but not followed: the curriculum rows 1–3 overflow their frames by 16 px, so they look 44 px apart (the
  site keeps 60 px); on phones the Expertise services are 60 and 40 px apart (60 kept); the phone event card is 351.9
  px wide in a 350 px column (the column kept).
- Checks: `tools/figma-sync/checks/dec9bcheck.cjs` (new: buttons and arrows on every page, event card, pop-up, news
  tiles, team, Lehrplan cards, phone menu and contact form at 1440, 834 and 390 px; the text gaps through `gaps.cjs`);
  `dec9check.cjs`, `dec7check.cjs` and `newscheck.cjs` updated. The file's comments could not be read (the comments
  API answers 403).

**Revision of 9 Dec, night (22:29–00:17 UTC; v3)**
- Upcoming event (*Kommende Veranstaltung*): the card is white, 457 px wide, with a softer shadow (0 5 px 30 px at
  10 % black; was 0 0 4 px at 30 %). Its 0.6 px line lies inside the card, so the content keeps 397 px, 30 px from
  the edges (phones 23 px). New spacing around the card: home page 60 px above and 90 px below (iPads 60 / 120,
  phones 40 / 40 as before); PRS Academy 60 / 60 (phones 40 / 40; were 5 / 5); Lehrplan 150 / 60 (phones 100 / 40;
  were 125 / 5). On Lehrplan, the enquiry introduction below the card now has 90 px above it (was 150 px). The
  file's event texts are now placeholders ("Titel", "XX Stunden"); the site keeps the event from Sanity.
- Footer (desktop): the row is 30 px from each hairline (was 15 px), so the footer is 80 px high.
- Arrows: the *Arrows* components are 50 px (were 42 px), the chevron scaled with them (6 × 12 px) and its line still
  1.6 px. This applies to the testimonials' arrows (still 15 px apart, 30 px below the quotes) and the back-to-top
  button; in the file the news post's arrows stay 42 px. All chevron lines are now 1.6 px, as in the file (were 1.5).
- Back-to-top (*Moving Up*): 50 px, 30 px from the right and bottom edges (were 47 and 14 px), with a softer shadow
  (0 0 5 px at 10 %). iPads use the same; phones 20 px from both edges (the file has no phone or iPad version).
- Check: `tools/figma-sync/checks/dec9check.cjs` (event card on the three pages, footer, back-to-top and arrows at
  1440, 834 and 390 px).

**Revision of 8 Dec, late evening (19:13–22:29 UTC; v3)**
- Team: *Filter* moved up into the space below the introduction. Its text is now 137 px below the introduction's text
  (phones 88 px; were 181 and 120 px). The portraits stay where they are without the filter; until now the phone
  showed the filter 20 px too low. When it is open, the choices are 30 px apart (phones 25 px; were 60 and 40 px) and
  each icon is 10 px from its box (was 15 px).
- News page: the tiles form a grid 46 px from the sides (phones 20 px; iPads in proportion). Tiles are 449 px wide at
  1440 (phones 350 px), and neighbouring tiles share one 0.6 px line. Inside, the same five parts sit 26 px from the
  frame (phones 20 px), 30 px apart. The grid ends 60 px (phones 40 px) above the offices band; phones show the tiles
  one below the other.
- Tile text: as many whole sentences as fit in 170 characters (the file shows the first two sentences of *Frank is
  65*). Only when the first sentence alone is longer is it cut after a word, with "…". At most six lines.
- Post: the row of other posts uses the same tiles, 46 px from the sides (phones 20 px). Its frame stays whole while
  the row moves.
- The tiles' titles are no longer links (requested on 8 Dec, to match the titles of the site's other tiles): only
  *Mehr lesen* opens a post.

**Revision of 8 Dec, evening (to 19:13 UTC; v3)**
- Header, search bar, menu and event banner: the magnifier, the menu lines and the crosses are drawn with 1 px lines
  (were 1.75 px).
- Team: the envelope's lines are 1 px (were 0.6 px). The filter opens to one row: three 19 px boxes, each with its
  19 px icon 15 px to the right, 60 px apart (phones 40 px), 30 px below *Filter* and 30 px above the portraits
  (phones 20 px).
- Lehrplan: 90 px (was 60 px) below the enquiry introduction at the end of the page, on desktop and iPad.
- News page (*Aktuelles*, *Phone Aktuelles*): the introduction's text is red. The posts are tiles across the whole
  width, three per row (480 px at 1440; iPads two, phones one), straight above the offices band. Each tile has its
  own 0.6 px frame (where two tiles meet, the two frames lie side by side, as in the file) and holds the title, the
  picture, the date (16 px semibold), the beginning of the text (18 px light, at most four lines) and *Mehr lesen*
  (EN *Read more*, ES *Leer más*), 30 px apart in a 397 px column (phones 43 px from the sides). The categories are
  no longer shown. The beginning of the text is the post's first 170 characters or so, cut after a word: the file
  shows a separate short text, which the posts don't have. In a row, the pictures stay on one line when a title has
  more lines than its neighbours (in the file every title has one line).
- Post (*Aktuelles Bericht* and its phone frame): the title centred (55 px, at most 722 px wide; iPads and phones
  26 px), 120 px below the bar (phones 100); 180 px below it (phones 120) the date on the left of the text, as a page
  introduction's label and text (22 px light; iPads and phones 18 px), without author or categories. The pictures,
  a gallery's pictures and the videos follow 150 px below the text (phones 120), one below the other in a centred
  column of 610 px (phones the full width), 30 px apart (phones 20), in their own proportions. The file shows the
  text first and then the photos, so the pictures that stood between paragraphs now stand below the text, in their
  order. Then all other posts as tiles in one row (three in view, iPads two, phones one) with the two round arrows
  30 px below it (phones 20), 15 px apart (phones 10) and 90 px above the offices band (phones 40); the arrows move
  the row by one tile and turn grey at the ends; the row also scrolls with a swipe.
- Checks: `tools/figma-sync/checks/filtercheck.cjs` (team filter) and `tools/figma-sync/checks/newscheck.cjs` (news
  page and a post), both at 1440, 834 and 390 px.

**Revision of 7 Dec, evening (16:42–19:30 UTC; v3)**
- Home hero, first heading: the designer corrected the typo "angewant" to "angewandt". The German heading now reads
  "Wissen wird stärker, wenn es angewandt, hinterfragt und geteilt wird." (in Sanity, which had "angewendet" from the
  old site, and in `cms/seed.json`). v4 reads the same content and shows it too.
- No change needed:
  - The desktop home introduction now holds the PRS text the site already showed (until now Swiss Re's text).
  - The two example cards of *Phone Lehrplan* now show the first two courses, as the site does (Aktuarielle Methodik,
    Marktrisikomodelle); they match within 1.5 px.
  - A button style inside the *6-Teiler* component, which its one use on *Über uns* already had.
  - Export settings.

**Review of 7 Dec, evening (v3)**
- Menu on phones and iPads: the texts no longer move. They don't slide down 8 px when the menu opens (they only fade
  in), and get no dash or slide under the pointer or at the current page (as *Phone Drop-down*). The desktop
  drop-downs fade in the same way.
- Home photos (*Genau in der Methode*, *Für alle, die Risiken tragen*): each shows exactly the crop of its Figma frame.
  Until now the scroll effect enlarged the picture by 20 % inside its frame, cutting about a tenth from its edges, and
  phones showed the desktop crop cut to their wider frame. Now the whole frame moves gently while the page scrolls
  (desktop and iPad; phones keep it still) and the picture keeps its crop. Phones get their own rendering at the phone
  frame's 350 × 249. Where Figma stretches a photo (*Genau in der Methode* on desktop, *Für alle…* on phones, by about
  7 %), it is shown undistorted around the same centre, about 3 % less at two edges.
- Checks: `menucheck.cjs` (phone and iPad menus), `dec7check.cjs` (home photos at 1440, 834 and 390 px).

**Revision of 7 Dec (13:50–14:25 UTC; v3)**
- Team grid (*Team*, desktop): rows of equal height, 8 px higher than their cards (482 px for 474 px of content),
  so each card has 4 px above and below it. The rows are 8 px further apart and the page is 24 px longer. The iPad
  follows the desktop grid in two columns. The phone frame (*Phone Team*) is unchanged: its rows are as high as
  their cards, 40 px apart. The cards' content stays at the top of each row, so the photos in a row line up when a
  title wraps.
- No visible change: an export setting, and a phone *Über uns* text override that repeats the same style.
- Check: `tools/figma-sync/checks/dec7check.cjs` (team grid at 1440, 834 and 390 px).

**Revision of 4 Dec, evening (20:25 UTC; v3)**
- Phone offices band and footer (*Phone Kontakt*, *Phone Footer*): the office names 18/27 (were 20/28), their
  lines, the footer links and the copyright 16/24 light (were 18/27) — the sizes of desktop and iPad. The spacing
  stays (30 px within an office, 60 px between offices, 30 px in the footer); the band is 21 px lower, the footer 4 px.
- Check: `tools/figma-sync/checks/dec4check.cjs` (phone offices band and footer).

**Review of 4 Dec (v3)**
- Search bar: the magnifier was cut off (top and left of the circle, the end of the handle). Its 1.75 px stroke
  reaches 0.9 px past the icon's 13 px box, as in the file, whose icon components do not clip; the bar clipped it.
  Every icon now draws past its box (`Icon.astro`). The file's save of 4 Dec, 15:59 UTC only doubled the two strokes
  of the 24 px *Search* icon of the icon set, which the site does not use.
- Hero: the text of each slide leads to a page — 1 *PRS Academy*, 2 *Expertise*, 3 *Über uns* — chosen per picture
  in Sanity (Home page → Rotating pictures → *Text links to*), so a link stays with its picture when the order
  changes. Title and subtitle form one link (evening: cleaner than the title alone); on hover both turn the pale
  green of the circles (the site's green sinks into the photographs).
- Menu: *PRS Academy* leads to the Academy section of the Expertise page (`/expertise/#academy`), *PRS Academy
  kennenlernen* to the Academy page; the search result for that section leads there too.
- Phone footer: already as *Phone Footer* (compared with the render), but the event card covered it at the bottom of
  every page (on phones nearly all of it, on desktop and iPads its left part). The card now folds away while the
  offices band or the footer is on screen and unfolds again above them; closed, it stays closed. Checked again in the
  evening: every phone frame uses *Phone Footer*, unchanged since 3 Dec, 12:31 UTC (applied that day), with no
  overrides; the file has no branches, and its page *00_Project Development* (not synced) holds only older mockups.
  At 20:25 UTC the phone footer and offices band then got smaller texts (see above).
- Check: `tools/figma-sync/checks/dec4check.cjs`.

**Revision of 3 Dec, evening (to 19:24 UTC; v3)**
- Search (*Search*, *iPhone Search*): a slim bar unrolls under the header instead of the large panel — 53 px with a
  hairline; the magnifier at the bar's edge (47 px; iPad 30, phone 20), *Website durchsuchen …* 16 px, 30 px (phone
  20) after it, and a cross at the other end that closes the bar. Results appear under the hairline in line with
  the text. On phones and iPads the search and menu buttons give way to a cross meanwhile (as with the open menu),
  which also closes it.
- Academy (*Lehrplan*, *Phone Lehrplan*): the 19 topics without numbers, each under a hairline (10 px to the
  capitals and from the baseline to the next line; a line closes the list) — two columns of 290 px in the text
  column on desktop (10 and 9 topics), one column on iPads (two would be too narrow there; no iPad frame) and
  phones. The phone frame now follows desktop: no button in the page introduction; *Unser Lehrplan* with its (red
  placeholder) text and *Lehrplan ansehen* above the topics.
- *Impressum & Datenschutz*: the new frame is a copy of the site's page (layer names of the web page, the search
  panel of before inside); nothing to change. The legal notice, privacy policy and disclaimer of the old website
  placed beside it (English) are not on the site: the page keeps its placeholders, as in the frame, until PRS
  provides the texts (the old privacy policy describes the old Wix site: Visitor Analytics, Mailchimp, comments).
- Check: `tools/figma-sync/checks/dec3check.cjs` (now also the search bar and the new topic list).

**Revision of 3 Dec, afternoon (to 17:08 UTC; v3)**
- Menu: *PRS Academy* has two sub-links, *PRS Academy kennenlernen* and *Lehrplan*; *Aktuelles* has
  *Veranstaltung* (the event at the end of the home page; only while the event is shown). Sub-links are 16 px and
  30 px in. Desktop columns as wide as in the frames (254 / 166 px, centred). Phones (and iPads): the section titles
  18 px regular with a hairline 15 px below them, 30 px above the links; phone sections 90 px apart, 30 px from
  the bar.
- Bar: *Kontakt* and DE EN ES 16 px (all sizes); *Expertise* and *Über uns* stay 18 px.
- Cards *Practical Expertise* and *Shared Expertise* (were *Expertise in Practice* / *Expertise Shared*; Sanity).
- Home photos: the glacier photo moved to *Genau in der Methode* (same crops), a new photo of crevassed ice by *Für
  alle, die Risiken tragen* (Sanity, crops from the file).
- About: *Unsere Geschichte* has the button *PRS Academy kennenlernen* (to the Academy).
- Expertise: *Unsere Kunden* has the button *Kundenrezensionen ansehen*, which leads to the client quotes on the
  home page; desktop only, as the quotes and the phone frame.
- Academy (desktop and iPad): *Lehrplan ansehen* moved from the page introduction to *Unser Lehrplan*, which got a
  text of its own (still a red placeholder in the file: the introduction again; Sanity, *PRS Academy → Curriculum (list of topics) → Text*); the 19
  topics follow in the text column, numbered. Phones keep their frame: the button in the introduction, the topics
  with bullets.
- Team: names 18 px; an envelope (16 × 13 px) instead of the word *E-Mail*.
- Lehrplan: *Unser Lehrplan* at 18 px like the other labels.
- Check: `tools/figma-sync/checks/dec3check.cjs`.

**Review of 3 Dec, afternoon (v3)**
- Hero: a calmer change (every 8 s, a 1.8 s cross-fade, the text following more slowly); it stops while the mouse
  is over it, like the client logos, and goes on when it leaves; on phones and iPads a swipe to the left or right
  shows the next or previous picture. Changes made with the circles or a swipe are quicker (0.7 s).
- Long words are hyphenated by the browser in the page's language (titles especially; words of 10 letters or
  more, at least 4 letters on each side). Figma cannot do this, so some titles and texts take a line less than
  in the file.
- Home: the file's end of the page — *Aktuelles* and the upcoming event (all sizes; only while the event is
  switched on in Sanity).
- Contact form: *Nachricht senden* stays grey (no green on hover) until e-mail, message and consent are filled;
  pressing it still shows what is missing.
- Search: the whole site — every section of every page with its text, the About cards, Academy formats, the
  event, offices, legal pages, the 19 topics and the people (`src/lib/search.ts`, served as `/<lang>/search.json`
  and loaded when the search first opens). A word may be the start or part of a word on the site; umlauts may be
  typed as ae/oe/ue, endings (plurals) are ignored and a small typo in a longer word is forgiven; if no result has
  every word, the ones with most of them are shown.
- Team photos as in the file: the photos of the desktop *Team* frame are copied to Sanity
  (`tools/figma-sync/team-photos.mjs`, run with each Figma sync); a person without a photo there gets the plain
  grey square (#f2f2f2, no initials). The old v2 portraits are no longer used (they stay in the Sanity media
  library). The cut-out portraits are set on the same grey.
- Paintings on phones and iPads: the title shows while a finger rests on the picture, or for a few seconds after a
  tap (no longer always).
- Offices band and footer (desktop and iPad, the file as of 3 Dec, 16:53 UTC): office names 18 px, their lines and
  the footer 16 px light; the band as high as its content. Phones kept 20 / 18 px, as their frames, until 4 Dec,
  20:25 UTC (since then the same sizes, see above).

**Revision of 3 Dec (to 12:53 UTC; v3 only, see v4)**
- Body text light: card and course texts, the event text, the offices, the footer and the contact form. Labels,
  the topic list of the Academy introduction, testimonials and the navigation stay regular.
- Figure labels 18 px regular (were 16 px semibold).
- Page introductions 180 px above the next section (contact page 90 px, where the form follows); on Expertise,
  *Unsere Arbeitsweise* and *PRS Academy* 180 px above and 150 px below.
- Team: details 16 px light, 12 px apart (phones 15 px): title, country, *E-Mail*, then LinkedIn's logo (14 px; no
  more *Lebenslauf*); rows 60 px apart, 90 px below the last.
- Offices band: the e-mail address only at the head office (Schweiz).
- Footer: light text and LinkedIn's own black logo (21 px, `public/brand/linkedin.png` from the file); desktop 18 px
  from the hairlines to the text, iPads and phones 30 px above and below the copyright line.
- Hero circles 8 px, 10 px apart (the text still 90 px above them).
- Kept: the hero heading as in Sanity (the file had a typo, "angewant"; corrected on 7 Dec, see there); the loose
  photo *foto_mejorada_v2* on the canvas is not part of any page.

**Revision of 2 Dec, evening (to 21:13 UTC)**
- Desktop drop-downs without the row with the close cross: the links start 30 px below the bar and end 30 px
  above the panel's edge (they close when the pointer leaves, with Escape, or by tapping the name again).
- Contact form 610 px wide (Vorname and Nachname 290 px each); the message box 150 px high with its name at the
  top.
- iPads and phones: the light 22 px texts (introductions, hero text) at 18 px; phones also the texts beside the
  photos (the iPad keeps 22 px there). Phone home: hero heading and the headings beside the photos 35/44 px
  (section titles stay 26 px).
- Figures: 90 px below them on the iPad home, 80 px on the phone home; on the PRS Academy page (desktop) 5 px
  above and below.
- Kept: the PRS Academy figure labels "Unterrichtssprachen" and "Jahre PRS Academy" (the file has them
  half-edited, e.g. "AlumnUnterrichtsspracheni").

**Revision of 2 Dec, 16:40 UTC**
- Hero on desktop and iPad 650 px high instead of 700 (it still grows and shrinks with the window width), the
  circles 60 px above its bottom edge, the text still 90 px above the circles. Phones unchanged (600 px). The
  pictures keep their framing (the file squeezes the same section of each picture into the lower hero; the site
  shows it undistorted).

**Revision of 2 Dec, late afternoon (to 16:16 UTC)**
- The file now uses the licensed fonts (no more *Trial*), and so does the site (see *Fonts*).
- Contact page: the designed form (*Kontakt Forumular*) in the text column, 150 px below the introduction: boxes with
  the field name inside (Vorname and Nachname side by side, E-Mail *, Firma, Nachricht *), 60 px apart, the consent
  box with the link to the privacy policy, and *Nachricht senden*; then the grey offices band as on every page. The
  subject from an "anfragen" button goes into the e-mail subject and the first line of the message ("Ich
  interessiere mich für «…».") instead of a subject field. Phones: the boxes one below the other, 30 px apart (the
  phone frame still shows the earlier contact page).
- Team: the person's details 15 px apart, rows 90 px apart, 120 px below the last row.
- PRS Academy: 90 px below the enquiry text.

**Revision of 2 Dec, afternoon (to 13:58 UTC)**
- H1 55 px (hero, section titles, headings beside the photos, figures).
- Bars: desktop with *Kontakt* and without the menu button; *Expertise* and *Über uns* each open their own
  drop-down (green while open: a row with a small close cross, then the section's links in a centred column);
  without JavaScript they lead to their pages. iPads and phones: a smaller search (13 px) and menu icon (22 px);
  their menu still shows both sections. *Über uns* now lists Über uns, Unser Team and Aktuelles (→ the PRS
  LinkedIn page, as the Über uns card).
- Heroes: the text 90 px above the indicators (desktop, iPad); a second shade darkens the lowest fifth; the desktop
  framing of pictures A, 2 and D and the iPad framing of A as in the file (Sanity).
- Home: three figures under the introduction (Sanity: *Home page → Figures*; they do not count up — one is a year);
  figures on iPads and phones one below the other, labels 16 px semibold everywhere (also PRS Academy).
- Client strip: the design's 22 logos (11 new, AMF left out) at 30 px height.
- Phone section titles 100 px below the section above; the event card 5 px further from its neighbours.
- Event banner: white, 15 px from the left and bottom edges (the file's template), smaller close cross; it unfolds
  from the left once the visitor starts scrolling down. Back-to-top 47 px from the right edge (iPad 30, phone 20).

**Revision of 2 Dec (to 07:58 UTC)**
- *Vertical trim:* the file now trims texts to their capitals and baseline, so every space is measured between the
  top of the capitals and the baseline. The site does the same: each such text loses the part of its line height
  above the capitals and below the baseline (`margin-block: calc((1cap - 1lh) / 2)`, see "vertical trim" in
  `global.css`; with the licensed fonts corrected by `--trim-up`, as their capitals sit a little above the middle of
  the line; browsers without the `cap` unit show slightly more space). The 20 px labels, separators, buttons and picture captions keep their line height, as in the file.
- Page introductions 120 px above and 150 px below the text (phones 100 / 120); section titles of the home page in a
  218 px band; card titles 20 px everywhere.
- Expertise and PRS Academy without section titles and red labels: the title is now the introduction's label
  (Unsere Arbeitsweise, PRS Academy, Unsere Kunden, Unser Lehrplan), "Unser Angebot" is gone, the figures have no
  hairlines.
- Home on iPads and phones: the three services as text with a hairline below each, without pictures.
- Menu links 20 px apart; on phones Expertise comes first and the hairlines are gone. Phone introductions have
  their label centred; the phone copyright line is left-aligned.
- Team rows 105 px apart; offices band 220 px high on desktop.
- Contact page: label "Kontakt" with a red introduction ("Sie haben direkten Zugang zu uns …"), then the form, then
  the offices without hairline, each with its e-mail address.
- Content (Sanity): the Über uns card "Leistungsüberblick" is now "Expertise" ("Expertise ansehen"), the contact
  label and introduction (DE, EN, ES), and the desktop framing of hero pictures A (the design's new crop) and 2
  (centred, as the design now fills the hero with it).

**Review comments applied** (v4 has them too)
- German is the default language (`/` opens `/de/`).
- First visit (as in v1 and v2): a white screen with only the logo (the design's, as in the bar), whose two bars
  slide together before the wordmark appears; then the page opens. Once per visit; not with reduced motion or when a link leads to a section.
- Hero: the design's three pictures (since 1 Dec: A, the new second picture and D) rotate every 8 s (3 Dec); the circles
  show the position and switch the picture on click. As on swissre.com the picture comes first, then its text slides
  in. The red on the iPad home frame is treated as a mistake (not used).
- Buttons fill with the style-guide green and grow slightly on hover, like swissre.com (no bottom-up wipe). The
  testimonial arrows and the back-to-top arrow do the same; arrows that cannot be pressed are grey.
- Names in the top bar turn green on hover (and while their drop-down is open); in the menu the text turns green
  (no blue).
- Desktop drop-downs (review of 2 Dec, evening, like ensoie.com): with a mouse, *Expertise* and *Über uns* open their
  links on hover (after a short rest, so passing over the bar doesn't flash them open), switch when the pointer moves
  to the other name, and close once it leaves names and links; a click on the name opens the page. The links only
  turn green under the pointer: they don't slide and get no dash (the current page neither, as in the Figma
  frames). Keyboard (Enter) and touch screens open the links with a press, as before. iPads and phones keep their
  menu (the menu button opens both sections); since the review of 7 Dec its links don't move either: no dash and no
  slide, also not at the current page (as in *Phone Drop-down*). Checked by `tools/figma-sync/checks/menucheck.cjs`.
- The menu and the desktop drop-downs unroll downwards out of the bar (Swiss Re style); the texts stay in place and
  fade in (they slid down 8 px until 7 Dec).
- Navigation (Figma, 2 Dec): Expertise → Unsere Leistung, Unsere Arbeitsweise, PRS Academy, Lehrplan, Unsere Kunden;
  Über uns → Über uns, Unser Team, Aktuelles (the news page since 8 Dec; before, the PRS LinkedIn page). On phones
  Expertise comes first (v4 also lists Kontakt under Über uns).
- Client logos scroll slowly and continuously.
- Kept from v2: the count-up figures (Academy) and the moving illustrations for Modelle, Produkte & Prozesse and
  Standards.
- No picture animations on scroll, except (review of 2 Dec) the two photos beside a text on the home page. On desktop
  and iPad their frame moves gently while the page scrolls: up to 30 px either way, in place when its section is
  centred. The text beside it stays put, and the picture keeps the design's crop. Until 7 Dec the picture drifted
  inside a 20 % larger image, which cut its edges. This is a CSS scroll-driven animation; phones, browsers without
  it, and reduced motion show the photos still. The team page shows plain photos (no zoom).
- Paintings: when the pointer is on the picture, the designed dark shade rises from its bottom edge (Figma *Photo
  Hoover*) with title, painter and year in white on it (touch screens: while a finger is on it or after a tap, 3 Dec).
- Team: 12 people with the photos of the Figma file (3 Dec; grey square without one), in a new random order on
  every load (Carla Bellido Balbuena removed). Above them *Filter* (Figma *Filter*, *Filter Container* and the phone
  variants, 8 Dec) opens a row of three choices shown as icons: random order (the default; ticking it again shuffles again),
  A–Z by surname, and by country (Switzerland, Peru, Mexico, Slovenia, Ecuador as in the Figma frame, A–Z within
  each). The open list pushes the portraits down; the ticked box looks like the contact form's. Without JavaScript
  there is no filter and the people keep the Studio's order.
  *E-Mail* writes to solutions@prs-zug.com with the person's name in the subject (a personal address can be added
  per person in the Studio); LinkedIn's logo below it opens the PRS LinkedIn page until personal profile URLs are
  added (Studio: *Team → person → LinkedIn profile*).
- News: "Aktuelles" in the menu and the Über uns card *Aktuelles* (review of 2 Dec: all six cards of the design)
  with "Aktuelles lesen" lead to the news page (since 8 Dec, see *Content (Sanity)*; until then to the PRS LinkedIn
  page, which the footer still links); the card's painting is Holbein's *Erasmus von Rotterdam* (1523, Kunstmuseum
  Basel), framed as in the file.
- Event banner (Figma *Event Banner*, 2 Dec): the upcoming event in a white card at the bottom left of every page,
  with "Mehr erfahren" leading to the event on the Academy page (`#veranstaltung`). It stays folded until the
  visitor starts scrolling down, then unfolds from left to right (review of 2 Dec, afternoon); it shows while the
  event is switched on in Sanity (*Upcoming event → Show on the website*); once closed it folds back and stays closed
  for that event (a new event shows again). The event card stays on the Academy and Lehrplan pages.
- "Experts for Experts. In Zug since 2011." is removed from the footer ("Experts for Experts" stays as the label of
  the homepage introduction, as in the design).
- Curriculum kept: the 19 topics in the Figma grid.
- Enquiry form (`#anfrage`, as designed since 2 Dec, 16:16 UTC): every "anfragen" button of the site leads to it
  with the subject filled in, instead of opening an e-mail. Connecting it to a form service: see *Enquiry form (v4)*.

**Where the design was open or inconsistent**
- Grey picture placeholders stay grey boxes, except the three service fields, which show the moving illustrations
  (desktop home and the Expertise page; the iPad and phone home show the services without pictures, as designed).
- Red text where the file has it: the Academy testimonials and the contact page introduction (2 Dec).
- Hero pictures are stretched in Figma (the hero grew to 710 px without new crops), and two home photos next to the
  text by about 7 % (*Genau in der Methode* on desktop, *Für alle, die Risiken tragen* on phones). They are shown
  undistorted with the same framing.
- Copy: Rebeca Juárez is "Aktuarin" (Figma: "Aktuar"); the phone Academy frame repeats the Expertise introduction, so
  the Academy text is used; "Unsere Angebot" → "Unser Angebot"; the Academy testimonials in Figma are three copies of
  one quote, so the three real ones are shown.
- The iPad and phone frames leave out the testimonials, so v3 does too (v4 shows them).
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
  Arbeitsweise* (→ Expertise, → Academy). The desktop and phone frames don't have them, so v3 shows them on iPads only;
  v4 shows them at every size (keeping "Academy kennenlernen" for the Academy).

**Pictures** are the original files of the Figma file, uploaded to Sanity with the design's framing stored as each
picture's crop and focus point, and a crop of their own per screen size where the design has one (hero: desktop,
iPad, phone; the photos beside a text: landscape and the iPad's portrait). Phones render the landscape crop at their
own frame's proportions (350 × 249, since 7 Dec).

## v4 — v3 plus improvements

**Not updated any more** (3 Dec): Figma edits go into v3 only. v4 has the state of the file of 2 Dec, 21:13 UTC.

Everything in v3 (as of that state), plus:

1. **The bar stays at hand:** it sticks to the top, slides away while scrolling down and comes back on the way up.
2. The current section and language are underlined in the bar (since 2 Dec *Kontakt* is in the desktop bar in v3
   too); the footer links to the contact page as well.
3. **Hero:** pause/play button; the rotation pauses on hover and keyboard focus and waits for the logo intro;
   swipe on touch screens; arrow keys on the circles.
4. **Enquiry form** on the contact page (`/de/contact/#anfrage`): every "anfragen" button (Academy formats, topics,
   event) opens it with the subject filled in, instead of an empty e-mail. See *Enquiry form (v4)*.
5. **Testimonials on phones** too, one at a time, with swipe and arrows.
6. The **upcoming-event card** removes itself once the event is over (Sanity: *Upcoming event → End of the event*).

## Enquiry form (v4)

Files: `v4/src/components/EnquiryForm.astro`, `v4/src/scripts/form.ts` (v3 has the same form). Fields as designed
on 2 Dec: first and last name and company (optional), e-mail, message, consent; the subject comes from the button
that led there (`?thema=…`, also the first line of the message) and is otherwise "Allgemeine Anfrage". It uses the
same variable as v2: without `PUBLIC_LEAD_ENDPOINT` it opens the visitor's e-mail app with the enquiry written out
and says so on the page (with a copy button); with it (see *Enquiry form (v2)* for the GitHub variable and
Formspree), it POSTs `{ topic, firstName, lastName, name, email, company, message, consent, language, page,
submittedAt, _subject }` as JSON (`name` is both names together). CORS and the `website` bot trap work as described
for v2.

## Content (Sanity) — v3 and v4

The content of v3 and v4 lives in the Sanity project **`d4iofbqd`** (dataset `production`) and is edited in the
**Studio**, the editing screens (in English since 8 Dec): **https://prs-website.sanity.studio** (code in `studio/`). Everything a
page shows can be changed there: page texts in German, English and Spanish side by side, pictures with their crop
and focus point, the team (photo, title, country, e-mail, LinkedIn), the curriculum, the upcoming event, the
testimonials, the client logos, the offices, the Impressum and Datenschutz texts, button labels and the search
engine description. Layout, design, menus and interface texts (`src/i18n`) stay in the code, so editing cannot break
the design.

**How content gets onto the site.** The site stays static. At build time `cms/site.ts` reads the published content
(the dataset is public, no token) and fetches every picture in the sizes the design needs; Astro saves them with the
site (`/_astro/…`), so visitors never load anything from Sanity. Publishing in the Studio calls a Sanity webhook,
which starts `.github/workflows/pages.yml`; about two minutes later the change is online. If Sanity cannot be
reached, the build stops and the previous deployment stays online. Builds (also local ones) need network access.

**Editing the Studio itself** (fields, menu): `studio/schemaTypes/` and `studio/structure.ts`; run it locally with
`npm --prefix studio install` once, then `npm --prefix studio run dev` (http://localhost:3333). Changes to `studio/`
on `main` deploy it (`.github/workflows/studio.yml`). New fields also need a line in `cms/site.ts` and in the page that
shows them.

**One-time setup** (in this order):
1. **Webhook** — sanity.io/manage → project *PRS Website* → API → Webhooks → *Create webhook*: URL
   `https://api.github.com/repos/AlyLoutfy/PRS/dispatches`, dataset `production`, trigger on create, update and
   delete, projection `{"event_type": "sanity-publish"}`, method POST, HTTP headers `Authorization: Bearer <token>` and
   `Accept: application/vnd.github+json`. The token is a GitHub fine-grained token for this repository only, with
   the permission *Contents: Read and write* (github.com → Settings → Developer settings).
2. **Studio deployments** — sanity.io/manage → API → Tokens → *Add API token* with the permission *Deploy Studio*,
   saved in GitHub as the repository secret `SANITY_AUTH_TOKEN` (Settings → Secrets and variables → Actions).
3. **Editors** — sanity.io/manage → Members → *Invite*. On the free plan a person is either *Administrator* (can edit
   and publish, and change project settings) or *Viewer*; the paid plan adds *Editor* (content only).

**News** (v3, since 8 Dec). `/{lang}/news/` lists the posts, newest first; each post has its own page,
`/{lang}/news/<web address>/`. Posts are not translated: the same text appears on the German, English and Spanish
site, marked with the language it is written in. The news page shows each post as a tile with its main picture,
date and the beginning of its text: its first whole sentences, up to about 170 characters, so the first one or two
sentences should work as a teaser. A post's page shows its text first, then its pictures, galleries and videos one
below the other, in their order. In the Studio:
- *Add a post:* **News** → the *+* (*Create*) at the top of the list. Fill in the title, click *Generate* next
  to *Web address*, check the date, choose the *Language of the post*, add a main picture if there is one, write
  the text (the buttons on the right of the text's toolbar, some under its *…*, add pictures, a gallery, a YouTube
  video or a file) and press **Publish**. About two minutes later it is online.
- *Edit a post:* open it under **News**, change it, **Publish**. Don't change the web address of a published post:
  links to it would break.
- *Take a post offline but keep it:* open it, click the green *Published* chip at the top, then the red
  **Unpublish** button at the bottom (where *Publish* usually is). It stays in the Studio as a draft and can be
  published again.
- *Delete a post:* the *…* next to *Publish* → **Delete** (Studio 6.28: the menu holds *Duplicate* and *Delete*).
- The news page's own title and introduction (DE / EN / ES) are under **News page**.

The 16 posts of the old website (the 15 of its news page and the ISO 27001 post it links) were copied with their
exact wording: `cms/scrape-news.mjs` read them from the old Wix blog into `cms/news.json`, `cms/import-news.mjs`
wrote them to Sanity (`news-<old web address>`; running it again replaces those posts). `tools/news/check-text.cjs`
compares every post's text (and picture captions) on the site with the old post, `tools/news/check-pages.cjs` checks the news pages at
1440, 834 and 390 px. To try the pages without Sanity: `PRS_NEWS_SOURCE=json npm run build:v3` (posts from
`cms/news.json`, pictures straight from the old website).

**Initial content.** `cms/seed.json` is the content the site started with (the texts of the Figma file, translated);
`cms/import.mjs` wrote it to Sanity together with the original Figma pictures and their crops. Running it again
replaces every document, so it is only for setting up a new project.

## Added on top of the design (v1 and v2)

- **Hero, "model → reality":** on first visit a generative Swiss-style relief (hillshading, contours, lakes) rises from
  the valleys, then the design's photograph replaces it from the valleys up. Afterwards a surveyor's loupe lays the
  terrain model over the photo, with an LV95-style coordinate/elevation readout. Repeat visits show the photo at once;
  with reduced motion or without WebGL the photo is shown exactly as in Figma.
- **First-visit intro:** the real logo's two bars slide together along the diagonal, then the wordmark wipes in.
- Live illustrations for the three service fields (Galton board, process flow, tolerance-band validation).
- Painting loupe with museum labels; line-by-line headline reveals; drawn hairlines; count-up figures.
- ⌘K / Ctrl K / "/" search across pages, curriculum and team; curriculum and team filters.
- Contact globe with the offices and arcs from Zug; live event countdown; contour-line page heads; view transitions.
- `prefers-reduced-motion` respected; keyboard-operable menu and search; skip link.

## Before launch

1. **Fonts:** web licences for SangBleu Republic and Suisse Int'l (see above).
2. **Logo:** Figma only holds a raster logo (4096 px PNG, used here as a recolourable CSS mask). Ask for the SVG master.
3. **Rebeca Juárez:** her slot in the Figma team grid is an empty placeholder; she shows a generated monogram.
4. **Photography credit/licence:** the hero layer is named `portfolio_alps_V2_2026_timothe_beuret`; please confirm the
   photographer and usage rights (credited on the legal page).
5. **Client logos:** confirm permission to show them.
6. **Translations:** English and Spanish were translated from the German copy and need review — including the new
   v2 interface copy (calls to action, form labels and messages) in all three languages.
7. **Legal & links:** Impressum and Datenschutz text; the form's consent sentence should match the final privacy
   notice; company LinkedIn URL; the design shows LinkedIn / E-Mail links per team member — URLs and addresses are needed.
8. **Enquiry form backend:** see *Enquiry form*. Until it exists, enquiries go through the visitor's e-mail app.
9. **Paintings:** v1 hot-links public-domain files from Wikimedia Commons (`src/data/art.ts`), which Wikimedia
   throttles; v2 serves its own copies. To regenerate them: `node v2/scripts/fetch-art.mjs`.
10. **Icon colour (v1):** the exported Ionicons use `#FF383C` (not the palette's `#BF472C`); v2 draws its own
    graphics in the palette red.
11. **Globe:** Slovenia, Mexico and Peru are pinned at capital-city coordinates (the design gives no city).
12. **Production hosting:** the GitHub Pages site is a preview. Build production at the domain root without
    `BASE_PATH` and `PUBLIC_NOINDEX`, with `SITE_URL` set to the real domain, and ship one version only.

For v3 and v4 also:

13. **LinkedIn profiles:** in the Studio, *Team* → person → *LinkedIn profile*; until then the LinkedIn logo opens the
    PRS company page.
14. **Pictures still missing in Figma:** the grey placeholders (Arbeitsweise, Academy formats, event card) and
    Rebeca Juárez's portrait (she shows her initials). Each can be added in the Studio.
15. **Track record:** decide whether "Leistungsüberblick ansehen" gets its own page; it opens the Expertise page now.
16. **Green and contrast:** the style-guide green `#5E8A68` reaches 3.95 : 1 against white, below the 4.5 : 1 that
    WCAG AA asks for small text (white button labels on green, green text on white such as the button labels and
    the team page's *Filter*; the accessibility check lists the latter as known). A slightly darker green
    (for example `#557D5E`, 4.7 : 1) would pass; v3 and v4 keep the style-guide colour until that is decided.

## Where things live

Paths are relative to the version's folder (`./` for v1, `v2/`, `v3/`, `v4/`).

- Copy (v1, v2): `src/i18n/{de,en,es}.ts` · data: `src/data/` (courses, team, offices, photos, art)
- Pages: `src/pages/[lang]/` · components: `src/components/` · layout: `src/layouts/Base.astro`
- Motion & interactions: `src/scripts/main.ts` · hero: `src/scripts/hero.ts` ·
  illustrations: `src/scripts/illustrations.ts` · globe: `src/scripts/globe.ts`
- v2 only: enquiry form `src/scripts/form.ts` + `lead-store.ts` · painting import `scripts/fetch-art.mjs`
- v3 and v4: content from Sanity, read by `cms/site.ts` (shared; it also sets the picture sizes) through
  `src/content.ts`; `src/i18n` holds only interface texts, `src/data/` hands the team, curriculum, offices and logos
  to the pages · all styles in `src/styles/global.css` (tokens at the top, one block per Figma component, the iPad and
  phone layouts in two media queries; v4's additions are in the last block) · behaviour in `src/scripts/main.ts`
  (no hero, globe or animation library) · enquiry form `src/components/EnquiryForm.astro` + `src/scripts/form.ts` ·
  licensed fonts: `tools/fonts/` (encrypted; see *Fonts*), loaded in `src/layouts/Base.astro`
- Studio (editing screens): `studio/` — content model `studio/schemaTypes/`, menu `studio/structure.ts`
