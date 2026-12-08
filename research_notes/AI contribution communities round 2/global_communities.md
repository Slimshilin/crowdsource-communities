# Open AI communities outside the US/UK that accept contributors (round 2, as of 6 Dec 2026)

Scope: new entries only. Already covered and skipped: Datawhale, ModelScope, BAAI FlagOpen, OSPP, Masakhane, SEACrowd, NusaCrowd, AI4Bharat IndicVoices, GhanaNLP, Te Hiku Media, Afri-Aya, Cohere Labs community. Research date: 2026-12-06. "Status" is as of that date. All URLs below were seen in search results or fetched pages. Fields not found are marked "not found". Confidence: high = confirmed on an official page; medium = official but partial or dated, or a reliable secondary source; low = aggregator, inferred, or no contributor route confirmed.

## Q1. China: which open AI communities and programs accept contributors?

### Takeaway
China's clearest contributor routes are structured learning or internship programs that give rewards: the InternLM "书生" camps (compute points plus a certificate) and the MindSpore 开源实习 internship (stipend at 20 points, certificate at 60 points). Repo-level communities such as OpenCompass and OpenBMB accept GitHub pull requests but have no formal program. The only dated open call found is the 4th 开放原子大赛 open-source contribution track (OpenAnolis "Agentic OS" problems), with registration due 2026-12-31, and that is from a secondary source.

### Cited Findings

**1. InternLM 书生大模型实战营 (InternLM camp), Shanghai AI Lab, China**
- URLs: https://github.com/InternLM/Tutorial (each cohort has its own branch, such as `camp3` and `camp4`).
- What contributors do: work through tiered challenge "islands" (Basic, Foundation, Advanced, plus an Easter Egg island) covering LLM tools, fine-tuning, deployment, agents and multimodal work. You join by filling in a sign-up questionnaire. — [InternLM/Tutorial README](https://github.com/InternLM/Tutorial)
- Credit: compute points (50 per Basic challenge, 100 per Foundation or Advanced challenge). Finishing the Advanced island earns a graduation certificate. — [InternLM/Tutorial README](https://github.com/InternLM/Tutorial)
- Referral scheme (书生共学计划): 50 points per invitee. Inviting 3, 6 or 16 people unlocks 24GB, 40GB or 80GB A100 access plus storage on InternStudio. — [InternLM/Tutorial README](https://github.com/InternLM/Tutorial)
- Cohort evidence: a December 2025 tutorial post is titled "书生大模型实战营_第6期 基础岛第2关", so a 6th cohort was running around Dec 2025. — [aicoding.csdn.net](https://aicoding.csdn.net/6a69d40e662f9a54cb95ea6c.html). The README's main branch still shows camp3, and participant model cards link to the `camp4` branch. — [HF participant card](https://huggingface.co/Gon04/intern_study_L0_4)
- Status: recurring, but no 2026 sign-up page found (a search for "2026 报名" found no official notice). — [search result set](https://www.bilibili.com/read/cv33942020)
- Eligibility: open to anyone, Chinese-language. Skill level: beginner to intermediate. Confidence: medium.

**2. 昇思 MindSpore 开源实习 ("司南专辑" with OpenCompass), Huawei / MindSpore community, China**
- URL: https://www.mindspore.cn/activities/zh/mindspore-internship-2025-09/_payload.json (a JSON data file behind the activity page; the human-readable page URL was not captured).
- Tasks: (1) connect vllm-mindspore with OpenCompass for multimodal inference and evaluation; (2) fine-tune, deploy and evaluate LLMs with MindSpore Transformers, vllm-mindspore and OpenCompass. — [MindSpore activity page](https://www.mindspore.cn/activities/zh/mindspore-internship-2025-09/_payload.json)
- Credit: "完成任务累计积分可获得实习薪资(达成20分)与实习证明(达成60分)", meaning a paid internship stipend at 20 points and an internship certificate at 60 points. — same source
- Dates: published 2025-09-23; tasks "持续更新中" (continuously updated). No end date. Registration is through a poster or QR code. — same source
- History: the program has run since 2022 as an online internship for university students across several open-source communities. — [MindSpore news](https://www.mindspore.cn/news/zh/1511/_payload.json)
- Status: probably rolling, but no 2026-specific call found. Skill: intermediate. Confidence: medium.

**3. OpenCompass / 司南 evaluation community, Shanghai AI Lab, China**
- URLs: https://github.com/open-compass/opencompass ; docs https://opencompass.readthedocs.io/zh-cn/latest/dataset_statistics.html ; CSDN blog https://blog.csdn.net/OpenCompass
- What contributors do: add models, datasets, evaluators, inference backends and schedulers through its modular framework (contributions are GitHub PRs). AgentCompass was released in 2026. — [PyPI opencompass](https://pypi.org/project/opencompass/); [GitHub](https://github.com/open-compass/opencompass)
- It is also the evaluation target in the MindSpore internship above, which is a paid route into contributing. — [MindSpore activity](https://www.mindspore.cn/activities/zh/mindspore-internship-2025-09/_payload.json)
- Status: rolling open source. No formal "共建" (co-building) program found. Credit: GitHub contributor listing. Skill: intermediate to advanced. Confidence: medium.

**4. OpenBMB (Tsinghua NLP / ModelBest), China**
- URLs: https://github.com/OpenBMB ; contributing guide https://github.com/OpenBMB/BMList/blob/main/CONTRIBUTING.md
- What contributors do: the usual fork, branch and PR flow (merged after code review), plus docs, answering questions and feature discussion. — [BMInf CONTRIBUTING (mirror)](https://github.com/lucasjinreal/BMInf/blob/master/CONTRIBUTING.md)
- Status: rolling. No recruitment program found for 2026. Confidence: low to medium.

**5. 第四届开放原子大赛, open-source contribution track (OpenAnolis "Agentic OS" problems), OpenAtom Foundation, China**
- Theme: an AI-agent workload OS layer, with problems on agent entry points, context efficiency, and runtime and security. Reported registration deadline 2026-12-31. — [CSDN post (secondary)](https://bbs.csdn.net/topics/620572840)
- The related OS special track (3rd China Postgraduate OS Open-Source Innovation Contest, hosted by Tsinghua) covers "基础软件和人工智能" (base software and AI). Finals were expected in Beijing, Oct 2026 (now past). — [BIT notice](https://grd.bit.edu.cn/docs/2026-06/77f3cce15d76489fb196c3f287030bb1.docx)
- Status: possibly open until 2026-12-31 (not confirmed on an official OpenAtom page). Credit: competition prizes (amounts not found). Eligibility: students for the OS track; not found for the contribution track. Confidence: low to medium.

**Other China items checked**
- 开源社 (KAIYUANSHE): founded COSCon (2015). No 2026 AI volunteer call found. — [Fudan FDDI](https://fddi.fudan.edu.cn/f4/fc/c18989a783612/page.htm)

### Inferences
- In China, contributors get compute (InternStudio GPUs), stipends and certificates rather than co-authorship. Programs are announced mainly on WeChat official accounts and posters, which search engines index poorly. That explains why dated 2026 calls are hard to verify.

### Gaps
- Not researched or not found (out of tool budget): Qwen community programs, THUDM/Zhipu open-source community, Hugging Face China community, C-Eval/CMMLU contribution routes, the CCF open-source competitions' AI tracks, and the OSPP 2026 AI project list. These need a dedicated follow-up.
- No official 2026 sign-up date for the InternLM camp (第7期?) was found.
- OpenAtom contest prizes and eligibility are unverified.

## Q2. Japan, Korea, Taiwan, Southeast Asia, India: which communities accept contributors?

### Takeaway
LLM-jp (Japan) is the best-documented open, rolling, no-fee community: anyone 16+ can apply and join nine working groups. Bhashini's Bhasha Daan (India) is the largest open citizen-crowdsourcing route, with badges as rewards. AI Singapore's SEA-LION accepts GitHub contributions and runs a community data platform called Aquarium. Swallow, TAIDE and the Open Ko-LLM Leaderboard publish open models or benchmarks, but no contributor program was found for them.

### Cited Findings

**6. LLM-jp (LLM 勉強会), NII / R&D Center for LLMs (LLMC), Japan**
- URLs: https://llmc.nii.ac.jp/en/llm-jp/join/ (the old https://llm-jp.nii.ac.jp/en/join-en/ redirects here); news https://llm-jp.nii.ac.jp/en/news/the-31th-llm-jp-meeting/
- Eligibility: anyone "interested in LLM research and development and share the aims of LLM-jp". Must be 16+ (a Slack rule); high-schoolers need guardian consent emailed to llm-jp[at]nii.ac.jp. Applicants must agree to the Anti-Harassment Policy. No fees are mentioned. — [LLMC join page](https://llmc.nii.ac.jp/en/llm-jp/join/)
- Structure: labs and company teams join as groups with a representative. Applications must use an affiliation-issued email, and a Slack invite follows. — [LLM-jp join (JP)](https://llm-jp.nii.ac.jp/?p=3501)
- Activities: nine working groups (Corpora Construction, Model Building, Tuning and Evaluation, Multi-modal, Real-world Interaction, Dialogue, Scientific Domain, Safety, Principle Elucidation), plus monthly hybrid meetings. — [LLMC join page](https://llmc.nii.ac.jp/en/llm-jp/join/)
- Date evidence: the 31st meeting was held 2026-07-21 at NII and online. — [LLM-jp news](https://llm-jp.nii.ac.jp/en/news/the-31th-llm-jp-meeting/)
- Status: rolling, open. Credit: WG participation (paper authorship is not stated). Language: mainly Japanese. Skill: intermediate to advanced. Confidence: high.

**7. Swallow LLM, Institute of Science Tokyo (Okazaki and Yokota labs) with AIST, Japan**
- URLs: https://swallow-llm.github.io/index.en ; https://huggingface.co/tokyotech-llm
- Open models (Qwen3 Swallow and GPT-OSS Swallow, both 2026-02-20), open datasets (swallow-code-v2, swallow-math-v2) and a leaderboard. — [Swallow site](https://swallow-llm.github.io/qwen3-swallow.en); [HF org](https://huggingface.co/tokyotech-llm)
- Status: no public contributor program found (it is a lab-run project). Usable only as "use and give feedback via HF discussions". Confidence: medium (for the absence of a program).

**8. Sakana AI, Japan (company, not a community)**
- No fellowship or "open call" found. It ran a free Engineer Open House on 2026-10-05 (applications due 09-27; now past) and lists internships on its careers page. — [Sakana careers](https://sakana.ai/careers); [digg summary](https://digg.com/ai/lf5bo6sz)
- Status: not a contributor community; historical event only. Confidence: medium.

**9. Open Ko-LLM Leaderboard, Upstage and NIA, Korea**
- Opened 2023-09-27. Over 600 models were submitted within three months. Leaderboard2 has since been published. Contributors submit models for evaluation. — [Upstage newsroom](https://en.content.upstage.ai/newsroom/open-ko-llm-leaderboard); [HF blog](https://huggingface.co/blog/leaderboard-upstage); [arXiv Ko-LLM Leaderboard2 review](https://www.themoonlight.io/review/open-ko-llm-leaderboard2-bridging-foundational-and-practical-evaluation-for-korean-llms)
- Status as of Dec 2026: unclear. No 2026 activity found. Treat as historical. Confidence: low.

**10. TAIDE, NSTC (國科會), Taiwan**
- Open Traditional-Chinese models (for example TAIDE-LX-7B, commercially usable) downloadable through the TAIDE site and Hugging Face. The team was negotiating data licences with media and publishers. — [CNA](https://www.cna.com.tw/news/ait/202404290314.aspx); [iThome](https://www.ithome.com.tw/news/162312)
- Status: no public contributor program found (latest news is 2024–25). Confidence: low.

**11. SEA-LION, AI Singapore (with IMDA's National Multimodal LLM Programme), Singapore**
- URLs: https://aisingapore.org/aiproducts/sea-lion/ ; https://raw.githubusercontent.com/aisingapore/sealion/main/README.md ; https://www.imda.gov.sg/how-we-can-help/national-multimodal-llm-programme
- The README says "We welcome contributions to SEA-LION!" The project is open about pre-training data, code, fine-tuning data and benchmarks. — [SEA-LION README](https://raw.githubusercontent.com/aisingapore/sealion/main/README.md)
- Aquarium is a community-driven open data platform for contributing and browsing SEA language datasets. AISG invites developers and researchers to contribute data and benchmarking. The first SEA-LION Summit (Nov 2025) included a Developer Challenge. — [AISG news](https://aisingapore.org/news/sea-lion-inspires-community-to-build-ai-solutions-that-solve-real-world-challenges-in-southeast-asia/)
- Partnership contact: nmlp@imda.gov.sg (page updated 2026-01-08). — [IMDA](https://www.imda.gov.sg/how-we-can-help/national-multimodal-llm-programme)
- Status: rolling (GitHub and Aquarium). No dated 2026 open call found. Confidence: medium.

**12. ViGen (Vietnamese open dataset), National Innovation Center (NIC) with Meta and "AI for Vietnam", Vietnam**
- Launched 2025-03-14 under Innovation Challenge 2025. — [VietnamNet](https://vietnamnet.vn/en/vietnam-develops-open-source-vietnamese-language-dataset-for-ai-training-2381121.html)
- Primer 1.0 is a 50B-token open Vietnamese pre-training set. A beta platform lets citizens log in with VNeID to upload text, voice or video, with a competition and reward mechanism. The 2026 roadmap adds fine-tuning datasets, developer tools and national AI competitions. — [VietnamNet](https://vietnamnet.vn/en/vietnamese-ai-training-dataset-compared-to-top-university-graduate-2450284.html)
- Eligibility: VNeID login implies Vietnamese citizens or residents (inferred). Official URL: not found. Status: likely rolling; date unverified. Confidence: medium-low.

**13. OpenThaiGPT, Thailand (volunteer community; founded by Kobkrit Viriyayudhakorn et al.)**
- URLs: https://github.com/OpenThaiGPT ; https://huggingface.co/openthaigpt ; Discord https://discord.gg/rUTp6dfVUF (invite listed on model cards)
- Channels: Discord, Facebook group, website, email. GitHub has fine-tuning, inference and evaluation repos. — [HF OpenThaiGPT 1.5 card](https://huggingface.co/openthaigpt/openthaigpt1.5-7b-instruct/raw/main/README.md)
- Status: rolling and informal. No formal program or 2026 activity date found. Language: Thai. Confidence: medium.

**14. Bhashini Bhasha Daan, MeitY / Digital India Bhashini Division, India**
- URLs: https://bhashini.gov.in/bhashadaan/hi/home ; https://www.india.gov.in/information-bhashadaan
- What contributors do: choose Bolo India (donate or validate voice), Likho India (text), Suno India (listen and validate) or Dekho India (image or OCR). Anonymous contribution is allowed. Badges run from bronze to platinum. — [Bhasha Daan](https://bhashini.gov.in/bhashadaan/ta); [PIB doc](https://static.pib.gov.in/WriteReadData/specificdocs/documents/2022/aug/doc202282696201.pdf)
- Date evidence: a PIB release dated 2026-03-27 calls Bhasha Daan "an ongoing national effort". Over 10,000 contributors are onboarded to the wider Bhashini Samudaye platform. — [PIB PRID 2246222](https://pib.gov.in/PressReleasePage.aspx?PRID=2246222) (found via search; the direct fetch returned 403)
- Related: the "Be our Sahayogi" partner call for multilingual innovation. — [AIM](https://analyticsindiamag.com/ai-news-updates/bhashini-launches-be-our-sahayogi-for-multilingual-ai-innovation-focused-on-voice)
- Credit: badges or certificates only, no pay. Eligibility: speakers of Indian languages. Skill: beginner. Status: rolling. Confidence: high.

### Inferences
- Asia-Pacific national LLM projects (TAIDE, Swallow, Sakana, Ko-LLM) are mostly closed teams that release open weights. The truly open communities are LLM-jp, OpenThaiGPT, the SEA-LION/Aquarium GitHub route, and citizen crowdsourcing (Bhasha Daan, ViGen).

### Gaps
- Not researched: Sarvam open programs, IndicTrans contribution route, KoBEST community, Taiwan LLM community (Yen-Ting Lin's model), and other Vietnamese communities.
- The ViGen platform URL was not found.

## Q3. Middle East, Africa, Latin America

### Takeaway
SILMA runs an open, rolling "Research Community" sign-up for Arabic open-source work. In Africa beyond Masakhane, the 2026 Indaba and Data Science Africa calls are past. IndabaX remains a local channel that organizers announce per country. Lacuna Fund's status is unclear: an aggregator lists a late-Nov 2026 deadline, and there are wind-down signals. Latam-GPT (launched Feb 2026) is an institutional partnership without a public individual-contributor call. LatinX in AI has events at NeurIPS 2026 this week.

### Cited Findings

**15. SILMA Research Community, SILMA.AI, Middle East / Arabic**
- Sign-up form: https://tally.so/r/w8bMyA. Members "co-develop open-source AI technologies, write scientific papers, and create datasets". Roles: independent researcher (build and fine-tune), data curator, tester (evaluate models), or other. Name and LinkedIn are required. — [SILMA form](https://tally.so/r/w8bMyA)
- Related open assets: Arabic Broad Benchmark (https://huggingface.co/datasets/silma-ai/arabic-broad-benchmark) and leaderboard (https://huggingface.co/spaces/silma-ai/Arabic-LLM-Broad-Leaderboard). — [HF blog](https://huggingface.co/blog/silma-ai/arabic-llm-leaderboard)
- Status: rolling (the form is live; no date on it). Credit: papers are implied, not stated. Confidence: medium.

**16. ArabicMMLU, MBZUAI NLP, UAE**
- Repo: https://raw.githubusercontent.com/mbzuai-nlp/ArabicMMLU/main/README.md ; HF https://huggingface.co/datasets/MBZUAI/ArabicMMLU. Contains 14,575 MCQs across 40 tasks, built with native speakers from 5 countries, CC BY-NC-SA 4.0, ACL 2024. — [MBZUAI news](https://mbzuai.ac.ae/news/a-new-standard-for-evaluating-arabic-language-models-presented-at-acl)
- Status: historical / closed dataset. No contribution route found. Confidence: medium.
- Note: BALSAM is described as a "community-driven" Arabic benchmark with a leaderboard. Its URL was not found. — [arXiv 2507.22603](https://arxiv.org/pdf/2507.22603v1)

**17. Lacuna Fund (dataset grants), now under Global South leadership (ACTS, CENIA, Masakhane, University of Pretoria DSI)**
- Official site: https://lacunafund.org/. The homepage lists no open calls and links to its Apply page. — [lacunafund.org](https://lacunafund.org/)
- Aggregator claim: Round 1 due 2026-11-29, Round 2 due 2027-03-01, awards $500k–$2M. Unverified. — [GrantedAI (aggregator)](https://grantedai.com/grants/lacuna-fund-rfps-open-machine-learning-training-datasets-low-middle-income-lacuna-2c8b0f47)
- A Lacuna author page reports that Meridian Institute (the Secretariat) announced it would begin winding down operations "in May" (year not shown). — [lacunafund.org](https://lacunafund.org/author/sethblum/)
- Status: unclear. Treat as possibly closed or changing. Confidence: low.

**18. Deep Learning Indaba 2026, Africa**
- URL: https://deeplearningindaba.com/2026/. Calls: tutorials (open until 8 March), workshops (until 10 March), African datasets and startups (until 20 March), all now closed. Ticket fees range from $150 (students) to $350; virtual is $50. — [Indaba "Participate"](https://deeplearningindaba.com/2026/?p=410)
- A volunteer call (including a Reviewer role) was referenced in search snippets, but no dates were found. — [Indaba ideathon](https://deeplearningindaba.com/2026/ideathon/)
- Status: 2026 calls closed (historical). Watch for the 2027 cycle. Confidence: medium.

**19. IndabaX (local Indabas), Africa-wide**
- URL: https://deeplearningindaba.com/2026/indabax/. Key dates were listed as "will be announced soon". — [IndabaX page](https://deeplearningindaba.com/2026/indabax/)
- 2026 examples: IndabaX Nigeria (May 11–14, 2026; speaker call closed, https://sessionize.com/indabax-nigeria-2026/) and IndabaX Togo (24–26 Sept 2026). — [search result](https://lists.aoir.org/archives/list/air-l@lists.aoir.org/thread/2V3SMZP2JSE2RWHOHRWZBSE3BNQ4CSJ3/)
- Status: per-country; 2026 events past. Skill: all levels; organizers are volunteers. Confidence: medium.

**20. Data Science Africa (DSA) 2026, Africa**
- The 14th DSA ran 20–24 July 2026 at Makerere University, Kampala (summer school plus workshop; 400+ participants). Applications ran 26 Jan to 15 Mar 2026, with a coding-exercise submission. — [DSA summer school 2026](https://datascienceafrica.org/dsa-summer-schools/summer-school-2026); [Makerere CoCIS](https://cocis.mak.ac.ug/?p=17701)
- Status: closed (historical). No 2027 call found. Confidence: high.

**21. Latam-GPT, CENIA (Chile) with partners, Latin America**
- Launched around 2026-02-10. About 100+ professionals, 60 institutions and 65 alliances across 15 countries (figures vary: about 200 collaborators in another source). Microsoft provides Azure credits. — [Mobile Time](https://www.mobiletime.com.br/noticias/11/02/2026/latam-gpt-lancamento/); [Microsoft LatAm](https://news.microsoft.com/source/latam/noticias-de-microsoft/microsoft-y-cenia-le-dan-motor-a-latam-gpt-el-primer-gran-modelo-de-lenguaje-abierto-de-america-latina/)
- Contribution routes: institutional data partnerships (for example, the Dominican Republic's CDN Canal 37 and Tabuga) and a planned anonymous-conversation platform called "Copuchat". — [El Nuevo Diario](https://elnuevodiario.com.do/lanzamiento-de-latamgpt/); [Digital Trends ES](https://es.digitaltrends.com/?p=1074605)
- A new version was reported in Aug 2026. — [Mobile Time](https://www.mobiletime.com.br/noticias/03/08/2026/latamgpt-nova-versao/)
- Status: institutional, rolling. No individual open call found. The official Latam-GPT site URL was not found. Confidence: medium-low.

**22. LatinX in AI (LXAI), Latin America / diaspora**
- NeurIPS 2026 affinity events: a mentoring hour on 2026-12-07 and another session on 2026-12-10. ICML 2026 mentorship hour on 2026-07-07 (past). — [NeurIPS 2026](https://neurips.cc/virtual/2026/affinity-event/137775); [ICML 2026](https://icml.cc/virtual/2026/affinity-event/54097)
- Status: this week's events only. No 2026 call for papers or mentorship found. Confidence: low-medium.
- Related: KhipuX, a "Grassroots Latin American AI Network" launched 2024. — [khipu.ai/khipux](https://khipu.ai/khipux) (title only; details not verified; confidence low)

### Gaps
- Jais community and the Arabic Global PIQA portions were not researched. Lacuna's official Apply page was not fetched. The Latam-GPT official site was not found.

## Q4. Europe and global multilingual efforts

### Takeaway
The strongest open European routes are EuroEval (rolling GitHub dataset and language contributions) and the Swiss AI "Hack Apertus" series (online round Oct 1–16 2026 is past; on-site hacks run until the May 14 2027 finals). OpenEuroLLM has no public contributor call. Globally, the MRL participatory benchmark (Global PIQA in 2025, a multimodal QA set in 2026) offers co-authorship to every accepted contributor. Its 2026 deadline (Aug 14) is past, but it is an annual cycle. Cohere's Expedition Tiny Aya (2026) is finished.

### Cited Findings

**23. EuroEval (formerly ScandEval), Europe**
- URL: https://github.com/euroeval/euroeval (MIT). It welcomes bug fixes, features and new datasets, and has a dedicated "add a dataset" guide. — [PyPI EuroEval](https://pypi.org/project/EuroEval/16.16.1/)
- The leaderboard covers 18 European languages; some benchmarks are labelled "unofficial". — [arXiv 2603.16406](https://arxiv.org/pdf/2603.16406)
- Status: rolling. Credit: GitHub contributor credit (paper authorship not verified). Skill: intermediate. Confidence: medium-high.

**24. Swiss AI Initiative / Apertus, "Hack Apertus", ETH Zurich, EPFL, CSCS; Switzerland**
- URLs: https://huggingface.co/HackApertus ; hackapertus.ch ; apertus-ai.org ; https://github.com/swiss-ai ; https://huggingface.co/swiss-ai ; https://www.swiss-ai.org/apertus
- Dates: online hackathon Oct 1–16, 2026 ("Open to everyone worldwide", now past). On-site 2-day hacks Oct 2026 to May 2027 in Bern, Zurich, Basel, Lausanne and St.Gallen (ongoing). Grand Finals on 2027-05-14 in St.Gallen with the «Hack Apertus» Award (no amount given). Contact hello@hackapertus.ch. — [HF HackApertus](https://huggingface.co/HackApertus)
- Apertus 1.5 was released 2026-07-24. — [CSCS](https://www.cscs.ch/science/computer-science-hpc/2026/apertus-15-building-the-next-generation-of-open-ai-infrastructure)
- Status: ongoing (on-site). Skill: all levels. Confidence: high.

**25. OpenEuroLLM, EU-funded consortium (coordinated by Charles University ÚFAL), Europe**
- URL: https://openeurollm.eu/. The first-year update (2026-03-06) mentions a "collectively curated" training-data catalogue on GitHub and reference models on HF. It describes no formal contributor call. — [OpenEuroLLM blog](https://openeurollm.eu/blog/first-year-progress-and-next-steps)
- Status: no open call (consortium-only). It runs until 2028. Confidence: medium.

**26. MRL Shared Task 2026 (the successor to Global PIQA), MRL Workshop at EMNLP 2026, global**
- URL: https://mrlbenchmarks.github.io/ (2025 archive: https://mrlbenchmarks.github.io/previous_tasks.html)
- Task: write language- and culture-specific QA pairs (ECLeKTic format), then record audio after approval. Low-resource and non-standard varieties are encouraged. Register via an interest form. — [MRL 2026](https://mrlbenchmarks.github.io/)
- Credit: "All accepted submission authors will be included on the resulting benchmark paper." — same
- Dates: call released 2026-06-08; info session 07-10; submissions due 2026-08-14; decisions in Sept; paper early Oct; workshop Oct 24–29, 2026. — same
- Status: 2026 closed (historical). Likely annual. Skill: beginner (native speaker). Confidence: high.

**27. Global PIQA (MRL 2025), global (historical)**
- 335 researchers from 65 countries; 116 language varieties. All contributors were offered authorship. — [arXiv 2510.24081](https://arxiv.org/abs/2510.24081v1)
- Status: closed. The model for the 2026 call above. Confidence: high.

**28. Expedition Tiny Aya, Cohere Labs Open Science Community, global (historical)**
- A mentor-supported research program launched shortly after Tiny Aya's release (2026-02-17). Projects covered education, multilingual safety, on-device and accessibility, and language understanding. Each team had a Cohere mentor and was named in the 2026-07-14 recap. No new call was announced. — [Cohere blog](https://cohere.com/blog/tiny-aya-in-the-wild); [TechCrunch](https://techcrunch.com/2026/02/17/cohere-launches-a-family-of-open-multilingual-models/)
- Status: closed. Confidence: high.

### Inferences
- For a directory, "annual participatory benchmark with co-authorship" (MRL) and "regional hackathon series" (Hack Apertus) make strong recurring listings. National or consortium LLMs (OpenEuroLLM, Latam-GPT, TAIDE, Swallow) should be listed as "use and give feedback" rather than "contribute".

### Gaps
- Not researched: OpenGPT-X, Occiglot, and Aya "call for languages" (the 2026 status of a separate call is unknown).
- EuroEval's paper co-authorship policy was not verified.
- Counts: 28 entries above. Clearly open or rolling now: LLM-jp, Bhasha Daan, SEA-LION/Aquarium, SILMA, EuroEval, Hack Apertus on-site, OpenThaiGPT, OpenCompass/OpenBMB repos, MindSpore internship (probably), and the OpenAtom contribution track (until 2026-12-31, unverified). The rest are historical or unclear.
