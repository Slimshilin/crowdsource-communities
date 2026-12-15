# Changes

## 15 Dec 2026, a website rather than a dashboard (live demo layout)

- **Rail as in the design's live demo**: brand and quick search at the top of the rail; Guide, theme colour, 中文 and Dark at its foot (bottom left), not in a header. The rail runs the full window height on wide screens; on phones it folds into brand and search, the sections as one wrapped row, then the switches.
- **Second layout to compare**: `?layout=top` puts the brand, the main sections, search and switches in one bar across the top, like a public site header. Saved, Table, About and What changed stay in the footer and quick search.
- **Page heads**: every section opens with where you are (Explore › …), a large title in plain words ("Ways to take part right now", "Every community as a table") and one sentence on what it is for.
- **Home as a front page**: a large headline and search with suggestions, one call worth a look, the open counts, where to start for who you are, the next deadlines as cards, how it works in three steps, a note to organizers, collections.
- **Site footer** on every section: what the list is, links to every section, the date entries were last checked.
- **Panels stay still**: the design's panel resize and maximise are off (`furniture: false`); readers get a page, not a board to rearrange.
- **Checks**: the gate passes 8 of 8 in both layouts, light/English and dark/中文, 1440 × 900 and 390 × 844.

## 15 Dec 2026, the latest Slim Web Design (page starter, version 2026-12-14 20:50)

- **One page shape**: the site runs on the design's page starter (`templates/page/`): a rail of ten sections with counts, one header with the theme colour, Light / Dark and English / 中文 switches and the Guide, and every block a panel that resizes and maximises, with layouts remembered per section. The templates are copied into `slim/` by the skill's `copy_deps.py` and never edited; the old `vendor/` copies, the hand-made shell and its 1,500-line stylesheet are gone (`css/site.css` keeps only the site's own pieces, by token name).
- **Communities**: the item matrix (latest template, with the full Arrange bar) beside a "Selected community" panel that opens on the most useful entry; below it every community as cards or a list (`Collection`: one component, two views, search, counted filters, the same selection).
- **Opportunities**: the template's filter chips (a checklist with counts each) and search box; rows, groups, quick picks, Compare and calendar export as before.
- **Timeline**: the template's gantt chart. The next 12 weeks show one row per community, soonest deadline first, the call's title beside its bar; the history views show each community in four rows, one per group of formats.
- **Charts and diagrams**: what each format gives back is a sankey chart; how the list is made and how a match is scored are flow diagrams; counts are KPI tiles that open their lists.
- **Details in the drawer**: a community's whole entry opens in the design's side drawer from any section, resizable, folded by Esc, kept in the address (`?c=`).
- **Opens from disk**: `scripts/build_data_js.py` writes `data/data.js` from the JSON files; the store reads it before trying `fetch`.
- **Wording**: "对齐实验" (parity experiments, three places in the data) now reads "等价性实验".
- **Not carried over**: the account preview (`js/auth.js`, browser-only) is not loaded; the About text says accounts are not offered. Candidates moved from their own page into About.
- **Checks**: the skill's gate passes 8 of 8 on all 10 sections, light/English and dark/中文, 1440 × 900 and 390 × 844.

## 9 Dec 2026, usability pass

- **Home fits one screen**: headline, search, the four counts and "Worth a look", then "Start from who you are" (six short cards), "Closing soon" and collections. The formats-to-credit flow chart moved to About under the formats table; the weekly deadlines chart gave way to the timeline's next 12 weeks; "Four ways in" is covered by the formats table on About (linked from Home); company hackathons stay at the end of Opportunities and are linked from the footer.
- **Timeline opens on the next 12 weeks**: one row per dated call, open ones by deadline, then the ones that open later or are not confirmed; each bar runs from opening to closing, with an arrow when the deadline is later. The history views (since 2023, since 2020, all years) are unchanged.
- **Matching keeps your wishes**: what you want back and how you want to take part are wishes. Communities that meet every wish rank above those that miss one, whatever their score, and a divider says what the rest miss. Words from your description weigh 25 points (was 15). For "chemistry PhD, wants co-authorship" the top result is now FrontierPhysics, not a community that gives no co-authorship.
- **Search puts the original first**: a query that is a name, short name or alias puts that entry first; when every query word is in several names, mentions by other entries and age decide, so "last exam" starts with Humanity's Last Exam and "terminal bench" with Terminal-Bench. Quick search no longer cuts names short in favour of the organiser.
- **A filter column on Communities**: status, how you take part, what you get and experience sit beside the overview with counts; the rest fold under More filters; on phones the column folds behind one button.
- **Calls that are not confirmed**: a call can carry `"confirmed": false` (schema and validator updated). Such a call shows as "Not confirmed", gets its own group on Opportunities and is left out of every open count. Marked: both Humanity's Last Exam calls (the submission page could not be read; new questions not confirmed), tinygrad's bounties (secondary source) and the OpenAtom contribution track (secondary source). Humanity's Last Exam is "Status unclear" again.
- **Tablets (761–1099 px)**: the left menu starts folded to icons until the reader folds or unfolds it (then their choice is kept); counts hide in the folded menu instead of covering the icons; side padding is smaller; Home keeps the hero and "Worth a look" side by side from 960 px; Find a match keeps the form and results side by side from 880 px; the timeline scrolls sideways inside its panel instead of clipping, spaces its date labels by the room it has, and cuts Chinese titles at the right width; the guide is a small round button.
- **Shorter menu and clearer table**: Candidates and the account preview left the rail (linked from About). The table shows dates as "9 Dec" like the rest of the site and gives community names more room; the About formats table no longer cuts format names. On phones the guide moved into the top bar so it no longer covers content.

## 8 Dec 2026, full Slim Web Design pass (§1–§18)

- **Zero deep fills, fresh dark mode (§4)**: replaced the headline's gradient text fill with `var(--accent)`, switched dark-mode warm washes (`.cd.hot`, `.odue.hot`, `.scd.hot`, `.hero-call.st-upcoming`, `.chc.lim`) from translucent orange over navy to a crisp lilac wash with bright apricot ink, removed all literal hexes from component CSS, and added `corner-shape: squircle` and frosted sticky headers.
- **Smooth 60 fps rail drag, scroll restore, shared keymap (§2, §5, §12)**: dragging the left rail now moves the main column with GPU `transform` and a pixel readout, laying out once on release; going back and forth between pages restores each page's scroll position; pressing `?` opens the shared keyboard-shortcuts dialog (global + current-page keys); `Esc` closes only the topmost overlay and ignores ~400 ms after a tour ends; copy buttons show a ✓ feedback state.
- **One table component everywhere (§5, §9)**: converted the remaining raw tables (About formats table, Organizers planned API, Candidates changes & reviewed tables) to `DataTable` (`vendor/table.js`), and wired URL state and column tooltips on the Table page — also eliminating phone overflow on Organizers and Candidates.
- **Opportunities & Directory (§5, §8, §11, §12)**: added a draggable list/detail splitter (with pixel readout and double-click reset), Expand all / Fold all buttons (`e`/`f` and Shift-click on any group header), automatic group unfold for URL-named items, CSV download (⤓), hidden-items footer, viewport-fitting side-by-side scrolling on desktop, and enabled ItemMatrix Re-order, Blocks of 5 layout, 4-D shape-by-Experience, and drawer-selection glow sync.
- **Charts & interactive ladder (§2, §5, §8, §11)**: every Home count now opens the exact filtered list it counts; Sankey highlights incoming/outgoing bands on node hover, draws in smoothly, and downloads as SVG (⤓); weekly deadline bars have 3 px top-only corners, hover tooltips, and SVG download (⤓); Timeline downloads as SVG (⤓); About's Status Rules ladder lets you pick any community to trace which rule decided its status.
- **Account identity & floating chip (§15)**: Account creation and editing include a live 52 px avatar preview, 16 bright pastel identity colours, 24 line icons in an 8-column grid, and "Surprise me"; signed-in users get a floating avatar chip at the top right.
- **Plain wording (§3, §16)**: renamed "New leads" to "Candidates" / "待核实候选", updated outdated About/Changes/README notes.

## 8 Dec 2026, design pass (Slim Web Design §4, §12)

- **Fonts shipped with the site**: Inter (UI) and JetBrains Mono (code) are now in `vendor/fonts/` with their licences; before, pages fell back to the system font.
- **One type scale**: 11 caps labels · 12–12.5 meta · 13.5 UI · 15 body · 17 titles · 21 sections · 26–28 numbers · 40–42 page titles (was 30 different sizes, 9.5–50 px). Weights 400 / 600 / 650 only. Every caps label (rail groups, panel sections, filter groups, detail headings) uses the same style.
- **Shapes follow height**: 36 px buttons radius 11, 30 px buttons 9, search fields 11, small segmented controls 9; the last frame line (home footer rule) became a tinted block.
- **Readable muted text**: muted ink is darker and less saturated so it no longer reads as a link.
- **Panels**: 50 px headers with 15 px titles, 22 px body padding.
- **Home**: the four counts are even tiles (number over label); "Four ways in" is a 2 × 2 grid with the formats in two columns, so names no longer wrap; "Closing soon" cards keep the countdown at the bottom beside the reward, five across.
- **Community cards**: two tags (status, format) and one quiet line for what you get and the deadline, instead of up to five chips.
- **Find a match**: the empty state offers the four example profiles as cards and explains the score; each result says "Fits" and "Not a fit" on two lines instead of coloured fragments.
- **Phone**: the home search hides its button (Enter searches) so the field fits.

## 8 Dec 2026, verification pass

- Communities page uses the same filter bar as Opportunities (pills, chips with ×), so the overview grid takes the full width.
- Every community's details start with jump links (Steps, Calls, What you get, Fit, Timeline, Links) that stay at the top while you scroll.

- Every entry that was "Status unclear" was looked up again on official pages, organiser posts on X and LinkedIn, blogs and listings; **none is unclear now** (was 17). 52 entries were re-checked on 8 Dec; 215 of 248 are confirmed on an official page.
- Now confirmed and open: HELM (maintenance-mode contributions), BigCode (join form for researchers), Data Provenance Initiative (email to join audits), Eterna (lab puzzles, Science paper credit), ChemBench (form, email or PR), Kaggle Game Arena (open-source harness), Anthropic's third-party evals initiative (rolling proposals), FantasticML, Te Hiku Media's Kōrero Māori, Open X-Embodiment (dataset enrollment form), IndabaX South Africa 2027 organising team, Deep Learning Indaba 2027 call for papers (to 28 Dec), InternLM camp, W&B courses, Prime Intellect RL Residency.
- Now marked ended: WildChat collection (to Jul 2025), K-Scale Labs (shut down late 2025, IP open-sourced), Xingzhi Cup 2026 (registration closed 5 Nov; between rounds).
- Secondary sources backed up: ARGUS (organiser's X post; release planned 15 May 2027), Mercor AI Safety Fund (Mercor's own page and LinkedIn post, eligibility from AISafety.fund), tinygrad bounties ($200–$2,000 per bounty).

## 8 Dec 2026, second pass

### A calmer public front page
- Home is rebuilt as a front page: one headline and search, four numbers that open filtered lists, the "Worth a look" card, then **Four ways in** (the eleven formats in four cards, each row with today's open count), **Closing soon**, **At a glance** (two charts), company events, paths and collections, and a footer.
- **Charts.** "What each format gives back": a flow from formats to credit kinds, band width = open opportunities; hover for the count, click a band to open those rows. "Deadlines in the next 10 weeks": one bar per week; click a bar to list that week's deadlines.
- **Readability.** Muted text is darker (it was below 4.5:1 on the page background), body text and headings are a little larger, pages have more space between sections and are centred at 1360 px.

### Opportunities: one filter bar
- The left filter column is replaced by one bar: search, then a pill per question (When, How you take part, What you get, Experience, More). Each pill opens its choices with counts; picked choices show as chips with ×. The list now has more width beside the selected opportunity.

### Company hackathons in their own block
- New field `host: "company"` for events run by companies: Kaggle competitions, Devpost hackathons (Twilio, Cognizant, Cloud9 × JetBrains added), Starfield Labs, and two new entries (Mistral Applied AI Hackathon, The Hartford India Talent Challenge). They are left out of the main counts and charts, shown together on Home, and form the last group on Opportunities ("Run by" filter under More).

### Accounts (preview)
- New Account page: create an account as a contributor or organizer, follow formats, topics and communities (Follow button on every community), choose alerts (deadline reminders, new matching calls, weekly or daily summary), and see the calls your alerts would include now. Organizers can save listings from the form to "Your events".
- `js/auth.js` is the only file that knows where accounts live. Today it is a browser-only preview (no password, nothing is sent; the page says so). Setting `meta.auth = {"provider": "api", "base": "/v1"}` switches every page to a server; the endpoints are in `api/openapi.yaml` (`/v1/auth/*`, `/v1/me`, `/v1/me/follows`, `/v1/organizer/events`).

## 8 Dec 2026

### Sorted by how you take part
- **Formats replace "kind".** The old `type` field mixed what a project makes (benchmark, dataset) with how you join it (fellowship, challenge). It is replaced by two fields:
  - `formats` (main one first): Write tasks & questions, Open-source contribution, Quick crowd tasks, Competition, Hackathon & sprint, Bounties & paid tasks, Grants & funding calls, Fellowship & cohort program, Open research group, Volunteer project, Courses, clubs & ambassadors. They sit in four groups: add to an open project, compete or build, get paid or funded, join a group or cohort.
  - `builds`: Benchmark, Dataset, RL environment, Software, Model, Research, Apps & projects, Your own skills.
  - Each format in `vocab.format` carries who can join, time, team and usual reward (EN and 中). Every call has its own `format`, so a community can run a competition and a task call at once (PLE, First Proof).
- Formats have an icon rather than a colour, because status and credit already use the pastel hues.
- About → **How the formats differ**: one table comparing the formats, with counts that open the rows.

### Opportunities page (replaces Open calls)
- One row per call, plus one "any time" row for each community that takes contributions without a call. `#/calls` links still open it.
- Three columns: filters (when, format grouped by family, credit, experience, topics, builds, region), the list grouped by when you can start (or by format), and the selected opportunity with its deadline, reward, call page and the community's details. Below 1280 px the details open in the side panel; below 1100 px filters fold.
- Quick picks: closing in 14 days, co-authorship, paid or prizes, beginner-friendly, no application.
- Calls can carry `reward` / `reward_zh`, a short plain statement of what you get; 89 of 99 calls have one.
- Arrow keys move through rows; the calendar button exports every listed deadline.
- **Compare**: + Compare on up to four opportunities collects them in a tray; Side by side opens one table (format, dates, reward, credit, who can join, experience, time, team, first step, how the entry was checked). Kept in this browser.
- Links into Opportunities with filters or `?o=` now apply when the page is already open (before, the page kept its old state).

### Home
- Leads with the number of ways to take part open today, a "Worth a look" card to page through open calls with a stated reward, and five counts that open filtered lists.
- One card per format, grouped by family: who can join, time, usual reward, the best current openings and how many more.
- Paths by who you are now open Opportunities with filters.

### Dates and statuses
- **Deadlines count from the reader's today**, not from the date the data was last edited (before, a call that closed on 6 Dec still read "closes today" on 8 Dec). Add `?today=2027-01-05` before the `#` to see the list as of another day.
- The stored status is what was true on the `checked` date; call dates now move it on by fixed rules (About → How a status is worked out, with a count per rule).
- New status **Between rounds** for programs that run every year (`recurring: true`) once a round has closed: 44 entries.

### Data
- 237 → 246 communities, 74 → 99 calls. Added: Science's Last Exam, FrontierPhysics, AutoRLBench, ARGUS (from the automatic leads), Kaggle competitions (Generalist Gaming Agent and four others), tinygrad bounties, Corrigibility Research Fund, CAISI Catalyst grants, Mercor AI Safety Fund.
- New calls: Build on SGLang hackathon (12 Dec–4 Jan), Apart's Rogue AI sprint (11–13 Dec), PLE task contributions, First Proof Batch 4 (to 9 Dec), GSoC 2027 (15–30 Mar), CNCF LFX 2027 Term 1, MLH Fellowship spring batch (to 4 Jan) and Global Hack Week, AMD physical-AI safety challenge on Zindi (to 14 Feb), OpenAtom Agentic OS track details.
- Corrected: HLE-Rolling takes reports of bad questions (secondary source); Harbor-Index v2.0 takes adapters for co-authorship (first review 15 Dec, later PRs roll to v3.0); Frontier-CS 2.0 takes tasks by PR; MindSpore internships run all year; PaddlePaddle Hackathon is between seasons; ARC Prize 2026 ended (results 4 Dec); Prime Intellect's bounty sheet closed on 29 Nov (secondary source); OSPP takes applications all year since 2026; MATS and SPAR dates confirmed; ARENA 10.0 closed.
- 30 entries re-checked by hand on 8 Dec. `discover.py all` ran: the watch step found no dead links and no new dates (119 page-text changes, 124 pages not checked because of rate limits); the search found 23 new leads, all reviewed (1 listed, the rest rejected with a reason).

### Chinese
- Every call note has a Chinese form (`note_zh`), and every reward (`reward_zh`). Call titles stay as the organisers wrote them.

### Matching
- New optional profile part: how you want to take part (formats, 15 points). The description box recognises words such as hackathon, Kaggle, internship, grant.

### Checks run
- Validator: 246 communities, 0 problems. No console errors on any page (desktop and 390 px phone, EN and 中, light and dark). Wording, colour and fill checks pass (the gradient headline number is text). Every "See it" link on What changed lands on its page and target; every tour step finds its target.

### Still limited
- 17 entries are "Status unclear". Hand-written summaries can still mention a past round even though statuses update themselves.
- Volunteer projects, bounties and grants have few open entries; generic company hackathons are left out on purpose.
- The share image (`og.png`) was re-shot on 8 Dec; its numbers date with time.

## 6 Dec 2026 (overnight round)

### Coverage
- **From 142 to 237 communities.**
  - Four research passes added the following:
    - more recruiting benchmarks (First Proof, LegalBench 2, SlopCodeBench, Formal Conjectures, the MRL / Global PIQA series and others);
    - non-English and regional communities (LLM-jp, SEA-LION, Bhashini Bhasha Daan, EuroEval, Hack Apertus, Deep Learning Indaba and others);
    - beginner on-ramps (ARENA, BlueDot, LeRobot, Neuronpedia, Outreachy, MLH, the HF Agents course and others);
    - a China pass (PaddlePaddle Hackathon, OSPP 2026 terms, MindSpore internships, InternLM camps, Tianchi, CCF BDCI and others).
  - The notes are in `research_notes/AI contribution communities round 2/`.
  - **A fifth pass filled subject gaps.** Nothing in the directory mentioned CUDA, medicine or chemistry, so kernel engineers and doctors got no specific matches. 16 entries were added, all checked on official pages:
    - GPU kernels: GPU MODE, Liger Kernel, FlashInfer, Triton;
    - medicine: MedArena, InclusionMed, PhysioNet Challenge, DREAM Challenges;
    - life sciences and chemistry: OpenAI life-science contributors, ChemBench, Open Problems in single-cell, Arc Virtual Cell Challenge, Adaptyv protein design, OpenADMET, CACHE;
    - finance: FNP 2027 shared tasks.
    Five of them are recurring challenges between rounds, listed as Ended until the next round is announced. No teacher-facing education call qualified.
  - Entries can carry `labels`, specific subject words such as "CUDA" or "drug discovery", which search and matching use.
- **Leads.** The automatic search's "… Last Exam" leads were opened one by one; the real ones were added and the others marked with a reason (see New leads → Already reviewed).
- **Re-checked against official pages.** Every entry that was not yet confirmed and not closed was re-checked. Entries confirmed on an official page went from 65 of 142 to 187 of 221 (203 of 237 after the new entries), and "Status unclear" fell to 26 (27 with ChemBench, whose activity is unclear). Notable corrections:
  - **PLE (Physical-Engineering's Last Exam)** now has a live Kaggle competition from Google: $250K / $100K / $50K, closing 5 Jan 2027.
  - Tianchi and Devpost have new dated calls.
  - These programs have ended: Cohere Labs Scholars, Llama Impact grants, Project Numina's fellowship, the Open Ko-LLM Leaderboard, and General Reasoning's question platform.
  - Prime Intellect's environment bounties are closed (the hub stays open).
  - These programs have opened again or are open: TARA (applications open mid-December), LatinX in AI mentorship, the AAIF ambassadors, GhanaNLP, Omdena and Foldit.
  - lablab.ai is now Starfield Labs, with two live hackathons.
  - SeaCrowd's 2027 mentee sign-up is open until 13 Dec.
  - AI Safety Camp's call closed on 29 Nov.
  - LFX Spring 2027 applications run 8 Jan–7 Feb.
  - Terminal-Bench 3 takes tasks continuously.
  - HELM is in maintenance mode.
  - Open-R1 is no longer maintained.
  - Moved links: lmarena.ai → arena.ai, zindi.africa → zindi.world, seacrowd.org.
- **Start dates.** 96 missing start dates were found from papers, package releases, GitHub repository creation dates, launch posts and official pages, so there are fewer pale bars on the Timeline. 19 are still unknown.
- **Chinese text.** Every entry has a Chinese summary and Chinese steps (`summary_zh`, `contribute_zh`), shown in 中文 mode with the English original one click away.
- **New fields.**
  - `regions`, filled for every entry, with nine values from Global to Middle East.
  - `eligibility`: who can join.
  - `aliases`: acronyms and Chinese names, used by search.
  - A new kind, **Learning path**, covers free courses and student programs that lead into contributing.
- **"Opens later" calls.** A call can now open later with no deadline published yet, e.g. GSoC 2027 or the next OSPP round. It shows as *Upcoming · opens Mar 2027* instead of wrongly showing as *Rolling*.
- **Links.**
  - Dead links found by the link check were fixed or removed. A second full check at 2 AM found five more (OpenCompass docs, Bhasha Daan, CBAI, CAISH, CCF BDCI); they now point to live official pages.
  - PLE's steps now describe its live Kaggle hackathon and its prizes, and SEACrowd's steps start with its open mentee sign-up.
  - Communities whose organizer has the same name no longer show it twice.
  - SSL failures on this machine now count as "not checked" rather than "dead".

### Finding things
- **Search** (`js/search.js`):
  - Results are ranked: name and aliases weigh most, then organizer, then skills, topics and labels, then the summary.
  - Every word must match, falling back to "most words" when nothing matches all of them.
  - Prefixes count ("bench" finds "benchmark"), and one typo is tolerated in longer words ("harbor adaptr" still finds Harbor adapters).
  - "Quoted phrases" must match exactly.
  - Synonyms are expanded: HLE, RL, paid, co-author, student, kernel, and Chinese words such as 中文, 带薪 and 最后的考试.
- **Quick search.** Press `/` or ⌘K on any page; a Search button sits at the top of the menu.
- **Home page** (now the start page):
  - one large search box with suggestion chips;
  - four "start from who you are" paths (student / domain expert / I write code / research experience), each opening a pre-filtered directory;
  - closing-soon deadlines, with a one-click calendar file for all of them;
  - twelve collections (the "Last Exam" family, Harbor and Terminal-Bench, inference and training engines, RL environments, languages and speech, AI safety programs, communities in China, GPU kernels, science and medicine, math and proofs, competitions with prizes, learning paths);
  - co-authorship and paid/prize lists.
- **Cards.** The organizer now sits under the name, so long names no longer break across lines. Home no longer repeats a community in both the co-authorship and paid rows.
- **Directory:**
  - a sort menu (best match, deadline, newest, name);
  - "show more" paging;
  - cards now show the next deadline and a save star;
  - a "Where" (region) filter;
  - an empty-search message that points to listing a missing community.
- **Links.** Pasting or clicking a directory link while the directory is already open now applies that link's filters. Before, it kept the old ones.
- **Calls page:**
  - filters for credit, experience and text;
  - a calendar button on each dated call and one for all deadlines;
  - sections that fold.
- **Timeline:** kind chips and a "Hide ended" switch.
- **Table:**
  - "Next deadline" and "Where" columns; the deadline column says "no deadline" or "opens …" instead of n/a when a call has no closing date.
  - "Fit" rows fill the block (17 rows on a laptop screen instead of 10). It no longer shrinks to 3 rows after you leave the page and come back.

### Matching
- **"Describe yourself" box.** Type a sentence in English or Chinese and the form fills in skills, topics, experience, time, wanted credit and region. Each pick shows the words that caused it, and it is a keyword rule, not a model. Example: "PhD student in chemistry, some Python, 5 hours a week, want co-authorship".
- **Your words count.** Distinctive words in the description, such as "legal", "Yoruba" or "speech", now add up to 15 points when a community mentions them. Filler words and words most communities use are ignored, and the words used are shown above the results. Results update as you type. A lawyer who writes "legal expertise" now gets LegalBench 2 first.
- **Examples.** Four one-click example descriptions (chemistry PhD student, Yoruba speaker new to AI, inference engineer, lawyer) show how the box works.
- **Chinese place names.** Place names written in Chinese (尼日利亚, 巴西, 德国 …) now set the region.
- **Fewer wrong guesses.** "Machine learning" and "reinforcement learning" no longer mark you as a beginner or as wanting mentorship.
- **Ties.** Equal scores now go first to the community that covers more of your picks, then to one focused on your region.
- **Chinese.** The 14 skills and 12 topics have Chinese names, used in filters, the form, the details, the table, match reasons and search (机器人, 出题 and 非洲 now find results).
- **Region.** When given, region keeps worldwide communities plus those focused on your region.
- **Tie-break order.** Equal scores rank communities with a live dated call first, then open before rolling, then entries checked on an official page.
- **Results.** Each result shows the next deadline and a save star. "Copy a link to these results" shares the choices, without the free-text description.

### Community details (drawer)
- **First button.** It is the right first step: go to the live call, else the contribution page, else the main link.
- **Calendar.** "Add deadline to calendar" downloads an `.ics` file with a 3-day reminder.
- **Sharing.** "Copy link" copies a link to the community.
- **New details:**
  - the next deadline in a coloured bar;
  - "Who can join" and "Where";
  - four similar communities, based on shared skills, topics, kind and credit.
- **Chinese summaries.** A Chinese summary is shown in 中文 mode when the entry has one.

### Saved
- **Starring.** Star any community; the list stays in the browser.
- **Saved page:**
  - deadlines first;
  - copy a link to the list (the person who opens it can add everything to their own list);
  - download the deadlines as `.ics` or the list as CSV.

### Ready to share
- **Page metadata.** Each page sets its own title, and there is a meta description, Open Graph tags with a preview image (`og.png`), a favicon and theme colours.
- **Phones.** The menu becomes a top bar with search and menu buttons. Filters fold, and cards come before the overview grid.
- **Accessibility:**
  - a skip link;
  - visible focus rings;
  - cards open with Enter;
  - the drawer is a labelled dialog that returns focus when it closes.
- **Deployment.**
  - `.nojekyll` lets the site work on GitHub Pages as it is.
  - `.github/workflows/refresh.yml` runs the link check and the lead search weekly and opens a pull request for review. It is not active until the folder is pushed to GitHub.
- **Checks passed** in light and dark themes: the skill's wording, colour and fill checks, and no console errors on any page.

### Guide and "What changed"
- **Tours.** Each page's Guide now walks through 2–7 steps (most had 1–2): Home, Directory, Open calls, Timeline, Table, Find a match, List a community, Saved (different steps when the list is empty), Sources and terms, and What changed. Steps point at targets that fit beside the card. A link with `?tour=3` opens a page's tour at step 3.
- **What changed page** (About → What changed): every change of this round, grouped by area, each with a link to try it. The before/after numbers are counted from the data, and the known limits come last on a warm tint.
- **Details panel.** Following a link to another page now closes an open details panel instead of leaving it over the new page.

### Still limited
- 27 entries are "Status unclear", and 19 start dates are still unknown (pale bars on the Timeline).
- Chinese descriptions are machine-written translations; the English original is one click away in the details.
- There are no accounts, alerts or partner search yet. The organizer form downloads JSON until a submission address is set: add `"submit_repo": "owner/repo"` and/or `"submit_email"` to `meta` in `data/communities.json`, and the form gains *Send as a GitHub issue* / *Send by email* buttons (tested).
- Search and matching are transparent rules; they can learn from usage once the site has users.
