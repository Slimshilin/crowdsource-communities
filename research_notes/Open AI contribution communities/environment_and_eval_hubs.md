# Agent / RL Environment Hubs, Eval-Suite Collections, and Bounty Programs Accepting Community Contributions (as of Dec 2026)

Research date: 2026-12-05/06. Repository activity ("last push", stars, archived flag, open-issue count) was pulled live from the GitHub REST API (`gh api repos/<owner>/<repo>`) on 2026-12-05. That serves as date evidence of whether a project is still active. Label counts ("good first issue" / "help wanted" / "bounty") were also pulled from the GitHub search API, but rate limiting cut that off for several repos, so those counts are partial. Secondary sources are marked **[secondary]**.

## Which hubs pay bounties or give co-authorship, and how much?

### Takeaway
Only a few efforts pay contributors directly. Prime Intellect's Environments Hub bounty program is the largest: Open Access tasks at $100–500 and application-only tasks at about $1,000–5,000+ (Oct 2025). Whether it is still open in Dec 2026 is disputed. Nous Research once posted a $2,500 Atropos bounty and ran a prize hackathon in May 2025, but Atropos is now archived. OpenEnv (Meta PyTorch + Hugging Face) pays through hackathons and challenges ($100K SF event in Mar 2026, $10K in HF credits for the online challenge, about $30K in India) rather than standing bounties. Everyone else (Inspect Evals, lm-eval-harness, LightEval, OpenCompass, HELM, Reasoning Gym, NeMo Gym, Gymnasium, BrowserGym, Kaggle Community Benchmarks, LMArena voting) offers only credit: GitHub contributor history, being listed on a hub or leaderboard, and sometimes co-authorship on the project paper.

### Cited Findings

**1. Prime Intellect Environments Hub + bounties (and the RL Residency)**
- Organizer: Prime Intellect. Type: RL environment / eval hub plus a paid bounty program.
- Bounty tiers (blog post dated 2025-10-27): "Open Access" tasks are open to anyone, aimed at first-time builders, and pay $100–500. "Application-Only" tasks are more complex, are assigned on approval, and pay about $1,000–$5,000+ (the page renders this range garbled as "1000to5000+"). The post also commits "hundreds of thousands of $" in grants. — [Prime Intellect blog: Scaling environments program](https://primeintellect.ai/blog/scaling-environments-program)
- Process: claim a task from the public bounty spreadsheet. Application-only tasks need the builder Typeform. Organizations use a separate partner Typeform. Bounty sheet: https://docs.google.com/spreadsheets/d/13UDfRDjgIZXsMI2s9-Lmn8KSMMsgk2_zsfju6cx_pNU/edit?usp=sharing ; builder form: https://form.typeform.com/to/jLfT7v7o ; partner form: https://form.typeform.com/to/DkpaAX0d — [same blog](https://primeintellect.ai/blog/scaling-environments-program)
- The bounty is paid when your PR is merged ("earn a bounty by successfully merging a PR from the spreadsheet"). — [prime-environments PR guidelines (Notion)](https://primeintellect.notion.site/prime-environments-PR-guidelines-25d72940136f8066b92def7c1ef4d3ce) (from a search snippet, not a full read)
- Scale: "400+ frontier RL environments & evals" crowdsourced through bounties and the RL residency in about two months, with "80+ reviewed implementations". The residency drew "500+ applicants". — [Prime Intellect blog](https://primeintellect.ai/blog/scaling-environments-program)
- The hub and the first bounties/RFCs launched in Aug 2025, tied to building INTELLECT-3. — [Prime Intellect blog: Environments Hub](https://primeintellect.ai/blog/environments); [INTELLECT-3 tech report](https://arxiv.org/html/2512.16144v1)
- Academic benchmarks can get their evaluation costs sponsored if they are "built with verifiers and released on the Environments Hub". — [Prime Intellect blog](https://primeintellect.ai/blog/scaling-environments-program)
- Docs: https://docs.primeintellect.ai/tutorials-environments/environments — [docs](https://docs.primeintellect.ai/tutorials-environments/environments)
- GitHub: the URL `PrimeIntellect-ai/prime-environments` now redirects to https://github.com/PrimeIntellect-ai/community-environments. Last push 2026-09-07, 270 stars, 223 open issues/PRs, not archived. No open issues carry "bounty" / "good first issue" labels. — GitHub API, 2026-12-05
- **Status as of Dec 2026: UNCLEAR / CONFLICTING.** A secondary aggregator says the bounty sheet is closed to new applications and claims, while publishing to the Hub stays open, with questions directed to the #verifiers / #environment-hub Discord channels. That claim came from a search-engine summary. I could not see the closure notice on a Prime Intellect page, and the bounty spreadsheet would not load. — [aitraining.jobs: Prime Intellect](https://aitraining.jobs/platforms/prime-intellect) **[secondary, unverified]**. Another aggregator, checked 2026-11-09, still lists the Open Access $100–500 terms and does not mention a closure. — [datapacts.com](https://datapacts.com/rl-environments/companies/prime-intellect/) **[secondary]**. The fact that the community-environments repo has had no pushes since Sept 2026, while `verifiers` was pushed 2026-12-05, fits a wind-down of the bounty repo, but it does not prove one.
- Confidence: high for the Oct 2025 terms, low for current status.

**2. verifiers library (Prime Intellect)**
- MIT-licensed library for building RL environments and evals. Environments built with it are what get published to the Environments Hub. — [Prime Intellect blog](https://primeintellect.ai/blog/scaling-environments-program)
- GitHub: https://github.com/PrimeIntellect-ai/verifiers. 4,834 stars, last push 2026-12-05, 219 open issues/PRs. Very active. — GitHub API, 2026-12-05
- A secondary source reports a "v1" release on 2026-07-13. — [aitraining.jobs/spheron etc. via search](https://www.spheron.network/blog/rl-environments-gpu-cloud-gymnasium-prime-intellect-verifiers/) **[secondary, unverified]**
- Credit: normal OSS PR credit. No bounty specific to verifiers was found. Status: rolling (open PRs). Skill: intermediate–advanced Python/RL. Confidence: high for activity.

**3. OpenEnv (Meta PyTorch + Hugging Face, multi-company committee)**
- Shared community hub of agentic environments on Hugging Face (https://huggingface.co/openenv). Environments are packaged as Docker images and HF Spaces. — [HF blog: Introducing OpenEnv](https://huggingface.co/blog/openenv); [HF org](https://huggingface.co/openenv)
- Process: `openenv init` → build → `openenv push` to an HF Space (needs an HF write token). You can also fork an existing Space or open a PR. — [OpenEnv docs: contributing envs](https://huggingface.co/docs/openenv/main/getting_started/contributing-envs); [OpenEnv docs: contributing](https://huggingface.co/docs/openenv/main/contributing)
- The README lists 40+ ready-to-use environments, a Discord at https://discord.gg/YsTYBh6PD9, and docs at https://openenv.github.io/OpenEnv/. `openenv import` wraps existing Verifiers / ORS environments. — [GitHub README](https://github.com/openenv/OpenEnv)
- GitHub: https://github.com/openenv/OpenEnv (the old `meta-pytorch/OpenEnv` URL redirects here). 2,935 stars, last push 2026-12-05. Active. — GitHub API, 2026-12-05
- Governance (June 8, 2026 post): coordinating committee of Meta-PyTorch, Reflection, Unsloth, Modal, Prime Intellect, NVIDIA, Mercor, Fleet AI, Microsoft, Hugging Face, and RadixArk. Work is driven by RFCs on GitHub. — [HF blog: The Open Source Community is backing OpenEnv](https://huggingface.co/blog/openenv-agentic-rl)
- Paid hackathons in 2026 (all from search summaries, so check the event pages):
  - OpenEnv Hackathon SF, Mar 7–8 2026, $100K total prize pool. — [PyTorch event page](https://pytorch.org/event/openenv-hackathon-sf/)
  - India OpenEnv AI Hackathon, about $30K pool (single calendar entry). — [PyTorch event calendar](https://pytorch.org/event-calendar/category/community-hosted/day/2026-04-26)
  - Scaler-run round, deadline 7 Apr 2026. — [Scaler dashboard](https://www.scaler.com/school-of-technology/meta-pytorch-hackathon/dashboard)
  - Online OpenEnv Challenge: $10K in HF credits, plus publication opportunities and hub integration for winners. — [edtechinnovationhub](https://edtechinnovationhub.com/news/uc-berkeley-agentbeats-competition-backs-hugging-face-agentic-rl-challenge) **[secondary]**
- Status: rolling for environment contributions. All the 2026 hackathons found are now historical. Skill: intermediate (Python, Docker). Confidence: high for the hub and process, medium for the prize amounts.

**4. NVIDIA NeMo Gym**
- The README describes an "Environment hub: hundreds of benchmarks and training environments, including those built for Nemotron development" and says "We'd love your contributions!" The contributing guide covers code, docs, new environments, and training-framework integrations. — [GitHub README](https://github.com/NVIDIA-NeMo/Gym); [Contributing guide](https://docs.nvidia.com/nemo/gym/main/contribute)
- Two contribution paths: "Contribute New Environments", and "Add a Benchmark", which needs a manifest, prepared data, and a verifier fixture. — [NeMo Gym docs: Contribute Environments](https://docs.nvidia.com/nemo/gym/latest/contribute/environments/index.html)
- GitHub: https://github.com/NVIDIA-NeMo/Gym. 1,390 stars, last push 2026-12-05, 1,941 open issues/PRs. Very active. — GitHub API
- Credit: PR credit only. No bounty found. Status: rolling. Skill: intermediate–advanced. Confidence: high.

**5. Reasoning Gym (Open-Thought)**
- Community-built library of 100+ procedural dataset generators and verifiers for RLVR. NeurIPS 2025 Datasets & Benchmarks paper. — [arXiv 2505.24760](https://arxiv.org/abs/2505.24760); [NeurIPS page](https://papers.neurips.cc/paper_files/paper/2025/hash/528d56195a2c77c808494c86fa7c77ad-Abstract-Datasets_and_Benchmarks_Track.html)
- Process: propose a generator in a GitHub issue or in #reasoning-gym on the GPU-Mode Discord, then send a PR with the generator and its verifier. — [arXiv HTML](https://arxiv.org/html/2505.24760v2); [contributor blog](https://olliestanley.github.io/2025/02/20/reasoning-gym-intro.html) **[secondary, personal blog]**
- Credit: the arXiv paper has a long, community-heavy author list. That suggests contributors were offered co-authorship, but I did not confirm a formal policy (see Gaps).
- GitHub: https://github.com/open-thought/reasoning-gym. 1,558 stars, last push 2026-11-30, 47 open issues/PRs. — GitHub API
- Status: rolling, though activity has slowed. Skill: beginner–intermediate Python, a good first project. Confidence: high (medium for the co-authorship point).

**6. HUD (hud.ai / hud-evals)**
- YC W25 company building agentic evals and RL environments for computer-use agents. It runs a marketplace that connects environment suppliers with labs. — [YC profile](https://ycombinator.com/companies/hud)
- Open-source MIT SDK at https://github.com/hud-evals/hud-python ("We welcome contributions!", has a CONTRIBUTING.md). 339 stars, last push 2026-12-05. — GitHub API; [search summary](https://gh.nn.ci/hud-evals/hud-python) **[mirror]**
- No public HUD bounty program found. The paid route is apparently selling environments to labs through the marketplace, which is a business relationship rather than volunteering. HUD is thanked as an early contributor to the Prime Intellect hub. — [Prime Intellect blog](https://primeintellect.ai/blog/environments)
- Status: rolling (SDK PRs). Skill: advanced. Confidence: medium.

**7. BrowserGym / AgentLab (ServiceNow)**
- GitHub: https://github.com/ServiceNow/BrowserGym (1,457 stars, last push 2026-11-18, 60 open) and https://github.com/ServiceNow/AgentLab (669 stars, last push 2026-10-06, 40 open). Not archived. — GitHub API, 2026-12-05
- Credit: PR credit. No bounty found. Status: rolling but low activity. Skill: intermediate–advanced. Confidence: medium. I did not read CONTRIBUTING.md (see Gaps).

**8. Gymnasium (Farama Foundation)**
- GitHub: https://github.com/Farama-Foundation/Gymnasium. 12,882 stars, last push 2026-12-02, 125 open. Active, mature classic-RL standard. — GitHub API
- Credit: PR credit. No bounty. Status: rolling. Skill: beginner–intermediate. Confidence: medium (contribution docs not read).

**9. openai/evals**
- README: "we are currently not accepting evals with custom code", but model-graded evals defined in YAML/JSON are still accepted through PR. No-code contributors can use the eval templates. "OpenAI staff actively review these evals when considering improvements to upcoming models." Contributions are MIT-licensed and OpenAI "reserves the right to use this data". — [openai/evals README](https://github.com/openai/evals)
- GitHub: 19,836 stars, last push 2026-04-14, 359 open issues/PRs. Low activity in the second half of 2026. — GitHub API
- Historical note: in 2023 OpenAI offered GPT-4 access to people who contributed high-quality evals. I did not find a source for this during this research (see Gaps).
- Status: nominally rolling, effectively low-activity. Skill: beginner (no-code template evals). Confidence: high for the README policy.

**10. Inspect Evals (UK AI Security Institute + Arcadia Impact + Vector Institute)**
- Founded in 2024 by UK AISI, Arcadia Impact, and the Vector Institute. — [README](https://raw.githubusercontent.com/UKGovernmentBEIS/inspect_evals/main/README.md); [AISI blog](https://www.aisi.gov.uk/blog/inspect-evals)
- **Policy change:** CONTRIBUTING.md now says "We've updated our contribution policy to only accept PRs from pre-approved contributors" (listed in APPROVED_CONTRIBUTORS.md) and "We no longer accept code submissions for new eval implementations." Outside authors should list their eval in the **Inspect Evals Register**. Anyone can open issues and upload `.eval` logs that demonstrate bugs. The team checks a Google Form for outreach. — [CONTRIBUTING.md](https://github.com/UKGovernmentBEIS/inspect_evals/blob/main/CONTRIBUTING.md)
- The earlier AISI blog said it was "seeking new evaluation contributions" and had merged evals from more than a dozen users. That is now historical. — [AISI blog](https://www.aisi.gov.uk/blog/inspect-evals)
- Related historical bounty: the AISI evals bounty for dangerous-capability evals and agent scaffolds closed in Nov 2024. — [AISI evals bounty](https://www.aisi.gov.uk/blog/evals-bounty)
- GitHub: https://github.com/UKGovernmentBEIS/inspect_evals. 771 stars, last push 2026-12-04. — GitHub API
- Status: restricted (Register listings and issue reports are open; code PRs are pre-approved only). Skill: intermediate. Confidence: high.

**11. lm-evaluation-harness (EleutherAI)**
- README: "Implementing new tasks" guide at docs/new_task_guide.md. Support through the EleutherAI Discord (https://discord.gg/eleutherai), channel #lm-thunderdome. — [README](https://github.com/EleutherAI/lm-evaluation-harness)
- GitHub: 14,598 stars, last push 2026-11-04, 1,476 open issues/PRs. — GitHub API
- Credit: PR credit. No bounty. Status: rolling. Skill: beginner–intermediate (task YAML). Confidence: high.

**12. HELM (Stanford CRFM)**
- GitHub: https://github.com/stanford-crfm/helm. 2,986 stars, last push 2026-09-01, 134 open. No open "good first issue" / "help wanted" labels. — GitHub API
- Status: rolling but slower (no push since Sept 2026). Credit: PR credit. Confidence: medium (contribution docs not read).

**13. OpenCompass (Shanghai AI Lab)**
- GitHub: https://github.com/open-compass/opencompass. 7,675 stars, last push 2026-12-03, 356 open, 1 open "good first issue". — GitHub API
- Status: rolling. Credit: PR credit. Confidence: medium.

**14. LightEval (Hugging Face)**
- GitHub: https://github.com/huggingface/lighteval. 2,596 stars, last push 2026-11-18, 554 open. **17 open "good first issue" and 17 "help wanted" issues**, the most beginner-friendly backlog among the eval harnesses checked. — GitHub API / search, 2026-12-05
- Status: rolling. Skill: beginner–intermediate. Confidence: high for the label counts.

**15. Kaggle Community Benchmarks + Kaggle Benchmarks SDK (Google/Kaggle)**
- Launched Jan 14, 2026. Anyone can "design, run and share their own custom benchmarks": create tasks, group them into a benchmark, and get a leaderboard. Includes free model access within quota (Google, Anthropic, DeepSeek models). No prizes are mentioned. Links: https://www.kaggle.com/benchmarks?type=community ; SDK https://github.com/Kaggle/kaggle-benchmarks ; guide https://www.kaggle.com/docs/benchmarks#How%20to%20create%20a%20benchmark — [Google blog](https://blog.google/innovation-and-ai/technology/developers-tools/kaggle-community-benchmarks/)
- SDK repo: 211 stars, last push 2026-12-01. — GitHub API
- Status: rolling (self-serve). Skill: beginner. Credit: a public benchmark on your Kaggle profile. Confidence: high.

**16. Kaggle Game Arena (Google DeepMind + Kaggle)**
- Launched Aug 2025 with chess. Werewolf and poker were added in Feb 2026. The game environments and harnesses are open source. — [Google blog (launch)](https://blog.google/technology/ai/kaggle-game-arena/); [Google blog (Feb 2026 update)](https://blog.google/innovation-and-ai/models-and-research/google-deepmind/kaggle-game-arena-updates/)
- Harness repo: https://github.com/google-deepmind/game_arena. 119 stars, last push 2026-02-02. — GitHub API
- No public process for submitting a new game was found. Status: unclear / spectator only. Confidence: medium.

**17. LMArena / "Arena" (formerly LMSYS Chatbot Arena), including WebDev, Copilot, and Search Arenas**
- Contribution is crowd voting: users compare two anonymous responses and vote, which drives the public leaderboard. Votes in Direct Mode do not count. A portion of anonymized votes is shared with researchers. — [LMArena how it works](https://lmarena.ai/how-it-works); [FAQ](https://lmarena.ai/faq)
- Renamed "Arena" on Jan 28, 2026 per a search summary (blog now at arena.ai). — [arena.ai blog](https://arena.ai/blog/new-lmarena) **[date from search summary]**
- Open-source repos moved to the **Arena-OSS** GitHub org: https://github.com/Arena-OSS/arena-hard-auto (1,090 stars, last push 2026-11-20) and https://github.com/Arena-OSS/copilot-arena (372 stars, last push 2026-11-20). — GitHub API (the old `lmarena/*` URLs redirect there)
- Status: rolling (voting is open to anyone). Credit: none beyond contributing to open data. Skill: beginner. Confidence: high for the voting model, medium for the rename date.

**18. SWE-Gym / SWE-smith / R2E-Gym (SWE environment efforts)**
- SWE-Gym: https://github.com/SWE-Gym/SWE-Gym. 775 stars, last push 2026-11-01. — GitHub API
- SWE-smith: https://github.com/SWE-bench/SWE-smith. 843 stars, last push 2026-11-23, 1 open "good first issue". — GitHub API
- R2E-Gym: https://github.com/R2E-Gym/R2E-Gym. 355 stars, **last push 2025-07-13, effectively dormant**. — GitHub API
- These are academic research repos with standard PR contribution. No bounties found. Confidence: medium.

**19. Atropos (Nous Research) — HISTORICAL**
- **The repo is archived**: the README says "This repository has been archived and is no longer maintained." Last push 2026-07-04. — [GitHub README](https://github.com/NousResearch/atropos); GitHub API (archived=true)
- Historical: the Nous Research × Cerebral Valley RL Environments hackathon in SF on May 18, 2025 (billed as one of 2025's largest hackathon prize pools). — [Cerebral Valley event (proxy URL)](https://https-cerebralvalley_ai.proxy.bugsmash.io/e/nous-research-rl-environments-hackathon-9be3062a) **[secondary mirror]**. A "$2,500 Atropos Integration Bounty" forum thread also exists, but I could not read its terms. — [Nous forum](https://forum.nousresearch.com/t/atropos-integration-2500-bounty/165)
- Status: closed. Confidence: high (archive status).

**20. MLCommons AILuminate / AI Risk & Reliability (AIRR) working group**
- AILuminate is built by the AIRR working group: 24,000+ test prompts across 12 hazard categories. — [arXiv 2503.05731](https://arxiv.org/html/2503.05731v1)
- Join process: fill in the subscription form with an org email. Some working groups require membership, which is free for academics and individuals (academics apply as individuals). Gives access to members-only Discord. — [MLCommons Get Involved](https://mlcommons.org/?p=1081) (search summary)
- Feb 2026: AILuminate Global Assurance Program launched. — [MLCommons](https://mlcommons.org/2026/02/ailuminate-global-assurance/)
- GitHub: https://github.com/mlcommons/ailuminate. Last push 2025-06-11. — GitHub API
- Status: rolling membership-based working group. Credit: working-group acknowledgment and author lists on MLCommons papers (the AILuminate arXiv paper has a very large author list). Skill: intermediate–expert. Confidence: medium.

**21. AI Alliance Trust & Safety Evaluations Initiative (TSEI) + Trusted Evals RFP**
- TSEI is part of the Trust & Safety work group and aggregates evals from MLCommons, IBM, Meta, and others. It asks for evaluation expertise and help with evaluators and leaderboards. Site: https://the-ai-alliance.github.io/trust-safety-evals — [TSEI overview PDF](https://the-ai-alliance.github.io/trust-safety-evals/files/TSEI-Overview.pdf); [AI Alliance TSEI announcement](https://thealliance.ai/blog/announcing-trust-and-safety-evaluations-initiative-tsei)
- "Trusted evals request for proposals" page: https://thealliance.ai/core-projects/trusted-evals. Working group join page: https://thealliance.ai/working-groups/trust-safety — [search results](https://thealliance.ai/core-projects/trusted-evals)
- GitHub: https://github.com/The-AI-Alliance/trust-safety-evals. 21 stars, last push 2026-11-02. — GitHub API
- Status: rolling (join the working group). RFP deadline unknown. Confidence: medium-low.

**22. Anthropic third-party evaluations initiative — HISTORICAL / funding**
- Anthropic announced funding for third-party model evaluations in 2024. Listed for completeness. Current status not checked. — [Anthropic](https://anthropic.com/news/a-new-initiative-for-developing-third-party-model-evaluations)

### Inferences
- Paid opportunities for students are concentrated in Prime Intellect (if its bounties are still open) and event-based OpenEnv hackathons. The directory should label Prime Intellect bounties "status disputed, verify on Discord" rather than "open".
- The trend over 2025–2026 is consolidation and gatekeeping. Inspect Evals moved to pre-approved contributors only, openai/evals stopped taking custom-code evals and has gone quiet, and Atropos was archived. Meanwhile OpenEnv (with a broad industry committee), NeMo Gym, and Prime Intellect verifiers are the growing destinations for new environments, and OpenEnv can import Verifiers environments.
- Co-authorship mainly comes through large community papers (Reasoning Gym, AILuminate) and hackathon publication offers (OpenEnv Challenge). It is not a stated policy anywhere I checked.

### Gaps
- Could not confirm from a primary source whether Prime Intellect's bounty sheet is closed as of Dec 2026. The spreadsheet failed to load, and the only closure claim is from a secondary aggregator.
- Did not read CONTRIBUTING.md for BrowserGym, Gymnasium, HELM, OpenCompass, LightEval, or the SWE repos. GitHub search rate limits cut off label counts for BrowserGym, Gymnasium, openai/evals, Inspect Evals, and lm-eval-harness.
- No formal co-authorship policy was confirmed for Reasoning Gym or any hub.
- No source was found for the historical openai/evals GPT-4-access reward.
- No details on HUD paying individuals.

## What is the contribution process (PR, form, application)?

### Takeaway
Most efforts use GitHub PRs following a CONTRIBUTING guide. The main exceptions: Prime Intellect bounties (claim from a spreadsheet, plus a Typeform for application-only tasks, paid on merge); OpenEnv (push an HF Space with the `openenv` CLI); Kaggle Community Benchmarks (self-serve on kaggle.com with the SDK); LMArena (vote on the website); MLCommons and AI Alliance (join a working group through a form or membership); Inspect Evals (only pre-approved PR authors, with everyone else using the Register, issues, or a Google Form).

### Cited Findings
- Prime Intellect: spreadsheet claim → PR merged → paid. Typeform for application-only tasks. — [Prime Intellect blog](https://primeintellect.ai/blog/scaling-environments-program); [PR guidelines](https://primeintellect.notion.site/prime-environments-PR-guidelines-25d72940136f8066b92def7c1ef4d3ce)
- OpenEnv: `openenv init` / `openenv push` to an HF Space, or fork a Space or open a PR. — [OpenEnv docs](https://huggingface.co/docs/openenv/main/getting_started/contributing-envs)
- NeMo Gym: PR a new environment, or add a benchmark (manifest, data, verifier fixture). — [NeMo Gym docs](https://docs.nvidia.com/nemo/gym/latest/contribute/environments/index.html)
- Reasoning Gym: GitHub issue or GPU-Mode Discord → PR with generator and verifier. — [arXiv](https://arxiv.org/html/2505.24760v2)
- openai/evals: PR with YAML/JSON template evals; no custom code. — [README](https://github.com/openai/evals)
- Inspect Evals: pre-approved contributors only; Register listing; issue plus log upload; Google Form. — [CONTRIBUTING.md](https://github.com/UKGovernmentBEIS/inspect_evals/blob/main/CONTRIBUTING.md)
- lm-eval-harness: new-task guide plus PR, with Discord #lm-thunderdome. — [README](https://github.com/EleutherAI/lm-evaluation-harness)
- Kaggle: create a task → group into a benchmark → leaderboard, using the kaggle-benchmarks SDK. — [Google blog](https://blog.google/innovation-and-ai/technology/developers-tools/kaggle-community-benchmarks/)
- MLCommons: subscription form with org email; free individual or academic membership. — [MLCommons Get Involved](https://mlcommons.org/?p=1081)
- LMArena: anonymous side-by-side voting on the site. — [LMArena how it works](https://lmarena.ai/how-it-works)

### Inferences
- The most beginner-friendly entry points are Kaggle Community Benchmarks, LMArena voting, openai/evals template evals, LightEval good-first-issues, lm-eval-harness task YAMLs, and Reasoning Gym generators.

### Gaps
- Exact steps to become an approved Inspect Evals contributor are not documented in CONTRIBUTING.md.
- The submission process for adding a game to Kaggle Game Arena is not public.

## Which are actively accepting contributions now?

### Takeaway
Active and accepting as of early Dec 2026, based on GitHub pushes 2026-11 to 2026-12: verifiers, OpenEnv, NeMo Gym, Reasoning Gym, hud-python, BrowserGym, Gymnasium, Inspect Evals (restricted), lm-eval-harness, OpenCompass, LightEval, SWE-smith, SWE-Gym, Kaggle Community Benchmarks, Arena-OSS repos, and AI Alliance TSEI. Slowing or low activity: HELM (last push Sept 2026), Prime Intellect community-environments (Sept 2026), openai/evals (Apr 2026), Game Arena harness (Feb 2026), AgentLab (Oct 2026). Dormant or closed: R2E-Gym (Jul 2025), Atropos (archived), mlcommons/ailuminate repo (Jun 2025, though the working group continues), and the AISI evals bounty (closed Nov 2024).

### Cited Findings
- All last-push dates, star counts, and archive flags are from the GitHub REST API queried 2026-12-05 (see each entry above). Repo URLs: https://github.com/PrimeIntellect-ai/verifiers, https://github.com/openenv/OpenEnv, https://github.com/NVIDIA-NeMo/Gym, https://github.com/open-thought/reasoning-gym, https://github.com/hud-evals/hud-python, https://github.com/ServiceNow/BrowserGym, https://github.com/ServiceNow/AgentLab, https://github.com/Farama-Foundation/Gymnasium, https://github.com/openai/evals, https://github.com/UKGovernmentBEIS/inspect_evals, https://github.com/EleutherAI/lm-evaluation-harness, https://github.com/stanford-crfm/helm, https://github.com/open-compass/opencompass, https://github.com/huggingface/lighteval, https://github.com/NousResearch/atropos, https://github.com/SWE-Gym/SWE-Gym, https://github.com/SWE-bench/SWE-smith, https://github.com/R2E-Gym/R2E-Gym, https://github.com/Arena-OSS/arena-hard-auto, https://github.com/Arena-OSS/copilot-arena, https://github.com/Kaggle/kaggle-benchmarks, https://github.com/google-deepmind/game_arena, https://github.com/mlcommons/ailuminate, https://github.com/The-AI-Alliance/trust-safety-evals
- Atropos archived. — [README](https://github.com/NousResearch/atropos)
- Inspect Evals restricted to pre-approved PR authors. — [CONTRIBUTING.md](https://github.com/UKGovernmentBEIS/inspect_evals/blob/main/CONTRIBUTING.md)
- Prime Intellect bounties: possibly closed. — [aitraining.jobs](https://aitraining.jobs/platforms/prime-intellect) **[secondary, unverified]**

### Inferences
- No open bounty with a confirmed future deadline was found anywhere in scope for Dec 2026. "Rolling" is the right status for nearly every entry.

### Gaps
- No live hackathon or challenge with a deadline after Dec 2026 was identified. Recheck the OpenEnv Discord, Prime Intellect Discord, and PyTorch events calendar.
- Not covered in depth: WebDev Arena and Search Arena specifics (they are sub-arenas of LMArena with the same voting model), and other 2026 hubs (e.g., ORS/OpenReward, Harbor, AgentBeats) that came up only in passing.
