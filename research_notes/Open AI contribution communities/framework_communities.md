# Open-Source AI Framework Communities (Inference, Training, RL Post-Training, Agents): Contributor Inventory, December 2026

Research date: 5-6 Dec 2026. GitHub star, fork, creation-date and "open good first issue" counts come from the GitHub REST API (`api.github.com/repos/{owner}/{repo}` and the issue-search endpoint), queried 5 Dec 2026. Community links come from each repo's README as fetched on that date. The API reported several repos under new owners (transfers or redirects). Those are noted per entry.

Caveat on "good first issue" (GFI) counts: they cover only the exact label `good first issue`. Some repos use variants, so a 0 can be misleading. For example, TRL uses the label "👶 good first issue". Where the count is blank, the API rate limit cut the query off.

---

## Q1: How does each project onboard new contributors, and where does the community talk? (per-project inventory)

### Takeaway
Almost every project onboards through a GitHub CONTRIBUTING guide and its issue tracker. Real-time discussion splits along fairly stable lines:
- **Slack:** inference and systems projects (SGLang, vLLM, verl, LMCache, Dynamo, DeepSpeed, SkyRL, rLLM, OpenHands, SWE-agent).
- **Discord:** fine-tuning and local-LLM projects (Unsloth, Ollama, Axolotl, LitGPT, DSPy, LlamaIndex, LLaMA-Factory, torchtune).
- **WeChat/Feishu:** Chinese-origin RL frameworks (verl, LLaMA-Factory, ROLL).

Only a handful run *structured* recurring community calls: vLLM office hours, SGLang weekly dev meeting and events, LMCache biweekly meetings, Dynamo SIG meetings, and AReaL community calls.

### Cited Findings

#### Inference / serving

**1. SGLang** (organizer: LMSYS Org, nonprofit; repo sgl-project)
- URLs: https://github.com/sgl-project/sglang ; site https://sglang.io ; Slack https://slack.sglang.io/ ; events https://www.sglang.io/events ; roadmap https://roadmap.sglang.io/ ; contributor guide https://docs.sglang.io/docs/developer_guide/contribution_guide ; X https://x.com/lmsysorg — [README](https://raw.githubusercontent.com/sgl-project/sglang/HEAD/README.md)
- Size: 39,432 stars and 11,164 forks; repo created 8 Jan 2024 (API, 5 Dec 2026). About 2,431 contributors, counted from the contributors-API page count including anonymous contributors, 5 Dec 2026 (medium confidence). 46 open "good first issue" issues, the most of any repo checked. — [GitHub](https://github.com/sgl-project/sglang)
- Onboarding: fork, branch, and discuss larger changes in a GitHub issue or on Slack first. Bug fixes, docs, model support and performance work are all welcome. "SGLang Events" lists meetups, developer meetings, workshops and office hours. — [README](https://raw.githubusercontent.com/sgl-project/sglang/HEAD/README.md)
- **Credit/perk (notable):** "Long-term active SGLang contributors are eligible for coding agent sponsorship, including Cursor, Claude Code, or OpenAI Codex. To apply, email sglang@lmsys.org with links to your key commits or pull requests." — [README](https://raw.githubusercontent.com/sgl-project/sglang/HEAD/README.md) (high)
- Governance: the SGLang Consortium launched 12 Nov 2026 at the inaugural SGLang Summit in San Francisco. Founding members are NVIDIA, AMD, Intel, Google, Meta, Thinking Machines Lab, Cloudflare, Modal and RadixArk. Members hold two roadmap meetings a year and run working groups that post public updates. Maintainers keep control over technical decisions and code acceptance, and the project "remains open to the entire community." — [LMSYS blog](https://www.lmsys.org/blog/2026-11-12-sglang-consortium) (high)
- Summit: SGLang & LMSYS Summit 2026, San Francisco. — [summit page](https://www.sglang.io/summit-2026) ; [recap](https://www.lmsys.org/blog/2026-11-17-sglang-summit-recap)
- Historical: an SGLang x AMD SF meetup (22 Aug) included a hands-on GPU workshop and a roadmap session; Q1 2026 roadmap slides listed PP/EP refactors, context parallelism, SGLang Diffusion and Omni. Both come from search snippets only (low/medium). — [roadmap slides](https://docs.google.com/presentation/d/10KppJL5MolyC2GTcmjNYVDneUQmkwQkA/htmlpresent)
- Skill level: intermediate to advanced (CUDA/kernels, distributed inference). Docs and cookbook work suits beginners.

**2. vLLM** (organizer: vLLM project, which started at UC Berkeley Sky Computing Lab; a PyTorch Foundation-hosted project; office hours run by Red Hat; the 2026 conference was hosted by Inferact)
- URLs: https://github.com/vllm-project/vllm ; https://vllm.ai ; developer Slack https://slack.vllm.ai ; user forum https://discuss.vllm.ai ; contributing docs https://docs.vllm.ai/en/latest/contributing/index.html ; roadmap roadmap.vllm.ai ; events https://vllm.ai/events — [README](https://raw.githubusercontent.com/vllm-project/vllm/HEAD/README.md)
- Size: 98,246 stars; created 9 Feb 2023 (API, 5 Dec 2026). The README says "over 2000 contributors", while the contributors-API page count gives about 4,327 including anonymous contributors (5 Dec 2026). 14 open GFI. — [README](https://raw.githubusercontent.com/vllm-project/vllm/HEAD/README.md)
- Onboarding: the forum is for users and Slack is for "coordinating contributions and development." — [README](https://raw.githubusercontent.com/vllm-project/vllm/HEAD/README.md)
- **Office hours:** every other Thursday, 2 PM ET / 11 AM PT on Google Meet, "open to everyone". The format is about 15 minutes of what's new, a 30-minute guest talk, and 15 minutes of Q&A "on using, deploying, or contributing to vLLM". Calendar at red.ht/office-hours; topics are proposed in #office-hours on Slack. Sessions #39 (8 Jan 2026) through #59 (22 Oct 2026) are listed; no later date was shown. — [vLLM office hours](https://vllm.ai/office-hours) (high)
- The events page covers meetups, office hours, conferences and SIG meetings. People can volunteer to host or speak at a meetup via collaboration@vllm.ai. — [vLLM events](https://vllm.ai/events)
- The first vLLM Conference ran at Ray Summit, San Francisco, 24-26 Aug 2026, hosted by Inferact; speaker inquiries went to events@vllm.ai. This is now historical. — [vLLM Conference 2026](https://vllm.ai/events/vllm-conference/2026)
- Formal programs: no bounty, ambassador or paid program found. Historical: a GSoC 2025 Debian project packaged vLLM dependencies (a Debian org project, not run by vLLM). — [GSoC 2025 archive](https://summerofcode.withgoogle.com/archive/2025/projects/Ui7418HU)
- Skill: beginner (docs, GFI) through advanced (kernels, hardware backends).

**3. llama.cpp / ggml** (organizer: ggml-org / ggml.ai; joined Hugging Face in Feb 2026 per a search snippet, unverified, low)
- URLs: https://github.com/ggml-org/llama.cpp ; homepage https://llama.app (API) ; CONTRIBUTING https://github.com/ggml-org/llama.cpp/blob/master/CONTRIBUTING.md
- Size: 137,398 stars; created 10 Mar 2023. About 2,368 contributors (contributors-API page count, 5 Dec 2026). 14 open GFI. — [GitHub](https://github.com/ggml-org/llama.cpp)
- Onboarding: the CONTRIBUTING guide defines contributor, collaborator (triage) and maintainer roles and points to an AGENTS.md for anyone using AI tools. Bug-fix PRs need a reproducible issue and usually a regression test. Newcomers are pointed at the ggml examples (simple, gpt-2, mnist). New quantization types face extra criteria. The README showed no Slack or Discord; discussion happens on GitHub. — [CONTRIBUTING](https://raw.githubusercontent.com/ggml-org/llama.cpp/HEAD/CONTRIBUTING.md)
- Formal program: none found. Skill: intermediate to advanced (C/C++, GPU backends).

**4. Ollama** (organizer: Ollama Inc.)
- URLs: https://github.com/ollama/ollama ; https://ollama.com ; Discord https://discord.gg/ollama ; X https://x.com/ollama — README
- Size: 189,187 stars; created 26 Jun 2023. About 637 contributors; 3 open GFI (API, 5 Dec 2026).
- Formal program: none found. Skill: beginner to intermediate (Go; community integrations).

**5. MLX** (organizer: Apple ml-explore)
- URLs: https://github.com/ml-explore/mlx ; docs https://ml-explore.github.io/mlx/
- Size: 29,382 stars; created 28 Nov 2023. 0 open issues under the exact GFI label.
- Onboarding: the CONTRIBUTING guide welcomes "contributors of all backgrounds and experience levels". Ways to help include bug reports, docs, triage, enhancements, and talking about MLX at meetups. PRs are judged on technical quality, following existing conventions, and maintainability. No chat channel appeared in the README. — [MLX CONTRIBUTING](https://raw.githubusercontent.com/ml-explore/mlx/HEAD/CONTRIBUTING.md)
- Formal program: none found.

**6. TensorRT-LLM** (organizer: NVIDIA)
- URLs: https://github.com/NVIDIA/TensorRT-LLM ; docs https://nvidia.github.io/TensorRT-LLM ; NVIDIA developer forums (README links a forum thread)
- Size: 15,202 stars; created 16 Aug 2023; 0 open GFI (exact label).
- Formal program: none found. Skill: advanced.

**7. NVIDIA Dynamo** (organizer: NVIDIA; ai-dynamo org)
- URLs: https://github.com/ai-dynamo/dynamo ; docs https://docs.nvidia.com/dynamo/latest ; Slack https://ai-dynamo.org/slack ; YouTube https://www.youtube.com/@ai-dynamo-community ; public Google Calendar of SIG meetings linked in the README
- The README lists recurring SIGs, including a "SIG Frontend — Biweekly Sync" and a "SIG Router" (example invites dated 19 Nov 2026). Its badge claims "community contributors 160+". — README (via GitHub API, 5 Dec 2026)
- Size: 8,628 stars; created 3 Mar 2025; 9 open GFI.
- Skill: intermediate to advanced (Rust/Python).

**8. LMCache** (organizer: LMCache team, which came out of the University of Chicago; the README links vLLM Production Stack)
- URLs: https://github.com/LMCache/LMCache ; https://lmcache.ai ; Slack (invite in README) ; meetings https://docs.lmcache.ai/community/meetings.html
- Size: 12,574 stars; created 28 May 2024; 5 open GFI. Its blog marked 5,000 stars on 28 Aug 2025 (historical). — [LMCache blog](https://blog.lmcache.ai/en/2025/08/28/%f0%9f%8e%89-lmcache-hits-5000-github-stars-thank-you-community/)
- **Community calls:**
  - LMCache project meeting: biweekly, Tuesdays 9:00-9:30 AM PT.
  - vLLM Production Stack meeting: biweekly, Tuesdays 5:30-6:00 PM PT.
  - Office hours: monthly, second Wednesday, 11 AM PT.
  - Joining is via Zoom or Google Calendar, and the meetings are "open to anyone interested in contributing." — [LMCache meetings](https://docs.lmcache.ai/community/meetings.html) (high)

#### Training / fine-tuning

**9. DeepSpeed** (organizer: originally Microsoft; repo now under the deepspeedai org)
- URLs: https://github.com/deepspeedai/DeepSpeed ; https://www.deepspeed.ai/ ; Slack (deepspeedworkspace invite in README) ; X @DeepSpeedAI and @DeepSpeedAI_JP ; the README also links a Luma event (luma.com/3wctqteh, details not checked)
- Size: 43,387 stars; created 23 Jan 2020; 0 open GFI (exact label).
- Formal program: none found.

**10. Megatron-LM / Megatron-Core** (organizer: NVIDIA)
- URLs: https://github.com/NVIDIA/Megatron-LM ; docs https://docs.nvidia.com/megatron-core/developer-guide/latest/get-started/quickstart.html
- Size: 18,623 stars; created 21 Mar 2019. The GFI count was not retrieved because of the rate limit. Skill: advanced.

**11. torchtune** (organizer: Meta / PyTorch; repo now meta-pytorch/torchtune)
- URLs: https://github.com/meta-pytorch/torchtune ; docs https://pytorch.org/torchtune/main/ ; Discord https://discord.gg/4Xsdn8Rr9Q
- Size: 5,830 stars; created 20 Oct 2023; 9 open GFI. Last push was 19 Nov 2026, which is slower activity than most entries.

**12. torchtitan** (organizer: PyTorch / Meta)
- URLs: https://github.com/pytorch/torchtitan
- Size: 6,061 stars; created 13 Dec 2023; 0 open GFI (exact label). The README links an OpenReview paper. Skill: advanced (distributed pretraining).

**13. LLaMA-Factory (LlamaFactory)** (organizer: hiyouga / Yaowei Zheng et al.; README Feishu links to a BUAA ACT wiki)
- URLs: https://github.com/hiyouga/LlamaFactory (the repo was renamed from LLaMA-Factory) ; docs https://llamafactory.readthedocs.io ; Discord https://discord.gg/rKfvV9r9FK ; WeChat groups via https://github.com/hiyouga/llamafactory-community ; X https://twitter.com/llamafactory_ai ; Feishu wikis
- Size: 76,409 stars; created 28 May 2023; 3 open GFI.
- Skill: beginner to intermediate (good for students and Chinese-speaking users).

**14. Unsloth** (organizer: Unsloth AI, a YC company)
- URLs: https://github.com/unslothai/unsloth ; docs https://unsloth.ai/docs ; Discord https://discord.gg/unsloth ; X https://x.com/UnslothAI
- Size: 80,963 stars; created 29 Nov 2023; 0 open GFI. No root CONTRIBUTING.md was found (404).
- Formal program: no Unsloth-run bounty or puzzle program was found in Dec 2026 searches. Unsloth is hiring ($200K-$500K per its YC listing), which is a job, not a contributor program. — [YC jobs](https://www.ycombinator.com/companies/unsloth-ai/jobs) (medium)

**15. Axolotl** (organizer: Axolotl AI)
- URLs: https://github.com/axolotl-ai-cloud/axolotl ; docs https://docs.axolotl.ai ; Discord https://discord.gg/HhrNrHJPRb ; X https://twitter.com/axolotl_ai
- Size: 12,773 stars; created 14 Apr 2023; 2 open GFI.

**16. LitGPT** (organizer: Lightning AI)
- URLs: https://github.com/Lightning-AI/litgpt ; Discord https://discord.gg/VptPCZkGNa ; contribution tutorial https://lightning.ai/pages/community/tutorial/how-to-contribute-to-litgpt/
- Size: 13,775 stars; created 4 May 2023; 2 open GFI.

**17. nanoGPT / nanochat (Karpathy)** (organizer: Andrej Karpathy, personal repos)
- nanoGPT: https://github.com/karpathy/nanoGPT has 65,356 stars, was created 28 Dec 2022, and was last pushed 12 Nov 2025. It is effectively in maintenance mode (historical).
- nanochat: https://github.com/karpathy/nanochat has 61,105 stars and was created 13 Oct 2025; last push 7 Sep 2026. Community happens in GitHub Discussions (e.g. https://github.com/karpathy/nanochat/discussions/1) and in a nanochat channel on Karpathy's Discord (https://discord.com/channels/1020383067459821711/1427295580895314031). — README
- Character: community "speedrun" and leaderboard-style reproductions; no formal program. Skill: beginner-friendly for learning.

#### RL post-training

**18. verl** (organizer: ByteDance Seed / volcengine; repo now verl-project/verl)
- URLs: https://github.com/verl-project/verl ; https://verl-project.github.io ; Slack https://join.slack.com/t/verl-project/shared_invite/zt-3c6mc2khw-v0lo6NfDPuFP6OnkrZwfqw ; WeChat (README badge and articles at mp.weixin.qq.com) ; X @verl_project ; talk slides at https://github.com/eric-haibin-lin/verl-community
- Size: 24,464 stars; created 31 Oct 2024; 2 open GFI. The contributor count was not retrieved.
- Community talks are archived (historical): Ray Forward 2024, an LMSYS meetup, PyTorch Aug 2025, and an ICLR 2025 Expo. — README

**19. Hugging Face TRL** (organizer: Hugging Face)
- URLs: https://github.com/huggingface/trl ; docs http://hf.co/docs/trl
- Size: 19,904 stars; created 27 Mar 2020.
- Onboarding: the CONTRIBUTING guide points newcomers to a "👶 good first issue" label, then a "🧒 good second issue" label for harder work. It encourages AI-assisted contributions but asks for issue reports grounded in real use, not automated analysis. — [TRL CONTRIBUTING](https://raw.githubusercontent.com/huggingface/trl/HEAD/CONTRIBUTING.md) (high)

**20. OpenRLHF** (organizer: OpenRLHF community)
- URLs: https://github.com/OpenRLHF/OpenRLHF ; docs https://openrlhf.readthedocs.io/ ; GitHub Discussions
- Size: 10,202 stars; created 30 Jul 2023; 0 open GFI.

**21. slime** (organizer: THUDM / Zhipu (Z.ai))
- URLs: https://github.com/THUDM/slime ; docs https://thudm.github.io/slime ; CONTRIBUTING.md in the repo
- Size: 8,911 stars; created 18 Jun 2025; 0 open GFI.
- **Credit:** the BibTeX citation names "Zilin Zhu and Chengxing Xie and Xin Lv and slime Contributors", so contributors are acknowledged as a group in citations. — README (medium)

**22. AReaL** (organizer: inclusionAI / Ant Group; repo now areal-project/AReaL)
- URLs: https://github.com/areal-project/AReaL ; https://areal-ai.io ; Discussions ; community repo https://github.com/areal-project/community
- Size: 5,948 stars; created 24 Feb 2025.
- **Formal governance:** a contributor ladder with Contributor, Member, Approver and Maintainer roles (COMMUNITY_LADDER.md), elections and promotions (COMMUNITY_MEMBERSHIP.md), and GOVERNANCE.md. "AReaL holds regular community calls; meeting notes and recordings are linked." — [AReaL community README](https://github.com/areal-project/community) (high)

**23. ROLL** (organizer: Alibaba; README X handle @FutureLab2025)
- URLs: https://github.com/alibaba/ROLL ; docs https://alibaba.github.io/ROLL/ ; WeChat group (README badge)
- Size: 3,465 stars; created 28 May 2025; 1 open GFI.

**24. SkyRL** (organizer: NovaSky / UC Berkeley Sky Computing Lab; repo now skyrl-project/SkyRL)
- URLs: https://github.com/skyrl-project/SkyRL ; docs https://docs.skyrl.ai/docs ; Slack https://join.slack.com/t/skyrl/shared_invite/zt-3f6ncn5b8-QawzK3uks6ka3KWoLwsi5Q ; X https://x.com/NovaSkyAI ; the README links a Luma event (https://luma.com/y4ahouh6, details not checked)
- Size: 2,593 stars; created 22 Apr 2025; 7 open GFI.

**25. rLLM** (organizer: Agentica project, Berkeley Sky Lab and collaborators; main repo rllm-org/rllm)
- URLs: https://github.com/rllm-org/rllm ; docs https://docs.rllm-project.com ; Slack https://join.slack.com/t/rllmproject/shared_invite/zt-3pyblo6ef-m9kqAoInI8xSyUBkpuOyXA ; X https://x.com/rllm_project
- Size: 5,935 stars; created 26 Jan 2025. Note that agentica-project/rllm is a separate small repo (418 stars, last push Sep 2025). Do not link to it.

#### Agents

**26. OpenHands** (organizer: All Hands AI, now OpenHands; repo OpenHands/OpenHands)
- URLs: https://github.com/OpenHands/OpenHands ; https://openhands.dev ; Slack https://openhands.dev/joinslack (also go.openhands.dev/slack)
- Size: 94,921 stars; created 13 Mar 2024; 20 open GFI.
- **Program:** the OpenHands Cloud OSS Credit Program gives credits to maintainers of public open-source repos, "typically in the 100 to 500 range". Credits can be refilled after use, and applications go through a Google Form. This is a credit grant to maintainers, not pay for contributing to OpenHands. — [OpenHands blog](https://www.openhands.dev/blog/openhands-cloud-oss-credit-program-supporting-open-source-maintainers) (medium; the units of the grant were not confirmed)

**27. SWE-agent** (organizer: Princeton / Stanford, the SWE-bench team)
- URLs: https://github.com/SWE-agent/SWE-agent ; https://swe-agent.com ; Slack https://swe-bench.slack.com
- Size: 20,920 stars; created 2 Apr 2024; 0 open GFI.

**28. smolagents** (organizer: Hugging Face)
- URLs: https://github.com/huggingface/smolagents ; docs https://huggingface.co/docs/smolagents
- Size: 30,672 stars; created 5 Dec 2024; 0 open GFI (exact label).

**29. LangChain** (organizer: LangChain Inc.)
- URLs: https://github.com/langchain-ai/langchain ; docs https://docs.langchain.com ; forum https://forum.langchain.com ; X https://x.com/langchain_oss ; community page https://langchain.com/community
- Size: 150,408 stars; created 17 Oct 2022.
- **Ambassador program:** the community page describes a volunteer LangChain Ambassadors program for "its most active members across the globe". No 2026 cohort dates or benefits were found. — [LangChain community](https://langchain.com/community) (medium)

**30. LlamaIndex** (organizer: LlamaIndex Inc.)
- URLs: https://github.com/run-llama/llama_index ; https://developers.llamaindex.ai ; Discord https://discord.gg/dGcwcsnxhU ; X https://x.com/llama_index ; integrations guide https://developers.llamaindex.ai/python/framework/community/integrations
- Size: 53,143 stars; created 2 Nov 2022; 14 open GFI. No ambassador program was found in 2026 searches.

**31. DSPy** (organizer: Stanford NLP / Omar Khattab and community)
- URLs: https://github.com/stanfordnlp/dspy ; https://dspy.ai ; Discord https://discord.gg/XCGy2WDCQB ; X https://twitter.com/DSPyOSS
- Size: 39,378 stars; created 9 Jan 2023.
- Onboarding: the CONTRIBUTING guide maintains "good first issue" and "help wanted" labels and asks contributors to open an issue before coding. — [DSPy CONTRIBUTING](https://raw.githubusercontent.com/stanfordnlp/dspy/HEAD/CONTRIBUTING.md) (high)

### Inferences
- **Easiest entry points for students:** SGLang, OpenHands, vLLM, llama.cpp, LlamaIndex, Dynamo and torchtune have the largest live GFI queues (5-46 open issues). TRL's custom emoji labels with a beginner-to-intermediate ladder are a good on-ramp. Most RL post-training frameworks (OpenRLHF, slime, AReaL, rLLM) have few or no GFI labels, so they suit people who already run RL experiments.
- **Repo moves:** several projects have moved to neutral orgs (verl-project, areal-project, skyrl-project, OpenHands, meta-pytorch, deepspeedai). The directory should use these canonical URLs.
- **Credit:** concrete contributor rewards are rare. Only SGLang offers a tangible perk (coding-agent tool sponsorship). Elsewhere credit is acknowledgment, role promotion (AReaL ladder, llama.cpp collaborator), or citation authorship (slime "Contributors").

### Gaps
- Exact contributor counts for verl and most RL repos were not retrieved.
- GFI counts for Megatron-LM, TRL (emoji label) and LangChain are unknown.
- WeChat group QR links (verl, ROLL, LLaMA-Factory) cannot be confirmed as active.
- Chat links were not checked for MLX, TensorRT-LLM (beyond forums), Megatron or torchtitan, and the READMEs showed none.
- The ggml.ai joining Hugging Face claim came from a search snippet only.

---

## Q2: Which projects have dated programs open in late 2026 (mentorships, hackathons, bounties)?

### Takeaway
No project in this list has a confirmed dated mentorship, hackathon or bounty open as of December 2026. GSoC 2026 and OSPP 2026 participation by these projects could not be confirmed. Current opportunities are rolling: community calls and office hours (vLLM, LMCache, Dynamo SIGs, AReaL, SGLang events), the SGLang contributor coding-agent sponsorship, and the OpenHands OSS credit grants.

### Cited Findings
- vLLM office hours run on a biweekly rolling schedule. The latest listed session is #59 on 22 Oct 2026, and no December date was published on the page. — [vLLM office hours](https://vllm.ai/office-hours)
- The vLLM events page loaded no event entries when fetched. It invites people to host meetups via collaboration@vllm.ai. — [vLLM events](https://vllm.ai/events)
- The SGLang Summit (San Francisco, Nov 2026) and the Consortium launch (12 Nov 2026) are both past. SGLang events (meetups, dev meetings, office hours) are listed at sglang.io/events. — [LMSYS blog](https://www.lmsys.org/blog/2026-11-12-sglang-consortium) ; [README](https://raw.githubusercontent.com/sgl-project/sglang/HEAD/README.md)
- The vLLM Conference at Ray Summit (24-26 Aug 2026) is now historical. — [vLLM Conference](https://vllm.ai/events/vllm-conference/2026)
- LMCache holds biweekly project meetings plus monthly office hours on the second Wednesday (rolling). — [LMCache meetings](https://docs.lmcache.ai/community/meetings.html)
- Dynamo SIG meetings (Frontend biweekly, Router) appear on a public calendar with Nov 2026 examples (rolling). — Dynamo README (github.com/ai-dynamo/dynamo)
- GSoC 2026: searches did not show vLLM, DeepSpeed, llama.cpp or MLX as 2026 organizations. The org list page could not be read (JS-rendered). LLM-adjacent 2026 projects that did surface were kgateway inference routing (CNCF) and MoFA. — [GSoC 2026 orgs](https://summerofcode.withgoogle.com/programs/2026/organizations) ; [GSoC 2026 projects](https://summerofcode.withgoogle.com/programs/2026/projects)
- LFX Mentorship 2026: no listing was found for any of these projects. Adjacent listings were Meshery's AI adapter (Ollama/local LLMs) and WasmEdge's LLM-inference mentorships (2024-2025, historical). — [Meshery LFX 2026](https://meshery.io/programs/lfx/2026) ; [Second State LFX 2025](https://www.secondstate.io/articles/lfx-mentorship-summer-2025/)
- OSPP (开源之夏) 2026: no SGLang, verl, LLaMA-Factory or vLLM project was found in searches. (Searched on 开源之夏 2026 OSPP + project names; no official listing found.)
- AAIF (Agentic AI Foundation, Linux Foundation) announced an ambassador program in May 2026 with intakes in January and June, requiring one public contribution per month. It is adjacent to this list, not project-specific, and a possible **Jan 2027 intake**. This comes from a search snippet (low/medium). — [AAIF](https://aaif.io/?p=1363)
- Bounties: no cash bounty program with amounts was found for any of the 31 projects. The Unsloth search turned up hiring only. — [YC jobs](https://www.ycombinator.com/companies/unsloth-ai/jobs)

### Inferences
- For a directory, almost every entry should carry the status "rolling". The only time-bound hooks are recurring calls and the possible AAIF January intake.
- Students looking for stipends should look at umbrella programs (GSoC orgs such as LLVM, Kubeflow, OpenVINO, kgateway; the LFX/CNCF pipeline) rather than these AI framework repos directly. Those repos rely on company-backed maintainers and volunteer contributors.

### Gaps
- The full GSoC 2026 organization list and the 2027 announcement (normally around January-February) could not be checked.
- OSPP 2026 project lists (summer-ospp.ac.cn) were not reachable through search.
- No December 2026 or January 2027 hackathons tied to these projects were found. Meetup listings on Luma links (SkyRL, DeepSpeed) were not opened.
- The PyTorch Foundation ambassador program and Hugging Face community programs were not researched, given the time budget.
