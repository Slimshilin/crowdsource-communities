/* Quick search: press / or ⌘K anywhere. Communities ranked by js/search.js, plus pages; ↑↓ to move, Enter to open. */
(function () {
  const A = () => window.App;
  let el = null, sel = 0, items = [];

  const PAGES = () => { const { T } = A(); return [
    ["home", T("Home", "首页")], ["opps", T("Opportunities", "参与机会")], ["directory", T("Communities", "社区")], ["match", T("Find a match", "匹配")],
    ["saved", T("Saved", "收藏")], ["timeline", T("Timeline", "时间线")], ["table", T("Table", "表格")], ["organizers", T("List a community", "提交社区")],
    ["leads", T("Candidates", "待核实候选")], ["account", T("Account", "账号")], ["about", T("Sources and terms", "来源与术语")], ["changes", T("What changed", "更新内容")]]; };

  function open() {
    if (el) return el.querySelector("input").focus();
    const { T, ico } = A();
    el = document.createElement("div"); el.className = "palette-wrap";
    el.innerHTML = `<div class="palette" role="dialog" aria-modal="true" aria-label="${T("Quick search", "快速搜索")}">
      <div class="pin">${ico("search", 17)}<input type="search" placeholder="${T("Search communities, topics, credit… e.g. last exam paid", "搜索社区、领域、回报……例如 last exam paid")}" aria-label="${T("Search", "搜索")}" autocomplete="off" spellcheck="false"><kbd>Esc</kbd></div>
      <div class="pres" role="listbox"></div>
      <div class="pfoot"><span><kbd>↑</kbd><kbd>↓</kbd> ${T("move", "移动")}</span><span><kbd>Enter</kbd> ${T("open", "打开")}</span><span><kbd>/</kbd> ${T("or", "或")} <kbd>⌘K</kbd> ${T("opens this anywhere", "在任何页面打开")}</span></div></div>`;
    document.body.appendChild(el);
    const inp = el.querySelector("input");
    inp.oninput = () => { sel = 0; draw(inp.value); };
    inp.onkeydown = (e) => {
      if (e.key === "ArrowDown") { e.preventDefault(); sel = Math.min(items.length - 1, sel + 1); mark(); }
      else if (e.key === "ArrowUp") { e.preventDefault(); sel = Math.max(0, sel - 1); mark(); }
      else if (e.key === "Enter") { e.preventDefault(); if (items[sel]) items[sel].go(); }
      else if (e.key === "Escape") { e.preventDefault(); close(); }
    };
    el.onclick = (e) => { const r = e.target.closest("[data-i]"); if (r) items[+r.dataset.i].go(); else if (!e.target.closest(".palette")) close(); };
    el.onpointermove = (e) => { const r = e.target.closest("[data-i]"); if (r && +r.dataset.i !== sel) { sel = +r.dataset.i; mark(); } };
    draw(""); requestAnimationFrame(() => { el.classList.add("on"); inp.focus(); });
  }
  function close() { if (!el) return; const x = el; el = null; x.classList.remove("on"); setTimeout(() => x.remove(), 200); }

  function draw(q) {
    const { T, L, esc, statusTag, nextCall, shortDue, openDrawer } = A();
    const res = Search.query(q);
    const comm = (q.trim() ? res.results : [...res.results].sort((a, b) => (nextCall(a.c) ? 0 : 1) - (nextCall(b.c) ? 0 : 1) || (A().STATUS_ORDER.indexOf(a.c.status) - A().STATUS_ORDER.indexOf(b.c.status)))).slice(0, 8);
    const pg = PAGES().filter(([, n]) => q.trim() && n.toLowerCase().includes(q.trim().toLowerCase()));
    items = [];
    let html = "";
    if (comm.length) {
      html += `<div class="pg">${q.trim() ? (res.mode === "any" ? T("Closest matches", "最接近的结果") : T("Communities", "社区")) : T("Deadlines and open communities", "有截止日期和开放的社区")}</div>`;
      comm.forEach(({ c }) => { const k = nextCall(c); const i = items.length;
        items.push({ go: () => { close(); openDrawer(c.id); } });
        html += `<div class="pr" data-i="${i}" role="option"><div class="pn"><b>${esc(c.name)}</b><span>${esc(c.org)}</span></div><div class="pt">${statusTag(c.status)}${k ? `<span class="tag">${esc(shortDue(k))}</span>` : ""}${App.formatTag(c.formats[0])}</div></div>`; });
    }
    if (q.trim()) {
      const i = items.length; items.push({ go: () => { close(); location.hash = `#/directory?q=${encodeURIComponent(q.trim())}`; } });
      html += `<div class="pr act" data-i="${i}" role="option"><div class="pn"><b>${T(`See ${res.mode === "none" || res.results.length !== 1 ? "all " : ""}${res.mode === "none" ? 0 : res.results.length} ${res.results.length === 1 && res.mode !== "none" ? "result" : "results"} in the directory`, `在目录中查看全部 ${res.mode === "none" ? 0 : res.results.length} 个结果`)}</b><span>“${esc(q.trim())}”</span></div></div>`;
    }
    if (pg.length) { html += `<div class="pg">${T("Pages", "页面")}</div>`; pg.forEach(([k, n]) => { const i = items.length; items.push({ go: () => { close(); location.hash = `#/${k}`; } }); html += `<div class="pr" data-i="${i}" role="option"><div class="pn"><b>${esc(n)}</b></div></div>`; }); }
    if (!comm.length && q.trim()) html = `<div class="pempty">${T("No community matches. Try fewer words, or a topic like “math”, “speech” or “agents”.", "没有匹配的社区。试试更少的词，或“math”“speech”“agents”这样的领域。")}</div>` + html;
    el.querySelector(".pres").innerHTML = html; mark();
  }
  function mark() { el.querySelectorAll("[data-i]").forEach((r) => { const on = +r.dataset.i === sel; r.classList.toggle("on", on); r.setAttribute("aria-selected", on); if (on) r.scrollIntoView({ block: "nearest" }); }); }

  window.Palette = { open, close };
})();
