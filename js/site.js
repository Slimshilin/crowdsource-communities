/* AI community directory on the Slim Web Design page starter (templates/page/): a rail of tabs, a board of panels per
   tab, components copied from the skill (slim/). This file: shared helpers, the community details drawer, the shell.
   Each tab's panels are in js/tabs.js. Data access stays in js/store.js, search in js/search.js, matching in js/match.js. */
(function () {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
  const ls = { get: (k, d) => { try { const v = localStorage.getItem("aic." + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
    set: (k, v) => { try { localStorage.setItem("aic." + k, JSON.stringify(v)); } catch { /* storage full or blocked */ } } };
  const T = (en, zh) => Page.t(en, zh);
  const lang = () => Page.lang();
  const L = (g, k) => { const v = Store.label(g, k); return T(v.en, v.zh); };
  const hint = (g, k) => { const v = Store.vocab[g] && Store.vocab[g][k]; return v ? (lang() === "zh" && v.hint_zh) || v.hint || "" : ""; };
  const toast = (msg, kind) => Controls.toast(msg, { kind: kind || "ok" });
  /* data-tip holds HTML (page.js shows it): escape the parts once, then the attribute once */
  const tipAttr = (html) => ` data-tip="${esc(html)}"`;
  const termTip = (g, k) => { const h = hint(g, k), f = g === "format" && Store.vocab.format[k];
    if (!h) return ""; const sh = (x) => esc(T(f[x][0], f[x][1]));
    return tipAttr(`<b>${esc(L(g, k))}</b><br>${esc(h)}${f ? `<br>${T("Who", "谁能参加")}: ${sh("who")} · ${T("Time", "时间")}: ${sh("time")} · ${T("Reward", "回报")}: ${sh("reward")}` : ""}`); };

  /* ---------------- icons: one per format (status and credit already use the colours), plus a few UI glyphs ---------------- */
  const ICON = {
    f_task_call: '<path d="M3 13.5h10M4.2 10.4 10.6 4a1.4 1.4 0 0 1 2 2l-6.4 6.4H4.2z" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/>',
    f_open_source: '<path d="M5.6 4.4 2.2 8l3.4 3.6M10.4 4.4 13.8 8l-3.4 3.6M9.1 3 6.9 13" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>',
    f_micro: '<path d="M9.2 1.8 3.8 9h3.7l-.9 5.2L12.2 7H8.5z" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/>',
    f_competition: '<path d="M5 2.5h6v3a3 3 0 0 1-6 0zM5 3.6H2.9v.9A2.2 2.2 0 0 0 5.2 6.7M11 3.6h2.1v.9a2.2 2.2 0 0 1-2.3 2.2M8 8.5v3M5.5 13.5h5" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>',
    f_hackathon: '<circle cx="8" cy="9.2" r="4.6" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M8 9.2V6.6M6.4 2.2h3.2M12.1 4.7l1-1" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/>',
    f_bounty: '<circle cx="8" cy="8" r="5.7" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M9.7 6.3c-.3-.6-.9-1-1.7-1-1 0-1.7.5-1.7 1.3 0 1.8 3.5 1 3.5 2.8 0 .8-.8 1.4-1.8 1.4-.9 0-1.5-.4-1.8-1M8 4.2v1M8 10.8v1" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/>',
    f_grant: '<path d="M4 2.5h5.3l3.2 3.2v7.8H4zM9.3 2.5v3.2h3.2M8.2 7.6v4M6.2 9.6h4" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>',
    f_program: '<path d="M1.8 6.2 8 3.2l6.2 3L8 9.2zM4.6 7.6v3.1c0 1 1.5 1.9 3.4 1.9s3.4-.9 3.4-1.9V7.6M14.2 6.2v3.5" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>',
    f_research_group: '<circle cx="5.6" cy="5.6" r="2.2" fill="none" stroke="currentColor" stroke-width="1.4"/><circle cx="11" cy="6.1" r="1.8" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M1.9 13c.4-2.2 1.9-3.4 3.7-3.4s3.3 1.2 3.7 3.4M9.7 9.9c.4-.2.8-.3 1.3-.3 1.5 0 2.7 1 3 3" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/>',
    f_volunteer: '<path d="M8 13.2S2.5 9.9 2.5 6.1A2.9 2.9 0 0 1 8 4.7a2.9 2.9 0 0 1 5.5 1.4c0 3.8-5.5 7.1-5.5 7.1z" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/>',
    f_learning: '<path d="M2.5 3.6c2-.6 3.9-.3 5.5 1 1.6-1.3 3.5-1.6 5.5-1v9c-2-.6-3.9-.3-5.5 1-1.6-1.3-3.5-1.6-5.5-1zM8 4.6v9" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/>',
    chev: '<path d="M6 3.5 10.5 8 6 12.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>',
    chevl: '<path d="M10 3.5 5.5 8l4.5 4.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>',
    search: '<circle cx="7" cy="7" r="4.4" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="m10.3 10.3 3.2 3.2" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>',
    cal: '<path d="M2.5 4h11v9.5h-11zM2.5 7h11M5.5 2.5v3M10.5 2.5v3" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>',
    link: '<path d="M7 9a2.8 2.8 0 0 0 4 0l2-2a2.8 2.8 0 0 0-4-4l-.7.7M9 7a2.8 2.8 0 0 0-4 0L3 9a2.8 2.8 0 0 0 4 4l.7-.7" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/>',
    ext: '<path d="M6 3H3.5v9.5H13V10M9 3h4v4M13 3 7.5 8.5" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>',
    dl: '<path d="M8 2.5v8M5 7.5l3 3 3-3M3 13.5h10" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>',
    plus: '<path d="M8 3v10M3 8h10" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>',
    match: '<circle cx="6" cy="8" r="3.6" fill="none" stroke="currentColor" stroke-width="1.4"/><circle cx="10" cy="8" r="3.6" fill="none" stroke="currentColor" stroke-width="1.4"/>',
  };
  const ico = (k, s = 16) => `<svg viewBox="0 0 16 16" width="${s}" height="${s}" aria-hidden="true">${ICON[k] || ""}</svg>`;

  /* ---------------- vocabulary as tags ---------------- */
  const STATUS_ORDER = ["open", "rolling", "upcoming", "between", "invite", "check", "closed"];
  const FORMATS = () => Object.keys(Store.vocab.format);
  const FAMILIES = () => Object.keys(Store.vocab.family);
  const statusTag = (s) => `<span class="tag st-${s}"${termTip("status", s)}>${esc(L("status", s))}</span>`;
  const creditTag = (k) => `<span class="tag"${termTip("credit", k)}><i class="sw" style="background:var(--cr-${k})"></i>${esc(L("credit", k))}</span>`;
  const formatTag = (k, big) => `<span class="tag fmt${big ? " big" : ""}"${termTip("format", k)}>${ico("f_" + k, big ? 14 : 12)}${esc(L("format", k))}</span>`;
  const verifyLabel = (v) => ({ checked: T("Checked", "已核实"), secondary: T("Secondary source", "二手来源"), unchecked: T("Not re-checked", "未复核") }[v]);
  const verifyHint = (v) => ({ checked: T("Confirmed against a public page on the date shown.", "已在所示日期对照公开页面核实。"),
    secondary: T("Taken from news or an aggregator page; not confirmed on the official page.", "来自新闻或汇总页面，未在官方页面确认。"),
    unchecked: T("From the project's papers and pages; not re-checked on the date shown.", "来自项目论文和页面，所示日期未重新核实。") }[v]);
  const verifyTag = (v) => `<span class="tag vf-${v}"${tipAttr(`<b>${esc(verifyLabel(v))}</b><br>${esc(verifyHint(v))}`)}>${esc(verifyLabel(v))}</span>`;
  const callStateLabel = (s) => ({ open: T("Open", "征集中"), rolling: T("No deadline", "无截止日期"), anytime: T("Any time", "随时"), upcoming: T("Opens soon", "即将开放"), check: T("Not confirmed", "未确认"), closed: T("Closed", "已截止") }[s]);

  /* ---------------- dates ---------------- */
  const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  function fmtDate(s) {
    if (!s) return T("unknown", "未知");
    const [y, m, d] = s.split("-").map(Number);
    if (lang() === "zh") return d ? `${y}年${m}月${d}日` : m ? `${y}年${m}月` : `${y}年`;
    return d ? `${d} ${MONTHS[m - 1]} ${y}` : m ? `${MONTHS[m - 1]} ${y}` : `${y}`;
  }
  /* "9 Dec" when the year is this year, otherwise the full date */
  const shortDate = (s) => { if (!s || !/^\d{4}-\d{2}-\d{2}$/.test(s) || +s.slice(0, 4) !== Store.today.getFullYear()) return fmtDate(s); const [, m, d] = s.split("-").map(Number); return lang() === "zh" ? `${m}月${d}日` : `${d} ${MONTHS[m - 1]}`; };
  const isoDay = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const dayDiff = (s) => Math.round((Store.parseDate(s, true) - Store.today) / 864e5);
  function dueText(k) {
    if (k._state === "check") return T("Not confirmed: read the call page before you rely on it", "未确认：请先打开征集页面核对");
    if (k._state === "rolling") return T("Rolling, no deadline", "常年开放，无截止日期");
    if (!k.closes) return T(`Opens ${fmtDate(k.opens)}; deadline not published yet`, `${fmtDate(k.opens)} 开放；截止日期尚未公布`);
    const n = dayDiff(k.closes);
    if (k._state === "upcoming" && k.opens) return T(`Opens ${fmtDate(k.opens)} · closes ${fmtDate(k.closes)}`, `${fmtDate(k.opens)} 开放 · ${fmtDate(k.closes)} 截止`);
    if (n < 0) return T(`Closed ${fmtDate(k.closes)} (${-n} days ago)`, `${fmtDate(k.closes)} 已截止（${-n} 天前）`);
    if (n === 0) return T("Closes today", "今天截止");
    return T(`Closes ${fmtDate(k.closes)} · in ${n} days`, `${fmtDate(k.closes)} 截止 · 还剩 ${n} 天`);
  }
  const nt = (k) => (lang() === "zh" && k.note_zh) || k.note || "";
  const rw = (k) => (lang() === "zh" && k.reward_zh) || k.reward || "";
  const sum = (c) => (lang() === "zh" && c.summary_zh ? c.summary_zh : c.summary);
  /* the soonest live dated call of a community, or null; a call that opens later without a deadline still counts */
  function nextCall(c) { return c.calls.filter((k) => (k._state === "open" || k._state === "upcoming") && (k.closes || k.opens)).sort((a, b) => (a.closes || a.opens).localeCompare(b.closes || b.opens))[0] || null; }
  const soon = (k) => !!k.closes && dayDiff(k.closes) <= 14;
  function shortDue(k) { if (!k.closes) return T(`opens ${fmtDate(k.opens)}`, `${fmtDate(k.opens)} 开放`); const n = dayDiff(k.closes); return n === 0 ? T("closes today", "今天截止") : n < 0 ? T("closed", "已截止") : n <= 60 ? T(n === 1 ? "1 day left" : `${n} days left`, `还剩 ${n} 天`) : T(`closes ${fmtDate(k.closes)}`, `${fmtDate(k.closes)} 截止`); }
  const live = (o) => o.state === "open" || o.state === "rolling" || o.state === "anytime";
  const openCount = () => Store.opps.filter((o) => live(o) && o.c.host !== "company").length;

  /* ---------------- saved: kept in this browser only ---------------- */
  const saved = { get: () => new Set(ls.get("saved", [])), has: (id) => saved.get().has(id),
    toggle(id) { const s = saved.get(); const on = !s.has(id); on ? s.add(id) : s.delete(id); ls.set("saved", [...s]);
      $$(`.js-save[data-id="${CSS.escape(id)}"]`).forEach((b) => { b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); });
      toast(on ? T("Saved. See them under Saved.", "已收藏，可在“收藏”中查看。") : T("Removed from Saved", "已取消收藏"));
      Page.setCount("saved", s.size || null); if (curTab() === "saved") Page.redraw(); return on; } };
  const curTab = () => location.hash.slice(1).split("?")[0] || "home";
  const starBtn = (id, big) => { const on = saved.has(id); return `<button class="star js-save${on ? " on" : ""}${big ? " big" : ""}" data-id="${esc(id)}" aria-pressed="${on}" data-tip="${esc(T("Save for later", "收藏"))}" aria-label="${esc(T("Save for later", "收藏"))}"><svg viewBox="0 0 16 16" width="${big ? 17 : 15}" height="${big ? 17 : 15}" aria-hidden="true"><path d="M8 1.8l1.85 3.86 4.2.53-3.08 2.92.78 4.17L8 11.25 4.25 13.28l.78-4.17L1.95 6.19l4.2-.53z" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"/></svg></button>`; };
  document.addEventListener("click", (e) => { const b = e.target.closest(".js-save"); if (b) { e.stopPropagation(); e.preventDefault(); saved.toggle(b.dataset.id); } }, true);

  /* ---------------- files ---------------- */
  function download(name, text, type = "application/json") { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); }
  function icsFor(items) {
    const d8 = (s) => s.replace(/-/g, ""), plus1 = (s) => { const d = Store.parseDate(s, true); d.setDate(d.getDate() + 1); return isoDay(d).replace(/-/g, ""); };
    const escI = (s) => String(s || "").replace(/[\\;,]/g, (m) => "\\" + m).replace(/\n/g, "\\n");
    const ev = items.map(({ c, k }) => ["BEGIN:VEVENT", `UID:${c.id}-${d8(k.closes)}@ai-communities`, `DTSTAMP:${d8(Store.meta.updated)}T000000Z`, `DTSTART;VALUE=DATE:${d8(k.closes)}`, `DTEND;VALUE=DATE:${plus1(k.closes)}`,
      `SUMMARY:${escI(`Deadline: ${c.name} — ${k.title}`)}`, `DESCRIPTION:${escI(`${k.note || ""}\n${k.url}`)}`, `URL:${k.url}`,
      "BEGIN:VALARM", "TRIGGER:-P3D", "ACTION:DISPLAY", `DESCRIPTION:${escI(c.name)} deadline in 3 days`, "END:VALARM", "END:VEVENT"].join("\r\n"));
    return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//AI communities//EN", "CALSCALE:GREGORIAN", ...ev, "END:VCALENDAR"].join("\r\n");
  }
  function downloadIcs(name, items) { if (!items.length) return toast(T("No dated call to add", "没有带日期的征集可添加"), "warn"); download(name, icsFor(items), "text/calendar"); toast(T("Calendar file downloaded; open it to add the deadline", "已下载日历文件，打开即可添加截止日期")); }
  const copyText = async (text, ok) => { try { await navigator.clipboard.writeText(text); toast(ok || T("Copied", "已复制")); } catch { prompt(T("Copy this", "复制"), text); } };

  /* ---------------- one community ---------------- */
  /* the one link a newcomer should press first: a live call, else a contribute channel, else the first channel */
  function startLink(c) {
    const k = c.calls.find((x) => x._state === "open") || c.calls.find((x) => x._state === "rolling") || c.calls.find((x) => x._state === "upcoming");
    if (k && c.status !== "closed") return { url: k.url, label: T("Go to the call", "前往征集") };
    const ch = c.channels.find((x) => x.kind === "contribute") || c.channels.find((x) => x.kind === "github" && c.formats.includes("open_source")) || c.channels[0];
    return ch ? { url: ch.url, label: c.status === "closed" ? T("See what was made", "查看成果") : T("Start here", "从这里开始") } : null;
  }
  /* communities like this one: same skills and topics, same format, still accepting */
  function similar(c, n = 4) {
    const jac = (a, b) => { const A = new Set(a), hit = b.filter((x) => A.has(x)).length; return hit / Math.max(1, new Set([...a, ...b]).size); };
    return Store.all.filter((x) => x.id !== c.id && x.status !== "closed" && x.status !== "between")
      .map((x) => ({ x, s: jac(c.skills, x.skills) * 2 + jac(c.domains, x.domains) * 2 + (x.formats[0] === c.formats[0] ? .6 : 0) + (x.credit.some((k) => c.credit.includes(k)) ? .3 : 0) + (x._accepting ? .3 : 0) }))
      .sort((a, b) => b.s - a.s).slice(0, n).map((r) => r.x);
  }
  /* the call a link or a row points at comes first, as one box with its deadline, reward and buttons */
  function callHero(c, k) {
    const st = k ? k._state : "anytime", n = k && k.closes ? dayDiff(k.closes) : null, no = k && k.opens && st === "upcoming" ? dayDiff(k.opens) : null;
    const big = no != null && /^\d{4}-\d{2}-\d{2}$/.test(k.opens) ? `<div class="cd"><small>${T("opens in", "距开放")}</small><b class="tnum">${no}</b><small>${T(no === 1 ? "day" : "days", "天")}</small></div>`
      : k && k.closes && st === "open" ? `<div class="cd ${n <= 7 ? "hot" : ""}"><b class="tnum">${n <= 0 ? T("Today", "今天") : n}</b>${n > 0 ? `<small>${T(n === 1 ? "day left" : "days left", "天")}</small>` : ""}</div>` : "";
    const go = k ? k.url : (startLink(c) || {}).url;
    return `<div class="hero-call st-${st}"><div class="hc-top">${formatTag(k ? k.format || c.formats[0] : c.formats[0], true)}<span class="tag st-${st === "anytime" ? "rolling" : st}">${esc(callStateLabel(st))}</span></div>
      <div class="hc-main"><div><h3>${esc(k ? k.title : T("Contribute any time", "随时参与"))}</h3>
        <div class="hc-due">${k ? esc(dueText(k)) : T("No call needed: the steps below work any day.", "不需要等征集：下面的步骤随时可以开始。")}</div>
        ${k && k.reward ? `<div class="hc-rw">${esc(rw(k))}</div>` : ""}</div>${big}</div>
      ${k && k.note ? `<p class="hc-note">${esc(nt(k))}</p>` : ""}
      <div class="hc-acts">${go ? `<a class="btn primary" href="${esc(go)}" target="_blank" rel="noopener">${k ? T("Open the call page", "打开征集页面") : T("Start here", "从这里开始")} ${ico("ext", 13)}</a>` : ""}
        ${k && k.closes && st !== "closed" ? `<button class="btn js-ics1" data-id="${esc(c.id)}" data-i="${c.calls.indexOf(k)}">${ico("cal", 14)} ${T("Add to calendar", "加入日历")}</button>` : ""}
        ${S.cmpBtn ? S.cmpBtn(k ? `${c.id}~${c.calls.indexOf(k)}` : `${c.id}~any`) : ""}</div></div>`;
  }
  document.addEventListener("click", (e) => { const b = e.target.closest(".js-ics1"); if (!b) return; const c = Store.byId.get(b.dataset.id); downloadIcs(`${c.id}-deadline.ics`, [{ c, k: c.calls[+b.dataset.i] }]); });

  /* everything about one community; focus = the opportunity to show first ({ k } or null for "any time") */
  function dossier(c, focus) {
    const ch = c.channels.map((k) => `<a class="channel" href="${esc(k.url)}" target="_blank" rel="noopener">${esc(k.label)} ${ico("ext", 12)}</a>`).join("");
    const others = c.calls.filter((k) => !focus || k !== focus.k);
    const calls = others.length ? others.map((k) => `<div class="callbox"><div class="h"><b>${esc(k.title)}</b> <span class="tag st-${k._state}">${esc(callStateLabel(k._state))}</span></div>
      <div class="muted">${esc(dueText(k))}${k.reward ? ` · ${esc(rw(k))}` : ""}</div>${k.note ? `<p>${esc(nt(k))}</p>` : ""}<a href="${esc(k.url)}" target="_blank" rel="noopener">${T("Open the call page", "打开征集页面")} ${ico("ext", 12)}</a></div>`).join("")
      : `<p class="muted">${focus ? T("No other call is listed.", "没有其他征集。") : T("No dated call is listed. See the steps above and the channels below.", "目前没有带日期的征集。请看上面的步骤和下面的渠道。")}</p>`;
    const events = [...c.events].sort((a, b) => a.date.localeCompare(b.date));
    const go = startLink(c), nk = nextCall(c), sim = similar(c);
    return `<div class="dos"><div class="tags">${statusTag(c.status)}${c.formats.map((f) => formatTag(f)).join("")}<span class="tag"${termTip("level", c.level)}>${esc(L("level", c.level))}</span>${verifyTag(c.verify)}${starBtn(c.id, true)}</div>
        ${focus ? callHero(c, focus.k) : `<div class="dacts">${go ? `<a class="btn primary" href="${esc(go.url)}" target="_blank" rel="noopener">${esc(go.label)} ${ico("ext", 13)}</a>` : ""}
          ${nk && nk.closes ? `<button class="btn js-ics1" data-id="${esc(c.id)}" data-i="${c.calls.indexOf(nk)}">${ico("cal", 14)} ${T("Add deadline to calendar", "添加截止日期到日历")}</button>` : ""}
          <button class="btn js-dlink" data-id="${esc(c.id)}">${ico("link", 14)} ${T("Copy link", "复制链接")}</button></div>
        ${nk ? `<div class="duebar st-${nk._state}"><b>${esc(nk.title)}</b> · ${esc(dueText(nk))}</div>` : ""}`}
        <p class="dsum">${esc(sum(c))}</p>${lang() === "zh" && c.summary_zh ? `<details class="orig"><summary>英文原文</summary><p>${esc(c.summary)}</p></details>` : ""}
        <h4>${T("How to contribute", "如何参与")}</h4><ol>${(lang() === "zh" && c.contribute_zh && c.contribute_zh.length ? c.contribute_zh : c.contribute).map((s) => `<li>${esc(s)}</li>`).join("")}</ol>
        <h4>${focus ? T("Other calls", "其他征集") : T("Calls for contributions", "征集")}</h4>${calls}
        <h4>${T("What you get", "你能得到什么")}</h4><div class="tags">${c.credit.map(creditTag).join("")}</div>${c.credit_note ? `<p class="muted">${esc(c.credit_note)}</p>` : ""}
        <h4>${T("Fit", "适合谁")}</h4>
        <dl class="kv"><dt>${T("Take part as", "参与方式")}</dt><dd>${c.formats.map((f) => esc(L("format", f))).join(T(", ", "、"))}</dd>
          <dt>${T("The work becomes", "成果是")}</dt><dd>${esc(c.builds.map((k) => L("builds", k)).join(T(", ", "、")))}</dd>
          ${(c.asks || []).length ? `<dt>${T("Contributes", "贡献内容")}</dt><dd>${esc(c.asks.join(", "))}</dd>` : ""}
          <dt>${T("Skills", "技能")}</dt><dd>${esc(c.skills.map((k) => L("skills", k)).join(T(", ", "、")))}</dd><dt>${T("Topics", "领域")}</dt><dd>${esc(c.domains.map((k) => L("domains", k)).join(T(", ", "、")))}</dd>
          <dt>${T("Time", "时间投入")}</dt><dd>${esc(L("commitment", c.commitment))}</dd>
          ${c.eligibility ? `<dt>${T("Who can join", "参与条件")}</dt><dd>${esc(c.eligibility)}</dd>` : ""}
          ${c.regions && c.regions.length ? `<dt>${T("Where", "地区")}</dt><dd>${esc(c.regions.map((r) => L("regions", r)).join(", "))}</dd>` : ""}</dl>
        <h4>${T("Timeline", "时间线")}</h4>
        <ul class="events"><li><span class="d">${esc(fmtDate(c.started))}</span><span>${c.started ? T("Started", "开始") : T("Start date not found", "未找到开始日期")}</span></li>
          ${events.map((e) => `<li><span class="d">${esc(fmtDate(e.date))}</span><span>${esc(e.label)}</span></li>`).join("")}
          ${c.ended ? `<li><span class="d">${esc(fmtDate(c.ended))}</span><span>${T("Ended", "结束")}</span></li>` : ""}</ul>
        <h4>${T("Channels", "渠道")}</h4><div class="channels">${ch}</div>
        ${c.sources && c.sources.length ? `<h4>${T("Sources", "来源")}</h4><ul class="srcs">${c.sources.map((x) => `<li><a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.label)}</a></li>`).join("")}</ul>` : ""}
        ${sim.length ? `<h4>${T("Similar communities", "相似的社区")}</h4><div class="simlist">${sim.map((x) => `<button class="sim js-open" data-id="${esc(x.id)}"><b>${esc(x.name)}</b><span>${esc(L("format", x.formats[0]))} · ${esc(L("status", x.status))}</span></button>`).join("")}</div>` : ""}
        <h4>${T("About this entry", "关于本条目")}</h4>
        <p class="muted">${esc(verifyHint(c.verify))} ${T("Last looked at", "最近查看")} ${esc(fmtDate(c.checked))}. <a href="#organizers?fix=${esc(c.id)}">${T("Suggest a correction", "提交更正")}</a></p></div>`;
  }
  document.addEventListener("click", (e) => { const b = e.target.closest(".js-dlink"); if (b) copyText(`${location.origin}${location.pathname}#directory?c=${b.dataset.id}`, T("Link copied", "已复制链接")); });

  /* the details drawer (templates/controls/drawer.js): opens beside any tab, keeps ?c= in the address */
  let open = null;
  function openCommunity(id, focus) {
    const c = Store.byId.get(id); if (!c) return;
    open = { id, focus: focus || null };
    Drawer.open({ key: "community", page: "communities", ctx: id, title: c.name, sub: c.org, width: 520, body: dossier(c, focus || null),
      onClose: () => { open = null; if (Page.param("c")) Page.setParam("c", null); } });
    if (Page.param("c") !== id) Page.setParam("c", id);
  }
  Drawer.when("community", (id) => openCommunity(id));
  document.addEventListener("click", (e) => { const a = e.target.closest(".js-open"); if (a) { e.preventDefault(); openCommunity(a.dataset.id); } });

  /* ---------------- export for js/tabs.js ---------------- */
  const S = window.S = { $, $$, esc, ls, T, L, lang, hint, toast, tipAttr, termTip, ico, ICON, STATUS_ORDER, FORMATS, FAMILIES, statusTag, creditTag, formatTag, verifyTag, verifyLabel, verifyHint,
    callStateLabel, fmtDate, shortDate, isoDay, dayDiff, dueText, nt, rw, sum, nextCall, soon, shortDue, live, openCount, saved, starBtn, download, icsFor, downloadIcs, copyText,
    startLink, similar, callHero, dossier, openCommunity, tabs: {}, tours: {} };

  /* ---------------- the shell ---------------- */
  /* Two layouts on the same page starter. "rail" (default) follows the live demo: brand and search at the top of the
     rail, the Guide and the switches at its foot, every section opening with its crumbs, title and lede. "top"
     (?layout=top) is a public-site header with the sections in one bar. Blocks carry no resize or maximise
     furniture: this is a site to read, not a board to arrange. */
  const LAYOUT = new URLSearchParams(location.search).get("layout") === "top" ? "top" : "rail";
  const LOGO = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><circle cx="12" cy="6" r="3.2" fill="var(--accent-pastel)"/><circle cx="5.5" cy="17" r="3.2" fill="var(--mint)"/><circle cx="18.5" cy="17" r="3.2" fill="var(--iris)"/><path d="M10.4 8.6 7 14.3M13.6 8.6 17 14.3M8.8 17h6.4" stroke="var(--accent)" stroke-width="1.6" stroke-linecap="round" fill="none"/></svg>';
  const HEADS = () => ({
    saved: [["Start", "开始"], ["Saved", "收藏"], ["Communities you starred, kept in this browser. Share the list as a link or put its deadlines in your calendar.", "你收藏的社区，保存在本浏览器。可以分享为链接，或把截止日期加入日历。"]],
    opps: [["Explore", "浏览"], ["Ways to take part right now", "现在就能参与的机会"], ["Every call, competition, hackathon, program and open project, one row each, grouped by when you can start. Pick one to read what it asks and what you get.", "所有征集、竞赛、黑客松、项目班和开放项目，每行一个，按什么时候可以开始分组。点击一行，查看要做什么、能得到什么。"]],
    directory: [["Explore", "浏览"], ["Communities you can contribute to", "可以参与贡献的社区"], [`${Store.all.length} benchmarks, datasets, open-source projects and research groups that take outside contributors, each with what it asks for and what you get back.`, `${Store.all.length} 个接受外部贡献的 benchmark、数据集、开源项目和研究社区，每个都写明需要什么、你能得到什么。`]],
    timeline: [["Explore", "浏览"], ["Timeline", "时间线"], ["What closes in the next 12 weeks, and how long each community has run.", "未来 12 周内截止的征集，以及每个社区运行了多久。"]],
    table: [["Explore", "浏览"], ["Every community as a table", "全部社区（表格）"], ["Sort by any column (shift-click adds a second key), show or hide columns, download what you see. Click a row for its details.", "点击任意列排序（按住 Shift 可加第二排序键），显示或隐藏列，下载当前视图。点击行查看详情。"]],
    match: [["For contributors", "贡献者"], ["Find communities that fit you", "找到适合你的社区"], ["Say what you can do and what you want back; every community gets a score you can read, and the ones that meet your wishes come first.", "说说你能做什么、希望得到什么；每个社区都会得到一个可解释的分数，满足你要求的排在最前。"]],
    organizers: [["For organizers", "组织者"], [Page.param("fix") ? "Suggest a correction" : "List your community or call", Page.param("fix") ? "提交更正" : "提交你的社区或征集"], ["A maintainer checks every listing against its official page before it goes live. The fields are the ones the site filters and matches on.", "维护者会先对照官方页面核实，再上线。这些字段就是网站用于筛选和匹配的字段。"]],
    about: [["About", "关于"], ["How this list is made", "这份列表如何整理"], ["Where entries come from, how much of the list is checked, and what each label means.", "条目从哪里来、核实了多少，以及各标签的含义。"]],
    changes: [["About", "关于"], ["What changed", "更新内容"], ["Every change since 8 Dec 2026, newest first, each with a link to where you can try it.", "2026 年 12 月 8 日以来的全部改动，最新的在前，每项都链接到可以试用的位置。"]],
  });
  const pageHead = (tab) => { const h = HEADS()[tab]; if (!h) return "";
    return `<header class="phead"><div class="crumbs">${esc(T(...h[0]))} › ${esc(T(...h[1]))}</div><h1>${esc(T(...h[1]))}</h1><p class="plede">${esc(T(...h[2]))}</p></header>`; };
  const footer = () => `<footer class="sfoot"><div class="sf-about"><a class="brand" href="#home">${LOGO}<b>${esc(T("AI communities", "AI 社区"))}</b></a>
      <p>${esc(T("A free, open list of ways to help build open AI: benchmarks, datasets, open-source projects, competitions, programs and research groups that take outside contributors.", "一份免费、开放的列表，收录参与开放 AI 的方式：接受外部贡献的 benchmark、数据集、开源项目、竞赛、项目班和研究社区。"))}</p></div>
    <nav class="sf-links"><div><b>${esc(T("Take part", "参与"))}</b><a href="#opps">${esc(T("Opportunities", "参与机会"))}</a><a href="#directory">${esc(T("Communities", "社区"))}</a><a href="#match">${esc(T("Find a match", "匹配"))}</a><a href="#timeline">${esc(T("Timeline", "时间线"))}</a></div>
      <div><b>${esc(T("More", "更多"))}</b><a href="#saved">${esc(T("Saved", "收藏"))}</a><a href="#table">${esc(T("Every community as a table", "全部社区（表格）"))}</a><a href="#organizers">${esc(T("List a community", "提交社区"))}</a></div>
      <div><b>${esc(T("About", "关于"))}</b><a href="#about">${esc(T("How this list is made", "这份列表如何整理"))}</a><a href="#changes">${esc(T("What changed", "更新内容"))}</a><a href="https://github.com/Slimshilin/crowdsource-communities" target="_blank" rel="noopener">${esc(T("Source on GitHub", "GitHub 源码"))}</a></div></nav>
    <p class="sf-note">${esc(T(`Entries checked up to ${fmtDate(Store.meta.updated)}. Dates and rewards change: open the call page before you plan around a deadline.`, `条目核实至 ${fmtDate(Store.meta.updated)}。日期和回报会变化：安排时间前请先打开征集页面确认。`))}</p></footer>`;

  /* the rail's head (brand, search) and foot (Guide, language, theme, colour) as in the live demo; the page starter
     redraws the rail when a count or the language changes, so they are put back whenever they go missing */
  let FOOT = null;   // kept by reference: a rail redraw detaches it, and chrome() puts it back
  function chrome() {
    const foot = FOOT || (FOOT = document.getElementById("chrome-foot"));
    $$(".js-q").forEach((b) => (b.innerHTML = `${ico("search", 15)}<span>${esc(T("Search", "搜索"))}</span><kbd>/</kbd>`));
    $$(".js-brand").forEach((a) => (a.innerHTML = `${LOGO}<b>${esc(T("AI communities", "AI 社区"))}</b>`));
    $(".js-lang", foot).textContent = lang() === "zh" ? "EN" : "中文";
    $(".js-theme", foot).textContent = Page.theme() === "dark" ? T("Light", "浅色") : T("Dark", "深色");
    if (LAYOUT === "rail") {
      const rail = $(".pg-rail"); if (!rail) return;
      if (!$(".rail-top", rail)) rail.insertAdjacentHTML("afterbegin", `<div class="rail-top"><a class="brand js-brand" href="#home"></a><button class="rail-q js-q" type="button"></button></div>`);
      if (foot.parentElement !== rail) rail.appendChild(foot);
      $$(".js-q", rail).forEach((b) => (b.innerHTML = `${ico("search", 15)}<span>${esc(T("Search", "搜索"))}</span><kbd>/</kbd>`));
      $$(".js-brand", rail).forEach((a) => (a.innerHTML = `${LOGO}<b>${esc(T("AI communities", "AI 社区"))}</b>`));
    } else {
      const bar = $(".pg-tabs"), nav = $("#tbnav");
      if (bar && bar.parentElement !== nav) nav.appendChild(bar);
      if (foot.parentElement !== $("#tbtools")) $("#tbtools").appendChild(foot);
    }
  }
  const ITEMS = () => [
    { key: "home", label: ["Home", "首页"], group: ["Start", "开始"] },
    { key: "saved", label: ["Saved", "收藏"], group: ["Start", "开始"], n: saved.get().size || null },
    { key: "opps", label: ["Opportunities", "参与机会"], group: ["Explore", "浏览"], n: openCount() },
    { key: "directory", label: ["Communities", "社区"], group: ["Explore", "浏览"], n: Store.all.length },
    { key: "timeline", label: ["Timeline", "时间线"], group: ["Explore", "浏览"] },
    { key: "table", label: ["Table", "表格"], group: ["Explore", "浏览"] },
    { key: "match", label: ["Find a match", "匹配"], group: ["For contributors", "贡献者"] },
    { key: "organizers", label: ["List a community", "提交社区"], group: ["For organizers", "组织者"] },
    { key: "about", label: ["Sources and terms", "来源与术语"], group: ["About", "关于"] },
    { key: "changes", label: ["What changed", "更新内容"], group: ["About", "关于"] },
  ];
  function render(tab, el) {
    chrome();
    el.insertAdjacentHTML("beforeend", pageHead(tab));
    const f = S.tabs[tab] || S.tabs.home;
    f(el);
    el.insertAdjacentHTML("beforeend", footer());
    const c = Page.param("c");
    if (c && (!open || open.id !== c)) setTimeout(() => openCommunity(c), 0);
  }

  /* links from the earlier version (#/directory?c=x, #/calls) still land, on load and when followed inside the page */
  const oldLink = () => { if (!location.hash.startsWith("#/")) return null; const ALIAS = { calls: "opps", leads: "about", account: "saved" }; const [p, q] = location.hash.slice(2).split("?"); return `#${ALIAS[p] || p || "home"}${q ? "?" + q : ""}`; };
  addEventListener("hashchange", () => { const h = oldLink(); if (h) location.replace(h); });
  async function start() {
    { const h = oldLink(); if (h) history.replaceState(null, "", h); }
    try { await Store.load(); } catch (err) { $("#tabs").innerHTML = `<div class="pg-panel"><p style="padding:24px">${esc(err.message)}</p></div>`; return; }
    Search.build(Store.all, (g, k) => Store.label(g, k));
    document.body.classList.add("site-" + LAYOUT);
    if (LAYOUT === "top") $("#topbar").hidden = false;
    Page.init({ key: "aic", switches: "#switches", furniture: false, tabs: { host: "#tabs", items: ITEMS(), render, rail: LAYOUT === "rail" }, tour: { steps: (tab) => (S.tours[tab] ? S.tours[tab]() : null) } });
    chrome();
    new MutationObserver(() => { const r = $(".pg-rail"); if (LAYOUT === "rail" && r && (!$(".rail-top", r) || !r.contains(FOOT))) chrome(); }).observe($("#tabs"), { childList: true, subtree: true });
    Page.onLang(() => { chrome(); if (open) openCommunity(open.id, open.focus); });
    Page.onTheme(() => chrome());
    document.addEventListener("click", (e) => {
      if (e.target.closest(".js-q")) window.Palette && Palette.open();
      if (e.target.closest(".js-lang")) Page.setLang(lang() === "zh" ? "en" : "zh");
      if (e.target.closest(".js-theme")) Page.setTheme(Page.theme() === "dark" ? "light" : "dark");
    });
    document.addEventListener("keydown", (e) => {
      if (e.target.closest && e.target.closest("input, textarea, select, [contenteditable]")) return;
      if (e.key === "/" || (e.key === "k" && (e.metaKey || e.ctrlKey))) { e.preventDefault(); window.Palette && Palette.open(); }
    });
  }
  S.start = start;
  document.addEventListener("DOMContentLoaded", () => setTimeout(start, 0));
})();
