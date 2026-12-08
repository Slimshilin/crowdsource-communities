# AI community directory

A website that lists AI efforts that take outside contributors, sorted by how you take part: task and question
calls ("Last Exam" benchmarks and others), open-source contribution, quick crowd tasks, competitions, hackathons,
bounties, grants, fellowships, open research groups, volunteer projects, and courses. Each says what it asks for,
what contributors get back, when calls close, and where to talk to people.
It ranks communities for a contributor's profile, and keeps a starred list with calendar export.
What changed in the latest round: [CHANGELOG.md](CHANGELOG.md).

## Run it

```bash
cd AI-Education/crowd-source-communities
python3 -m http.server 8765
# open http://127.0.0.1:8765
```

It needs a server because the page loads `data/communities.json` with `fetch` (opening `index.html` as a file shows
an error message). No build step and no dependencies.

Check the data after editing it:

```bash
python3 scripts/validate.py
```

## Pages

| Page | What it is for |
|---|---|
| Home (start page) | Headline and search, counts that open filtered lists, "Worth a look", four ways in, closing soon, two charts, company events, paths, collections |
| Opportunities | Every call and open project, one row each: a filter bar, the list grouped by when you can start (company events last), the selected one on the right, compare up to four |
| Account | Preview accounts: follow formats, topics and communities, alerts, what your alerts would include, organizers' saved events |
| Saved | Communities starred in this browser: deadlines, share-as-link, `.ics` and CSV download |
| Communities | Every community as one square (grouped by main format, coloured by status, main credit, experience or how the entry was checked), facet filters with counts, cards, and a details drawer |
| Timeline | One row per community: run time, call windows, milestones |
| Table | Sortable, downloadable table of everything |
| Find a match | A contributor describes themselves in a sentence (or picks skills, topics, experience, time, credit, region); communities are ranked with the score broken down; results can be shared as a link |
| List a community | Organizer form that produces an entry as JSON; planned paid features and the planned API |
| Candidates | Possible new communities found by the automatic search (unchecked), and changes the watch job found on listed communities |
| Sources and terms | How much is checked, how the formats differ, how a status is worked out, glossary, known limits |
| What changed | Every change of the latest round, grouped by area, each linked to where it can be tried; known limits last |

English and 中文 interface, light and dark, six theme colours, a guided tour on every page (Guide button).
Press `/` or ⌘K anywhere for quick search, `[` to fold the menu, and `?` to see every keyboard shortcut. Every view is a link (filters, sort, the open community).

## Files

```
index.html                 page shell
css/tokens.css             design tokens (from the slim-web-design skill)
css/site.css               site styles
vendor/                    item matrix, table and tour components (from the skill)
js/store.js                the only place that loads data; swap the URL for the API later
js/search.js               ranked, typo-tolerant search with synonyms; no DOM
js/match.js                matching rules and the free-text profile reader; no DOM, so a server can reuse them
js/app.js                  shell, routing, shared helpers (window.App), directory, calls, timeline, table, match, organizers, leads, about
js/home.js, js/saved.js, js/changes.js    the Home, Saved and What changed pages
js/opps.js                 the Opportunities page and Compare
js/auth.js                 accounts (window.Auth; browser-only preview until meta.auth points at a server) and the Account page
js/palette.js              quick search (/ or ⌘K)
favicon.svg, og.png        icon and link-preview image
.github/workflows/refresh.yml  weekly link check and lead search, opened as a pull request (runs once pushed to GitHub)
data/communities.json      the list, plus the vocabulary (types, statuses, credit kinds, skills, topics)
schema/community.schema.json  shape of one entry
api/openapi.yaml           planned API (not served yet)
scripts/validate.py        checks every entry against the vocabulary
scripts/discover.py        finds new calls and re-checks listed ones (see below)
data/leads.json            review queue written by discover.py
data/watch.json            page and repo state written by discover.py
reports/                   research report behind the data
research_notes/            the notes each part of the research produced
```

## Keeping the list current

```bash
export GITHUB_TOKEN=...          # optional; without it GitHub allows 60 API calls an hour
python3 scripts/discover.py watch     # re-check every listed page and repo
python3 scripts/discover.py discover  # search arXiv, GitHub and Hugging Face for new calls
python3 scripts/discover.py all       # both; run it daily (cron or a scheduled GitHub Action)
```

- **watch** stores a hash and any deadline-like dates of each listed page, and for GitHub repos the last push,
  archived flag and the number of open issues labelled help wanted, good first issue, bounty, adapter or task.
  The next run reports what changed: new date text, new issues, archived repos, and dead links (404/410).
  Pages that block automated requests or rate-limit (401/403/429) are counted as "not checked", not as broken.
- **discover** runs the queries in `QUERIES` (titles with "Last Exam", "call for contributions", "co-authorship",
  Harbor adapters, RL environment bounties …). A result must mention AI, must not be about crypto or game mods,
  must be less than 18 months old, and is scored by signal words (`SIGNALS`). Results that match a listed
  community are dropped. The rest go to `data/leads.json` and the New leads page.
- Neither job edits `communities.json`. A person opens each lead or change, then adds or fixes the entry
  (the organizer form produces the JSON; "List it" on a lead pre-fills it). Then run `scripts/validate.py`.
- Add a query to `QUERIES` whenever a new kind of call appears (for example a new "… Last Exam" naming pattern).

## Data: how far to trust it

Each entry has `verify` and `checked`:

- `checked`: confirmed on an official page on that date
- `secondary`: from news, an aggregator, or a medium-confidence reading of an official page
- `unchecked`: low confidence or not re-checked

The current counts are on the site's Sources and terms page.

New and corrected entries carry a `sources` list with the pages their facts came from. The research behind the
6 Dec 2026 update is in `reports/Open AI contribution communities.md`, with the raw notes in `research_notes/`
(round 2: `research_notes/AI contribution communities round 2/`).

Required since 8 Dec 2026: `formats` (how people take part, main one first) and `builds` (what the work becomes),
both from `vocab`. Each call has a `format` and may have `reward` / `reward_zh`. `recurring: true` marks programs
that run in rounds; once their last call closes they show as "Between rounds".

Statuses: the stored `status` is what was true on the `checked` date. The site works out the shown status from the
call dates and the reader's today (`Store.statusRule` in `js/store.js`; the rules are drawn on the About page).
Add `?today=YYYY-MM-DD` before the `#` to see the list as of another day.

Optional fields: `regions` (where contributors can come from), `eligibility`, `aliases` (acronyms, Chinese names;
search uses them), `summary_zh` / `contribute_zh` (shown in 中文 mode). A call with `opens` in the future and no
`closes` is shown as "Upcoming, deadline not published yet"; `closes: null` with no future `opens` means rolling.
For a call, `opens` is the day people can start signing up or submitting, not the day an event starts (a
hackathon whose registration is already open has `opens` in the past and its event dates in `note`).

## Search and matching rules

- **Search** (`js/search.js`): every query word must match (else the closest "most words" matches are shown and the
  page says so); exact > prefix > one typo; weights name 12, aliases 10, organizer 5, skills/topics/labels 3,
  summary 2, everything else 1; synonyms widen words (HLE, RL, paid, co-author, student, kernel, 中文 …);
  "quoted phrases" must appear as written. Vocabulary labels are indexed in English and Chinese.
- **Matching** (`js/match.js`): skills 40, topics 25, format 15, experience 15, time 10, credit 10, your words 15; only filled parts count.
  Region (optional) filters to worldwide communities plus those focused on your region. Ties go to communities with
  a live dated call, then open before rolling, then entries checked on an official page.
  The "describe yourself" box maps words to these fields with keyword rules and shows which words caused each pick.

Start dates that could not be sourced are left `null` rather than guessed; the timeline draws those rows from the
first known date in a paler colour. Before sharing the site publicly, re-check the `unchecked` entries.

## Design decisions

| Decision | Chosen | Alternative |
|---|---|---|
| Stack | Static HTML/JS, no framework, no build | React/Next.js app; worth it once accounts and a backend arrive |
| Data source | One JSON file in the repo, edited by pull request | Database + admin UI (needed for the organizer and partner features) |
| Data access | Only `js/store.js` knows the source | Fetch calls spread across pages |
| Matching | Transparent weighted rule (skills 40, topics 25, format 15, experience 15, time 10, credit 10, words 15), parts the person left blank don't count | Learned ranking; needs real usage data first |
| Taxonomy | Two axes: format (how you take part) and builds (what the work becomes) | One "kind" list; mixed the two and hid hackathons and grants |
| Format colour | An icon per format, no colour | A hue per format; would clash with status and credit colours |
| Profile storage | In the browser only, with a JSON download | Accounts; needed for alerts and the partner search |
| Panels | Fixed layout with maximize (⤢ or double-click a header) | The skill's fully draggable board; a public directory doesn't need it |
| Credit lens on the overview | Colours by the first credit kind listed | One lens per credit kind |

## Publishing

The folder is a static site: GitHub Pages, Netlify, Cloudflare Pages or any web server can host it as is
(`.nojekyll` is included for GitHub Pages). Set the real address in `og:image` in `index.html` if a link preview
needs an absolute URL.

To let visitors send listings and corrections, add one or both keys to `meta` in `data/communities.json`:
`"submit_repo": "owner/repo"` (the organizer form opens a pre-filled GitHub issue labelled `listing`) and
`"submit_email": "address"` (a pre-filled email). Without them the form only downloads or copies JSON.

## Known limits

- Still weighted toward English-language efforts; the Sources and terms page shows the count per region.
- 33 entries come from news, aggregators or papers rather than a fresh official-page check (most are ended efforts kept for their history).
- 24 start dates are unknown (pale bars on the Timeline).
- The automatic search is keyword-based; expect noise in candidates and some missed calls (posts on X or Discord are not searched).
- Chinese summaries are translated from the English ones; the English original is one click away.
- Organizer submissions are not sent anywhere yet; the form produces JSON or saves to the browser-only account preview.
- Accounts and alerts are a browser-only preview (no password, no emails sent) until `meta.auth` points at a server (`api/openapi.yaml`).
- Panels are fixed with maximize (⤢) and splitters (left rail, Opportunities list/detail) rather than a free-drag board (see design decisions).
