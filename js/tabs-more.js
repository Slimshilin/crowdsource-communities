/* Tabs, part 2: Find a match, List a community, Saved, About. (What changed is in js/changes.js.) */
(function () {
  "use strict";
  const { $, $$, esc, T, L, ico, statusTag, creditTag, formatTag, fmtDate, shortDate, dayDiff, dueText, nextCall, soon, shortDue, saved, starBtn, download, downloadIcs, startLink, openCommunity, STATUS_ORDER, FORMATS, FAMILIES, termTip, hint, ls, toast, copyText, verifyLabel } = S;
  const pid = (body) => body.closest(".pg-panel");

  /* ================= Find a match ================= */
  const EX = () => [[T("Chemistry PhD student", "化学博士生"), T("PhD student in chemistry, some Python, about 5 hours a week, I'd like co-authorship", "化学博士生，会一点 Python，每周约 5 小时，希望获得论文署名")],
    [T("Yoruba speaker, new to AI", "会说约鲁巴语的 AI 新手"), T("Undergrad in Nigeria, I speak Yoruba and English, new to AI, 2 hours a week, want mentorship", "尼日利亚本科生，会说 Yoruba 和英语，AI 新手，每周 2 小时，希望有导师指导")],
    [T("Inference engineer, paid", "推理系统工程师，有报酬"), T("Software engineer working on GPU inference and serving, C++ and Python, 10 hours a week, want paid work", "做 GPU inference 和 serving 的软件工程师，会 C++ 和 Python，每周 10 小时，希望有报酬")],
    [T("Lawyer, legal benchmarks", "律师，法律评测"), T("Lawyer with 10 years experience, want to write legal questions for benchmarks", "有 10 年经验的律师，想为评测写 legal 题目")]];
  const BLANK = () => ({ skills: [], domains: [], formats: [], level: "", commitment: "", wants: [], regions: [], about: "", onlyOpen: true, includeClosed: false });
  function whyZh(w) {
    if (S.lang() !== "zh") return w;
    const m = w.match(/^(\d+) of (\d+) (skills|topics) match$/); if (m) return `${m[3] === "skills" ? "技能" : "领域"}匹配 ${m[1]} / ${m[2]}`;
    return ({ "your experience is enough": "你的经验足够", "asks for one level more experience": "要求高一级的经验", "asks for expert knowledge": "要求专家级知识", "fits your time": "符合你的时间", "needs more time than you have": "需要的时间比你多",
      "offers the credit you want": "提供你想要的回报", "does not offer the credit you want": "不提供你想要的回报", "mentions words you wrote": "提到了你写的词", "takes part the way you want": "参与方式符合你的选择",
      "not a format you picked": "不是你选的参与方式", "none of your specific words": "没有提到你写的具体词" })[w] || w;
  }
  S.tabs.match = (el) => {
    let shared = null; try { const sp = Page.param("p"); if (sp) shared = JSON.parse(decodeURIComponent(escape(atob(sp)))); } catch { shared = null; }
    const P = Object.assign(BLANK(), shared || ls.get("profile", {})), V = Store.vocab, W = Match.WEIGHTS, REG = Object.keys(V.regions || {}).filter((k) => k !== "Global");
    const board = Page.board(el);
    const fp = Page.panel(board, 5, T("Your profile", "你的资料"), { id: "pform", keepWidth: true, lede: T("What you can do and what you want back. Your answers stay in this browser.", "你能做什么、希望得到什么。你的回答只保存在本浏览器中。") });
    const rp = Page.panel(board, 7, T("Communities that fit you", "适合你的社区"), { id: "results", keepWidth: true });
    const save = () => { ls.set("profile", P); if (Page.param("p")) Page.setParam("p", null); results(); };
    const chips = (g, keys, lab) => `<div class="chips" data-pg="${g}">${keys.map((k) => `<button type="button" class="chip${P[g].includes(k) ? " on" : ""}" data-k="${esc(k)}"${g === "formats" ? termTip("format", k) : ""}>${g === "formats" ? ico("f_" + k, 12) : ""}${esc(lab(k))}</button>`).join("")}</div>`;
    const fg = (label, inner) => `<div class="fg"><div class="fg-h">${label}</div>${inner}</div>`;
    function form() {
      fp.innerHTML = `${fg(T("Describe yourself (optional)", "介绍一下你自己（可选）"), `<textarea id="pabout" class="k-textarea" rows="3" placeholder="${esc(T("e.g. PhD student in chemistry, some Python, about 5 hours a week, I'd like co-authorship", "例如：化学博士生，会一点 Python，每周约 5 小时，希望获得论文署名"))}">${esc(P.about || "")}</textarea>
          <div class="btns"><button class="btn" id="pfill">${T("Fill in the choices below from this", "根据这段话填写下面的选项")}</button></div><div id="pwhy" class="pwhy"></div>
          <div class="pex"><span class="muted">${T("Examples:", "示例：")}</span>${EX().map((x, i) => `<button type="button" class="chip" data-ex="${i}">${esc(x[0])}</button>`).join("")}</div>`)}
        ${fg(T("What you can do", "你能做什么"), chips("skills", V.skills, (k) => L("skills", k)))}
        ${fg(T("Topics you know", "你熟悉的领域"), chips("domains", V.domains, (k) => L("domains", k)))}
        ${fg(T("How you want to take part", "你想怎样参与"), chips("formats", Object.keys(V.format), (k) => L("format", k)))}
        ${fg(T("Your experience", "你的经验"), `<div data-ps="level"></div>`)}${fg(T("Time you have", "你能投入的时间"), `<div data-ps="commitment"></div>`)}
        ${fg(T("What you want back", "你希望得到"), chips("wants", Object.keys(V.credit).filter((k) => k !== "none"), (k) => L("credit", k)))}
        ${REG.length ? fg(T("Where you are (optional)", "你所在的地区（可选）"), chips("regions", REG, (k) => L("regions", k)) + `<p class="muted small">${T("Keeps communities open worldwide plus those focused on your region.", "保留面向全球的社区，以及聚焦你所在地区的社区。")}</p>`) : ""}
        <div class="toggles">${Controls.toggle(T("Only communities accepting contributions now", "只看正在接受贡献的社区"), P.onlyOpen, 'data-t="onlyOpen"')}${Controls.toggle(T("Include closed ones (to learn from)", "包括已结束的（供参考）"), P.includeClosed, 'data-t="includeClosed"')}</div>
        <div class="btns"><button class="btn" id="pshare">${ico("link", 14)} ${T("Copy a link to these results", "复制结果链接")}</button><button class="btn" id="pexport">${T("Download profile (JSON)", "下载资料（JSON）")}</button><button class="btn quiet" id="preset">${T("Reset", "重置")}</button></div>`;
      Controls.seg($('[data-ps="level"]', fp), [{ v: "", label: T("Any", "不限") }, ...Object.keys(V.level).map((k) => ({ v: k, label: { beginner: T("Student / new", "学生 / 新手"), intermediate: T("Some", "有一定经验"), expert: T("Expert", "专家") }[k] }))], P.level, (v) => { P.level = v; save(); }, { size: "sm" });
      Controls.seg($('[data-ps="commitment"]', fp), [{ v: "", label: T("Any", "不限") }, ...Object.keys(V.commitment).map((k) => ({ v: k, label: { light: T("< 2 h/wk", "每周 < 2 小时"), medium: T("2–8 h/wk", "每周 2–8 小时"), heavy: T("8+ h/wk", "每周 8 小时以上") }[k] }))], P.commitment, (v) => { P.commitment = v; save(); }, { size: "sm" });
      fp.onclick = (e) => {
        const b = e.target.closest("[data-pg] .chip"); if (b) { const arr = P[b.parentElement.dataset.pg], k = b.dataset.k, i = arr.indexOf(k); i >= 0 ? arr.splice(i, 1) : arr.push(k); b.classList.toggle("on", i < 0); save(); return; }
        const x = e.target.closest("[data-ex]"); if (x) { $("#pabout", fp).value = P.about = EX()[+x.dataset.ex][1]; fill(); return; }
        if (e.target.closest("#pfill")) fill();
        if (e.target.closest("#preset")) { Object.assign(P, BLANK()); save(); form(); }
        if (e.target.closest("#pexport")) { download("contributor-profile.json", JSON.stringify({ schema: "profile/1", ...P }, null, 2)); toast(T("Profile downloaded", "已下载资料")); }
        if (e.target.closest("#pshare")) { const { about, ...rest } = P; copyText(`${location.origin}${location.pathname}#match?p=${btoa(unescape(encodeURIComponent(JSON.stringify(rest))))}`, T("Link copied. It holds your choices, not your description.", "已复制链接。链接包含你的选项，不含你的描述。")); }
      };
      fp.onchange = (e) => { const tg = e.target.closest("[data-t]") || (e.target.closest("label") && e.target.closest("label").querySelector("[data-t]")); const inp = e.target; const key = (inp.closest("[data-t]") || {}).dataset ? inp.closest("[data-t]").dataset.t : null;
        if (key) { P[key] = inp.checked; save(); } };
      $("#pabout", fp).oninput = (e) => { P.about = e.target.value; ls.set("profile", P); clearTimeout(form.t); form.t = setTimeout(results, 350); };
    }
    function fill() {
      const { profile: X, why } = Match.extract($("#pabout", fp).value);
      if (!why.length) { $("#pwhy", fp).innerHTML = `<span class="muted">${T("No skills, topics or wishes recognised. Pick them below instead.", "没有识别出技能、领域或期望，请在下方直接选择。")}</span>`; return; }
      Object.assign(P, { skills: X.skills, domains: X.domains, formats: X.formats, wants: X.wants.filter((k) => k !== "none"), level: X.level || P.level, commitment: X.commitment || P.commitment, regions: REG.length ? X.regions : [] });
      const FL = { skills: T("skill", "技能"), domains: T("topic", "领域"), formats: T("format", "参与方式"), level: T("experience", "经验"), commitment: T("time", "时间"), wants: T("wants", "期望"), regions: T("region", "地区") };
      const val = (w) => (w.field === "wants" ? L("credit", w.value) : w.field === "formats" ? L("format", w.value) : L(w.field, w.value));
      save(); form();
      $("#pwhy", fp).innerHTML = `<b>${T(`Picked ${why.length} from your words`, `从你的描述中选出 ${why.length} 项`)}</b> ${T("(check and adjust below):", "（请在下方检查和调整）：")} ${why.map((w) => `<span class="pw"><i>${esc(FL[w.field])}</i> ${esc(val(w))} <span class="muted">← “${esc(w.words)}”</span></span>`).join("")}`;
    }
    const PART = () => ({ skills: T("Skills", "技能"), domains: T("Topics", "领域"), formats: T("Format", "方式"), level: T("Experience", "经验"), commitment: T("Time", "时间"), credit: T("Credit", "回报"), words: T("Your words", "你的描述") });
    function results() {
      const ranked = Match.rank(P, Store.all), KW = Match.keywords(P.about, Store.all).map((k) => k.w), PT = PART();
      const filled = (KW.length ? 1 : 0) + P.skills.length + P.domains.length + P.formats.length + (P.level ? 1 : 0) + (P.commitment ? 1 : 0) + P.wants.length + (P.regions || []).length;
      const head = `<p class="mfresh">${T(`<b>${ranked.length}</b> communities considered`, `<b>${ranked.length}</b> 个社区参与排序`)} · ${P.onlyOpen ? T("accepting now only", "只含正在接受贡献的") : T("all statuses", "所有状态")}${KW.length ? ` · ${T("Your words", "你的描述")}: <b>${esc(KW.join(", "))}</b>` : ""}</p>`;
      if (!filled) { rp.innerHTML = head + `<div class="mempty"><b>${T("Pick a few skills or topics to see matches", "选择几个技能或领域即可看到匹配结果")}</b><span class="muted">${T("Results update as you click. Or start from someone like you:", "结果会随你的选择即时更新。也可以从和你相似的人开始：")}</span>
          <div class="mex">${EX().map((x, i) => `<button type="button" class="mexb" data-ex="${i}"><b>${esc(x[0])}</b><small>${esc(x[1])}</small></button>`).join("")}</div></div>`;
        rp.onclick = (e) => { const x = e.target.closest("[data-ex]"); if (x) { $("#pabout", fp).value = P.about = EX()[+x.dataset.ex][1]; fill(); } }; return; }
      const wishes = [P.wants.length ? T("what you want back", "你希望的回报") : "", P.formats.length ? T("how you want to take part", "你想要的参与方式") : ""].filter(Boolean).join(T(" and ", "和"));
      const nMeet = ranked.filter((x) => x.r.meets).length, top = ranked.slice(0, 15);
      const missLine = (r) => r.missed.map((k) => (k === "credit" ? T("not the credit you want", "不提供你想要的回报") : T("not a format you picked", "不是你选的参与方式"))).join(" · ");
      const divider = (i) => (wishes && nMeet && i === nMeet ? `<div class="mdiv"><b>${T("These miss something you asked for", "以下结果缺少你要求的某一项")}</b><span>${T(`Ranked below every community that offers ${wishes}, whatever their score.`, `无论分数多高，都排在提供${wishes}的社区之后。`)}</span></div>` : "");
      const lead = wishes ? `<div class="mhead">${nMeet ? T(`<b>${nMeet}</b> ${nMeet === 1 ? "community offers" : "communities offer"} ${wishes}; they come first.`, `<b>${nMeet}</b> 个社区提供${wishes}，排在最前。`) : T(`No community here offers ${wishes}; the closest come first.`, `这里没有社区提供${wishes}，按接近程度排序。`)}</div>` : "";
      const one = (p) => `${esc(whyZh(p.why))}${p.hit && p.hit.length && p.key !== "credit" ? ` (${esc(p.hit.map((k) => (p.key === "skills" || p.key === "domains" ? L(p.key, k) : p.key === "formats" ? L("format", k) : k)).join(", "))})` : ""}`;
      rp.innerHTML = head + lead + top.map(({ c, r }, i) => { const yes = r.parts.filter((p) => p.got > 0), no = r.parts.filter((p) => p.got === 0), k = nextCall(c);
        return divider(i) + `<div class="res${wishes && !r.meets ? " miss" : ""}" data-open="${esc(c.id)}" tabindex="0" role="button"
          data-tip="${esc(`<b>${r.score} = ${Math.round(r.earned)} / ${r.possible}</b><br>${r.parts.map((p) => `${PT[p.key]}: ${Math.round(p.got)} / ${p.weight}`).join("<br>")}`)}">
          <div class="sc tnum">${r.score}<small>/ 100</small></div>
          <div class="rm"><div class="nm">${esc(c.name)}</div>${c.org !== c.name ? `<div class="muted">${esc(c.org)}</div>` : ""}${wishes && !r.meets ? `<div class="rmiss">${esc(missLine(r))}</div>` : ""}
            ${yes.length ? `<div class="why"><b>${T("Fits", "符合")}</b> ${yes.map(one).join(" · ")}</div>` : ""}${no.length ? `<div class="why miss"><b>${T("Not a fit", "不符合")}</b> ${no.map(one).join(" · ")}</div>` : ""}
            <div class="tags">${statusTag(c.status)}${k ? `<span class="tag${soon(k) ? " due-soon" : ""}">${esc(shortDue(k))}</span>` : ""}${c.credit.map(creditTag).join("")}${starBtn(c.id)}</div></div>
          <div class="parts">${r.parts.map((p) => `<div class="part"><span>${PT[p.key]}</span><span class="track"><i style="width:${((p.got / p.weight) * 100).toFixed(1)}%"></i></span><span class="v tnum">${Math.round(p.got)}/${p.weight}</span></div>`).join("")}</div></div>`; }).join("")
        + (ranked.length > 15 ? `<p class="muted">${T(`${ranked.length - 15} lower matches not shown`, `另有 ${ranked.length - 15} 个较低的匹配未显示`)}</p>` : "");
      rp.onclick = (e) => { const d = e.target.closest("[data-open]"); if (d && !e.target.closest("button, a")) openCommunity(d.dataset.open); };
      rp.onkeydown = (e) => { const d = e.target.closest("[data-open]"); if (d && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); openCommunity(d.dataset.open); } };
    }
    form(); results();

    /* the method, as a flow (templates/flows/): what goes in, what each part scores, how it is ranked */
    const mp = Page.panel(board, 12, T("How the score is made", "分数怎么算"), { id: "method", height: 230,
      lede: T(`Skills ${W.skills} points, topics ${W.domains}, format ${W.formats}, experience ${W.level}, time ${W.commitment}, credit ${W.credit}, your words ${W.words}. Only the parts you fill in count; the total is scaled to 100. What you want back and how you want to take part are wishes: communities that meet every wish come first.`,
        `技能 ${W.skills} 分、领域 ${W.domains}、参与方式 ${W.formats}、经验 ${W.level}、时间 ${W.commitment}、回报 ${W.credit}、你的描述 ${W.words}。只计算你填写的部分，总分换算到 100。你希望的回报和参与方式是硬性要求：满足全部要求的社区排在最前。`) });
    mp.style.display = "flex";
    Flows.mount(mp, { view: "dag", orient: "LR", data: {
      nodes: [{ id: "in", label: T("What you fill in", "你填写的内容"), sub: T("skills, topics, time, wishes", "技能、领域、时间、要求") },
        { id: "cmp", label: T("Compare per part", "逐项对比"), sub: T("for every community", "每个社区") },
        { id: "pts", label: T("Points per part", "逐项计分"), sub: T("shown as bars", "以进度条显示") },
        { id: "sc", label: T("Scale to 100", "换算成百分制"), sub: T("earned ÷ possible", "得分 ÷ 满分") },
        { id: "wish", label: T("Wishes first", "要求优先"), sub: T("credit and format you picked", "你选的回报和方式") },
        { id: "out", label: T("Ranked list", "排序结果"), sub: T("best first", "最匹配的在前") }],
      edges: [{ source: "in", target: "cmp" }, { source: "cmp", target: "pts" }, { source: "pts", target: "sc" }, { source: "sc", target: "wish" }, { source: "wish", target: "out" }] } });
  };
  S.tours.match = () => [
    { sel: '[data-pid="pform"]', title: ["Your profile", "你的资料"], body: ["Write a sentence in English or Chinese and press Fill in, or pick chips directly. Results update as you click.", "用中文或英文写一句话并点“填写”，或直接选择标签。结果会即时更新。"] },
    { sel: '[data-pid="results"]', title: ["Results", "结果"], body: ["Communities that offer what you asked for come first; the rest follow under a divider that says what they miss. The bars show where the points came from; hover for the sum.", "提供你所要求回报的社区排在前面，其余的排在分隔线下并注明缺少什么。进度条显示分数来源，悬停查看计算。"] },
    { sel: '[data-pid="method"]', title: ["How the score is made", "分数怎么算"], body: ["The rule in six steps. It is a simple rule, not a learned model.", "六步说明规则。这是简单规则，不是训练出来的模型。"] }];

  /* ================= List a community ================= */
  S.tabs.organizers = (el) => {
    const V = Store.vocab, fix = Page.param("fix"); let base = fix ? Store.byId.get(fix) : null;
    if (!base && Page.param("lead")) { const l = Store.leads.leads.find((x) => x.url === Page.param("lead")); if (l) base = { name: l.title.replace(/^[^/]+\/[^:]+:\s*/, ""), org: "", summary: "", contribute: [], credit: [], skills: [], domains: [], channels: [{ url: l.url, label: l.source }], _lead: true }; }
    const board = Page.board(el), SUBMIT = { repo: Store.meta.submit_repo || "", email: Store.meta.submit_email || "" };
    const title = base && !base._lead ? T(`Suggest a correction to ${base.name}`, `更正：${base.name}`) : base ? T("List a community from a candidate", "根据候选提交社区") : T("List your community or call", "提交你的社区或征集");
    const fp = Page.panel(board, 7, base ? title : T("Entry", "条目"), { id: "oform", keepWidth: true, lede: SUBMIT.repo || SUBMIT.email ? T("Fill in the form and send it. A maintainer checks every listing against its official page before it goes live.", "填写表单并提交。维护者会先对照官方页面核实，再上线。")
      : T("Fill in the form and download the entry as JSON. Nothing is sent yet: send the file to the maintainers or open a pull request that adds it to data/communities.json.", "填写表单并下载 JSON 条目。目前不会自动发送：请把文件发给维护者，或提交 pull request 加入 data/communities.json。") });
    const jp = Page.panel(board, 5, T("Entry as JSON", "JSON 条目"), { id: "ojson", keepWidth: true, lede: T("Updates as you type; the same fields the site filters and matches on.", "随输入更新；就是网站用于筛选和匹配的字段。") });
    const opt = (g, keys, sel) => keys.map((k) => `<option value="${k}" ${k === sel ? "selected" : ""}>${esc(L(g, k))}</option>`).join("");
    const chips = (name, keys, sel, lab) => `<div class="chips" data-fc="${name}">${keys.map((k) => `<button type="button" class="chip${sel.includes(k) ? " on" : ""}" data-k="${esc(k)}">${name === "formats" ? ico("f_" + k, 12) : ""}${esc(lab(k))}</button>`).join("")}</div>`;
    const v = (k, d = "") => esc(base ? base[k] ?? d : d);
    const field = (label, inner, o = {}) => `<div class="field${o.wide ? " wide" : ""}"><label>${label}${o.req ? ' <span class="req">*</span>' : ""}</label>${inner}${o.hint ? `<span class="hint">${o.hint}</span>` : ""}</div>`;
    fp.innerHTML = `<form id="ofm" class="ofm" autocomplete="off">
      ${field(T("Name", "名称"), `<input class="k-field" name="name" value="${v("name")}">`, { req: 1 })}${field(T("Run by", "主办方"), `<input class="k-field" name="org" value="${v("org")}">`, { req: 1 })}
      ${field(T("How people take part", "参与方式"), chips("formats", Object.keys(V.format), base ? base.formats || [] : [], (k) => L("format", k)), { wide: 1, req: 1, hint: T("Pick the main one first.", "先选最主要的一项。") })}
      ${field(T("The work becomes", "成果是"), chips("builds", Object.keys(V.builds), base ? base.builds || [] : [], (k) => L("builds", k)), { wide: 1 })}
      ${field(T("Status", "状态"), `<select class="k-field" name="status">${opt("status", STATUS_ORDER, base ? base.status : "open")}</select>`)}${field(T("Started", "开始日期"), `<input class="k-field" name="started" placeholder="2026-03" value="${v("started")}">`, { hint: `YYYY, YYYY-MM ${T("or", "或")} YYYY-MM-DD` })}
      ${field(T("Short description", "简介"), `<textarea class="k-textarea" name="summary" maxlength="400">${v("summary")}</textarea>`, { wide: 1, req: 1, hint: T("Two sentences: what it builds and who contributes. Up to 400 characters.", "两句话：做什么、谁来贡献。最多 400 字符。") })}
      ${field(T("How to contribute", "如何参与"), `<textarea class="k-textarea" name="contribute">${esc(base ? base.contribute.join("\n") : "")}</textarea>`, { wide: 1, req: 1, hint: T("One step per line, in order.", "每行一步，按顺序。") })}
      ${field(T("What contributors get", "贡献者回报"), chips("credit", Object.keys(V.credit), base ? base.credit : [], (k) => L("credit", k)), { wide: 1 })}
      ${field(T("Credit details", "回报说明"), `<input class="k-field" name="credit_note" value="${v("credit_note")}">`, { wide: 1 })}
      ${field(T("Experience needed", "经验要求"), `<select class="k-field" name="level">${opt("level", Object.keys(V.level), base && base.level)}</select>`)}${field(T("Time asked", "时间投入"), `<select class="k-field" name="commitment">${opt("commitment", Object.keys(V.commitment), base && base.commitment)}</select>`)}
      ${field(T("Skills needed", "所需技能"), chips("skills", V.skills, base ? base.skills : [], (k) => L("skills", k)), { wide: 1 })}
      ${field(T("Topics", "领域"), chips("domains", V.domains, base ? base.domains : [], (k) => L("domains", k)), { wide: 1 })}
      ${V.regions ? field(T("Who can take part from where", "面向哪些地区"), chips("regions", Object.keys(V.regions), base ? base.regions || [] : ["Global"], (k) => L("regions", k)), { wide: 1 }) : ""}
      ${field(T("Who can join", "参与条件"), `<input class="k-field" name="eligibility" placeholder="${esc(T("e.g. University students 18+, anywhere", "例如：18 岁以上在校大学生，不限地区"))}" value="${v("eligibility")}">`, { wide: 1 })}
      ${field(T("Other names people search for (comma-separated)", "其他常用名称（用逗号分隔）"), `<input class="k-field" name="aliases" placeholder="${esc(T("Acronyms, a Chinese name", "缩写、中文名"))}" value="${esc(base && base.aliases ? base.aliases.join(", ") : "")}">`, { wide: 1 })}
      ${field(T("Main link", "主链接"), `<input class="k-field" name="url" placeholder="https://" value="${esc(base ? base.channels[0].url : "")}">`, { req: 1 })}
      ${field(T("Other channels", "其他渠道"), `<textarea class="k-textarea" name="channels" placeholder="Discord | https://discord.gg/…">${esc(base ? base.channels.slice(1).map((k) => `${k.label} | ${k.url}`).join("\n") : "")}</textarea>`, { wide: 1, hint: T("One per line: label | link", "每行一个：名称 | 链接") })}
      ${field(T("Call title", "征集标题"), `<input class="k-field" name="call_title" placeholder="${esc(T("e.g. Tasks for version 2", "例如：第二版任务征集"))}">`)}${field(T("Call deadline", "征集截止日期"), `<input class="k-field" name="call_closes" type="date">`, { hint: T("Leave empty for a rolling call.", "常年开放请留空。") })}
      <div class="btns wide">${SUBMIT.repo ? `<button type="button" class="btn primary" data-a="issue">${T("Send as a GitHub issue", "作为 GitHub issue 提交")}</button>` : ""}${SUBMIT.email ? `<button type="button" class="btn" data-a="mail">${T("Send by email", "通过邮件发送")}</button>` : ""}
        <button type="button" class="btn${SUBMIT.repo || SUBMIT.email ? "" : " primary"}" data-a="dl">${T("Download JSON", "下载 JSON")}</button><button type="button" class="btn" data-a="copy">${T("Copy JSON", "复制 JSON")}</button></div></form>`;
    jp.innerHTML = `<pre class="json" id="ojs" data-scroll-ok></pre>
      <h4>${T("Planned for organizers and partners", "为组织者和合作方规划的功能")} <span class="chip cat" data-c="apricot">${T("not built yet", "尚未实现")}</span></h4>
      <ul class="plan"><li><b>${T("Verified listing", "认证条目")}</b> ${T("Organizers confirm their entry; it shows as checked and stays up to date through the submissions API.", "组织者确认条目，显示为已核实，并通过提交 API 保持更新。")}</li>
        <li><b>${T("Call alerts", "征集提醒")}</b> ${T("Contributors follow topics and get told when a matching call opens.", "贡献者关注领域，有匹配征集开放时收到通知。")}</li>
        <li><b>${T("Contributor pipeline", "贡献者渠道")}</b> ${T("Organizers receive applications with the matching profile attached.", "组织者收到附带匹配资料的申请。")}</li>
        <li><b>${T("Expert search for partners (paid)", "合作方专家搜索（付费）")}</b> ${T("Labs search contributors who opted in; contact details only when the contributor accepts.", "实验室搜索主动公开资料的贡献者；只有贡献者同意后才共享联系方式。")}</li></ul>
      <p class="muted small">${T("Planned API: api/openapi.yaml. Data shape: schema/community.schema.json.", "规划中的 API：api/openapi.yaml。数据结构：schema/community.schema.json。")}</p>`;
    const f = $("#ofm", fp), val = (n) => (f.elements[n].value || "").trim(), on = (n) => $$(`[data-fc="${n}"] .chip.on`, f).map((b) => b.dataset.k);
    const entry = () => { const id = val("name").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
      const channels = [{ kind: "website", label: val("name") || "Website", url: val("url") }].concat(val("channels").split("\n").map((l) => l.split("|").map((s) => s.trim())).filter((p) => p[1])
        .map(([label, url]) => ({ kind: /github/.test(url) ? "github" : /discord/.test(url) ? "discord" : /arxiv|doi/.test(url) ? "paper" : "website", label, url })));
      const calls = val("call_title") ? [{ title: val("call_title"), format: on("formats")[0] || "task_call", opens: null, closes: val("call_closes") || null, url: val("url"), note: "" }] : [];
      return { id, name: val("name"), org: val("org"), formats: on("formats"), builds: on("builds"), status: val("status"), started: val("started") || null, ended: null, summary: val("summary"),
        contribute: val("contribute").split("\n").map((s) => s.trim()).filter(Boolean), asks: [], credit: on("credit"), credit_note: val("credit_note"), level: val("level"), commitment: val("commitment"),
        skills: on("skills"), domains: on("domains"), regions: on("regions"), ...(val("eligibility") ? { eligibility: val("eligibility") } : {}),
        ...(val("aliases") ? { aliases: val("aliases").split(/[,，]/).map((x) => x.trim()).filter(Boolean) } : {}), channels, events: [], calls, verify: "unchecked", checked: S.isoDay(new Date()) }; };
    const check = () => { let ok = true; ["name", "org", "summary", "contribute", "url"].forEach((n) => { const bad = !val(n) || (n === "url" && !/^https:\/\//.test(val(n))); f.elements[n].closest(".field").classList.toggle("bad", bad); if (bad) ok = false; });
      if (!ok) toast(T("Fill in the required fields (the link must start with https://)", "请填写必填项（链接需以 https:// 开头）"), "warn"); return ok; };
    const preview = () => { $("#ojs", jp).textContent = JSON.stringify(entry(), null, 2); };
    const body = () => `${base && !base._lead ? `Correction to ${base.id}` : "New listing"}\n\n\`\`\`json\n${JSON.stringify(entry(), null, 2)}\n\`\`\`\n`, ttl = () => `${base && !base._lead ? "Correction" : "Listing"}: ${entry().name || "community"}`;
    f.onclick = (e) => { const c = e.target.closest("[data-fc] .chip"); if (c) { c.classList.toggle("on"); preview(); return; }
      const a = e.target.closest("[data-a]"); if (!a || !check()) return;
      if (a.dataset.a === "dl") { const d = entry(); download(`${d.id || "community"}.json`, JSON.stringify(d, null, 2)); toast(T("Entry downloaded", "已下载条目")); }
      if (a.dataset.a === "copy") copyText(JSON.stringify(entry(), null, 2), T("JSON copied", "已复制 JSON"));
      if (a.dataset.a === "issue") window.open(`https://github.com/${SUBMIT.repo}/issues/new?title=${encodeURIComponent(ttl())}&labels=listing&body=${encodeURIComponent(body().slice(0, 6000))}`, "_blank", "noopener");
      if (a.dataset.a === "mail") location.href = `mailto:${SUBMIT.email}?subject=${encodeURIComponent(ttl())}&body=${encodeURIComponent(body().slice(0, 1800))}`; };
    f.oninput = preview; preview();
  };
  S.tours.organizers = () => [{ sel: '[data-pid="oform"]', title: ["Entry form", "条目表单"], body: ["The same fields the site filters and matches on. Fields marked * are required.", "与网站筛选和匹配使用的字段相同，带 * 的为必填。"] },
    { sel: '[data-pid="ojson"]', title: ["The entry as JSON", "JSON 条目"], body: ["Updates as you type. Download or copy it and send it to the maintainers.", "随输入实时更新。下载或复制后发给维护者。"] }];

  /* ================= Saved ================= */
  S.tabs.saved = (el) => {
    const shared = (Page.param("ids") || "").split(",").filter((id) => Store.byId.has(id)), mine = [...saved.get()].filter((id) => Store.byId.has(id));
    const ids = shared.length ? shared : mine, list = ids.map((id) => Store.byId.get(id)), board = Page.board(el);
    const dated = list.flatMap((c) => c.calls.filter((k) => k.closes && (k._state === "open" || k._state === "upcoming")).map((k) => ({ c, k }))).sort((a, b) => a.k.closes.localeCompare(b.k.closes));
    const card = (c) => { const k = nextCall(c); return `<div class="ccard js-open" data-id="${esc(c.id)}" tabindex="0" role="button"><div class="cct"><b>${esc(c.name)}</b>${starBtn(c.id)}</div><span class="muted">${esc(c.org)}</span>
      <p>${esc(S.sum(c))}</p><div class="tags">${statusTag(c.status)}${formatTag(c.formats[0])}${k && k.closes ? `<span class="tag${soon(k) ? " due-soon" : ""}">${esc(shortDue(k))}</span>` : ""}</div></div>`; };
    if (!list.length) {
      const p = Page.panel(board, 5, T("Nothing saved yet", "还没有收藏"), { id: "sempty", lede: T("Press the star on any community and it appears here. The list stays in this browser; nothing is sent anywhere.", "点击任意社区的星标，它就会出现在这里。列表只保存在本浏览器，不会发送到任何地方。") });
      p.innerHTML = `<div class="btns"><a class="btn primary" href="#home">${T("Start on Home", "从首页开始")}</a><a class="btn" href="#match">${T("Find a match", "去匹配")}</a></div>`;
      const up = Store.all.filter((c) => c._accepting && nextCall(c) && nextCall(c).closes).sort((x, y) => nextCall(x).closes.localeCompare(nextCall(y).closes)).slice(0, 6);
      const q = Page.panel(board, 7, T("Deadlines coming up, to start with", "即将截止，可以先从这些开始"), { id: "sup", n: up.length });
      q.innerHTML = `<div class="ccards">${up.map(card).join("")}</div>`; return;
    }
    const p = Page.panel(board, 7, shared.length ? T("A shared list", "分享的列表") : T("Saved communities", "收藏的社区"), { id: "slist", n: list.length,
      lede: shared.length ? T("Someone shared these communities with you. Add them to your own Saved list to keep them.", "有人与你分享了这些社区。加入你的收藏即可保留。") : T("Kept in this browser. Share the list as a link or put its deadlines in your calendar.", "保存在本浏览器。可以分享为链接，或把截止日期加入日历。") });
    p.innerHTML = `<div class="btns">${shared.length ? `<button class="btn primary" data-a="add">${T("Add all to my Saved", "全部加入我的收藏")}</button>` : `<button class="btn primary" data-a="share">${ico("link", 14)} ${T("Copy a link to this list", "复制列表链接")}</button>`}
      ${dated.length ? `<button class="btn" data-a="ics">${ico("cal", 14)} ${T("Download deadlines (.ics)", "下载截止日期（.ics）")}</button>` : ""}<button class="btn" data-a="csv">${T("Download as CSV", "下载 CSV")}</button>${shared.length ? "" : `<button class="btn quiet" data-a="clear">${T("Clear the list", "清空列表")}</button>`}</div>
      <div class="ccards">${list.map(card).join("")}</div>`;
    const d = Page.panel(board, 5, T("Deadlines", "截止日期"), { id: "sdl", n: dated.length });
    d.innerHTML = dated.length ? `<div class="rows">${dated.map(({ c, k }) => { const n = dayDiff(k.closes); return `<button class="srow js-open" data-id="${esc(c.id)}"><span class="sn"><b>${esc(c.name)}</b><small>${esc(k.title)}</small></span><span class="sd ${n <= 14 ? "hot" : ""}"><b class="tnum">${Math.max(0, n)}</b><small>${T("days", "天")} · ${esc(shortDate(k.closes))}</small></span></button>`; }).join("")}</div>`
      : `<p class="muted">${T("None of these has a dated call open now.", "这些社区目前都没有开放的限期征集。")}</p>`;
    p.onclick = (e) => { const a = e.target.closest("[data-a]"); if (!a) return;
      if (a.dataset.a === "share") copyText(`${location.origin}${location.pathname}#saved?ids=${ids.join(",")}`, T("Link copied. Anyone with it sees this list.", "已复制链接，拿到链接的人都能看到这个列表。"));
      if (a.dataset.a === "ics") downloadIcs("saved-deadlines.ics", dated);
      if (a.dataset.a === "csv") { const qq = (s) => `"${String(s ?? "").replace(/"/g, '""')}"`; download("saved-communities.csv", [["name", "org", "status", "next deadline", "credit", "link"], ...list.map((c) => [c.name, c.org, c.status, (nextCall(c) || {}).closes || "", c.credit.join(" "), (startLink(c) || {}).url || ""])].map((r) => r.map(qq).join(",")).join("\n"), "text/csv"); }
      if (a.dataset.a === "clear") { if (!confirm(T("Remove every saved community?", "移除所有收藏？"))) return; ls.set("saved", []); Page.setCount("saved", null); Page.redraw(); toast(T("Cleared", "已清空")); }
      if (a.dataset.a === "add") { const s = saved.get(); shared.forEach((id) => s.add(id)); ls.set("saved", [...s]); Page.setCount("saved", s.size); toast(T(`Added ${shared.length}`, `已加入 ${shared.length} 个`)); Page.setParam("ids", null); Page.redraw(); } };
  };
  S.tours.saved = () => [{ sel: '[data-pid="slist"], [data-pid="sempty"]', title: ["Saved", "收藏"], body: ["Communities you starred, kept in this browser. Share the list as a link, download its deadlines or a CSV.", "你收藏的社区，保存在本浏览器。可以分享为链接，下载截止日期或 CSV。"] }];

  /* ================= About ================= */
  S.tabs.about = (el) => {
    const all = Store.all, cnt = (f) => all.filter(f).length, board = Page.board(el);
    const p0 = Page.panel(board, 12, T("How much of the list is checked", "核实情况"), { id: "kpis", lede: T("Each entry stores what was true on the day it was checked and how it was checked. Click a number to see those communities.", "每个条目都保存核实当天的情况和核实方式。点击数字查看对应的社区。") });
    const kp = [{ label: ["Communities listed", "收录的社区"], value: all.length, kind: "count", href: "directory" },
      { label: ["Accepting now", "正在接受贡献"], value: cnt((c) => c._accepting), kind: "count", base: { n: cnt((c) => c._accepting), of: all.length }, href: "directory" },
      { label: ["Checked on an official page", "在官方页面核实"], value: cnt((c) => c.verify === "checked"), kind: "count", base: { n: cnt((c) => c.verify === "checked"), of: all.length }, href: "directory" },
      { label: ["From a secondary source", "来自二手来源"], value: cnt((c) => c.verify === "secondary"), kind: "count", href: "directory" },
      { label: ["Status unclear", "状态待确认"], value: cnt((c) => c.status === "check"), kind: "count", href: "directory" },
      { label: ["Calls not confirmed", "未确认的征集"], value: Store.opps.filter((o) => o.state === "check").length, kind: "count", href: "opps?w=check" }];
    const kh = document.createElement("div"); p0.appendChild(kh); KPI.strip(kh, { items: kp, quiet: true, t: Page.t });
    kh.classList.add("kp-links"); kh.onclick = (e) => { const n = e.target.closest(".kp-si"); if (n) location.hash = kp[+n.dataset.i].href; };

    const p1 = Page.panel(board, 12, T("How the formats differ", "各种参与方式的区别"), { id: "formats", n: FORMATS().length, lede: T("Every entry and every call has one of these formats. Counts open those rows.", "每个条目和每个征集都属于其中一种方式。点击数字打开对应的行。") });
    const frows = FAMILIES().flatMap((fm) => FORMATS().filter((f) => Store.vocab.format[f].family === fm).map((f) => { const v = Store.vocab.format[f];
      return { key: f, name: L("format", f), group: L("family", fm), who: T(...v.who), time: T(...v.time), team: T(...v.team), reward: T(...v.reward), open: Store.opps.filter((x) => x.format === f && S.live(x)).length, comms: cnt((c) => c.formats.includes(f)) }; }));
    DataTable(p1, { id: "about_formats", name: "ai-formats", rows: frows, t: Page.t, per: "all",
      cols: [{ k: "name", label: ["Format", "参与方式"], w: 200, wrap: true, fmt: (v, r) => `<span class="fcell">${ico("f_" + r.key, 15)}<b>${esc(v)}</b></span>`, text: (v) => v },
        { k: "group", label: ["Group", "分组"], w: 130, wrap: true }, { k: "who", label: ["Who can take part", "谁能参加"], w: 190, wrap: true }, { k: "time", label: ["Time", "时间"], w: 140, wrap: true },
        { k: "team", label: ["Team", "团队"], w: 110, wrap: true }, { k: "reward", label: ["Usual reward", "常见回报"], w: 190, wrap: true },
        { k: "open", label: ["Open now", "正在开放"], r: true, w: 84, fmt: (v, r) => `<a href="#opps?f=${r.key}">${v}</a>`, text: (v) => String(v) },
        { k: "comms", label: ["Communities", "社区"], r: true, w: 100, fmt: (v, r) => `<a href="#opps?f=${r.key}">${v}</a>`, text: (v) => String(v) }] });

    /* formats on the left, what you get on the right (templates/charts sankey): band width = open opportunities */
    const p2 = Page.panel(board, 7, T("What each format gives back", "每种方式的回报"), { id: "flow", height: 420, lede: T("Open today. An opportunity can give more than one kind of credit, so it can feed more than one band.", "今天开放。一个机会可能提供多种回报，所以可能出现在多条带上。") });
    const openC = Store.opps.filter(S.live).filter((o) => o.c.host !== "company"), CR = Object.keys(Store.vocab.credit).filter((k) => k !== "none");
    const nodes = [...FORMATS().filter((f) => openC.some((o) => o.format === f)).map((f) => ({ id: "f_" + f, col: 0, name: L("format", f) })), ...CR.filter((k) => openC.some((o) => o.c.credit.includes(k))).map((k) => ({ id: "c_" + k, col: 1, name: L("credit", k) }))];
    const links = []; FORMATS().forEach((f) => CR.forEach((k) => { const n = openC.filter((o) => o.format === f && o.c.credit.includes(k)).length; if (n) links.push({ source: "f_" + f, target: "c_" + k, value: n }); }));
    Charts.mount(p2, { type: "sankey", data: { nodes, links }, stages: [{ en: "How you take part", zh: "参与方式" }, { en: "What you get", zh: "回报" }], valueLabel: { en: "Open opportunities", zh: "开放的机会" }, title: { en: "Formats to credit", zh: "参与方式与回报" } });

    /* how a status is worked out: the rules in order, the first that applies decides */
    const p3 = Page.panel(board, 5, T("How a status is worked out", "状态如何得出"), { id: "ladder", lede: T("Dated calls move the stored status on by themselves, so an expired call never shows as open. The first rule that applies decides.", "带日期的征集会自动更新保存的状态，过期的征集不会显示为开放。第一条适用的规则决定结果。") });
    const RULES = [[1, T("A dated call is open today", "今天有一个限期征集正在开放"), "open"], [2, T("Stored as rolling, by invitation or unclear: kept. A call that is not confirmed makes it unclear", "保存为常年开放、仅限邀请或待确认：保持不变。征集未确认时标为待确认"), ""],
      [3, T("A call opens later", "有征集稍后开放"), "upcoming"], [4, T("A call is open with no deadline", "有无截止日期的征集正在开放"), "open"], [5, T("The last call closed and the program runs in rounds", "最后一个征集已截止，且项目按轮次举办"), "between"], [6, T("Otherwise", "其他情况"), "closed"]];
    p3.innerHTML = `<label class="lpick">${T("Trace one community", "查看某个社区的判定过程")} <select class="k-field" id="ladPick"><option value="">${T("All communities (counts)", "全部社区（按规则统计）")}</option>${[...all].sort((a, b) => a.name.localeCompare(b.name)).map((c) => `<option value="${esc(c.id)}">${esc(c.name)}</option>`).join("")}</select></label>
      <div class="ladder">${RULES.map(([i, t, st]) => { const n = cnt((c) => c._rule === i); return `<div class="lr" data-rule="${i}"><span class="li">${i}</span><span class="lt">${esc(t)}</span><span class="lres">${st ? statusTag(st) : `<span class="muted">${T("stored", "保存的")}</span>`}</span><span class="ln tnum">${n}</span></div>`; }).join("")}</div><p class="lwhy" id="ladWhy"></p>`;
    $("#ladPick", p3).onchange = (e) => { const c = Store.byId.get(e.target.value);
      $$(".lr", p3).forEach((r) => { const k = +r.dataset.rule; r.classList.toggle("hit", !!c && k === c._rule); r.classList.toggle("after", !!c && k > c._rule); });
      $("#ladWhy", p3).innerHTML = c ? `${T("Decided by rule", "由规则")} ${c._rule} → ${statusTag(c.status)} (${T("stored:", "保存为：")} ${esc(L("status", c._stored))}, ${c.calls.length} ${T(c.calls.length === 1 ? "call" : "calls", "个征集")}) · <a href="#" class="js-open" data-id="${esc(c.id)}">${T("Open details", "查看详情")}</a>` : ""; };

    /* how the list is made (templates/flows stages): watch, candidates, human check, listed */
    const L0 = Store.leads, cand = L0.leads.filter((l) => !l.state || l.state === "new"), reviewed = L0.leads.filter((l) => l.state && l.state !== "new");
    const p4 = Page.panel(board, 12, T("How the list is made", "列表如何整理"), { id: "pipe", height: 240, lede: T("Scripts watch known pages and search for new efforts; nothing is published automatically. A person checks each candidate against its own pages before it is listed.", "脚本监测已知页面并搜索新项目，不会自动发布。每个候选都由人工对照其官方页面核实后才收录。") });
    p4.style.display = "flex";
    Flows.mount(p4, { view: "stages", data: { nodes: [
      { id: "watch", label: T("Automatic search", "自动搜索"), sub: T("arXiv, GitHub, Hugging Face", "arXiv、GitHub、Hugging Face"), count: L0.leads.length },
      { id: "cand", label: T("Candidates", "候选"), sub: T("waiting for a check", "等待核实"), count: cand.length },
      { id: "check", label: T("Human check", "人工核实"), sub: T("official page or not", "是否为官方页面"), count: reviewed.length },
      { id: "listed", label: T("Listed", "收录"), sub: T("with the date checked", "注明核实日期"), count: all.length }],
      edges: [{ source: "watch", target: "cand" }, { source: "cand", target: "check" }, { source: "check", target: "listed" }] } });

    const p5 = Page.panel(board, 12, T("Candidates waiting for a check", "等待核实的候选"), { id: "cands", n: cand.length, lede: T("Possible new communities the automatic search found. None has been checked; open one, and if it really invites outside contributors, list it.", "自动搜索找到的可能的新社区，都未经核实。请打开查看，确认确实邀请外部贡献后再提交。") });
    DataTable(p5, { id: "candidates", name: "candidates", t: Page.t, rows: cand.map((l) => ({ title: l.title, url: l.url, source: l.source, date: l.date || "", score: l.score || 0, signals: (l.signals || []).join(", ") })),
      defaultSort: [["score", -1]], defaultText: ["highest score first", "分数高的在前"],
      cols: [{ k: "title", label: ["Candidate", "候选"], w: 320, wrap: true, fmt: (v, r) => `<a href="${esc(r.url)}" target="_blank" rel="noopener">${esc(v)}</a>`, text: (v) => v },
        { k: "source", label: ["Found on", "来源"], w: 110 }, { k: "date", label: ["Date", "日期"], w: 110, fmt: (v) => esc(v ? shortDate(v) : ""), text: (v) => (v ? shortDate(v) : "") },
        { k: "score", label: ["Score", "分数"], r: true, w: 80 }, { k: "signals", label: ["Signal words", "信号词"], wrap: true, w: 220 },
        { k: "url", label: ["", ""], w: 96, nosort: true, fmt: (v) => `<a href="#organizers?lead=${encodeURIComponent(v)}">${T("List it", "提交")}</a>`, text: () => "" }] });

    const regionLine = Object.keys(Store.vocab.regions || {}).filter((r) => r !== "Global").map((r) => `${L("regions", r)} ${cnt((c) => (c.regions || []).includes(r))}`).join(T(", ", "，"));
    const p6 = Page.panel(board, 12, T("Sources, limits and terms", "来源、局限与术语"), { id: "terms" });
    const gl = (g) => Object.keys(Store.vocab[g]).map((k) => `<dt>${esc(L(g, k))}</dt><dd>${esc(hint(g, k) || "")}</dd>`).join("");
    p6.innerHTML = `<div class="pg-cols">
      <div><h4>${T("Where entries come from", "条目来源")}</h4><p>${T("Each entry was written from the project's own pages, papers and announcements, and says how it was checked: on an official page on the date shown, from a news or aggregator page, or from papers without a fresh check. Dates and money change often, so open the call page before you plan around a deadline.", "每个条目都根据项目自己的页面、论文和公告整理，并注明核实方式：在所示日期对照官方页面、来自新闻或汇总页面，或根据论文整理但未重新核实。日期和金额经常变化，安排前请先打开征集页面确认。")}</p>
        <p>${T("A community is listed when people outside the organising team can contribute work to it. Closed efforts stay listed because their papers show how credit was handled and their teams often run another round.", "只要组织团队之外的人可以贡献，就会收录。已结束的项目也保留，因为它们的论文说明了署名方式，团队也常常开始下一轮。")}</p></div>
      <div><h4>${T("Known limits", "已知局限")}</h4><p>${T(`Still weighted toward English-language efforts (${regionLine}). Chinese summaries are translations of the English text. The matching score is a simple rule, not a learned model. Accounts are not offered.`, `仍以英文项目为主（${regionLine}）。中文介绍译自英文原文。匹配分数是简单规则，不是训练出来的模型。网站不提供账号。`)}</p></div>
      <div><h4>${T("Status", "状态")}</h4><dl class="gloss">${gl("status")}</dl></div><div><h4>${T("What you get", "回报")}</h4><dl class="gloss">${gl("credit")}</dl></div>
      <div><h4>${T("How you take part", "参与方式")}</h4><dl class="gloss">${gl("format")}</dl></div><div><h4>${T("Experience", "经验")}</h4><dl class="gloss">${gl("level")}</dl></div></div>`;
  };
  S.tours.about = () => [{ sel: '[data-pid="kpis"]', title: ["How much is checked", "核实情况"], body: ["Click a number to see those communities.", "点击数字查看对应的社区。"] },
    { sel: '[data-pid="formats"]', title: ["How the formats differ", "各种参与方式的区别"], body: ["Who can join, the time, the team and the usual reward per format.", "每种方式谁能参加、需要多久、团队和常见回报。"] },
    { sel: '[data-pid="flow"]', title: ["What each format gives back", "每种方式的回报"], body: ["Hover a format or credit to light its bands.", "悬停参与方式或回报，突出显示相关的带。"] },
    { sel: '[data-pid="ladder"]', title: ["How a status is worked out", "状态如何得出"], body: ["Pick a community to see which rule decided its status.", "选一个社区，查看是哪条规则决定了它的状态。"] },
    { sel: '[data-pid="cands"]', title: ["Candidates", "候选"], body: ["What the automatic search found, waiting for a person to check it.", "自动搜索找到、等待人工核实的候选。"] }];
})();
