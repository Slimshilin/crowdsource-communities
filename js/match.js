/* Matching: how well one community fits one contributor profile.
   Pure functions, no DOM, so the same rules can run on a server later (POST /v1/match).

   A profile: { skills: [], domains: [], formats: [format keys], level, commitment, wants: [credit keys], onlyOpen }
   Only the parts the person filled in count. Score = points earned / points possible × 100.
   What you want back and how you want to take part are wishes, not just points: communities that meet every stated
   wish rank above those that miss one, whatever their score. */
(function () {
  const WEIGHTS = { skills: 40, domains: 25, formats: 15, level: 15, commitment: 10, credit: 10, words: 25 };

  /* Specific words from the free-text description ("legal", "cuda", "yoruba") count when a community mentions them.
     Filler words are dropped, and so are words most communities mention, so only distinctive words are kept. */
  const flatText = (c) => c._mflat || (c._mflat = " " + [c.name, c.short, c.org, ...(c.aliases || []), c.summary, ...(c.labels || []), c.eligibility, c.credit_note, ...(c.skills || []), ...(c.domains || [])]
    .filter(Boolean).join(" ").toLowerCase() + " ");
  const FILLER = new Set(("about also able want wants would like love really very just some know knows have from that this they them with into more most "
    + "hours hour week weeks weekly month months year years time full only weekends weekend evenings help helping build building work working contribute contributing "
    + "expertise experience experienced background based live living currently looking interested interest student students skills skill good great hard writing "
    + "questions question learn learning things undergrad undergraduate school university college phd stuff other open source community communities project projects data model models paid money credit authorship "
    + "python javascript typescript java rust golang c++ sql html css "
    + "coauthor co-authorship mentorship mentor mentoring part-time full-time part beginner expert senior junior level fluent native speaker speak speaks english").split(" "));
  function keywords(text, communities) {
    const words = [...new Set(String(text || "").toLowerCase().match(/[a-z][a-z+#.-]{2,}[a-z+#]/g) || [])].filter((w) => !FILLER.has(w));
    const out = [];
    for (const w of words) {
      const stem = w.length > 6 ? w.slice(0, w.length - 2) : w;
      const lit = stem.replace(/[.+#-]/g, (m) => "\\" + m);
      const re = new RegExp("[^a-z]" + lit + (w.length > 6 ? "" : "(s|es)?(?![a-z])"));   // long words match by stem ("chemistry" → "chemist…"), short ones as whole words
      const df = communities.filter((c) => re.test(flatText(c))).length;
      if (df >= 1 && df <= Math.max(6, communities.length * 0.1)) out.push({ w, re });
    }
    return out.slice(0, 8);
  }
  const LEVEL = { beginner: 0, intermediate: 1, expert: 2 };
  const LOAD = { light: 0, medium: 1, heavy: 2 };

  function overlap(a, b) {
    const hit = a.filter((x) => b.includes(x));
    return { hit, share: hit.length / Math.max(1, Math.min(a.length, b.length)) };
  }

  function score(profile, c) {
    const parts = [];
    if (profile.skills && profile.skills.length) {
      const o = overlap(profile.skills, c.skills);
      parts.push({ key: "skills", weight: WEIGHTS.skills, got: WEIGHTS.skills * o.share, hit: o.hit,
        why: `${o.hit.length} of ${Math.min(profile.skills.length, c.skills.length)} skills match` });
    }
    if (profile.domains && profile.domains.length) {
      const o = overlap(profile.domains, c.domains);
      parts.push({ key: "domains", weight: WEIGHTS.domains, got: WEIGHTS.domains * o.share, hit: o.hit,
        why: `${o.hit.length} of ${Math.min(profile.domains.length, c.domains.length)} topics match` });
    }
    if (profile.formats && profile.formats.length) {
      const o = overlap(profile.formats, c.formats || []);
      parts.push({ key: "formats", weight: WEIGHTS.formats, got: o.hit.length ? WEIGHTS.formats : 0, hit: o.hit,
        why: o.hit.length ? "takes part the way you want" : "not a format you picked" });
    }
    if (profile.level) {
      const gap = LEVEL[c.level] - LEVEL[profile.level];          // > 0: the community asks for more than you have
      const share = gap <= 0 ? 1 : gap === 1 ? .3 : 0;
      parts.push({ key: "level", weight: WEIGHTS.level, got: WEIGHTS.level * share,
        why: gap <= 0 ? "your experience is enough" : gap === 1 ? "asks for one level more experience" : "asks for expert knowledge" });
    }
    if (profile.commitment) {
      const gap = LOAD[c.commitment] - LOAD[profile.commitment];
      const share = gap <= 0 ? 1 : gap === 1 ? .4 : 0;
      parts.push({ key: "commitment", weight: WEIGHTS.commitment, got: WEIGHTS.commitment * share,
        why: gap <= 0 ? "fits your time" : "needs more time than you have" });
    }
    if (profile.wants && profile.wants.length) {
      const o = overlap(profile.wants, c.credit);
      parts.push({ key: "credit", weight: WEIGHTS.credit, got: o.hit.length ? WEIGHTS.credit : 0, hit: o.hit,
        why: o.hit.length ? "offers the credit you want" : "does not offer the credit you want" });
    }
    if (profile._kw && profile._kw.length) {
      const flat = flatText(c), hit = profile._kw.filter((k) => k.re.test(flat)).map((k) => k.w);
      parts.push({ key: "words", weight: WEIGHTS.words, got: WEIGHTS.words * Math.min(1, hit.length / Math.min(2, profile._kw.length)), hit,
        why: hit.length ? "mentions words you wrote" : "none of your specific words" });
    }
    const possible = parts.reduce((s, p) => s + p.weight, 0);
    const earned = parts.reduce((s, p) => s + p.got, 0);
    const missed = parts.filter((p) => (p.key === "credit" || p.key === "formats") && !p.got).map((p) => p.key);
    return { id: c.id, score: possible ? Math.round((earned / possible) * 100) : null, earned, possible, parts, meets: !missed.length, missed };
  }

  const ORDER = ["open", "rolling", "upcoming", "between", "invite", "check", "closed"];
  const live = (c) => ((c.calls || []).some((k) => k._state === "open" || k._state === "upcoming") ? 1 : 0);
  function rank(profile, communities) {
    profile = { ...profile, _kw: profile.about ? keywords(profile.about, communities) : [] };
    const hits = (r) => r.parts.reduce((s, p) => s + (p.key === "skills" || p.key === "domains" || p.key === "words" ? (p.hit || []).length : 0), 0);
    const local = (c) => (profile.regions && profile.regions.length && (c.regions || []).some((r) => r !== "Global" && profile.regions.includes(r)) ? 1 : 0);
    return communities
      .filter((c) => (profile.onlyOpen ? c._accepting : true))
      .filter((c) => (profile.includeClosed ? true : c.status !== "closed" && c.status !== "between"))
      /* where you are: keep communities open worldwide or focused on one of your regions; entries without regions count as worldwide */
      .filter((c) => !(profile.regions && profile.regions.length) || !(c.regions && c.regions.length) || c.regions.includes("Global") || c.regions.some((r) => profile.regions.includes(r)))
      .map((c) => ({ c, r: score(profile, c) }))
      /* every stated wish met first; then score; ties: more of your picks, your region, a live dated call, open before
         rolling, then entries checked on an official page */
      .sort((a, b) => (b.r.meets ? 1 : 0) - (a.r.meets ? 1 : 0) || (b.r.score ?? -1) - (a.r.score ?? -1) || hits(b.r) - hits(a.r) || local(b.c) - local(a.c) || live(b.c) - live(a.c) || ORDER.indexOf(a.c.status) - ORDER.indexOf(b.c.status)
        || (a.c.verify === "checked" ? 0 : 1) - (b.c.verify === "checked" ? 0 : 1) || a.c.name.localeCompare(b.c.name));
  }

  /* Read a free-text self-description into profile fields. Keyword rules, no model: every pick says which words caused it.
     Returns { profile: {skills, domains, level, commitment, wants, regions}, why: [{field, value, words}] } */
  const RULES = {
    skills: {
      "ML research": /\b(ml|machine learning|deep learning|research(er)?|phd|paper|neurips|icml|iclr|acl)\b|机器学习|深度学习|科研|研究/,
      "Software engineering": /\b(python|javascript|typescript|rust|go(lang)?|java|c\+\+|software|engineer(ing)?|developer|programm(er|ing)|coding|backend|frontend|full[- ]?stack|pull requests?)\b|程序员|开发|工程师|编程/,
      "Data engineering": /\b(data engineer(ing)?|etl|pipelines?|scraping|crawl(ing|er)?|spark|sql|datasets?)\b|数据工程|爬虫/,
      "Subject expertise": /\b(doctor|physician|nurse|lawyer|attorney|law|medicine|medical|chemist(ry)?|physicist|physics|biolog(y|ist)|econom(ics|ist)|finance|accountant|engineer in|professor|domain expert|expert in|clinician|pharmac\w*|historian|linguist)\b|医生|律师|教授|专家|化学|物理|生物|金融|法律/,
      "Mathematics": /\b(math(s|ematics|ematician)?|olympiad|imo|putnam|lean|proofs?|theorem|combinatorics|algebra|geometry|statistics)\b|数学|奥赛|竞赛/,
      "Question writing": /\b(question(s)?|exam|quiz|problem[- ]?(setting|writing)|teacher|tutor|olympiad|puzzles?)\b|出题|老师|教师/,
      "Annotation & review": /\b(annotat\w*|label(l)?ing|review(er|ing)?|rat(e|ing|er)|fact[- ]?check\w*|red[- ]?team\w*)\b|标注|审核/,
      "Translation": /\b(translat\w*|bilingual|multilingual|native speaker|interpreter|localization|speak\w*|yoruba|hausa|igbo|swahili|amharic|zulu|xhosa|hindi|bengali|tamil|telugu|marathi|urdu|arabic|persian|farsi|turkish|spanish|portuguese|french|german|italian|russian|ukrainian|polish|mandarin|cantonese|japanese|korean|vietnamese|thai|indonesian|malay|tagalog|filipino|quechua|guarani|maori)\b|翻译|双语|母语/,
      "Voice recording": /\b(voice|speech|record(ing)?|podcast|audio|accent)\b|语音|录音/,
      "Evaluation design": /\b(eval(uation)?s?|benchmark(s|ing)?|metrics?)\b|评测|基准/,
      "Environment building": /\b(rl|reinforcement learning|environments?|gym|simulat\w*|agents? (env|harness)|docker|harbor)\b|强化学习|环境/,
      "Community organizing": /\b(organi[sz](e|er|ing)|community|meetups?|events?|hackathons?|ambassador|lead(er)?)\b|组织|社区/,
      "Systems programming": /\b(cuda|kernels?|gpu|triton|c\+\+|systems?|inference|distributed|compiler|performance|hpc|sglang|vllm)\b|系统|推理|算子/,
      "Robotics": /\b(robot(s|ics)?|ros|embodied|manipulation|teleop\w*|hardware)\b|机器人|具身/,
    },
    domains: {
      "Math": /\b(math(s|ematics)?|olympiad|lean|proofs?|theorem)\b|数学/,
      "Science": /\b(science|scientist|chemistry|physics|biology|medicine|medical|climate|materials|astronomy|genomics|neuroscience)\b|科学|化学|物理|生物|医学/,
      "Code & agents": /\b(code|coding|software|agents?|agentic|swe|terminal|tools?|web ?dev)\b|代码|智能体|编程/,
      "Multilingual": /\b(multilingual|translat\w*|language(s)?|bilingual|native speaker|african|indic|speak\w*|yoruba|hausa|igbo|swahili|amharic|zulu|hindi|bengali|tamil|telugu|urdu|arabic|persian|turkish|spanish|portuguese|french|german|russian|ukrainian|chinese|mandarin|cantonese|japanese|korean|vietnamese|thai|indonesian|malay|tagalog|quechua|maori)\b|多语言|翻译|方言|母语/,
      "Speech": /\b(speech|voice|audio|asr|tts)\b|语音/,
      "Safety": /\b(safety|alignment|interpretability|red[- ]?team\w*|security|governance|policy)\b|安全|对齐|可解释/,
      "Social good": /\b(social good|nonprofit|health|education|climate|humanitarian|public interest|accessibility)\b|公益|教育/,
      "Vision & multimodal": /\b(vision|image|video|multimodal|visual|ocr|diffusion)\b|视觉|图像|多模态/,
      "Reasoning": /\b(reasoning|logic|puzzles?|planning|math)\b|推理/,
      "Systems & inference": /\b(inference|serving|kernels?|cuda|gpu|distributed|training infra|sglang|vllm|systems?)\b|推理引擎|系统/,
      "Robotics": /\b(robot(s|ics)?|embodied|ros|manipulation)\b|机器人|具身/,
      "General": /\b(general|anything|curious)\b/,
    },
    level: [["expert", /\b(phd|professor|senior|expert|\d{2,}\+? years|10\+|doctor|physician|lawyer|attorney|postdoc|faculty|principal|staff engineer)\b|博士|教授|专家|资深/],
             ["beginner", /\b(student|undergrad\w*|beginner|newcomer|new to|still learning|just started|high school|freshman|sophomore|bootcamp|first[- ]time|no experience)\b|学生|本科|新手|入门|初学/],
             ["intermediate", /\b(master'?s|msc|engineer|developer|\d years|graduate|grad student|some experience|researcher)\b|硕士|研究生|工程师/]],
    commitment: [["light", /\b(1|2|one|two|a few|couple( of)?) ?(hours?|hrs?|h)\b|\bweekends? only\b|\b(little|limited) time\b|每周\s*[12]\s*小时|时间不多/],
                 ["heavy", /\b(full[- ]?time|(1\d|[2-9]\d|8|9) ?(hours?|hrs?|h)( a| per)? ?(week|wk)|internship|fellowship|summer)\b|全职|实习/],
                 ["medium", /\b([3-7]|three|four|five|six|seven) ?(hours?|hrs?|h)\b|\bpart[- ]?time\b|\bevenings?\b|兼职|每周\s*[3-7]\s*小时/]],
    wants: { coauthor: /\b(co-?author\w*|authorship|publish\w*|paper|publication)\b|署名|论文|发表/, paid: /\b(paid|pay|money|stipend|income|earn|salary|\$)\b|报酬|收入|带薪|赚钱|津贴/,
             prize: /\b(prizes?|competitions?|hackathons?|win|bounty|bounties)\b|奖金|比赛|竞赛/, mentorship: /\b(mentor\w*|guidance|coach\w*)\b|\b(want|wanting|like|hoping|eager|keen) to learn\b|\blearn (from|with)\b|导师|指导|想学|学习/,
             acknowledgment: /\b(credit|recogni[sz]\w*|portfolio|cv|resume|github profile|open[- ]source contributions?)\b|简历|履历/ },
    formats: { task_call: /\b(write (questions|tasks|problems)|question writing|exam|benchmark tasks?)\b|出题/, open_source: /\b(open[- ]source|pull requests?|prs?|github|contribut\w* code)\b|开源/,
               micro: /\b(record(ing)? my voice|label(l)?ing|vote|voting|a few minutes|quick tasks?)\b|标注|投票/, competition: /\b(competitions?|kaggle|leaderboards?|contests?|shared tasks?)\b|竞赛|比赛|大赛/,
               hackathon: /\b(hackathons?|sprints?|game ?jams?)\b|黑客松/, bounty: /\b(bount(y|ies)|paid tasks?|per task)\b|悬赏/, grant: /\b(grants?|funding|proposal)\b|资助|基金/,
               program: /\b(fellowships?|internships?|cohort|residency|summer of code)\b|实习|训练营/, research_group: /\b(research (group|lab|collective)|publish|papers?)\b|研究社区|发论文/,
               volunteer: /\b(volunteer\w*|nonprofit|social good)\b|志愿|公益/, learning: /\b(courses?|learn(ing)?|club|ambassador|meetups?)\b|课程|学习|社团/ },
    regions: { "China": /\b(china|chinese|beijing|shanghai|shenzhen|hangzhou)\b|中国|国内|北京|上海|深圳|杭州/, "Africa": /\b(africa\w*|nigeria\w*|kenya\w*|ghana\w*|south africa|ethiopia\w*)\b|非洲|尼日利亚|肯尼亚|加纳|埃塞俄比亚|南非|乌干达|卢旺达/,
               "South & Southeast Asia": /\b(india\w*|bangladesh\w*|pakistan\w*|indonesia\w*|vietnam\w*|thai\w*|singapore\w*|malaysia\w*|philippin\w*)\b|印度|东南亚|孟加拉|巴基斯坦|印尼|印度尼西亚|越南|泰国|新加坡|马来西亚|菲律宾/,
               "Europe": /\b(europe\w*|eu|uk|germany|german|france|french|spain|italy|netherlands|switzerland|swiss|poland)\b|欧洲|英国|德国|法国|西班牙|意大利|荷兰|瑞士|波兰/, "North America": /\b(us|usa|united states|canada|american|canadian)\b|美国|加拿大|北美/,
               "Latin America": /\b(latin america\w*|brazil\w*|mexic\w*|argentin\w*|chile\w*|colombia\w*)\b|拉美|巴西|墨西哥|阿根廷|智利|哥伦比亚|拉丁美洲/, "East Asia": /\b(japan\w*|korea\w*|taiwan\w*)\b|日本|韩国|台湾/,
               "Middle East": /\b(middle east|arab\w*|saudi|uae|emirat\w*|egypt\w*|israel\w*|turk\w*)\b|中东|沙特|阿联酋|埃及|以色列|土耳其/ },
  };
  function extract(text) {
    const t = " " + String(text || "").toLowerCase() + " ", why = [], P = { skills: [], domains: [], formats: [], level: "", commitment: "", wants: [], regions: [] };
    const hit = (re) => { const m = t.match(re); return m ? m[0].trim() : null; };
    for (const g of ["skills", "domains", "formats", "wants", "regions"]) for (const [k, re] of Object.entries(RULES[g])) { const w = hit(re); if (w) { P[g].push(k); why.push({ field: g, value: k, words: w }); } }
    for (const g of ["level", "commitment"]) for (const [k, re] of RULES[g]) { const w = hit(re); if (w) { P[g] = k; why.push({ field: g, value: k, words: w }); break; } }
    if (P.domains.length > 1) { P.domains = P.domains.filter((d) => d !== "General"); }
    return { profile: P, why };
  }

  window.Match = { WEIGHTS, score, rank, extract, keywords };
})();
