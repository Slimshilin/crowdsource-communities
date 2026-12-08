# Beginner-friendly entry points into open AI work (students / early-career), as of 6 Dec 2026

Scope note: Excludes items already covered by other researchers (EleutherAI/SOAR, Cohere Labs, MLC, MATS, SPAR, Apart/Alignment Jam, LASR, ERA, Pivotal, Anthropic Fellows, GSoC, LFX, OSPP, HF courses generally, lablab.ai, Devpost, Zooniverse platform, Common Voice, main framework repos). Today's date for status = 2026-12-06. "Historical" = most recent cycle has ended and no next cycle was found. URLs listed are only those actually seen in search results or fetched pages. Many deadline details came from third-party aggregators; those are flagged medium/low confidence.

Entry format: Name | Organizer | Type | URLs | Status (Dec 2026) | What you do | What you get | Eligibility | Level | Time | Key dates | Confidence.

## Q1. Robotics / embodied AI open data and communities

### Takeaway
Hugging Face LeRobot is the clearest beginner entry point for embodied AI: open library, active Discord, a crowdsourced community dataset (235 contributors), and a no-hardware path via simulation. The BEHAVIOR Challenge 2026 just finished (CoRL, Nov 2026); no open robotics competition call with a live deadline was found for Dec 2026.

### Cited Findings

**1. Hugging Face LeRobot (library + Discord community)**
- Organizer: Hugging Face. Type: community / open-source project. URLs: https://huggingface.co/docs/lerobot ; Discord https://discord.gg/s3KuuzsPFb ; Hub org https://huggingface.co/lerobot — [LeRobot docs](https://huggingface.co/docs/lerobot/index)
- Status: rolling / always open. PyPI release verified Nov 5, 2026 (per search summary; medium) — [PyPI](https://pypi.org/project/lerobot/)
- What you do: teleoperate → record → train → deploy policies; contributor path = Contributing guide, "add a new policy", or "bring your own hardware". Supports low-cost SO-101 arm, LeKiwi, Koch v1.1 — [LeRobot docs](https://huggingface.co/docs/lerobot/index)
- No-hardware path: Dataset Visualizer, train on Hub datasets, simulation benchmarks (LIBERO, Meta-World), free Colab notebooks; LeLab browser GUI — [LeRobot docs](https://huggingface.co/docs/lerobot/index)
- What you get: skills, public datasets/models on Hub; no stipend. Eligibility: open. Level: beginner–intermediate (Python). Time: self-paced. Confidence: high.

**2. LeRobot Community Dataset (v3) — crowdsourced robot data**
- Organizer: Hugging Face LeRobot. Type: dataset (contribution call). URL: https://huggingface.co/datasets/lerobot/community_dataset_v3 — [HF dataset page](https://huggingface.co/datasets/lerobot/community_dataset_v3)
- Facts: 791 datasets, 46 robot types, ~50,622 episodes, ~251.5 hours, 235 community contributors, Apache 2.0; builds on SmolVLA pretraining data — [HF dataset page](https://huggingface.co/datasets/lerobot/community_dataset_v3)
- How to contribute: LeRobot dataset format v2.1+, consistent feature/camera naming, quality validation, precise task descriptions, robot-type/action-space metadata; guide at https://huggingface.co/blog/lerobot-datasets — [HF dataset page](https://huggingface.co/datasets/lerobot/community_dataset_v3)
- Status: rolling (no formal intake process documented). Gets: dataset attribution. Level: beginner with a robot arm (~SO-101). Confidence: high on facts, medium on "how inclusion is decided" (not documented).

**3. LeRobot Worldwide Hackathon — HISTORICAL**
- Organizer: Hugging Face + local hosts. Type: hackathon. URL: https://huggingface.co/LeRobot-worldwide-hackathon — [HF org](https://huggingface.co/LeRobot-worldwide-hackathon)
- Ran June 14–15, 2025 with local stops (e.g., NYC at Betaworks) — [Betaworks event](https://www.betaworks.com/event/nyc-lerobot-hackathon); [CRIStAL Lille](https://cristal.univ-lille.fr/en/news/2025-06-19-982/)
- No 2026 worldwide edition found. 2026 local LeRobot-based events found: ISAE-SUPAERO SDD Hackathon 2026 challenge by DEEL ([repo](https://github-users.yhajoa.workers.dev/deel-ai/hackathon-lerobot-cube-bingo)); AMD LeRobot hackathon highlighted at CES 2026 ([AMD ROCm blog](https://rocm.blogs.amd.com/artificial-intelligence/rocm-blogsblogsartificial-in/README.html)); Aaltoes x LeRobot ([Aalto](https://www.aalto.fi/en/events/aaltoes-x-lerobot-robotics-hackathon)); Seeed Embodied AI Hackathon ([Luma](https://luma.com/vnndgrnf); [2025 recap](https://seeed.cc/post/2025-embodied-ai-hackathon-recap)). Status: historical/unclear. Confidence: medium (dates of the local events not individually verified).

**4. Open X-Embodiment (OXE) dataset contributions**
- Organizer: Google DeepMind + academic consortium. Type: dataset. URLs: https://github.com/google-deepmind/open_x_embodiment ; enrollment form https://docs.google.com/forms/d/e/1FAIpQLSeYinS_Y5Bf1ufTnlROULVquD4gw6xY_wUBssfVYkHNaPp4LQ/viewform ; contact open-x-embodiment@googlegroups.com — [OXE repo](https://github.com/google-deepmind/open_x_embodiment); [enrollment form](https://docs.google.com/forms/d/e/1FAIpQLSeYinS_Y5Bf1ufTnlROULVquD4gw6xY_wUBssfVYkHNaPp4LQ/viewform)
- Contributions only for datasets released under a permissive commercial license; one form per dataset (per search summary) — [enrollment form](https://docs.google.com/forms/d/e/1FAIpQLSeYinS_Y5Bf1ufTnlROULVquD4gw6xY_wUBssfVYkHNaPp4LQ/viewform)
- Beginner-adjacent route: community converter any4lerobot (OXE → LeRobot v3 and push to Hub) — [README](https://raw.githubusercontent.com/Tavish9/any4lerobot/main/openx2lerobot/README.md); converted datasets hosted by IPEC-COMMUNITY — [HF](https://huggingface.co/datasets/IPEC-COMMUNITY/language_table_lerobot/tree/main)
- Status: unclear whether still actively accepting (form seen, no 2026 activity evidence). Level: lab-level (requires a robot lab dataset). Confidence: medium.

**5. Reachy Mini app store / Pollen Robotics community**
- Organizer: Pollen Robotics (part of Hugging Face). Type: community. URLs: https://pollen-robotics.com/reachy-mini/apps/ ; https://pollen-robotics.com/reachy-mini/community/ ; https://huggingface.co/spaces/pollen-robotics/Reachy_Mini_Apps ; docs https://huggingface.co/docs/reachy_mini/index.md — [Pollen apps](https://pollen-robotics.com/reachy-mini/apps/); [HF docs](https://huggingface.co/docs/reachy_mini/index.md)
- App store launched (Axios dated May 6, 2026) with 200+ community-built apps running as HF Spaces; free to download "for now" — [Axios](https://axios.com/2026/05/06/hugging-face-consumer-robot-app-store); [VentureBeat](https://venturebeat.com/technology/the-app-store-for-robots-has-arrived-hugging-face-launches-open-source-reachy-mini-app-store-with-200-apps)
- What you do: build/publish apps (README links a guide for sharing apps) — [README](https://raw.githubusercontent.com/pollen-robotics/reachy_mini/main/README.md). Status: rolling. Requires owning a Reachy Mini (or possibly simulation — not verified). Level: beginner Python. Confidence: high.

**6. K-Scale Labs open-source humanoid community — STATUS UNCERTAIN**
- Organizer: K-Scale Labs. Type: community. URLs: https://github.com/kscalelabs ; docs https://kscale.readme.io — [GitHub](https://github.com/kscalelabs); [docs](https://kscale.readme.io)
- Discord community estimated 2,000+ ([Humanoids Daily](https://www.humanoidsdaily.com/news/k-scale-labs-betting-on-open-source-for-the-future-of-humanoid-robotics)) or ~5,000 ([AI Engineer talk](https://ai.engineer/talks/your-personal-open-source-humanoid-robot-for-8-999-jingxiang-jx-mo-k-scale-labs)); held RL hackathon pilot ([Luma](https://lu.ma/mv6gy8th))
- A Humanoids Daily "read next" headline says "K-Scale Labs Cancels K-Bot Orders, Open-Sources All IP After Funding Fails" — not verified in full — [Humanoids Daily](https://www.humanoidsdaily.com/news/k-scale-labs-betting-on-open-source-for-the-future-of-humanoid-robotics). Status: unclear. Confidence: low.

**7. BEHAVIOR Challenge 2026 (Stanford) — CLOSED (recent)**
- Organizer: Stanford (BEHAVIOR team). Type: competition. URL: https://behavior.stanford.edu/challenge ; Discord https://discord.gg/bccR5vGFEx — [BEHAVIOR challenge](https://behavior.stanford.edu/challenge)
- 2026 (second year): launched July 2, 2026; submissions due Oct 16, 2026; winners Nov 4, 2026; presented at CoRL 2026 Nov 9–12, Austin. Prizes total $11,000 (1st $5k, 2nd $3k, 3rd $2k, Outstanding Open Source $1k). Baselines π0.5 and GR00T N1.7; weekly office hours Mondays 5–6pm PT — [BEHAVIOR challenge](https://behavior.stanford.edu/challenge)
- 2025 edition: 50 household tasks in sim, 10,000 teleoperated demos (1,200+ h), NeurIPS 2025 Dec 6–7 — [2025 archive](https://behavior.stanford.edu/challenge/archive/2025/index.html)
- Status: closed; no 2027 edition announced. Level: intermediate–advanced. Confidence: high.

### Inferences
- For a directory, LeRobot (docs + Discord + community dataset) is the single best "start here" robotics entry; BEHAVIOR is a good "watch for 2027" listing (pattern: launch ~July, deadline ~Oct).
- Worldwide LeRobot hackathon appears to be a one-off (2025); local hackathons are the live format.

### Gaps
- No current DROID-style open data-collection call found (not searched in depth due to budget).
- No 2026/2027 Hugging Face worldwide robotics hackathon announcement found.
- K-Scale's current operating status unverified.

## Q2. Interpretability / AI safety open communities and MATS-style programs

### Takeaway
As of 6 Dec 2026 the live calls are: ARENA 10.0 (deadline today, 6 Dec AoE), AI Safety Camp 2027 team-member applications (opened 7 Nov), BlueDot courses (rolling cohorts), Neuronpedia/Open Source Mech Interp Slack (always open). Constellation Astra, CBAI, CAISH MARS, ARBOx and Algoverse cycles for 2026 are closed; next cycles not confirmed.

### Cited Findings

**8. Neuronpedia**
- Organizer: Neuronpedia (Decode Research; Johnny Lin). Type: community / open-source platform. URLs: https://neuronpedia.org ; blog https://www.neuronpedia.org/blog ; GitHub https://github.com/hijohnnylin/neuronpedia ; docs https://docs.neuronpedia.org ; Slack https://join.slack.com/t/opensourcemechanistic/shared_invite/zt-4fi8qynnl-n2QrsTx3eJZHFHJ3Qzab4A — [Neuronpedia blog](https://www.neuronpedia.org/blog)
- Open-sourced (MIT) Mar 31, 2025; repo has CONTRIBUTING.md — [blog](https://www.neuronpedia.org/blog/neuronpedia-is-now-open-source)
- 2026 activity: Nov 9, 2026 post "8.6M Neurons for 9 Models, 1.3M Community Explanations, and ICA Lens"; Oct 15, 2026 community collaboration with MIT Media Lab; Aug 31, 2026 interp-engine; May 17, 2026 NLA post with "Contribution Opportunities" — [Neuronpedia blog](https://www.neuronpedia.org/blog)
- Hosts frontend for Anthropic's open-source circuit-tracing tools; Anthropic invites community to find circuits — [Anthropic](https://anthropic.com/research/open-source-circuit-tracing)
- What you do: explore features, write/score explanations, trace circuits, contribute code/SAEs. Gets: public credit; no stipend. Level: beginner (exploring) to advanced (code). Status: rolling. Confidence: high.

**9. Open Source Mechanistic Interpretability (Slack) + Mech Interp Discord**
- Slack invite (from Neuronpedia header) above; original Neuronpedia announcement directs people to the #neuronpedia channel — [Alignment Forum](https://alignmentforum.org/posts/BaEQoxHhWPrkinmxd/announcing-neuronpedia-platform-for-accelerating-research); listed on MATS Mech Interp Hub as "Open Source Mech Interp - Slack" — [MATS hub](https://matsprogram.org/mechinterp)
- Separate mech-interp Discord for project organizing, invite https://discord.gg/cMr5YqbU4y; author reported >22k members (older post) — [LessWrong](https://www.lesswrong.com/posts/gGysHedD8aHKueb35/creating-a-discord-server-for-mechanistic-interpretability)
- Status: rolling; note the Discord member count is dated and the invite may expire. Confidence: medium.

**10. BlueDot Impact courses**
- Organizer: BlueDot Impact. Type: course (cohort + self-paced). URL: https://bluedot.org/courses — [llms.txt](https://bluedot.org/llms.txt)
- Courses (all free, online): The Future of AI (90 min, self-paced, certificate); AGI Strategy (25 h, 5 days or 5 weeks; recommended first); Frontier AI Governance (40 h); Technical AI Safety (30 h; AGI Strategy strongly recommended first); Technical AI Safety Project Sprint (25 h, weekly check-ins with an AI safety expert); Biosecurity (30 h) — [llms.txt](https://bluedot.org/llms.txt). Another BlueDot page lists Project Sprint as 30 h and requiring coding — [technical-ai-safety](https://bluedot.org/courses/technical-ai-safety) (minor conflict)
- Course materials can be run by others (2026 "running versions of our courses" guidance) — [BlueDot blog](https://blog.bluedot.org/p/running-versions-of-our-courses-2026)
- Status: rolling cohorts (specific Dec 2026 dates not captured). Eligibility: open; application required for facilitated cohorts. Level: beginner. Confidence: high (format), low (exact dates).

**11. ARENA 10.0 — OPEN, DEADLINE TODAY**
- Organizer: ARENA (Alignment Research Engineer Accelerator). Type: program (in-person bootcamp). Application: https://airtable.com/appZIMMH3ywSxS0A9/pagGncV9Sxl2xhrBU/form — [LessWrong call](https://lesswrong.com/posts/AqeCfBTi42vu4j3CW/arena-10-0-call-for-applicants)
- Dates: Mar 1 – Apr 2, 2027 at LISA, Shoreditch, London; week 0 optional fundamentals; final week capstone. Deadline: 11:59pm AoE Sunday Dec 6, 2026. ~40 participants — [LessWrong call](https://lesswrong.com/posts/AqeCfBTi42vu4j3CW/arena-10-0-call-for-applicants)
- Gets: no stipend; covers accommodation, meals, travel to London, visa costs. Eligibility: Python skill, linear algebra/calculus/probability, interest in AI safety; selection by form + coding test + interview — [LessWrong call](https://lesswrong.com/posts/AqeCfBTi42vu4j3CW/arena-10-0-call-for-applicants)
- Past: ARENA 8.0 May 25–Jun 26, 2026; ARENA 9.0 deadline Jul 12, 2026 — [ARENA 8.0](https://www.lesswrong.com/posts/DuPjTxacYNrDy64qq/arena-8-0-call-for-applicants); [ARENA 9.0](https://lesswrong.com/posts/y795kpdRqC3uRmhtt/arena-9-0-call-for-applicants). ARENA curriculum is public (self-study possible; ARENA Slack linked from [AF sequence](https://alignmentforum.org/s/EYjH8M5KLmjuNtJEj)). Level: intermediate. Time: full-time 4–5 weeks. Confidence: high.

**12. TARA (Teaching Assistant / APAC ARENA-based program)**
- 14-week APAC-based part-time program using ARENA curriculum; a round had a July 26 deadline (2026, per search summary) — [EA Forum](https://forum.effectivealtruism.org/posts/yxFhTBkkrTrdu2BAC/announcing-tara-receive-and-give-technical-ai-safety). Status: likely closed; next round unknown. Confidence: low-medium.

**13. AI Safety Camp (AISC) 2027 — OPEN (team members)**
- Organizer: AI Safety Camp. Type: program (online, part-time research teams). URL: https://www.aisafety.camp/ — [LessWrong, 2 Oct 2026](https://www.lesswrong.com/posts/PvnACayHxr9FEmTfF/project-lead-applications-for-ai-safety-camp-2027-are-open)
- Project-lead apps due Oct 18 (2026); team-member applications open Nov 7 (2026); program Jan–Apr 2027 with online conference in late April; teams of ~3–5, part-time — [LessWrong](https://www.lesswrong.com/posts/PvnACayHxr9FEmTfF/project-lead-applications-for-ai-safety-camp-2027-are-open)
- Previous round: 367 applications for 27 projects — [search summary of same post](https://www.lesswrong.com/posts/PvnACayHxr9FEmTfF/project-lead-applications-for-ai-safety-camp-2027-are-open)
- Gets: research experience/team output; stipend not stated. Eligibility: no formal criteria. Level: beginner–intermediate. Team-member deadline: not found. Note: LessWrong shows an automated LLM-content rejection notice on that post — verify on aisafety.camp. Confidence: medium.

**14. Constellation Astra Fellowship**
- Organizer: Constellation (Berkeley). Type: program (fully funded, in-person, ~5 months). URLs: https://www.constellation.org/programs/astra-fellowship ; https://constellation.org/programs/astra — [Constellation](https://www.constellation.org/programs/astra-fellowship)
- Fall 2026 cohort: deadline May 3 (2026), runs Sep 14, 2026 – Feb 5, 2027 — [EA Forum](https://forum.effectivealtruism.org/posts/r3RasN8CYr7xMFfS3/astra-fellowship-apply-by-may-3rd); [OpportunitiesForYouth](https://opportunitiesforyouth.org/2026/09/16/constellation-astra-fellowship-2026-fully-funded-in-person-program-advancing-ai-safety-research/)
- Next cohort: expression-of-interest form only; one page copy lists "Applications open Aug 28, close Sep 26, start Jan 5" — unclear which cohort — [Constellation](https://constellation.org/programs/astra). Status: closed / EOI. Level: early-career researcher (not pure beginner). Confidence: medium.

**15. Cambridge Boston Alignment Initiative (CBAI) Research Fellowships**
- Organizer: CBAI. Type: program (in-person, Cambridge MA). URL: cbai.ai/fellowship (cited by aggregator; not opened)
- Fall 2026: 10 weeks Oct 13 – Dec 18, 2026, $15,000 stipend, housing and compute support, closed Sep 6, 2026 — [OpportunitiesForYouth](https://opportunitiesforyouth.org/2026/09/01/apply-now-cbai-summer-ai-safety-fellowship-2026-in-the-usa-fully-funded/?noamp=mobile). Summer 2026: Jun 8 – Aug 10, deadline Apr 12, 2026 — [Opportunity Desk](https://opportunitydesk.org/2026/04/02/cbai-summer-research-fellowship-in-ai-safety-2026/)
- Process: general form, 15-min CBAI interview, mentor interview; 18+ — same sources. Spring 2027 cycle: not confirmed. Status: closed / watch. Confidence: medium (aggregator-sourced).

**16. Algoverse AI Research Program (+ AI Safety fellowship track)**
- Organizer: Algoverse. Type: program (paid, online, mentored research). URLs seen: https://algoverse-1jr.pages.dev/ai-research-program ; https://algoverse-1jr.pages.dev/about (mirror; official domain stated as algoverse.ai in summary, not opened) — [program page](https://algoverse-1jr.pages.dev/ai-research-program)
- 12-week online, 2 meetings/week, ~5–10 h/week, $3,325 fee with scholarships; Spring 2026 deadline Feb 1 (extended to Feb 10 per About page); AI Safety track deadline Sep 20 and "Applications Closed for 2026" — [program page](https://algoverse-1jr.pages.dev/ai-research-program); [about](https://algoverse-1jr.pages.dev/about)
- Status: 2026 closed; 2027 dates not found. Eligibility (high school vs. college) not verified (fetch failed). Confidence: medium-low.

**17. Cambridge AI Safety Hub (CAISH) — MARS and Fast Track**
- MARS (Mentorship for Alignment Researchers) 2026: deadline May 3; unpaid but CAISH covers airfare, lodging, meals, visa, compute for in-person sprint week in Cambridge; rest remote — [Purdue CS posting](https://cs.purdue.edu/corporate/employment/cambridge_researchfellowship.html)
- AI Safety Fast Track (Lent term) at caish.org/fast-track — [EA Forum](https://forum.effectivealtruism.org/posts/6r2mdSdva2fHmCjd5/join-cambridge-ai-safety-hub-s-leadership). External members: MARS accepts external (non-Cambridge) applicants (inferred from Purdue posting). Status: closed / watch. Confidence: medium.

**18. ARBOx (Alignment Research Bootcamp Oxford, on behalf of OAISI)**
- ARBOx4: Jun 28 – Jul 10, 2026 at Trajan House, Oxford; deadline May 8; "you do not need to be an Oxford student" — [LessWrong](https://www.lesswrong.com/posts/udzRTeQFa5dG2RxvJ/apply-for-arbox4-deadline-may-8th). Status: historical; watch for ARBOx5. Confidence: medium-high.

**19. ML4Good bootcamps**
- Spring 2026 and Summer 2026 bootcamp application calls posted — [Summer 2026](https://www.lesswrong.com/posts/QJmhmvYLSGPLurxoq/ml4good-summer-2026-bootcamps-applications-open); [Spring 2026](https://www.lesswrong.com/posts/sBo7mguJBgyTEjGiN/ml4good-spring-2026-bootcamps-applications-open). Details not fetched. Status: likely closed. Confidence: low.

### Inferences
- For students, the beginner ladder is: BlueDot (Future of AI → AGI Strategy → Technical AI Safety) → ARENA curriculum self-study / AISC team member → ARENA in-person / CBAI / Astra.
- ARENA runs ~3 cohorts/year (8.0 May, 9.0 summer deadline, 10.0 Mar 2027), so "rolling every few months" is a fair directory label.

### Gaps
- EleutherAI interpretability channel (skipped — EleutherAI covered elsewhere).
- Oxford AI Safety Initiative (OAISI) own membership/reading-group intake not found.
- "AI safety reading groups" as a generic category: only an older LessWrong mech-interp reading group post seen ([LessWrong](https://www.lesswrong.com/posts/ePGwx2uyjnvT8vWEL/mechanistic-interpretability-reading-group)); no current schedule.
- AISC 2027 team-member application deadline not found.

## Q3. Programs, courses and community events (non-safety)

### Takeaway
Most structured programs for 2026 have closed (Outreachy Dec cohort started Dec 7; PyTorch Ambassadors and Docathon done; Kaggle intensive done; AWS Scholars done). Rolling/always-open entries: Microsoft Student Ambassadors (registration, no application), HF Agents Course, fast.ai, DataTalks.Club self-paced zoomcamps, W&B free courses, GDG on Campus chapters, AI Tinkerers, Stanford CS336 public materials. Watch: MLH Fellowship Spring 2027 (Jan 25–Apr 16, 2027; deadline unverified), Outreachy May 2027 (likely opens ~Feb 2027).

### Cited Findings

**20. Outreachy**
- Organizer: Software Freedom Conservancy / Outreachy. Type: program (paid remote internship). URL: https://www.outreachy.org/ — [Dec 2026 cohort page](https://www.outreachy.org/outreachy-dec-2026-internship-cohort/)
- Dec 2026 cohort: initial apps Aug 24–31, 2026; contribution period Oct 12 – Nov 9; interns announced Nov 30; internship Dec 7, 2026 – Mar 8, 2027; stipend $3,000 after feedback #1 + $4,000 after feedback #3 ($7,000 total) — [Outreachy](https://www.outreachy.org/outreachy-dec-2026-internship-cohort/)
- AI relevance: no AI/ML-labeled communities in Dec 2026 cohort (closest: Bioconductor microbiome curation) — [Outreachy](https://www.outreachy.org/outreachy-dec-2026-internship-cohort/)
- May 2026 cohort: initial apps announced Feb 6, 2026; final deadline Apr 15, 2026 — [Outreachy blog](https://www.outreachy.org/blog/2026-02-06/may-2026-initial-applications-open/)
- Status: closed; May 2027 dates not announced (inferred ~Feb 2027 opening). Eligibility: underrepresented groups per eligibility rules — [eligibility](https://www.outreachy.org/apply/eligibility/). Level: beginner. Time: full-time 3 months. Confidence: high.

**21. MLH Fellowship**
- Organizer: Major League Hacking. Type: program (12-week remote, pods of ~10). URL: https://fellowship.mlh.io — [MLH](https://fellowship.mlh.io); track example https://fellowship.mlh.com/programs/web3-engineering
- Fall 2026: Sep 14 – Dec 4, 2026, deadline Aug 31, 2026 (aggregator) — [OpportunitiesNexus](https://opportunitiesnexus.com/mlh-fellowship-2026/). Spring 2027: Jan 25 – Apr 16, 2027 (aggregator; deadline not verified) — [getaiperks](https://www.getaiperks.com/zh/ai/mlh-fellowship)
- Stipend: "educational stipend during select programmes" (amount conflicting: $1k–$5k claim unverified) — same aggregators. Status: possibly open for Spring 2027 (unverified). Confidence: low-medium. AI-specific track not verified.

**22. Google Developer Groups (GDG) on Campus**
- Organizer: Google Developers. Type: community (university chapters). URLs: https://developers.google.com/community/gdg ; https://gdg.community.dev — [Google](https://developers.google.com/community/gdg?hl=en)
- Chapters recruiting for 2026/27 (e.g., KU Leuven, Kuala Lumpur) and run AI events such as the Kaggle 5-Day AI Agents course study jams — [GDG FAU event](https://gdg.community.dev/events/details/google-gdg-on-campus-florida-atlantic-university-boca-raton-united-states-presents-5-day-ai-agents-intensive-vibe-coding-course-with-google/)
- Status: rolling (join local chapter; lead applications cycle-based, 2026-27 official lead application page not found). Level: beginner. Confidence: medium.

**23. PyTorch Foundation Ambassador Program**
- Organizer: PyTorch Foundation (Linux Foundation). Type: program (2-year term). URL: https://pytorch.org/programs/ambassadors/application-process/ — [PyTorch](https://pytorch.org/programs/ambassadors/application-process/)
- 2026 apps closed Jun 18, 2026; 24 ambassadors across five regions announced — [PyTorch](https://pytorch.org/programs/ambassadors/application-process/); [Meet 2026 ambassadors](https://pytorch.org/blog/meet-the-2026-pytorch-foundation-ambassadors/). 18+. Next cycle not announced. Level: intermediate/community leaders. Confidence: high.

**24. PyTorch Docathon**
- Organizer: PyTorch Foundation. Type: hackathon (docs sprint, all levels). 2026: May 5–19, 2026; 260+ registrants, 30+ active, 150+ merged PRs (incl. ExecuTorch docs); winners May 20 — [PyTorch blog](https://pytorch.org/blog/pytorch-docathon-2026-results/); [LF event](https://community.linuxfoundation.org/events/details/lfhq-pytorch-foundation-presents-pytorch-docathon-may-5-19th-2026/). 2025 ran Jun 3–18 — [LF event](https://community.linuxfoundation.org/events/details/lfhq-pytorch-foundation-presents-pytorch-docathon-june-3rd-18th-2025). Status: historical; pattern suggests ~May/June 2027 (inference). Excellent first-PR entry. Confidence: high.

**25. Hugging Face Agents Course (certificate)**
- Organizer: Hugging Face. Type: course (free, self-paced). URL: https://huggingface.co/learn/agents-course — [HF](https://huggingface.co/learn/agents-course)
- Certificate requires agent scoring ≥30% on GAIA-based final project; Unit 1 certificate via quiz — [Unit 4 certificate](https://huggingface.co/learn/agents-course/en/unit4/get-your-certificate); [Unit 1](https://huggingface.co/learn/agents-course/unit1/get-your-certificate). Status: rolling. Level: beginner–intermediate. Confidence: high. (Note: HF courses covered elsewhere — include only if directory lists courses individually.)

**26. Hugging Face Community Computer Vision Course**
- Built by the HF Discord community; certificate of completion — [HF post](https://huggingface.co/posts/mattmdjaga/150370371340531). Course URL not captured; date unknown. Status: likely rolling/self-paced. Confidence: low.

**27. Kaggle × Google 5-Day AI Agents Intensive (Vibe Coding)**
- Organizer: Kaggle + Google. Type: course + capstone. 2026 edition Jun 15–19, 2026, capstone due Jun 30; 353,000+ registrants; content now available as Kaggle Learn guide — [Google blog recap](https://blog.google/innovation-and-ai/technology/developers-tools/ai-agents-intensive-recap-2026/); [announcement](https://blog.google/innovation-and-ai/technology/developers-tools/kaggle-genai-intensive-course-vibe-coding-june-2026). Nov 2025 edition: 1.5M+ learners — [recap](https://blog.google/innovation-and-ai/technology/developers-tools/ai-agents-intensive-recap/)
- Status: historical; self-paced material available. Free; needs Kaggle + Google AI Studio accounts. Level: beginner. Confidence: high.

**28. fast.ai (Practical Deep Learning for Coders; How to Solve It With Code)**
- Organizer: fast.ai. Type: course + forum community. URLs: https://www.fast.ai ; https://forums.fast.ai — [fast.ai](https://www.fast.ai); [forums](https://forums.fast.ai/latest)
- Forums active (posts through Dec 1, 2026), but course category is still the 2022 edition of Part 1; no 2026 refresh found — [forums](https://forums.fast.ai/c/deep-learning/18). "Solveit" is the newer paid course (2025) — [fast.ai post](https://www.fast.ai/posts/2025-10-15-solveit2.html)
- Status: rolling (free, self-paced). Level: beginner with Python. Confidence: medium-high.

**29. DataTalks.Club Zoomcamps (LLM Zoomcamp, AI Dev Tools Zoomcamp, ML Zoomcamp)**
- Organizer: DataTalks.Club. Type: course (free cohort + self-paced; certificate via projects). URLs: https://datatalks.club/courses/llm-zoomcamp/ ; https://github.com/DataTalksClub — [DataTalks](https://datatalks.club/courses/llm-zoomcamp/)
- LLM Zoomcamp 2026 cohort started Jun 8, 2026 (17:00 CET); self-paced anytime — [README](https://raw.githubusercontent.com/DataTalksClub/llm-zoomcamp/main/README.md); [Luma launch](https://luma.com/yqpx18b5). AI Dev Tools Zoomcamp 2026 launch event — [Meetup](https://www.meetup.com/datatalks-meetups-global/events/315677566/); ML Zoomcamp 2026 pre-course Q&A — [Luma](https://luma.com/0kxlwm6d); Data Engineering Zoomcamp 2026 — [Luma](https://luma.com/0uf7mmup)
- Status: LLM cohort past; self-paced open; 2027 cohort dates not found. Level: beginner–intermediate. Confidence: high.

**30. Full Stack Deep Learning — HISTORICAL**
- Started 2018 at Berkeley; last edition 2022 marked "Course Completed"; materials free forever — [FSDL](https://fullstackdeeplearning.com/course/); [2022](https://fullstackdeeplearning.com/course/2022/). No current cohort. Confidence: high.

**31. AI Tinkerers**
- Organizer: AI Tinkerers (volunteer city organizers). Type: community / meetups. URLs: https://aitinkerers.org ; https://aitinkerers.org/all_cities ; organize: https://nyc.aitinkerers.org/organize-a-city — [AI Tinkerers](https://aitinkerers.org/all_cities)
- Homepage claims 245 cities active vs. 92 "active (last 6 months)" on city-request page; attendance screened for hands-on builders ("for AI builders, not AI enthusiasts"); started Seattle Nov 2022 — [AI Tinkerers](https://aitinkerers.org/?tab=home); [request a city](https://nyc.aitinkerers.org/organize-a-city); [GeekWire](https://www.geekwire.com/2024/seattle-tech-vet-calls-rapidly-growing-ai-tinkerers-meetups-the-new-homebrew-computer-club-for-ai/)
- Status: rolling. Level: intermediate (must have built something). Free. Confidence: medium-high.

**32. Weights & Biases academic program + AI Academy courses**
- Free for students, educators, academic researchers — [W&B academic](https://wandb.ai/site/academic). Free courses (W&B 101, MLOps etc.) — [W&B courses](https://site.wandb.ai/courses). No W&B-issued certificate confirmed (third-party says none) — [SkillsetCourse](https://skillsetcourse.com/platform/weights-biases). Status: rolling. Confidence: medium.

**33. Microsoft Student Ambassadors (formerly Microsoft Learn Student Ambassadors)**
- Renamed; approval replaced by registration — "no application required" (Version 2.0, Apr 14, 2026); new focus areas incl. AI; Campus Clubs and Alumni Network planned — [Microsoft Tech Community](https://techcommunity.microsoft.com/t5/the-skills-hub-blog/a-new-chapter-for-the-microsoft-student-ambassadors-program/ba-p/4508104); [MS Learn Q&A](https://learn.microsoft.com/en-sg/answers/questions/5702208/how-can-a-student-get-selected-as-a-microsoft-lear); site https://studentambassadors.microsoft.com
- Milestones New/Associate/Senior after relaunch Mar 30, 2026; 2,880+ members — [Wikipedia](https://en.wikipedia.org/wiki/Microsoft_Student_Ambassadors) (secondary). Status: rolling/open. Level: beginner. Confidence: medium-high.

**34. AWS AI & ML Scholars (with Udacity)**
- 2026: challenge phase spots filled; up to 100,000 learners; Nanodegree phase Aug 4 – Nov 4, 2026; 18+, no prior AI experience; top performers get full 3-month Udacity Nanodegree — [AWS scholars page](https://aws.amazon.com/ai/learn/scholarship/); [AWS blog](https://aws.amazon.com/blogs/training-and-certification/aws-ai-ml-scholars-is-open-for-2026-get-started-on-your-ai-learning-journey/); [Udacity](https://udacity.com/scholarships/aws-ai-ml-scholars). Third-party listed Jun 24, 2026 deadline — [OpportunitiesForAfricans](https://www.opportunitiesforafricans.com/the-udacity-aws-ai-ml-scholars-program-2026/). Status: closed; 2027 not announced. Confidence: high.

**35. NVIDIA DLI University Ambassador Program (educator-facing)**
- For educators employed by academic institutions, certified to teach ≥1 DLI workshop; some pages say invite via NVIDIA rep; lets ambassadors teach free DLI courses with cloud GPUs to students; certificates for select courses — [NVIDIA](https://www.nvidia.com/en-gb/training/educator-programs/university-ambassador-program). Not a student ambassador program; students benefit via instructors. Status: rolling. Confidence: medium-high.

**36. Stanford CS336: Language Modeling from Scratch (public materials)**
- Spring 2026 offering by Percy Liang and Tatsunori Hashimoto; site https://cs336.stanford.edu; enrollment requires application (Stanford students); 5 assignments build an LM (incl. Triton FlashAttention2, SFT/RL); lectures on YouTube (per LinkedIn post); Modal suggested at $6.25/h for self-study compute — [CS336](https://cs336.stanford.edu); [Stanford bulletin](https://bulletin.stanford.edu/course/cs-336). Status: rolling self-study. Level: advanced. Confidence: medium-high.

### Inferences
- The best "open right now" non-safety entries in Dec 2026 are self-paced (HF Agents Course, fast.ai, zoomcamps, Kaggle Learn guides, CS336) plus registration-based communities (Microsoft Student Ambassadors, GDG chapters).
- Directory should mark PyTorch Docathon, Kaggle intensive, Outreachy as recurring with typical windows (Docathon May–Jun; Kaggle intensive Nov 2025 & Jun 2026; Outreachy Feb–Apr and Aug–Nov).

### Gaps
- Papers We Love: no data returned (search failed to surface it).
- Cohere/W&B community programs beyond free courses: not found.
- MIT open courses with community projects: not searched.
- Kaggle Learn main page and current Kaggle competitions not individually verified.
- MLH Fellowship Spring 2027 deadline and AI-track availability not verified from mlh.io.

## Q4. Citizen science / data-labelling with AI ties, and "good first issue" aggregators

### Takeaway
iNaturalist, Galaxy Zoo (Zoobot), HOT fAIr and Foldit/EteRNA all directly connect volunteer labour to AI models and are always open. goodfirstissue.dev, up-for-grabs.net and GitHub's /contribute pages are the main aggregators for first PRs to AI repos.

### Cited Findings

**37. iNaturalist (observations train the computer-vision model)**
- Organizer: iNaturalist. Type: citizen science / dataset. URL: https://www.inaturalist.org — [iNat post](https://www.inaturalist.org/posts/69193-new-computer-vision-model)
- 2022 model: 60,000+ taxa, ~30M training photos; later v2.16 covers 94,758 taxa; aims for monthly model releases — [iNat](https://www.inaturalist.org/posts/69193-new-computer-vision-model); [iNat blog](https://www.inaturalist.org/blog/99701)
- Taxon eligibility: ≥100 photos and ≥60 observations; ≤5 photos/observation; Community-ID-matching observations prioritized — [help](https://help.inaturalist.org/en/support/solutions/articles/151000170368-which-taxa-are-included-in-the-computer-vision-suggestions-); [forum](https://forum.inaturalist.org/t/what-observations-are-eligible-for-training/44245/8)
- Data on AWS Open Data; annual CVPR challenges (iNat competitions). Status: rolling. Level: beginner (no coding). Confidence: high.

**38. Galaxy Zoo + Zoobot (active learning with volunteers)**
- Zoobot deep-learning package built on Galaxy Zoo volunteer labels; used for pre-classification and active learning; Galaxy Zoo: Cosmic Dawn (MNRAS 2026) >41,000 galaxies, 51 new gravitational lenses — [arXiv 2509.22311](https://arxiv.org/html/2509.22311v2); ~40,000 ring galaxies found with Zoobot — [Manchester](https://www.manchester.ac.uk/discover/news/cyborg-collaboration-finds-40000-ring-galaxies/). Runs on Zooniverse (covered elsewhere; list as AI-tied sub-project). Status: rolling. Confidence: medium-high.

**39. HOT fAIr (AI-assisted OpenStreetMap mapping)**
- Organizer: Humanitarian OpenStreetMap Team. Type: open-source tool / citizen mapping. URL: https://github.com/hotosm/fAIr — [GitHub](https://www.github.com/hotosm/fAIr)
- Computer vision suggests buildings, roads, etc. from satellite/UAV imagery; human review, no mass import; labels ODbL 1.0 — [ALNAP](https://alnap.org/help-library/resources/fair-humanitarian-openstreetmap-team-hot/); outputs to responders within 24h — [AWS blog](https://aws.amazon.com/blogs/publicsector/how-hot-uses-open-source-on-aws-to-power-humanitarian-ai/)
- User test (SotM 2025): fAIr not participants' preferred tool, but more than half would return — [media.ccc.de](https://media.ccc.de/v/sotm2025-osm-science-72051-user-testing-of-ai-assisted-mapping-tool-fair). Status: rolling; 2026 roadmap not found. Level: beginner (mapping) to intermediate (code). Confidence: medium.

**40. Foldit (protein design game)**
- Players designed de novo proteins: 146 tested, 56 stable monomers; 20 folds incl. one novel (Nature 2019) — [Nature](https://www.nature.com/articles/s41586-019-1274-4); [IPD UW](https://www.ipd.uw.edu/2019/06/foldit-protein-design). 2026 status not found (official site not opened). Status: unclear (assumed running). Confidence: low on current status.

**41. Eterna (RNA design game)**
- Browser citizen-science RNA design; EternaBench >20,000 constructs used to benchmark structure predictors — [The Scientist](https://www.the-scientist.com/gamers-solve-rna-structures-38066); [scite](https://scite.ai/authors/jeehyung-lee-8GZae2). 2026 status not found. Confidence: low on current status.

**42. goodfirstissue.dev**
- Curates popular projects with beginner-labeled issues; filter by language/repo; inclusion requires ≥3 open beginner-labeled issues and ≥10 contributors — [DeepSource repo](https://github.com/deepsourcecorp/good-first-issue). Status: rolling. Use: filter Python to find AI repos. Confidence: medium-high.

**43. Up For Grabs (up-for-grabs.net)**
- List of projects with curated tasks for new contributors (labels "up-for-grabs", "jump-in", "help wanted") — [GitHub org](https://www.Github.com/up-for-grabs); [roundup](https://www.showwcase.com/show/17819/5-platforms-to-find-beginner-friendly-open-source-projects). Status: rolling. Confidence: medium.

**44. GitHub "good first issues" / per-repo /contribute page**
- github.com/<owner>/<repo>/contribute lists beginner issues — [GitHub blog](https://github.blog/developer-skills/github/browse-good-first-issues-to-start-contributing-to-open-source/). Also awesome-for-beginners list — [GitHub](https://github.com/MunGell/awesome-for-beginners). Status: rolling. Confidence: high.

### Inferences
- For directory UX: present iNaturalist, Galaxy Zoo and HOT fAIr as "no-code ways to improve real AI models"; Foldit/Eterna as historical-impact projects with status to verify.
- Aggregators work best combined with repo-specific /contribute pages for AI repos (LeRobot, Neuronpedia, etc.).

### Gaps
- Foldit and Eterna current (2026) activity and AI-specific puzzles not verified; official URLs not opened.
- HOT Tasking Manager AI integration status in 2026 not found.
- goodfirstissue.dev and up-for-grabs.net homepages not fetched directly (third-party descriptions only).
