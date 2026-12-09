/* Search: ranked, typo-tolerant search over communities. No DOM, so it can move to the server with the API.

   How a query is scored
   - The query is split into words. Every word must be found somewhere (AND), unless nothing matches that way;
     then communities matching most words are shown instead (ANY), and the result says so.
   - A word matches a field word exactly, as a prefix ("bench" → "benchmark"), or with one typo for words of 5+ letters.
   - Field weights: name 12, short names and aliases 10, org 5, asks/skills/topics/labels 3, summary 2, the rest 1.
     Exact > prefix > typo (1, .7, .4 of the field weight).
   - Synonyms widen a word before matching: "hle" also looks for "humanity's last exam", "paid" for "pay", "stipend" …
   - Quoted phrases ("last exam") must appear as written.
   - A query that is a name, short name or alias puts that entry first. When every word is in the name, the entry
     gets a lift that grows with how many other entries mention it, so Humanity's Last Exam leads the "Last Exam" family. */
(function () {
  const SYN = {
    hle: ["humanity's last exam"], ple: ["physical-engineering's last exam"], pale: ["personal agents' last exam"], exam: ["exam", "last exam"],
    rl: ["reinforcement", "environment", "environments", "gym"], env: ["environment"], envs: ["environments"],
    llm: ["language model", "llm"], llms: ["language models", "llms"], nlp: ["language"], asr: ["speech"], tts: ["speech", "voice"],
    paid: ["pay", "paid", "stipend", "stipends", "bounty", "bounties", "salary", "paying"], money: ["pay", "paid", "stipend", "bounty", "prize"], bounty: ["bounty", "bounties"],
    coauthor: ["co-author", "coauthor", "authorship"], "co-author": ["co-author", "coauthor", "authorship"], authorship: ["co-author", "authorship"],
    student: ["beginner", "students", "student", "newcomer"], students: ["beginner", "students"], beginner: ["beginner", "newcomer", "first"],
    internship: ["intern", "internship", "fellowship", "stipend"], mentor: ["mentorship", "mentor", "mentored"], mentorship: ["mentorship", "mentor"],
    multilingual: ["multilingual", "language", "languages", "translation"], translation: ["translation", "translate", "multilingual"],
    math: ["math", "mathematics", "maths", "olympiad", "lean", "proof"], maths: ["math", "mathematics"],
    code: ["code", "coding", "software", "programming"], coding: ["code", "coding", "software"], agent: ["agent", "agents", "agentic"], agents: ["agent", "agents", "agentic"],
    inference: ["inference", "serving", "kernel", "kernels"], engine: ["engine", "engines", "serving", "runtime", "inference"], serving: ["serving", "inference"], kernel: ["kernel", "kernels", "cuda", "inference", "serving", "performance"], kernels: ["kernel", "kernels", "cuda", "inference"], gpu: ["gpu", "cuda", "kernel", "kernels"], cuda: ["cuda", "gpu", "kernel"],
    safety: ["safety", "alignment", "red-teaming", "redteaming", "security"], alignment: ["alignment", "safety"], redteam: ["red-teaming", "jailbreak", "safety"],
    robot: ["robot", "robots", "robotics", "embodied"], robotics: ["robotics", "robot", "embodied"], vision: ["vision", "image", "multimodal", "video"],
    data: ["data", "dataset", "datasets"], dataset: ["dataset", "datasets", "data"], benchmark: ["benchmark", "benchmarks", "eval", "evaluation"], eval: ["eval", "evals", "evaluation", "benchmark"],
    china: ["chinese", "china", "中文"], "中文": ["chinese", "china"], "中国": ["chinese", "china"], "国内": ["chinese", "china"], "学生": ["beginner", "students", "student"], "报酬": ["paid", "stipend", "prize"], "论文": ["co-author", "paper"], "考试": ["exam"], chinese: ["chinese", "china"], africa: ["african", "africa"], india: ["indian", "india", "indic"],
    hackathon: ["hackathon", "hackathons", "sprint", "jam", "黑客松"], hackathons: ["hackathon", "hackathons", "sprint"], sprint: ["sprint", "hackathon"], "黑客松": ["hackathon", "黑客松"],
    competition: ["competition", "competitions", "challenge", "leaderboard", "contest", "shared task", "竞赛"], competitions: ["competition", "competitions", "challenge"], contest: ["competition", "contest", "challenge"], kaggle: ["kaggle", "competition"], "竞赛": ["competition", "竞赛", "大赛"], "比赛": ["competition", "竞赛", "大赛", "challenge"],
    grant: ["grant", "grants", "funding", "rfp", "proposal"], grants: ["grant", "grants", "funding"], funding: ["grant", "funding", "rfp"], fellowship: ["fellowship", "fellows", "cohort", "program"], volunteer: ["volunteer", "volunteering", "nonprofit"],
    "最后的考试": ["last exam"], "基准": ["benchmark"], "数据": ["data", "dataset"], "带薪": ["paid", "stipend"], "署名": ["co-author"],
  };

  const OPTIONAL = new Set(["ai", "source", "open-source", "opensource", "开源", "llm", "llms", "ml", "model", "models", "open", "community", "communities", "project", "projects", "the", "and", "for", "with", "in", "of", "to", "a", "an", "contribute", "contributing", "contributor", "contributors", "join", "的", "和"]);
  const norm = (s) => String(s || "").toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "");
  /* words: latin/digit runs, keeping inner - ' . (co-author, humanity's, 2.0); CJK as single characters joined in bigrams */
  function words(s) {
    const t = norm(s); const out = [];
    (t.match(/[a-z0-9$][a-z0-9$'’.\-+#]*[a-z0-9+#$]|[a-z0-9$]/g) || []).forEach((w) => { out.push(w.replace(/[’']s$/, "").replace(/[’']/g, "")); if (/-/.test(w)) out.push(...w.split("-").filter(Boolean)); });
    const cjk = t.match(/[㐀-鿿]+/g) || []; cjk.forEach((r) => { for (let i = 0; i < r.length; i++) { out.push(r[i]); if (i + 1 < r.length) out.push(r.slice(i, i + 2)); } });
    return out;
  }

  /* at most one edit (insert, delete, substitute, swap) between a and b */
  function oneEdit(a, b) {
    if (a === b) return true; const la = a.length, lb = b.length; if (Math.abs(la - lb) > 1) return false;
    let i = 0; while (i < la && i < lb && a[i] === b[i]) i++;
    if (la === lb) return a.slice(i + 1) === b.slice(i + 1) || (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2));
    return la > lb ? a.slice(i + 1) === b.slice(i) : a.slice(i) === b.slice(i + 1);
  }

  const Search = {
    docs: [],
    /* label(group, key) returns {en, zh}; vocab labels make "paid", "带薪", "共同作者" findable */
    build(communities, label) {
      const lab = (g, k) => { const v = label(g, k); return `${v.en} ${v.zh || ""}`; };
      this.docs = communities.map((c) => {
        const short = (c.name.match(/\(([^)]+)\)/) || [])[1] || "";
        const acr = c.name.split(/[\s-]+/).filter((w) => /^[A-Za-z]/.test(w)).map((w) => w[0]).join("");
        const fields = [
          [12, c.name], [10, `${short} ${acr.length >= 2 ? acr : ""} ${(c.aliases || []).join(" ")} ${c.id.replace(/-/g, " ")}`], [5, c.org],
          [3, [...(c.asks || []), ...(c.labels || []), ...c.skills.map((k) => lab("skills", k)), ...c.domains.map((k) => lab("domains", k)), ...c.formats.map((k) => lab("format", k)), ...c.builds.map((k) => lab("builds", k)), lab("status", c.status), lab("level", c.level), ...c.credit.map((k) => lab("credit", k)), ...(c.regions || []).map((k) => lab("regions", k)), c.eligibility || ""].join(" ")],
          [2, `${c.summary} ${c.summary_zh || ""}`], [1, [c.credit_note, ...c.contribute, ...c.calls.map((k) => `${k.title} ${k.note || ""} ${k.note_zh || ""} ${k.reward || ""} ${k.reward_zh || ""}`), ...(c.events || []).map((e) => e.label), ...c.channels.map((k) => k.label)].join(" ")],
        ];
        const W = new Map(), F = new Map();   // word → best field weight; word → how often it appears
        fields.forEach(([w, text]) => words(text).forEach((x) => { if ((W.get(x) || 0) < w) W.set(x, w); F.set(x, (F.get(x) || 0) + 1); }));
        const raw = fields.map((f) => f[1]).join(" \u0001 ");
        const names = [norm(c.name), norm(c.name.replace(/\s*\([^)]*\)/g, "")), norm(short), ...(c.aliases || []).map(norm)].map((s) => s.replace(/[’']/g, "").trim()).filter(Boolean);
        return { c, W, F, keys: [...W.keys()], flat: norm(raw), raw, nameW: new Set(words(c.name)), names };
      });
      /* how many other entries mention this one by name or acronym ("HLE"): the original of a family outranks its
         namesakes when a query matches all their names equally */
      const rx = (s) => new RegExp("(^|[^A-Za-z0-9])" + s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "(?![A-Za-z0-9])");
      this.docs.forEach((d) => {
        const c = d.c, base = norm(c.name.replace(/\s*\([^)]*\)/g, "").trim()), short = (c.name.match(/\(([^)]+)\)/) || [])[1] || "";
        const acr = [short, ...(c.aliases || [])].filter((a) => /^[A-Z][A-Z0-9-]{2,}$/.test(a)).map(rx);
        const full = [base, ...(c.aliases || []).filter((a) => a.length >= 6).map(norm)].map(rx);
        d.refs = this.docs.filter((o) => o !== d && (acr.some((r) => r.test(o.raw)) || full.some((r) => r.test(o.flat)))).length;
      });
      return this;
    },

    /* returns { results: [{ c, score, hits: [field words] }], mode: "all" | "any" | "none", terms } */
    query(q) {
      q = String(q || "").trim(); if (!q) return { results: this.docs.map((d) => ({ c: d.c, score: 0, hits: [] })), mode: "none", terms: [] };
      const phrases = [...q.matchAll(/"([^"]+)"/g)].map((m) => norm(m[1]));
      const whole = norm(q.replace(/"/g, "")).replace(/[’']/g, "").trim();
      /* CJK: a run of 2+ characters is searched as its bigrams (single characters match too much); a lone character stays */
      const multiCjk = /[㐀-鿿]{2,}/.test(q);
      const terms = [...new Set(words(q.replace(/"[^"]*"/g, " ")))].filter((t) => (/^[㐀-鿿]$/.test(t) ? !multiCjk : t.length > 1 || /[㐀-鿿$]/.test(t)));
      /* a known CJK word (中文, 带薪 …) is one term with its synonyms, not separate bigrams */
      for (const k of Object.keys(SYN)) if (/[㐀-鿿]/.test(k) && q.includes(k)) {
        const kw = words(k); for (let i = terms.length - 1; i >= 0; i--) if (kw.includes(terms[i]) && terms[i] !== k) terms.splice(i, 1);
        if (!terms.includes(k)) terms.push(k); }
      /* each term: itself + synonyms; a synonym with a space is a phrase that must appear as written; split pieces under 3 letters are dropped */
      const groups = terms.map((t) => [t, ...(SYN[t] || []).flatMap((x) => (/\s/.test(x) ? [norm(x)] : words(x).filter((w) => w.length > 2 || w === x)))]);
      /* generic words (ai, llm, model, open …) rank results but are not required, unless they are all the query has */
      const opt = groups.map((g) => OPTIONAL.has(g[0])); const allOpt = opt.every(Boolean);
      const need = allOpt ? groups.length : opt.filter((o) => !o).length;
      const scoreTerm = (d, alts) => {
        let best = 0, hit = null;
        for (const [i, a] of alts.entries()) {
          const damp = i === 0 ? 1 : .8;           // a synonym counts a bit less than the word typed
          if (/\s/.test(a)) { if (d.flat.includes(a) && 6 * damp > best) { best = 6 * damp; hit = a; } continue; }
          const ex = d.W.get(a); if (ex) { if (ex * damp > best) { best = ex * damp; hit = a; } continue; }
          for (const k of d.keys) {
            const w = d.W.get(k);
            if (a.length >= 2 && k.startsWith(a) && k.length - a.length <= 4) { if (w * .7 * damp > best) { best = w * .7 * damp; hit = k; } }
            else if (a.length >= 5 && w * .4 * damp > best && oneEdit(a, k)) { best = w * .4 * damp; hit = k; }
          }
        }
        /* breadth: the word and its synonyms appearing often in the entry add up to 1.8 points, so a project that is about
           the topic outranks one that only carries the label */
        let breadth = 0;
        if (best > 0) { let n = 0; for (const a of alts) if (!/\s/.test(a)) n += Math.min(3, d.F.get(a) || 0); breadth = Math.min(1.8, n * .3); }
        return { best, hit, breadth };
      };
      const yearsOld = (c) => { const s = c.started || c._start; return s ? Math.max(0, (Date.now() - new Date(s.length === 4 ? s + "-07-01" : s.length === 7 ? s + "-15" : s)) / 3156e7) : 0; };
      const scored = this.docs.map((d) => {
        if (phrases.some((p) => !d.flat.includes(p))) return null;
        let total = phrases.length * 8, wide = 0, matched = 0; const hits = [];
        groups.forEach((g, i) => { const { best, hit, breadth } = scoreTerm(d, g); if (best > 0) { if (allOpt || !opt[i]) matched++; total += best; wide += breadth; hits.push(hit); } });
        /* the query is the name (or a short name or alias): first. Every required word in the name: names tie, so how
           often the entry is wordy no longer counts; the lift grows with mentions by other entries and with age,
           so the original of a family of namesakes comes first */
        if (whole && d.names.includes(whole)) total += 20;
        const inName = (g) => g.some((a) => (/\s/.test(a) ? d.names[0].includes(a) : d.nameW.has(a) || [...d.nameW].some((k) => k.startsWith(a) && k.length - a.length <= 4)));
        if (groups.length && groups.every((g, i) => (!allOpt && opt[i]) || inName(g))) total += 3 + Math.min(3, Math.log2(1 + d.refs)) + Math.min(3, 1.5 * yearsOld(d.c));
        else total += wide;
        return { c: d.c, score: total, matched, hits };
      }).filter(Boolean);
      let results = scored.filter((r) => r.matched === need && (need || phrases.length)), mode = "all";
      if (!results.length && need > 1) { results = scored.filter((r) => r.matched > 0); mode = "any"; }
      results.sort((a, b) => b.matched - a.matched || b.score - a.score || a.c.name.localeCompare(b.c.name));
      return { results, mode: results.length ? mode : "none", terms };
    },
  };
  Search.words = words; Search.oneEdit = oneEdit;
  window.Search = Search;
})();
