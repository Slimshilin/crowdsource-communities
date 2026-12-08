# Chinese AI communities and programs open to outside contributors (as of 2026-12-06)

Scope note: about 30 tool calls in total. Many Chinese official pages (summer.ospp.ac.cn, datawhale.cn, modelscope.cn) are JavaScript-rendered and returned only their titles to the fetcher, so some entries rest on secondary pages. Already well-covered programs (OpenCompass, OpenBMB, MindSpore 开源实习, InternLM camps, 开放原子大赛) were not re-researched, and no new dated facts turned up for them. Each entry includes a confidence rating.

## Q1. Which programs have verified, dated 2026 activity, and what are their terms?

### Takeaway
The best-documented paid contributor programs in China for 2026 are **OSPP 开源之夏 2026** (new "Pioneer mode" stipends of up to RMB 10,000, rolling project intake, open to university students worldwide) and **PaddlePaddle Hackathon 10th season 飞桨黑客松第十期** (Code Camp 护航计划 cohorts and paid application tracks run through GitHub issues). Both had confirmed 2026 activity, but no open call with a deadline after 2026-12-06 could be confirmed for either.

### Cited Findings

**Entry 1. OSPP 2026 开源之夏 2026 (点亮计划)**: organized by ISCAS 中科院软件所 / openEuler community. Confidence: high for terms, medium for status.
- Official URLs: https://summer.ospp.ac.cn/ (old domain summer-ospp.ac.cn now 301-redirects there; the page title is "点亮计划-开源之夏2026"). 2026 docs: https://docs2026.summer.ospp.ac.cn/help/student%20guide and https://docs2026.summer.ospp.ac.cn/help/CommunityGuide — [OSPP site](https://summer.ospp.ac.cn/), [2026 student guide](https://docs2026.summer.ospp.ac.cn/help/student%20guide)
- Stipends (pre-tax RMB). **Classic mode**: basic 3,500 and advanced 5,000. **New "Pioneer mode"**: basic 6,000, advanced 8,000 and challenge 10,000. Students who fail the completion review are not paid — [2026 student guide](https://docs2026.summer.ospp.ac.cn/help/student%20guide)
- Payment timing: domestic bank cards are generally paid within 3 months of completion. Overseas cards are paid in one lump sum at year-end — [2026 student guide](https://docs2026.summer.ospp.ac.cn/help/student%20guide)
- Eligibility: age 18 or older, and enrolled at a university throughout the development period. Admitted master's and PhD students qualify with proof of admission. Open to students at universities worldwide: foreign students submit a passport plus enrollment proof. One student may hold only one project at a time and may apply again after a rejection or completion — [2026 student guide](https://docs2026.summer.ospp.ac.cn/help/student%20guide)
- Credit: a completion certificate plus eligibility for the outstanding-student award. Completion is dated by when the PR/MR is merged — [2026 student guide](https://docs2026.summer.ospp.ac.cn/help/student%20guide)
- Timeline: the 2026 guide gives **no fixed calendar dates**. Organization signup, project publication and student registration are all marked "ongoing", with projects going live as they pass review. Mentors review applications within one week, and selected students must sign a labor agreement within 3 days — [2026 student guide](https://docs2026.summer.ospp.ac.cn/help/student%20guide)
- Dated evidence of a long intake window: openKylin posted on **2026-09-03** that two openKylin OSPP 2026 projects had just gone live, each with a RMB 5,000 pre-tax reward plus a certificate — [openKylin news](https://www.openkylin.top/news/4109-cn.html)
- Application format: a PDF proposal with a technical plan and timeline, named "学生姓名-项目编号-项目申请书". This template is from an earlier year — [OSPP template PDF](https://blog.summer-ospp.ac.cn/upload/%E7%94%B3%E8%AF%B7%E6%9D%90%E6%96%99%E6%A8%A1%E6%9D%BF.pdf)
- For comparison, the 2025 student deadline was 06/16 18:00 UTC+8. Do not assume the same date for 2026 — [community guide (older)](https://blog.summer-ospp.ac.cn/help/CommunityGuide)

**Entry 2. PaddlePaddle Hackathon 10th season 飞桨黑客松第十期**: organized by Baidu PaddlePaddle. Confidence: high (primary GitHub issues).
- Channels: GitHub issues in PaddlePaddle/Paddle and the PaddlePaddle/community repo. The `hackathon/` folder has season subfolders hackathon_4th through **hackathon_10th**, the latest visible — [community/hackathon](https://github.com/PaddlePaddle/community/tree/master/hackathon)
- **Code Camp 护航计划集训营, early batch (提前批)**: issue opened **2025-12-19** — [Issue #76977](https://github.com/PaddlePaddle/Paddle/issues/76977)
- **Code Camp 护航计划集训营, official batch (正式批)**: issue opened **2026-03-13**.
  - Resume deadline 2026-03-26; training starts 2026-03-27 and lasts 3 months; group defense in late June.
  - Remote, with at least 25 hours of work per week. Selection is by resume plus interview.
  - Six project slots: Torch compile integration with AI coding, Paddle API compatibility, PaConvert, distributed checkpointing, low-resource LLM training, and a core component upgrade.
  - Stipend: written as "35 stars (6k10k)", which is ambiguous; it likely means a RMB 6,000–10,000 range. Outstanding trainees may receive extra awards.
  - Apply by commenting on the issue, then emailing a resume to ext_paddle_oss@baidu.com.
  - [Issue #78291](https://github.com/PaddlePaddle/Paddle/issues/78291)
- **PaddleOCR+ERNIE 应用创新赛道** (application innovation track):
  - Launched 2026-03-17 and started 2026-03-27. Defenses ran 2026-06-22 to 06-26. The issue was closed 2026-06-01 and marked "本期报名已截止" (registration for this round has closed).
  - Task: build and launch a product in 4–8 weeks with ERNIE and PaddleOCR mentors.
  - Rewards: 0.5⭐ (RMB 1,000) for meeting the standard and 1⭐ (RMB 2,000) for excellent. Eight participants were rated excellent.
  - Eligibility is low-bar: being familiar with one vibe-coding tool is enough.
  - [Issue #78325](https://github.com/PaddlePaddle/Paddle/issues/78325)
- Note on "stars": the track above sets 1⭐ = RMB 2,000. The Code Camp's "35 stars (6k10k)" notation does not fit that rate, so the star-to-RMB conversion is inconsistent across tracks. Flag this when reporting.
- **文心合作伙伴赛道** (ERNIE partner track, with an Intel/OpenVINO PaddleOCR-VL optimization task): a meetup was held in Shanghai Zhangjiang on **2026-05-29** — [GitCode/CSDN event page](https://gitcode.csdn.net/6a141b0810ee7a33f274fea8.html)
- Hackathon-related infrastructure issues (AI Studio could not reach GitHub) were filed 2026-04-10, which shows contributor activity in spring 2026 — [Issue #78426](https://github.com/PaddlePaddle/Paddle/issues/78426)
- Searches found no evidence of an 11th season (第十一期) as of Dec 2026 — [search-result page](https://gitcode.csdn.net/6a141b0810ee7a33f274fea8.html)
- An older reference: the 8th season Code Camp included a PaddlePaddle internship-hiring issue (closed 2025-08-01). This suggests Code Camp can lead to internships — [Issue #71313](https://github.com/PaddlePaddle/Paddle/issues/71313)

**Entry 3. CCF BDCI 2026 (CCF 大数据与计算智能大赛)**: organized by CCF and run on the 中科息壤 (DataFountain) platform. Confidence: medium.
- Launched **2026-07-18** in Wuhu. Preliminary and final rounds ran August–October, with awards expected at CNCC in October 2026. This is the 14th edition; the competition was founded in 2013 and had run 13 editions before 2026 — [china.com, 2026-07-19](https://m.tech.china.com/redian/2026/0719/072026_1920816.html)
- Status as of Dec 2026: **closed**. Expect the next edition around July 2027 (inference).

**Entry 4. 第七届中国人工智能大赛** (7th China AI Competition, Xiamen): Confidence: medium.
- Registration closed **2026-10-18**, with awards planned for 2026-11-12 in Xiamen. Status: **closed** — [ifeng](https://i.ifeng.com/c/8x6SyWqLOr0)

**Entry 5. 第三届"兴智杯"全国人工智能创新应用大赛** (3rd Xingzhi Cup national AI application competition): Confidence: low to medium.
- Launched in Shenzhen on 2026-09-01 — [stdaily 2026-09-01](https://www.stdaily.com/web/gdxw/2026-09/01/content_572985.html); [ifeng](https://i.ifeng.com/c/8wJQxEAlllZ). The deadline and prizes were not verified.

**Entry 6. Tianchi 天池** (Alibaba Cloud): Confidence: low.
- A 2026 Data+AI competition co-launched by Alibaba Cloud and NVIDIA ("寻找 AI 全能王") has already ended, according to the search summary. Its source URL is not cleanly attributable. No Tianchi call with a 2027 deadline was found. Portal: https://tianchi.aliyun.com/ (link seen on [Aliyun ModelScope report](https://developer.aliyun.com/article/1711835))

**Entry 7. Humanlaya 攀登者计划 / TalentsAI** (expert question-writing / data, HLE-style): Confidence: medium. This is the closest Chinese analogue found to "Humanity's Last Exam"-style expert crowdsourcing.
- Announced **2026-11-13**: RMB 100 million (一亿元) committed to recruit domain experts in finance, medicine, industry, law and other fields. No AI or coding experience is required.
- Roles: full-time, project-based co-creation, or internship. Pay: full-timers may earn "double prior income", others receive project fees plus unlimited tokens for project work. Contributors may be co-credited on research according to their contribution.
- Vetting via the TalentsAI platform: real-name verification, plus checks of education, professional license and work history, then training and an entry test, with trial labeling for hard projects.
- Source: [36kr](https://eu.36kr.com/zh/p/4066741666944128). No TalentsAI URL was given in the article.
- Status: **open / rolling** as of late Nov 2026. The company is a commercial data vendor, not a community.
- Related: Humanlaya's **$OneMillion-Bench** was built with 北京通用人工智能研究院 (BIGAI) and 100+ senior experts (Morgan Stanley, Skadden, 协和, State Grid, Tsinghua), with 15–35 scoring points per question and 7,000+ in total. Co-authorship terms were not confirmed — [36kr (search snippet)](https://eu.36kr.com/zh/p/4066741666944128)

**Entry 8. 大模型安全众测** (LLM security crowd-testing, 2026): Confidence: low.
- Open call for white-hat testers via a security crowd-testing platform, with a deadline of 2026-04-30. Now **closed**. Seen only as a search snippet from [secrss](https://www.secrss.com/articles/89549)

**Entry 9. 智源 BAAI: 众智FlagOS (FlagOpen successor ecosystem)**: Confidence: medium.
- On **2026-02-04**, at the 智源学者年会 (BAAI Scholars annual meeting), BAAI published a call for the "2026年智源学者计划-众智FlagOS方向" (2026 BAAI Scholars program, FlagOS track) — [stdaily](https://www.stdaily.com/web/gdxw/2026-02/04/content_470323.html)
- The Beijing government's 众智FlagOS加速计划 (FlagOS acceleration plan) asked organizations to submit candidate research topics. Deadlines: research track 2026-06-11 12:00 and scholar track 2026-06-25 12:00. Applications went through the Beijing S&T plan platform. This targets institutions, not individuals. Status: **closed** — [ncsti.gov.cn 2026-05-29](https://www.ncsti.gov.cn/kjdt/tzgg/202605/t20260529_248261.html)
- FlagOS 2.0 was released in March 2026 at the Zhongguancun Forum, and FlagOS 2.2 on 2026-09-30, followed by a FlagOS tech conference on 2026-10-17 — [ncsti 2026-07-10](https://www.ncsti.gov.cn/kjdt/xwjj/202607/t20260710_251077.html); [news.cn 2026-03-31](https://www.news.cn/tech/20260331/8c98d17b861645c1bb6052ccce2fbd7e/c.html)
- No individual-contributor stipend program under FlagOpen/FlagOS was found.

**Entry 10. ModelScope 魔搭 community** (Alibaba): Confidence: medium for history, low for Dec 2026 status.
- The Feb 2026 monthly report (dated 2026-02-12) covers the launch of the Hub OpenAPI and OAuth 2.0/OIDC. According to the search summary, it also mentions an "AI Hackathon 2026" university league with 800+ teams and its final in Nanjing, plus the end of the Hangzhou stop of the first global hackathon (首届环球黑客松). The full-page fetch did not show these items, so the hackathon details are medium–low confidence — [Aliyun article 1711835](https://developer.aliyun.com/article/1711835)
- Scale: 500+ organizations, 70,000+ open models and about 16 million users (search summary of Aliyun pages) — [Aliyun](https://developer.aliyun.com/article/1711835). The city's account of the community is at [ehangzhou.gov.cn 2026-01-13](https://ehangzhou.gov.cn/2026-01/13/c_296326.htm)
- Historical template: the 2023 Create@AI Hackathon, co-run with CCF ODC, offered up to RMB 30,000 in cash plus access to a VC fund — [QbitAI 2023](https://www.qbitai.com/2023/06/58108.html)
- No monthly report for Oct or Nov 2026 was found, and no current 创空间 (ModelScope Studio) contest with a Dec 2026 deadline was verified.

**Entry 11. Zhipu / THUDM GLM**: Confidence: medium for "no contributor program".
- GLM-5.2 was released as open source (MIT license, 1M context). Zhipu announced a RMB 50 million subsidy for AI founders around **2026-06-24** — [QQ News](https://news.qq.com/rain/a/20260624A0B9GH00); [CSDN](https://adg.csdn.net/6a3112ec662f9a54cb7fc501.html)
- No structured program pays or credits outside open-source contributors. Developer benefits take the form of API quota and startup subsidies.

**Entry 12. Datawhale**: Confidence: medium.
- 组队学习 (team-learning) cohorts recur. The Feb 2026 cohort ("Datawhale组队学习202602") covered Hello-Agents and Easy-Vibe — [CSDN Datawhale blog](https://blog.csdn.net/Datawhale)
- easy-vibe, a beginner vibe-coding course, was released on GitHub around **2026-05-11** — [aitoolly](https://aitoolly.com/zh/ai-news/article/2026-05-11-datawhale-launches-easy-vibe-a-modern-programming-course-designed-for-beginners-to-master-vibe-codin)
- A "运营合伙人" (operations partner) volunteer program started 2026-05-18 (search snippet only).
- Channels: GitHub org [datawhalechina](https://github.com/DatawhaleChina); site https://www.datawhale.cn/learn (JS-rendered, no content retrieved).
- Credit: typically open-source authorship of tutorials and community recognition. No stipends were verified.

**Entry 13. Other dated programs found incidentally** (some are not AI-specific):
- **AtomGit「源启盛夏」暑期开源成长计划** (summer open-source growth program): ended **2026-09-13**, with 12 university organizations and 300+ student developers. Status: closed — [GitCode](https://gitcode.csdn.net/6aa7bb67cf836948fcd1e88b.html). Confidence: medium.
- **2026开源鸿蒙大学生创新大赛** (OpenHarmony university innovation competition): RMB 1.76M prize pool, about RMB 2.386M including linked events. Results were announced in late 2026 — [GitCode](https://gitcode.csdn.net/6a8eb38b10ee7a33f29efbde.html), [results](https://gitcode.csdn.net/6b0e981740858c2d881f7c10.html). Not AI-specific.
- **GOAI 世界人工智能开源大赛** (Hangzhou): RMB 5M cash pool, final held 2026-09-22/23. Closed — [Hangzhou News 2026-07-22](https://hznews.hangzhou.com.cn/chengshi/content/2026-07/22/content_9261136.htm). Confidence: medium.
- **飞猪 × 阿里云百炼 旅行AI黑客松** (Fliggy × Alibaba Cloud Bailian travel AI hackathon): announced 2026-09-24, with token subsidies and commercial resources as rewards — [10jqka](https://stock.10jqka.com.cn/20260924/c680257967.shtml). Confidence: low.
- **新疆"人工智能+"创新融合应用大赛** (Xinjiang "AI+" applied innovation competition): launched 2026-07-02 — [stdaily](https://www.stdaily.com/web/gdxw/2026-07/02/content_541263.html). Confidence: low.
- **第十八届蓝桥杯** (18th Lanqiao Cup): includes an AI track, and registration opened 2026-10-08. This is from a search summary and the deadline was not verified. Students would likely be eligible during Dec 2026 to early 2027.

### Inferences
- OSPP 2026 appears to have moved from a fixed spring-to-summer window to **rolling intake with tiered "Pioneer" stipends**: the guide says "ongoing" throughout, and openKylin projects went live in September. OSPP may therefore still accept applications in Dec 2026 for some projects. Verify on the live site before listing it as "open".
- PaddlePaddle runs paid tracks as GitHub issues with "star" rewards. The safest pattern to list is "rolling via GitHub issues; seasons roughly yearly, with an early batch around December". The 10th-season early batch opened 2025-12-19, so an 11th-season early batch around Dec 2026 is plausible but unverified.
- In China, paid HLE-style expert question-writing is happening through **commercial data vendors** (Humanlaya/TalentsAI) rather than community or academic calls.
- Large Chinese AI competitions (CCF BDCI, China AI Competition) follow a summer-launch, autumn-final cycle, so few have open calls in Dec 2026. The next calls are likely around Mar–Jul 2027.

### Gaps
- No exact OSPP 2026 calendar dates and no AI-specific project list. The site is JS-rendered.
- No evidence was gathered on **GLCC (CSDN GitCode Summer Camp) 2026** or **阿里编程夏令营 (Alibaba Summer of Code) 2026**.
- PaddlePaddle **快乐开源** (Happy Open Source) and **启航计划** (Launch Plan) 2026 status and reward amounts were not found. The 10th-season main announcement (task list and total prize) was not retrieved.

## Q2. What about Qwen, DeepSeek, Kimi, Baichuan, MiniCPM, C-Eval/CMMLU/SuperCLUE, Shanghai AI Lab/OpenDataLab and Heywhale?

### Takeaway
No dated, verified 2026 contributor programs were found for these organizations within the tool budget. List them only with low confidence, or mark them "no formal program found".

### Cited Findings
- Shanghai AI Lab: in 2026 it released Intern-S2-Preview-397B (at WAIC, July 2026) and the 书生·端砚 science-discovery platform. Searches found **no 2026 open call** for 实战营 (training camp) cohorts, OpenDataLab data crowdsourcing, or contributor recruitment — [china.com 2026-07-17](https://news.china.com/socialgd/10000169/20260717/49617956.html); [The Paper](https://www.thepaper.cn/newsDetail_forward_33615733)
- Zhipu GLM: see Entry 11 above. Its benefits are subsidies and API quota, not contributor credit.
- Humanity's Last Exam context, for the HLE-style section: the Nature-published HLE has 2,500 questions from about 1,000 experts. Early-2026 top scores were 40–50% — [TechNews 2026-03-16](https://technews.tw/2026/03/16/humanitys-last-exam/); [TAMU 2026-02-25](https://stories.tamu.edu/news/2026/02/25/dont-panic-humanitys-last-exam-has-begun/). No Chinese-organized HLE equivalent with an open call was found apart from Humanlaya (Entry 7).

### Inferences
- From background knowledge, **not verified this round**:
  - DeepSeek, Moonshot/Kimi, Baichuan and Qwen accept GitHub issues and PRs on their repos but run no stipend or credit programs.
  - MiniCPM is under OpenBMB, which is already covered.
  - C-Eval and CMMLU are static academic benchmarks with no ongoing crowdsourcing.
  - SuperCLUE is a commercial leaderboard.
  - Directory treatment: list these as "contribute via GitHub only; no formal program" with confidence low.

### Gaps
- Qwen/QwenLM community programs: not searched directly. Need GitHub QwenLM and Qwen Discord/WeChat evidence.
- Heywhale 和鲸 2026–2027 competitions: not searched.
- DataFountain open competitions after Dec 2026: none verified.
- SuperCLUE, C-Eval, CMMLU and FlagEval crowdsourcing calls: not searched.
- OpenDataLab 数据众包 (data crowdsourcing) status in 2026: unknown.
- Kimi/Moonshot, Baichuan, DeepSeek and MiniCPM: no 2026 searches run. The "none" verdicts above are unverified.
