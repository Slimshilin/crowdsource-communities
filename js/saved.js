/* Saved: communities starred in this browser. Share the list as a link, download its deadlines, export it.
   #/saved?ids=a,b,c shows a shared list that the reader can add to their own. */
(function () {
  const A = window.App;
  const { $, esc, T, ico } = A;

  A.pages.saved = {
    render(el) {
      const params = new URLSearchParams(location.hash.split("?")[1] || "");
      const shared = (params.get("ids") || "").split(",").filter((id) => Store.byId.has(id));
      const mine = [...A.saved.get()].filter((id) => Store.byId.has(id));
      const ids = shared.length ? shared : mine;
      const list = ids.map((id) => Store.byId.get(id));
      const dated = list.flatMap((c) => c.calls.filter((k) => k.closes && (k._state === "open" || k._state === "upcoming")).map((k) => ({ c, k }))).sort((a, b) => a.k.closes.localeCompare(b.k.closes));

      el.innerHTML = `<div class="crumbs">${T("Start", "开始")} / ${T("Saved", "收藏")}</div>
        <h1>${shared.length ? T("A shared list", "分享的列表") : T("Saved communities", "收藏的社区")}</h1>
        <p class="lede">${shared.length ? T("Someone shared these communities with you. Add them to your own Saved list to keep them.", "有人与你分享了这些社区。加入你的收藏即可保留。")
          : T("Star a community anywhere on the site to keep it here. The list stays in this browser; nothing is sent anywhere. Share it as a link or put its deadlines in your calendar.", "在网站任意位置点星标即可收藏到这里。列表只保存在本浏览器，不会发送到任何地方。可以分享为链接，或把截止日期加入日历。")}</p>
        <div class="fresh"><span><b>${list.length}</b> ${T("communities", "个社区")}</span><span><b>${dated.length}</b> ${T("upcoming deadlines", "个即将到来的截止日期")}</span></div>
        ${list.length ? `<div class="btns" style="margin:0 0 18px">
            ${shared.length ? `<button class="btn primary" id="sAdd">${T("Add all to my Saved", "全部加入我的收藏")}</button><a class="btn" href="#/saved">${T("Go to my Saved", "查看我的收藏")}</a>` : `<button class="btn primary" id="sShare">${ico("link", 14)} ${T("Copy a link to this list", "复制列表链接")}</button>`}
            ${dated.length ? `<button class="btn" id="sIcs">${ico("cal", 14)} ${T("Download deadlines (.ics)", "下载截止日期（.ics）")}</button>` : ""}
            <button class="btn" id="sCsv">${T("Download as CSV", "下载 CSV")}</button>
            ${shared.length ? "" : `<button class="btn" id="sClear">${T("Clear the list", "清空列表")}</button>`}</div>
          ${dated.length ? `<h2>${T("Deadlines", "截止日期")}<span class="n">${dated.length}</span></h2><div class="panel soonlist">${dated.map(({ c, k }) => `<a class="soon js-open" data-id="${c.id}" href="#/saved?c=${c.id}"><span class="sd ${A.dayDiff(k.closes) <= 14 ? "hot" : ""}"><b>${Math.max(0, A.dayDiff(k.closes))}</b><small>${T("days", "天")}</small></span><span class="sn"><b>${esc(c.name)}</b><span>${esc(k.title)}</span></span><span class="sdate">${esc(A.fmtDate(k.closes))}</span></a>`).join("")}</div>` : ""}
          <h2>${T("Communities", "社区")}<span class="n">${list.length}</span></h2><div class="cards">${list.map((c) => A.cardHtml(c)).join("")}</div>`
        : `<div class="empty"><b>${T("Nothing saved yet", "还没有收藏")}</b>${T("Press the star on any card or in a community's details.", "点击任意卡片或详情页上的星标即可收藏。")}
            <div class="btns" style="justify-content:center"><a class="btn primary" href="#/home">${T("Start on Home", "从首页开始")}</a><a class="btn" href="#/match">${T("Find a match", "去匹配")}</a></div></div>
          ${(() => { const up = Store.all.filter((c) => c._accepting && A.nextCall(c) && A.nextCall(c).closes).sort((x, y) => A.nextCall(x).closes.localeCompare(A.nextCall(y).closes)).slice(0, 6);
            return up.length ? `<h2>${T("Deadlines coming up, to start with", "即将截止，可以先从这些开始")}</h2><div class="cards">${up.map((c) => A.cardHtml(c)).join("")}</div>` : ""; })()}`}`;

      const on = (id, f) => { const b = $(id, el); if (b) b.onclick = f; };
      on("#sShare", async (e) => { const u = `${location.origin}${location.pathname}#/saved?ids=${ids.join(",")}`;
        try { await navigator.clipboard.writeText(u); A.flashCopied(e.currentTarget, T("Link copied", "已复制")); A.toast(T("Anyone with it sees this list.", "拿到链接的人都能看到这个列表。")); } catch { prompt(T("Copy this link", "复制此链接"), u); } });
      on("#sIcs", () => A.downloadIcs("saved-deadlines.ics", dated));
      on("#sCsv", () => { const q = (s) => `"${String(s ?? "").replace(/"/g, '""')}"`;
        const rows = [["name", "org", "status", "next deadline", "credit", "link"], ...list.map((c) => [c.name, c.org, c.status, (A.nextCall(c) || {}).closes || "", c.credit.join(" "), (A.startLink(c) || {}).url || ""])];
        A.download("saved-communities.csv", rows.map((r) => r.map(q).join(",")).join("\n"), "text/csv"); });
      on("#sClear", () => { if (!confirm(T("Remove every saved community?", "移除所有收藏？"))) return; A.ls.set("saved", []); this.render(el); A.toast(T("Cleared", "已清空")); document.dispatchEvent(new Event("saved-change")); });
      on("#sAdd", () => { const s = A.saved.get(); shared.forEach((id) => s.add(id)); A.ls.set("saved", [...s]); A.toast(T(`Added ${shared.length}`, `已加入 ${shared.length} 个`)); location.hash = "#/saved"; document.dispatchEvent(new Event("saved-change")); });
    },
  };
  A.TOURS.saved = () => A.saved.get().size ? [
    { sel: '[data-page="saved"] .soonlist', title: T("Deadlines", "截止日期"), body: T("Calls from your saved communities, soonest first.", "收藏社区的征集，最近的在前。") },
    { sel: '[data-page="saved"] .cards', title: T("Your communities", "你的社区"), body: T("Click a card for details; press its star to remove it.", "点击卡片查看详情，再点星标即可移除。") },
    { sel: '[data-page="saved"] .btns', title: T("Share or export", "分享或导出"), body: T("Copy a link to the list (whoever opens it can add everything to their own list), download the deadlines as a calendar file, or the list as CSV.", "复制列表链接（打开的人可一键加入自己的收藏），把截止日期下载为日历文件，或把列表下载为 CSV。") },
  ] : [
    { sel: '[data-page="saved"] .empty', title: T("Nothing saved yet", "还没有收藏"), body: T("Press the star on any card or in a community's details, and it appears here. The list stays in this browser.", "点击任意卡片或详情里的星标，社区就会出现在这里。列表保存在本浏览器。") },
    { sel: '[data-page="saved"] .cards', title: T("Start with these", "可以从这些开始"), body: T("Communities with deadlines coming up. Star one to try.", "即将截止的社区，点个星标试试。") },
  ];
})();
