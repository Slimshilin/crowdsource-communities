/* Data access. The only file that knows where the data comes from: today a static JSON file,
   later the API in api/openapi.yaml. Everything else calls Store.load() and reads Store.* */
(function () {
  const SOURCE = "data/communities.json";   // swap for "/v1/communities" when the API exists

  const Store = {
    meta: null, vocab: null, all: [], byId: new Map(), today: null,

    async load() {
      /* data/data.js (window.DATA, written by scripts/build_data_js.py) lets the page open from disk; else fetch the JSON */
      const pre = window.DATA && window.DATA.communities;
      let data = pre;
      if (!data) { const res = await fetch(SOURCE, { cache: "no-cache" }); if (!res.ok) throw new Error(`Could not load ${SOURCE} (${res.status})`); data = await res.json(); }
      this.meta = data.meta; this.vocab = data.vocab;
      /* deadlines count from the reader's today; ?today=2027-01-05 in the address shows the list as of another day */
      const forced = new URLSearchParams(location.search).get("today");
      const now = forced && /^\d{4}-\d{2}-\d{2}$/.test(forced) ? new Date(forced + "T12:00:00") : new Date();
      this.today = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12);
      this.checkedOn = data.meta.updated;
      this.all = data.communities.map((c) => this.derive(c));
      this.opps = this.all.flatMap((c) => this.oppsOf(c));
      this.byId = new Map(this.all.map((c) => [c.id, c]));
      /* review queues written by scripts/discover.py; optional, the site works without them */
      const opt = async (u, d) => { try { const r = await fetch(u, { cache: "no-cache" }); return r.ok ? await r.json() : d; } catch { return d; } };
      if (pre) { this.leads = window.DATA.leads; this.watch = window.DATA.watch; }
      else [this.leads, this.watch] = await Promise.all([opt("data/leads.json", { runs: [], leads: [] }), opt("data/watch.json", { runs: [], changes: [] })]);
      return this;
    },

    /* computed fields, kept apart from the stored record (prefixed with _) */
    derive(c) {
      const calls = (c.calls || []).map((k) => ({ ...k, _state: this.callState(k) }));
      const firstKnown = c.started || [...(c.events || []).map((e) => e.date), ...calls.map((k) => k.opens || k.closes)].filter(Boolean).sort()[0] || null;
      const rule = this.statusRule(c, calls), status = rule.s;
      return { ...c, calls, status, _rule: rule.r, _stored: c.status, _start: firstKnown, _startKnown: !!c.started, _accepting: status === "open" || status === "rolling" };
    },

    /* The stored status is what was true on the day the entry was checked. Calls with dates move it on by themselves:
       a dated call that is open makes the community "open"; once the last one closes, a program that runs in rounds is
       "between rounds" and a one-off is "closed". Rolling, by-invitation and unclear entries keep their stored status. */
    statusOf(c, calls) { return this.statusRule(c, calls).s; },
    /* the same rules, also saying which one decided (shown as a ladder on the About page) */
    statusRule(c, calls) {
      const st = (s) => calls.some((k) => k._state === s);
      if (st("open")) return { s: "open", r: 1 };
      if (c.status === "rolling" || c.status === "invite" || c.status === "check") return { s: c.status, r: 2 };
      if (st("check") && !st("upcoming") && !st("rolling")) return { s: "check", r: 2 };
      if (st("upcoming")) return { s: "upcoming", r: 3 };
      if (st("rolling")) return { s: "open", r: 4 };
      if ((c.status === "open" || c.status === "upcoming") && !calls.length) return { s: c.status, r: 2 };
      if (c.recurring) return { s: "between", r: 5 };
      return { s: "closed", r: 6 };
    },

    /* One opportunity per call, plus a standing "any time" one for communities that take contributions without a call.
       state: open (dated, accepting) · rolling (a call with no deadline) · anytime · upcoming · check (not confirmed) · closed */
    oppsOf(c) {
      const out = c.calls.map((k, i) => ({ id: `${c.id}~${i}`, c, k, i, format: k.format || c.formats[0], state: k._state, closes: k.closes, opens: k.opens }));
      const live = out.some((o) => o.state === "open" || o.state === "rolling");
      if (c.status === "rolling" && !live) out.push({ id: `${c.id}~any`, c, k: null, i: -1, format: c.formats[0], state: "anytime", closes: null, opens: null });
      return out;
    },
    oppById(id) { return this.opps.find((o) => o.id === id) || null; },

    /* a call that rests on a secondary source or an unreadable page is "check" until its dates pass: listed, never counted as open */
    callState(k) {
      if (k.confirmed === false && !(k.closes && parseDate(k.closes, true) < this.today)) return "check";
      if (!k.closes) return k.opens && parseDate(k.opens) > this.today ? "upcoming" : "rolling";   // opens later, deadline not published yet
      const end = parseDate(k.closes, true);
      if (end < this.today) return "closed";
      if (k.opens && parseDate(k.opens) > this.today) return "upcoming";
      return "open";
    },

    /* skills and topics are plain lists in the data; their Chinese names live here */
    ZH: {
      skills: { "ML research": "机器学习研究", "Software engineering": "软件工程", "Data engineering": "数据工程", "Subject expertise": "学科专长", "Mathematics": "数学",
        "Question writing": "出题", "Annotation & review": "标注与审核", "Translation": "翻译", "Voice recording": "录音", "Evaluation design": "评测设计",
        "Environment building": "环境构建", "Community organizing": "社区组织", "Systems programming": "系统编程", "Robotics": "机器人" },
      domains: { "General": "通用", "Math": "数学", "Science": "科学", "Code & agents": "代码与智能体", "Multilingual": "多语言", "Speech": "语音", "Safety": "安全",
        "Social good": "公益", "Vision & multimodal": "视觉与多模态", "Reasoning": "推理", "Systems & inference": "系统与推理引擎", "Robotics": "机器人" },
    },
    label(group, key) {
      const v = this.vocab[group] && !Array.isArray(this.vocab[group]) && this.vocab[group][key];
      if (v) return v;
      const zh = this.ZH[group] && this.ZH[group][key];
      return { en: key, zh: zh || key };
    },
  };

  /* "2024", "2024-06", "2024-06-15" → Date. end=true gives the last day of the period. */
  function parseDate(s, end) {
    if (!s) return null;
    const [y, m, d] = s.split("-").map(Number);
    if (d) return new Date(y, m - 1, d, 12);
    if (m) return end ? new Date(y, m, 0, 12) : new Date(y, m - 1, 1, 12);
    return end ? new Date(y, 11, 31, 12) : new Date(y, 0, 1, 12);
  }

  Store.parseDate = parseDate;
  window.Store = Store;
})();
