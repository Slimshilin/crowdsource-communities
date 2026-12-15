/* Tabs, part 1: Home, Opportunities, Communities, Timeline, Table. Each S.tabs[key](el) builds the tab's board. */
(function () {
  "use strict";
  const { $, $$, esc, T, L, ico, statusTag, creditTag, formatTag, verifyLabel, fmtDate, shortDate, isoDay, dayDiff, dueText, rw, sum, nextCall, soon, shortDue, live, saved, starBtn, download, downloadIcs, startLink, dossier, openCommunity, STATUS_ORDER, FORMATS, FAMILIES, termTip, ls, toast } = S;
  const isCo = (o) => o.c.host === "company";
  const byDue = (a, b) => (a.closes || a.opens || "9999").localeCompare(b.closes || b.opens || "9999") || a.c.name.localeCompare(b.c.name);
  const OPEN_Q = "w=soon,open,nodeadline,anytime&h=community";
  const go = (tab, qs) => { location.hash = `#${tab}${qs ? "?" + qs : ""}`; };
  /* KPI items that open a list: KPI.strip draws .kp-si[data-i]; a click goes where the item's href says */
  const linkKpis = (host, items) => { host.classList.add("kp-links"); host.onclick = (e) => { const n = e.target.closest(".kp-si"); if (n && items[+n.dataset.i].href) location.hash = items[+n.dataset.i].href; }; };

  /* ================= Home ================= */
  const home = { spot: 0 };
  S.tabs.home = (el) => {
    const O = Store.opps, openC = O.filter(live).filter((o) => !isCo(o));
    const soonL = O.filter((o) => o.state === "open" && o.closes && dayDiff(o.closes) <= 14 && !isCo(o)).sort(byDue);
    const nextL = O.filter((o) => o.state === "open" && o.closes && !isCo(o)).sort(byDue);
    const has = (o, ks) => o.c.credit.some((k) => ks.includes(k)), n = (f) => openC.filter(f).length;
    const SUGG = ["Last Exam", "hackathon", "co-author", "paid", "RL environments", "SGLang", "中文"];
    /* one call worth a look: dated, open, with a stated reward that pays, prizes or gives co-authorship */
    const seen = new Set();
    home.spots = O.filter((o) => o.state === "open" && o.k && o.k.reward && !isCo(o) && has(o, ["paid", "prize", "coauthor"]) && dayDiff(o.closes) <= 60)
      .sort(byDue).filter((o) => !seen.has(o.c.id) && seen.add(o.c.id)).slice(0, 8);
    if (home.spot >= home.spots.length) home.spot = 0;
    const sv = (d) => `<svg viewBox="0 0 16 16" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
    const PI = { sprout: sv('<path d="M8 14V8M8 8C8 5 6 3.5 3 3.5 3 6.5 5 8 8 8zM8 9.5c0-2.5 1.6-4 4.5-4 0 2.8-1.7 4-4.5 4z"/>'), cap: sv('<path d="M1.5 6 8 3l6.5 3L8 9zM4 7.3v3.4c1 1 2.4 1.5 4 1.5s3-.5 4-1.5V7.3M14.5 6v4"/>'),
      code: sv('<path d="M5.5 4.5 2 8l3.5 3.5M10.5 4.5 14 8l-3.5 3.5M9 3 7 13"/>'), flask: sv('<path d="M6 2h4M6.7 2v4L3 12.6a1 1 0 0 0 .9 1.4h8.2a1 1 0 0 0 .9-1.4L9.3 6V2M4.6 10h6.8"/>') };
    const cnt = (k, f) => T(`${n(f)} open now`, `${n(f)} 个正在开放`);
    const PATHS = [
      { k: "new", ico: PI.sprout, t: T("Student or new to AI", "学生或 AI 新手"), b: T("Crowd tasks, first issues, courses, hackathons and mentored programs.", "轻量众包、入门 issue、课程、黑客松和有导师的项目。"), href: `opps?lv=beginner&${OPEN_Q}`, c: cnt("new", (o) => o.c.level === "beginner") },
      { k: "expert", ico: PI.cap, t: T("Domain expert", "领域专家"), b: T("Hard tasks for “Last Exam” benchmarks and paid expert work.", "为 “Last Exam” 类 benchmark 出难题，或接有偿专家任务。"), href: `opps?f=task_call,bounty&lv=expert&${OPEN_Q}`, c: cnt("expert", (o) => ["task_call", "bounty"].includes(o.format) && o.c.level === "expert") },
      { k: "eng", ico: PI.code, t: T("I write code", "我写代码"), b: T("Open-source engines and tools, competitions and hackathons.", "开源引擎和工具、竞赛和黑客松。"), href: `opps?f=open_source,competition,hackathon&${OPEN_Q}`, c: cnt("eng", (o) => ["open_source", "competition", "hackathon"].includes(o.format)) },
      { k: "res", ico: PI.flask, t: T("Research experience", "积累研究经验"), b: T("Fellowships, cohort programs and open research groups.", "Fellowship、项目班和开放研究社区。"), href: `opps?f=program,research_group&${OPEN_Q}`, c: cnt("res", (o) => ["program", "research_group"].includes(o.format)) }];
    const qn = (s) => Search.query(s).results.length, all = Store.all;
    const COLL = [
      { href: `opps?q=${encodeURIComponent('"last exam"')}`, n: qn('"last exam"'), t: T("The “Last Exam” family", "“Last Exam” 系列") },
      { href: "opps?q=harbor", n: qn("harbor"), t: T("Harbor and Terminal-Bench", "Harbor 与 Terminal-Bench") },
      { href: "opps?q=inference%20engine", n: qn("inference engine"), t: T("Inference and training engines", "推理与训练引擎") },
      { href: "opps?bd=environment", n: all.filter((c) => c.builds.includes("environment")).length, t: T("RL environments", "RL environment") },
      { href: "opps?dm=Speech,Multilingual", n: all.filter((c) => c.domains.some((d) => d === "Speech" || d === "Multilingual")).length, t: T("Languages and speech", "语言与语音") },
      { href: "opps?f=program&dm=Safety", n: all.filter((c) => c.formats.includes("program") && c.domains.includes("Safety")).length, t: T("AI safety programs", "AI 安全项目") },
      { href: "opps?rg=China", n: all.filter((c) => (c.regions || []).includes("China")).length, t: T("Communities in China", "国内社区") },
      { href: "opps?dm=Science", n: all.filter((c) => c.domains.includes("Science")).length, t: T("Science and medicine", "科学与医学") }];
    const card = (o) => { const d = dayDiff(o.closes);
      return `<a class="ccall" href="#opps?o=${encodeURIComponent(o.id)}"><div class="cc-top">${formatTag(o.format)}<span class="cd sm ${d <= 7 ? "hot" : ""}"><b class="tnum">${d <= 0 ? T("Today", "今天") : d}</b>${d > 0 ? `<small>${T(d === 1 ? "day" : "days", "天")}</small>` : ""}</span></div>
        <b class="cc-t">${esc(o.k.title)}</b><span class="cc-w">${esc(o.c.name)}</span>${o.k.reward ? `<span class="cc-r">${esc(rw(o.k))}</span>` : ""}<span class="cc-d">${T("Closes", "截止")} ${esc(shortDate(o.closes))}</span></a>`; };
    const show = soonL.length >= 4 ? soonL : nextL;

    el.insertAdjacentHTML("beforeend", `<section class="hero">
        <div class="hero-l"><div class="eyebrow"><i class="dot"></i>${T(`${openC.length} ways to take part today · checked to ${esc(S.fmtDate(Store.meta.updated))}`, `今天有 ${openC.length} 种参与方式 · 核实至 ${esc(S.fmtDate(Store.meta.updated))}`)}</div>
          <h1>${T("Help build <em>open AI</em>", "参与建设<em>开放 AI</em>")}</h1>
          <p class="lede">${T("Benchmarks that want your hardest questions, open-source projects that take pull requests, competitions, fellowships and grants. Each one says what you do, what you get and when it closes.",
            "需要你出难题的 benchmark、接受 pull request 的开源项目、竞赛、fellowship 和资助。每一项都写明你要做什么、能得到什么、何时截止。")}</p>
          <form class="bigsearch" id="hsearch" role="search">${ico("search", 18)}<input id="hq" type="search" autocomplete="off" placeholder="${esc(T("Try “last exam” or “paid”", "试试 last exam 或 带薪"))}" aria-label="${esc(T("Search", "搜索"))}">
            <button class="btn primary" type="submit">${T("Search", "搜索")}</button></form>
          <div class="sugg">${SUGG.map((s) => `<button type="button" class="chip" data-s="${esc(s)}">${esc(s)}</button>`).join("")}</div>
          <div class="hero-acts"><a class="btn primary lg" href="#opps">${T("Browse opportunities", "浏览参与机会")}</a><a class="btn lg" href="#match">${ico("match", 15)} ${T("Find a match for me", "帮我匹配")}</a></div></div>
        <div class="hero-r"><div class="hero-card" id="spot"></div></div></section>
      <section class="hsec"><div id="hkpi"></div></section>
      <section class="hsec" id="paths"><div class="hs-h"><h2>${T("Start from who you are", "从你的身份出发")}</h2><a href="#about">${T("How the eleven formats differ", "十一种参与方式的区别")} →</a></div>
        <div class="paths">${PATHS.map((p) => `<a class="path pi-${p.k}" href="#${encodeURI(p.href)}"><span class="pi">${p.ico}</span><span class="ptx"><b>${p.t}</b><span>${p.b}</span></span><span class="pc">${p.c} →</span></a>`).join("")}</div></section>
      <section class="hsec" id="soon"><div class="hs-h"><h2>${soonL.length >= 4 ? T("Closing in the next two weeks", "未来两周截止") : T("Next deadlines", "最近的截止日期")}<span class="n">${show.length}</span></h2><a href="#timeline">${T("The next 12 weeks", "未来 12 周")} →</a></div>
        <div class="ccalls">${show.slice(0, 8).map(card).join("")}</div></section>
      <section class="hsec" id="how"><div class="hs-h"><h2>${T("How it works", "怎么参与")}</h2></div>
        <div class="steps3"><div class="st3"><i>1</i><b>${T("Find", "找到")}</b><span>${T("Search, or browse by how you want to take part. Every filter says how many it leaves; Find a match ranks them for your skills.", "搜索，或按参与方式浏览。每个筛选都显示剩下多少；“匹配”会按你的技能排序。")}</span></div>
          <div class="st3"><i>2</i><b>${T("Check", "核对")}</b><span>${T("Every entry says what you do, what you get, and when and how it was checked. Open the call page before you plan around a date.", "每个条目都写明你要做什么、能得到什么，以及何时、如何核实。安排时间前请先打开征集页面。")}</span></div>
          <div class="st3"><i>3</i><b>${T("Take part", "参与")}</b><span>${T("Follow the steps in the entry. Star it to keep it, or add its deadline to your calendar.", "按条目里的步骤参与。点星标收藏，或把截止日期加入日历。")}</span></div></div></section>
      <section class="hsec cta"><div><h2>${T("Run a benchmark, dataset or program that takes outside contributors?", "你在组织接受外部贡献的 benchmark、数据集或项目吗？")}</h2>
          <p>${T("List it with what contributors do, what they get and when it closes. A maintainer checks it against your official page.", "写明贡献者做什么、得到什么、何时截止，提交即可。维护者会对照官方页面核实。")}</p></div>
        <div class="btns"><a class="btn primary lg" href="#organizers">${T("List your community", "提交你的社区")}</a><a class="btn lg" href="#about">${T("How entries are checked", "条目如何核实")}</a></div></section>
      <section class="hsec" id="colls"><div class="hs-h"><h2>${T("Collections", "专题")}</h2><a href="#opps?h=company">${T(`Company hackathons (${O.filter((o) => isCo(o) && (o.state === "open" || o.state === "upcoming")).length})`, `公司黑客松（${O.filter((o) => isCo(o) && (o.state === "open" || o.state === "upcoming")).length}）`)} →</a></div>
        <div class="colls">${COLL.filter((k) => k.n).map((k) => `<a class="coll" href="#${k.href}"><b>${k.t}</b><span>${T(`${k.n} communities`, `${k.n} 个社区`)} →</span></a>`).join("")}</div></section>`);

    const kp = [
      { label: ["Open today", "今天开放"], value: openC.length, kind: "count", href: `opps?${OPEN_Q}`, note: ["calls and open projects", "征集和开放项目"] },
      { label: ["Close within 14 days", "14 天内截止"], value: soonL.length, kind: "count", href: "opps?w=soon&h=community", note: ["dated calls", "限期征集"] },
      { label: ["Give co-authorship", "给论文署名"], value: n((o) => has(o, ["coauthor"])), kind: "count", href: `opps?cr=coauthor&${OPEN_Q}`, note: ["open today", "今天开放"] },
      { label: ["Pay or give prizes", "有报酬或奖金"], value: n((o) => has(o, ["paid", "prize"])), kind: "count", href: `opps?cr=paid,prize&${OPEN_Q}`, note: ["open today", "今天开放"] },
      { label: ["Communities listed", "收录的社区"], value: all.length, kind: "count", href: "directory", note: [`${all.filter((c) => c.verify === "checked").length} checked on an official page`, `${all.filter((c) => c.verify === "checked").length} 个在官方页面核实`] }];
    KPI.strip($("#hkpi", el), { items: kp, quiet: true, t: Page.t }); linkKpis($("#hkpi", el), kp);
    const q = (s) => go("opps", "q=" + encodeURIComponent(s));
    $("#hsearch", el).onsubmit = (e) => { e.preventDefault(); const v = $("#hq", el).value.trim(); v ? q(v) : go("opps"); };
    $$(".sugg .chip", el).forEach((b) => (b.onclick = () => q(b.dataset.s)));
    const p2 = $("#spot", el);
    const drawSpot = () => { const o = home.spots[home.spot];
      if (!o) { p2.innerHTML = `<p class="muted">${T("No dated call with a stated reward is open right now.", "目前没有写明回报的限期征集。")}</p>`; return; }
      const d = dayDiff(o.closes);
      p2.innerHTML = `<div class="spot"><div class="sph"><span class="spl">${T("Worth a look", "值得一看")}</span><span class="sp-n tnum">${home.spot + 1} / ${home.spots.length}</span>
          <button class="btn ibtn quiet" data-mv="-1" aria-label="${esc(T("Previous", "上一个"))}">${ico("chevl", 14)}</button><button class="btn ibtn quiet" data-mv="1" aria-label="${esc(T("Next", "下一个"))}">${ico("chev", 14)}</button></div>
        <div class="spt">${formatTag(o.format, true)}</div>
        <div class="sptop"><div><h3>${esc(o.k.title)}</h3><div class="muted">${esc(o.c.name)}</div></div>
          <div class="cd ${d <= 7 ? "hot" : ""}"><b class="tnum">${d <= 0 ? T("Today", "今天") : d}</b>${d > 0 ? `<small>${T(d === 1 ? "day left" : "days left", "天")}</small>` : ""}</div></div>
        <div class="sprw">${esc(rw(o.k))}</div><p class="spn">${esc(S.nt(o.k))}</p>
        <div class="btns"><a class="btn primary" href="#opps?o=${encodeURIComponent(o.id)}">${T("Details", "详情")}</a><a class="btn" href="${esc(o.k.url)}" target="_blank" rel="noopener">${T("Open the call page", "打开征集页面")} ${ico("ext", 13)}</a></div></div>`;
      $$("[data-mv]", p2).forEach((b) => (b.onclick = () => { home.spot = (home.spot + +b.dataset.mv + home.spots.length) % home.spots.length; drawSpot(); })); };
    drawSpot();
  };
  S.tours.home = () => [
    { sel: "#hsearch", title: ["Search", "搜索"], body: ["Search names, topics, skills and credit at once. Typos and short forms like “HLE” work. Press / anywhere for quick search.", "可同时搜索名称、领域、技能和回报，拼写错误和 “HLE” 这样的缩写也能识别。在任何页面按 / 即可快速搜索。"] },
    { sel: "#spot", title: ["Worth a look", "值得一看"], body: ["Open calls with a stated reward, closing soonest first. The arrows page through them.", "写明回报、最快截止的开放征集。用箭头翻看。"] },
    { sel: "#hkpi", title: ["Counts that open lists", "可以点开的数字"], body: ["Each number opens the list it counts. Company events and calls that are not confirmed are not counted.", "每个数字都会打开它统计的列表。公司活动和未确认的征集不计入。"] },
    { sel: ".paths", title: ["Start from who you are", "从你的身份出发"], body: ["Each card opens Opportunities filtered for that kind of contributor.", "每张卡片都会打开为这类贡献者筛选好的参与机会页。"] },
    { sel: ".ccalls", title: ["Closing soon", "即将截止"], body: ["Dated calls by deadline. The timeline shows the next 12 weeks.", "按截止日期排列的限期征集。时间线显示未来 12 周。"] }];

  /* ================= Opportunities ================= */
  /* when an opportunity can be taken up; closed ones older than 120 days are left out of this page */
  const WHEN = ["soon", "open", "nodeadline", "anytime", "upcoming", "check", "closed"];
  const whenOf = (o) => (o.state === "open" ? (dayDiff(o.closes) <= 14 ? "soon" : "open") : o.state === "rolling" ? "nodeadline" : o.state);
  const WHEN_L = { soon: ["Closing within 14 days", "14 天内截止"], open: ["Open, later deadline", "开放中，截止较晚"], nodeadline: ["Open, no deadline", "开放中，无截止日期"],
    anytime: ["Join any time", "随时加入"], upcoming: ["Opening soon", "即将开放"], check: ["Not confirmed", "未确认"], closed: ["Closed recently", "最近截止"] };
  const WHEN_H = { soon: ["A dated call that closes in the next two weeks.", "两周内截止的限期征集。"], open: ["A dated call that is open now and closes later.", "正在开放、截止日期较晚的限期征集。"],
    nodeadline: ["A call that is open now with no published deadline.", "正在开放、没有公布截止日期的征集。"], anytime: ["No call needed: the community takes contributions every day.", "不需要等征集：这个社区每天都接受贡献。"],
    upcoming: ["Announced, not open yet. Save it to remember.", "已公布但尚未开放，可以先收藏。"], check: ["Seen on a secondary source or a page we could not read. Not counted as open; check the call page first.", "来自二手来源或无法读取的页面，不计入开放数量；请先核对征集页面。"],
    closed: ["Closed in the last 120 days. Many run again; watch for the next round.", "过去 120 天内截止。很多会再办，可以关注下一轮。"] };
  const NO_APPLY = new Set(["task_call", "open_source", "micro", "competition", "hackathon"]);
  const FAC = [
    { g: "when", p: "w", label: ["When", "时间"], keys: () => WHEN, val: (o) => [whenOf(o)], lab: (k) => T(...WHEN_L[k]) },
    { g: "format", p: "f", label: ["How you take part", "参与方式"], keys: FORMATS, val: (o) => [o.format], lab: (k) => L("format", k) },
    { g: "credit", p: "cr", label: ["What you get", "回报"], keys: () => Object.keys(Store.vocab.credit), val: (o) => o.c.credit, lab: (k) => L("credit", k) },
    { g: "level", p: "lv", label: ["Experience", "经验要求"], keys: () => Object.keys(Store.vocab.level), val: (o) => [o.c.level], lab: (k) => L("level", k) },
    { g: "domains", p: "dm", label: ["Topics", "领域"], keys: () => Store.vocab.domains, val: (o) => o.c.domains, lab: (k) => L("domains", k) },
    { g: "builds", p: "bd", label: ["The work becomes", "成果是"], keys: () => Object.keys(Store.vocab.builds), val: (o) => o.c.builds, lab: (k) => L("builds", k) },
    { g: "host", p: "h", label: ["Run by", "主办方"], keys: () => ["community", "company"], val: (o) => [o.c.host || "community"], lab: (k) => (k === "company" ? T("Companies", "公司") : T("Open projects and nonprofits", "开放项目和非营利机构")) },
    { g: "regions", p: "rg", label: ["Where", "地区"], keys: () => Object.keys(Store.vocab.regions || {}), val: (o) => (o.c.regions && o.c.regions.length ? o.c.regions : ["Global"]), lab: (k) => L("regions", k) }];
  const LENSES = [
    { k: "soon", label: ["Closing in 14 days", "14 天内截止"], set: { when: ["soon"] } }, { k: "coauthor", label: ["Co-authorship", "论文署名"], set: { credit: ["coauthor"] } },
    { k: "money", label: ["Paid or prizes", "有报酬或奖金"], set: { credit: ["paid", "prize"] } }, { k: "beginner", label: ["Beginner-friendly", "新手友好"], set: { level: ["beginner"] } },
    { k: "noapply", label: ["No application", "无需申请"], set: { format: [...NO_APPLY] } }];
  /* without a deadline to sort by, show first what gives contributors the most */
  const worth = (o) => (o.k && o.k.reward ? 2 : 0) + (o.c.credit.includes("coauthor") ? 3 : 0) + (o.c.credit.some((x) => x === "paid" || x === "prize") ? 2 : 0)
    + (o.c.credit.includes("mentorship") ? 1 : 0) + (o.c.level === "beginner" ? .5 : 0) + (o.c.verify === "checked" ? .5 : 0);
  const pool = () => Store.opps.filter((o) => o.state !== "closed" || (o.closes && dayDiff(o.closes) >= -120));
  const OP = { F: null, sel: null, group: "when" };
  const passes = (o, skip) => { for (const f of FAC) { if (f.g === skip) continue; const s = OP.F[f.g]; if (s.size && !f.val(o).some((v) => s.has(v))) return false; }
    if (OP.F.q && !OP.qset.has(o.c.id) && !(o.k && o.k.title.toLowerCase().includes(OP.F.q.toLowerCase()))) return false; return true; };
  const writeState = () => { FAC.forEach((f) => Page.setParam(f.p, OP.F[f.g].size ? [...OP.F[f.g]].join(",") : null)); Page.setParam("q", OP.F.q || null); Page.setParam("g", OP.group !== "when" ? OP.group : null); Page.setParam("o", OP.sel); };

  S.tabs.opps = (el) => {
    OP.F = Object.fromEntries(FAC.map((f) => [f.g, new Set((Page.param(f.p) || "").split(",").filter(Boolean))]));
    OP.F.q = Page.param("q") || ""; OP.group = Page.param("g") || "when"; OP.sel = Page.param("o") || null;
    const board = Page.board(el);
    const lp = Page.panel(board, 7, T("All opportunities", "全部参与机会"), { id: "olist", keepWidth: true });
    const dp = Page.panel(board, 5, T("Selected", "选中的机会"), { id: "odet", keepWidth: true });
    lp.innerHTML = `<div class="obar"><div class="obr"><div class="osearch"></div><div class="opills"></div></div><div class="olens"></div></div>
      <div class="ohead"><span class="ofresh"></span><span class="otools"><span class="ogrp"></span><button class="btn ibtn quiet" data-a="csv" data-tip="${esc(T("Download shown rows as CSV", "下载当前列表为 CSV"))}" aria-label="CSV">${ico("dl", 15)}</button><button class="btn ibtn quiet" data-a="ics" data-tip="${esc(T("Add every listed deadline to your calendar", "把列表中的截止日期全部加入日历"))}" aria-label="ics">${ico("cal", 15)}</button></span></div>
      <div class="orows" data-scroll-ok></div>`;
    dp.innerHTML = `<div class="odet" data-scroll-ok></div>`;
    Controls.search($(".osearch", lp), { placeholder: T("Search calls and communities", "搜索征集和社区"), value: OP.F.q, onInput: (v) => { OP.F.q = v.trim(); update(); } });
    Controls.seg($(".ogrp", lp), [{ v: "when", label: T("By when", "按时间") }, { v: "format", label: T("By format", "按方式") }], OP.group, (v) => { OP.group = v; update(); }, { size: "sm" });
    $(".otools", lp).onclick = (e) => { const b = e.target.closest("[data-a]"); if (!b) return;
      if (b.dataset.a === "csv") { const qq = (s) => `"${String(s ?? "").replace(/"/g, '""')}"`;
        const rows = [["title", "community", "format", "when", "closes", "reward", "level", "url"], ...OP.shown.map((o) => [o.k ? o.k.title : o.c.name, o.c.name, L("format", o.format), whenOf(o), o.closes || "", o.k && o.k.reward ? rw(o.k) : o.c.credit.join(" "), L("level", o.c.level), o.k ? o.k.url : (startLink(o.c) || {}).url || ""])];
        download("ai-opportunities.csv", rows.map((r) => r.map(qq).join(",")).join("\n"), "text/csv"); toast(T(`Downloaded ${OP.shown.length} rows`, `已下载 ${OP.shown.length} 行`)); }
      else downloadIcs("ai-opportunity-deadlines.ics", OP.shown.filter((o) => o.k && o.closes && o.state !== "closed").map((o) => ({ c: o.c, k: o.k }))); };
    const rowsEl = $(".orows", lp);
    rowsEl.onclick = (e) => { const g = e.target.closest(".ogh"); if (g) { const k = g.parentElement.dataset.g, fold = ls.get("opps.folds", { closed: true }); fold[k] = !fold[k]; ls.set("opps.folds", fold); rows(); return; }
      const r = e.target.closest(".orow"); if (r && !e.target.closest("a, button")) pick(r.dataset.o); };
    rowsEl.onkeydown = (e) => { const r = e.target.closest(".orow"); if (!r) return;
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(r.dataset.o); }
      if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); const all = $$(".orow", rowsEl), i = all.indexOf(r) + (e.key === "ArrowDown" ? 1 : -1); if (all[i]) { all[i].focus(); pick(all[i].dataset.o); } } };

    function facets() {
      const host = $(".opills", lp); host.innerHTML = "";
      FAC.forEach((f) => { const b = document.createElement("button"); host.appendChild(b);
        Controls.filterChip(b, { label: T(...f.label), selected: [...OP.F[f.g]], options: f.keys().map((k) => ({ v: k, label: f.lab(k), n: pool().filter((o) => passes(o, f.g) && f.val(o).includes(k)).length })),
          onChange: (sel) => { OP.F[f.g] = new Set(sel); update(false); } }); });
    }
    function lenses() {
      const on = (l) => Object.entries(l.set).every(([g, ks]) => OP.F[g].size === ks.length && ks.every((k) => OP.F[g].has(k)));
      const cnt = (l) => pool().filter((o) => Object.entries(l.set).every(([g, ks]) => FAC.find((f) => f.g === g).val(o).some((v) => ks.includes(v))) && o.state !== "closed" && o.state !== "check").length;
      const any = FAC.some((f) => OP.F[f.g].size) || OP.F.q;
      $(".olens", lp).innerHTML = `<span class="lh">${T("Quick picks", "快速筛选")}</span>` + LENSES.map((l) => `<button class="chip${on(l) ? " on" : ""}" data-l="${l.k}">${esc(T(...l.label))} <span class="n">${cnt(l)}</span></button>`).join("")
        + (any ? `<button class="btn sm quiet" data-clear="1">${T("Clear all", "全部清除")}</button>` : "");
      $(".olens", lp).onclick = (e) => { if (e.target.closest("[data-clear]")) { FAC.forEach((f) => OP.F[f.g].clear()); OP.F.q = ""; $(".osearch input", lp).value = ""; update(); return; }
        const b = e.target.closest("[data-l]"); if (!b) return; const l = LENSES.find((x) => x.k === b.dataset.l), was = on(l);
        Object.entries(l.set).forEach(([g, ks]) => { OP.F[g].clear(); if (!was) ks.forEach((k) => OP.F[g].add(k)); }); update(); };
    }
    function row(o) {
      const c = o.c, k = o.k, n = o.closes ? dayDiff(o.closes) : null, w = whenOf(o);
      const due = w === "soon" || w === "open" ? `<b class="tnum">${n <= 0 ? T("today", "今天") : n}</b><small>${n > 0 ? T(n === 1 ? "day" : "days", "天") + " · " : ""}${esc(shortDate(o.closes))}</small>`
        : w === "upcoming" ? `<small>${T("opens", "开放")}</small><b class="sm">${esc(shortDate(o.opens || ""))}</b>`
        : w === "closed" ? `<small>${T("closed", "截止于")}</small><b class="sm">${esc(shortDate(o.closes))}</b>`
        : w === "check" ? `<b class="sm unconf">${T("Not confirmed", "未确认")}</b>` : `<b class="sm">${w === "anytime" ? T("Any time", "随时") : T("No deadline", "无截止")}</b>`;
      const reward = k && k.reward ? esc(rw(k)) : c.credit.filter((x) => x !== "none").slice(0, 2).map((x) => esc(L("credit", x))).join(" · ") || `<span class="muted">${T("No formal credit", "无正式回报")}</span>`;
      return `<div class="orow${OP.sel === o.id ? " sel" : ""} w-${w}" data-o="${esc(o.id)}" tabindex="0" role="button" aria-label="${esc(k ? k.title : c.name)}">
        <span class="oi"${termTip("format", o.format)}>${ico("f_" + o.format, 16)}</span>
        <div class="om"><div class="ot">${esc(k ? k.title : c.name)}</div><div class="os"><span class="who">${k ? esc(c.name) : esc(c.org)}</span><span class="rw">${reward}</span>${c.level === "beginner" ? `<span class="lv-b">${esc(L("level", "beginner"))}</span>` : ""}</div></div>
        <div class="odue ${n != null && n >= 0 && n <= 7 && w !== "closed" ? "hot" : ""}">${due}</div>${starBtn(c.id)}</div>`;
    }
    function rows() {
      const groups = OP.group === "format"
        ? FORMATS().map((k) => ({ key: k, title: L("format", k), icon: "f_" + k, hint: S.hint("format", k), list: OP.shown.filter((o) => o.format === k).sort((a, b) => WHEN.indexOf(whenOf(a)) - WHEN.indexOf(whenOf(b)) || byDue(a, b)) }))
        : WHEN.map((w) => ({ key: w, title: T(...WHEN_L[w]), hint: T(...WHEN_H[w]), list: OP.shown.filter((o) => whenOf(o) === w && !isCo(o)).sort(w === "closed" ? (a, b) => b.closes.localeCompare(a.closes) : w === "anytime" || w === "nodeadline" ? (a, b) => worth(b) - worth(a) || a.c.name.localeCompare(b.c.name) : byDue) }));
      if (OP.group !== "format") groups.push({ key: "company", title: T("Company hackathons and challenges", "公司举办的黑客松与挑战赛"), icon: "f_hackathon", hint: T("Run by companies, often to promote a product or to hire.", "由公司举办，通常为推广产品或招聘。"), list: OP.shown.filter((o) => isCo(o) && o.state !== "closed").sort(byDue) });
      const fold = ls.get("opps.folds", { closed: true });
      if (OP.sel) { const gs = groups.find((g) => g.list.some((o) => o.id === OP.sel)); if (gs && fold[gs.key]) { fold[gs.key] = false; ls.set("opps.folds", fold); } }
      if (!OP.shown.length) { rowsEl.innerHTML = `<div class="empty"><b>${OP.F.q ? T(`Nothing found for “${esc(OP.F.q)}”`, `没有找到“${esc(OP.F.q)}”`) : T("Nothing matches these filters", "没有符合这些条件的机会")}</b></div>`; return; }
      rowsEl.innerHTML = groups.filter((g) => g.list.length).map((g) => `<div class="ogrp${fold[g.key] ? " folded" : ""}" data-g="${g.key}"><button class="ogh" aria-expanded="${!fold[g.key]}">${ico("chev", 12)}${g.icon ? ico(g.icon, 14) : ""}<span>${esc(g.title)}</span><span class="n tnum">${g.list.length}</span><span class="gh-hint">${esc(g.hint || "")}</span></button>
        <div class="ogb">${fold[g.key] ? "" : g.list.map(row).join("")}</div></div>`).join("");
    }
    function detail() {
      const host = $(".odet", dp), o = OP.sel && Store.oppById(OP.sel);
      if (!o) { host.innerHTML = `<p class="muted">${T("Pick a row to see it here.", "点击一行在这里查看。")}</p>`; return; }
      host.innerHTML = `<div class="dh"><div><h3>${esc(o.c.name)}</h3><div class="muted">${esc(o.c.org)}</div></div><button class="btn sm js-open" data-id="${esc(o.c.id)}">${T("Open in the side panel", "在侧栏打开")}</button></div>${dossier(o.c, { k: o.k })}`;
      host.scrollTop = 0;
    }
    function pick(id) { OP.sel = id; $$(".orow", rowsEl).forEach((r) => r.classList.toggle("sel", r.dataset.o === id)); Page.setParam("o", id); detail(); }
    function update(redrawFacets = true) {
      OP.qset = OP.F.q ? new Set(Search.query(OP.F.q).results.map((r) => r.c.id)) : null;
      const all = pool(); OP.shown = all.filter((o) => passes(o));
      if (redrawFacets) facets(); lenses(); rows();
      const lv = all.filter(live), sn = all.filter((o) => whenOf(o) === "soon").length, up = all.filter((o) => o.state === "upcoming").length;
      $(".ofresh", lp).innerHTML = T(`<b>${OP.shown.length}</b> shown · <b>${lv.length}</b> open now · <b>${sn}</b> close within 14 days · <b>${up}</b> opening soon`, `显示 <b>${OP.shown.length}</b> 条 · <b>${lv.length}</b> 个正在开放 · <b>${sn}</b> 个 14 天内截止 · <b>${up}</b> 个即将开放`);
      if (OP.sel && !OP.shown.some((o) => o.id === OP.sel)) OP.sel = null;
      if (!OP.sel && OP.shown.length) { const r = $(".orow", rowsEl); OP.sel = r ? r.dataset.o : null; $$(".orow", rowsEl).forEach((x) => x.classList.toggle("sel", x.dataset.o === OP.sel)); }
      detail(); writeState();
    }
    update();
  };
  S.tours.opps = () => [
    { sel: ".olens", title: ["Quick picks", "快速筛选"], body: ["One click for the common questions: what closes soon, what gives co-authorship or money, what suits beginners, and what needs no application.", "一键回答常见问题：哪些快截止、哪些给署名或报酬、哪些适合新手、哪些不用申请。"] },
    { sel: ".opills", title: ["Filters", "筛选"], body: ["Each chip opens its choices with counts: when, how you take part, what you get, experience, topics, what the work becomes, who runs it and where.", "每个筛选打开一组带数量的选项：时间、参与方式、回报、经验、领域、成果、主办方和地区。"] },
    { sel: ".orows .ogh", title: ["Grouped by when", "按时间分组"], body: ["Closing soon comes first. Click a group title to fold it, or switch to By format.", "先列快截止的。点击组标题可折叠，也可以切换为按方式分组。"] },
    { sel: '[data-pid="odet"]', title: ["The selected one", "选中的机会"], body: ["Deadline, reward and the call page first, then the steps, other calls, who it suits and the sources.", "先是截止日期、回报和征集页面，然后是参与步骤、其他征集、适合谁和来源。"] }];

  /* Compare: up to four opportunities side by side, kept in this browser; a tray at the bottom shows what is picked */
  (function () {
    const MAX = 4, get = () => ls.get("compare", []).filter((id) => Store.oppById(id));
    const set = (ids) => { ls.set("compare", ids); tray(); $$(".js-cmp").forEach(mark); };
    const label = (on) => (on ? T("✓ In compare", "✓ 已加入比较") : T("+ Compare", "+ 比较"));
    const mark = (b) => { const on = get().includes(b.dataset.o); b.classList.toggle("on", on); b.textContent = label(on); };
    S.cmpBtn = (oid) => `<button class="btn js-cmp" data-o="${esc(oid)}">${label(get().includes(oid))}</button>`;
    document.addEventListener("click", (e) => { const b = e.target.closest(".js-cmp"); if (!b) return; const ids = get(), id = b.dataset.o, i = ids.indexOf(id);
      if (i >= 0) ids.splice(i, 1); else { if (ids.length >= MAX) return toast(T(`Compare holds ${MAX} at a time; remove one first`, `最多同时比较 ${MAX} 个，请先移除一个`), "warn"); ids.push(id); } set(ids); });
    const el = document.createElement("div"); el.className = "ctray"; document.body.appendChild(el);
    function tray() {
      const ids = get(); el.classList.toggle("on", ids.length > 0);
      el.innerHTML = ids.length ? `<span class="ct-l">${T("Compare", "比较")} <b class="tnum">${ids.length}</b>/${MAX}</span>${ids.map((id) => { const o = Store.oppById(id); return `<span class="ct-i">${ico("f_" + o.format, 12)}${esc(o.k ? o.k.title : o.c.name)}<button class="ct-x" data-x="${esc(id)}" aria-label="${esc(T("Remove", "移除"))}">×</button></span>`; }).join("")}
        <button class="btn primary sm" data-a="open"${ids.length < 2 ? " disabled" : ""}>${ids.length < 2 ? T("Pick one more", "再选一个") : T("Side by side", "并排比较")}</button><button class="btn sm quiet" data-a="clear">${T("Clear", "清空")}</button>` : "";
      el.onclick = (e) => { const x = e.target.closest("[data-x]"); if (x) return set(get().filter((i) => i !== x.dataset.x)); const a = e.target.closest("[data-a]"); if (!a) return; a.dataset.a === "clear" ? set([]) : get().length >= 2 && view(); };
    }
    function view() {
      const os = get().map((id) => Store.oppById(id)), fv = (f, x) => T(...Store.vocab.format[f][x]);
      const steps = (c) => (S.lang() === "zh" && c.contribute_zh && c.contribute_zh.length ? c.contribute_zh : c.contribute);
      const ROWS = [[T("How you take part", "参与方式"), (o) => formatTag(o.format)], [T("When", "时间"), (o) => esc(o.k ? dueText(o.k) : T("Any time, no call needed", "随时，无需征集"))],
        [T("Reward", "回报"), (o) => `<b>${esc(o.k && o.k.reward ? rw(o.k) : o.c.credit.map((k) => L("credit", k)).join(" · "))}</b>`], [T("What you get", "回报类型"), (o) => o.c.credit.map(creditTag).join(" ")],
        [T("Who can take part", "谁能参加"), (o) => esc(o.c.eligibility || fv(o.format, "who"))], [T("Experience", "经验要求"), (o) => esc(L("level", o.c.level))], [T("Time", "时间投入"), (o) => esc(L("commitment", o.c.commitment))],
        [T("Team", "团队"), (o) => esc(fv(o.format, "team"))], [T("First step", "第一步"), (o) => esc(steps(o.c)[0] || "")], [T("Entry checked", "条目核实"), (o) => `${S.verifyTag(o.c.verify)} <span class="muted">${esc(fmtDate(o.c.checked))}</span>`],
        ["", (o) => `<a class="btn primary sm" href="${esc(o.k ? o.k.url : (startLink(o.c) || {}).url || "#")}" target="_blank" rel="noopener">${o.k ? T("Open the call page", "打开征集页面") : T("Start here", "从这里开始")} ${ico("ext", 12)}</a>`]];
      const body = `<div class="cmpg" style="--n:${os.length}"><div class="cmph"></div>${os.map((o) => `<div class="cmph"><b>${esc(o.k ? o.k.title : o.c.name)}</b><span>${esc(o.c.name)}</span></div>`).join("")}
        ${ROWS.map(([l, f]) => `<div class="cmpl">${esc(l)}</div>${os.map((o) => `<div class="cmpc">${f(o)}</div>`).join("")}`).join("")}</div>`;
      Controls.dialog ? Controls.dialog({ title: T("Side by side", "并排比较"), body, wide: true }) : Drawer.open({ key: "compare", title: T("Side by side", "并排比较"), width: 900, body });
    }
    document.addEventListener("DOMContentLoaded", () => setTimeout(tray, 300));
    S.compareTray = tray;
  })();

  /* ================= Communities ================= */
  const credFill = { coauthor: "var(--series-1)", paid: "var(--series-7)", prize: "var(--series-3)", mentorship: "var(--series-4)", acknowledgment: "var(--series-2)", none: "var(--wash)" };
  const levelFill = { beginner: "var(--series-7)", intermediate: "var(--series-5)", expert: "var(--series-8)" };
  const vfFill = { checked: "var(--v-accept)", secondary: "var(--v-revise)", unchecked: "var(--v-none)" };
  const stFill = (s) => `var(--st-${s})`;
  /* the order a reader would want: accepting first, then the soonest deadline */
  const recOrder = (a, b) => { const dl = (c) => { const k = nextCall(c); return k ? k.closes || k.opens : c._accepting ? "9998" : "9999"; };
    return STATUS_ORDER.indexOf(a.status) - STATUS_ORDER.indexOf(b.status) || dl(a).localeCompare(dl(b)) || a.name.localeCompare(b.name); };
  /* a short answer beside the overview: who, what you do, what you get, the next date; the whole entry opens in the drawer */
  function brief(c) {
    const k = nextCall(c), steps = (S.lang() === "zh" && c.contribute_zh && c.contribute_zh.length ? c.contribute_zh : c.contribute).slice(0, 3), go = startLink(c);
    return `<div class="brief"><div class="bh"><div><h3>${esc(c.name)}</h3><div class="muted">${esc(c.org)}</div></div>${starBtn(c.id, true)}</div>
      <div class="tags">${statusTag(c.status)}${formatTag(c.formats[0])}<span class="tag"${termTip("level", c.level)}>${esc(L("level", c.level))}</span></div>
      ${k ? `<div class="duebar st-${k._state}"><b>${esc(k.title)}</b> · ${esc(dueText(k))}</div>` : ""}
      <p>${esc(sum(c))}</p><h4>${T("First steps", "第一步")}</h4><ol>${steps.map((s) => `<li>${esc(s)}</li>`).join("")}</ol>
      <h4>${T("What you get", "你能得到什么")}</h4><div class="tags">${c.credit.map(creditTag).join("")}</div>
      <div class="btns">${go ? `<a class="btn primary" href="${esc(go.url)}" target="_blank" rel="noopener">${esc(go.label)} ${ico("ext", 13)}</a>` : ""}<button class="btn js-open" data-id="${esc(c.id)}">${T("Everything about it", "查看完整信息")}</button></div></div>`;
  }
  S.tabs.directory = (el) => {
    const all = Store.all, board = Page.board(el);
    const first = Page.param("pick") && Store.byId.get(Page.param("pick")) || [...all].sort(recOrder)[0];
    const mp = Page.panel(board, 8, T("Every community, one square each", "每个社区一个方块"), { id: "mx", n: all.length,
      lede: T("Rows are how you take part; the colour answers the question picked above the grid. Click a square to read it on the right.", "每行是一种参与方式；颜色回答网格上方所选的问题。点击方块，在右侧查看。") });
    const bp = Page.panel(board, 4, T("Selected community", "选中的社区"), { id: "brief" });
    const show = (c) => { bp.innerHTML = brief(c); Page.setParam("pick", c.id); };
    const groups = FORMATS().map((k) => ({ key: k, label: L("format", k) }));
    const lens = (key, label, field, keys, fill, lab) => ({ key, label, classify: (it) => field(it), legend: keys.map((k) => ({ key: k, label: lab(k), fill: fill(k) })) });
    const mx = ItemMatrix(mp, { items: all.map((c) => ({ ...c, group: c.formats[0] })), groups, storageKey: "aic.mx", t: Page.t, size: "M",
      lenses: [lens("status", T("Status", "状态"), (it) => it.status, STATUS_ORDER, stFill, (k) => L("status", k)),
        lens("credit", T("Main credit", "主要回报"), (it) => it.credit[0], Object.keys(Store.vocab.credit), (k) => credFill[k] || "var(--wash)", (k) => L("credit", k)),
        lens("level", T("Experience", "经验要求"), (it) => it.level, Object.keys(Store.vocab.level), (k) => levelFill[k], (k) => L("level", k)),
        lens("verify", T("Entry checked", "条目核实"), (it) => it.verify, ["checked", "secondary", "unchecked"], (k) => vfFill[k], verifyLabel)],
      tip: (it) => `<b>${esc(it.name)}</b> · ${esc(it.org)}<br>${esc(L("status", it.status))} · ${esc(L("format", it.formats[0]))} · ${esc(L("level", it.level))}`,
      onOpen: (it) => { const c = Store.byId.get(it.id); show(c); if (co) co.select(c.id); } });
    show(first); mx.select(first.id);

    const lp = Page.panel(board, 12, T("All communities", "全部社区"), { id: "coll", n: all.length });
    const items = all.map((c) => { const k = nextCall(c);
      return { id: c.id, name: c.name, org: c.org, summary: sum(c), status: L("status", c.status), _status: c.status, _format: c.formats[0], _level: c.level, _verify: c.verify, format: L("format", c.formats[0]), credit: c.credit.filter((x) => x !== "none").map((x) => L("credit", x)).join(", ") || T("No formal credit", "无正式回报"),
        level: L("level", c.level), deadline: k && k.closes ? k.closes : "", started: c._start || "", verify: verifyLabel(c.verify), _rank: all.length - [...all].sort(recOrder).indexOf(c),
        _hay: [c.name, c.org, ...(c.aliases || []), c.summary, c.summary_zh || "", ...(c.labels || []), ...c.skills, ...c.domains, ...c.formats.map((f) => L("format", f))].join(" ") }; });
    const tint = { open: "--ok-soft", rolling: "--sky-soft", upcoming: "--apricot-soft", between: "--warn-soft", invite: "--blossom-soft", check: "--iris-soft", closed: "--wash" };
    const stKey = Object.fromEntries(STATUS_ORDER.map((s) => [L("status", s), s]));
    const ink = { open: "--ok-ink", rolling: "--sky-ink", upcoming: "--apricot-ink", between: "--warn-ink", invite: "--blossom-ink", check: "--iris-ink", closed: "--ink-3" };
    const co = Collection(lp, { id: "dir", name: "ai-communities", key: "id", items, noun: [T("community", "社区"), T("communities", "社区"), "社区"], t: Page.t, view: "cards", select: first.id,
      fields: { title: "name", sub: "org", desc: "summary", chip: { k: "status", tint: (v) => tint[stKey[v]] || "--paper-2", ink: (v) => ink[stKey[v]] || "--ink-2" },
        facts: [{ k: "format", label: "How", zh: "方式" }, { k: "credit", label: "You get", zh: "回报" }] },
      search: ["_hay"],
      /* facet values are the stable keys (links like #directory?dir.f=status:between work in both languages) */
      facets: [{ k: "status", get: (r) => r._status, label: "Status", zh: "状态", values: STATUS_ORDER.map((s) => ({ v: s, label: L("status", s) })) },
        { k: "format", get: (r) => r._format, label: "How you take part", zh: "参与方式", values: FORMATS().map((f) => ({ v: f, label: L("format", f) })) },
        { k: "level", get: (r) => r._level, label: "Experience", zh: "经验", values: Object.keys(Store.vocab.level).map((l) => ({ v: l, label: L("level", l) })) },
        { k: "verify", get: (r) => r._verify, label: "Entry checked", zh: "核实", values: ["checked", "secondary", "unchecked"].map((v) => ({ v, label: verifyLabel(v) })) }],
      sorts: [{ k: "_rank", dir: -1, label: "Open first", zh: "开放的在前" }],
      defaultSort: [["_rank", -1]], defaultText: ["open first, soonest deadline", "开放的在前，最近截止"],
      cols: [{ k: "name", label: ["Community", "社区"], w: 230 }, { k: "status", label: ["Status", "状态"], w: 120 }, { k: "format", label: ["How you take part", "参与方式"], w: 180 },
        { k: "credit", label: ["What you get", "回报"], w: 200 }, { k: "level", label: ["Experience", "经验"], w: 120 },
        { k: "deadline", label: ["Next deadline", "最近截止"], w: 120, fmt: (v) => esc(v ? shortDate(v) : ""), text: (v) => (v ? shortDate(v) : "") }],
      onSelect: (r) => { if (!r) return; const c = Store.byId.get(r.id); show(c); mx.select(c.id); } });
  };
  S.tours.directory = () => [
    { sel: '[data-pid="mx"]', title: ["Every community, one square each", "每个社区一个方块"], body: ["Rows are how you take part. Switch what the colour shows above the grid; click a legend entry to light only those. Click a square to read it on the right.", "每行是一种参与方式。在网格上方切换颜色含义；点击图例只突出显示该类。点击方块在右侧查看。"] },
    { sel: '[data-pid="brief"]', title: ["Selected community", "选中的社区"], body: ["The short answer: status, next date, first steps and what you get. “Everything about it” opens the whole entry in the side panel.", "简要信息：状态、最近日期、第一步和回报。“查看完整信息”在侧栏打开完整条目。"] },
    { sel: '[data-pid="coll"]', title: ["All communities", "全部社区"], body: ["The same communities as cards or a list, with search and filters. Picking one shows it above.", "同样的社区，以卡片或列表显示，可搜索和筛选。选中后在上方显示。"] }];

  /* ================= Timeline ================= */
  /* a lane name short enough for the lane column: no bracketed second name, and a long name up to its first comma */
  const laneName = (s) => { const a = s.replace(/\s*\([^)]*\)\s*$/, ""); return a.length > 30 && a.includes(",") ? a.split(",")[0] : a; };
  S.tabs.timeline = (el) => {
    const view = ls.get("tl.view", "next"), board = Page.board(el), DAY = 864e5, t0 = Store.today;
    const p = Page.panel(board, 12, view === "next" ? T("Calls with dates in the next 12 weeks", "未来 12 周内有日期的征集") : T("When each community ran", "每个社区的存续时间"), { id: "tl", height: 600,
      lede: view === "next" ? T("One row per community, soonest deadline first; each bar is a call, from when it opens to when it closes. Calls without a deadline are on Opportunities.", "每个社区一行，最早截止的在前；每条是一个征集，从开放画到截止。没有截止日期的征集见“参与机会”页。")
        : T("One bar per community, from its start to its end, or to today if it is still going. Rows are the four groups of formats.", "每个社区一条，从开始画到结束（仍在进行的到今天）。每行是一组参与方式。") });
    const bar = document.createElement("div"); bar.className = "tlbar"; p.before(bar);
    Controls.seg(bar, [{ v: "next", label: T("Next 12 weeks", "未来 12 周") }, { v: "2023", label: T("Since 2023", "2023 年起") }, { v: "all", label: T("All years", "全部年份") }], view, (v) => { ls.set("tl.view", v); Page.redraw(); }, { size: "sm" });
    let rows;
    if (view === "next") {
      const x1 = new Date(+t0 + 84 * DAY), x0 = new Date(+t0 - 14 * DAY);
      rows = Store.opps.filter((o) => o.k && (o.closes || o.opens)).filter((o) => { const a = o.opens ? Store.parseDate(o.opens) : null, b = o.closes ? Store.parseDate(o.closes, true) : null;
        return (o.state === "open" && b && b <= x1) || ((o.state === "upcoming" || o.state === "check") && ((a && a <= x1) || (b && b <= x1 && b >= t0))); })
        .map((o) => { const a = o.opens ? Store.parseDate(o.opens) : x0, b = o.closes ? Store.parseDate(o.closes, true) : x1;
          /* the colour carries open / later; status "running" keeps every bar solid (a planned bar would add a dashed key) */
          return { id: o.id, lane: laneName(o.c.name), start: isoDay(a < x0 ? x0 : a), end: isoDay(b), label: o.k.title, kind: o.state === "open" ? "open" : "later", status: "running", _end: b }; })
        .sort((a, b) => a._end - b._end);
    } else {
      const since = view === "2023" ? "2023" : "0000";
      rows = Store.all.filter((c) => c._start && (c.ended || "9999") >= since).map((c) => ({ id: c.id, lane: L("family", Store.vocab.format[c.formats[0]].family), start: c._start.length === 4 ? c._start + "-01-01" : c._start.length === 7 ? c._start + "-01" : c._start,
        end: c.ended ? (c.ended.length === 4 ? c.ended + "-12-31" : c.ended.length === 7 ? c.ended + "-28" : c.ended) : null, label: c.name,
        kind: c.status === "closed" || c.status === "between" ? "ended" : c.status === "upcoming" ? "later" : "running", status: c.status === "closed" || c.status === "between" ? "done" : "running" }))
        .map((r) => (view === "2023" && r.start < "2023-01-01" ? { ...r, start: "2023-01-01" } : r));
    }
    /* next 12 weeks: a lane per community, soonest deadline first, the call's title beside its bar. History: the four
       families of formats, each holding many communities. Either way every lane holds bars of one thin height */
    const lanes = view === "next" ? [...new Set(rows.map((r) => r.lane))] : FAMILIES().map((f) => L("family", f)).filter((l) => rows.some((r) => r.lane === l));
    /* about 22 px per sub-row puts names beside their bars, on the panel ground (gantt README "size"): inside a bar the
       chart's label ink falls under 4.5 : 1 on the green in dark mode. Overlapping events stack into sub-rows. */
    const subRows = lanes.reduce((s, l) => { const rs = rows.filter((r) => r.lane === l).sort((a, b) => a.start.localeCompare(b.start)), ends = [];
      rs.forEach((r) => { const i = ends.findIndex((e) => e < r.start); if (i >= 0) ends[i] = r.end || "9999"; else ends.push(r.end || "9999"); }); return s + Math.max(1, ends.length); }, 0);
    p.style.height = Math.max(420, Math.min(view === "next" ? 1100 : 2000, subRows * 22 + 110)) + "px";
    /* one meaning per colour: open now, opens later (or not confirmed), ended; the status still styles a planned bar */
    const CATS = view === "next" ? [{ key: "open", label: { en: "Open now", zh: "正在开放" }, color: "pos" }, { key: "later", label: { en: "Opens later or not confirmed", zh: "稍后开放或未确认" }, color: "revise" }]
      : [{ key: "running", label: { en: "Running", zh: "进行中" }, color: "pos" }, { key: "later", label: { en: "Starts later", zh: "稍后开始" }, color: "revise" }, { key: "ended", label: { en: "Ended", zh: "已结束" }, color: "mid" }];
    Charts.mount(p, { type: "gantt", data: rows, key: "id", lanes, today: isoDay(t0), palette: "cat", cat: "kind", cats: CATS.filter((c) => rows.some((r) => r.kind === c.key)), title: { en: "Timeline", zh: "时间线" },
      onItem: (row) => { if (view === "next") { const o = Store.oppById(row.id); openCommunity(o.c.id, { k: o.k }); } else openCommunity(row.id); } });
    const note = document.createElement("p"); note.className = "pg-lede tl-note";
    const nodl = Store.opps.filter((o) => o.state === "rolling" || o.state === "anytime").length;
    note.innerHTML = view === "next" ? T(`${rows.length} dated calls. Not shown: ${nodl} calls and communities without a deadline. <a href="#opps?w=nodeadline,anytime">See them on Opportunities</a>.`, `${rows.length} 个限期征集。未显示：${nodl} 个没有截止日期的征集和社区。<a href="#opps?w=nodeadline,anytime">在参与机会页查看</a>。`)
      : T(`${rows.length} communities with a known start date; ${Store.all.filter((c) => !c._start).length} have none and are left out.`, `${rows.length} 个社区有已知开始日期；${Store.all.filter((c) => !c._start).length} 个没有，未显示。`);
    p.after(note);
  };
  S.tours.timeline = () => [{ sel: ".tlbar", title: ["Range", "范围"], body: ["Next 12 weeks shows the calls you can still act on. Since 2023 and All years show each community's whole run.", "“未来 12 周”显示还来得及参与的征集。“2023 年起”和“全部年份”显示每个社区的完整存续时间。"] },
    { sel: '[data-pid="tl"]', title: ["One bar per call", "每个征集一条"], body: ["Hover a bar for its dates; click it to open the call or community. Drag across the chart to zoom into a range.", "悬停查看日期，点击打开征集或社区。在图上拖动可放大一段时间。"] }];

  /* ================= Table ================= */
  S.tabs.table = (el) => {
    const board = Page.board(el), p = Page.panel(board, 12, T("Communities", "社区"), { id: "sheet", n: Store.all.length, stretch: true, height: Math.max(420, innerHeight - 190) });
    const rows = Store.all.map((c) => { const k = nextCall(c);
      return { id: c.id, name: c.name, status: c.status, format: c.formats.map((f) => L("format", f)).join(", "), builds: c.builds.map((b) => L("builds", b)).join(", "), credit: c.credit.map((x) => L("credit", x)).join(", "),
        level: L("level", c.level), commitment: L("commitment", c.commitment), started: c.started || "", skills: c.skills.map((s) => L("skills", s)).join(", "), domains: c.domains.map((d) => L("domains", d)).join(", "), org: c.org,
        verify: verifyLabel(c.verify), calls: c.calls.filter((x) => x._state !== "closed").length, regions: (c.regions || []).map((r) => L("regions", r)).join(", "),
        deadline: k && k.closes ? k.closes : k && k.opens ? k.opens : "", dk: k && k.closes ? "closes" : k && k.opens ? "opens" : c.calls.some((x) => x._state === "rolling") ? "rolling" : "" }; });
    const dlText = (v, r) => (r.dk === "closes" ? shortDate(v) : r.dk === "opens" ? T(`opens ${shortDate(v)}`, `${shortDate(v)} 开放`) : r.dk === "rolling" ? T("no deadline", "无截止") : "");
    DataTable(p, { id: "communities", name: "ai-communities", rows, t: Page.t, per: "fit", defaultSort: [["status", 1], ["name", 1]], defaultText: ["status (open first), then name", "先按状态（开放在前），再按名称"],
      rowTip: (r) => `<b>${esc(r.name)}</b> · ${esc(r.org)}`, onOpen: (r) => openCommunity(r.id),
      cols: [{ k: "name", label: ["Community", "社区"], w: 230 },
        { k: "status", label: ["Status", "状态"], w: 120, fmt: (v) => statusTag(v), text: (v) => L("status", v), sortv: (r) => STATUS_ORDER.indexOf(r.status) },
        { k: "format", label: ["How you take part", "参与方式"], w: 170 }, { k: "builds", label: ["The work becomes", "成果是"], w: 150, hidden: true },
        { k: "credit", label: ["What you get", "回报"], w: 170 }, { k: "level", label: ["Experience", "经验要求"], w: 120 }, { k: "calls", label: ["Calls", "征集"], r: true, w: 72 },
        { k: "deadline", label: ["Deadline", "截止"], w: 118, fmt: (v, r) => esc(dlText(v, r)), text: dlText, csv: (v, r) => (r.dk === "rolling" ? "rolling" : v), sortv: (r) => (r.dk === "closes" ? "1" + r.deadline : r.dk === "opens" ? "2" + r.deadline : r.dk === "rolling" ? "3" : "4") },
        { k: "started", label: ["Started", "开始"], w: 100, hidden: true, fmt: (v) => esc(v ? fmtDate(v) : ""), text: (v) => (v ? fmtDate(v) : ""), csv: (v) => v },
        { k: "commitment", label: ["Time", "时间投入"], w: 170, hidden: true }, { k: "skills", label: ["Skills", "技能"], w: 240, hidden: true },
        { k: "domains", label: ["Topics", "领域"], w: 180, hidden: true }, { k: "org", label: ["Run by", "主办方"], w: 168, hidden: true },
        { k: "regions", label: ["Where", "地区"], w: 160, hidden: true }, { k: "verify", label: ["Entry checked", "条目核实"], w: 130, hidden: true }] });
  };
  S.tours.table = () => [{ sel: '[data-pid="sheet"]', title: ["The sheet", "表格"], body: ["Sort, hide or move columns, choose how many rows a page shows, download CSV, and click a row for its details.", "排序、隐藏或移动列，选择每页行数，下载 CSV，点击行查看详情。"] }];
})();
