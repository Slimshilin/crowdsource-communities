# Positioning review, 8 Dec 2026

Written during the 8 Dec round, after re-reading the 5–6 Dec plan against what now exists elsewhere. It records the
evidence found while refreshing the data, and the reasoning. It is not a decision; the choices at the end are open.

## What changed outside since 5 Dec

On 5 Dec no site combined these calls. During this round's searches, several single-format lists turned up:

| Kind of list | Examples seen on 6–8 Dec 2026 | What they cover |
|---|---|---|
| AI safety fellowships | advance.to, SafetyApps, AI Safety Bridge | Program dates, pay, past rounds; advance.to re-checks daily against the organiser's page |
| Competitions and hackathons | aicompetition.dev, aicontest.info, AI Bounty Radar, DevSafar, BuildJams, Hackathon Radar, Hack123, bisai.cn, 知赛 | Deadlines, prize pools, Kaggle and Devpost listings; several in Chinese |
| Open benchmark competitions | Open Challenge List (openchallengelist.com) | 73 competitions with public leaderboards; an API, an MCP server, `join.txt` files for agents, and a `PROBLEM.md` file format organisers put in their repo to get listed |
| Paid expert data work | AIData.Broker, DataPacts, AITraining.jobs | Vendor terms and pay rates |

Each list covers one format. None of those seen lists benchmark task calls with their co-authorship rules ("two merged
tasks make you a co-author"), open-source projects, research groups and fellowships together, or matches them to a
person's skills.

## What this means for the site

1. **Being one more list is not enough.** Deadlines and prize pools for competitions and fellowships are already well
   covered, some with daily checks. The site cannot beat a single-format list on that format's details.
2. **The parts nobody else has:**
   - every format in one place, compared side by side (the format table, the Opportunities page);
   - the credit rules of task calls, written down per call (co-authorship thresholds, pay per task);
   - matching on skills and topics across formats;
   - English and Chinese, including communities in China;
   - shown status that follows the dates, with the rules visible.
3. **Freshness is still the main risk.** This round fixed the display (days now count from today and statuses follow
   call dates), but the underlying facts still come from hand checks. Open Challenge List keeps itself current by
   asking organisers to keep a file in their own repository. The same idea fits here: a small `CALL.md` / `call.json`
   that a benchmark or program keeps in its repo (title, format, opens, closes, reward, how to join), which
   `scripts/discover.py watch` could read. It would turn "we re-check pages" into "organisers keep their own
   entry", which was the 5 Dec plan's step two.
4. **Agents are becoming readers.** Open Challenge List already serves agents (API, MCP, `join.txt`). The data here is
   one static JSON file, so a read-only export (`opportunities.json`, an Atom feed of new calls) costs little once the
   site is hosted.

## Matching and business, revisited

- The matching rule still has no outcome data. The cheapest real signal is whether someone who opened a call later
  appears among its accepted contributors (author lists, merged PRs). That needs a profile someone chooses to link
  (GitHub, ORCID), which also becomes a record of contributions they can share.
- The 5 Dec plan's paid side (organiser pipeline, partner search) still makes sense, but its value depends on that
  contribution record. Selling placement would undercut trust in a list whose value is being neutral.
- Data vendors are visible in the data now (PLE tasks from a vendor pool, the Mercor fund). They stay listed and are
  labelled as vendors, so contributors can tell open credit-for-work calls from paid vendor work.

## Open choices for the user

- Whether to build the organiser file format (`call.json`) before launch, or launch first and add it.
- Whether to include generic company hackathons, which the single-format lists cover, or keep only those tied to open
  AI projects (the current rule).
- Which accounts, if any, to offer at launch (none today; saved lists are browser-only).
