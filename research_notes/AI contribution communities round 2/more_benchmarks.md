# More AI Benchmarks / Eval Efforts Recruiting Outside Contributors (Round 2, as of Dec 6, 2026)

Scope: efforts NOT in the already-covered list (HLE, ALE, PALE, Robots' LE, PLE, Terminal-Bench*, Harbor, RSI Bench, FrontierMath Open Problems, PinchBench, Kaggle Community Benchmarks, Snorkel grants, Inspect Evals, OpenAI Evals, BIG-bench, tau2-bench, LMArena). 27 entries below, split into open/rolling, then closed/historical, then paid-vendor/internal-expert programs. Each entry lists organizer, URLs seen, status, contributor work, credit, eligibility, skill level, dates, and confidence. I only list URLs I actually saw in search results or fetched pages.

## Q1. Which efforts have an OPEN or ROLLING contributor call as of Dec 2026?

### Takeaway
Confirmed open or rolling routes for directory listing: **First Proof Batch 4** (call announced Dec 1, 2026), **LegalBench 2** (ongoing, co-authorship), **SlopCodeBench/SCBench** (points-based co-authorship, no deadline), **Google DeepMind Formal Conjectures** (Lean PRs, rolling), the **MLCommons AIRR working group** (free volunteer membership), **erdosproblems.com** (community comments and progress tracking), and the **Global PIQA / MRL interest form** for future rounds. The strongest co-authorship offers are LegalBench 2, SCBench, and the MRL/Global PIQA series.

### Cited Findings

**1. First Proof (Batch 4)** — confidence: high for dates, low for terms
- Organizer: First Proof (an effort led by mathematicians; Batch 2 overseen by the "First Proof Foundation"). Site: https://1stproof.org ; paper: https://arxiv.org/abs/2602.05192 — [1stproof.org](https://1stproof.org); [IEEE/Simons coverage](https://simons.berkeley.edu/news/ai-systems-solve-many-not-all-research-level-math-problems-rigorous-new-benchmark)
- What it is: research mathematicians post unpublished research-level problems with encrypted solutions, then grade AI attempts. Batch 1 had 10 problems from 11 mathematicians (Feb 5, 2026). In Batch 2 (Mar–Jun 2026), 4 AI systems were graded by about 30 expert mathematicians — [arXiv 2602.05192](https://arxiv.org/html/2602.05192); [Simons Institute](https://simons.berkeley.edu/news/ai-systems-solve-many-not-all-research-level-math-problems-rigorous-new-benchmark)
- Timeline: Batch 1 problems Feb 5, 2026, solutions Feb 13. Batch 2 announced Mar 14, results Jun 10. Community Experiment Week #1 from Jun 17, Week #2 from Jul 1. Batch 3 announced Aug 25 with a "call for submissions", results Oct 14. **Batch 4 announced Dec 1, 2026 with a "call for submissions"** (PDF at 1stproof.org/assets/docs/batch4-call-for-submissions.pdf) — [1stproof.org](https://1stproof.org)
- Contributor roles: the site invites mathematicians to contribute via contact@1stproof.org. Grading is done mostly by graduate students and postdocs. There is no formal referee application. The site does not say whether the Batch 3/4 "calls for submissions" target AI teams, problem contributors, or both — [1stproof.org](https://1stproof.org)
- Status: **OPEN (Batch 4 call, Dec 1, 2026)**. Audience and deadline are unverified because the PDF could not be read.
- Skill: research mathematician (problem authors); PhD student or postdoc (graders).

**2. LegalBench 2 (LB2)** — confidence: medium-high
- Organizer: the Stanford LegalBench team. Contact Neel Guha (nguha@cs.stanford.edu / neelguha@gmail.com). Page: https://neelguha.github.io/legalbench2.html ; original: https://hazyresearch.stanford.edu/legalbench and https://hazyresearch.stanford.edu/legalbench/contribute — [LB2 page](https://neelguha.github.io/legalbench2.html)
- What contributors do: submit (a) a task idea, or (b) task data, meaning an idea plus instructions that meet quality standards. The datasets are for "legal autograders", which measure whether AI judges legal work the way expert attorneys do. Lawyers with suitable work product are invited to discuss contributing it — [LB2 page](https://neelguha.github.io/legalbench2.html)
- Credit: "Contributors who make meaningful contributions will be credited as co-authors." Task-data contributors get co-authorship; the page doesn't say whether idea-only contributors do — [LB2 page](https://neelguha.github.io/legalbench2.html)
- Form: https://docs.google.com/forms/d/e/1FAIpQLSekltQav_5YoMYAWR3jGmiU1xDN3Y33JDHbYyDQVhAoHkF3Mw/viewform?usp=dialog — [LB2 page](https://neelguha.github.io/legalbench2.html)
- Eligibility: none stated. Aimed at lawyers, law firms, legal organizations, and AI experts. No jurisdiction limits stated.
- Status: **ROLLING ("ongoing project"), no deadline posted**. I found no 2026-dated announcement, so the date evidence is weak.
- Background: the original LegalBench (NeurIPS 2023 D&B) was built from about 40 collaborators' contributed tasks — [LegalBench](https://hazyresearch.stanford.edu/legalbench)
- Skill: practicing lawyer or legal scholar.

**3. SlopCodeBench (SCBench)** — confidence: high (terms), medium (status)
- Organizer: SprocketLab (GitHub org; the University of Wisconsin affiliation is not verified here). Site: https://www.scbench.ai/contributing ; GitHub: github.com/SprocketLab/slop-code-bench ; Discord: discord.gg/BrC4BA9sVj — [SCBench contributing](https://www.scbench.ai/contributing)
- What contributors do: build a benchmark of iterative spec changes for coding agents. Point values: author a problem (10 pts: base spec, 3–6 checkpoints, ground truth, tests); add a checkpoint (3); improve tests (4); "de-slopify" a solution (3 each); agent adapter (5, after parity experiments); detection rules (0.1 per rule); infrastructure (1–10) — [SCBench contributing](https://www.scbench.ai/contributing)
- Credit: **one complete problem earns authorship** on a paper planned for a top-tier ML venue. Author order follows points. No payment — [SCBench contributing](https://www.scbench.ai/contributing)
- Rules: specs must be human-written. Each checkpoint should take a human about 3–8 hours, and each problem must be tested with at least one agent.
- Status: **ROLLING (no deadline listed)**.
- Skill: experienced software engineer.

**4. Formal Conjectures (Google DeepMind)** — confidence: high
- Organizer: Google DeepMind. GitHub: https://github.com/google-deepmind/formal-conjectures ; guide: https://google-deepmind.github.io/formal-conjectures/contribute ; Zulip: leanprover.zulipchat.com channel "Formal-conjectures" — [Contribute page](https://google-deepmind.github.io/formal-conjectures/contribute)
- What it is: an evolving Lean 4/mathlib benchmark of open-problem statements. One summary cites 2,615 statements, including 1,029 open conjectures — [GitHub search summary](https://github.com/google-deepmind/formal-conjectures); paper [arXiv 2605.13171](https://arxiv.org/html/2605.13171v1)
- What contributors do: formalize conjectures from the literature, Wikipedia, MathOverflow, OEIS, Erdős problems, or Millennium problems; open issues; claim "good first issue" items; fix misformalizations ("especially appreciated"); improve AMS tags and references — [Contribute page](https://google-deepmind.github.io/formal-conjectures/contribute)
- Credit: no bounty or co-authorship mentioned; credit is GitHub commit history. Requires signing the Google CLA.
- Status: **ROLLING (open-source PRs)**.
- Skill: Lean 4 + undergraduate/graduate math.

**5. MLCommons AI Risk & Reliability (AIRR) working group (AILuminate)** — confidence: medium
- Organizer: MLCommons. Pages: https://mlcommons.org/?p=727 (AIRR working group), https://mlcommons.org/?p=1081 (Get Involved) — [AIRR WG](https://mlcommons.org/?p=727); [Get Involved](https://mlcommons.org/?p=1081)
- What contributors do: join workstreams (Agentic, Multimodal, Security, Scaling & Analytics) that build AILuminate safety benchmarks. The page says "no prior experience is needed to volunteer" — [AIRR WG](https://mlcommons.org/?p=727)
- Membership: individuals and academics can join free. Affiliates can join open working groups as silent participants but not benchmarks; some groups need full membership — [Get Involved](https://mlcommons.org/?p=1081)
- 2026 activity: a culturally specific multimodal benchmark (research release planned summer 2026) — [MLCommons Mar 2026](https://mlcommons.org/2026/03/airr-multilingual-apac). Global Assurance Program — [Feb 2026](https://mlcommons.org/2026/02/ailuminate-global-assurance/). Continuous Prompt Stewardship — [Apr 2026](https://mlcommons.org/2026/04/continuous-prompt-stewardship/)
- Credit: working-group membership and authorship on MLCommons papers (the AILuminate paper had a large author list). The authorship policy itself was not verified.
- Status: **ROLLING membership**. No dated 2026 "open call" found.
- Skill: ML/safety researcher, policy expert, or engineer.

**6. erdosproblems.com (Thomas Bloom) + Terence Tao's AI-contributions wiki** — confidence: medium
- Organizer: Thomas Bloom (site launched 2023). It tracks about 1,179 problems, 41% solved — [arXiv 2601.22401](https://arxiv.org/html/2601.22401)
- What contributors do: post solutions, literature finds, and AI-assisted proofs in the site's comment threads. Bloom added comments in late 2025. Tao keeps a GitHub wiki tracking AI contributions; AI helped move about 100 problems to "solved" — [Quanta Aug 3, 2026](https://www.quantamagazine.org/how-ai-tore-through-a-mathematical-community-20260803/); [Sci Am PDF](https://people.math.harvard.edu/~williams/scientificamerican2.pdf)
- Credit: informal (attribution on the site and in papers). No co-authorship program.
- Status: **ROLLING (community site)**. It is a problem database, not a formal benchmark call, so list it as an "AI-for-math community".
- Skill: research mathematician (Lean optional).

**7. Global PIQA / MRL Shared Task series (future rounds)** — confidence: high
- Organizer: the MRL Workshop benchmark team (contact mrlbenchmarks@gmail.com). Site: https://mrlbenchmarks.github.io/ ; archive: https://mrlbenchmarks.github.io/previous_tasks.html — [MRL site](https://mrlbenchmarks.github.io/)
- Status: the 2025 Global PIQA intake is closed. The site says Global PIQA "is no longer accepting submissions, but fill out the interest form and we'll be in touch about future projects" — [Global PIQA](https://mrlbenchmarks.github.io/). The archive page mentioned accepting languages not yet included, which conflicts with the live site — [archive](https://mrlbenchmarks.github.io/previous_tasks.html)
- See entry 8 for the 2026 round, which is now closed.

## Q2. Which efforts are CLOSED or historical but had 2025–2026 contributor calls or credit offers?

### Takeaway
Many 2025–2026 calls have closed: MRL 2026 (Aug 14), INFORMS OR-Bench (Aug 31), AgentX-AgentBeats (June 2), the 2025 Global PIQA shared task, METR's task bounty (paused), and ETP (done). These are good "historical / watch for next round" listings. Most offered co-authorship to every accepted contributor (Global PIQA, MRL, INFORMS OR-Bench) or cash prizes (AgentBeats).

### Cited Findings

**8. MRL 2026 Shared Task (multilingual + audio QA benchmark)** — confidence: high
- Organizer: MRL Workshop @ EMNLP 2026. Site: https://mrlbenchmarks.github.io/ ; Discord: https://discord.gg/35tgtC36eT ; GitHub: https://github.com/mrlbenchmarks ; HF: https://huggingface.co/mrlbenchmarks ; interest form: https://docs.google.com/forms/d/e/1FAIpQLSeFeJihiU8UHmb51zuBtLGfa1xq5Lf3tWfZ9EJz2Ud0UiC3Yw/viewform — [MRL site](https://mrlbenchmarks.github.io/)
- What contributors do: write language- and culture-specific QA pairs (ECLeKTic-style format), then record audio after approval — [MRL site](https://mrlbenchmarks.github.io/)
- Credit: "All accepted submission authors will be included on the resulting benchmark paper." — [MRL site](https://mrlbenchmarks.github.io/)
- Dates: call released Jun 8, 2026; info session Jul 10; **data due Aug 14, 2026**; decisions Sep 2026; paper early Oct 2026; workshop Oct 24–29, 2026 — [MRL site](https://mrlbenchmarks.github.io/)
- Eligibility: none. Low-resource and non-prestige variety speakers especially encouraged.
- Status: **CLOSED (historical, 2026)**. Interest form available for future rounds.
- Skill: native/fluent speaker; no degree needed.

**9. Global PIQA (MRL 2025 Shared Task)** — confidence: high
- Organizer: same MRL team. Paper: https://arxiv.org/abs/2510.24081v1 — [arXiv](https://arxiv.org/html/2510.24081v1)
- 116 language varieties, 350+ contributors from 65+ countries. "All contributors were offered authorship on this paper, and the vast majority chose to be authors." Recruited via EleutherAI Discord, LINGUIST List, Masakhane, X, Bluesky, and LinkedIn — [arXiv 2510.24081](https://arxiv.org/pdf/2510.24081)
- Status: **CLOSED (historical, 2025)**. The dataset is CC-BY-SA 4.0 and for evaluation only.
- Skill: native speaker.

**10. INFORMS community benchmark for LLMs on optimization modeling ("OR-Bench")** — confidence: high
- Organizers: Jim Dai, Ruihao Zhu, Jinsong Liu (Cornell); Dick den Hertog (UvA); Dongdong Ge, Kuo Liang, Jianghao Lin (SJTU); Connor Lawless, Madeleine Udell (Stanford); Zi Ling (UChicago); Hanzhang Qin, Chung-Piaw Teo (NUS); Wolfram Wiesemann (Imperial). Post: https://connect.informs.org/discussion/call-for-contributions-a-community-benchmark-for-llms-on-optimization-modeling ; contact or.bench2026@gmail.com — [INFORMS post](https://connect.informs.org/discussion/call-for-contributions-a-community-benchmark-for-llms-on-optimization-modeling)
- What contributors do: submit real-world OR/MS optimization modeling problems that frontier LLMs get wrong (production planning, supply chain, routing, scheduling, healthcare ops).
- Credit: accepted contributors are invited as **co-authors** on a paper. The *Management Science* EIC supports the project, with expedited review agreed.
- Dates: posted Jun 11, 2026; **contributions through Aug 31, 2026**; rolling review in about 2 weeks.
- Status: **CLOSED (deadline passed)**. Worth watching because it is described as a "living benchmark".
- Skill: OR/MS researcher or practitioner.

**11. AgentX–AgentBeats Competition (Berkeley RDI)** — confidence: high
- Organizer: Berkeley RDI + Agentic AI MOOC. Pages: https://rdi.berkeley.edu/agentx-agentbeats ; platform https://agentbeats.dev ; Discord https://discord.gg/uqZUta3MYa ; paper arXiv 2606.13608 — [RDI page](https://rdi.berkeley.edu/agentx-agentbeats); [announcement](https://berkeleyrdi.substack.com/p/announcing-agentx-agentbeats-competition)
- What contributors do: Phase 1 ("green" agents) build new or improved agentified benchmarks. Phase 2 ("purple" agents) build agents that compete on them.
- Credit: over $1M in prizes and resources. Example track prizes: Lambda Agent Security $5k/$3k/$1k per phase; Sierra τ²-Bench $2.5k/$1.5k/$1k; OpenEnv Challenge $10k in HF credits; Agentic AI Summit tickets — [RDI page](https://rdi.berkeley.edu/agentx-agentbeats); [search summary of track pages](https://begin.berkeley.edu/opportunity/agentx-agentbeats-competition/)
- Dates: Phase 1 Oct 16, 2025–Jan 31, 2026. Phase 2 Mar 2–Jun 2, 2026, in 4 sprints. Winners are listed on the page. No new season announced — [RDI page](https://rdi.berkeley.edu/agentx-agentbeats)
- Status: **CLOSED (historical)**. Open to anyone (student-friendly via the MOOC).
- Skill: intermediate–advanced ML/agent engineer.

**12. METR Task Bounty (fed HCAST)** — confidence: high
- Organizer: METR. Guide: https://taskdev.metr.org/introduction/ ; ideas: https://taskdev.metr.org/ideas ; 2023 post https://metr.org/blog/2023-12-16-bounty-diverse-hard-tasks-for-llm-agents/ — [METR taskdev](https://taskdev.metr.org/introduction/)
- Terms: previously paid **$300 per hour of professional completion time** (more for valuable tasks). The 2023 terms were 3x the human cost plus a bonus. 46 of HCAST's 189 tasks came from the bounty — [HCAST arXiv 2503.17354](https://arxiv.org/html/2503.17354v1)
- Status: **PAUSED indefinitely**: "paused to new submissions indefinitely" — [METR taskdev](https://taskdev.metr.org/introduction/)
- Skill: senior SWE / ML / cybersecurity engineer.

**13. Equational Theories Project (Terence Tao)** — confidence: high
- Crowdsourced Lean project announced Sep 25, 2024. Resolved all implications among 4,694 magma laws by Apr 14, 2025. Final report arXiv 2512.07087 (Dec 2025) — [arXiv](https://arxiv.org/html/2512.07087v2); Zulip archive https://leanprover-community.github.io/archive/stream/458659-Equational/topic/Writing.20the.20paper.html
- Credit: contributors were listed as paper authors (per the Zulip "Writing the paper" thread; exact policy not re-verified).
- Status: **CLOSED (historical)**. No 2026 successor project found.

**14. ARC-AGI-3 game ideas (ARC Prize Foundation)** — confidence: low-medium
- The ARC-AGI-3 page invited anyone to submit game concepts ("Great ideas can come from anyone, anywhere"). Donations over $5,000 fund one new game — [arcprize.org/arc-agi/3](https://arcprize.org/arc-agi/3)
- ARC-AGI-3 launched Mar 25, 2026 with "hundreds of original turn-based environments, each handcrafted by a team of human game designers" — [launch blog](https://arcprize.org/blog/arc-agi-3-launch). ARC Prize 2026 competition: https://arcprize.org/competitions/2026
- Status: **UNCLEAR**. The page seems to predate the launch; no current idea-submission process confirmed.

**15. Dynamic-SUPERB Phase-2 (spoken language models)** — confidence: high (historical)
- A call for tasks opened Mar 2024 and grew the benchmark from 55 to 180 tasks via GitHub proposals with assigned editors (ICLR 2025) — [arXiv 2411.05361](https://arxiv.org/pdf/2411.05361)
- Status: **CLOSED (historical, pre-2025)**. Included for completeness; next phase not found.

**16. BLEnD → SemEval-2026 Task 7 (Everyday Knowledge Across Languages & Cultures)** — confidence: medium
- Expanded BLEnD to 30+ language–culture pairs, mostly low-resource. Language leads recruited annotators directly; Prolific was used for high-resource languages — [SemEval 2026](https://aclanthology.org/2026.semeval-1.455/); [review](https://www.themoonlight.io/review/semeval-2026-task-7-everyday-knowledge-across-diverse-languages-and-cultures). Repo: https://github.com/BLEnD-SemEval2026/SemEval-2026-Task-7
- Status: **CLOSED (shared task done)**. No open annotator call found.

**17. ScholarCatalyst (Stanford et al.)** — confidence: medium
- 207 source papers contributed by 184 researchers, giving 894 author-validated queries. The paper says contributors "will be acknowledged in our paper and the public release" (acknowledgment, not co-authorship). arXiv Oct 1, 2026 — [arXiv 2610.02202](https://arxiv.org/pdf/2610.02202); [Pebblous summary](https://blog.pebblous.ai/blog/scholarcatalyst-inspiring-paper-benchmark/en/)
- Contributor role: CS paper lead authors name the papers that inspired their work.
- Status: **CLOSED (data collected)**. No open call found.

**18. CritPt (physics research benchmark)** — confidence: high (historical)
- 50+ active physics researchers from 30+ institutions (led by Argonne / UIUC). All contributors hold a physics PhD or are active PhD students. Over 40 expert hours per challenge — [arXiv 2509.26574](https://arxiv.org/html/2509.26574v3). Site critpt.com (not fetched).
- Status: **CLOSED / UNCLEAR**. No public call for new problems found.

**19. Global-MMLU and INCLUDE (Cohere Labs community + EPFL)** — confidence: medium
- Global-MMLU (42 languages) "keeps evolving through open science collaboration with independent contributors" — [Cohere](https://cohere.com/research/globalmmlu); [arXiv 2412.03304](https://arxiv.org/pdf/2412.03304). INCLUDE (44 languages, regional exams) by EPFL, ETH, and Cohere Labs, with the "Cohere For AI Community" as an affiliation — [arXiv 2411.19799](https://arxiv.org/html/2411.19799v1); [EPFL](https://actu.epfl.ch/news/beyond-translation-making-ai-multicultural/)
- Status: **HISTORICAL** (2024–25 papers). Route in: the Cohere Labs Open Science Community (not verified as open in Dec 2026).

**20. AfriMed-QA** — confidence: medium
- 15,000 pan-African medical QA items from 16 countries and 32 specialties. 379 raters (58 clinicians) gave 37,435 ratings — [arXiv 2411.15640](https://arxiv.org/html/2411.15640v4); [Google Research](https://research.google/pubs/afrimed-qa-a-pan-african-multi-specialty-medical-question-answering-benchmark-dataset/)
- Status: **HISTORICAL** (ACL 2025). How contributors were recruited is not verified.

**21. Frontier-CS / FrontierCS 2** — confidence: medium
- Open-ended CS benchmark (156 problems in v1 to 240 in ICML 2026). GitHub https://github.com/FrontierCS/Frontier-CS ; site frontier-cs.org ; Discord discord.gg/k4hd2nU4UE (README also shows discord.gg/Mhd6CZeQa). The README links a CONTRIBUTING.md, but no problem-contribution credit policy is visible. SUBMIT.md covers **leaderboard solution submissions**. FrontierCS 2 was announced Oct 20, 2026 — [GitHub README](https://github.com/FrontierCS/Frontier-CS); [arXiv 2512.15699](https://arxiv.org/html/2512.15699)
- Status: **UNCLEAR for problem contributions**; open for solution submissions.

## Q3. Which are paid-expert or vendor programs (GDPval-style, Mercor/Scale) rather than open calls?

### Takeaway
GDPval, APEX, RLI, HealthBench Professional, FrontierMath Tier 4, and FrontierScience were built by recruited or contracted professionals, not public calls. The way in is the vendor platform (Mercor, Outlier/Scale, Upwork) or a direct contract. Pay rates are mostly undisclosed; Outlier listings advertised up to $50/hr and up to $318 per research challenge, with a mention of paper co-authorship.

### Cited Findings

**22. GDPval (OpenAI)** — confidence: high
- 44 occupations in the 9 top GDP industries; 1,320 tasks (220-task gold set open-sourced). Experts needed **4 or more years of occupational experience** (average about 14 years), and they wrote tasks plus rubrics. Graders come from the same occupations — [OpenAI](https://openai.com/index/gdpval); [arXiv 2510.04374](https://arxiv.org/html/2510.04374v1)
- Status: **CLOSED / internal recruitment** (no public call). Pay not disclosed.

**23. Mercor APEX family (APEX v1, APEX-Agents, APEX-SWE)** — confidence: medium
- APEX v1: 76 experts (mean 7.25 years of experience), later 137, in law, medicine, banking, and consulting. Experts start as contributors and can be promoted to reviewers. APEX-Agents surveyed 227 Mercor experts — [arXiv 2509.25721](https://arxiv.org/html/2509.25721v2); [arXiv 2601.14242](https://arxiv.org/pdf/2601.14242); [methodology](https://www.mercor.com/apex/methodology/); [APEX-SWE blog Dec 21, 2025](https://www.mercor.com/blog/introducing-apex-swe-benchmark)
- Paper authors are Mercor staff; expert contributors are not listed as co-authors (by version). Route in: Mercor's paid expert marketplace.
- Status: **ROLLING via the paid platform**, not an open benchmark call.

**24. Remote Labor Index (Scale AI + CAIS)** — confidence: high
- 240 projects from 358 verified Upwork freelancers in 23 domains, worth $143,991 combined — [arXiv 2510.26787](https://arxiv.org/html/2510.26787v1); [Scale blog](https://scale.com/blog/rli)
- Status: **CLOSED (historical)**; freelancers were paid for existing work products.

**25. HealthBench Professional (OpenAI)** — confidence: medium-high
- 190 physicians from 50 countries and 26 specialties wrote and reviewed real clinician chats in a multi-stage physician pipeline (Apr 2026) — [arXiv 2604.27470](https://arxiv.org/pdf/2604.27470)
- Status: **CLOSED / internal recruitment**. Authorship and pay terms not verified.

**26. FrontierMath Tier 4 (Epoch AI)** — confidence: high
- Writers were mostly math professors and postdocs, each "contracted to conduct a several-week research project culminating in one problem". 30 mathematicians attended the May 2025 FrontierMath Symposium — [Epoch Tier 4](https://epoch.ai/frontiermath/tier-4); [symposium](https://frontiermath-symposium.epoch.ai/about)
- Pay not disclosed. **CLOSED/contract** (Open Problems is excluded as already covered).

**27. Scale AI Outlier "HLE" expert listings** — confidence: low
- Search snippet: an Outlier physics listing (outlier.ai/hle/physics) advertised "up to $50 per hour" and "up to $318 per research challenge", and mentioned co-authoring a research paper — [search result](https://outlier.ai/hle/physics). **The URL returned 404 when fetched on Dec 6, 2026**, so this is likely expired.
- Status: **CLOSED / unverifiable**.

Related (no open call): OpenAI FrontierScience, whose questions were written by 42 former international olympiad medalists or coaches (search summary only). ProfBench, which used PhD/MBA annotators — [arXiv 2510.18941](https://arxiv.org/pdf/2510.18941).

### Inferences
- In Dec 2026 the most durable entry points are standing open-source or community processes (Formal Conjectures, SCBench, LegalBench 2, MLCommons AIRR, erdosproblems.com) and recurring series with predictable yearly calls (MRL shared task around June–August; First Proof batches roughly quarterly; ARC Prize yearly).
- The "co-authorship for every accepted contributor" model (HLE-style) has spread to multilingual (Global PIQA, MRL), OR/optimization (INFORMS), legal (LB2), and coding (SCBench) benchmarks. Paid-per-hour models are mostly vendor-run (METR, now paused; Mercor; Outlier/Scale).
- Big-lab expert benchmarks (GDPval, HealthBench Professional, APEX, RLI) recruit through vendor platforms, so a directory should list the platform rather than the benchmark as the way in.

### Gaps
- First Proof Batch 4 call PDF (Dec 1, 2026) could not be parsed, so its audience (AI teams vs. problem-contributing mathematicians), deadline, and credit are unverified.
- I found no open contributor calls for BrowseComp/SimpleQA, SWE-Lancer, MLE-bench, PaperBench, Toolathlon, GAIA/GAIA2, OSWorld-Verified, LiveBench/LiveCodeBench, SciCode, CURIE, LAB-Bench, or FinanceBench. Not enough tool budget was left to check each one; treat them as "no call found", not "confirmed none".
- I found no new "X's Last Exam" variants beyond the covered list. HLE-Diamond (reportedly Sep 22, 2026) and HLE-Rolling show up only in Wikipedia and secondary sources, unverified.
- No Surge AI co-authorship program found. No dated 2026 MLCommons "open call" found, only the standing membership route.
- Not checked: NeurIPS D&B-linked community calls; IOAI "call for tasks" (ioai-official.org/call-for-tasks; IOAI 2026 task-idea deadline Dec 1, 2025; IOAI 2027 call exists). That is an AI olympiad for high-schoolers, not a model benchmark, so it is excluded from the count.
- RSI's First Exam (github.com/RSI-Index/RSIs-First-Exam, PR #69 adding co-authorship details, Sep 2026) may be different from the covered "RSI Bench". Needs a check for duplication.
