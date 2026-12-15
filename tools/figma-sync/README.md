# Figma sync

Keeps the site in step with the Figma file *PRS_Rebranding* (pages 03_Web Design, 02_Components, 01_Style Guide).
An hourly check looks for edits; once the file has been quiet for an hour, the new state is read, compared with the
last applied state and the changes are built into the site, checked, committed and deployed.

- `figma.mjs status` — has the file changed since the applied state, how long ago was the last edit, new comments,
  and whether Figma's limit for full reads is in force. Uses only light requests.
- `figma.mjs nodes <dir>` — reads the three pages (one "Tier 1" request; Figma allows only a few of these per month
  on a View seat — on a refusal the time to try again is stored in `state.json`).
- `figma.mjs baseline <dir>` / `figma.mjs applied <dir>` — unpack the applied state / make `<dir>/nodes.json` the
  new applied state (`baseline.json.gz`, `state.json`), committed together with the site changes.
- `figdiff.py` (texts, fonts, pictures per frame), `figprops.py` (spacing and text properties by node, layers added
  or removed, and each layer's look: fills, strokes, shadows, line weight, corners, opacity),
  `figeffective.py` (text styles after per-character overrides), `figgaps.py` (space above and below each section),
  `figinspect.py` (one section's layers with positions), `figtexts.py` (the frames' texts for `checks/gaps.cjs`),
  `figaudit.py` (every text and picture box of the web design frames with its style, for `checks/audit.cjs`)
  — Python 3, run with `-I`.
- `checks/audit.cjs <base url> <audit.json> [frame id …]` — the 1:1 comparison of each page with its frame (12 Dec):
  every text of the frame looked up on the page and compared (font, size, line height, weight, colour, underline,
  position of its capitals), the pictures listed in order; prints only what differs (`OUT=<file>` also writes JSON).
  Differences that remain on purpose are listed in the main README (*Where the design was open or inconsistent*).
- `checks/` — the browser checks used after each update (behaviour of the intro, hero, captions and team links;
  accessibility with axe-core, and `a11ycheck.cjs` for the search, the open menus, the team portraits and the news
  downloads; links in `dist/`; screenshots; measurements at 1440, 834 and 390 px, among them the
  team filter and the news pages (`filtercheck.cjs`, `newscheck.cjs`, `newspages.cjs`);
  `gaps.cjs`: the vertical space between texts on each page against the Figma frames, measured between capitals and
  baselines as the file's vertical trim does; `dec…check.cjs`: what each revision changed beyond the text gaps, kept
  up to date with the later revisions, so the whole set passes against the current design — `dec10check.cjs` covers
  the header: bars, language box, drop-downs, `dec11check.cjs` the menu of iPads and phones (*Phone Drop-down*,
  11 Dec), the quotes on iPads and phones, the hero circles and the news post's arrows, `dec15check.cjs` the client
  quote on Expertise (*Zitat*, 15 Dec), `dec15bcheck.cjs` the hovers of 15 Dec, evening (the curriculum's topics
  and the boxed cards that rise), `guestcheck.cjs` the guest area (`GUEST_PASSWORD=… node guestcheck.cjs <base url>`,
  the area's current password; opens it, downloads a material, tries a wrong password and a direct link), and
  `menucheck.cjs` how the
  drop-downs and the menu behave (the client's design of 10 Dec, evening); `motioncheck.cjs` and
  `coursescheck.cjs`: the motion and the Lehrplan's cards / list switch picked on 10 Dec; `contactcheck.cjs` the
  contact page and `formcheck.cjs` how the enquiry form sends, with FormSubmit's answers simulated, so nothing is
  ever sent to PRS). The event's cards are
  checked in `dec9check.cjs`, its tab and the banner it opens into in `dec9bcheck.cjs`, the home page's spacing
  around its card in `dec9dcheck.cjs`, so run those on a build that shows an event (once it has ended,
  `SHOW_ENDED_EVENT=1`; the tab's dates need its *Start* in Sanity).

The Figma token is not stored here: it is the environment's network secret for api.figma.com.
