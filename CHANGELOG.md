# Changelog

The Figma revisions and review rounds applied to the site, newest first. The hourly Figma sync
(`tools/figma-sync`) adds an entry at the top for each revision it applies.

**The client's message of 17 Dec**
- Chapters on #F7F7F4 in place of the file's #FAFAF8 grounds (`--chapter`; `--warm` removed): the tone marks a page's
  thematic chapters, the rest is white. Home: the method («Genau in der Methode…», the file's words) with the three
  services below it, and the audience with «Unsere Kunden», its quotes and logos. Expertise: from «Unsere Kunden» to
  the offices band, the enquiry included. PRS Academy: from «Unser Lehrplan» through its topics and the next course;
  the quotes and the enquiry white. About us white throughout, «Unsere Partner» too; the other pages as they were. The
  tone fades in over the bottom space of the section before a chapter and out over the top space of the one after it
  (smoothstep in five stops, 60–120 px on desktop, 40–80 on phones), so no edge shows (`ground` in `space.ts`:
  `chapter`, `into`, `out`). The tone stays #F7F7F4; a darker one can be compared on the preview.
- News post: spacing A, the legal pages' spaces: 60 px from the bar to the way back's capitals, 60 px from its line
  to the topic and date, the main picture 150 px below the introduction (phones 140; 80 and 60 before).
- The way back on a post («← Aktuelles») and on the curriculum («← PRS Academy») in the design of the home page's
  «Alle Beiträge»: its font and size (16/24) in the ink colour, its arrow pointing left, 10 px from the text, green
  under the pointer without moving (the caret before), in the same place on both: its capitals 60 px below the bar and 60 px
  above the next capitals. The curriculum's title so 132 px below the bar on every size (120, phones 100, before).
- Share links: LinkedIn and E-Mail keep their arrow; «Link kopieren» has a small copy icon instead, which turns into
  a tick for 2 s with «Link kopiert».
- No italics anywhere (the visual identity has none): em, i, cite and the like set upright in the text's own font
  and weight, the Studio's text editor without its italic button, the italic marks in the older posts removed (11,
  the words as they were).
- «PRS Academy» in the older posts too, for «Prime Re Academy» (45 places in 22 posts: titles, introductions and
  texts; «Prime Re e-Academy» became «PRS e-Academy»); web addresses and hashtags unchanged.
- Proposals (preview only): the chapters' tone, #F7F7F4 or a hair or a step darker (`?tone=f5f5f1|f3f3ef`), and a
  smaller text for the posts from the file's styles (`?text=a|b`: B2 18/27 on desktop, B4 16/24 on iPads and phones;
  B in the legal text's 640 px column). The proposals of 16 Dec (each page's grounds, the post's spaces) and their
  captures removed.
- Figma: the file still uses #FAFAF8 in 15 layers (gradients in «Text + Bild», the Expertise quote and the Academy's
  testimonials and introduction, on desktop, iPad and phone); the connected account can only view the file, so their
  replacement with #F7F7F4 is left to an editor of the file.

**Figma, 16 Dec, 13:26 UTC** (no change to the site)
- The «Gastbereich» component without its e-mail field and «Passwort vergessen?»: the site's guest area already has
  only the password field (the client, 16 Dec); it stays a second version of the search, as the client asked, not
  the component's side panel with its «Anmelden» button.
- The style guide's warm swatch reads #F7F7F4 (#FAFAF8 before), the tone the client chose. The frames still use
  #FAFAF8, and so does the site until the client has approved where #F7F7F4 goes (the proposal on the preview).

**The client's answers and refinements of 16 Dec**
- PRS Academy is a name, in English with a Y in every language: the Expertise card's German button says «Zur PRS
  Academy» («Zur PRS Akademie» before; Studio: *Settings › Buttons*). The rest of the website already wrote it so; the
  news archive keeps its posts as published (the former name «Prime Re Academy»).
- Guest area: a second version of the search. The person icon opens the search's panel (its width, place, opening and
  closing, field, close button and Esc) with one password field and nothing else; Enter sends it, the keys below say ↵
  «anmelden» and Esc «schliessen», a wrong password is noted below the field. On phones it is the phone search. Both
  share one component (`.palette` in global.css). «Passwort vergessen?» removed.
- Input fields: the search's and the guest area's set as the contact form's: Suisse Intl Light 16/24 in the ink
  colour, the placeholder too, centred on its row (the search's was Regular).
- Contact: both credits below the map, «© OpenMapTiles © OpenStreetMap», each linked to its terms: the licences
  require both (OpenStreetMap: the map's data, ODbL; OpenMapTiles: the tiles' schema, CC BY 4.0). OpenFreeMap, which
  serves the tiles, asks for none.
- Legal pages, phones: 60 / 60 / 140 px from the bar to the buttons, the title and the text (60 / 30 / 90 before).
  Desktop and iPads unchanged.
- News post: the share links without «Teilen» and without underlines, each with the partner links' small diagonal
  arrow and its hover. The type checked on every post at every size: all of it follows the type system; only the
  italics of seven posts are slanted by the browser, as the fonts have no italic.
- Proposals (preview only): the grounds of every page, #F7F7F4 or white (`?ground=p` on any page), with every page
  whole on the proposals page, today and with the proposal; a news post's spaces after the legal pages, A and B
  (`?article=a|b` on a post). The chapter breaks' three tones removed (#F7F7F4 chosen).

**The client's message of 15 Dec, late evening, with Figma 19:15–22:22 UTC**
- Guest area: the person icon opens a panel at the right edge of the window, as high as the window and 351 px wide
  (phones: the screen's width), as the file's component "Gastbereich": the title and a cross, the password field,
  «Passwort vergessen?» (to the contact form) and «Anmelden». The page stays where it is behind it; the cross, Esc or
  a click beside it closes it. The right password opens the guest page with the course materials; once open, the icon
  leads straight there. The guest page's own button says «Anmelden» too («Weiter» before).
- Highlight lines: every green line that marks what is pointed at or chosen is 1.2 px (1 px before): the boxed cards'
  frame, the module opened from the Academy page, the chips, the back-to-top button. The Lehrplan's hovers follow the
  file's three examples for every item: «Lehrplan · Raster» the card's frame and its title green; «Lehrplan · Liste»
  the rules above and below the row and its title green, the facts and chevron ink; «PRS Academy · Lehrplan modules»
  the rules above and below the topic and its number and title green.
- Chapter breaks (preview only): option A1 in three tones of its ground, today's #FAFAF8, #F7F7F4 and #F4F4F0, each a
  small step darker in the same warm tone, switchable in place on the home page (`?chapters=a1|a1-2|a1-3`) and side
  by side in three bands across the window (`?chapters=a1-side`); options A, A2 and A3 removed. The proposals page
  shows the three as swatches. Fixed in A1: the *Kunden* chapter now fades out at its end, and the method section's own
  gradient no longer shows as a lighter box inside the chapter.
- Hero: the second button in English "Explore our expertise", in Spanish «Ver nuestra expertise» ("Our expertise",
  «Nuestra experiencia» before), as the file's German «Expertise ansehen».
- Expertise: the Academy card's button says «Zur PRS Akademie», the client's words (English "Explore the PRS Academy",
  Spanish «Conoce la PRS Academy»; Studio: *Settings › Buttons*, a field of its own). About us: its buttons checked
  against the latest frames; they match.
- News archive: the three posts about Monika Buholzer (the interview, the welcome post and the FINMA post) name her as
  the originals do again: «Monika Buholzer» in their titles, introductions and texts, «Moja Buholzer» only in the
  interview's profile box, where the original has it (the client: the archive as published; the change of 15 Dec,
  evening, undone).
- News: «Interviews» is the fourth topic, in the filter, on the cards and above the post's title; the 25 interviews
  move to it (14 from Unternehmen, 9 from Forschung & Lehre, 2 from Projekte). The Studio's *Interview* tick box is
  gone; the topic says it. Headlines unchanged.
- About us: the partners in alphabetical order of their names.
- Contact: below the map only the file's line «© OpenMapTiles», word for word (the credit to OpenStreetMap's
  contributors removed; the README says how to bring it back); the address beside the map 16/24 on every size (18/27
  before), as in the file, so on phones the map and form stand 19 px higher.
- Legal page, desktop and iPads: 60 px from the bar to the buttons, 60 px from the buttons to the title, 150 px from
  the title to the text (desktops 120 / 40 / 90 before, iPads 60 / 40 / 90). Phones keep 60 / 30 / 90.
- Removed as in the file: the event banner's three soft shadows (also on the folded tab) and the iPad home
  introduction's «Mehr erfahren» button.
- Kept: «Forschung & Lehre», as in the file (the message wrote «Forschung und Lehre»); the map credit 12/18 on phones
  too (the phone frame's line is 12/18; only its text box has the body style); the guest panel without the
  component's e-mail field (one password for all participants, no accounts to check an address against).
- Checks: `guestcheck.cjs` (the panel: size, place, closing, focus, passwords), `dec15bcheck.cjs` (the hovers at
  1.2 px), `coursescheck.cjs`, `dec14check.cjs` (four topics, the partners' order), `contactcheck.cjs`,
  `dec4check.cjs`, `dec9bcheck.cjs` and `dec9dcheck.cjs` brought up to date.

**Figma revision of 15 Dec, 11:42–19:15 UTC**
- Colour: the style guide's new *Background Colour* #FAFAF8 joins the palette (`--warm`). The sections the file fills
  with it show #FAFAF8 fading to white across the whole section, in the direction each size's frame gives:
  - Home: *Genau in der Methode …* from the left on desktop and iPads (behind the text), from the bottom on phones
    (below the photo); *Für alle, die Risiken …* from the top on desktop and phones, from the right on iPads; the
    upcoming event, and the posts that stand in its place, from the bottom.
  - Expertise: the client's quote, from the top, now in a section of its own, 60 px above and below it (phones 40).
  - PRS Academy: the quotes from the bottom, into the enquiry below them, which is plain #FAFAF8.
  Set per section where the page uses it (`ground` in `src/lib/space.ts`).
- Expertise: the quote fills the text column, 823 px at 1440 (at most 610 before), so it takes fewer lines. Phones: the
  quote 120 px below the introduction's text (100 before), the logos 80 px below its button (90 before).
- PRS Academy, phones: the enquiry 160 px below the quotes (120 before); the topics, the event card and the quotes
  stay where they were. Desktop and iPads unchanged.
- Hero: slide 2 «Deshalb prüfen wir, auf welchen Annahmen ein Modell beruht und wann seine Ergebnisse belastbar sind.»
  with the button «Expertise ansehen», slide 3 «PRS gehört vollständig seinen Mitarbeitenden. Es gibt keine externen
  Investoren.»; English and Spanish in the same sense (Studio: *Home page › Rotating pictures*). The iPad and phone
  frames now say «Zur PRS Academy» on slide 1 too, as the site already did.
- Buttons (Studio: *Settings › Buttons*): every way to the Academy says «Zur PRS Academy» (English "Explore the PRS
  Academy", Spanish «Conoce la PRS Academy»; «PRS Academy kennenlernen» before), the way to the news on About us «Zu
  den Beiträgen» («Aktuelles lesen» before; English and Spanish unchanged). The menus keep «PRS Academy kennenlernen»,
  as the file's.
- Team: the arrow after «Sortierung» 30 px from it on every size (60 on desktop and iPads before).
- Kept: the Expertise card's button says «Zur PRS Academy» like every other button to the Academy (refinement A5; the
  frame: «Die PRS Academy kennenlernen»). The iPad home frame's two paintings under *Arbeitsweise*, new in the file,
  were already there. Applied with the client's answers below: the Lehrplan topics' green top rule, the boxed cards'
  green frame.
- Checks: `dec15ccheck.cjs` (new: each ground's colours and direction on every size, the new space, the hero's and the
  buttons' words); `dec15check.cjs`, `filtercheck.cjs`, `dec3check.cjs` and `dec4check.cjs` brought up to date.

**The client's answers of 15 Dec, evening, and their notes on Figma**
- Hero: the texts come with timing B ("Measured", the middle one of the preview's three): the title 1 s after the
  first picture starts to show and 1.6 s after a change starts, its text 0.6 s after it and the button 0.6 s after
  the text (until now the picture stood whole for a second first, and text and button came 0.3 s after the title).
  Only the button is a link; the title and text are plain text (the button's link reached over them before). The
  buttons in English "Explore the PRS Academy", "Our expertise", "About PRS", in Spanish «Conoce la PRS Academy»,
  «Nuestra experiencia», «Sobre PRS» (Studio: *Home page › Rotating pictures › Button*).
- Legal notice, privacy policy and picture credits: presentation B, one part at a time. Each opens with its three
  buttons, centred, 40 px above its title (phones 30, in a row where they fit); the title 90 px above the text (60 in
  the proposal); the text 640 px wide. The privacy policy has the approved changes, names the website's own host for
  the posts' videos and files (below) and says what the guest area keeps in the browser.
- News: every post has its approved short introduction (Studio: *Introduction*), on the news page's cards and the home
  page's *Aktuelles*. As noted by the client: post 35 names Moja Buholzer, and so, for the same person, do post 37 and
  the FINMA post (Monika before; titles, introductions and texts; their addresses unchanged); posts 101 and 14 keep
  their dates and wording; post 16's introduction says only what its article says. The news page's filter has
  «Interviews» (25 posts; Studio: *Interview*, a new tick box); they stay under their topics too. Below a post: the 12
  newest other posts and «Alle Beiträge», without the divider and the heading «Weitere Beiträge». All 107 posts show
  from the start, as before.
- Home page *Aktuelles*: the cards stay text only, with the topic, title, short introduction and date; «Alle Beiträge»
  above the cards at the right edge of the grid, the arrows below them.
- Videos and files: the website serves the posts' videos (5) and files (16 PDFs, also those linked from a post's text)
  itself, from `/media/`, so a visitor's browser asks no other service for them (it asked Sanity's file service
  before). Each is fetched once per build and kept between builds (`cms/media.ts`).
- Quotes: who said it as in Figma and the other testimonials, 12/18 throughout, the name semibold, the affiliation
  regular: "Eugene Gurenko, Weltbank" (English World Bank, Spanish Banco Mundial) on the home page and Expertise, on
  every screen size.
- Guest area (new, `/<lang>/guest/`, not for search engines): the person icon leads there (to the team page before).
  The title, "Bitte geben Sie unten das Passwort ein." (EN "Please enter the password below.", ES "Introduzca la
  contraseña a continuación."), one password field and the button directly below it ("Weiter", "Enter", "Entrar").
  The right password opens the course materials; a wrong one shows a short message below the field and the visitor
  tries again. The materials and every link to one are locked with the password (see *Guest area* in the README).
  Studio: *Guest area* (new): the password, the course materials.
- Lehrplan (Figma): pointing at one of the 19 topics, or reaching it with the keyboard, turns only its top rule into
  1 px PRS green (its title no longer turns green).
- Boxed cards that rise when pointed at (Figma: news tiles, the event card, the curriculum's cards in the grid): as
  they rise their frame turns 1 px PRS green; their size and texts stay where they are.
- Proposals (preview only): refined variations of the chapter breaks (A) on the home page (`?chapters=a1|a2|a3`, A as
  shown on 15 Dec); the answered proposals (news layouts, hero timings, legal presentations, introductions) are gone.
- Not changed (the client): both copies of each paper, «Sortierung», the PRS Prime Re Services link, no event card;
  the titles Aktuar CONAC / Actuary CONAC / Actuario CONAC were already in the Studio.
- Checks: `guestcheck.cjs` (the guest area) and `dec15bcheck.cjs` (the two hovers) are new; the accessibility check
  includes the guest area.

**Figma revision of 14 Dec 21:44 – 15 Dec 11:42 UTC**
- Expertise: below *Unsere Kunden* a client's words, large (new components *Zitat* and *Phone Zitat*): «PRS entwickelte
  in Rekordzeit ein hochentwickeltes internes Risikomodell und schulte die Mitarbeitenden von Europa Re in dessen
  Anwendung.», then "Eugene Gurenko, World Bank" (12/18 semibold) and the button to the home page's quotes, which
  moves there from below the introduction's text. The quote stands in the introduction's text column, at most 610 px
  wide, 55/63.25 (iPads and phones 35/44), its words, name and button 40 px apart; 150 px below the introduction's
  text and 120 px above the logos (phones 100 and 90). Studio: *Expertise › Our clients › Quote* and *Quote by* (new;
  left empty, the button follows the text as before); English and Spanish from the same quote on the home page.
- Kept: Eugene Gurenko's name on phones too (the phone frame still names the component's sample, Peter Middelkamp);
  the button's "Kundenstimmen lesen" (refinement A5; the file: "Kundenrezensionen lesen"); the quote on iPads, which
  have no frame.
- Checks: `dec15check.cjs` for the quote; `newscheck.cjs` brought up to the 15 Dec round (a space that does not break
  in dates, reading times and titles, B3; the newest 12 other posts below a post); `dec3check.cjs` and `dec11check.cjs`
  find the button below the quote.
- Fixed: in the three presentations of the legal page (proposals, preview only) a picture's source ("Wikimedia
  Commons" …) linked to its own words instead of the picture's page, as the legal page does.

**The client's message of 15 Dec**
- Refinements (proposed 14 Dec): A1–A6, B1–B7 and C1–C4 are on the site; A7 (José Borrego's LinkedIn icon) stays as
  it was.
  - A1: the home page's news ends with "Alle Beiträge →" (the link that ends every post), to the news page.
  - A2: the curriculum leads back to the PRS Academy ("‹ PRS Academy" above its title).
  - A3: Expertise ends with the enquiry that ends the PRS Academy page (a label, one sentence and "Anfrage stellen", to
    the contact form; Studio: *Expertise › Enquiry*, new).
  - A4: the client quotes take their language's marks, «…» in German and Spanish, "…" in English.
  - A5: buttons name their destination: "Mehr über uns" (the iPad home's introduction), "Expertise ansehen" (the home
    page's services), "Zur Veranstaltung" (event banner), "PRS Academy kennenlernen" (every way to the Academy),
    "Kundenstimmen lesen", "Team kennenlernen"; in English and Spanish ours ("More about us", "View the event", "Meet
    the team" …). Studio: *General settings › Button labels* has *About us* and *Event* (new); *Academy* and *Academy
    (full)* are gone.
  - A6: "Unsere Leistungen" (menu, plural), "2 Min. Lesezeit", the figures' captions with an en dash ("Abb. 1 –
    Simulation"), the event card's link named "Anfrage stellen: …" for screen readers ("Mehr erfahren: …" before).
  - B1: in the old website's posts, a line that ends a sentence ends its paragraph (as the site is built; the texts in
    the Studio stay as they are). B2: titles spread their words evenly over their lines. B3: a space that does not
    break joins a number to its word ("16 Stunden"). B4: buttons in cards side by side share one line. B5: the legal
    texts 640 px wide. B6: the team's filter, the icons on the portraits and the footer's LinkedIn respond to an area
    44 px high on phones. B7: a small arrow after each partner's name (About us).
  - C1: the menu shows the current section in green, and the current page in its list. C2: on phones the event
    banner arrives folded, as its small tab. C3: cards and pictures rise 16 px (32 before), at the same pace. C4: each
    animated figure plays once when it comes into view and rests in its final state.
- Way back: "‹ Aktuelles" on a news post and "‹ PRS Academy" on the curriculum are one component (`BackLink.astro`):
  at the left edge of the page's column, 40 px above the page's first line, 16/24. Three layouts for the post that
  line it up with what follows are on the proposals page (below).
- Hero: the button turns green only under the pointer itself (pointing at the title or text no longer does).
- Header: the person icon of the file (desktop bar after the magnifier, the menu's foot at the left on iPads and
  phones) is on the site (the client: "match my latest Figma designs"); it leads to the team page until PRS says what
  it opens (asked). Checked on iPads in portrait (menu) and landscape (desktop bar; a first tap opens a drop-down,
  a second its page).
- Map (contact): below it only the credits its licences require, © OpenMapTiles and © OpenStreetMap contributors.
- News: the old website's 91 other posts are in the Studio (107 in all), each in the language it was written in
  (Theo's internship post as on the old website: PRS's lines in English, his own account in German), with their
  pictures, YouTube videos (18 posts) and files. Four play the old website's own video
  files (Studio: *Video file*, new: the file and a still picture). Their links to the old website lead to the
  matching pages here in the page's language (a post to its post, people to the team page …); its hashtags stay as
  words. "Weitere Beiträge" under a post: the newest 12 other posts, then "Alle Beiträge →".
- Not changed (the client): the Lehrplan opens with no topic chosen, as in Figma; on the news page "All" shows every
  post; the topic a visitor chooses is the one highlighted.
- Proposals (preview only, `/<lang>/proposals/`): three layouts for a news post, three timings for the hero's texts
  (`?hero=`), three presentations of the legal notice, privacy policy (as reviewed on 12 Dec, two notes added) and
  picture credits, three chapter breaks for the home page (`?chapters=`), and a draft introduction for each of the
  107 posts (`/<lang>/proposals/intros/`; not in the Studio until approved). The 14 Dec refinements' page and its
  pictures are gone.

**Figma revision of 14 Dec, 17:42–21:44 UTC**
- Page introductions (desktop): every page's introduction is 382 px high in the file now (Aktuelles, Expertise and
  PRS Academy were 415, Team 371). One of four lines stands 147 px above what follows (180 before), one of three keeps
  its 180 (Über uns, Lehrplan). The site makes a page's introduction at least 382 px high on desktop, so the next
  section starts at the same height on every page; iPads and phones are unchanged (the file has no frames for them).
- Team: the filter reads "Sortierung" ("Filter" before; English "Sort order", Spanish "Ordenar", ours), its text
  148 px below the introduction's (137 before), the portraits 204 px below it (190), and on desktop and iPads its arrow
  60 px after the text (30; phones keep 30). Its text's box is 16 px high for the "g", so the bar is 57 px (54). iPads
  keep the text 137 px below the introduction's.
- Team: José Borrego "Aktuar CONAC" and Rebeca Juárez "Aktuarin CONAC" ("Aktuar(in), Mitglied des CONAC" before), in
  the Studio; in English "Actuary CONAC", in Spanish "Actuario CONAC" and "Actuaria CONAC" (ours, as "Actuary SAV").
- News page: the upcoming event's card is no longer between the introduction and the posts (the desktop frame; the
  phone frame still has it). It is left out on every screen: the topic chips 147 px below the introduction's text on
  desktop, 180 on iPads, 160 on phones. The event stays on the home, PRS Academy and Lehrplan pages and in the banner.
- Header: "DE" 7 px before its chevron (5 before), in the desktop bar and at the foot of the iPad and phone menu.
- Not applied: the new person icon after the magnifier (desktop bar) and at the left of the menu's foot (phones), as
  the file does not say what it opens (asked); the new frame "Albania: AFSA final phase — PRS Prime Re Solutions", a
  capture of the live English post page.

**The client's answers of 14 Dec, night**
- Shared links: one picture for every page, the proposals' A, the valley beside "Präzise in der Methode" (the first
  hero photo before). It is the Studio's new *General settings › Picture for shared links*, cut to 1200 × 630 with the
  crop tool (empty: the first hero photo). A news post with a main picture keeps its own.
- Titles: the tab's title is also the shared link's and the search result's. Home page "PRS Prime Re Solutions |
  Unabhängige aktuarielle Expertise" (EN "Independent actuarial expertise", ES "Experiencia actuarial independiente";
  the home page's *Page title*, "Aktuarielle Expertise aus Zug" before; shared: "PRS | Prime Re Solutions" before),
  other pages "Über uns | PRS Prime Re Solutions" (" — " before), news posts "World Bank workshop Albania | PRS" (the
  post's title alone when shared before).
- Descriptions: the home page's (*General settings › Description for search engines*, also the contact and legal
  pages') and About's are the client's words. About's is its own: each page with an introduction has a new optional
  *Description for search engines* below its *Page title*; empty, its introduction's text as before. The German and
  Spanish of the new titles and descriptions are ours.
- News: one list, the topic (Unternehmen, Projekte, Forschung & Lehre). Every card shows its post's topic (the old
  blog's categories before: News, Interview, Publikation, Workshop), as the filter and the post's page do. In the
  filter "Alle" is chosen at first and whenever every post shows (the curriculum keeps none chosen, as in the file).
  The Studio's *Categories* field is gone, its values removed from the 7 posts that had them; *Topic* is required and
  among the basics, after the text. Every post keeps its topic. The search finds a post by its topic. "Weitere
  Beiträge" unchanged: every other post, newest first.
- Proposals page: the answered shared links and categories are gone, with their pictures; the refinements remain.

**Figma revision of 14 Dec, 11:04–17:42 UTC**
- Hero: each slide has the file's button 40 px below its text (white, 1 px green outline, 50 px high, 16/24 green
  words), naming the page it opens: "Zur PRS Academy", "Unsere Expertise", "Über PRS" (desktop frame), in English
  "Go to the PRS Academy", "Our expertise", "About PRS" and in Spanish "Ir a la PRS Academy", "Nuestra expertise",
  "Sobre PRS". The words are the slide's own in the Studio (*Home page › Rotating pictures › Button*, new; empty: "Mehr
  erfahren"); *Text links to* is now *Button leads to* ("No link": no button). The button rises with the subtitle. Its
  link reaches over the text, so a click on the title or subtitle opens the page as before, and pointing at the text
  shows the button's hover (green with white words) instead of turning the texts pale green. The circles stay where
  they were; the button's foot is 40 px above them (phones 30), the text's 90 (60) before. The hero is at least
  600 px high on desktops (560 before) and 640 px on iPads (600), so the longer text keeps 50 px or more below the
  bar on narrow screens. The iPad and phone frames show the default "Mehr erfahren"; the site shows each slide's own
  words on every screen.
- Expertise: the cards' lists 16/24 light, indented 24 px (18/27 and 27 px before), desktop and phone.
- Academy: the upcoming event's card 90 px below the section above and 30 px above the quotes (60 and 0 before); the
  enquiry form's introduction 180 px below the quotes (150).
- Lehrplan: the event card 120 px below the courses and directly above the form's introduction (150 and 60 before),
  the introduction 180 px below it (90); on phones the card 30 px above the introduction (0).
- Not applied: two new frames, "PRS Prime Re Solutions — Proposals", captures of the proposals page. The team photos
  and the style guide are unchanged.
- Sync: the committed baseline (`tools/figma-sync/baseline.json.gz`) no longer keeps the file's signed thumbnail link.

**The client's answers of 14 Dec, evening**
- Opening logo: version B of the proposals, at the same length. The square fades in (0.05–0.45 s); the column opens
  in it, its two sides drawing apart from a seam along its middle (0.5–1.3 s); then a soft-edged mask uncovers the
  letters from the left while they stand still (1.3–1.95 s). The logo lifts away at 2.2 s and the screen opens as
  before. The mark is drawn from the logo's own shapes (`Base.astro`; `global.css` "intro").
- Hero: once a slide's picture is whole (on a first visit, once the intro's screen has gone), it stands on its own for
  a second; then its title rises, a touch slower than before (0.8 s; 0.6 before), and its text 0.3 s after it. The
  7 s reading time, which the line around the slide's dot shows, starts once both are in place (8 s from the change
  before), on every slide. A picture still loading after 4 s lets its texts come all the same. The dots are
  unchanged.
- Contact map: version C, OpenStreetMap's own look, simplified and toned down, with the logo's square standing on its
  corner as the marker in the centre. One picture for each size it is shown at (290, 350 and 500 px;
  `src/assets/map/`, WebP, 45–56 KB), drawn once with `tools/map/draw.cjs` (MapLibre; `npm install` in `tools/map`
  first), so nothing is loaded from a map service. Pointed at, it zooms in a little around the office; a click or tap
  opens the office in Google Maps in a new tab, with no banner or label over the map. The credits OpenFreeMap,
  OpenMapTiles and OpenStreetMap stand 20 px below it. The old map (`public/map/zug.svg`, `tools/map/office-map.mjs`)
  is gone.
- Partners: every name links to the website supplied in Figma, PRS Prime Re Brokers and Progressia included
  (Studio: *About us › Partners*).
- News post in layout A ("Classic editorial"; `NewsArticle.astro`, `news/[slug].astro`, `cms/news-html.ts`). In a
  centred column of 823 px, 120 px below the bar (phones 100): the way back, "‹ Aktuelles", to the news page; 40 px
  (30) below it the topic, the date and the reading time; 30 px (20) below them the title (H1; iPads and phones
  35/44); below it the short introduction (H2; iPads and phones 20 px), only when one is written. 80 px (60) below,
  the main picture: across the page's column at 16:9 (phones 3:2) when it is 1200 px wide or more and in landscape,
  otherwise at its own size in the text column, never larger than its file; its caption below it, if it has one.
  80 px (60) below, the text, its paragraphs 40 px apart, with its pictures, galleries, videos and quotations where
  they are placed in it (until now all of a post's pictures came after the text), 60 px from the paragraphs; a
  picture is no taller than 85 % of the screen. A quotation stands under a hairline in the titles' font, with its
  source. A main picture that is also in the text is shown once (7 posts). 80 px (60) below the text, under a
  hairline: "Teilen" with LinkedIn (a new tab), E-Mail and "Link kopieren", which says "Link kopiert" for 2 s, to
  screen readers too; plain links, nothing loaded from LinkedIn (`NewsShare.astro`, `scripts/share.ts`). 120 px (90)
  below, under a hairline, "Weitere Beiträge" and "Alle Beiträge →", then all the other posts, newest first, in the
  row with arrows. No author and no photo credits (the client).
- News cards on the news page and in the rows of posts: the post's short introduction, 20 px below the title, 16/24
  light, three lines at most; until a post has one, the beginning of its first paragraph (the client). The date stays
  40 px or more below it (phones 46.5). The home page's cards are unchanged. A shared post's description is the same
  text, shortened to 160 characters.
- Studio, *News post*: *Short introduction* (new; recommended, one to three sentences, up to 320 characters), a
  caption for the main picture (optional), the *Quotation* block in the text (the words and who said them); *Author*
  is kept but not shown. The Studio's *Preview* tab shows layout A while typing (`scripts/preview.ts`; the crop
  rules shared with the build in `cms/crop.ts`).
- Checks: `newscheck` (layout A, sharing, the other posts, the cards' introduction), `dec2check` (the hero's
  pacing), `dec9dcheck`, `dec11check`, `dec14check` (every partner linked) and `contactcheck` (map C).
- Proposals: the logo, map and news article proposals are gone with their pages, parts, pictures and styles
  (`cms/site.ts` keeps its loader's functions to itself again). The proposals page (`/proposals/`, preview only)
  now answers the evening's two open questions. *Shared links*: the home page, About us and a news post as Google,
  LinkedIn and WhatsApp show them, with the tab's title and the description given to Google, and three candidates
  for the picture to choose from (`components/proposals/LinkPreview.astro`; the pictures, 1200 × 630, in
  `src/assets/proposals/share/`). *Categories and topics*: the two lists with their number of posts, and one post
  (the Skopje workshop) in the news page's filter today, with the three topics, and with the old website's four
  categories. *Refinements*: three versions of small changes to the site, each one step further (A words and links,
  B reading and spacing, recommended, C calm and orientation), every change with where it is, what changes and why,
  and a picture of the place today and as proposed, taken from the site at twice its size in the language where it
  shows (`src/assets/proposals/refine/`, WebP); the labels listed as today → proposed, the cards' rise played at
  32 and 16 px.

**The client's requests of 14 Dec**
- Shared links (01): every page's picture is now the first hero slide's desktop photo, cut to 1200 × 630 within its
  crop around its focus point (not stretched), as JPEG; a news post with a main picture keeps that one. The old
  preview picture (`public/og.jpg`) is gone. The home page's title in a preview is *PRS | Prime Re Solutions* in every
  language, without the tagline; the description is unchanged. The same title, description and picture are given to
  X/Twitter (`twitter:title`, `twitter:description`, `twitter:image`), and the picture's size and type are stated.
  The tab title and search results keep the tagline (a question to the client). The Studio's notes on the rotating
  pictures and a post's main picture say so.
- Hero (02.2): the first slide's photo no longer waits on its colour. It fades in at once, over 1.2 s and quick at
  first, so the colour shows only briefly through the fade: on a first visit as the intro's screen starts to open
  (it is half in 0.2 s later, nearly whole as the screen has opened), otherwise together with the title. Until now it
  came 0.7 s after the texts, over 1.6 s. A change already brought each slide with its photo over the one before;
  the check now makes sure no colour shows first. The texts' timing, the 8 s per slide, the circles and the crops are
  unchanged.
- Partners (04.1): a name with a website opens it in a new tab, with the links set in Figma: PRS Prime Re Services,
  PRS Capital Solutions, Abelica Global, CSF computer solutions facility and Trewitax. At rest the names look as
  before (same font, colour and lines, no underline); under the pointer they turn the site's green (#5E8A68), and the
  keyboard shows the green focus ring. Each link is as high as its line (27 px), so a finger finds it. Two names stay
  without a link until the client confirms theirs: Figma links *PRS Prime Re Brokers* to prs-brokers.com, which shows
  Wix's "domain not connected" page, and *Progressia* to abelicaglobal.com, Abelica Global's site. The Studio's
  *About us › Partners* now holds each partner's name and website (the names unchanged); the links can be changed
  there.
- Search (05.1): every text in the palette is in Suisse Intl. The ↵ of the keys at its foot came from a system font
  (Suisse Intl has no such character), and the font's ↑ and ↓ sat high in their keys. All three are now drawn, 1 px
  lines like the site's other icons, centred in their keys (21 px, 20 before, so the lines stay sharp on every screen).
  *Esc* and the words beside the keys are centred on them and share one line. Its behaviour is unchanged.
- Checks: `dec2check` (the photo's start and speed with and without the intro, and on a change); `dec14check` (the
  previews' titles and pictures, the partner links at rest, under the pointer, with the keyboard and on a phone, the
  search's fonts and keys).
- Proposals, before anything is changed on the site: a page for the client to compare them, `/<lang>/proposals/`,
  built on the preview only (with `PUBLIC_NOINDEX`; not for search engines, linked from nowhere).
  - Opening logo (02.1): versions A (the column grows out of the square's centre, then the wordmark fades in), B (the
    square parts along the column, then a soft mask uncovers the wordmark from the left) and C (the column grows while
    the wordmark fades in, both complete together), each in a frame with a Replay button and on the home page as a
    first visit shows it (`/<lang>/proposals/logo/a/` etc., with a bar to switch between them). The logo's own shapes
    (`public/brand/prs-logo.svg`); the square's two sides and the column are drawn from its geometry, the wordmark is
    the file itself. The intro on the site is unchanged.
  - Contact map (03.1): versions A (a design of our own in the site's colours: grey land, white streets, the lake
    light blue, parks soft green, the names in Suisse Intl), B (CARTO's Positron, drawn from the free data) and C
    (OpenStreetMap's own look, simplified and toned down). The same place in each, centred on the address point of
    Raingässli 1, with the same marker: the logo's square on its corner, in the logo's blue with a white edge. Each is
    a picture, drawn once from OpenStreetMap data with MapLibre at the three widths it is shown at (290, 350 and
    500 px; `src/assets/proposals/map/`, WebP, 20–55 KB), so nothing is loaded from a map service. On the contact page
    as today's map is, with the credits its data and design require (`/<lang>/proposals/map/a/` etc.). The overview
    sets out each version's data, licences and costs, and those of a map that can be dragged and zoomed.
  - News article (06.1): versions A (classic editorial), B (architectural grid) and C (image-led) of one post from the
    Studio, the World Bank workshop in Albania (March 2024): its text, its main photograph and the two other pictures
    of its gallery, placed in the text, and one of its sentences shown as a quotation (`src/lib/proposal-news.ts`,
    `components/proposals/News*.astro`; `cms/site.ts` now exports the loader's picture functions it uses, unchanged).
    Each with the photograph as published, small (as if its file were 640 px wide) and without one
    (`/<lang>/proposals/news/a/`, `…/a/small/`, `…/a/none/`, with a bar to switch). Sharing: LinkedIn, e-mail and
    copy link, plain links with no plug-in (copying says so for 2 s, also to screen readers). The overview adds a plan
    of each page and the fields the Studio needs whichever version is chosen.
  - A production build leaves all of this out, except the map pictures (about 310 KB), which are copied into it,
    unlinked, until `src/assets/proposals/` is removed with the proposals.

**Figma revision of 13 Dec 20:28 – 14 Dec 11:04 UTC**
- Menu, *Über uns*: *Unsere Partner* is now the last of its three links (Unser Team, Aktuelles, Unsere Partner), in
  the desktop drop-down and in the menu of iPads and phones, whose frame now shows it too (on the site it already was,
  second). The same in English and Spanish.
- Checks: `dec11check` (the order in both menus).

**Figma revision of 13 Dec, 17:47–20:28 UTC**
- Only the desktop *Lehrplan* frame's export setting changed (PNG at 6× instead of 3×), which concerns images
  exported from Figma, not the page; the site stays as it is. No team photos changed.

**Figma revision of 13 Dec, 16:03–17:47 UTC, and two changes of the one before**
- Hero (*Scroll Circles*): three circles of 7 px, 10 px apart, the current slide's white, the other two white rings
  (the current one was a white dot of 10 px; half-transparent from 11:35 to 16:03 UTC). The row stays 60 px above
  the hero's foot (phones 30), and the text 90 px above the row (phones 60), so the text sits 3 px lower. The thin
  line that closes around the current circle keeps its 3 px gap, so it is 15 px across now (18 before). The row is
  centred so that the 1 px rings fall on whole pixels; on screens of one pixel per point they had blurred.
- Hero text (part of the 15:20–16:03 UTC revision, missed in its update): the subtitle's shadow as in the file on
  every device, black, 1 px down and right, blurred 1 px (in the text colour and not blurred before; iPads 1.45 px
  from an early frame). The same revision had made the current circle solid white again.
- The sync's comparison now also lists the look of each layer (fills, strokes, shadows, corners, opacity) and layers
  added or removed (`figprops.py`), which is how those two had gone unseen.
- Checks: `dec11check` (the circles, the text's place and its shadow); a close-up of the circles at one pixel per
  point, before and after.

**Figma revision of 13 Dec, 15:20–16:03 UTC**
- Home, desktop (*Zahlen*): *gegründet in Zug* in B5 16/24 regular like the other two labels (12/18 semibold
  before); the three figures now line up, and the band is 6 px shorter (274 px). iPads and phones had it so already.
- Checks: the figures' labels compared with the frame (`audit`); the full set as usual.

**Figma revision of 12 Dec 21:48 – 13 Dec 11:35 UTC**
- Hero (*Scroll Circles*): the current slide's circle half-transparent white without its line (solid white before),
  on desktop, iPad and phone; the other two stay white rings, and the thin line that closes around the current one
  over the slide's time is unchanged.
- An empty text layer in the button of *Kontakt* and *Lehrplan* (desktop and phone) changed its weight; it shows
  nothing, so the pages stay as they are.
- Checks: `dec11check` (the current circle's new fill).

**Studio: one language at a time (the client, 13 Dec)**
- A page's texts no longer list German, English and Spanish under each other: *German*, *English*, *Spanish* and
  *All* in the bar at the top of each page with texts choose the language its form shows (on phones one *DE* button
  that opens them). *All* shows the three as before. The choice is remembered in the browser; the content is unchanged.
- Each text keeps its name, description and messages in every language (a missing German text, a missing English or
  Spanish one). Pictures, dates and links show in every language; news posts, written in one language, have no switch.
- Lists follow the choice too (after a first check, where the rotating pictures still showed German titles): the
  pictures, figures, paintings, cards, team roles, quotes, topics, offices and bullet points are named in the chosen
  language, with the German where a text is empty, and so is the line above an opened item.
- Should a Sanity update ever drop the place in the bar (an API Sanity marks as unstable), the forms show all three
  languages again.
- Checks: the local Studio and its build on Sanity 6.28.2, the version the deployed Studio runs; desktop, iPad and
  phone; changes typed in the tests were answered locally, nothing reached Sanity.

**Client feedback and answers of 12 Dec, night, and the Figma revision of 12 Dec, 20:49–21:48 UTC**
- Hero: the first slide's title and text come first, then its picture fades in behind them (1.6 s); on a first visit
  they start as the intro's screen opens. Changes are smoother: the next slide fades in over the one before (1.6 s,
  eased), its title 1.3 s and its text 1.5 s after the change; still 8 s a slide. A thin white line closes clockwise
  around the current circle over the slide's time; a pressed circle or a swipe starts it afresh, pointing at the hero
  holds it.
- Figures: the first proposal again: each counts up from 0 (the year from 15 below it), slowing into place (2.4 s),
  over the finished figure, so nothing shifts. *gegründet in Zug* 12/18 on desktop, as in the file.
- Intro: the logo's three columns again, the middle one drawing the outer two through its negative space; the rest of
  the loading screen as before.
- Logo: the letters set from the client's font (Berthold Akzidenz Grotesk Medium) as outlines, with its kerning.
- Enquiry form: sent straight to the PRS address through FormSubmit, free and without an e-mail program; the answer
  shows on the page, and if sending fails the address is offered. The e-mail-program fallback and its texts are gone.
- File (20:49–21:48 UTC): the home page's four section titles 80 px above and 60 below on iPads and phones (60 / 40
  before); on the Academy page the topics 30 px above the event card's section (150 before), nothing below the card.
- Contact: the phone map was already exactly as *Phone Kontakt*; unchanged.
- Studio: the Rembrandt's English and Spanish titles back to the client's wording (without *(detail)*); the German
  credits stay as in the file.
- Checks: `formcheck` (new; FormSubmit's answers are simulated, nothing is sent); `dec2check` (the hero and its line),
  `motioncheck` (the count), `dec9check`, `dec9dcheck` and `dec11check` (the new spacing).

**Client answers of 12 Dec, evening, and the Figma revision of 12 Dec, 12:48–20:49 UTC**
- Logo: the client's SVG in the bar and on the intro screen (`public/brand/prs-logo.svg`; the PNGs are gone), sharp
  at every size. Its letters were live text in a font browsers don't have, so they are traced from the original. No
  ring or box around it, not on focus either (the back-to-top button hands the focus to it, which phones showed with
  the green ring), and no grey flash on a tap.
- Figures: the labels B5 16/24 on every device (the file and the client; 18/27 before).
- Legal page 1:1 with the file: the imprint and the privacy policy are the current website's text, with its rows and
  links, in the Studio for all three languages; the generated head-office row and the placeholder are gone. Each
  painting's source (Wikimedia Commons, The Met, Städel) links to the page its picture comes from (Studio: new field
  *Link to the picture's source*). The company number stays on one line, the register link's address untouched.
- Photos: the two home page photos show their title bottom left when pointed at (on phones and iPads when touched),
  as the paintings do (Studio: the field is now *Photo title*); the heroes don't.
- Contact: the map without its pin; it and the address still open Google Maps.
- Testimonials: Mariano Villamor's quote in the file's wording.
- Studio content: the *Über uns* story painting cropped as in the file; the Rembrandt "(Ausschnitt)"; Vermeer's *Der
  Geograf* spelled as the Städel does.
- Unchanged on the site: Lehrplan cards as high as their text (now so in the file, and confirmed by the client); chips
  10 px apart (now everywhere in the file).
- Checks: `gaps` reads the labels' new class; `contactcheck` expects the map without a pin.

**Client answers of 12 Dec: event banner, dates, motion, sliders, news posts, drawings**
- Event banner: it comes in open as the visitor starts scrolling. Its cross (or Escape) removes it on every page and
  the site remembers that for this event; on PRS Academy it folds to the small tab instead and stays. The tab's dates in short
  (*27 Nov – 07 Dez*). Once the event is over, the banner and the event's cards go and the home page's *Aktuelles*
  shows the newest posts instead, as a row without pictures (`NewsRow.astro`).
- Dates everywhere as *07 Dezember 2026*, without periods (cards, posts, event).
- Header: the *Ctrl K* / *⌘ K* hint and shortcut are gone (the magnifier opens the search). News posts: the scrolling
  *minutes left* label is gone; the reading time under the title stays.
- Heroes (the client's timings): the first slide's texts are there at once and its picture fades in (0.5 s); on the
  second and third the picture fades in over 1.25 s, the title comes 1.2 s after the change and the text 1.4 s, each
  fading in while it rises 15 px (0.5 s).
- Scrolling: section titles and introductions stand still. Cards come in one by one, 250 ms apart (1 s fade, 1.3 s
  rise), and none waits more than a second for its turn after a fast scroll; photographs beside texts rise once
  loaded; the figures count up more slowly (2.4 s).
- Sliders (testimonials, the other posts under a post, the home page's posts): they stop at their ends instead of
  coming round. Each arrow moves the row by one card; one that cannot move it is white with a green chevron. The rows
  can also be swiped or scrolled. The testimonials stand as separate cards.
- Curriculum: the topic a link leads to is outlined 1 px in PRS green (0.6 px ink at rest); its title stays ink.
- Contact: each office's address opens it in Google Maps.
- News posts for LinkedIn: a shared post shows its title and picture (1200 × 627), or the PRS picture when the post has
  none; the page says it is an article and when it was published. Studio: a post's fields in the order they are
  filled in, the rarely used ones under *More*.
- Drawings: the five picture slots without a picture (Expertise's three, PRS Academy's Workshop and Seminar) each show
  a moving drawing that fits their title; the two Academy drawings are new (a curve fitted to data, groups found in a
  cloud of points). Their labels are now in the site's fonts (Suisse 12 px, ink, sentence case), as is the tag
  *Abb. 1 — …*. They give way to a picture once one is set in the Studio.
- Checks: `dec4`, `dec9`, `dec9b`, `dec9d`, `dec11`, `newscheck`, `motioncheck` and `a11ycheck` expect the new banner,
  sliders, motion and search.

**Review of 12 Dec: every page 1:1 with its Figma frames**
- Contact (the client: "keep it 1:1 how I designed it"; Figma "Kontakt", "Phone Kontakt"): the form as in the file,
  first and last name, e-mail *, company, message *, the consent box and *Nachricht senden*; the topic choice with
  its services, curriculum topics and participants is gone (an "anfragen" button still fills in the subject). The
  address 18/27 light; the map in the file's picture box without its frame, the *In Google Maps öffnen* pill and the
  spreading ring; the credit 12/18 in black, not underlined; the message box without a handle.
- Send button (the client, 3 Dec): it looks like every other button and fills green under the pointer only once the
  fields with * and the consent box are filled (grey until then before).
- Lines take no room, as in Figma: what follows a hairline starts at its top (cards, the event card's text, the
  offices band, the phone footer, the curriculum list, whose rows are now 58 px apart).
- Curriculum cards are as high as their own text, at the top of their row (as high as the row's tallest before).
- Chips (news, curriculum): none chosen at first, as in the file; a second press on the chosen one shows all again.
  Phones: two on a row, 10 px apart (`FilterChips.astro`).
- Lists: the font's own dot, centred in the indent, as the file draws it (the browser's larger disc before):
  Expertise, news posts, legal page.
- News post: the blank line under the title as in the file, so the head is 76 px high and the text starts where it
  does there (2.7 px lower on phones before).
- Legal page: only the e-mail address underlined.
- Checks: `dec4check.cjs` and `newscheck.cjs` expect the file's values (offices band, post head), the others the new
  form and chips; new `checks/audit.cjs` with `figaudit.py` compares each page with its frame text by text.
- Kept on purpose (README, *Where the design was open or inconsistent*): hyphenation makes some texts a line shorter
  than in the file; curriculum rows 60 px apart as the file's grid (its cards are drawn shorter than their text);
  Figma rounds text boxes to whole pixels (up to about 2 px over a block of several texts).

**Revision of 12 Dec (Figma 10:45–12:48 UTC): news page and posts, chips, curriculum bar, credits**
- News page (Figma "Aktuelles", "Phone Aktuelles"): the introduction's text in place of the red placeholder (Studio:
  News page), then the upcoming event's card as on the home page (while it is on), 120 px above the topic chips
  (phones 100); the chips without the number of posts.
- News posts (Figma "Aktuelles Bericht" and its phone frame): the big centred title is gone. On the left of the text,
  as a page introduction's label, the title (18/27), a blank line, the date as the cards show it (*08 Juni 2026*) and
  the reading time (*1 Min Lesezeit*, without a period, as in the file), 120 px below the bar (phones 100, the text
  40 px below the reading time); the pictures 150 px below the text (phones 140).
- Chips (Figma "Small Button"): 40 px high, 12/18, green on white with a green hairline, the chosen one green; on
  every screen they go on to a new row where the line ends (phones scrolled them sideways before). The contact
  form's choices take the same look.
- Curriculum (Figma "Lehrplan", "Phone Lehrplan", "Phone Liste Lehrplan"): the chips on the left of the bar, *Raster*
  and *Liste* (16/24, the chosen one green; *Kacheln* before) on the right, level with their first row; phones: the
  switch 40 px below the chips. The list: the facts in columns from 1055 px, a caret instead of the arrow (green when
  pointed at); phones: the title above the facts and their separators, the caret on the right.
- PRS Academy: the curriculum's text (a red placeholder before; Studio: PRS Academy › Curriculum); the topics'
  numbers 12/18, centred on their titles.
- Legal page: the photographer's name links to their page, and a new *Design* row credits G&SH for the web design and
  visual identity, linked as in the file (Studio: General settings › Credits).
- Team: the filter's bar 40 px above the portraits (30 before), so the portraits sit 10 px lower, as in the file.
- New English and Spanish texts (news introduction, curriculum, design credit) are translated from the file's German,
  to be checked by PRS.
- Kept on purpose: the file's event card is 18.5 px taller because its placeholder event has longer texts (the card
  grows with the event); on phones a post's text starts 2.7 px lower than in the file, which measures the 12/18
  reading time with the 18/27 title's trim (the site keeps the real baseline); the chips are about 1.6 px narrower
  (text rendering), and *Alle* is shown chosen (the file shows none); the curriculum's introduction takes five lines
  on phones (six in the file) because the site hyphenates long words; the event banner component only grew on the
  canvas (313 → 331 px), its contents are unchanged.

**Revision of 11 Dec, evening (Figma 17:19–21:44 UTC): legal page, contact page, partners, Academy quotes**
- Legal page (new Figma "Impressum, Datenschutz, Bildnachweis" and its phone frame): three sections, each a centred
  title (55 px, 180 px above its first row; iPads and phones 26 px, 140) over rows of a label (18/27) and its text
  (16/24 light) 60 px apart; phones: the text 40 px under its label. Imprint: the head office (company, address,
  *Telefon*, *E-Mail*), then *Verwaltungsrat*, *Geschäftsleitung* and *Handelsregister* (Studio: Imprint & privacy;
  each subheading there starts a row). Picture credits: *Fotografie* (the photographer and, new, what the photos
  show) and *Kunstwerke*, every painting by painter with its new credit line (Studio: each painting's *Image credit*,
  which replaces *Collection / museum*).
- Kept on purpose: the file's privacy text is the old site's policy and describes things this site does not do
  (Visitor Analytics cookies, comments and likes, Gravatar, an events app, Mailchimp; it also says no third party
  handles the contact form), so *Datenschutz* keeps its note until PRS provides the current text. The file's
  English imprint wording is translated for the German and Spanish pages (to be checked by PRS, as the English and
  Spanish credit lines).
- Contact (Figma "Map"): the page opens with the head office's lines and e-mail next to the map (290 px each, 30
  apart; the map 290 × 205 with its OpenStreetMap credit 12/18 below); iPads and phones: one below the other, 60 / 90
  px apart. The form below (#anfrage): 16/24 text in boxes with 4 px corners (the tick box too), the message's name
  22 px below its top; phones: one box per row, 40 px apart. The file's map picture is an empty placeholder, so the
  site keeps its own map (now one file).
- About: *Unsere Partner*, the seven partner companies one per line (18/27 light), 180 px below the cards (phones
  120), and a link to it in the menu's *Über uns* group (Studio: About us › Partners).
- PRS Academy: its own three client quotes on every screen (the home page's placeholders in red on desktop only
  before), who said it in semibold and the occasion below it (Studio: PRS Academy › Quotes; English and Spanish
  translated, to be checked by PRS), 90 px below the event card (phones 100).
- Quotes: the name 30 px below the quote (40 before); the person in semibold, the rest of the line regular.
- Titles: 55 px with a 115 % line height (125 % before), also the figures and the post titles; iPads: the
  text-with-photo sections' titles 35/44 and texts 18 px, as on phones. The 12/18 semibold labels and dates are no
  longer trimmed; on phones the news card keeps its letters where they were.
- Every page's last section 120 px above the offices band (phones 90, the team page's 110). Offices band: a blank
  line between the head office's address and its phone; its links turn green on hover.
- Kept on purpose: the figures' labels stay 18 px regular (*gegründet in Zug* is 12/18 in the file); the buttons'
  weight (it changes from frame to frame); the phone contact address in the text colour (red in the file) and the
  map credit 12/18 (18/27 on the phone frame) with its link underlined; the phone event card grows with its texts
  (the file's fixed 414 px card overflows its padding); the phone legal page ends 60 px above the offices band, as
  in its frame.

**Revision of 11 Dec (Figma 09:20–15:23 UTC): quotes on iPads and phones, the new phone menu**
- Home, iPads and phones (Figma "iPad Testimonials", "Phone Testimonials"): the client quotes now sit between *Unsere
  Kunden* and the logos, 40 px above and below them: two side by side on iPads (342 px, 30 apart), one on phones, with
  the green arrows; a swipe turns them too (as the hero). The Academy page keeps its quotes on desktop only, as its
  phone frame has none.
- Expertise: *Kundenrezensionen lesen* now on phones (and iPads) too, 40 px below the text.
- Menu of iPads and phones (Figma "Phone Drop-down"): *Expertise* and *Über uns* (18/27, leading to their pages) 20 px
  apart, each with a chevron 30 px after it that shows its links 20 px below and 20 px in (16/24; PRS Academy's
  behind their own chevron, 30 px further in); no hairlines under the titles any more. 30 px below them, between two
  hairlines across the screen, the language (globe, *DE*, chevron: the three languages unroll below it, the current
  one green) and *Kontakt* at the other end. Everything is closed whenever the menu opens. iPads (no frame) follow
  the phone frame, in line with the bar's logo (30 px).
- The bar's line is a full 1 px in the text colour on every screen (0.6 px before).
- Hero circles (Figma "Scroll Circles"): the current picture a white dot of 10 px, the others white rings of 7 px
  (8 px green and white circles before); still 10 px apart, 60 px above the bottom (phones 30); the text 2 px higher.
- News post: the arrows under the other posts green with a white chevron (the outlined ones before), 15 px apart on
  phones too; the one that cannot move at either end stays grey. Phones: a card's title 30 px below its kind (20);
  the card 10 px taller, so the date stays 51 px below the title.
- About: the news card's Erasmus painting is the file's sharper reproduction (3384 × 4096; Sanity, with the file's
  crop). The home pictures the file swapped are the same photographs as before (unchanged).

**Revision of 10 Dec, late evening (Figma 20:40–22:17 UTC, and the client's new event banner)**
- Event tab: it opens into the file's smaller *Event Banner* (the client: "I liked the option when it unfolded! I
  just made it smaller now"): 314 px wide (351 before), the label and a cross 20 px from the top, a hairline across
  it 20 px below them, then the date, the title and *Mehr erfahren*, 30 / 40 / 40 px apart (the title 30 before),
  30 px above the bottom, 20 px from the sides; the file's softer shadow. Folded, it is still the tab with the green
  dot, the label and the chevron; the chevron turns into the cross as it opens.
- News cards (Figma "Aktuelles"): the picture across the top, edge to edge; below it, 30 px in (phones 20), the post's
  kind (12/18 semibold; the file has "News" on every card), the title 30 px below it (phones 20) and the date 30 px
  above the bottom edge, at least 217 px below the picture (phones 51 px below the title); the cards 528 px tall with
  titles up to three lines. Rows 60 px apart (phones 40), the last 60 px above the offices band (phones 80; 90 and
  100 before).
- Dates on the cards and in the search results without the period: "07 Dezember 2026"; a post's own date keeps it,
  as in the file.
- News post: the row of other posts 180 px below the photos (120 before; phones 120); the file shows one row of three
  again (two rows from 11:00 UTC), as the site has. Phones: the title 100 px below the bar (40 before), the date
  140 px below it (120), the photos 80 px below the text (120), the arrows 40 px below the posts (60).
- Phones, PRS Academy and Lehrplan, whose frames now hold the event card: the card 100 px below the topics and
  120 px above the enquiry (140 / 160 and 100 / 160 before).
- Studio: a post's *Categories* note says that the first one other than News labels its card.

**Revision of 10 Dec, evening (Figma 13:41–20:40 UTC, and the client's messages): header, cards, paintings**
- Header: the bar 60 px high on every size (50 before). Desktop: *Expertise* and *Über uns* each open a small white
  box under the bar, framed in the text colour, its links 16/24, 20 px apart and in line with the section's name (the
  client's drop-downs, after an AI's language menu; a panel across the window with the section's title and
  *Übersicht* before); the language opens the same kind of box with *Deutsch*, *English*, *Español*, the current one
  green. *PRS Academy* is followed by a chevron, and only a click on it shows its three links (*PRS Academy
  kennenlernen*, *Lehrplan*, *Kommende Veranstaltung* while there is an event); they are hidden otherwise, and folded
  again when the box or menu closes.
- iPads and phones: the bar holds the magnifier and the menu, 20 px apart (iPads had DE EN ES, phones the language
  menu). The menu opens under the bar (Figma "Phone Drop-down"; the sheet from the bottom of proposal 2.2.5 is gone):
  each section's title (18/27, leading to its page) over a hairline, its links 30 px below it, 20 px apart, PRS
  Academy's behind the same chevron, 30 px in. It ends with the three languages, which the file no longer shows on
  iPads and phones; *Kontakt* is no longer in it, as in the file.
- Labels and dates (12/18 semibold; 14/21 before): the event's, the news cards' dates, the curriculum cards' row, the
  quotes' names.
- Figures: no hairline between a figure and its label (it came with proposal 3.1.1); the digits still roll.
- Section titles (Figma "Titel"): 60 / 40 px on iPads and phones (60 / 20 and 40 / 20 before).
- Curriculum cards: the title, the text and the row *Format | Hours* 40 px apart, the row at the bottom of the card
  (it stood 20 px under the title), its parts 5 px apart.
- Event (Figma "Kommende Veranstaltung"): a white card in the hairline frame, without shadow, 396 px wide (iPad 342,
  phones the column): its label, a hairline across the card, then the format, the title, the text and the date,
  30 px apart (phones 40). No picture, facts or button: the whole card opens the enquiry. On the home page it stands
  alone under *Aktuelles* (the row of the event and two news posts of proposal A2.1 is gone), and on PRS Academy and
  Lehrplan. Studio: the event has a *Format* (Workshop, Seminar …); its picture and key facts are no longer used.
- Testimonials: the arrows green, as in the file; they turn the quotes round and round, so they also move the three
  that fit on a desktop screen.
- Paintings: the home page's cards of *So arbeiten wir* show paintings with their captions (title, artist, year,
  museum on hover, or on a tap on touch screens), set on the home page in the Studio: Quentin Massys, *The Moneylender
  and His Wife*, and Pieter Bruegel the Elder, *Children's Games* (1560, Kunsthistorisches Museum, Wien), which also
  replaces Jordaens on the Expertise page's right card. *Über uns*: Vermeer, *The Art of Painting* (c. 1666–1668,
  Kunsthistorisches Museum, Wien) and Rembrandt, *Self Portrait at the Age of 34* (1640, The National Gallery, London),
  Bruegel's *The Harvesters* in a new file. Figma keeps no file names, so the paintings are named in the Studio.
- Pictures from the file in Sanity with its crops: the hero (the phone's picture a mountain glacier), *Genau in der
  Methode* (the iPad's portrait crop from the same photo), *Für alle, die Risiken tragen* (the iPad's portrait a
  crevassed glacier).
- Not applied yet (being edited in the file): the new news card (picture on top, date at the bottom), the dates
  without a full stop, and the event pop-up with a cross (*Event Banner*), which would replace the folded tab.
- Checks: `menucheck.cjs` rewritten for the boxes, the chevron and the new menu; `dec3`, `dec4`, `dec9`, `dec9b`,
  `dec9d`, `dec10`, `a11y`, `motion`, `review3` and `gaps` follow the new header, cards and figures.

**The client's review of 10 Dec, afternoon: motion, header, news cards, map**
- Hero: on arrival, the first slide's title and text are there at once on the slide's colour, and its picture
  appears on that colour right after (1.6 s). Each next slide comes in as its colour over the one before (0.9 s), its
  picture appears on it, then its title rises into place and its text follows 150 ms later (before: the picture
  faded in over the old one and settled from 105 %, then the title rose from behind its frame and the text came
  1.5 s later).
- Figures (home, Academy): each digit rolls up from 0 into place, like a counter (proposal M3), and the hairline under
  each figure stays still (it drew from the left while the figures counted up, and they counted again when pointed
  at). Screen readers read the figure all along; it is plain text again when the digits stop.
- Lines next to titles never move: in the card rows of the home and Expertise pages the hairline is there from the
  start and the card's texts fade in (the hairline drew first before).
- Pictures: none zooms inside its frame any more (they settled from 105 % as they came on screen). The home page's two
  big photos and a news post's picture rise 32 px into place as a whole once loaded; pictures in cards come with their
  card; portraits and the Academy's pictures are simply there.
- Home page: the big titles rise 16 px into place, softly, once wholly on screen.
- Header: no line under the bar (it filled with green as the page was read); a news post keeps its minutes-left label.
- Cards that open a page (news, event, curriculum): pointed at or reached with the keyboard, a card only lifts 4 px:
  no deeper shadow, no zoom, the title stays dark. The Lehrplan list keeps its green title and moving arrow.
- Cards rising in (news, About us, curriculum): slower and smoother, still one after another (0.9 s fade, 1.2 s rise
  over 32 px, 150 ms apart; were 0.6 s, 24 px, 80 ms). A row that arrives while the one above is still coming in
  follows it instead of starting with it.
- Contact map: the lake in blue (#c4dbea; was the pale green #dbe6de).
- Checks: `motioncheck.cjs` follows the new motion (lines still, the figures' roll, titles and pictures rising, the
  slower cards of *Über uns*, the lift alone) and also scrolls through the Academy page and a news post;
  `review3check.cjs` and `dec2check.cjs` the hero; `dec9dcheck.cjs` the news cards' hover; `dec7check.cjs` lets the
  home photos arrive before measuring how they move with the scrolling; `filtercheck.cjs` saves its screenshots only
  when given a folder.

**Revision of 10 Dec, midday (11:00–13:41 UTC): pictures**
- Every picture on the site checked against the file: all are the file's own files (same SHA-1) except one.
  Expertise, *Shared Expertise*: Jacob Jordaens, *The Feast of the Bean King* (c. 1640–1645, Kunsthistorisches
  Museum, Wien; 3840 × 3095 px), in place of Jan Steen, *As the Old Sing, So Pipe the Young* (1207 × 1000 px), in
  Sanity with the file's crop and its caption in the three languages from the museum's pages (German *Fest des
  Bohnenkönigs*; the Spanish *La fiesta del rey de la haba* translates it).
- Home, *Unsere Arbeitsweise*: the two cards show the two paintings of the Expertise cards (Massys with the file's
  crop, Jordaens filling the box), as the desktop home frame now does, each described by its caption; the line
  drawings of cylinders stand in again if the pictures are removed in the Studio. The iPad and phone home frames
  still have grey boxes there; the site shows the same pictures at every size.
- Not changed: the file's credits frame still names Jan Steen (the site's credits list the paintings it shows).
- Checks: `motioncheck.cjs` checks the drawings of *Unsere Arbeitsweise* only where a card has no picture, and
  otherwise that both cards show their described pictures.

**Revision of 10 Dec, morning (10:16–11:00 UTC): news cards, a painting, larger photo files**
- News cards (the news page, the row under a post, the home page's news with the event's card): the title first,
  the date 20 px below it (the event: *Kommende Veranstaltung* and its dates), the picture 40 px below that; 30 px
  from the top and bottom edges (40 before, phones 30), 20 px from the sides. No shadow any more, only the 0.6 px line
  (0 5 30 before, phones 0 5 20); pointed at, a card still lifts with its shadow. Side by side, the pictures of a row
  stay on one line: where a title takes more lines, the other cards keep the room above their picture (the file's
  titles all take one).
- About (*Eigentum & Unabhängigkeit*) and Expertise (*Practical Expertise*): Quentin Massys, *The Moneylender and His
  Wife* (1514, Musée du Louvre, Paris), in Sanity with its caption in the three languages and the file's crops (were
  Holbein, *The Merchant Georg Gisze*, and Palamedesz, *A Merry Company in an Interior*). The picture credits name a
  painting once where it hangs on two pages. *Unser Team*: the Harvesters' crop 5 px lower, as in the file.
- Hero (all three pictures), *Genau in der Methode* and *Für alle, die Risiken tragen*: the file's larger copies of
  the same photos (up to 4096 px; about 1500–1900 px before) replace them in Sanity with the same crops, sharper on
  large and high-resolution screens. The iPad crop of *Genau in der Methode* 5 px further right, as in the file.
- Not followed on purpose: the post's row of other posts, which shows two rows of three in the file since its cards
  were rebuilt (README, design notes); the cards' 396 px in the file (the column 96 px from the sides, 95 before),
  as the site's content column stays 95 px from the sides (cards 396.7 px). The phone *Über uns* frame now shows the
  paintings the site already had; the phone home still has the smaller copy of the crevasse photo (same crop).
- Checks: `newscheck.cjs` and `dec9dcheck.cjs` follow the new cards, `dec3check.cjs` the larger photo files;
  `review3check.cjs` lets the contact page settle before pointing at the form's button (it read the colour
  mid-fade now and then).

**10 Dec: second round of picks from the proposals page** (README, *Design*, *Content*, *Visitor numbers*)
- Hero as on swissre.com/institute: the new picture fades in over the old one, then its title rises as one block and
  its text follows (1.2.1). The first slide arrives the same way (its picture settles, then its title rises, after
  the logo intro on a first visit) instead of being there at once.
- Header: the bar stays at the top of the window (the client). Its hairline fills with green as the page is read
  (2.3.1); on a news post a label under it gives the minutes left while scrolling (5.2.1), and the reading time
  stands under the date.
- Search as a palette in the middle of the screen, in the elements of the Figma search, also with Ctrl K / ⌘ K
  (2.1.1). Phones: the menu rises from the bottom as a sheet; each section opens with a tap on its name (the current
  page's is open), *Kontakt* ends the list, the handle or a drag down closes it (2.2.5).
- Motion: the figures count up while a hairline draws under each, and count again when pointed at (3.1.1); pictures
  settle as they reach the screen (fade in, 105 % → 100 %); the arrows of the curriculum list, the menu's *Übersicht*
  and the map move on when pointed at (6.1.6); after a change of page the heading and first lines rise into place
  (2.4.2).
- Lists: topic chips on the curriculum (the areas) and the news page (the posts' topics), the cards gliding to their
  places (4.1.2, 5.1.5); the team's portraits glide when sorted (4.4.5). Studio: new fields *Area* (curriculum topics)
  and *Topic* (news), filled in for the existing entries (to be checked: the areas are a first assignment).
- Contact: the form asks first what the enquiry is about (*Expertise*, *PRS Academy*, *Etwas anderes*) and then only
  what that choice needs; a link from an Academy page chooses PRS Academy and its topic (5.4.3). Beside it (below it
  on iPads and phones), a drawing of the streets around the Zug office from OpenStreetMap data; a click opens Google
  Maps (nothing is loaded from Google before).
- Speed: pages start loading when a link is pointed at (7.1.1); pictures also as AVIF, a third lighter (7.1.2).
- Pictures: *Image description* or *Only decorates* for the pictures that carry meaning, with a warning in the Studio
  while neither is set (7.3.4); every picture on the site has an alt text (empty where it only decorates).
- Studio: news posts have a *Preview* tab, at a phone's, an iPad's or the desktop's width, unpublished changes
  included (7.4.1). A post dated in the future appears within the hour after its date (7.4.2; `news-schedule.yml`).
- Visitor numbers: prepared for Plausible (no cookies, no banner), off until `PUBLIC_ANALYTICS_SCRIPT` is set (7.4.4).
- Client logos: the keyboard reaches the row, which stops it as the pointer does; with reduced motion it stands
  still, each logo once, and the arrows scroll it (it was out of the keyboard's reach before).
- Checks follow the picks: the phone sheet (`menucheck`, `dec3check`, `dec9bcheck`), the hero (`review3check`), the
  figures (`motioncheck`), the palette (`dec3check`), the chips and arrows (`coursescheck`, `newscheck`, `dec9ccheck`,
  `dec9dcheck`), the topic-first form (`dec9bcheck`), the bar that stays (`dec4check`); `axe` looks at the pages
  without motion, as they end up.

**10 Dec: picks from the proposals page** (A1.2, A2.1, A3, A4.4, M1, M3, M4, M6, M7, M8, M13) **and the new logo**
- Event: a small tab at the bottom left of every page (green dot, *Kommende Veranstaltung*, the dates in short on
  iPads and desktops, a chevron). A click opens it into the card: the frame grows, then the date, the title and
  *Mehr erfahren* fade in; another click or Escape folds it. Where the tab would reach the back-to-top button
  (phones), the button waits 10 px above it, and while the card is open there it steps aside. The event leaves the
  site at its end by itself: browsers hide it from then on, and the site is rebuilt every night (03:17 UTC). Studio:
  new field *Start of the event* (for the short dates); the end may not lie before the start.
- Home page: *Aktuelles* shows the event and the newest posts in one row (the event first; without one, three
  posts), with *Aktuelles lesen* below; the event's own section at the end of the page is gone. PRS Academy and
  Lehrplan keep their event cards.
- *Unsere Arbeitsweise* (home): line drawings of cylinders in the two cards while they have no picture; they draw
  themselves once on screen, and a green dot travels between the two cylinders while they are on screen.
- Lehrplan: a bar above the topics with their number (*19 Themen*) and a switch between *Kacheln* and *Liste*: one
  row per topic with its number, title, facts and an arrow (a new icon). The browser keeps the choice; a link to one
  topic always shows the cards. New interface texts in `src/i18n` (EN *View*, *Grid*, *List*, *{n} topics*; ES
  *Vista*, *Cuadrícula*, *Lista*, *{n} temas*).
- Motion (README, *Design*): cards rise in; on the home and Expertise pages a card's hairline draws, then its texts
  fade in (`?m7=vertical`: the card unrolls from its line); the figures roll; cards lift when pointed at or reached
  with the keyboard; the drop-down links arrive one after another (phones and iPads: they only fade); soft changes
  of page. Only with scripts and where the visitor's system allows motion.
- Logo: the bar and the intro use the logo of the Figma component *PRS Logo* (the word slightly larger and lower;
  the symbol unchanged).
- A change of page whose fade the browser gives up no longer leaves an error in the console.
- Checks: `motioncheck.cjs` (every page in four ways: with motion, reduced motion, no scripts, the vertical variant)
  and `coursescheck.cjs` (the Lehrplan switch) are new; the event, home and Lehrplan checks follow the new design.
  The header and search checks also pass on a build without an event (the search tries *SST* instead of *IFRS*,
  which was only in the event's text).

**10 Dec: code review.** The pages look as before.
- Search for screen readers: the field is a combobox. The results are a named list of options; the arrow keys move
  through them while the focus stays in the field; the number of results is announced. The "/" shortcut is gone, as
  single-key shortcuts get in the way of speech input (WCAG 2.1.4); Ctrl/⌘ K stays.
- While the search, or the menu on iPads and phones, is open, the page behind it is out of reach for the keyboard
  and screen readers. Turning an iPad between its iPad and desktop layouts closes an open menu or search.
- Closing the event pop-up moves the focus to the page's content.
- Screen readers skip the moving illustrations (the card beside each says the same); the team portraits have an
  empty alt text, as the name is right below. The 404 page names no address or language versions of its own.
  Headings in the legal texts follow the page's outline.
- Files attached to a news post download under their name; browsers ignored the download hint for files on
  Sanity's server and opened them instead.
- Links entered in Sanity are used only if they are web, e-mail or phone links or addresses on the site; a link in a
  text that is not stays plain text. Texts written into the page's scripts are escaped.
- A text group left empty in Sanity no longer stops the build. Build errors name the Studio's English menus and
  fields.
- Removed: unused interface texts, component options, styles and helpers. The languages and their date formats are
  set in one place (`src/i18n/config.ts`).
- Checks: `tools/figma-sync/checks/a11ycheck.cjs` (new: the search, the open menus, the portraits, the downloads).

**Revision of 9 Dec, evening (20:28–23:47 UTC): header, language menu, icons**
- Languages (desktop and phones): a menu in the bar, the globe, the current language and a caret (10 and 5 px
  apart). It opens the three languages under the bar, the current one green; Escape, a click elsewhere, the menu or
  the search close it. The file shows it closed only; the list follows the drop-downs (white, hairline, unrolling).
  iPads keep DE EN ES, as their frame.
- Bars: desktop Kontakt, 30 px, the languages, 30 px, the magnifier; phones the languages, the magnifier and the
  menu, 30 px apart; iPads DE EN ES, the magnifier and the menu, 10 px apart. Magnifier and cross 16 px, the menu
  22 × 14 px (three lines; open, a cross, and on phones and iPads the magnifier gives way).
- Desktop drop-downs: the section's title in serif (26/36.4) and, 40 px below it, *Übersicht* (EN *Overview*, ES
  *Vista general*) in green with a caret 30 px after it; the links from 599 px. *Über uns* is no longer a link in its
  own list (the title and *Übersicht* lead there).
- Phone menu: the links 30 px below the hairline (was 40); carets only after *PRS Academy* and *Aktuelles*, which
  have sub-links.
- Search bar 56 px high (was 53), the text at 93 px (phones 56).
- Icons as vectors from the file: magnifier, menu, cross, globe, carets, envelope and the LinkedIn logo (14 px; the
  picture `linkedin.png` is gone). The footer is 75 px high (the row 30 px from each hairline).
- Team cards: the LinkedIn logo right of the name; title, country and envelope 12 px apart; 440 px tall.
- PRS Academy: the topics numbered 01–19 (16/24 in a 45 px column, the titles 18/27).
- Expertise: a service's text 30 px above its list (was 20), every size. The event pop-up's cross 16 px.
- Checks: `tools/figma-sync/checks/dec10check.cjs` (new: bars, language menu, drop-downs, footer logo, topics,
  cross); the earlier revision checks follow the current design again and all pass (`dec4measure.cjs`, a one-off
  measurement of 1 Dec, removed). The file's comments could not be read (403).

**10 Dec: one site.** The repository holds only the site (until now `v3/`), at its root; the earlier versions v1, v2
and v4, their packages and the one-off content import scripts are removed. The pages are unchanged. The build now
type-checks the code first (`astro check`).

**Revision of 9 Dec, afternoon and evening (13:37–19:08 UTC): cards without buttons**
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

**Requested on 9 Dec, afternoon**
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

**Revision of 9 Dec, early afternoon (12:49–13:23 UTC): news tiles**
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

**Revision of 9 Dec, midday (11:01–12:49 UTC)**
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

**Revision of 9 Dec, morning (00:17–11:01 UTC)**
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
  21 px). The button reads *Anfrage* (EN *Enquiry*, ES *Consulta*; were *Anfragen*, *Enquire*, *Consultar*), in Sanity.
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

**Revision of 9 Dec, night (22:29–00:17 UTC)**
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

**Revision of 8 Dec, late evening (19:13–22:29 UTC)**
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

**Revision of 8 Dec, evening (to 19:13 UTC)**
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

**Revision of 7 Dec, evening (16:42–19:30 UTC)**
- Home hero, first heading: the designer corrected the typo "angewant" to "angewandt". The German heading now reads
  "Wissen wird stärker, wenn es angewandt, hinterfragt und geteilt wird." (in Sanity, which had "angewendet" from the
  old site).
- No change needed:
  - The desktop home introduction now holds the PRS text the site already showed (until now Swiss Re's text).
  - The two example cards of *Phone Lehrplan* now show the first two courses, as the site does (Aktuarielle Methodik,
    Marktrisikomodelle); they match within 1.5 px.
  - A button style inside the *6-Teiler* component, which its one use on *Über uns* already had.
  - Export settings.

**Review of 7 Dec, evening**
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

**Revision of 7 Dec (13:50–14:25 UTC)**
- Team grid (*Team*, desktop): rows of equal height, 8 px higher than their cards (482 px for 474 px of content),
  so each card has 4 px above and below it. The rows are 8 px further apart and the page is 24 px longer. The iPad
  follows the desktop grid in two columns. The phone frame (*Phone Team*) is unchanged: its rows are as high as
  their cards, 40 px apart. The cards' content stays at the top of each row, so the photos in a row line up when a
  title wraps.
- No visible change: an export setting, and a phone *Über uns* text override that repeats the same style.
- Check: `tools/figma-sync/checks/dec7check.cjs` (team grid at 1440, 834 and 390 px).

**Revision of 4 Dec, evening (20:25 UTC)**
- Phone offices band and footer (*Phone Kontakt*, *Phone Footer*): the office names 18/27 (were 20/28), their
  lines, the footer links and the copyright 16/24 light (were 18/27) — the sizes of desktop and iPad. The spacing
  stays (30 px within an office, 60 px between offices, 30 px in the footer); the band is 21 px lower, the footer 4 px.
- Check: `tools/figma-sync/checks/dec4check.cjs` (phone offices band and footer).

**Review of 4 Dec**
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

**Revision of 3 Dec, evening (to 19:24 UTC)**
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

**Revision of 3 Dec, afternoon (to 17:08 UTC)**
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

**Review of 3 Dec, afternoon**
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
  grey square (#f2f2f2, no initials). The cut-out portraits are set on the same grey.
- Paintings on phones and iPads: the title shows while a finger rests on the picture, or for a few seconds after a
  tap (no longer always).
- Offices band and footer (desktop and iPad, the file as of 3 Dec, 16:53 UTC): office names 18 px, their lines and
  the footer 16 px light; the band as high as its content. Phones kept 20 / 18 px, as their frames, until 4 Dec,
  20:25 UTC (since then the same sizes, see above).

**Revision of 3 Dec (to 12:53 UTC)**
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

**Review comments applied** (30 Nov – 2 Dec)
- German is the default language (`/` opens `/de/`).
- First visit: a white screen with only the logo (the design's, as in the bar), whose two bars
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
  Expertise comes first.
- Client logos scroll slowly and continuously.
- The count-up figures (Academy) and the moving illustrations for Modelle, Produkte & Prozesse and Standards.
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
  with the subject filled in, instead of opening an e-mail. Connecting it to a form service: see README, *Enquiry form*.
