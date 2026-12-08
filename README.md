# AI Communities — open contribution directory

A directory of open AI communities and contribution opportunities: benchmarks that want
your hardest questions, open-source projects that take pull requests, competitions,
fellowships, grants. Each entry says what you do, what you get and when it closes.

**248 entries** · 215 marked checked on an official page (as of 2026-12-08; these are
stored labels, not a live guarantee) · English + 中文 · light + dark.

## View it

Static site, no build step. Vercel can deploy the repository root as-is.
Locally: serve the folder and open `index.html`, or just open it from disk
(everything is client-side; data is in `data/communities.json`).

## What's inside

| Area | What it does |
| --- | --- |
| Home | Search, open counts, closing-soon cards, format groups, deadline charts |
| Opportunities | Open calls filterable by when/how/what you get; sorted by deadline |
| Communities | All 248 entries with detail pages |
| Timeline | Deadlines and start dates over time |
| Table | Full data as a sortable sheet (multi-key sort, column menu, fit rows) |
| Find a match | Transparent scoring against your profile (skills 40, topics 25, experience 15, time 10, credit 10) |
| Saved / Account | Browser-local saved lists; account UI is front-end only (no backend yet) |
| About / Sources / What changed | Method, data pipeline flow diagram, change log |

## Status (honest)

Done: three design rounds against the Slim Web Design skill; tables follow block size
and row-count choice; flow diagrams with replay for the match scoring and data pipeline;
zero console errors across all 12 pages (as reported by the round-3 session).

Not done: no live backend or sign-in; no independent design review yet; verification
labels age and need periodic re-checking; phone layout not re-measured in round 3.

## Working agreements

- `data/communities.json` is the data source of truth; `scripts/validate.py` checks it.
- Don't remove features silently; keep the Slim Web Design component set intact.
- Branches: `main` is the deployable site; `import-original` is the byte-faithful
  copy of the workspace project as of 2026-12-08 for reference.
