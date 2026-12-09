/* Opportunities: every way to take part right now, one row each. Filters on the left, the list in the middle,
   the selected opportunity on the right (on narrow screens it opens in the details panel instead). */
(function () {
  const A = window.App, { $, $$, esc, T, L, ico } = A;

  /* when an opportunity can be taken up; closed ones older than 120 days are left out of this page */
  const WHEN = ["soon", "open", "nodeadline", "anytime", "upcoming", "check", "closed"];
  const whenOf = (o) => o.state === "open" ? (A.dayDiff(o.closes) <= 14 ? "soon" : "open") : o.state === "rolling" ? "nodeadline" : o.state;
  const WHEN_L = {
    soon: ["Closing within 14 days", "14 天内截止"], open: ["Open, later deadline", "开放中，截止较晚"], nodeadline: ["Open, no deadline", "开放中，无截止日期"],
    anytime: ["Join any time", "随时加入"], upcoming: ["Opening soon", "即将开放"], check: ["Not confirmed", "未确认"], closed: ["Closed recently", "最近截止"],
  };
  const WHEN_H = {
    soon: ["A dated call that closes in the next two weeks.", "两周内截止的限期征集。"], open: ["A dated call that is open now and closes later.", "正在开放、截止日期较晚的限期征集。"],
    nodeadline: ["A call that is open now with no published deadline.", "正在开放、没有公布截止日期的征集。"],
    anytime: ["No call needed: the community takes contributions every day.", "不需要等征集：这个社区每天都接受贡献。"],
    upcoming: ["Announced, not open yet. Save it to remember.", "已公布但尚未开放，可以先收藏。"],
    check: ["Seen on a secondary source or a page we could not read. Not counted as open; check the call page first.", "来自二手来源或无法读取的页面，不计入开放数量；请先核对征集页面。"], closed: ["Closed in the last 120 days. Many run again; watch for the next round.", "过去 120 天内截止。很多会再办，可以关注下一轮。"],
  };
  const NO_APPLY = new Set(["task_call", "open_source", "micro", "competition", "hackathon"]);
  const FAC = [
    { g: "when", p: "w", list: true, label: ["When", "时间"], keys: () => WHEN, val: (o) => [whenOf(o)], lab: (k) => T(...WHEN_L[k]), tip: (k) => T(...WHEN_H[k]) },
    { g: "format", p: "f", label: ["How you take part", "参与方式"], keys: () => Object.keys(Store.vocab.format), val: (o) => [o.format], lab: (k) => L("format", k), term: "format", ico: true, family: true, list: true },
    { g: "credit", p: "cr", label: ["What you get", "回报"], keys: () => Object.keys(Store.vocab.credit), val: (o) => o.c.credit, lab: (k) => L("credit", k), term: "credit", dot: (k) => `var(--cr-${k})` },
    { g: "level", p: "lv", label: ["Experience", "经验要求"], keys: () => Object.keys(Store.vocab.level), val: (o) => [o.c.level], lab: (k) => L("level", k), term: "level" },
    { g: "domains", p: "dm", label: ["Topics", "领域"], keys: () => Store.vocab.domains, val: (o) => o.c.domains, lab: (k) => L("domains", k), more: true },
    { g: "builds", p: "bd", label: ["The work becomes", "成果是"], keys: () => Object.keys(Store.vocab.builds), val: (o) => o.c.builds, lab: (k) => L("builds", k), term: "builds", more: true },
    { g: "host", p: "h", label: ["Run by", "主办方"], keys: () => ["community", "company"], val: (o) => [o.c.host || "community"], lab: (k) => k === "company" ? T("Companies", "公司") : T("Open projects and nonprofits", "开放项目和非营利机构"), more: true },
    { g: "regions", p: "rg", label: ["Where", "地区"], keys: () => Object.keys(Store.vocab.regions || {}), val: (o) => (o.c.regions && o.c.regions.length ? o.c.regions : ["Global"]), lab: (k) => L("regions", k), more: true },
  ];
  const LENSES = [
    { k: "soon", label: ["Closing in 14 days", "14 天内截止"], set: { when: ["soon"] } },
    { k: "coauthor", label: ["Co-authorship", "论文署名"], set: { credit: ["coauthor"] } },
    { k: "money", label: ["Paid or prizes", "有报酬或奖金"], set: { credit: ["paid", "prize"] } },
    { k: "beginner", label: ["Beginner-friendly", "新手友好"], set: { level: ["beginner"] } },
    { k: "noapply", label: ["No application", "无需申请"], set: { format: [...NO_APPLY] } },
  ];
  /* without a deadline to sort by, show first what gives contributors the most: a stated reward, co-authorship, pay,
     mentorship; then beginner-friendly and checked entries */
  const worth = (o) => (o.k && o.k.reward ? 2 : 0) + (o.c.credit.includes("coauthor") ? 3 : 0) + (o.c.credit.some((x) => x === "paid" || x === "prize") ? 2 : 0)
    + (o.c.credit.includes("mentorship") ? 1 : 0) + (o.c.level === "beginner" ? .5 : 0) + (o.c.verify === "checked" ? .5 : 0);
  A.worth = worth;
  const co = (o) => o.c.host === "company";
  const pool = () => Store.opps.filter((o) => o.state !== "closed" || (o.closes && A.dayDiff(o.closes) >= -120));
  const isWide = () => matchMedia("(min-width: 1280px)").matches;

  const page = {
    F: null, sel: null, group: "when",
    render(el) {
      const p = new URLSearchParams(location.hash.split("?")[1] || "");
      this.F = Object.fromEntries(FAC.map((f) => [f.g, new Set((p.get(f.p) || "").split(",").filter(Boolean))]));
      this.F.q = p.get("q") || ""; this.group = p.get("g") || "when"; this.sel = p.get("o") || null;
      el.innerHTML = `<div class="crumbs">${T("Explore", "浏览")} / ${T("Opportunities", "参与机会")}</div>
        <h1>${T("Ways to take part right now", "现在就能参与的机会")}</h1>
        <p class="lede">${T("Every call, competition, hackathon, program and open project in one list, one row each. Rows are grouped by when you can start; the icon says how you take part.",
          "所有征集、竞赛、黑客松、项目班和开放项目都在这一张列表里，每行一个。按什么时候可以开始分组，图标表示参与方式。")}<span class="xl-only">${T(" Pick a row to read it on the right.", "点击一行，在右侧查看详情。")}</span></p>
        <div class="fresh" id="ofresh"></div>
        <div class="panel obar" id="ofac"><div class="obr">${ico("search", 16)}<input class="search" id="oq" type="search" placeholder="${T("Search calls and communities", "搜索征集和社区")}" value="${esc(this.F.q)}">
            <div class="opills" id="opills"></div></div><div class="lenses" id="olens"></div><div class="oact" id="oact"></div></div>
        <div class="opps" id="opps">
          <section class="panel olist" id="olist"><header>${ico("list", 15)}<h3>${T("Opportunities", "参与机会")}</h3><span class="sub" id="olsub"></span>
              <span class="tools"><button class="ibtn" id="oexp" title="${T("Expand all groups (e)", "展开全部分组（e）")}" aria-label="${T("Expand all", "全部展开")}">${ico("plus", 14)}</button>
              <button class="ibtn" id="ofld" title="${T("Fold all groups (f)", "折叠全部分组（f）")}" aria-label="${T("Fold all", "全部折叠")}"><svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M3 8h10" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg></button>
              <span class="seg sm" id="ogrp"><span class="thumb"></span><button data-r="when">${T("By when", "按时间")}</button><button data-r="format">${T("By format", "按方式")}</button></span>
              <button class="ibtn" id="ocsv" title="${T("Download shown rows as CSV", "下载当前列表为 CSV")}" aria-label="${T("Download CSV", "下载 CSV")}">${ico("dl", 15)}</button>
              <button class="ibtn" id="oics" title="${T("Add every listed deadline to your calendar", "把列表中的截止日期全部加入日历")}">${ico("cal", 15)}</button></span></header>
            <div class="body orows" id="orows"></div></section>
          <div class="osplit" id="osplit" title="${T("Drag to resize · double-click to reset", "拖动调整宽度 · 双击还原")}"></div>
          <aside class="panel odet" id="odet"></aside>
        </div>`;
      let t = 0; $("#oq", el).oninput = (e) => { clearTimeout(t); t = setTimeout(() => { this.F.q = e.target.value.trim(); this.update(); }, 120); };
      $("#ogrp", el).onclick = (e) => { const b = e.target.closest("button"); if (!b) return; this.group = b.dataset.r; A.segThumb($("#ogrp"), this.group); this.update(); };
      $("#oexp", el).onclick = () => this.setAllFolds(false);
      $("#ofld", el).onclick = () => this.setAllFolds(true);
      $("#ocsv", el).onclick = () => {
        const q = (s) => `"${String(s ?? "").replace(/"/g, '""')}"`;
        const rows = [["title", "community", "format", "when", "closes", "reward", "level", "url"],
          ...this.shown.map((o) => [o.k ? o.k.title : o.c.name, o.c.name, L("format", o.format), whenOf(o), o.closes || "", o.k && o.k.reward ? A.rw(o.k) : o.c.credit.join(" "), L("level", o.c.level), o.k ? o.k.url : (A.startLink(o.c) || {}).url || ""])];
        A.download("ai-opportunities.csv", rows.map((r) => r.map(q).join(",")).join("\n"), "text/csv");
        A.toast(T(`Downloaded ${this.shown.length} rows`, `已下载 ${this.shown.length} 行`));
      };
      $("#oics", el).onclick = () => A.downloadIcs("ai-opportunity-deadlines.ics", this.shown.filter((o) => o.k && o.closes && o.state !== "closed").map((o) => ({ c: o.c, k: o.k })));
      this.wireSplitter(el);
      $("#orows", el).onclick = (e) => { const r = e.target.closest(".orow"); if (r && !e.target.closest("a, button")) this.pick(r.dataset.o, true); };
      $("#orows", el).onkeydown = (e) => {
        const r = e.target.closest(".orow"); if (!r) return;
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); this.pick(r.dataset.o, true); }
        if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); const all = $$(".orow", $("#orows")); const i = all.indexOf(r) + (e.key === "ArrowDown" ? 1 : -1);
          if (all[i]) { all[i].focus(); if (isWide()) this.pick(all[i].dataset.o, false); } }
      };
      requestAnimationFrame(() => A.segThumb($("#ogrp", el), this.group));
      this.update();
      if (this.sel && !isWide()) { const o = Store.oppById(this.sel); if (o) setTimeout(() => A.openDrawer(o.c.id, { focus: { k: o.k }, push: false }), 60); }
      if (!this.resizing) { this.resizing = true; addEventListener("resize", () => { if (A.current === "opps") this.detail(); }); }
    },
    /* coming back: a bare link keeps the page as it was left; a link with other filters applies them; a link naming
       an opportunity selects it */
    onShow() {
      const p = new URLSearchParams(location.hash.split("?")[1] || ""), o = p.get("o"); p.delete("o"); p.delete("tour");
      const qs = p.toString();
      if (qs && qs !== this.lastQs) { this.render($('.page[data-page="opps"]')); return; }
      if (!qs && this.lastQs) history.replaceState(null, "", `#/opps?${this.lastQs}${this.sel ? "&o=" + encodeURIComponent(this.sel) : ""}`);
      A.segThumb($("#ogrp"), this.group);
      if (o && o !== this.sel) { if (!this.shown.some((x) => x.id === o)) { FAC.forEach((f) => this.F[f.g].clear()); this.F.q = ""; $("#oq").value = ""; this.sel = o; this.update(); } this.pick(o, true); }
      else this.detail();
    },
    passes(o, skip) {
      for (const f of FAC) { if (f.g === skip) continue; const s = this.F[f.g]; if (s.size && !f.val(o).some((v) => s.has(v))) return false; }
      if (this.F.q && !this.qset.has(o.c.id) && !(o.k && o.k.title.toLowerCase().includes(this.F.q.toLowerCase()))) return false;
      return true;
    },
    update() {
      this.qset = this.F.q ? new Set(Search.query(this.F.q).results.map((r) => r.c.id)) : null;
      const all = pool();
      this.shown = all.filter((o) => this.passes(o));
      this.facets(); this.lenses(); this.rows();
      const live = all.filter((o) => o.state === "open" || o.state === "rolling" || o.state === "anytime");
      const soon = all.filter((o) => whenOf(o) === "soon").length, up = all.filter((o) => o.state === "upcoming").length;
      $("#ofresh").innerHTML = `<span><b class="tnum">${live.length}</b> ${T("open now", "个正在开放")}</span><span><b class="tnum">${soon}</b> ${T("close within 14 days", "个 14 天内截止")}</span>
        <span><b class="tnum">${up}</b> ${T("opening soon", "个即将开放")}</span><span>${T("Deadlines counted from today,", "截止日期按今天计算：")} ${esc(A.fmtDate(A.isoDay(Store.today)))} · ${T("entries checked up to", "条目核实至")} ${esc(A.fmtDate(Store.checkedOn))}</span>`;
      if (this.sel && !this.shown.some((o) => o.id === this.sel)) this.sel = null;
      if (!this.sel && isWide() && this.shown.length) this.sel = this.firstRow();
      this.detail();
      A.writeParams((p) => { FAC.forEach((f) => (this.F[f.g].size ? p.set(f.p, [...this.F[f.g]].join(",")) : p.delete(f.p))); this.F.q ? p.set("q", this.F.q) : p.delete("q");
        this.group !== "when" ? p.set("g", this.group) : p.delete("g"); this.sel ? p.set("o", this.sel) : p.delete("o"); });
      { const p = new URLSearchParams(location.hash.split("?")[1] || ""); p.delete("o"); this.lastQs = p.toString(); }
    },
    firstRow() { const r = $("#orows .orow"); return r ? r.dataset.o : null; },
    /* filters live in one bar: a pill per question opens its choices, and every choice that is on shows as a chip
       you can remove; the counts say how many rows each choice would leave */
    facets() {
      const F = this.F;
      const chip = (f, k) => { const n = pool().filter((o) => this.passes(o, f.g) && f.val(o).includes(k)).length, on = F[f.g].has(k);
        return `<button class="chip${f.list ? " lrow" : ""}${on ? " on" : ""}${n ? "" : " zero"}" aria-pressed="${on}" data-g="${f.g}" data-k="${esc(k)}"${f.term ? ` data-term="${f.term}:${esc(k)}"` : ""}${f.tip ? ` data-tipx="${esc(f.tip(k))}"` : ""}>${f.dot ? `<span class="dot" style="background:${f.dot(k)}"></span>` : ""}${f.ico ? ico("f_" + k, 12) : ""}${esc(f.lab(k))} <span class="c">${n}</span></button>`; };
      const body = (f) => f.family ? `<div class="famgrid">${Object.keys(Store.vocab.family).map((fam) => `<div class="famrow"><span class="fam">${esc(L("family", fam))}</span><div class="chips lchips">${f.keys().filter((k) => Store.vocab.format[k].family === fam).map((k) => chip(f, k)).join("")}</div></div>`).join("")}</div>`
        : `<div class="chips${f.list ? " lchips" : ""}">${f.keys().map((k) => chip(f, k)).join("")}</div>`;
      const PILLS = [["when"], ["format"], ["credit"], ["level"], ["more", ["domains", "builds", "host", "regions"]]];
      const fac = (g) => FAC.find((f) => f.g === g);
      const nOn = (gs) => gs.reduce((s, g) => s + F[g].size, 0);
      $("#opills").innerHTML = PILLS.map(([k, gs]) => { const groups = gs || [k], n = nOn(groups);
        return `<button class="opill${n ? " on" : ""}${this.openPill === k ? " open" : ""}" data-p="${k}" aria-expanded="${this.openPill === k}">${k === "more" ? T("More", "更多") : T(...fac(k).label)}${n ? ` <b class="tnum">${n}</b>` : ""}${ico("chev", 11)}</button>`; }).join("")
        + (this.openPill ? `<div class="opop" id="opop">${(PILLS.find((x) => x[0] === this.openPill)[1] || [this.openPill]).map((g) => { const f = fac(g);
            return `<div class="fg" data-g="${g}"><div class="fg-h"><span>${T(...f.label)}</span>${F[g].size ? `<button class="linkbtn q" data-clear="${g}">${T("clear", "清除")}</button>` : ""}</div>${body(f)}</div>`; }).join("")}
            <div class="opf"><span>${T(`${this.shown.length} of ${pool().length} shown`, `显示 ${this.shown.length} / ${pool().length}`)}</span><button class="btn" data-done="1">${T("Done", "完成")}</button></div></div>` : "");
      const act = FAC.flatMap((f) => [...F[f.g]].map((k) => `<button class="achip" data-g="${f.g}" data-k="${esc(k)}">${f.ico ? ico("f_" + k, 11) : ""}${esc(f.lab(k))}<span aria-hidden="true">×</span></button>`));
      if (F.q) act.unshift(`<button class="achip" data-q="1">“${esc(F.q)}”<span aria-hidden="true">×</span></button>`);
      $("#oact").innerHTML = act.length ? `${act.join("")}<button class="linkbtn" id="oclear">${T("Clear all", "全部清除")}</button>` : "";
      const bar = $("#ofac");
      bar.onclick = (e) => {
        const pill = e.target.closest(".opill"), ch = e.target.closest(".chip"), cl = e.target.closest("[data-clear]"), ac = e.target.closest(".achip");
        if (pill) { this.openPill = this.openPill === pill.dataset.p ? null : pill.dataset.p; this.facets(); return; }
        if (e.target.closest("[data-done]")) { this.openPill = null; this.facets(); return; }
        if (ch) { const st = F[ch.dataset.g]; st.has(ch.dataset.k) ? st.delete(ch.dataset.k) : st.add(ch.dataset.k); this.update(); }
        else if (cl) { F[cl.dataset.clear].clear(); this.update(); }
        else if (ac) { if (ac.dataset.q) { F.q = ""; $("#oq").value = ""; } else F[ac.dataset.g].delete(ac.dataset.k); this.update(); }
        else if (e.target.id === "oclear") { FAC.forEach((f) => F[f.g].clear()); F.q = ""; $("#oq").value = ""; this.update(); }
      };
      bar.onpointerover = (e) => { const c = e.target.closest("[data-tipx]"); if (!c) return; A.showTip(esc(c.dataset.tipx), e); c.addEventListener("pointerleave", A.hideTip, { once: true }); };
      if (!this.outside) { this.outside = true; document.addEventListener("pointerdown", (e) => { if (this.openPill && !e.target.closest("#ofac")) { this.openPill = null; this.facets(); } }); }
    },
    lensOn(l) { return Object.entries(l.set).every(([g, ks]) => this.F[g].size === ks.length && ks.every((k) => this.F[g].has(k))); },
    lenses() {
      const cnt = (l) => pool().filter((o) => Object.entries(l.set).every(([g, ks]) => FAC.find((f) => f.g === g).val(o).some((v) => ks.includes(v))) && o.state !== "closed" && o.state !== "check").length;
      $("#olens").innerHTML = `<span class="lh">${T("Quick picks", "快速筛选")}</span>` + LENSES.map((l) => `<button class="lens${this.lensOn(l) ? " on" : ""}" data-l="${l.k}">${esc(T(...l.label))} <b class="tnum">${cnt(l)}</b></button>`).join("");
      $("#olens").onclick = (e) => { const b = e.target.closest(".lens"); if (!b) return; const l = LENSES.find((x) => x.k === b.dataset.l); const on = this.lensOn(l);
        Object.entries(l.set).forEach(([g, ks]) => { this.F[g].clear(); if (!on) ks.forEach((k) => this.F[g].add(k)); }); this.update(); };
    },
    rows() {
      const host = $("#orows"), byDue = (a, b) => (a.closes || a.opens || "9999").localeCompare(b.closes || b.opens || "9999") || a.c.name.localeCompare(b.c.name);

      const groups = this.group === "format"
        ? Object.keys(Store.vocab.format).map((k) => ({ key: k, title: L("format", k), icon: "f_" + k, list: this.shown.filter((o) => o.format === k).sort((a, b) => WHEN.indexOf(whenOf(a)) - WHEN.indexOf(whenOf(b)) || byDue(a, b)) }))
        : WHEN.map((w) => ({ key: w, title: T(...WHEN_L[w]), list: this.shown.filter((o) => whenOf(o) === w && !co(o)).sort(w === "closed" ? (a, b) => b.closes.localeCompare(a.closes) : w === "anytime" || w === "nodeadline" ? (a, b) => worth(b) - worth(a) || a.c.name.localeCompare(b.c.name) : byDue) }));
      if (this.group !== "format") groups.push({ key: "company", title: T("Company hackathons and challenges", "公司举办的黑客松与挑战赛"), icon: "f_hackathon",
        list: this.shown.filter((o) => co(o) && o.state !== "closed").sort(byDue) });
      const fold = this.folds || (this.folds = A.ls.get("opps.folds", { closed: true }));
      if (this.sel) { const gSel = groups.find((g) => g.list.some((o) => o.id === this.sel)); if (gSel && fold[gSel.key]) fold[gSel.key] = false; }
      this.groupKeys = groups.filter((g) => g.list.length).map((g) => g.key);
      $("#olsub").textContent = `${this.shown.length} ${T("shown", "条")}`;
      if (!this.shown.length) { host.innerHTML = `<div class="empty"><b>${this.F.q ? T(`Nothing found for “${esc(this.F.q)}”`, `没有找到“${esc(this.F.q)}”`) : T("Nothing matches these filters", "没有符合这些条件的机会")}</b><button class="linkbtn" id="oclr2">${T("Clear search and filters", "清除搜索和筛选")}</button></div>`;
        $("#oclr2").onclick = () => { FAC.forEach((f) => this.F[f.g].clear()); this.F.q = ""; $("#oq").value = ""; this.update(); }; return; }
      const hidden = pool().length - this.shown.length;
      host.innerHTML = groups.filter((g) => g.list.length).map((g) => `<div class="ogrp${fold[g.key] ? " folded" : ""}" data-g="${g.key}"><button class="ogh" aria-expanded="${!fold[g.key]}" title="${T("Click to fold · Shift-click to fold or expand all", "点击折叠 · 按住 Shift 点击同时折叠或展开全部")}">${ico("chev", 12)}${g.icon ? ico(g.icon, 14) : ""}<span>${esc(g.title)}</span><span class="n tnum">${g.list.length}</span>
          <span class="gh-hint">${esc(g.key === "company" ? T("Run by companies, often to promote a product or to hire.", "由公司举办，通常为推广产品或招聘。") : this.group === "when" ? T(...WHEN_H[g.key]) : A.fmtHint(g.key))}</span></button>
        <div class="ogb">${fold[g.key] ? "" : g.list.map((o) => this.row(o)).join("")}</div></div>`).join("")
        + (hidden > 0 ? `<p class="hidden-note ohid">${T(`${hidden} more hidden by the filters`, `还有 ${hidden} 条被筛选隐藏`)} · <button class="linkbtn" id="oclr3">${T("clear filters", "清除筛选")}</button></p>` : "");
      $$(".ogh", host).forEach((b) => (b.onclick = (e) => { const k = b.parentElement.dataset.g; const next = !fold[k];
        if (e.shiftKey) (this.groupKeys || []).forEach((gk) => (fold[gk] = next)); else fold[k] = next;
        A.ls.set("opps.folds", fold); this.rows(); }));
      if ($("#oclr3", host)) $("#oclr3", host).onclick = () => { FAC.forEach((f) => this.F[f.g].clear()); this.F.q = ""; $("#oq").value = ""; this.update(); };
    },
    setAllFolds(v) { const fold = this.folds || (this.folds = A.ls.get("opps.folds", { closed: true })); (this.groupKeys || []).forEach((k) => (fold[k] = v)); A.ls.set("opps.folds", fold); this.rows(); },
    wireSplitter(el) {
      const box = $("#opps", el), sp = $("#osplit", el);
      let detW = A.ls.get("opps.detW", 430);
      const apply = () => { box.style.gridTemplateColumns = isWide() ? `minmax(360px, 1fr) 8px ${detW}px` : ""; };
      apply(); addEventListener("resize", () => { if (A.current === "opps") apply(); });
      sp.onpointerdown = (e) => {
        if (!isWide()) return;
        A.hideTip(); sp.setPointerCapture(e.pointerId); sp.classList.add("drag");
        const x0 = e.clientX, w0 = detW; let raf = 0, last = e;
        const block = (ev) => ev.preventDefault(); document.addEventListener("selectstart", block);
        sp.onpointermove = (m) => { last = m; if (!raf) raf = requestAnimationFrame(() => { raf = 0; detW = Math.max(320, Math.min(680, Math.round(w0 - (last.clientX - x0))));
          box.style.gridTemplateColumns = `minmax(360px, 1fr) 8px ${detW}px`; A.showReadout(`${detW} px`, last); }); };
        const end = () => { sp.onpointermove = null; sp.onpointerup = null; sp.onpointercancel = null; sp.classList.remove("drag");
          document.removeEventListener("selectstart", block); A.hideReadout(); A.ls.set("opps.detW", detW); };
        sp.onpointerup = end; sp.onpointercancel = end;
      };
      sp.ondblclick = () => { detW = 430; A.ls.set("opps.detW", detW); apply(); };
    },
    row(o) {
      const c = o.c, k = o.k, n = o.closes ? A.dayDiff(o.closes) : null, w = whenOf(o);
      const due = w === "soon" || w === "open" ? `<b class="tnum">${n <= 0 ? T("today", "今天") : n}</b><small>${n > 0 ? T(n === 1 ? "day" : "days", "天") + " · " : ""}${esc(A.shortDate(o.closes))}</small>`
        : w === "upcoming" ? `<small>${T("opens", "开放")}</small><b class="sm">${esc(A.shortDate(o.opens || ""))}</b>`
        : w === "closed" ? `<small>${T("closed", "截止于")}</small><b class="sm">${esc(A.shortDate(o.closes))}</b>`
        : w === "check" ? `<b class="sm unconf">${T("Not confirmed", "未确认")}</b>` : `<b class="sm">${w === "anytime" ? T("Any time", "随时") : T("No deadline", "无截止")}</b>`;
      const reward = k && k.reward ? esc(A.rw(k)) : c.credit.filter((x) => x !== "none").slice(0, 2).map((x) => esc(L("credit", x))).join(" · ") || `<span class="muted">${T("No formal credit", "无正式回报")}</span>`;
      return `<div class="orow${this.sel === o.id ? " sel" : ""} w-${w}" data-o="${o.id}" tabindex="0" role="button" aria-label="${esc(k ? k.title : c.name)}">
        <span class="oi" data-term="format:${o.format}">${ico("f_" + o.format, 16)}</span>
        <div class="om"><div class="ot">${esc(k ? k.title : c.name)}</div><div class="os"><span class="who">${k ? esc(c.name) : esc(c.org)}</span><span class="rw">${reward}</span>${c.level === "beginner" ? `<span class="lv-b">${esc(L("level", "beginner"))}</span>` : ""}</div></div>
        <div class="odue ${n != null && n >= 0 && n <= 7 && w !== "closed" ? "hot" : w === "soon" ? "warm" : ""}">${due}</div>${A.starBtn(c.id)}</div>`;
    },
    pick(id, user) {
      this.sel = id; $$(".orow", $("#orows")).forEach((r) => r.classList.toggle("sel", r.dataset.o === id));
      A.writeParams((p) => p.set("o", id));
      if (!isWide()) { const o = Store.oppById(id); if (o) A.openDrawer(o.c.id, { focus: { k: o.k } }); return; }
      this.detail(user);
    },
    detail(user) {
      const host = $("#odet"); if (!host) return;
      const o = this.sel && Store.oppById(this.sel);
      if (!isWide()) { host.innerHTML = ""; return; }
      if (!o) { host.innerHTML = `<div class="empty">${T("Pick a row to see it here.", "点击一行在这里查看。")}</div>`; return; }
      if (host.dataset.o === o.id && host.dataset.lang === A.lang && !user) return;
      host.dataset.o = o.id; host.dataset.lang = A.lang;
      host.innerHTML = `<div class="dh"><div><h2>${esc(o.c.name)}</h2><div class="org">${esc(o.c.org)}</div></div>${A.followBtn ? A.followBtn(o.c.id) : ""}${A.starBtn(o.c.id, true)}</div><div class="db">${A.dossier(o.c, { k: o.k })}</div>`;
      $(".db", host).scrollTop = 0;
      if (user) host.classList.remove("flash"), void host.offsetWidth, host.classList.add("flash");
    },
  };
  A.pages.opps = page;
  A.oppWhen = whenOf;
})();

/* Compare: up to four opportunities side by side, kept in this browser. A tray at the bottom shows what is picked. */
(function () {
  const A = window.App, { $, $$, esc, T, L, ico } = A, MAX = 4;
  const get = () => A.ls.get("compare", []).filter((id) => Store.oppById(id));
  const set = (ids) => { A.ls.set("compare", ids); tray(); $$(".js-cmp").forEach((b) => mark(b)); };
  const mark = (b) => { const on = get().includes(b.dataset.o); b.classList.toggle("on", on); b.innerHTML = on ? T("✓ In compare", "✓ 已加入比较") : T("+ Compare", "+ 比较"); };
  A.cmpBtn = (oid) => `<button class="btn js-cmp" data-o="${esc(oid)}">${get().includes(oid) ? T("✓ In compare", "✓ 已加入比较") : T("+ Compare", "+ 比较")}</button>`;
  document.addEventListener("click", (e) => {
    const b = e.target.closest(".js-cmp"); if (!b) return;
    const ids = get(), id = b.dataset.o, i = ids.indexOf(id);
    if (i >= 0) ids.splice(i, 1); else { if (ids.length >= MAX) return A.toast(T(`Compare holds ${MAX} at a time; remove one first`, `最多同时比较 ${MAX} 个，请先移除一个`)); ids.push(id); }
    set(ids);
  });
  const el = document.createElement("div"); el.className = "ctray"; document.body.appendChild(el);
  function tray() {
    const ids = get();
    el.classList.toggle("on", ids.length > 0);
    el.innerHTML = ids.length ? `<span class="ct-l">${T("Compare", "比较")} <b class="tnum">${ids.length}</b>/${MAX}</span>${ids.map((id) => { const o = Store.oppById(id); return `<span class="ct-i">${ico("f_" + o.format, 12)}${esc(o.k ? o.k.title : o.c.name)}<button class="ct-x" data-x="${esc(id)}" aria-label="${T("Remove", "移除")}">×</button></span>`; }).join("")}
      <button class="btn primary" id="ctOpen"${ids.length < 2 ? " disabled" : ""}>${ids.length < 2 ? T("Pick one more", "再选一个") : T("Side by side", "并排比较")}</button><button class="linkbtn" id="ctClear">${T("Clear", "清空")}</button>` : "";
    if (!ids.length) return;
    $$(".ct-x", el).forEach((x) => (x.onclick = () => set(get().filter((i) => i !== x.dataset.x))));
    $("#ctClear", el).onclick = () => set([]);
    $("#ctOpen", el).onclick = () => { if (get().length >= 2) view(); };
  }
  function view() {
    const os = get().map((id) => Store.oppById(id));
    const due = (o) => (o.k ? A.dueText(o.k) : T("Any time, no call needed", "随时，无需征集"));
    const steps = (c) => (A.lang === "zh" && c.contribute_zh && c.contribute_zh.length ? c.contribute_zh : c.contribute);
    const fv = (f, x) => T(...Store.vocab.format[f][x]);
    const ROWS = [
      [T("How you take part", "参与方式"), (o) => A.formatTag(o.format)],
      [T("When", "时间"), (o) => esc(due(o))],
      [T("Reward", "回报"), (o) => `<b>${esc(o.k && o.k.reward ? A.rw(o.k) : o.c.credit.map((k) => L("credit", k)).join(" · "))}</b>`],
      [T("What you get", "回报类型"), (o) => o.c.credit.map(A.creditTag).join(" ")],
      [T("Who can take part", "谁能参加"), (o) => esc(o.c.eligibility || fv(o.format, "who"))],
      [T("Experience", "经验要求"), (o) => esc(L("level", o.c.level))],
      [T("Time", "时间投入"), (o) => esc(L("commitment", o.c.commitment))],
      [T("Team", "团队"), (o) => esc(fv(o.format, "team"))],
      [T("First step", "第一步"), (o) => esc(steps(o.c)[0] || "")],
      [T("Topics", "领域"), (o) => esc(o.c.domains.map((k) => L("domains", k)).join(T(", ", "、")))],
      [T("Entry checked", "条目核实"), (o) => `${A.verifyTag(o.c.verify)} <span class="muted">${esc(A.fmtDate(o.c.checked))}</span>`],
      ["", (o) => `<a class="btn primary" href="${esc(o.k ? o.k.url : (A.startLink(o.c) || {}).url || "#")}" target="_blank" rel="noopener">${o.k ? T("Open the call page", "打开征集页面") : T("Start here", "从这里开始")} ${ico("ext", 13)}</a>`],
    ];
    let m = $("#cmpView"); if (!m) { m = document.createElement("div"); m.id = "cmpView"; m.className = "panel cmpv"; document.body.appendChild(m); }
    m.style.setProperty("--n", os.length);
    m.innerHTML = `<header>${ico("table", 15)}<h3>${T("Side by side", "并排比较")}</h3><span class="sub">${T(`${os.length} opportunities`, `${os.length} 个机会`)}</span><span class="tools"><button class="ibtn" id="cmpX" aria-label="${T("Close", "关闭")}">${ico("x")}</button></span></header>
      <div class="body"><div class="cmpg"><div class="cmph"></div>${os.map((o) => `<div class="cmph"><b>${esc(o.k ? o.k.title : o.c.name)}</b><span>${esc(o.c.name)}</span><button class="linkbtn js-cmp-rm" data-o="${esc(o.id)}">${T("Remove", "移除")}</button></div>`).join("")}
        ${ROWS.map(([l, f]) => `<div class="cmpl">${esc(l)}</div>${os.map((o) => `<div class="cmpc">${f(o)}</div>`).join("")}`).join("")}</div></div>`;
    m.classList.add("on"); document.querySelector(".backdrop").classList.add("on");
    const close = () => { m.classList.remove("on"); document.querySelector(".backdrop").classList.remove("on"); };
    $("#cmpX", m).onclick = close; document.querySelector(".backdrop").addEventListener("click", close, { once: true });
    $$(".js-cmp-rm", m).forEach((b) => (b.onclick = () => { set(get().filter((i) => i !== b.dataset.o)); get().length >= 2 ? view() : close(); }));
  }
  A.compareView = view;
  document.addEventListener("app-ready", tray); addEventListener("hashchange", tray);
  setTimeout(tray, 1500);
})();
