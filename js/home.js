/* Home: the public front page. Headline and one search, a few numbers that open lists and one call worth a look;
   then where to start for who you are, what closes soon, and collections. The formats-to-credit chart lives on About. */
(function () {
  const A = window.App;
  const { $, $$, esc, T, L, ico } = A;
  const live = (o) => o.state === "open" || o.state === "rolling" || o.state === "anytime";
  const byDue = (a, b) => (a.closes || "9999").localeCompare(b.closes || "9999") || a.c.name.localeCompare(b.c.name);
  const oppLink = (o) => `#/opps?o=${encodeURIComponent(o.id)}`;
  const isCo = (o) => o.c.host === "company";
  const OPEN_Q = "w=soon,open,nodeadline,anytime&h=community";

  A.pages.home = {
    spot: 0,
    render(el) {
      const all = Store.all, O = Store.opps, openC = O.filter(live).filter((o) => !isCo(o));
      const soon = O.filter((o) => o.state === "open" && o.closes && A.dayDiff(o.closes) <= 14 && !isCo(o)).sort(byDue);
      const has = (o, ks) => o.c.credit.some((k) => ks.includes(k));
      const seen = new Set();
      this.spots = O.filter((o) => o.state === "open" && o.k && o.k.reward && !isCo(o) && o.c.credit.some((x) => ["paid", "prize", "coauthor"].includes(x)) && A.dayDiff(o.closes) <= 60)
        .sort(byDue).filter((o) => !seen.has(o.c.id) && seen.add(o.c.id)).slice(0, 8);
      if (this.spot >= this.spots.length) this.spot = 0;
      const SUGG = ["Last Exam", "hackathon", "co-author", "paid", "RL environments", "SGLang", "中文"];
      const stat = (n, l, href) => `<a class="hstat" href="${href}"><b class="tnum">${n}</b><span>${l}</span></a>`;
      const soonCard = (o) => { const d = A.dayDiff(o.closes);
        return `<a class="panel scard" href="${oppLink(o)}"><div class="sct">${A.formatTag(o.format)}</div>
          <b class="scn">${esc(o.k.title)}</b><span class="scw">${esc(o.c.name)}</span>
          <div class="scf">${o.k.reward ? `<span class="scr">${esc(A.rw(o.k))}</span>` : "<span></span>"}<span class="scd ${d <= 7 ? "hot" : ""}"><b class="tnum">${d <= 0 ? T("today", "今天") : d}</b>${d > 0 ? ` ${T(d === 1 ? "day" : "days", "天")}` : ""}</span></div></a>`; };

      const n = (f) => openC.filter(f).length;
      const PATHS = [
        { k: "new", ico: "sprout", t: T("Student or new to AI", "学生或 AI 新手"), b: T("Crowd tasks, first issues, courses, hackathons and mentored programs.", "轻量众包、入门 issue、课程、黑客松和有导师的项目。"), q: `lv=beginner&${OPEN_Q}`, c: n((o) => o.c.level === "beginner") },
        { k: "expert", ico: "cap", t: T("Domain expert", "领域专家"), b: T("Hard tasks for “Last Exam” benchmarks and paid expert work.", "为 “Last Exam” 类 benchmark 出难题，或接有偿专家任务。"), q: `f=task_call,bounty&lv=expert&${OPEN_Q}`, c: n((o) => ["task_call", "bounty"].includes(o.format) && o.c.level === "expert") },
        { k: "eng", ico: "code", t: T("I write code", "我写代码"), b: T("Open-source engines and tools, competitions and hackathons.", "开源引擎和工具、竞赛和黑客松。"), q: `f=open_source,competition,hackathon&${OPEN_Q}`, c: n((o) => ["open_source", "competition", "hackathon"].includes(o.format)) },
        { k: "res", ico: "flask", t: T("Research experience", "积累研究经验"), b: T("Fellowships, cohort programs and open research groups.", "Fellowship、项目班和开放研究社区。"), q: `f=program,research_group&${OPEN_Q}`, c: n((o) => ["program", "research_group"].includes(o.format)) },
      ];
      const sv = (d) => `<svg viewBox="0 0 16 16" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
      const PI = { sprout: sv('<path d="M8 14V8M8 8C8 5 6 3.5 3 3.5 3 6.5 5 8 8 8zM8 9.5c0-2.5 1.6-4 4.5-4 0 2.8-1.7 4-4.5 4z"/>'), cap: sv('<path d="M1.5 6 8 3l6.5 3L8 9zM4 7.3v3.4c1 1 2.4 1.5 4 1.5s3-.5 4-1.5V7.3M14.5 6v4"/>'),
        code: sv('<path d="M5.5 4.5 2 8l3.5 3.5M10.5 4.5 14 8l-3.5 3.5M9 3 7 13"/>'), flask: sv('<path d="M6 2h4M6.7 2v4L3 12.6a1 1 0 0 0 .9 1.4h8.2a1 1 0 0 0 .9-1.4L9.3 6V2M4.6 10h6.8"/>') };
      const qn = (q) => Search.query(q).results.length;
      const COLL = [
        { q: "q=" + encodeURIComponent('"last exam"'), n: () => qn('"last exam"'), t: T("The “Last Exam” family", "“Last Exam” 系列") },
        { q: "q=harbor", n: () => qn("harbor"), t: T("Harbor and Terminal-Bench", "Harbor 与 Terminal-Bench") },
        { q: "q=inference%20engine&fm=open_source", n: () => all.filter((c) => c.formats.includes("open_source") && Search.query("inference engine").results.some((r) => r.c.id === c.id)).length, t: T("Inference and training engines", "推理与训练引擎") },
        { q: "bd=environment", n: () => all.filter((c) => c.builds.includes("environment")).length, t: T("RL environments", "RL environment") },
        { q: "dm=Speech,Multilingual", n: () => all.filter((c) => c.domains.some((d) => d === "Speech" || d === "Multilingual")).length, t: T("Languages and speech", "语言与语音") },
        { q: "fm=program&dm=Safety", n: () => all.filter((c) => c.formats.includes("program") && c.domains.includes("Safety")).length, t: T("AI safety programs", "AI 安全项目") },
        { q: "rg=China", n: () => all.filter((c) => (c.regions || []).includes("China")).length, t: T("Communities in China", "国内社区") },
        { q: "dm=Science", n: () => all.filter((c) => c.domains.includes("Science")).length, t: T("Science and medicine", "科学与医学") },
      ];
      const coN = O.filter((o) => isCo(o) && (o.state === "open" || o.state === "upcoming")).length;

      el.innerHTML = `<section class="hhero">
          <div class="hl">
            <div class="eyebrow"><span class="dotlive"></span>${T(`Updated ${A.fmtDate(Store.checkedOn)} · deadlines counted from today`, `更新于 ${A.fmtDate(Store.checkedOn)} · 截止日期按今天计算`)}</div>
            <h1>${T("Find a way to help build <span class=\"grad\">open AI</span>", "找到参与<span class=\"grad\">开放 AI</span>的方式")}</h1>
            <p class="lede">${T("Benchmarks that want your hardest questions, open-source projects that take pull requests, competitions, fellowships and grants. Each one says what you do, what you get and when it closes.",
              "需要你出难题的 benchmark、接受 pull request 的开源项目、竞赛、fellowship 和资助。每一项都写明你要做什么、能得到什么、何时截止。")}</p>
            <form class="bigsearch" id="hsearch" role="search">${ico("search", 19)}<input id="hq" type="search" autocomplete="off" placeholder="${T("Search: “last exam”, “hackathon”, “paid math”…", "搜索：“last exam”、“黑客松”、“paid math”……")}" aria-label="${T("Search", "搜索")}">
              <button class="btn primary" type="submit">${T("Search", "搜索")}</button></form>
            <div class="sugg">${SUGG.map((s) => `<button class="chip" data-s="${esc(s)}">${esc(s)}</button>`).join("")}</div>
            <div class="hstats">${stat(openC.length, T("open today", "今天开放"), `#/opps?${OPEN_Q}`)}${stat(soon.length, T("close within 14 days", "14 天内截止"), "#/opps?w=soon&h=community")}
              ${stat(n((o) => has(o, ["coauthor"])), T("give co-authorship", "给论文署名"), `#/opps?cr=coauthor&${OPEN_Q}`)}${stat(n((o) => has(o, ["paid", "prize"])), T("pay or give prizes", "有报酬或奖金"), `#/opps?cr=paid,prize&${OPEN_Q}`)}</div>
          </div>
          <div class="spot panel" id="spot"></div>
        </section>

        <section class="hsec hpaths"><div class="sech"><h2>${T("Start from who you are", "从你的身份出发")}</h2><a href="#/about?s=formats">${T("How the eleven formats differ", "十一种参与方式的区别")} →</a></div>
          <div class="paths">${PATHS.map((p) => `<a class="panel path" href="#/opps?${encodeURI(p.q)}" data-path="${p.k}"><span class="pi pi-${p.k}" aria-hidden="true">${PI[p.ico]}</span><span class="ptx"><b>${p.t}</b><span>${p.b}</span></span><span class="pc">${T(`${p.c} open now`, `${p.c} 个正在开放`)} →</span></a>`).join("")}
            <a class="panel path alt" href="#/match"><span class="pi pi-match" aria-hidden="true">${ico("match", 18)}</span><span class="ptx"><b>${T("Rank them for me", "帮我排序")}</b><span>${T("Describe your skills and time; every community gets a score you can read.", "描述你的技能和时间，每个社区都会得到一个可解释的分数。")}</span></span><span class="pc">${T("Find a match", "去匹配")} →</span></a>
            <a class="panel path alt" href="#/organizers"><span class="pi pi-org" aria-hidden="true">${ico("plus", 18)}</span><span class="ptx"><b>${T("I run a community", "我在组织社区")}</b><span>${T("List your benchmark, competition or program so contributors can find it.", "提交你的 benchmark、竞赛或项目，让贡献者找到你。")}</span></span><span class="pc">${T("List a community", "提交社区")} →</span></a></div></section>

        <section class="hsec"><div class="sech"><h2>${T("Closing soon", "即将截止")}<span class="n">${soon.length}</span></h2><a href="#/timeline">${T("Next 12 weeks on the timeline", "时间线上的未来 12 周")} →</a><a href="#/opps?w=soon&h=community">${T("All of them", "查看全部")} →</a></div>
          ${soon.length ? `<div class="scards">${soon.slice(0, 5).map(soonCard).join("")}</div>` : `<div class="empty">${T("Nothing closes in the next 14 days.", "未来 14 天没有截止的征集。")}</div>`}</section>

        <section class="hsec"><h2>${T("Collections", "专题")}</h2>
          <div class="colls sm">${COLL.map((k) => { const n = k.n(); return n ? `<a class="coll" href="#/directory?${k.q}"><b>${k.t}</b><i>${T(`${n} communities`, `${n} 个社区`)} →</i></a>` : ""; }).join("")}</div></section>
        <footer class="hfoot"><span>${T(`${all.length} communities · ${O.length} opportunities · every entry says when it was checked`, `${all.length} 个社区 · ${O.length} 个机会 · 每个条目都注明核实时间`)}</span>
          ${coN ? `<a href="#/opps?h=company">${T(`Company hackathons (${coN})`, `公司黑客松（${coN}）`)}</a>` : ""}<a href="#/about">${T("Sources and terms", "来源与术语")}</a><a href="#/organizers">${T("List a community", "提交社区")}</a><a href="#/changes">${T("What changed", "更新内容")}</a></footer>`;

      const go = (q) => { location.hash = `#/opps?q=${encodeURIComponent(q)}`; };
      $("#hsearch", el).onsubmit = (e) => { e.preventDefault(); const q = $("#hq", el).value.trim(); q ? go(q) : (location.hash = "#/opps"); };
      $$(".sugg .chip", el).forEach((b) => (b.onclick = () => go(b.dataset.s)));
      this.drawSpot();
    },

    drawSpot(dir) {
      const host = $("#spot"); if (!host) return;
      const o = this.spots[this.spot];
      if (!o) { host.innerHTML = `<div class="empty">${T("No dated call with a stated reward is open right now.", "目前没有写明回报的限期征集。")}</div>`; return; }
      const c = o.c, k = o.k, d = A.dayDiff(o.closes);
      host.innerHTML = `<div class="sph"><span class="spl">${T("Worth a look", "值得一看")} · ${this.spot + 1} / ${this.spots.length}</span>
          <button class="ibtn" id="spPrev" aria-label="${T("Previous", "上一个")}">${ico("chevl", 14)}</button><button class="ibtn" id="spNext" aria-label="${T("Next", "下一个")}">${ico("chev", 14)}</button></div>
        <div class="spb${dir ? " in-" + dir : ""}"><div class="spt">${A.formatTag(o.format, true)}</div>
          <div class="sptop"><div><h3>${esc(k.title)}</h3><div class="spwho">${esc(c.name)}</div></div>
            <div class="cd ${d <= 7 ? "hot" : d <= 14 ? "warm" : ""}"><b class="tnum">${d <= 0 ? T("Today", "今天") : d}</b>${d > 0 ? `<small>${T(d === 1 ? "day left" : "days left", "天")}</small>` : ""}</div></div>
          <div class="sprw">${esc(A.rw(k))}</div>
          <p class="spn">${esc(A.nt ? A.nt(k) : k.note || "")}</p>
          <div class="spa"><a class="btn primary" href="${oppLink(o)}">${T("Details", "详情")}</a><a class="btn" href="${esc(k.url)}" target="_blank" rel="noopener">${T("Open the call page", "打开征集页面")} ${ico("ext", 13)}</a></div></div>`;
      const mv = (s) => { this.spot = (this.spot + s + this.spots.length) % this.spots.length; this.drawSpot(s > 0 ? "r" : "l"); };
      $("#spPrev").onclick = () => mv(-1); $("#spNext").onclick = () => mv(1);
    },
  };

  /* formats on the left, what you get on the right; a band per pair, as wide as the number of open opportunities */
  A.formatFlow = function (host) {
    if (!host || !host.offsetParent) return;
    const openC = Store.opps.filter(live).filter((o) => !isCo(o));
    const W = Math.max(420, host.clientWidth), CR = Object.keys(Store.vocab.credit).filter((k) => k !== "none");
    const fs = A.FORMATS().map((f) => ({ f, n: openC.filter((o) => o.format === f).length })).filter((x) => x.n);
    const pairs = []; fs.forEach(({ f }) => CR.forEach((k) => { const n = openC.filter((o) => o.format === f && o.c.credit.includes(k)).length; if (n) pairs.push({ f, k, n }); }));
    const sumF = (f) => pairs.filter((p) => p.f === f).reduce((s, p) => s + p.n, 0), sumK = (k) => pairs.filter((p) => p.k === k).reduce((s, p) => s + p.n, 0);
    const total = pairs.reduce((s, p) => s + p.n, 0) || 1, GAP = 6, H = 340, LW = Math.min(230, W * .36), RW = 128, x0 = LW, x1 = W - RW;
    const scale = (H - GAP * (fs.length - 1)) / total, scaleR = (H - GAP * (CR.length - 1)) / total;
    let y = 0; const ly = {}; fs.forEach(({ f }) => { ly[f] = { y, h: sumF(f) * scale, off: 0 }; y += sumF(f) * scale + GAP; });
    y = 0; const ry = {}; CR.forEach((k) => { const h = sumK(k) * scaleR; ry[k] = { y, h, off: 0 }; y += h + (h ? GAP : 0); });
    let out = "";
    pairs.forEach((p, idx) => {
      const a = ly[p.f], b = ry[p.k], h1 = p.n * scale, h2 = p.n * scaleR;
      const ya = a.y + a.off + h1 / 2, yb = b.y + b.off + h2 / 2; a.off += h1; b.off += h2;
      const mx = (x0 + x1) / 2;
      out += `<path class="fl" style="--d:${Math.min(idx * 18, 360)}ms" data-f="${p.f}" data-k="${p.k}" data-n="${p.n}" d="M${x0},${ya} C${mx},${ya} ${mx},${yb} ${x1},${yb}" stroke="var(--cr-${p.k})" stroke-width="${Math.max(1.5, (h1 + h2) / 2)}" fill="none" opacity=".55"/>`;
    });
    fs.forEach(({ f, n }) => { const a = ly[f]; out += `<g class="flnode" data-fn="${f}" data-n="${n}"><rect x="${x0 - 6}" y="${a.y}" width="6" height="${Math.max(2, a.h)}" rx="2" fill="var(--accent-fill)"/><a href="#/opps?f=${f}&${OPEN_Q}"><text class="fln" x="${x0 - 12}" y="${a.y + a.h / 2 + 4}" text-anchor="end" font-size="12.5" style="fill:var(--ink-2)">${esc(L("format", f))} · ${n}</text></a></g>`; });
    CR.forEach((k) => { const b = ry[k]; if (!b.h) return; const n = openC.filter((o) => o.c.credit.includes(k)).length;
      out += `<g class="flnode" data-kn="${k}" data-n="${n}"><rect x="${x1}" y="${b.y}" width="6" height="${Math.max(2, b.h)}" rx="2" fill="var(--cr-${k})"/><a href="#/opps?cr=${k}&${OPEN_Q}"><text class="fln" x="${x1 + 12}" y="${b.y + b.h / 2 + 4}" font-size="12.5" style="fill:var(--ink-2)">${esc(L("credit", k))}</text></a></g>`; });
    host.innerHTML = `<svg width="${W}" height="${H + 4}" viewBox="0 -2 ${W} ${H + 4}" role="img" aria-label="${T("Formats and what they give back", "参与方式与回报")}">${out}</svg>
      <p class="chint">${T("An opportunity can give more than one kind of credit, so it can feed more than one band. Hover a label or band; click to open those rows.", "一个机会可能提供多种回报，所以可能出现在多条线上。悬停标签或连线，点击可打开对应的行。")}</p>`;
    const svg = $("svg", host);
    svg.onpointermove = (e) => {
      const p = e.target.closest(".fl"), nd = e.target.closest(".flnode");
      if (p) {
        $$(".fl", svg).forEach((x) => { x.classList.toggle("dim", x !== p); x.classList.toggle("lit", x === p); });
        return A.showTip(`<b>${esc(L("format", p.dataset.f))} → ${esc(L("credit", p.dataset.k))}</b><br>${T(`${p.dataset.n} open opportunities`, `${p.dataset.n} 个开放的机会`)}<br><span class="muted">${T("Click to open them", "点击打开")}</span>`, e);
      }
      if (nd) {
        const fn = nd.dataset.fn, kn = nd.dataset.kn;
        $$(".fl", svg).forEach((x) => { const hit = fn ? x.dataset.f === fn : x.dataset.k === kn; x.classList.toggle("dim", !hit); x.classList.toggle("lit", hit); });
        return A.showTip(`<b>${esc(fn ? L("format", fn) : L("credit", kn))}</b><br>${T(`${nd.dataset.n} open opportunities`, `${nd.dataset.n} 个开放的机会`)}<br><span class="muted">${T("Click to open them", "点击打开")}</span>`, e);
      }
      $$(".fl", svg).forEach((x) => { x.classList.remove("dim", "lit"); }); A.hideTip();
    };
    svg.onpointerleave = () => { A.hideTip(); $$(".fl", svg).forEach((x) => x.classList.remove("dim", "lit")); };
    svg.onclick = (e) => { const p = e.target.closest(".fl"); if (p) location.hash = `#/opps?f=${p.dataset.f}&cr=${p.dataset.k}&${OPEN_Q}`; };
  };
  let rt = 0; addEventListener("resize", () => { if (A.current !== "about") return; clearTimeout(rt); rt = setTimeout(() => A.formatFlow($("#flowb")), 160); });

  A.TOURS.home = () => [
    { sel: "#hsearch", title: T("Search", "搜索"), body: T("Search names, topics, skills and credit at once. Typos and short forms like “HLE” or “RL” work. Press / on any page to search from anywhere.", "可同时搜索名称、领域、技能和回报，拼写错误和 “HLE”“RL” 这样的缩写也能识别。在任何页面按 / 即可搜索。") },
    { sel: ".hstats", title: T("Counts that open lists", "可以点开的数字"), body: T("Each number opens Opportunities with that filter on. Company events and calls that are not confirmed are not counted.", "每个数字都会打开已筛选好的参与机会页。公司活动和未确认的征集不计入。") },
    { sel: "#spot", title: T("Worth a look", "值得一看"), body: T("Open calls with a stated reward, closing soonest first. Use the arrows to page through them.", "写明回报、最快截止的开放征集。用箭头翻看。") },
    { sel: ".hpaths .paths", title: T("Start from who you are", "从你的身份出发"), body: T("Each card opens Opportunities filtered for that kind of contributor, with today's open count. “Rank them for me” scores every community against your profile.", "每张卡片都会打开为这类贡献者筛选好的参与机会页，并显示今天开放的数量。“帮我排序”会按你的资料给每个社区打分。") },
    { sel: ".scards", title: T("Closing soon", "即将截止"), body: T("Dated calls that close in the next 14 days. The timeline shows the next 12 weeks.", "未来 14 天内截止的限期征集。时间线显示未来 12 周。") },
  ];
})();
