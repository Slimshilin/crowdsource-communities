# AI Communities — open contribution directory

A directory of open AI communities and contribution opportunities: benchmarks that want
your hardest questions, open-source projects that take pull requests, competitions,
fellowships, grants. Each entry says what you do, what you get and when it closes.

**248 entries** · 215 marked checked on an official page (as of 2026-12-08; these are
stored labels, not a live guarantee) · English + 中文 · light + dark.

## View it

Static site, no build step. Vercel can deploy the repository root as-is.
Locally: serve the folder, e.g. `python3 -m http.server 8765 --bind 127.0.0.1`, and open
http://127.0.0.1:8765/. Opening `index.html` from disk does not work: the page loads
`data/communities.json` with `fetch`, which browsers block for `file://` pages.

## What's inside

| Area | What it does |
| --- | --- |
| Home | Search, open counts, one call worth a look, where to start for who you are, closing soon, collections |
| Opportunities | Every call and open project, filterable by when/how/what you get; not-confirmed calls in their own group |
| Communities | All 248 entries: filter column, one-square-per-community overview, cards, detail pages |
| Timeline | Next 12 weeks of dated calls by default; each community's history since 2023, 2020 or all years |
| Table | Full data as a sortable sheet (multi-key sort, column menu, fit rows) |
| Find a match | Transparent scoring (skills 40, topics 25, format 15, experience 15, time 10, credit 10, your words 25); communities that meet what you want back and how you want to take part come first |
| Saved | Browser-local saved lists |
| About / What changed | Method, formats table and formats-to-credit chart, status rules, data pipeline, change log; links to Candidates (review queue) and the account preview, which are not in the menu |

## Status (honest)

Done: three design rounds against the Slim Web Design skill; tables follow block size
and row-count choice; flow diagrams with replay for the match scoring and data pipeline;
zero console errors across all 12 pages. Verified from this repository on 2026-12-08:
`scripts/validate.py` 248 communities 0 problems; no horizontal page overflow on any of
the 12 pages at 390 / 768 / 1440 px widths (36/36 clean); rail-drag motion median 8.3 ms
per frame, p95 9.2 ms, no slow frames.

9 Dec usability pass (branch `usability-pass`), checked with Playwright at 1440 × 900 and 390 × 844:
validator 248 communities 0 problems; no console errors and no horizontal overflow on the pages
checked (Home, Opportunities, Communities, Timeline, Table, Find a match, About, What changed,
Saved, List a community), light/English and dark/中文; every tour step finds its target on the
seven pages with tours that were checked. Tablet widths 768 / 900 / 1024 / 1180 px: no page overflow,
nothing outside its block and no console errors on all 12 pages (light, English).

Not done: no live backend or sign-in; no independent design review yet; verification
labels age and need periodic re-checking; the status-rules ladder on the About page is
interactive but has no replay mode (the other two method diagrams do); the Candidates
page shows repeated near-identical "page changed" rows unmerged. Open owner questions:
whether the ladder needs replay, whether duplicate candidate rows should merge, and
whether any page should get a drag-rearrangeable panel board (currently fixed panels
with maximize and splitters).

## Working agreements

- `data/communities.json` is the data source of truth; `scripts/validate.py` checks it.
- Don't remove features silently; keep the Slim Web Design component set intact.
- Branches: `main` is the deployable site; `import-original` is the byte-faithful
  copy of the workspace project as of 2026-12-08 for reference.
