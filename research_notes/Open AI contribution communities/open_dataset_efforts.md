# Open Dataset Efforts Accepting Outside Contributions (as of Dec 2026)

Scope note: research done 2026-12-05 with about 17 search/fetch calls. Most findings come from search-result summaries of primary pages (HF dataset cards, project sites, arXiv). Only one page was fetched in full (the Cohere Labs community-research page). Fields marked "not verified" were not confirmed. Confidence: High = primary source seen and current. Medium = primary source seen but status or date is inferred. Low = aggregator only, or old.

## Which dataset efforts are actively recruiting contributors now, and how?

### Takeaway
As of Dec 2026, the efforts clearly open on a rolling basis are those with a self-serve interface:
- Mozilla Common Voice (read speech and Spontaneous Speech)
- General Reasoning (gr.inc)
- ShareLM (browser plugin for donating chats)
- LMArena (every vote feeds its open data releases)
- Trace Commons / opentraces (donating coding-agent traces)
- Zooniverse
- Hugging Face "Data is Better Together" sprints (FineWeb-C)
- Community hubs: Masakhane (Slack, open membership), SEACrowd (GitHub and Discord), Cohere Labs Open Science Community (Discord, Expedition Aya), MLCommons Datasets Working Group (form, Discord, weekly calls)

Most "reasoning data" efforts are team-curated releases, not crowd-contribution programs: OpenThoughts/AgentTrove, Open-R1, NuminaMath, OpenMathReasoning and NaturalReasoning. Outsiders contribute through GitHub, HF discussions or follow-up datasets, not formal calls. The only dated 2026 call found is the Masakhane African Languages Hub RFP. Its deadline was 25 Jan 2026, so it is now closed.

### Cited Findings

Entry fields: Organizer / URLs / Status / What contributors do / Credit / Skill level / Languages-domains / Key dates / Confidence.

#### A. Open reasoning data

**1. OpenThoughts / AgentTrove (brief; another researcher covers OpenThoughts)**
- Organizer: OpenThoughts-Agent team. HF: https://huggingface.co/datasets/nick007x/AgentTrove
- Fact found: AgentTrove is described as "the largest open-source collection of agentic interaction traces to date, released by the OpenThoughts-Agent team", 1.7M rows, about 4x the Nemotron Terminal Corpus (430K rows). — [HF dataset AgentTrove](https://huggingface.co/datasets/nick007x/AgentTrove)
- Caveat: the HF namespace (nick007x) may be a re-upload rather than the official org.
- Status: curated release, not a crowd call. Confidence: medium (low on the official location).

**2. Open-R1 (Hugging Face)**
- Organizer: Hugging Face. GitHub: https://github.com/huggingface/open-r1. Blog: https://huggingface.co/blog/open-r1/update-2
- For OpenR1-Math-220k, "we collaborated with Numina who have developed a brand new version of their popular NuminaMath-CoT dataset". The dataset is 220k R1-distilled traces built on NuminaMath 1.5. — [Open R1 Update #2](https://huggingface.co/blog/open-r1/update-2)
- The write-up says the release lets the community filter the multiple solutions per problem. — [Open R1 Update #2](https://huggingface.co/blog/open-r1/update-2); [GitHub open-r1](https://github.com/huggingface/open-r1)
- What contributors do: open-source GitHub contributions (code, recipes, derived datasets). No formal data-contribution call found.
- Credit: standard GitHub contributor credit. No authorship policy found.
- Skill: intermediate to advanced ML. Domain: math, code, reasoning.
- Key date: 2025 (Update #2). Status: open repo; Dec 2026 activity unclear. Confidence: medium.

**3. Project Numina / NuminaMath**
- Organizer: Project Numina, a non-profit. Sources: [HF blog: How NuminaMath won the 1st AIMO Progress Prize](https://huggingface.co/blog/winning-aimo-progress-prize); [General Catalyst partnership](https://www.generalcatalyst.com/perspectives/our-partnership-with-project-numina); [AIMO repo README](https://raw.githubusercontent.com/project-numina/aimo-progress-prize/main/README.md); HF org activity https://huggingface.co/organizations/AI-MO/activity/all
- Numina won the 2024 AIMO progress prize and released NuminaMath, "the largest open dataset of math problem and solutions". — [HF blog](https://huggingface.co/blog/winning-aimo-progress-prize)
- Numina received a grant (reported as 3 million) to create 1 million formal (Lean) problems. Later work includes Numina-Lean-Agent, which reportedly solved 12 Putnam 2025 problems. — [Lean Zulip archive: XTX grant](https://leanprover-community.github.io/archive/stream/113488-general/topic/Numina.203mil.20XTX.20grant.20to.20make.201.20million.20formal.20problems.html); [Lean Zulip: Numina-Lean-Agent Putnam 2025](https://leanprover-community.github.io/archive/stream/219941-Machine-Learning-for-Theorem-Proving/topic/Numina-Lean-Agent.20solves.2012.20problems.20on.20Putnam2025.html)
- What contributors do: historically math problem curation and formalization. The Lean community is the likely route (Zulip).
- Status: no open volunteer call found. Status unclear. Skill: advanced (math olympiad, Lean). Confidence: medium on facts, low on recruiting status.

**4. General Reasoning (gr.inc): crowdsourced reasoning data**
- Organizer: General Reasoning. URLs: https://gr.inc/about, https://gr.inc/docs/data, HF https://huggingface.co/GeneralReasoning
- Positioning: "General Reasoning is a free open resource for building large reasoning models. Anyone can contribute questions and verifications to the resource." — [gr.inc/about](https://gr.inc/about)
- "Registered users can contribute questions, datasets and verifications. Verifications are scores (0-1) for questions that assess the quality of a model's response." Users can also vote on questions and verifications. — [gr.inc docs/data](https://gr.inc/docs/data)
- License: traces generated via the API and GR data (for example verifications) are MIT. Question licenses vary by source. Data is available through HF dumps and an API (JSONL traces and verifications). — [gr.inc docs/data](https://gr.inc/docs/data)
- Mass evaluation is experimental: "please e-mail us at partnerships@gr.inc, we want to get feedback before enabling mass contributions on this feature." — [gr.inc docs/data](https://gr.inc/docs/data)
- Status: rolling, self-serve. Credit: open license and platform profile. No authorship or pay found. Skill: beginner to expert (writing questions, judging answers). Domains: general reasoning, math, science. Confidence: medium-high (docs seen; Dec 2026 activity level not verified).

**5a. OpenMathReasoning (NVIDIA)**
- HF: https://huggingface.co/datasets/nvidia/OpenMathReasoning; collection https://huggingface.co/collections/nvidia/openmathreasoning; discussions https://huggingface.co/datasets/nvidia/OpenMathReasoning/discussions
- Contents: 3.2M long chain-of-thought and 1.7M tool-integrated reasoning solutions for 306K problems sourced from AoPS forums. Solutions were generated with DeepSeek-R1 and QwQ-32B. CC-BY-4.0. Paper arXiv 2504.16891. Basis of the winning AIMO-2 Kaggle entry. — [HF dataset card](https://huggingface.co/datasets/nvidia/OpenMathReasoning/blob/192c909be784e2c5c3568bfb678d12d5dfd93e21/README.md)
- Status: a team-generated release (2025), not a contributor program. Outsiders can only use the HF discussions tab. Confidence: high (facts), high (not a crowd effort).

**5b. NaturalReasoning (Meta FAIR / NYU)**
- Paper: https://arxiv.org/abs/2502.13124v4 (NeurIPS 2025). HF: facebook/natural_reasoning (named in the paper; page not opened).
- About 2.8M questions synthesized by Llama-3.3-70B from pretraining corpora, covering math, physics, CS, economics and other subjects. Each comes with reference answers. — [arXiv 2502.13124](https://arxiv.org/html/2502.13124v4)
- Status: a synthetic release, not a contributor program. Confidence: high.

#### B. Agent trajectory / trace datasets with community contributions

**6. Trace Commons: agent-traces**
- HF: https://huggingface.co/datasets/trace-commons/agent-traces
- A public dataset of donated coding-agent sessions. Contributors donate through a "donate-trace" skill. Every trace "was donated only from a public, open-source repository, was anonymized on the contributor's own machine before upload, and was reviewed by the contributor before it was submitted as a pull request". Removal requests go through the dataset's Community tab. — [HF trace-commons/agent-traces](https://huggingface.co/datasets/trace-commons/agent-traces)
- Status: rolling, by PR. Skill: intermediate (uses coding agents and git/HF). Domain: software engineering agents. Credit: PR attribution on HF. No authorship policy found. Confidence: medium (organizer identity and start date not verified).

**7. opentraces**
- GitHub: https://github.com/julien-c/opentraces
- An open schema and CLI for crowdsourcing agent traces to the HF Hub. It "captures sessions automatically, scans for secrets, and publishes structured JSONL datasets to HuggingFace Hub. Private by default." — [GitHub julien-c/opentraces](https://github.com/julien-c/opentraces)
- Status: open-source tool, rolling. Skill: intermediate. Confidence: medium.

**8. AI Village dataset (AI Digest)**
- HF: https://huggingface.co/datasets/aidigestorg/ai-village
- Covers agents operating in the real world since April 2025. Access is gated and manually reviewed. — [HF aidigestorg/ai-village](https://huggingface.co/datasets/aidigestorg/ai-village)
- Contributors are users of the data, not providers. Listed as a resource, not a contribution program. Confidence: medium.

#### C. Human feedback / preference / chat data commons

**9. ShareLM (collection and Chrome plugin)**
- Organizer: Hebrew University of Jerusalem researchers (Shachar Don-Yehiya et al.). URLs: https://sharelm.github.io; plugin https://chromewebstore.google.com/detail/sharelm-share-your-chat-c/nldoebkdaiidhceaphmipeclmlcbljmh; HF https://huggingface.co/datasets/shachardon/ShareLM; paper https://arxiv.org/abs/2408.08291v2 and https://aclanthology.org/2025.acl-demo.17
- The plugin is "a browser extension enabling users to voluntarily contribute their own conversations". The collection unifies existing open human-model conversation datasets. — [arXiv 2408.08291v2](https://arxiv.org/html/2408.08291v2)
- The collection "currently contains over 2.3M conversations, from over 40 different models" (as of the paper). — [arXiv](https://arxiv.org/html/2408.08291v2)
- Released "with the most permissive restriction allowed by the specific model". The HF card is MIT. — [Chrome Web Store](https://chromewebstore.google.com/detail/sharelm-share-your-chat-c/nldoebkdaiidhceaphmipeclmlcbljmh); [HF card](https://huggingface.co/datasets/shachardon/ShareLM)
- Published as an ACL 2025 system demo. — [ACL Anthology](https://aclanthology.org/2025.acl-demo.17)
- Status: rolling (plugin listed). Dec 2026 maintenance not verified. Skill: beginner (install a plugin). Credit: none beyond open data. Confidence: medium-high.

**10. LMArena (formerly Chatbot Arena) open data**
- HF: https://huggingface.co/spaces/lmarena-ai and the datasets below. Blog: https://news.lmarena.ai
- Anyone who votes on the arena contributes. Releases include:
  - search-arena-24k: 24,069 conversations and 12,652 votes, from 18 Mar to 8 May 2025. — [HF](https://huggingface.co/datasets/lmarena-ai/search-arena-24k)
  - arena-human-preference-140k: April to July 2025. — [LMArena blog July 2025](https://news.lmarena.ai/opendata-july2025)
  - VisionArena-Battle (30K, Feb to Sep 2024, restrictive license). — [HF README](https://huggingface.co/datasets/lmarena-ai/VisionArena-Battle/blob/main/README.md?code=true)
  - arena-human-preference-55k (Apache-2.0). — [HF](https://huggingface.co/datasets/lmarena-ai/arena-human-preference-55k/blob/main/README.md)
- "releasing open data since Day 1 … over 1.5 millions prompts and 200K feedback votes". — [LMArena two-year post](https://news.lmarena.ai/two-year-celebration)
- Source conflict: the 140k vote count is about 136K or 135,634 depending on the paper (e.g., [arXiv 2602.21297](https://arxiv.org/pdf/2602.21297)), while LMArena says "140k conversations".
- Status: rolling (voting is always open). Credit: none (anonymous). Skill: beginner. Confidence: high for releases, medium for Dec 2026 release cadence.

**11. WildChat / WildChat-50M**
- Organizer: AI2 / academic (not verified here). Paper: https://arxiv.org/pdf/2501.18511v2
- WildChat is about 1M real user–ChatGPT conversations. — [devtk.ai aggregator](https://devtk.ai/en/directory/datasets/) (aggregator, low)
- WildChat-50M adds responses from 50+ open-weight models. — [arXiv 2501.18511](https://arxiv.org/pdf/2501.18511v2)
- Users contributed by chatting with a free hosted chatbot. Whether collection is still open is not verified. Status: unclear/historical. Confidence: low-medium.

#### D. Multilingual and low-resource language efforts

**12. Cohere Labs Open Science Community (Aya Dataset and community research)**
- URL: https://labscommunity.cohere.com/get-started/community-research. Research hub: https://www.cohere.com/research
- Listed community projects include:
  - Aya Dataset (human-curated instructions in 65 languages; Aya model covers 101 languages)
  - M-RewardBench (23 languages)
  - Kaleidoscope (20,911 multimodal multiple-choice questions, 18 languages)
  - Maya (multilingual vision-language model)
  - Mantra-14B (Hindi-English)
  — [Cohere Labs community research](https://labscommunity.cohere.com/get-started/community-research)
- Timeline: introductory Aya call in Jan 2023, after which three technical teams formed. The Mantra team met during the 2024 Aya Expedition. — [same page](https://labscommunity.cohere.com/get-started/community-research)
- Credit: researchers are invited to "publish with the affiliation 'Cohere Labs Community'". Those who publish solely under it are recognized as "Cohere Labs Community Researchers". — [same page](https://labscommunity.cohere.com/get-started/community-research)
- Joining: via Discord (the site has a "Discord Guide and Roles" section). No invite URL seen. Status: rolling community. Activity in 2026 is shown by 2026 blog posts. — [Cohere Labs blog 2026](https://labscommunity.cohere.com/blog/2026/from-reviewing-words-to-building-africas-ai/); [blog 2026](https://labscommunity.cohere.com/blog/2026/a-community-that-met-me-halfway/)
- Skill: beginner (translation review) to research. Confidence: high.

**13. Expedition Aya → Afri-Aya (AfriAya)**
- Organizer: Cohere Labs community. Project led by Kato Steven Mubiru and Bronson Bakunga (Uganda).
- A vision-language dataset for African languages and cultures. It won Gold at Expedition Aya 2025. v1 covers 14 cultures and 14 languages, and it is described as the largest human-reviewed African VLM dataset. Announced 16 Dec 2025. — [Slator](https://slator.com/cohere-labs-launches-vision-language-dataset-for-african-languages/); [Cohere Labs blog 2026](https://labscommunity.cohere.com/blog/2026/from-reviewing-words-to-building-africas-ai/)
- "we welcome new contributors and are actively working to expand the number of cultures represented". — [LinkedIn post, team member](https://eg.linkedin.com/in/aisha-hagar)
- Credit: named contributor list. Expedition Aya FAQ: https://sites.google.com/cohere.com/expedition-aya/faq (seen, not read). Status: rolling, informal. Confidence: medium.

**14. Global-MMLU**
- Organizer: Cohere For AI (now Cohere Labs) with community partners (HF, EPFL, Mila, MIT, others). Paper: https://arxiv.org/abs/2412.03304. HF dataset: CohereForAI/Global-MMLU. — [HF papers](https://huggingface.co/papers/2412.03304)
- Covers 42 languages. "Compensated professional and community annotators" verified translations and tagged cultural sensitivity. About 28% of MMLU questions need culturally sensitive knowledge, and 84.9% of geographic references point to North America or Europe. — [arXiv 2412.03304](https://arxiv.org/pdf/2412.03304)
- Credit: community annotators were thanked in the acknowledgments. Cohere professional annotators were paid. An exact co-authorship rule was not found. — [arXiv](https://arxiv.org/pdf/2412.03304v2)
- Published at ACL 2025. Released Dec 2024. Status: closed/historical. Confidence: medium-high.

**15. SEACrowd**
- URLs: https://github.com/SEACrowd, https://seacrowd.github.io/projects/2024-seacrowd, launch post https://seacrowd.github.io/seacrowd-launch, datasheet form https://form.jotform.com/232952536530052
- Point system: contributors earned points weighted by task complexity, including metadata for existing datasets and opening private datasets. At 20 points they received merchandise and co-authorship, and author order followed points. Data owners keep ownership; SEACrowd only catalogs. Joining is via GitHub and Discord. — [SEACrowd Catalogue Project](https://seacrowd.github.io/projects/2024-seacrowd); [launch post](https://seacrowd.github.io/seacrowd-launch)
- First collaboration ran 1 Nov 2023 to 15 Jun 2024: 498 datasheets, 86 co-authors, 23 contributors. Published at EMNLP 2024. — [SEACrowd EMNLP 2024 post](https://seacrowd.github.io/seacrowd-emnlp-2024); [arXiv 2406.10118](https://arxiv.org/abs/2406.10118v5)
- Status: the 2024 catalogue is closed. Current 2026 calls are not verified. Languages: Southeast Asian. Confidence: high (historical), low (current).

**16. SEA-VL (SEACrowd multicultural vision-language)**
- Paper: "Crowdsource, Crawl, or Generate? Creating SEA-VL…" — [arXiv 2503.07920](https://arxiv.org/pdf/2503.07920)
- A 2025 SEACrowd project that crowdsourced culturally relevant images. Contributor-credit details were not extracted. Status: likely closed (2025). Confidence: medium.

**17. NusaCrowd (Indonesian; predecessor of SEACrowd)**
- GitHub: https://github.com/SEACrowd/nusa-crowd
- Status: historical. Confidence: medium (repo seen; details not extracted).

**18. Masakhane (grassroots African NLP community)**
- URLs: https://sites.google.com/view/masakhane/home, https://www.Github.com/masakhane-io/masakhane-community, https://medium.com/masakhane/about
- "No pre-requisites for joining except abiding by our Code of Conduct". "You don't need to be an NLP researcher to join". Joining steps: join the Slack, request the Google Group (weekly meetings), fill in the membership form. Contributors work on datasets, model training and evaluation. — [Masakhane site](https://sites.google.com/view/masakhane/home); [masakhane-community GitHub](https://www.Github.com/masakhane-io/masakhane-community)
- Credit: a pairing form says collaboration ranges "from a 1hr virtual call to a full co-authorship of a workshop submission". Past papers had large contributor author lists. — [Masakhane form](https://docs.google.com/forms/d/e/1FAIpQLSckT2FbNccoqSnRUjlBXEMtmuxWjZbr7bW_GRq-D7UjkjzyAg/viewform); [arXiv 2003.11529](https://arxiv.org/abs/2003.11529)
- Size: 144 participants (2020) → 1,000+ (site) → 2,000+ virtual members (2025 survey). — [arXiv 2507.00297](https://arxiv.org/pdf/2507.00297)
- Status: rolling. Confidence: high.

**19. Masakhane African Languages Hub: 2026 RFP (datasets for 50 African languages)**
- The RFP funds ASR, "in the wild" benchmarking, and culturally relevant multimodal datasets. Eligible applicants: African-based non-profits, social enterprises and research institutions. EOI deadline: 25 Jan 2026, 23:59 WAT. Funders: Google.org, FCDO, IDRC, Gates Foundation. — [TechAfrica News, 14 Jan 2026](https://techafricanews.com/2026/01/14/masakhane-hub-launches-rfp-to-build-ai-datasets-for-50-african-languages/); [HapaKenya, 12 Jan 2026](https://hapakenya.com/2026/01/12/masakhane-hub-launches-landmark-funding-initiative-to-scale-ai-for-50-african-languages/)
- Credit: grant funding (paid). Open to organizations, not individuals. Status: closed (deadline passed). Confidence: high.

**20. GhanaNLP**
- A 2026 arXiv paper describes volunteer-driven GhanaNLP, with Google funding, building five language datasets through web scraping, human translation and annotation. — [arXiv 2603.13793](https://arxiv.org/pdf/2603.13793) (attribution comes from a search summary; the paper was not opened)
- Official site/Discord not seen. Status: unclear. Confidence: low-medium.

**21. AI4Bharat: IndicVoices / IndicVoices-R**
- Organizer: AI4Bharat (IIT Madras) with Sarvam AI, funded by Bhashini. URLs: https://ai4bharat.iitm.ac.in/indicvoices_r, GitHub README https://raw.githubusercontent.com/AI4Bharat/IndicVoices/master/README.md, paper https://arxiv.org/html/2403.01926v1
- Initial release: 7,348 hours (read, extempore, conversational). Later: 12,000 hours from 22,563 speakers, 208 districts, 22 languages. 1,893 personnel (mobilisers, transcribers, QC, language leads). Collected through the open-source Kathbath crowdsourcing app built on Microsoft's Karya. Tools are MIT and data is CC-BY-4.0. — [arXiv 2403.01926](https://arxiv.org/html/2403.01926v1); [GitHub README](https://raw.githubusercontent.com/AI4Bharat/IndicVoices/master/README.md)
- IndicVoices-R: 1,704 hours of TTS-quality speech from 10,496 speakers. — [arXiv 2409.05356](https://arxiv.org/html/2409.05356v2)
- Credit: personnel were organized/hired (pay implied by roles, not verified). Status: managed collection, no open public call found. Confidence: high (facts), low (recruiting).

**22. Hugging Face "Data is Better Together" (DIBT): FineWeb-C (FineWeb-2 community annotation)**
- URLs: HF org https://huggingface.co/data-is-better-together; GitHub https://github.com/argilla-io/data-is-better-together; blog https://huggingface.co/blog/community-datasets
- The community labels the educational quality of FineWeb-2 text per language. One update reports 318 annotators, 32K+ annotations and 12 languages. A later post says 114 languages have some annotations. Contribute via the data-is-better-together/fineweb-c dataset/Space. — [HF post (davanstrien)](https://huggingface.co/posts/davanstrien/616684712874803); [DIBT org](https://huggingface.co/data-is-better-together)
- Credit: leaderboards and acknowledgment. No authorship rule found. Skill: beginner (native speakers). Status: rolling, but Dec 2026 activity is not verified. Confidence: medium.

**23. DIBT: Image preferences sprint**
- A community sprint built an image-preference dataset (SD 3.5L vs Flux Dev), with related LoRA models. — [DIBT org](https://huggingface.co/data-is-better-together)
- Status: historical (late 2024). Confidence: medium.

**24. DIBT: original prompt-ranking project (Argilla + HF)**
- The first experiment drew 350 community contributors who labelled prompt quality within a few days. — [HF blog community-datasets](https://huggingface.co/blog/community-datasets)
- Status: historical (2024). Confidence: medium-high.

#### E. Speech data

**25. Mozilla Common Voice (read speech)**
- URLs: commonvoice.mozilla.org (not fetched); Discourse https://discourse.mozilla.org/c/voice/239
- Mozilla planned datasets and a public API for 2025. — [Discourse "Datasets, a Public API and more coming in 2025"](https://discourse.mozilla.org/t/datasets-a-public-api-and-more-coming-in-2025/145859)
- Contributors record sentences, validate clips, and add sentences and translations (through Pontoon). — [Pontoon CV project](https://pontoon.mozilla.org/zoc/common-voice/web/locales/spontaneous-speech/en/pages/home.ftl)
- Status: rolling. Credit: CC0 public-domain data, no authorship. Skill: beginner. Confidence: medium-high (the main site was not fetched for Dec 2026).

**26. Common Voice Spontaneous Speech**
- Contributors choose "Answer Questions" under Speak and record short answers in their own words. A closed alpha ran in summer 2024 (11 languages) ahead of a planned Q1 2025 launch. Releases are a standalone dataset, separate from core Common Voice. Contact: Discourse, Matrix, commonvoice@mozilla.com. — [Mozilla Foundation blog](https://www.mozillafoundation.org/en/blog/common-voice-navbar-changes-and-spontaneous-speech); [Discourse teaser](https://discourse.mozilla.org/t/navbar-changes-and-spontanous-speech-teaser/137034)
- Status: rolling (presumed). Skill: beginner. Confidence: medium.

**27. Mozilla Data Collective: Spontaneous Speech ASR shared task (Oct 2025)**
- Mozilla Data Collective now hosts Common Voice datasets. In Oct 2025 it launched a shared task on Spontaneous Speech ASR. — [LINGUIST List 36.3037](https://linguistlist.org/issues/36/3037/); [listserv archive Oct 2025](https://listserv.linguistlist.org/pipermail/linguist/2025-October/120982.html)
- Status: likely closed (2025 shared task; deadlines not extracted). Confidence: medium.

**28. MLCommons People's Speech / Datasets Working Group**
- URLs: https://mlcommons.org/working-groups/data/datasets/, https://mlcommons.org/datasets/peoples-speech/, paper https://arxiv.org/abs/2111.09344
- People's Speech was the working group's first project. It is an open English ASR dataset about 100x larger than prior open alternatives, licensed CC-BY / CC-BY-SA for academic and commercial use. An Unsupervised People's Speech release adds 1M+ hours of multilingual Archive.org audio. — [MLCommons Datasets WG](https://mlcommons.org/working-groups/data/datasets/); [MLCommons People's Speech](https://mlcommons.org/datasets/peoples-speech/); [Unsupervised PS announcement](https://mlcommons.org/?p=2200)
- How to join: fill in the MLCommons subscription form and select the Datasets WG. This gives access to the mailing list, meeting invites and the shared Drive (an organizational email is required). Discussion runs on the MLCommons Discord. Meetings are weekly, Thursdays 11:05–12:00 Pacific. Code contributors submit their GitHub ID through the form. — [MLCommons Datasets WG](https://mlcommons.org/working-groups/data/datasets/)
- Credit: working-group participation and paper co-authorship (the PS paper had many authors; rule not verified). Skill: intermediate to advanced. Status: rolling working group. Confidence: medium-high (link activity in Dec 2026 not verified).

**28b. Te Hiku Media (te reo Māori speech; Kōrero Māori / Papa Reo)**
- In 2018 the Kōrero Māori app campaign drew 2,500+ people in 10 days. They read 200,000+ phrases, giving 300+ hours of labelled speech used to train te reo ASR. — [The Spinoff](https://thespinoff.co.nz/atea/29-07-2022/indigenous-data-sovereignty-will-make-the-internet-a-better-place-for-maori); [ITU](https://www.itu.int/hub/2022/08/ai-indigenous-languages-maori-te-reo/)
- The data falls under Te Hiku's Kaitiakitanga licence, which restricts use to the benefit of Māori and is based on Te Mana Raraunga principles. This is the key example of data sovereignty as a contribution term. Papa Reo is a 7-year MBIE-funded initiative. — [ITU](https://www.itu.int/hub/?p=21861); [MIT Tech Review 2022](https://www.technologyreview.com/2022/04/22/1050394/artificial-intelligence-for-the-people/amp/); [NVIDIA blog](https://blogs.nvidia.com/blog/te-hiku-media-maori-speech-ai/)
- Status: the 2018 campaign is historical. A current open call was not found. Data is not open; it is community-controlled. Confidence: medium.

**28c. Lelapa AI / African Next Voices**
- Lelapa AI (South Africa, founded 2022) makes Vulavula, a transcription and translation API. No public contributor program was found. — [DeepLearning.AI The Batch](https://www.deeplearning.ai/the-batch/lelapa-brings-ai-talent-back-to-africa); [ITWeb](https://itweb.co.za/article/sa-ai-start-up-in-push-to-meet-diverse-linguistic-needs/xA9PO7NED8Wvo4J8)
- Related: African Next Voices, co-written up by Lelapa co-founder Vukosi Marivate (Oct 2025). Linguists and computer scientists are building open-access speech datasets in 18 African languages through Maseno Centre (Kenya), DSFSI (South Africa) and Data Science Nigeria. — [The Conversation via NTU, 28 Oct 2025](https://www.ntu.edu.sg/cas/news-events/news/detail/african-languages-for-ai--the-project-that-s-gathering-a-huge-new-dataset); [News24](https://www.news24.com/citypress/trending/african-languages-for-ai-the-project-thats-gathering-a-huge-new-dataset-20251115-1016)
- Status: institution-managed collection; public volunteering is not documented. Confidence: medium (facts), low (contribution route).

#### F. Vision / multimodal

**29. LAION**
- LAION-5B: 5.85B image–text pairs scraped from the web. — [devtk.ai aggregator](https://devtk.ai/en/directory/datasets/) (aggregator)
- Critique: LAION-Multi images are not culturally representative. — [PANGEA/related arXiv 2510.17269](https://arxiv.org/html/2510.17269v1)
- Community contribution route (Discord/GitHub) not verified this session. Confidence: low.

**30. Open Images / Google Crowdsource**
- Open Images V4 included 5.5M image-level labels from "tens of thousands of users" of crowdsource.google.com. Most verifications were done by in-house Google annotators. — [Google Research blog V4](https://blog.research.google/2018/04/announcing-open-images-v4-and-eccv-2018.html?hl=es); [Open Images README](https://www.github.com/openimages/dataset/blob/main/READMEV2.md)
- Open Images Extended was seeded with 478K+ images donated by Crowdsource app users. More than 34M Image Label Verification answers were released as part of Open Images. — [Google Research: Open Images Extended](https://research.google/blog/adding-diversity-to-images-with-open-images-extended/); [Crowdsource open-source page](https://crowdsource.google.com/about/open-source)
- Caveat: Google cannot delete copies of open-sourced images that others made. — [Crowdsource help](https://support.google.com/crowdsource/answer/9496750)
- Status: historical (2018 era). The Crowdsource app's current status was not verified; I recall it being retired, but that is unconfirmed. Confidence: medium (historical facts), low (current status).

**30b. BLEnD (cultural everyday-knowledge benchmark) → SemEval-2026 Task 7**
- BLEnD has 52.6k QA pairs (15k short-answer, 37.6k multiple-choice) across 13 languages and 16 countries/regions. Native-speaker annotators were recruited via Prolific (40–119 per country), so this was paid crowdwork. NeurIPS 2024 Datasets & Benchmarks. GitHub: nlee0212/BLEnD (named in the paper, not opened). — [arXiv 2406.09948](https://arxiv.org/html/2406.09948v2)
- SemEval-2026 Task 7 extends it to 33 language-culture datasets. It added 17 pairs, each built by about five local speakers under a language lead. This was a community extension; co-authorship for leads is not verified. — [arXiv 2605.02601](https://arxiv.org/pdf/2605.02601)
- Status: SemEval-2026 is finished (historical). Confidence: medium-high.

**30c. Open Human Feedback (HF community org)**
- HF org: https://huggingface.co/openhumanfeedback. An HF post describes a community image-preference dataset for building an open FLUX-level image model. The likely related results are at data-is-better-together/open-image-preferences-v1-results. — [HF org](https://huggingface.co/openhumanfeedback); [HF post dvilasuero](https://huggingface.co/posts/dvilasuero/297458605697772); [DIBT results](https://huggingface.co/datasets/data-is-better-together/open-image-preferences-v1-results/tree/main)
- Status: appears dormant (the org lists no public datasets). Confidence: low.

#### G. Citizen science

**31. Zooniverse**
- Reached 1 billion volunteer classifications on 29 Jun 2026, from 3M+ volunteers. — [UMN CSE news](https://cse.umn.edu/node/195036); [UMN news](https://twin-cities.umn.edu/news-events/milestone-zooniverse)
- ML appears in "nearly ⅓" of projects. Volunteers check and correct ML labels and transcribe handwriting used to train models. A survey of 1,400+ volunteers found data quality was their top AI worry. — [Medill News](https://news.medill.northwestern.edu/chicago/?p=106059); [Zooniverse blog AI tag](https://blog.zooniverse.org/tag/ai/)
- Galaxy Zoo consensus labels trained a classifier, giving 40,000+ labelled images in 12 days. — [arXiv 1809.09738](https://arxiv.org/pdf/1809.09738)
- New project-discovery interface launched Jan 2026. — [Zooniverse blog Jan 2026](https://blog.zooniverse.org/2026/01/)
- Status: rolling. Credit: acknowledgment; some projects credit volunteers in papers (specific policy not verified). Skill: beginner. Confidence: high.

#### H. Data provenance / licensing audits

**32. Data Provenance Initiative**
- Organizer: MIT Media Lab with Cohere For AI and others; legal and ML experts. URLs: https://www.media.mit.edu/projects/data-provenance-for-ai/overview/; paper https://arxiv.org/abs/2310.16787; 2024 follow-up https://huggingface.co/papers/2412.17847.md
- 2023: audited 44 collections (1,858 datasets). 2024: nearly 4,000 datasets (1990–2024) across text, speech and video. Released the Data Provenance Explorer. Contact: data.provenance.init@gmail.com. — [arXiv 2310.16787](https://arxiv.org/abs/2310.16787); [arXiv 2412.17847](https://export.arxiv.org/pdf/2412.17847); [VentureBeat](https://venturebeat.com/ai/mit-cohere-for-ai-others-launch-platform-to-track-and-filter-audited-ai-datasets)
- Credit: large co-author lists on papers. No public volunteer process found. Status: unclear; contact by email. Skill: legal or ML research. Confidence: medium.

### Inferences
- The low-friction contributions are recording speech (Common Voice), voting (LMArena), donating chats or agent traces (ShareLM, Trace Commons), labelling (FineWeb-C, Zooniverse) and writing or verifying questions (gr.inc). These suit beginners and run continuously.
- Higher-credit participation (co-authorship) tends to come through structured sprints in community hubs: SEACrowd, Masakhane, Cohere Labs/Expedition Aya. Expedition Aya appears to run yearly (2024, 2025 editions seen). A 2026 edition was not verified.
- Reasoning-data efforts (Open-R1, Numina, OpenThoughts) are mostly team-produced. Outsiders contribute code and derived datasets, not through a formal call.

### Gaps
- A second pass covered OpenMathReasoning, NaturalReasoning, BLEnD, Te Hiku, Lelapa/African Next Voices, People's Speech, Open Images and Open Human Feedback. Still not retrieved: CulturaX, LAION's contribution process (Discord/GitHub), Common Voice's Dec 2026 dataset version, and the current status of the Google Crowdsource app.
- Dec 2026 status of DIBT FineWeb-C, Trace Commons and ShareLM is not verified.
- A 2026 Expedition Aya call and dates were not found. The FAQ was seen but not read.
- No 2026 open calls were found for AI4Bharat or SEACrowd.

## What credit/authorship rules do they use?

### Takeaway
SEACrowd has the most explicit rule: a points system where 20 or more points earns co-authorship, with author order by points. Cohere Labs lets members publish under the affiliation "Cohere Labs Community". Masakhane ranges from informal help to co-authorship. Most crowd platforms (Common Voice, LMArena, ShareLM, Zooniverse, gr.inc) give no authorship and no pay; credit is an open license or acknowledgment. Paid routes are Masakhane Hub grants (organizations only) and professional annotators (Global-MMLU, IndicVoices staff roles).

### Cited Findings
- SEACrowd: 20 points earns merchandise and co-authorship. Author order follows points. Task types are weighted by complexity. Data owners keep ownership. — [SEACrowd Catalogue Project](https://seacrowd.github.io/projects/2024-seacrowd)
- SEACrowd's first round produced 86 co-authors. — [SEACrowd EMNLP 2024](https://seacrowd.github.io/seacrowd-emnlp-2024)
- Cohere Labs: members can publish with the affiliation "Cohere Labs Community". Those publishing solely under it are "Cohere Labs Community Researchers". — [Cohere Labs community research](https://labscommunity.cohere.com/get-started/community-research)
- Global-MMLU: community annotators were credited in the acknowledgments. Professional annotators were compensated. — [arXiv 2412.03304](https://arxiv.org/pdf/2412.03304v2)
- Masakhane: collaboration ranges from a one-hour call to full co-authorship of a workshop submission. — [Masakhane form](https://docs.google.com/forms/d/e/1FAIpQLSckT2FbNccoqSnRUjlBXEMtmuxWjZbr7bW_GRq-D7UjkjzyAg/viewform)
- Masakhane Hub: paid grants to African organizations (closed 25 Jan 2026). — [TechAfrica News](https://techafricanews.com/2026/01/14/masakhane-hub-launches-rfp-to-build-ai-datasets-for-50-african-languages/)
- gr.inc: contributed verifications and API traces are MIT-licensed. No pay or authorship found. — [gr.inc docs](https://gr.inc/docs/data)
- ShareLM: data is released under the most permissive terms each model allows. The HF card is MIT. — [Chrome Web Store](https://chromewebstore.google.com/detail/sharelm-share-your-chat-c/nldoebkdaiidhceaphmipeclmlcbljmh)
- MLCommons Datasets WG: open membership by subscription form. Discord and weekly meetings. — [MLCommons](https://mlcommons.org/working-groups/data/datasets/)
- Te Hiku Media: contributions fall under the Kaitiakitanga licence, so data use must benefit Māori. This is a sovereignty-based alternative to open licensing. — [ITU](https://www.itu.int/hub/?p=21861)
- BLEnD: annotators were paid crowdworkers recruited via Prolific. — [arXiv 2406.09948](https://arxiv.org/html/2406.09948v2)
- IndicVoices: 1,893 personnel in defined roles. Data is CC-BY-4.0. — [arXiv 2403.01926](https://arxiv.org/html/2403.01926v1)
- Afri-Aya: contributors are publicly named on the release. — [LinkedIn](https://eg.linkedin.com/in/aisha-hagar)

### Inferences
- For a directory, a "credit type" filter could use these values: co-authorship (SEACrowd, Masakhane, Cohere Labs sprints), named acknowledgment (Global-MMLU, Afri-Aya, DIBT leaderboards), license only / anonymous (Common Voice, LMArena, ShareLM, gr.inc, Trace Commons), and paid (grants or professional annotation).

### Gaps
- Explicit authorship rules for DIBT, Open-R1, Numina, Data Provenance Initiative, Zooniverse projects and Expedition Aya 2025 were not found.
- Whether Common Voice data is still CC0 under Mozilla Data Collective hosting was not verified.
