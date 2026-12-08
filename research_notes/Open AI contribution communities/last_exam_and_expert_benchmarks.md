# "Last Exam" benchmarks and other expert-sourced AI benchmarks that recruit contributors (as of Dec 6, 2026)

Method note: I ran a systematic arXiv API title search for "Last Exam" (export.arxiv.org, sorted by date, run 2026-12-06). It returned 13 papers. Two of them (2603.04454 and SciMaster 2507.05241) are methods papers that use HLE and do not introduce a benchmark. The other 11 benchmark papers are covered below, along with PALE (GitHub/site only) and the HLE derivatives. "Confidence" is about the recruiting/credit claims. Some official pages are JavaScript-rendered and could not be read; those are flagged.

## Which "Last Exam" benchmarks exist, who runs them, and which are recruiting now?

### Takeaway
I found 12 "Last Exam"-named efforts, plus HLE-Rolling, HLE-Diamond and HLE-Verified. Only four are clearly recruiting outside contributors as of Dec 2026, all offering co-authorship and none advertising pay:
- Agents' Last Exam (Berkeley RDI), rolling.
- Personal Agents' Last Exam (MatrAIx), opened Nov 15, 2026.
- Robots' Last Exam (apply form; open-source release planned for Dec 2026).
- HLE, which still lets you send questions to HLE-Rolling but no longer offers prize money. Whether its submission page is open now is unclear.

The other "Last Exam" papers are team-built or vendor-built benchmarks with no public call that I could find.

### Cited Findings

**Entry 1: Humanity's Last Exam (HLE), including late contributions, HLE-Rolling and HLE-Diamond**
- **Organizer:** Center for AI Safety (CAIS) and Scale AI. Organizing team: Long Phan, Alice Gatti, Ziwen Han, Nathaniel Li, Summer Yue, Alexandr Wang, Dan Hendrycks. — [agi.safe.ai](https://agi.safe.ai/)
- **URLs:** site https://agi.safe.ai/ (lastexam.ai redirects there). GitHub https://github.com/centerforaisafety/hle. Dataset https://huggingface.co/datasets/cais/hle. Paper https://arxiv.org/abs/2501.14249. Contact agibenchmark@safe.ai. — [agi.safe.ai](https://agi.safe.ai/); [HLE README](https://raw.githubusercontent.com/centerforaisafety/hle/main/README.md)
- **Historical call (closed):** The call opened on Sep 16, 2024. Over 70,000 questions were submitted to stage 1 and 2,500 made the final set. — [Wikipedia (secondary)](https://en.wikipedia.org/wiki/Humanity%27s_Last_Exam)
- **Historical prize pool:** $500,000 in total: $5,000 for each of the top 50 questions and $500 for each of the next 500. Anyone with an accepted question was offered optional co-authorship, with author order ranked by number of accepted questions. — [Scale blog](https://scale.com/blog/humanitys-last-exam); [CAIS blog](https://safe.ai/blog/humanitys-last-exam); [arXiv 2501.14249](https://arxiv.org/abs/2501.14249)
- **Late contributions:** After launch, the team kept accepting questions for co-authorship only, with no prize, via lastexam.ai/submit. — [search summary of HLE paper/Scale pages](https://arxiv.org/pdf/2501.14249). This was a search snippet; I did not read the paper's exact wording.
- **Current submission page:** https://lastexam.ai/submit now redirects to https://agi.safe.ai/submit and returns HTTP 200, but the page is rendered by JavaScript and I could not see whether the form is open. The "Submission Dashboard" link on agi.safe.ai (https://agi.safe.ai/dashboard) returned 404 on 2026-12-06. — direct check (curl), 2026-12-06
- **Contributors:** Nearly 1,000 subject experts from over 500 institutions in 50 countries, mostly professors, researchers and holders of graduate degrees. The site lists dataset contributors, "late contributors" and "HLE-Rolling contributors" separately. — [agi.safe.ai](https://agi.safe.ai/)
- **Timeline:**
  - HLE finalized at 2,500 questions: 04/03/2025.
  - HLE-Rolling released as "a dynamic fork": 10/08/2025.
  - Published in Nature: 01/28/2026 (Nature 649, 1139–1146).
  - HLE-Diamond released: 09/22/2026.
  - Source: [agi.safe.ai](https://agi.safe.ai/)
- **HLE-Rolling changelog:** 02/20/2026 had 166 re-adds, 27 removals and 8 updates. 07/27/2026 had 79 additions and 6 removals. So new questions entered Rolling in 2026. — [hle-rolling-changes.txt](https://github.com/centerforaisafety/hle/blob/main/hle-rolling-changes.txt)
- **Feedback channel:** There is a Google Form for feedback on existing questions. — [HLE README](https://raw.githubusercontent.com/centerforaisafety/hle/main/README.md)
- **HLE-Diamond (Sep 22, 2026):** A refined subset of 1,000 questions (500 reasoning, 500 knowledge), at https://huggingface.co/datasets/cais/hle-diamond. The page describes no submission process. — [HLE-Diamond blog](https://agi.safe.ai/blog/hle-diamond)
- **Skill level:** Expert or graduate level.
- **Status:** Historical prize call closed. Whether question submissions to Rolling are open is UNCLEAR.
- **Confidence:** High for the history; low for current open status.

**Entry 2: HLE-Verified (arXiv 2602.13964, Feb 15, 2026)**
- A third-party "systematic verification and structured revision" of HLE. Dataset: https://huggingface.co/datasets/skylenage/HLE-Verified. — [arXiv](https://arxiv.org/abs/2602.13964)
- I found no call for contributors. **Status:** not recruiting (as far as found). **Confidence:** medium.

**Entry 3: Agents' Last Exam (ALE)**
- **Organizer:** UC Berkeley RDI. Authors include Yiyou Sun and others, with Dawn Song as last author. — [Berkeley RDI blog](https://rdi.berkeley.edu/blog/agents-last-exam/)
- **URLs:**
  - Submission: https://agents-last-exam.org/submit
  - FAQ: https://agents-last-exam.org/faq
  - Teams: https://agents-last-exam.org/teams
  - GitHub: https://github.com/rdi-berkeley/agents-last-exam
  - Dataset: https://huggingface.co/datasets/agents-last-exam/agents-last-exam
  - Berkeley RDI Discord (not ALE-specific): https://discord.gg/NWVpQ9rBvd
  - Paper: arXiv 2606.05405 (June 2026)
  - Leaderboard (hosted by Snorkel): https://snorkel.ai/leaderboard/agents-last-exam/
  - Sources: [RDI blog](https://rdi.berkeley.edu/blog/agents-last-exam/); [ALE submit](https://agents-last-exam.org/submit)
- **Scale:** Built with "300+ experts from 100+ institutions." The arXiv abstract says 250+ industry experts, 55 subfields, 13 industry clusters and 1K+ tasks, and calls it a "living benchmark" whose task pool keeps growing. — [RDI blog](https://rdi.berkeley.edu/blog/agents-last-exam/); [arXiv 2606.05405](https://arxiv.org/abs/2606.05405)
- **What contributors do:** Submit real expert workflows that "take experts days, not minutes" and use professional tools. Each submission includes a task description, input, software, output and an evaluation method that is deterministic or rubric-based. Contributors can also refer domain experts. There is an "Evaluate your task idea" form, and you must sign in. — [ALE submit](https://agents-last-exam.org/submit)
- **Credit:** Contributors are listed as "Data Contributor" co-authors. You qualify with either:
  - 3 or more tasks at the "near-term" level, where the GPT-6 Astra and Claude Opus 5.5 average score is below 0.5; or
  - 1 or more task at the "last-exam" level, where that average is below 0.1.
  - Variants of one task count as 1/3 of a task. Authorship is withdrawn if reference outputs are found to be fabricated.
  - The arXiv author list is "refreshed quarterly," and the team is expanding toward a "Nature-family submission."
  - No payment is mentioned.
  - Source: [ALE FAQ](https://agents-last-exam.org/faq)
- **Engineering collaborators:** A separate "Join Research" (teams) page recruits engineering collaborators, and core contributors earn co-authorship. — [ALE teams (search snippet)](https://agents-last-exam.org/teams)
- **Status:** OPEN, rolling ("Task collection is ongoing"); no deadline. — [ALE FAQ](https://agents-last-exam.org/faq)
- **Skill level:** Practising domain professionals across science, engineering, medicine, law, finance and other fields.
- **Confidence:** High.

**Entry 4: Personal Agents' Last Exam (PALE)**
- **Organizer:** MatrAIx (https://matraix.ai/). It grew out of PersonalAgentEval, whose v1 came out on Oct 14, 2026. — [GitHub](https://github.com/MatrAIx-ai/Personal-Agents-Last-Exam)
- **URLs:** GitHub https://github.com/MatrAIx-ai/Personal-Agents-Last-Exam (many forks exist and are not separate efforts). Site https://personalagenteval.com/PALE. Discord https://discord.com/invite/knVyQQnRFa. Contribution guide is CONTRIBUTING.md in the repo. — [PALE site](https://personalagenteval.com/PALE)
- **Dates:** Launched and proposal PRs opened Nov 15, 2026. Model roster for task validation dated Dec 1, 2026. — [GitHub](https://github.com/MatrAIx-ai/Personal-Agents-Last-Exam)
- **What contributors do:** Two tracks:
  - Environment track: build apps or websites that agents use.
  - Task track: build long-horizon personal-agent scenarios on an existing environment.
  - Workflow: Proposal PR → Design review → Plan approved → Implement → Validate & merge.
  - Difficulty bar: frontier GPT, Claude and Gemini models must score below 50% mean rubric score, or below 30% for flagship tasks (search summary of the official site).
  - Sources: [GitHub](https://github.com/MatrAIx-ai/Personal-Agents-Last-Exam); [PALE site](https://personalagenteval.com/PALE)
- **Credit:**
  - Task track: 3 Task credits for co-authorship. The first distinct accepted task earns 1 credit; each additional distinct task earns 0.5.
  - Environment track: 3 distinct accepted environments.
  - Also required: documentation, maintenance and failure analysis.
  - "MatrAIx reserves the sole and final right to determine authorship."
  - No pay or prizes.
  - The shuyhere fork states a different bar, "3 distinct accepted tasks," which shows the rules have changed over time.
  - Sources: [GitHub](https://github.com/MatrAIx-ai/Personal-Agents-Last-Exam); [PALE site](https://personalagenteval.com/PALE); [shuyhere fork](https://github.com/shuyhere/Personal-Agents-Last-Exam)
- **Eligibility:** Only contributors affiliated with institutions or organizations in North American countries and regions. — [PALE site](https://personalagenteval.com/PALE)
- **Status:** OPEN; no deadline stated.
- **Confidence:** High.

**Entry 5: Robots' Last Exam (RLE), "A Pilot of Robots' Last Exam" (arXiv 2612.04318, Dec 2, 2026)**
- **Organizers:** 19 authors (Yutao Ouyang, Jiajun Liu, Zonglin Di and others). The paper "invite[s] the community to extend the pilot into Robots' World." Website: https://robots-last-exam.com/. — [arXiv 2612.04318](https://arxiv.org/abs/2612.04318)
- **What contributors do:** Join as a "Builder" (create scenes and interactive assets), a "Sentinel" (design tasks, review evidence), or both. Concrete options:
  - Build a workplace across 13 categories.
  - Add a single task to an existing scene.
  - Improve the physics engine by GitHub PR after the open-source release.
  - Source: [RLE contribute](https://robots-last-exam.com/contribute/)
- **Submission:** Apply at https://robots-last-exam.com/next/apply; email contribute@robots-last-exam.com. — [RLE contribute](https://robots-last-exam.com/contribute/)
- **Credit:** "Contributors whose work meets the project's contribution and authorship criteria will be included as co-authors." The FAQ says "substantial contributions may qualify for co-authorship." No thresholds or pay are published. — [RLE home](https://robots-last-exam.com/); [RLE contribute](https://robots-last-exam.com/contribute/)
- **Dates:** First ten scenes in November 2026. "The open-source release is planned for December 2026." — [RLE contribute](https://robots-last-exam.com/contribute/)
- **Status:** OPEN (application-based); no deadline.
- **Skill level:** Simulation, robotics and 3D asset builders, plus people with real workplace knowledge.
- **Confidence:** High.

**Entry 6: Benchmarks' Last Exam (arXiv 2611.27622, Nov 20, 2026)**
- By James Zhu and Zekki Cat. It reviews 749 tasks across eight frontier benchmarks. The paper calls itself "the initial milestone of the long-term Benchmarks' Last Exam initiative," which will expand to cover more benchmarks. — [arXiv 2611.27622](https://arxiv.org/abs/2611.27622)
- No contributor call, site or repo found; an aggregator notes no verified code repo. — [OpenTrain (secondary)](https://www.opentrain.ai/papers/benchmarks-last-exam--arxiv-2611.27622/)
- **Status:** Not recruiting (as found). **Confidence:** medium.

**Entry 7: World Models' Last Exam in Physics (arXiv 2610.08791, Oct 6, 2026)**
- By Einsia AI (Mingju Gao and others). It has 40 measurement-based physics tasks for video world models; the best model scores 57.76/100. — [arXiv 2610.08791](https://arxiv.org/abs/2610.08791)
- A Chinese-language report cites a project page at lab.einsia.ai/phys-last-exam and a GitHub repo at Einsia/phys-last-exam. I did not verify either. — [Sina (secondary)](https://finance.sina.cn/2026-10-08/detail-iniupaez7599160.d.html)
- No contributor call found. **Confidence:** medium.

**Entry 8: PLE: Physical-Engineering's Last Exam (arXiv 2610.30537; announced Nov 3, 2026)**
- **Organizer:** Google Cloud AI Research with Mercor.
- **Content:** 85 long-horizon tasks across electrical, civil, structural and mechanical engineering. Tasks are "Expert-Authored by practising engineers from a professional data provider's expert pool" or "Co-Authored" through a Creator-Solver agent pipeline with expert validation. — [arXiv 2610.30537](https://arxiv.org/abs/2610.30537); [Mercor leaderboard](https://www.mercor.com/apex/partner-benchmarks/ple-bench-leaderboard/); [Google Cloud blog](https://cloud.google.com/blog/products/ai-machine-learning/introducing-physical-engineerings-last-exam-for-agents/)
- **Public release:** 29 public tasks, graders and an open leaderboard at ple-bench.com, per a search summary of the Google blog.
- **Results:** The best configuration scores 48.3% on the hidden set per Mercor, versus 50.6% mean per the arXiv abstract. The difference is unexplained.
- **Recruiting:** No open call. Experts were drawn from a vendor pool, presumably paid Mercor work; that is my inference, as the Mercor blog returned 403.
- **Status:** Not openly recruiting. **Confidence:** medium.

**Entry 9: Investor's Last Exam (ILE) (arXiv 2610.38342, Oct 28, 2026)**
- Equity-research benchmark "led by experienced buy-side investors and fund managers," with 86 assignments. — [arXiv 2610.38342](https://arxiv.org/abs/2610.38342)
- No call found. **Confidence:** medium.

**Entry 10: JockeyBench: The Racing Analyst's Last Exam (arXiv 2610.19589, Oct 14, 2026)**
- A leakage-controlled replay benchmark built from 12 years of Japanese horse-racing records, run on 324 races. — [arXiv 2610.19589](https://arxiv.org/abs/2610.19589)
- Data-derived, not expert-sourced; no call found. **Confidence:** medium.

**Entry 11: Ego Hands' Last Exam (EHLE) (arXiv 2612.05796, Dec 3, 2026)**
- Authors: Hui En Pang, Fangzhou Hong and others. 3,600 egocentric stereo clips for evaluating hand-pose annotation. The team releases the benchmark, labels and code. — [arXiv 2612.05796](https://arxiv.org/abs/2612.05796)
- No call found. **Confidence:** medium.

**Entry 12: Radiology's Last Exam (RadLE) (arXiv 2509.25559, Sep 29, 2025; v2 later)**
- CRASH Lab, Ashoka University. 50 spot-diagnosis cases selected by two board-certified radiologists. Gemini 3.0 Pro scored 51% against 45% for trainees and 83% for board-certified radiologists. — [arXiv 2509.25559](https://arxiv.org/abs/2509.25559); [Datta results post](https://drdattaaiims.github.io/Gemini-3.0-Radiology-2025.html); [The Decoder on RadLE 2.0 (secondary)](https://the-decoder.com/ai-chatbots-reading-x-rays-can-be-dangerously-confident-even-when-theyre-wrong/)
- No public call found. **Status:** historical / not recruiting. **Confidence:** medium.

### Inferences
- The "<X>'s Last Exam" naming spread rapidly from October to December 2026: seven new arXiv titles in ten weeks. Most are team-built papers. The recruiting ones are the agent and robot "living benchmark" projects (ALE, PALE, RLE), which use co-authorship rather than cash as the incentive.
- For a directory, ALE is the most accessible open call: it has explicit thresholds, a global pool and is rolling. PALE is restricted to North America. RLE is application-based, with no thresholds published yet.

### Gaps
- No arXiv title hits for "Last Exam" in code, law, languages or cultures. The arXiv search covered titles only; projects named "Last Exam" only on websites or X would be missed (PALE was found only through web search).
- Whether HLE question submission is open now could not be checked: the page is rendered by JavaScript and the dashboard link returns 404.
- Contributor terms for World Models', ILE, JockeyBench, EHLE and RadLE: none found. Absence of evidence is not proof that they are closed.

## What exactly is offered to contributors (co-authorship thresholds, $ per item, prize pools)? (Includes non-"Last Exam" benchmarks)

### Takeaway
Cash offers are rare and mostly historical:
- HLE: $500k pool (2024).
- RSI Bench (Scale): $2,000 per accepted task plus Modal compute credits plus co-authorship (2026).
- Epoch's FrontierMath pays mathematicians, amounts not published.

Almost all other 2026 calls (ALE, PALE, RLE, Terminal-Bench-Science, TB3, PinchBench) offer only co-authorship or acknowledgment. Snorkel's $30M grants fund whole benchmark teams, not individual items.

### Cited Findings

**Entry 13: RSI Bench (Scale AI / Scale Labs)**
- **URLs:** https://rsi-benchmark.com/guidelines (redirected from labs.scale.com/rsi-benchmark/guidelines). Interest form at /contribute/interest. Email rsi-bench@scale.com. — [RSI guidelines](https://rsi-benchmark.com/guidelines)
- **Offer:**
  - "$2,000 per accepted task" for the initial cohort of 50 tasks, split equally among a task's contributors and paid directly.
  - Co-authorship on the RSI Bench paper for everyone named on a selected task. "The author position reflects the scope and difficulty of what you contribute."
  - Modal compute credits.
  - Each contributor signs the contributor terms individually.
  - Sources: [RSI guidelines](https://rsi-benchmark.com/guidelines); [Mingchen Zhuge on X](https://x.com/MingchenZhuge/status/2089503222797144571)
- **Dates:**
  - Priority proposal deadline: Sep 4.
  - Target feedback for priority proposals: Sep 18.
  - Rolling batches, with tasks due two weeks after onboarding.
  - "Final 50 tasks selected": Nov 1.
  - Page last updated Sep 2, 2026.
  - Source: [RSI guidelines](https://rsi-benchmark.com/guidelines)
- **Response:** "Hundreds of researchers and builders filled out our interest form." — [Scale Labs on X](https://x.com/ScaleAILabs/status/2093110852429967820)
- **Launch:** Public launch / coverage on Dec 4, 2026. The blog says about 60 AI researchers contributed 45 tasks across 10 AI R&D areas. — [AIwire](https://www.hpcwire.com/aiwire/2026/12/04/scale-labs-introduces-rsi-bench-to-track-progress-toward-recursive-self-improvement/); [Scale Labs blog](https://labs.scale.com/blog/rsi-bench)
- **Task requirements:** Each task has Instructions, a Baseline, an Environment and a Verifier. There are ten categories: Architecture, Infra & Systems, Pre-training, Post-training, Multimodal, Data, Evals, Alignment, Harness Optimization and Applied.
- **Skill level:** ML researchers and engineers.
- **Status:** The initial cohort is CLOSED (selection ended Nov 1, 2026). Whether there will be a future cohort is unclear.
- **Confidence:** High.

**Entry 14: FrontierMath: Open Problems (Epoch AI)**
- **What it is:** Epoch is "seeking problem contributors" for unsolved problems that professional mathematicians have tried and failed to solve. Problems are reviewed by an editorial board (Thomas Bloom, Daniel Litt, Dan Romik); "Moderately Interesting" is the minimum notability tier. Each problem needs a computational verifier. — [Epoch FAQ](https://epoch.ai/frontiermath/open-problems/about/faq); [Epoch Substack](https://epochai.substack.com/p/introducing-frontiermath-open-problems)
- **Compensation:** "Our main cost is compensation to mathematicians," but no amounts are given. No co-authorship terms are stated. — [Epoch submissions page](https://epoch.ai/frontiermath/open-problems/submissions)
- **Contact:** math@epoch.ai. — [Epoch FAQ](https://epoch.ai/frontiermath/open-problems/about/faq)
- **2026 changelog:**
  - Problems added Feb 24.
  - Benchmark expanded to 50 problems Jul 31.
  - A problem marked as solved by AI (provisional) Aug 12.
  - Human + AI solution label introduced Sep 16.
  - Data updated Oct 7, 2026.
  - Source: [Epoch submissions page](https://epoch.ai/frontiermath/open-problems/submissions)
- **Status:** Apparently OPEN or rolling, but no formal form or deadline was found.
- **Skill level:** Research mathematicians.
- **Confidence:** Medium.
- Original FrontierMath (2024) background: [Epoch blog](https://epoch.ai/blog/frontiermath-a-benchmark-for-evaluating-advanced-mathematical-reasoning). Payment terms not verified.

**Entry 15: Terminal-Bench-Science (brief; the Harbor ecosystem is covered elsewhere)**
- **Versions:** 0.1 released Aug 27, 2026. 0.2 submissions closed Oct 13, 2026. 1.0 was "Open for new tasks" with a deadline of Dec 1, 2026, which has now passed.
- **Credit:** "Each merged task earns one co-authorship point, split equally"; 1 point qualifies for co-authorship. No pay.
- **Channels:** Airtable proposal form, then a GitHub PR. Discord: https://discord.com/invite/2Pe5uWGcV3.
- Source: [TB-Science contribute](https://www.terminal-bench-science.ai/contribute); [CONTRIBUTING.md](https://github.com/harbor-framework/terminal-bench-science/blob/main/CONTRIBUTING.md)
- **Status:** Just CLOSED for 1.0; points carry over to future releases. **Confidence:** High.

**Entry 16: Terminal-Bench 3.0 (brief)**
- "Merge window is open now through the end of May"; the page gives no year. Contributors with at least one accepted task are acknowledged, ordered by number of accepted tasks. Co-authorship is not mentioned. Channels: GitHub harbor-framework/terminal-bench-3 and Discord #tb-task-proposals. — [TB3 call](https://tbench.ai/news/tb3-contribution-call)
- **Status:** Likely closed (May 2026). **Confidence:** Low on the dates.

**Entry 17: PinchBench v2 (Kilo / OpenClaw agent benchmark)**
- Call posted Mar 24, 2026. "The contribution window is open now through April 15th, 2026."
- Contributors add or replace tasks or improve the leaderboard UI. Credit is a "Skills Contributors" or "Leaderboard Contributors" listing, ordered by accepted contributions. No co-authorship or pay.
- Channel: GitHub pinchbench/skill (meta issue #60, Discussions, PRs).
- Sources: [Kilo blog](https://blog.kilo.ai/p/pinchbench-v2-call-for-contributors); [GitHub](https://github.com/pinchbench/skill)
- v2.0 shipped with about 148 tasks. Its repo still says "We welcome new tasks!" — [Kilo blog 2.0](https://blog.kilo.ai/p/pinchbench-20-is-here)
- **Status:** v2 window CLOSED; repo PRs informally open. **Confidence:** High.

**Entry 18: Kaggle Community Benchmarks (Google/Kaggle)**
- Launched Jan 14, 2026. Anyone can build tasks and benchmarks that rank models.
- URLs: https://www.kaggle.com/benchmarks?type=community; SDK at https://github.com/Kaggle/kaggle-benchmarks.
- No prizes or credit in the launch post. — [Google blog](https://blog.google/innovation-and-ai/technology/developers-tools/kaggle-community-benchmarks/)
- By June 2026 there were more than 10,000 community tasks and a local CLI workflow. — [Google blog (CLI)](https://blog.google/innovation-and-ai/technology/developers-tools/build-kaggle--benchmarks-locally/)
- A third-party blog reports a $200,000 hackathon: $10k for the top two in each of five tracks, plus $25k grand prizes, with entries open Mar 17–Apr 16, 2026. — [qwe.edu.pl (secondary, unverified)](https://www.qwe.edu.pl/tutorial/ai-slop-deepmind-kaggle-25k-grand-prize/)
- **Status:** The platform is OPEN at any time. The prize event is historical.
- **Confidence:** High for the platform; low for the prize.

**Entry 19: Snorkel AI Open Benchmarks Grants**
- A $30M commitment (up from $3M), with rolling review. Apply at https://benchmarks.snorkel.ai/apply/.
- Three tracks: propose a benchmark (expert data, engineering support, compute); a Research Fellowship for postdocs, PhD students and domain experts; and red-teaming your benchmark.
- Funded projects are listed at https://benchmarks.snorkel.ai/funded-benchmarks/.
- Sources: [Snorkel grants](https://benchmarks.snorkel.ai/); [Snorkel press](https://snorkel.ai/press/snorkel-ai-highlights-first-wave-of-open-benchmarks-grants-projects/)
- **Status:** OPEN, rolling. A February 2026 post said selections would be quarterly; current pages say rolling.
- **Confidence:** Medium-high.

**Entry 20: GPQA (historical per-question pay model)**
- Question writers got a $10 base per question plus validation bonuses, about $95/hr on average. — [secondary summary](https://aryanbhasin.com/readings/gpqa-benchmark). Not verified against the paper.
- **Confidence:** Low.

**Entry 21: Paid expert-writing platforms (not benchmarks with open calls)**
- Listings from xAI, micro1, Mercor, Handshake AI and Alignerr pay experts to write, solve or audit hard test items, mostly at $45–150/hr. — [Origin Data Partners guide (secondary)](https://origindatapartners.com/guides/ai-benchmark-question-writer-jobs)
- Mercor is reported at $150–220/hr for specialists. — [MoneyPantry (secondary)](https://moneypantry.com/get-paid-answer-questions/)
- These are paid jobs with no co-authorship. **Confidence:** Low.

**Entry 22: ScholarCatalyst (arXiv 2610.02202)**
- Recruited first authors of oral, spotlight and award papers from 2025–2026 AI conferences to validate items (search snippet only). — [arXiv](https://arxiv.org/pdf/2610.02202)
- **Status:** Historical, invite-only. **Confidence:** Low.

### Inferences
- **Co-authorship thresholds vary widely:**
  - TB-Science: 1 merged task (1 point).
  - ALE: 1 "last-exam-level" task or 3 near-term tasks.
  - PALE: 3 credits, roughly 5 tasks if they share a persona.
  - RSI Bench: 1 selected task.
  - HLE: 1 accepted question (historical).
- Several programs tie difficulty to named frontier models (ALE uses GPT-6 Astra and Claude Opus 5.5; PALE uses a roster dated Dec 1, 2026). The bar will shift as models change.

### Gaps
- Not researched in depth because of the tool budget: GDPval (OpenAI), BrowseComp/SimpleQA community calls, Surge/Mercor/CAIS co-authorship calls other than PLE, and BIG-bench-style successors. I found no evidence of open public calls for these. GDPval and BrowseComp appear to be built in-house or by vendors, but this is unverified.
- FrontierMath per-problem pay amounts are not published.
- "OpenRSI-Index v0.1" was mentioned in a LinkedIn-based search summary as inviting tasks for co-authorship, but no primary source was found.

## What are deadlines and submission channels?

### Takeaway
As of Dec 6, 2026:
- **Open with no deadline:** ALE, PALE, RLE, Snorkel grants, Kaggle Community Benchmarks.
- **Open but informal:** FrontierMath Open Problems (by email).
- **Just closed:** TB-Science 1.0 (Dec 1, 2026), RSI Bench cohort 1 (Nov 1, 2026).
- **Closed:** PinchBench v2 (Apr 15, 2026), the HLE prize round (2024).
- **Unclear:** HLE late or Rolling submissions.

### Cited Findings

| Effort | Status (Dec 6, 2026) | Deadline evidence | Channel |
|---|---|---|---|
| Agents' Last Exam | Open, rolling | "Task collection is ongoing"; author list refreshed quarterly ([FAQ](https://agents-last-exam.org/faq)) | agents-last-exam.org/submit (sign-in); GitHub rdi-berkeley/agents-last-exam |
| PALE | Open | Launched Nov 15, 2026; no deadline ([GitHub](https://github.com/MatrAIx-ai/Personal-Agents-Last-Exam)) | GitHub proposal PRs; Discord discord.com/invite/knVyQQnRFa |
| Robots' Last Exam | Open (apply) | Pilot Nov 2026; open-source release planned Dec 2026 ([contribute](https://robots-last-exam.com/contribute/)) | robots-last-exam.com/next/apply; contribute@robots-last-exam.com |
| HLE / HLE-Rolling | Unclear | 79 questions added 07/27/2026 ([changelog](https://github.com/centerforaisafety/hle/blob/main/hle-rolling-changes.txt)) | agi.safe.ai/submit (JS page, unverified); agibenchmark@safe.ai |
| RSI Bench | Cohort closed | Final 50 selected Nov 1 ([guidelines](https://rsi-benchmark.com/guidelines)) | rsi-benchmark.com/contribute/interest; rsi-bench@scale.com |
| FrontierMath Open Problems | Rolling (informal) | No deadline ([FAQ](https://epoch.ai/frontiermath/open-problems/about/faq)) | math@epoch.ai |
| Terminal-Bench-Science 1.0 | Just closed | Deadline Dec 1, 2026 ([contribute](https://www.terminal-bench-science.ai/contribute)) | Airtable form, then GitHub PR; Discord |
| PinchBench v2 | Closed | Through Apr 15, 2026 ([Kilo](https://blog.kilo.ai/p/pinchbench-v2-call-for-contributors)) | GitHub pinchbench/skill |
| Kaggle Community Benchmarks | Open platform | Launched Jan 14, 2026 ([Google](https://blog.google/innovation-and-ai/technology/developers-tools/kaggle-community-benchmarks/)) | kaggle.com/benchmarks |
| Snorkel Open Benchmarks Grants | Open, rolling | Rolling review ([Snorkel](https://benchmarks.snorkel.ai/)) | benchmarks.snorkel.ai/apply/ |
| Benchmarks' Last Exam / World Models' / ILE / JockeyBench / EHLE / RadLE / PLE / HLE-Verified | No call found | Not applicable | Not applicable |

### Inferences
- The live "Last Exam" calls are all GitHub- or web-form-based and depend on Discord. None pays cash, so the directory should mark them as "co-authorship only."
- RSI Bench is the only 2026 call found that offers both per-task pay and co-authorship. Users should be told to watch for a second cohort.

### Gaps
- I did not check the Discords or X feeds for unannounced new rounds, such as RSI Bench cohort 2, HLE-Rolling intake, or TB-Science after 1.0.
- RLE has not published an authorship threshold.
- The PLE contributor pool is vendor-internal (Mercor); how an engineer would join it was not verified because the Mercor blog returned 403.
