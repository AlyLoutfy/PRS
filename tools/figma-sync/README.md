# Figma sync (v3 and v4)

Keeps v3 (the site, served at the root) and v4 (under /v4/) in step with the Figma file *PRS_Rebranding* (pages
03_Web Design, 02_Components, 01_Style Guide).
An hourly check looks for edits; once the file has been quiet for an hour, the new state is read, compared with the
last applied state and the changes are built into v3 and v4, checked, committed and deployed.

- `figma.mjs status` — has the file changed since the applied state, how long ago was the last edit, new comments,
  and whether Figma's limit for full reads is in force. Uses only light requests.
- `figma.mjs nodes <dir>` — reads the three pages (one "Tier 1" request; Figma allows only a few of these per month
  on a View seat — on a refusal the time to try again is stored in `state.json`).
- `figma.mjs baseline <dir>` / `figma.mjs applied <dir>` — unpack the applied state / make `<dir>/nodes.json` the
  new applied state (`baseline.json.gz`, `state.json`), committed together with the site changes.
- `figdiff.py` (texts, fonts, pictures per frame), `figprops.py` (spacing and text properties by node),
  `figeffective.py` (text styles after per-character overrides), `figgaps.py` (space above and below each section),
  `figinspect.py` (one section's layers with positions), `figtexts.py` (the frames' texts for `checks/gaps.cjs`)
  — Python 3, run with `-I`.
- `checks/` — the browser checks used after each update (behaviour of the intro, hero, captions and team links;
  v4 extras; accessibility with axe-core; links in `dist/`; screenshots; measurements at 1440, 834 and 390 px, among
  them the team filter and the news pages (`filtercheck.cjs`, `newscheck.cjs`);
  `gaps.cjs`: the vertical space between texts on each page against the Figma frames, measured between capitals and
  baselines as the file's vertical trim does).

The Figma token is not stored here: it is the environment's network secret for api.figma.com.
