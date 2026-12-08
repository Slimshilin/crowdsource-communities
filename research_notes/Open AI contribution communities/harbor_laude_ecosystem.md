# Harbor / Laude Institute / Terminal-Bench Ecosystem — Contribution Inventory (as of 2026-12-05)

Research method note: ~15 web searches/fetches. harborframework.com could not be fetched directly (blocked by fetch tool), but its adapter guide page 308-redirects to the source file in the harbor-framework/harbor GitHub repo, which was read. Most dates below come from primary pages (tbench.ai, laude.org, GitHub, arXiv/HF papers). Where a page gave no date, that is stated.

Discord caveat: several different Discord invite codes appear on official pages (discord.gg/ZvcWupVXjz, discord.com/invite/2Pe5uWGcV3, discord.gg/zvPebPkRRw, discord.gg/6xWPKhGDbA, discord.gg/QVvyhRw5UQ). The OpenThoughts-Agent README calls its invite "the terminal-bench Discord", and TB-Science/TB3/Harbor-Index all point to channels (#tb-science, #tb-3, #adapters-announcements) that appear to live in one shared Terminal-Bench/Harbor server. These are most likely different invites to the same server, but I did not verify that by joining.

## Q1: Inventory of efforts (one entry each)

### Takeaway
The ecosystem centers on Harbor (the framework) and one shared Terminal-Bench/Harbor Discord. The main contribution routes are Harbor adapters, which earn author credit on the Harbor Adapters paper and have API costs covered; Terminal-Bench 3.0 tasks, which earn acknowledgment ranked by accepted-task count; Terminal-Bench-Science tasks, whose 1.0 PR window closed Dec 1, 2026; OpenThoughts-Agent research collaboration; and Laude Slingshots grants, which accept applications on a rolling basis.

### Cited Findings

**1. Harbor (framework)**
- Organizer: Harbor Framework team / Laude Institute ecosystem, "from the creators of Terminal-Bench". Type: framework (agent evals and RL rollouts). It runs agents such as Claude Code, OpenHands, and Codex CLI, builds and shares benchmarks, runs in parallel on cloud providers (e.g., Daytona), and generates RL rollouts. — [GitHub harbor-framework/harbor](https://github.com/harbor-framework/harbor)
- URLs: GitHub https://github.com/harbor-framework/harbor ; docs https://www.harborframework.com/docs ; Discord linked in README: discord.gg/QVvyhRw5UQ — [GitHub README](https://github.com/harbor-framework/harbor)
- Repo has a CONTRIBUTING.md and an `adapters/` directory. ~7.8k stars, ~2.4k forks at time of fetch. No bounties mentioned. Citation: Zenodo DOI 10.5281/zenodo.20953922, credited to "Harbor Framework Team". — [GitHub README](https://github.com/harbor-framework/harbor)
- CONTRIBUTING.md rules:
  - Contributors "must understand the code you contribute". Coding agents are allowed, but agent use must be disclosed, and PR descriptions must be human-written.
  - Enable "Allow edits by maintainers" on fork PRs.
  - New agent, sandbox, or plugin integrations are welcome if at least one user requested them.
  - Changes to the Harbor format or core interfaces need an RFC PR in `rfcs/` first.
  - CONTRIBUTING.md does not cover adapters, datasets, credit, or Discord; those are in the adapter docs.
  — [Harbor CONTRIBUTING.md](https://github.com/harbor-framework/harbor/blob/main/CONTRIBUTING.md)
- Status: rolling (open-source repo, active). Skill level: intermediate Python/Docker. Confidence: high.

**2. Harbor registry / Harbor Hub (datasets)**
- The Harbor README references a `registry.json` in the repo and a `harbor datasets list` command for browsing third-party benchmarks. Example usage: `harbor run --dataset terminal-bench@2.0 --agent claude-code`. — [GitHub harbor-framework/harbor](https://github.com/harbor-framework/harbor)
- A hosted hub exists at hub.harborframework.com. Harbor-Index 1.0 is published there: https://hub.harborframework.com/datasets/harbor-index/harbor-index-1.0 — [tbench.ai Harbor-Index post](https://www.tbench.ai/news/harbor-index)
- The adapter guide's steps include "register the dataset", and dataset.toml should include "adapter author credits". — [Harbor adapter guide (GitHub source of harborframework.com/docs/datasets/adapters-human)](https://github.com/harbor-framework/harbor/blob/26106c6d9c66848a1440faf5724d336affac52aa/docs/content/docs/datasets/adapters-human.mdx)
- Confidence: medium. I did not read the hub's own pages about dataset submission.

**3. Harbor Adapters (community-contributed benchmark ports)**
- What contributors do: port an existing benchmark into the Harbor task format under `adapters/{adapter-name}/`. There are 9 steps: understand the benchmark, write the adapter code, verify oracle solutions (they must reach 100% reward), plan parity and agents, run parity experiments (same agents, models, and settings on the original and Harbor versions, reported as mean ± sample SEM, results "should be comparable"), record results, upload results, register the dataset, and document and submit. Open a "[WIP] Adapter: {adapter_name}" PR once the oracle tests pass. — [Adapter guide](https://github.com/harbor-framework/harbor/blob/26106c6d9c66848a1440faf5724d336affac52aa/docs/content/docs/datasets/adapters-human.mdx)
- Support: "We cover API costs for parity experiments." — [Adapter guide](https://github.com/harbor-framework/harbor/blob/26106c6d9c66848a1440faf5724d336affac52aa/docs/content/docs/datasets/adapters-human.mdx)
- Wanted list: an "Adapter List" spreadsheet linked in the guide's header note ("Check the Adapter List for available benchmarks"). I did not see the spreadsheet URL itself. — [Adapter guide](https://github.com/harbor-framework/harbor/blob/26106c6d9c66848a1440faf5724d336affac52aa/docs/content/docs/datasets/adapters-human.mdx)
- Community: Discord channel #adapters-announcements (questions in #adapters-spam). Contact Lin Shi (ls2282@cornell.edu) and discuss parity plans before running them. Tag @Slimshilin for PR reviews. — [Adapter guide](https://github.com/harbor-framework/harbor/blob/26106c6d9c66848a1440faf5724d336affac52aa/docs/content/docs/datasets/adapters-human.mdx)
- Credit: in task.toml, the author fields refer to the original benchmark authors, not the adapter contributor. Adapter author credit goes in dataset.toml. — [Adapter guide](https://github.com/harbor-framework/harbor/blob/26106c6d9c66848a1440faf5724d336affac52aa/docs/content/docs/datasets/adapters-human.mdx)
- Paper credit: "Harbor Adapters and Harbor-Index: Infrastructure and a Curated Meta-Dataset for Large-Scale Agentic Evaluation" (arXiv 2609.04298, Sept 11, 2026). It has about 185 authors, grouped as Organization & Execution Team (~31), **Adapter Contributors (~141)**, and Advisory Committee (13). It covers adapters for 80+ benchmarks, with a three-stage review (bot, junior reviewers, senior reviewers) and over 10,000 GitHub comments. — [HF Papers 2609.04298](https://huggingface.co/papers/2609.04298)
- The paper was also listed as a NeurIPS 2026 poster in search results ([neurips.cc/virtual/2026/poster/138914](https://neurips.cc/virtual/2026/poster/138914)). I saw this only in search results and did not fetch it. Confidence: low.
- Bounty/payment: none mentioned in the guide. — [Adapter guide](https://github.com/harbor-framework/harbor/blob/26106c6d9c66848a1440faf5724d336affac52aa/docs/content/docs/datasets/adapters-human.mdx)
- Status: rolling (the guide is live and the adapters dir is active). Skill level: intermediate to advanced (Python, Docker, experiment design for parity). Confidence: high for process and credit. For future papers, co-authorship is an inference from the past paper, not a stated policy.

**4. Harbor-Index (curated meta-benchmark)**
- Version 1.0 has 82 tasks distilled from 6,627 candidates across 54 benchmarks integrated as Harbor adapters. The final set draws from 29 benchmarks. No agent-model pair clears 30%; the top pair (GPT-5.5 + Codex) reaches 28.0%. — [tbench.ai Harbor-Index](https://www.tbench.ai/news/harbor-index); [HF Papers 2609.04298](https://huggingface.co/papers/2609.04298)
- 14 domain-experienced reviewers did the human audit, plus a senior panel of 3. Authors: Lin Shi, Haowei Lin, Zixuan Zhu, Xiaoyue Zhou, Xiang Li. The post invites readers to "become contributors for future series" via Discord. — [tbench.ai Harbor-Index](https://www.tbench.ai/news/harbor-index)
- URLs: https://github.com/harbor-framework/harbor-index ; https://harbor-index.org — [HF Papers 2609.04298](https://huggingface.co/papers/2609.04298)
- Status: unclear/rolling (a general invite, no deadline). Confidence: medium.

**5. Terminal-Bench (original / 1.0, and 2.0)**
- Paper: "Terminal-Bench: Benchmarking Agents on Hard, Realistic Tasks in Command Line Interfaces", arXiv 2601.11868, submitted Jan 17, 2026. It has 89 tasks and 85 authors. — [arXiv 2601.11868](https://arxiv.org/abs/2601.11868)
- Tasks were crowdsourced: 93 contributors produced 229 tasks, from which 89 were selected. I got this from a search-result summary of the arXiv HTML and did not verify the line myself. — [arXiv 2601.11868 HTML](https://arxiv.org/html/2601.11868v1) (confidence: medium)
- TB 2.0 is runnable as `terminal-bench@2.0` in Harbor. — [Harbor README](https://github.com/harbor-framework/harbor)
- Status: **historical/closed** for new tasks. Contributor energy has moved to TB 3.0 (inference). Confidence: high for the paper facts.

**6. Terminal-Bench 3.0 (formerly "Frontier-Bench")**
- Organizer: Terminal-Bench team (Ryan Marten, Alex Shaw, Andy Konwinski — Laude). Type: benchmark. — [tbench.ai TB 3.0](https://www.tbench.ai/news/terminal-bench-3-0)
- First release: 74 tasks across 7 domains, "a community effort from 100+ task contributors and reviewers". The page calls it "a continuously improving benchmark and open community project" and says "we plan to add new tasks that measure new capabilities". Public roadmap: https://github.com/harbor-framework/terminal-bench-3/issues/1422. No release date is shown on the page. — [tbench.ai TB 3.0](https://www.tbench.ai/news/terminal-bench-3-0)
- Contribution call: the steps are Calibrate (rubric), Ideate, Validate (GitHub Discussions/Discord approval), and Create (fork, PR, iterate). Tasks must be "Genuinely difficult — well beyond the current frontier", "Real compensated computer work", and require "specialized expert-level knowledge". Credit: "contributors with even one accepted task will be acknowledged in the final release", with contributors ordered by accepted-task count. No co-authorship or payment is stated. "The merge window is open now through the end of May" (no year shown; presumably May 2026, before the 3.0 release). — [tbench.ai TB3 contribution call](https://tbench.ai/news/tb3-contribution-call)
- URLs: GitHub https://github.com/harbor-framework/terminal-bench-3 ; Discord https://discord.gg/ZvcWupVXjz (#tb-3, #tb-task-proposals) ; task ideas https://github.com/harbor-framework/terminal-bench-3/discussions/categories/task-ideas ; weekly meeting Thursdays 9am PT. — [TB3 call](https://tbench.ai/news/tb3-contribution-call)
- Snorkel's leaderboard labels it "Terminal-Bench 3.0 (formerly Frontier-Bench)". Scale, Snorkel, and Turing all claim to be corporate task contributors. These are secondary, self-interested sources. — [Snorkel leaderboard](https://snorkel.ai/leaderboard/terminal-bench-3-0/); [Scale Labs](https://labs.scale.com/blog/terminal-bench-harder-tasks-for-better-agents); [Turing](https://www.turing.com/blog/introducing-terminal-bench-3-0)
- Status, Dec 2026: the original merge window ("end of May") is **closed**. Ongoing contribution is **rolling/unclear**, since the release post calls it continuously improving with a public roadmap. Skill level: expert/professional. Confidence: medium on current status.

**7. Terminal-Bench-Science (TB-Science)**
- Organizer: Stanford × Laude Institute (lead/contact Steven Dillmann, stevendi@stanford.edu). Type: benchmark. Funded via Laude Slingshots // THREE. — [tbench.ai TB-Science call](https://www.tbench.ai/news/tbsci-contribution-call); [GitHub](https://github.com/harbor-framework/terminal-bench-science); [Slingshots THREE](https://www.laude.org/updates/slingshots-three)
- Timeline from the call page: Q1 2026 launch; Q2 2026 "Open contribution call"; Q3 2026 public release, leaderboard, and paper submission. Target: 100+ tasks, with frontier models solving only 10–20% at release. Roles: task proposer/builder, plus domain-expert reviewers ("PIs and senior researchers"). — [TB-Science call](https://www.tbench.ai/news/tbsci-contribution-call). A news item dated Tue Mar 03 2026 appears for the announcement ([tbench.ai TB-Science announcement](https://www.tbench.ai/news/tb-science-announcement), seen in search results only).
- Current repo: 96 expert-curated tasks across 5 domains (life, physical, earth, mathematical, engineering). The flow is Propose (form), Build (PR per CONTRIBUTING.md), Review (automated, domain, technical, bar-raiser). The repo has release-notes-v0.1.0.md. **"Pull requests for 1.0 are open until December 1, 2026."** Credits by role (leadership, senior reviewers, reviewers, task contributors, advisors). Citation: "Terminal-Bench-Science Team", concept DOI 10.5281/zenodo.22110253. — [GitHub harbor-framework/terminal-bench-science](https://github.com/harbor-framework/terminal-bench-science)
- Co-authorship for merged tasks was claimed in a search-engine summary but is not stated on the pages I fetched. Confidence: low.
- URLs: Discord https://discord.gg/zvPebPkRRw / discord.com/invite/2Pe5uWGcV3 (#tb-science, #tb-science-task-ideas, #tb-science-announcements, #tb-science-task-proposals) ; proposal form https://airtable.com/appzZC5gEHrXSfNNw/pagjgS95lAQ5FVJxt/form ; proposals board https://github.com/harbor-framework/terminal-bench-science/discussions/categories/task-proposals ; CONTRIBUTING https://github.com/harbor-framework/terminal-bench-science/blob/main/CONTRIBUTING.md ; weekly meeting Mondays 11am PT. — [TB-Science call](https://www.tbench.ai/news/tbsci-contribution-call)
- Secondary: a paid Upwork listing for an "Expert AI Evaluation Developer (Physics & Computational Sciences) – TB-Science" appeared in search results. This suggests some contractors are paid, possibly by third parties. — [Upwork (search result only)](https://www.upwork.com/freelance-jobs/apply/Expert-Evaluation-Developer-Physics-Computational-Sciences-Science_~022108155033805284302/) (low confidence)
- Status, Dec 5 2026: **the 1.0 PR window closed Dec 1, 2026** (4 days ago). The project calls itself a "continuous, community-built benchmark", so later contribution may reopen. Issue reports and "task repair" PRs are still invited. Skill level: practicing scientists / domain researchers. Confidence: high on the deadline.

**8. Other Terminal-Bench / Harbor spin-offs**
- Frontier-CS: a benchmark of unsolved, open-ended, verifiable CS problems, funded in Slingshots // THREE. — [Slingshots THREE](https://www.laude.org/updates/slingshots-three). I did not research its contribution process (gap).
- harbor-framework/frontier-bench repo (PR #1 seen in search). This was the earlier name of TB 3.0 per Snorkel. — [GitHub PR (search result)](https://github.com/harbor-framework/frontier-bench/pull/1); [Snorkel](https://snorkel.ai/leaderboard/terminal-bench-3-0/)
- Vals.ai hosts a Terminal-Bench-Science leaderboard page. — [vals.ai](https://vals.ai/benchmarks/terminal-bench-science) (search result only)

**9. OpenThoughts-Agent (OT-Agent) and OpenThinker-Agent models**
- Organizer: a multi-institution collaboration (Stanford, UC Berkeley, UT Austin, NYU, UW, UCSD, ASU, CMU, UCLA, UNC, TUM, LAION, others). Supporters: Daytona, Laude Institute, Bespoke Labs, Oumi. Type: research collective / dataset / RL infra. Built on LLaMA-Factory, SkyRL, vLLM, and Harbor. — [GitHub open-thoughts/OpenThoughts-Agent](https://github.com/open-thoughts/OpenThoughts-Agent)
- Area contacts: RL (Charlie Ruan), SFT (Benjamin Feuer), Data (Etash Guha), Eval (Negin Raoof), PM and cluster/account access (Ryan Marten). The team organizes in the terminal-bench Discord (https://discord.gg/6xWPKhGDbA). The repo has CONTRIBUTING.md and is Apache-2.0, with ~315 stars and 2,508 commits. It describes itself as a research codebase: "Conventions will change…". — [GitHub](https://github.com/open-thoughts/OpenThoughts-Agent)
- Paper: "OpenThoughts-Agent: Data Recipes for Agentic Models", arXiv 2606.24855 (June 2026). It releases training sets, the data pipeline, and models. — [arXiv 2606.24855](https://arxiv.org/abs/2606.24855); model: [HF OpenThinkerAgent-32B](https://huggingface.co/open-thoughts/OpenThinkerAgent-32B); collection: [HF collection](https://huggingface.co/collections/open-thoughts/openthinker-agent)
- Launch post (primary), dated **Dec 5, 2025**. OpenThoughts-Agent is "an open-source effort to curate the best datasets for training agents".
  - First release: OpenThinker-Agent-v1 (SFT+RL; the post claims best-in-size on Terminal-Bench 2.0) and OpenThinker-Agent-v1-SFT.
  - Datasets: an SFT trace dataset (the post gives both ~15k and ~10k traces in different places — an internal inconsistency) and an RL dataset of ~700 NL2Bash-based tasks filtered from ~10k.
  - Benchmarks: OpenThoughts-TBLite / OpenThoughts-TB-Dev (70 easier tasks for small models).
  - Also: a trace viewer and a leaderboard tracking 300+ models.
  - How to get involved: join Discord https://discord.com/invite/6xWPKhGDbA; train a model and share its HF link on Discord to get it added to the leaderboard.
  - Credit: evaluation work was done "with help from dozens of volunteers". No formal contribution process for environments or data is described.
  - The next phase focuses on RL data recipes.
  — [open-thoughts.ai/blog/agent](https://www.open-thoughts.ai/blog/agent)
- The original OpenThoughts/OpenThinker reasoning-data project is referenced (the OT-Agent SFT pipeline "similar to OpenThoughts", openthoughts.ai) but was not described on that page. — [open-thoughts.ai/blog/agent](https://www.open-thoughts.ai/blog/agent)
- Status: rolling, with active research collaboration. Credit: the paper has a long author list (inference: substantive contributors become authors, but no explicit policy was seen). Skill level: advanced (ML training/RL/HPC). Confidence: medium.
- Original OpenThoughts / OpenThinker (reasoning-data) effort: not separately researched in this pass (gap).

**10. Laude Institute Slingshots (grants)**
- Type: grant/accelerator. It offers "no-strings-attached resources": funding, compute, engineering resources, product guidance, and mentorship. The only stated requirement is that the work must ship as open source. Apply at laude.org/slingshots by describing your work and what you need. **Projects are accepted year-round, and batches are announced every few months.** No dollar amounts are given. — [Slingshots TWO](https://www.laude.org/updates/slingshots-two)
- Batches: ONE (Nov 6, 2025); TWO (Feb 26, 2026, 14 projects from Stanford, Berkeley, MIT, CMU, UIUC, Michigan); THREE (June 25, 2026, 13 projects from 12 institutions in the US and Canada, including TB-Science and Frontier-CS); FOUR (no explicit date on the page, © 2026; 14 projects from 8 universities and institutes). FOUR includes ScholarCatalyst, "a benchmark for finding prior work that could inspire scientific research", and Decision Assistants, "Scalable environments to evaluate and train predictive intelligence". FOUR restates "We accept projects year-round" ([Slingshots FOUR](https://www.laude.org/updates/slingshots-four)). — [Slingshots TWO](https://www.laude.org/updates/slingshots-two); [Slingshots THREE](https://www.laude.org/updates/slingshots-three); [Slingshots ONE](https://www.laude.org/updates/slingshots-one) (via search)
- Status: **rolling, open**. Skill level: researchers (mostly academic labs, based on the batches). Confidence: high.

**11. Comparable efforts outside Laude**
- tau2-bench (Sierra Research): its README says "We welcome contributions! Whether you're fixing bugs, adding features, creating domains, or contributing research code, see our Contributing Guide". Its release notes describe a leaderboard-submission verification process. Credit: standard OSS. Status: rolling. — [GitHub sierra-research/tau2-bench](https://github.com/sierra-research/tau2-bench); [Release notes](https://raw.githubusercontent.com/sierra-research/tau2-bench/main/RELEASE_NOTES.md) (search-result level, medium confidence)
- CUBE proposal (arXiv 2603.15798, Mar 2026) asks the community to adopt a shared benchmark interface. — [arXiv 2603.15798](https://arxiv.org/pdf/2603.15798) (search summary only, low confidence)
- Snorkel "Open Benchmarks Grants" appears as a title on Snorkel leaderboard pages. — [Snorkel](https://snorkel.ai/leaderboard/frontier-bench/) (not fetched; low confidence)
- SWE-bench, OSWorld, BrowseComp: no 2026 open contribution or co-authorship calls were found in this pass.

### Inferences
- The strongest "credit" route for a student is Harbor adapters. They are less domain-expert-gated than TB3/TB-Science, API costs are covered, and the most recent paper listed ~141 adapter contributors as authors.
- TB3 and TB-Science target domain experts and professionals. Students without deep domain expertise are better suited to adapters, reviewing, or OT-Agent engineering.
- All the Discord links probably resolve to one Terminal-Bench/Harbor server. A directory should list one canonical invite (e.g., the one on the TB 3.0 page, discord.gg/ZvcWupVXjz) and the per-project channels.

### Gaps
- I could not fetch harborframework.com directly. The Adapter List spreadsheet URL and the hub's dataset-submission docs were not seen.
- I did not check whether a new adapter paper/series (Harbor-Index 2.0) is planned, with a deadline.
- The Slingshots // FOUR page has no explicit announcement date.
- TB-Science co-authorship policy and post-1.0 plans are unverified.
- The original OpenThoughts (reasoning data) and Frontier-CS contribution processes were not researched.

## Q2: How exactly does someone contribute a Harbor adapter or task, and what do they get?

### Takeaway
**Adapter:** join the Discord channel #adapters-announcements, check the Adapter List spreadsheet, and contact Lin Shi. Then build the adapter, get oracle solutions to 100%, run parity experiments (API costs covered), register the dataset, and submit a PR. The reward is adapter credit in dataset.toml and, historically, authorship on the Harbor Adapters paper. **Task (TB3/TB-Science):** propose an idea via GitHub Discussions, Discord, or a form; after approval, fork the repo, build the task in Harbor format, open a PR, and pass multi-stage review. The reward is acknowledgment (TB3, ranked by accepted tasks) or listing on the role-based credits / Zenodo team citation (TB-Science).

### Cited Findings
- 9-step adapter process; API costs covered; Lin Shi contact; [WIP] PR convention — [Adapter guide](https://github.com/harbor-framework/harbor/blob/26106c6d9c66848a1440faf5724d336affac52aa/docs/content/docs/datasets/adapters-human.mdx)
- About 141 "Adapter Contributors" in the author block of arXiv 2609.04298 — [HF Papers](https://huggingface.co/papers/2609.04298)
- TB3: Calibrate, Ideate, Validate, Create; acknowledged in the release, ordered by accepted-task count — [TB3 call](https://tbench.ai/news/tb3-contribution-call)
- TB-Science: Propose, Build, Review; role-based credits — [GitHub TB-Science](https://github.com/harbor-framework/terminal-bench-science)
- No cash bounty is stated for any Laude/Harbor contribution track — [Adapter guide](https://github.com/harbor-framework/harbor/blob/26106c6d9c66848a1440faf5724d336affac52aa/docs/content/docs/datasets/adapters-human.mdx); [TB3 call](https://tbench.ai/news/tb3-contribution-call)

### Inferences
- Authorship for adapter contributors on future papers is likely but not promised in the guide.

### Gaps
- No explicit written authorship criteria were found for adapters, TB3, or TB-Science.

## Q3: Which have an open call now (Dec 2026), deadlines, and channels?

### Takeaway
Open/rolling: Harbor adapters, the Harbor core repo, OpenThoughts-Agent, TB 3.0 (continuous, after the May window), and Laude Slingshots (year-round). Recently closed: TB-Science 1.0 PRs (deadline Dec 1, 2026). Historical: TB 1.0/2.0 task collection. There is one main community hub, the Terminal-Bench/Harbor Discord, with project channels.

### Cited Findings
- TB-Science 1.0 PR deadline Dec 1, 2026 — [GitHub TB-Science](https://github.com/harbor-framework/terminal-bench-science)
- TB3 merge window "through the end of May" (year not shown); the release post says contributions continue — [TB3 call](https://tbench.ai/news/tb3-contribution-call); [TB 3.0 post](https://www.tbench.ai/news/terminal-bench-3-0)
- Slingshots accepts projects year-round — [Slingshots TWO](https://www.laude.org/updates/slingshots-two)
- Channels: #adapters-announcements ([Adapter guide](https://github.com/harbor-framework/harbor/blob/26106c6d9c66848a1440faf5724d336affac52aa/docs/content/docs/datasets/adapters-human.mdx)); #tb-3, #tb-task-proposals ([TB3 call](https://tbench.ai/news/tb3-contribution-call)); #tb-science and related channels ([TB-Science call](https://www.tbench.ai/news/tbsci-contribution-call)); OT-Agent uses the "terminal-bench Discord" discord.gg/6xWPKhGDbA ([OT-Agent GitHub](https://github.com/open-thoughts/OpenThoughts-Agent)); Harbor README Discord discord.gg/QVvyhRw5UQ ([Harbor GitHub](https://github.com/harbor-framework/harbor))
- No Slack channels were found for any of these efforts.

### Inferences
- For Dec 2026 listings, mark TB-Science as "1.0 closed Dec 1, 2026; watch #tb-science-announcements for next round".

### Gaps
- I did not verify that the TB3 "end of May" is 2026, or any post-3.0 contribution deadline.
