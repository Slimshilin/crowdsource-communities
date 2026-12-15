# AI Communities — open contribution directory

A directory of open AI communities and contribution opportunities: benchmarks that want
your hardest questions, open-source projects that take pull requests, competitions,
fellowships, grants. Each entry says what you do, what you get and when it closes.

**248 entries** · 215 marked checked on an official page (as of 2026-12-08; these are
stored labels, not a live guarantee) · English + 中文 · light + dark.

## View it

Static site, no build step. Open `index.html` from disk, or serve the folder
(`python3 -m http.server 8765 --bind 127.0.0.1`, then http://127.0.0.1:8765/). Vercel can deploy the
repository root as is.

## How it is built

The site is a page on the Slim Web Design page starter (version 2026-12-14 20:50):

- `slim/`: the design's templates, copied with the skill's `scripts/copy_deps.py page collection item-matrix
  table controls kpi charts flows tour --to slim --prefix slim`. They are never edited here; to update them,
  copy them again from a newer skill.
- `index.html`: the page shell and the load order `copy_deps.py` printed. The default layout follows the
  design's live demo: a full-height rail with brand and search on top and Guide and switches at its foot.
  `?layout=top` shows the same sections under one top bar instead. Panel resize and maximise are off.
- `js/site.js`: shared helpers, the shell (rail head and foot, page heads, site footer), the community
  details drawer and `Page.init`.
  `js/tabs-explore.js` (Home, Opportunities, Communities, Timeline, Table) and `js/tabs-more.js`
  (Find a match, List a community, Saved, About) build each tab's panels; `js/changes.js` is What changed.
- `js/store.js` (data access), `js/search.js` (ranked search), `js/match.js` (matching rules): no DOM.
- `css/site.css`: only this site's own pieces, by token name.
- `data/communities.json` is the source of truth; `scripts/build_data_js.py` writes `data/data.js` from the
  JSON files so the page opens from disk. Run it after every data edit (`--check` fails when it is stale).
- `js/auth.js` (the browser-only account preview) is not loaded; whether to keep, remove or show it is open.

## What's inside

| Section | What it does |
| --- | --- |
| Home | A front page: headline and search, one call worth a look, open counts (tiles that open their lists), where to start for who you are, the next deadlines, how it works, a note to organizers, collections |
| Opportunities | Every call and open project with counted filters and quick picks, grouped by when you can start; the selected one beside the list; not-confirmed calls in their own group; Compare up to four |
| Communities | One square per community (item matrix) with the selected one answered beside it, then every community as cards or a list (collection) with search and counted filters |
| Timeline | Gantt chart: the next 12 weeks of dated calls by default, each community's history since 2023 or all years |
| Table | Every field as a sheet (multi-key sort, column menu, fit rows, CSV) |
| Find a match | Transparent scoring (skills 40, topics 25, format 15, experience 15, time 10, credit 10, your words 25); communities that meet what you want back and how you want to take part come first; the method as a flow diagram |
| List a community | The entry form with a live JSON preview |
| Saved | Browser-local saved list: share as a link, deadlines as .ics, CSV |
| About | How much is checked, how the formats differ, what each format gives back (sankey), how a status is worked out, how the list is made (flow), candidates waiting for a check, sources and terms |
| What changed | Every change since 8 Dec, newest first, each with a link |

Community details open in the design's side drawer from any section; `#directory?c=<id>` opens one directly.
Press `/` anywhere for quick search; the Guide button walks through each section.

## Checks

The skill's gate, from the skill folder, on a served copy of the site:

```sh
PLAYWRIGHT_BROWSERS_PATH=$HOME/Library/Caches/ms-playwright ~/.cache/pwv/bin/python scripts/gate.py http://127.0.0.1:8765/index.html
```

On 15 Dec 2026 (branch `swd-2050`): 8 of 8 checks pass (screenshots and console errors, truncation, layout,
deep fills, wording, bands, text contrast, text fit) on all 10 sections, light/English and dark/中文, at
1440 × 900 and 390 × 844, in both layouts (default and `?layout=top`). `scripts/validate.py`: 248 communities, 0 problems. Tablet widths were not
re-checked after the move to the page starter.

## Status (honest)

Not done: no live backend or sign-in; verification labels age and need periodic re-checking; 26 entries
taken out of "Status unclear" on 8 Dec were not re-checked; the Candidates list shows repeated
near-identical "page changed" rows unmerged; the site is not deployed.

## Working agreements

- `data/communities.json` is the data source of truth; `scripts/validate.py` checks it; rebuild `data/data.js`.
- Templates come from the skill unchanged; a missing behaviour is an option to add to the skill, not a fork.
- Branches: `main` is the deployable site; `import-original` is the byte-faithful copy of the workspace project
  as of 2026-12-08; `swd-2050` is the move to the page starter.
