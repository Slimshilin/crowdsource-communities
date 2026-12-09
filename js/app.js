/* AI community directory: one page app, hash routes, pages kept alive between visits. */
(function () {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
  const root = document.documentElement;
  const ls = { get: (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch { return d; } },
    set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* storage full or blocked */ } } };

  /* ---------------- language ---------------- */
  let lang = root.lang === "zh" ? "zh" : "en";
  const T = (en, zh) => (lang === "zh" && zh ? zh : en);
  const L = (group, key) => { const v = Store.label(group, key); return T(v.en, v.zh); };
  const hint = (group, key) => { const v = Store.vocab[group] && Store.vocab[group][key]; return v ? (lang === "zh" && v.hint_zh) || v.hint || "" : ""; };
  function applyStatic() { $$("[data-t]").forEach((el) => { const [en, zh] = el.dataset.t.split("|"); el.textContent = T(en, zh); }); }

  /* ---------------- tooltip and toast ---------------- */
  const tipEl = $("#tip");
  function showTip(html, e) {
    tipEl.innerHTML = html; tipEl.classList.add("on");
    const r = tipEl.getBoundingClientRect(); let x = e.clientX + 14, y = e.clientY + 16;
    if (x + r.width > innerWidth - 8) x = e.clientX - r.width - 14;
    if (y + r.height > innerHeight - 8) y = e.clientY - r.height - 12;
    tipEl.style.left = Math.max(8, x) + "px"; tipEl.style.top = Math.max(8, y) + "px";
  }
  const hideTip = () => tipEl.classList.remove("on");
  addEventListener("scroll", hideTip, true);
  let toastT = 0;
  function toast(msg) { const t = $("#toast"); t.textContent = msg; t.classList.add("on"); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("on"), 2400); }

  /* terms explain themselves on hover, on every page: data-term="group:key" */
  document.addEventListener("pointerover", (e) => {
    const el = e.target.closest("[data-term]"); if (!el) return;
    const [g, k] = el.dataset.term.split(":"); const h = hint(g, k); if (!h) return;
    const f = g === "format" && Store.vocab.format[k], sh = (x) => esc(T(f[x][0], f[x][1]));
    showTip(`<b>${esc(L(g, k))}</b><br>${esc(h)}${f ? `<br><span class="muted">${T("Who", "谁能参加")}: ${sh("who")} · ${T("Time", "时间")}: ${sh("time")} · ${T("Reward", "回报")}: ${sh("reward")}</span>` : ""}`, e);
    el.addEventListener("pointerleave", hideTip, { once: true });
  });

  /* ---------------- shared bits ---------------- */
  const STATUS_ORDER = ["open", "rolling", "upcoming", "between", "invite", "check", "closed"];
  const statusTag = (s) => `<span class="tag st-${s}" data-term="status:${s}">${esc(L("status", s))}</span>`;
  const creditTag = (k) => `<span class="tag" data-term="credit:${k}"><span class="sw" style="background:var(--cr-${k})"></span>${esc(L("credit", k))}</span>`;
  /* how you take part (format) and what the work becomes (builds); formats carry an icon, not a colour,
     because status and credit already use the pastel hues */
  const FORMATS = () => Object.keys(Store.vocab.format);
  const FAMILIES = () => Object.keys(Store.vocab.family);
  const fmtOf = (k) => Store.vocab.format[k] || { en: k, zh: k };
  const fmtHint = (k) => { const f = fmtOf(k); return T(f.hint || "", f.hint_zh || f.hint || ""); };
  const formatTag = (k, big) => `<span class="tag fmt${big ? " big" : ""}" data-term="format:${k}">${ico("f_" + k, big ? 14 : 12)}${esc(L("format", k))}</span>`;
  const buildsTag = (k) => `<span class="tag" data-term="builds:${k}">${esc(L("builds", k))}</span>`;
  const verifyTag = (v) => `<span class="tag vf-${v}" data-vf="${v}">${esc(verifyLabel(v))}</span>`;
  const verifyLabel = (v) => ({ checked: T("Checked", "已核实"), secondary: T("Secondary source", "二手来源"), unchecked: T("Not re-checked", "未复核") }[v]);
  const verifyHint = (v) => ({
    checked: T("Confirmed against a public page on the date shown.", "已在所示日期对照公开页面核实。"),
    secondary: T("Taken from news or an aggregator page; not confirmed on the official page.", "来自新闻或汇总页面，未在官方页面确认。"),
    unchecked: T("From the project's papers and pages; not re-checked on the date shown.", "来自项目论文和页面，所示日期未重新核实。") }[v]);
  document.addEventListener("pointerover", (e) => { const el = e.target.closest("[data-vf]"); if (!el) return;
    showTip(`<b>${esc(verifyLabel(el.dataset.vf))}</b><br>${esc(verifyHint(el.dataset.vf))}`, e); el.addEventListener("pointerleave", hideTip, { once: true }); });

  const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  function fmtDate(s) {
    if (!s) return T("unknown", "未知");
    const [y, m, d] = s.split("-").map(Number);
    if (lang === "zh") return d ? `${y}年${m}月${d}日` : m ? `${y}年${m}月` : `${y}年`;
    return d ? `${d} ${MONTHS[m - 1]} ${y}` : m ? `${MONTHS[m - 1]} ${y}` : `${y}`;
  }
  /* "9 Dec" when the year is this year, otherwise the full date */
  const shortDate = (s) => { if (!s || !/^\d{4}-\d{2}-\d{2}$/.test(s) || +s.slice(0, 4) !== Store.today.getFullYear()) return fmtDate(s); const [, m, d] = s.split("-").map(Number); return lang === "zh" ? `${m}月${d}日` : `${d} ${MONTHS[m - 1]}`; };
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
  const nt = (k) => (lang === "zh" && k.note_zh) || k.note || "";
  const rw = (k) => (lang === "zh" && k.reward_zh) || k.reward || "";
  const sum = (c) => (lang === "zh" && c.summary_zh ? c.summary_zh : c.summary);
  /* the soonest live dated call of a community, or null */
  /* a call that opens later without a published deadline still counts, sorted by its opening month */
  function nextCall(c) { return c.calls.filter((k) => (k._state === "open" || k._state === "upcoming") && (k.closes || k.opens)).sort((a, b) => (a.closes || a.opens).localeCompare(b.closes || b.opens))[0] || null; }
  const soon = (k) => !!k.closes && dayDiff(k.closes) <= 14;
  function shortDue(k) { if (!k.closes) return T(`opens ${fmtDate(k.opens)}`, `${fmtDate(k.opens)} 开放`); const n = dayDiff(k.closes); return n === 0 ? T("closes today", "今天截止") : n < 0 ? T("closed", "已截止") : n <= 60 ? T(n === 1 ? "1 day left" : `${n} days left`, `还剩 ${n} 天`) : T(`closes ${fmtDate(k.closes)}`, `${fmtDate(k.closes)} 截止`); }

  /* saved communities: kept in this browser only */
  const saved = { get: () => new Set(ls.get("saved", [])), has: (id) => saved.get().has(id),
    toggle(id) { const s = saved.get(); const on = !s.has(id); on ? s.add(id) : s.delete(id); ls.set("saved", [...s]);
      $$(`.js-save[data-id="${id}"]`).forEach((b) => { b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); });
      toast(on ? T("Saved. See them under Saved.", "已收藏，可在“收藏”中查看。") : T("Removed from Saved", "已取消收藏")); buildNav(); if (pages.saved) { pages.saved.done = false; if (current === "saved") { pages.saved.render($('.page[data-page="saved"]')); pages.saved.done = true; } } return on; } };
  document.addEventListener("saved-change", () => buildNav());
  const starBtn = (id, big) => { const on = saved.has(id); return `<button class="star js-save${on ? " on" : ""}${big ? " big" : ""}" data-id="${id}" aria-pressed="${on}" title="${T("Save for later", "收藏")}" aria-label="${T("Save for later", "收藏")}"><svg viewBox="0 0 16 16" width="${big ? 17 : 15}" height="${big ? 17 : 15}" aria-hidden="true"><path d="M8 1.8l1.85 3.86 4.2.53-3.08 2.92.78 4.17L8 11.25 4.25 13.28l.78-4.17L1.95 6.19l4.2-.53z" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"/></svg></button>`; };
  document.addEventListener("click", (e) => { const b = e.target.closest(".js-save"); if (b) { e.stopPropagation(); e.preventDefault(); saved.toggle(b.dataset.id); } }, true);

  /* calendar file (.ics) for dated calls */
  function icsFor(items) {
    const d8 = (s) => s.replace(/-/g, ""), plus1 = (s) => { const d = Store.parseDate(s, true); d.setDate(d.getDate() + 1); return `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`; };
    const escI = (s) => String(s || "").replace(/[\\;,]/g, (m) => "\\" + m).replace(/\n/g, "\\n");
    const ev = items.map(({ c, k }) => ["BEGIN:VEVENT", `UID:${c.id}-${d8(k.closes)}@ai-communities`, `DTSTAMP:${d8(Store.meta.updated)}T000000Z`, `DTSTART;VALUE=DATE:${d8(k.closes)}`, `DTEND;VALUE=DATE:${plus1(k.closes)}`,
      `SUMMARY:${escI(`Deadline: ${c.name} — ${k.title}`)}`, `DESCRIPTION:${escI(`${k.note || ""}\n${k.url}`)}`, `URL:${k.url}`,
      "BEGIN:VALARM", "TRIGGER:-P3D", "ACTION:DISPLAY", `DESCRIPTION:${escI(c.name)} deadline in 3 days`, "END:VALARM", "END:VEVENT"].join("\r\n"));
    return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//AI communities//EN", "CALSCALE:GREGORIAN", ...ev, "END:VCALENDAR"].join("\r\n");
  }
  function downloadIcs(name, items) { if (!items.length) return toast(T("No dated call to add", "没有带日期的征集可添加")); download(name, icsFor(items), "text/calendar"); toast(T("Calendar file downloaded; open it to add the deadline", "已下载日历文件，打开即可添加截止日期")); }

  /* the one link a newcomer should press first: a live call, else a contribute channel, else the first channel */
  function startLink(c) {
    const k = c.calls.find((x) => x._state === "open") || c.calls.find((x) => x._state === "rolling") || c.calls.find((x) => x._state === "upcoming");
    if (k && c.status !== "closed") return { url: k.url, label: T("Go to the call", "前往征集") };
    const ch = c.channels.find((x) => x.kind === "contribute") || c.channels.find((x) => x.kind === "github" && c.formats.includes("open_source")) || c.channels[0];
    return ch ? { url: ch.url, label: c.status === "closed" ? T("See what was made", "查看成果") : T("Start here", "从这里开始") } : null;
  }

  /* communities like this one: same skills and topics, same kind, still accepting */
  function similar(c, n = 4) {
    const jac = (a, b) => { const A = new Set(a), hit = b.filter((x) => A.has(x)).length; return hit / Math.max(1, new Set([...a, ...b]).size); };
    return Store.all.filter((x) => x.id !== c.id && x.status !== "closed" && x.status !== "between")
      .map((x) => ({ x, s: jac(c.skills, x.skills) * 2 + jac(c.domains, x.domains) * 2 + (x.formats[0] === c.formats[0] ? .6 : 0) + (x.credit.some((k) => c.credit.includes(k)) ? .3 : 0) + (x._accepting ? .3 : 0) }))
      .sort((a, b) => b.s - a.s).slice(0, n).map((r) => r.x);
  }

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
    opps: '<circle cx="8" cy="8" r="5.8" fill="none" stroke="currentColor" stroke-width="1.4"/><circle cx="8" cy="8" r="2.6" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M8 1v2M8 13v2M1 8h2M13 8h2" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/>',
    user: '<circle cx="8" cy="5.6" r="2.8" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M2.8 13.6c.6-2.7 2.7-4.3 5.2-4.3s4.6 1.6 5.2 4.3" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/>',
    chev: '<path d="M6 3.5 10.5 8 6 12.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>',
    chevl: '<path d="M10 3.5 5.5 8l4.5 4.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>',
    grid: '<path d="M3 3h4v4H3zM9 3h4v4H9zM3 9h4v4H3zM9 9h4v4H9z" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/>',
    bell: '<path d="M4 11V7.5a4 4 0 0 1 8 0V11l1.2 1.5H2.8zM6.5 14h3" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>',
    timeline: '<path d="M2 4h7M5 8h9M3 12h6" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
    table: '<path d="M2.5 3.5h11v9h-11zM2.5 7h11M6.5 3.5v9" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/>',
    match: '<circle cx="6" cy="8" r="3.6" fill="none" stroke="currentColor" stroke-width="1.4"/><circle cx="10" cy="8" r="3.6" fill="none" stroke="currentColor" stroke-width="1.4"/>',
    plus: '<path d="M8 3v10M3 8h10" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>',
    info: '<circle cx="8" cy="8" r="5.8" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M8 7.2v4M8 4.9v.1" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>',
    filter: '<path d="M2.5 3.5h11l-4.2 5v4l-2.6 1v-5z" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/>',
    list: '<path d="M5.5 4h8M5.5 8h8M5.5 12h8M2.5 4h.1M2.5 8h.1M2.5 12h.1" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>',
    max: '<path d="M3 6V3h3M10 3h3v3M13 10v3h-3M6 13H3v-3" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>',
    x: '<path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>',
    home: '<path d="M2.5 7.2 8 2.8l5.5 4.4V13a.5.5 0 0 1-.5.5H9.6V10H6.4v3.5H3a.5.5 0 0 1-.5-.5z" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/>',
    star: '<path d="M8 1.8l1.85 3.86 4.2.53-3.08 2.92.78 4.17L8 11.25 4.25 13.28l.78-4.17L1.95 6.19l4.2-.53z" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/>',
    search: '<circle cx="7" cy="7" r="4.4" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="m10.3 10.3 3.2 3.2" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>',
    cal: '<path d="M2.5 4h11v9.5h-11zM2.5 7h11M5.5 2.5v3M10.5 2.5v3" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>',
    link: '<path d="M7 9a2.8 2.8 0 0 0 4 0l2-2a2.8 2.8 0 0 0-4-4l-.7.7M9 7a2.8 2.8 0 0 0-4 0L3 9a2.8 2.8 0 0 0 4 4l.7-.7" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/>',
    ext: '<path d="M6 3H3.5v9.5H13V10M9 3h4v4M13 3 7.5 8.5" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>',
    dl: '<path d="M8 2.5v8M5 7.5l3 3 3-3M3 13.5h10" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>',
    check: '<path d="M3.2 8.4 6.5 11.7 13 4.8" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>',
  };
  const ico = (k, s = 16) => `<svg viewBox="0 0 16 16" width="${s}" height="${s}" aria-hidden="true">${ICON[k]}</svg>`;
  function flashCopied(btn, label) {
    if (!btn) return;
    if (!btn.dataset.origHtml) btn.dataset.origHtml = btn.innerHTML;
    btn.innerHTML = `${ico("check", 14)} ${esc(label || T("Copied", "已复制"))}`;
    btn.classList.add("copied");
    clearTimeout(btn._ct);
    btn._ct = setTimeout(() => { btn.innerHTML = btn.dataset.origHtml; btn.classList.remove("copied"); }, 1400);
  }
  let roEl = null;
  function showReadout(txt, e) {
    if (!roEl) { roEl = document.createElement("div"); roEl.className = "drag-ro"; document.body.appendChild(roEl); }
    roEl.textContent = txt; roEl.style.transform = `translate(${Math.min(innerWidth - 110, e.clientX + 14)}px, ${Math.max(12, e.clientY - 30)}px)`; roEl.classList.add("on");
  }
  const hideReadout = () => roEl && roEl.classList.remove("on");
  function panel(id, icon, title, sub, body, { max = true } = {}) {
    return `<div class="panel${max ? " maxable" : ""}" id="${id}"><header>${ico(icon, 15)}<h3>${title}</h3><span class="sub">${sub || ""}</span>
      <span class="tools">${max ? `<button class="ibtn js-max" title="${T("Maximize (double-click the header) · Esc restores", "放大（双击标题栏）· Esc 还原")}">${ico("max", 14)}</button>` : ""}</span></header><div class="body">${body}</div></div>`;
  }

  /* maximize any panel: ⤢ or double-click its header; Esc restores */
  const backdrop = document.createElement("div"); backdrop.className = "backdrop"; document.body.appendChild(backdrop);
  function toggleMax(p) { const on = !p.classList.contains("max"); $$(".panel.max").forEach((x) => x.classList.remove("max")); p.classList.toggle("max", on); backdrop.classList.toggle("on", on);
    window.dispatchEvent(new Event("resize")); }
  document.addEventListener("click", (e) => { const b = e.target.closest(".js-max"); if (b) toggleMax(b.closest(".panel")); });
  document.addEventListener("dblclick", (e) => { const h = e.target.closest(".panel.maxable > header"); if (h && !e.target.closest("button")) toggleMax(h.parentElement); });
  backdrop.onclick = () => { $$(".panel.max").forEach((x) => x.classList.remove("max")); backdrop.classList.remove("on"); };

  /* ---------------- URL state ---------------- */
  const ALIAS = { calls: "opps" };   // old links to "Open calls" open Opportunities
  function parseHash() { const [path, qs] = location.hash.replace(/^#\/?/, "").split("?"); return { page: ALIAS[path] || path || "home", params: new URLSearchParams(qs || "") }; }
  const stripC = (params) => { const x = new URLSearchParams(params); x.delete("c"); return x.toString(); };
  function writeParams(mut) { const { page, params } = parseHash(); mut(params); const q = params.toString();
    history.replaceState(null, "", `#/${page}${q ? "?" + q : ""}`); }

  /* ---------------- drawer: one community ---------------- */
  const drawer = $("#drawer");
  let drawerId = null;
  /* the call a link or a row points at comes first, as one box with its deadline, reward and buttons */
  function callHero(c, k) {
    const st = k ? k._state : "anytime", n = k && k.closes ? dayDiff(k.closes) : null, no = k && k.opens && st === "upcoming" ? dayDiff(k.opens) : null;
    const big = no != null && /^\d{4}-\d{2}-\d{2}$/.test(k.opens) ? `<div class="cd"><small>${T("opens in", "距开放")}</small><b class="tnum">${no}</b><small>${T(no === 1 ? "day" : "days", "天")}</small></div>`
      : k && k.closes && st === "open" ? `<div class="cd ${n <= 7 ? "hot" : n <= 14 ? "warm" : ""}"><b class="tnum">${n <= 0 ? T("Today", "今天") : n}</b>${n > 0 ? `<small>${T(n === 1 ? "day left" : "days left", "天")}</small>` : ""}</div>` : "";
    const go = k ? k.url : (startLink(c) || {}).url;
    return `<div class="hero-call st-${st}"><div class="hc-top">${formatTag(k ? k.format || c.formats[0] : c.formats[0], true)}<span class="tag st-${st === "anytime" ? "rolling" : st}">${esc(callStateLabel(st))}</span></div>
      <div class="hc-main"><div><h3>${esc(k ? k.title : T("Contribute any time", "随时参与"))}</h3>
        <div class="hc-due">${k ? esc(dueText(k)) : T("No call needed: the steps below work any day.", "不需要等征集：下面的步骤随时可以开始。")}</div>
        ${k && k.reward ? `<div class="hc-rw">${esc(rw(k))}</div>` : ""}</div>${big}</div>
      ${k && k.note ? `<p class="hc-note">${esc(nt(k))}</p>` : ""}
      <div class="hc-acts">${go ? `<a class="btn primary" href="${esc(go)}" target="_blank" rel="noopener">${k ? T("Open the call page", "打开征集页面") : T("Start here", "从这里开始")} ${ico("ext", 13)}</a>` : ""}
        ${k && k.closes && st !== "closed" ? `<button class="btn js-ics1" data-id="${c.id}" data-i="${c.calls.indexOf(k)}">${ico("cal", 14)} ${T("Add to calendar", "加入日历")}</button>` : ""}
        ${App.cmpBtn ? App.cmpBtn(k ? `${c.id}~${c.calls.indexOf(k)}` : `${c.id}~any`) : ""}</div></div>`;
  }
  document.addEventListener("click", (e) => { const b = e.target.closest(".js-ics1"); if (!b) return; const c = Store.byId.get(b.dataset.id); downloadIcs(`${c.id}-deadline.ics`, [{ c, k: c.calls[+b.dataset.i] }]); });

  /* everything about one community; focus = the opportunity to show first ({ k } or null for "any time") */
  function dossier(c, focus) {
    const ch = c.channels.map((k) => `<a class="channel" href="${esc(k.url)}" target="_blank" rel="noopener">${esc(k.label)} ${ico("ext", 12)}</a>`).join("");
    const others = c.calls.filter((k) => !focus || k !== focus.k);
    const calls = others.length ? others.map((k) => `<div class="callbox"><div class="h">${esc(k.title)} <span class="tag st-${k._state}">${esc(callStateLabel(k._state))}</span></div>
      <div class="muted">${esc(dueText(k))}${k.reward ? ` · ${esc(rw(k))}` : ""}</div>${k.note ? `<div style="margin-top:4px">${esc(nt(k))}</div>` : ""}<div style="margin-top:6px"><a href="${esc(k.url)}" target="_blank" rel="noopener">${T("Open the call page", "打开征集页面")} ↗</a></div></div>`).join("")
      : `<p class="muted">${focus ? T("No other call is listed.", "没有其他征集。") : T("No dated call is listed. See the steps above and the channels below.", "目前没有带日期的征集。请看上面的步骤和下面的渠道。")}</p>`;
    const events = [...c.events].sort((a, b) => a.date.localeCompare(b.date));
    const go = startLink(c), nk = nextCall(c);
    const sim = similar(c);
    return `<div class="tags">${statusTag(c.status)}${c.formats.map((f) => formatTag(f)).join("")}<span class="tag" data-term="level:${c.level}">${esc(L("level", c.level))}</span>${verifyTag(c.verify)}</div>
        ${focus ? callHero(c, focus.k) : `<div class="dacts">${go ? `<a class="btn primary" href="${esc(go.url)}" target="_blank" rel="noopener">${esc(go.label)} ${ico("ext", 13)}</a>` : ""}
          ${nk && nk.closes ? `<button class="btn js-ics1" data-id="${c.id}" data-i="${c.calls.indexOf(nk)}">${ico("cal", 14)} ${T("Add deadline to calendar", "添加截止日期到日历")}</button>` : ""}
          <button class="btn js-dlink" data-id="${c.id}">${ico("link", 14)} ${T("Copy link", "复制链接")}</button></div>
        ${nk ? `<div class="duebar st-${nk._state}"><b>${esc(nk.title)}</b> · ${esc(dueText(nk))}</div>` : ""}`}
        ${lang === "zh" && !c.summary_zh ? `<p class="muted" style="font-size:12.5px;margin-bottom:8px">社区介绍为英文原文。</p>` : ""}
        <p>${esc(sum(c))}</p>${lang === "zh" && c.summary_zh ? `<details class="orig"><summary>英文原文</summary><p>${esc(c.summary)}</p></details>` : ""}
        <nav class="dsec">${[["how", T("Steps", "步骤")], ["calls", T("Calls", "征集")], ["get", T("What you get", "回报")], ["fit", T("Fit", "适合谁")], ["time", T("Timeline", "时间线")], ["links", T("Links", "链接")]].map(([k, l]) => `<button type="button" data-sec="${k}">${l}</button>`).join("")}</nav>
        <h4 data-s="how">${T("How to contribute", "如何参与")}</h4><ol>${(lang === "zh" && c.contribute_zh && c.contribute_zh.length ? c.contribute_zh : c.contribute).map((s) => `<li>${esc(s)}</li>`).join("")}</ol>
        <h4 data-s="calls">${focus ? T("Other calls", "其他征集") : T("Calls for contributions", "征集")}</h4>${calls}
        <h4 data-s="get">${T("What you get", "你能得到什么")}</h4><div class="tags" style="margin:0 0 6px">${c.credit.map(creditTag).join("")}</div>${c.credit_note ? `<p style="font-size:13.5px;color:var(--ink-2)">${esc(c.credit_note)}</p>` : ""}
        <h4 data-s="fit">${T("Fit", "适合谁")}</h4>
        <dl class="kv"><dt>${T("Take part as", "参与方式")}</dt><dd>${c.formats.map((f) => `<span data-term="format:${f}">${esc(L("format", f))}</span>`).join(T(", ", "、"))}</dd>
          <dt>${T("The work becomes", "成果是")}</dt><dd>${esc(c.builds.map((k) => L("builds", k)).join(T(", ", "、")))}</dd>
          <dt>${T("Contributes", "贡献内容")}</dt><dd>${esc((c.asks || []).join(", "))}</dd>
          <dt>${T("Skills", "技能")}</dt><dd>${esc(c.skills.map((k) => L("skills", k)).join(T(", ", "、")))}</dd><dt>${T("Topics", "领域")}</dt><dd>${esc(c.domains.map((k) => L("domains", k)).join(T(", ", "、")))}</dd>
          <dt>${T("Time", "时间投入")}</dt><dd>${esc(L("commitment", c.commitment))}</dd>
          ${c.eligibility ? `<dt>${T("Who can join", "参与条件")}</dt><dd>${esc(c.eligibility)}</dd>` : ""}
          ${c.regions && c.regions.length ? `<dt>${T("Where", "地区")}</dt><dd>${esc(c.regions.map((r) => L("regions", r)).join(", "))}</dd>` : ""}</dl>
        <h4 data-s="time">${T("Timeline", "时间线")}</h4>
        <ul class="events"><li><span class="d">${esc(fmtDate(c.started))}</span><span>${c.started ? T("Started", "开始") : T("Start date not found", "未找到开始日期")}</span></li>
          ${events.map((e) => `<li><span class="d">${esc(fmtDate(e.date))}</span><span>${esc(e.label)}</span></li>`).join("")}
          ${c.ended ? `<li><span class="d">${esc(fmtDate(c.ended))}</span><span>${T("Ended", "结束")}</span></li>` : ""}</ul>
        <h4 data-s="links">${T("Channels", "渠道")}</h4><div class="channels">${ch}</div>
        ${c.sources && c.sources.length ? `<h4>${T("Sources", "来源")}</h4><ul class="srcs">${c.sources.map((x) => `<li><a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.label)}</a></li>`).join("")}</ul>` : ""}
        ${sim.length ? `<h4>${T("Similar communities", "相似的社区")}</h4><div class="simlist">${sim.map((x) => `<a class="sim js-open" data-id="${x.id}" href="#/directory?c=${x.id}"><b>${esc(x.name)}</b><span>${esc(L("format", x.formats[0]))} · ${esc(L("status", x.status))}</span></a>`).join("")}</div>` : ""}
        <h4>${T("About this entry", "关于本条目")}</h4>
        <p style="font-size:13px;color:var(--ink-2)">${esc(verifyHint(c.verify))} ${T("Last looked at", "最近查看")} ${esc(fmtDate(c.checked))}.
          <a href="#/organizers?fix=${esc(c.id)}">${T("Suggest a correction", "提交更正")}</a></p>`;
  }
  document.addEventListener("click", (e) => { const b = e.target.closest(".dsec button"); if (!b) return; const box = b.closest(".db"), t = box && box.querySelector(`h4[data-s="${b.dataset.sec}"]`);
    if (t) box.scrollTo({ top: t.offsetTop - box.offsetTop - 8, behavior: "smooth" }); });
  document.addEventListener("click", async (e) => { const b = e.target.closest(".js-dlink"); if (!b) return; const u = `${location.origin}${location.pathname}#/directory?c=${b.dataset.id}`;
    try { await navigator.clipboard.writeText(u); flashCopied(b, T("Link copied", "已复制")); } catch { prompt(T("Copy this link", "复制此链接"), u); } });

  function openDrawer(id, { push = true, focus = null } = {}) {
    const c = Store.byId.get(id); if (!c) return;
    drawerId = id; hideTip();
    drawer.innerHTML = `<div class="dh"><div><h2 id="dtitle">${esc(c.name)}</h2><div class="org">${esc(c.org)}</div></div>
        ${App.followBtn ? App.followBtn(c.id) : ""}${starBtn(c.id, true)}<button class="ibtn x" id="dclose" title="${T("Close (Esc)", "关闭（Esc）")}" aria-label="${T("Close", "关闭")}">${ico("x")}</button></div>
      <div class="db">${dossier(c, focus)}</div>`;
    drawer.classList.add("on"); drawer.setAttribute("aria-hidden", "false");
    $("#dclose").onclick = closeDrawer;
    drawer.setAttribute("role", "dialog"); drawer.setAttribute("aria-labelledby", "dtitle");
    if (push) setTimeout(() => $("#dclose") && $("#dclose").focus({ preventScroll: true }), 80);
    $(".db", drawer).scrollTop = 0;
    $$(".card").forEach((el) => el.classList.toggle("sel", el.dataset.id === id));
    if (pages.directory.mx) pages.directory.mx.select(id);
    if (push) writeParams((p) => p.set("c", id));
    setTitle(current);
  }
  const callStateLabel = (s) => ({ open: T("Open", "征集中"), rolling: T("No deadline", "无截止日期"), anytime: T("Any time", "随时"), upcoming: T("Opens soon", "即将开放"), check: T("Not confirmed", "未确认"), closed: T("Closed", "已截止") }[s]);
  function closeDrawer() { drawer.classList.remove("on"); drawer.setAttribute("aria-hidden", "true"); drawerId = null; $$(".card.sel").forEach((el) => el.classList.remove("sel"));
    writeParams((p) => p.delete("c")); if (pages.directory.mx) pages.directory.mx.select(null); setTitle(current);
    if (lastFocus && document.contains(lastFocus)) lastFocus.focus({ preventScroll: true }); }
  let lastFocus = null; document.addEventListener("focusin", (e) => { if (!drawer.contains(e.target)) lastFocus = e.target; });

  /* ================= pages ================= */
  const pages = {};

  /* ---------------- Directory ---------------- */
  const FACETS = [
    { g: "status", p: "st", label: ["Status", "状态"], keys: () => STATUS_ORDER, val: (c) => [c.status], dot: (k) => `var(--st-${k})` },
    { g: "format", p: "fm", label: ["How you take part", "参与方式"], keys: FORMATS, val: (c) => c.formats, ico: true },
    { g: "builds", p: "bd", label: ["The work becomes", "成果是"], keys: () => Object.keys(Store.vocab.builds), val: (c) => c.builds },
    { g: "credit", p: "cr", label: ["What you get", "回报"], keys: () => Object.keys(Store.vocab.credit), val: (c) => c.credit, dot: (k) => `var(--cr-${k})` },
    { g: "level", p: "lv", label: ["Experience", "经验要求"], keys: () => Object.keys(Store.vocab.level), val: (c) => [c.level] },
    { g: "commitment", p: "cm", label: ["Time", "时间投入"], keys: () => Object.keys(Store.vocab.commitment), val: (c) => [c.commitment], more: true },
    { g: "skills", p: "sk", label: ["Skills", "技能"], keys: () => Store.vocab.skills, val: (c) => c.skills, more: true, raw: true },
    { g: "domains", p: "dm", label: ["Topics", "领域"], keys: () => Store.vocab.domains, val: (c) => c.domains, more: true, raw: true },
    { g: "regions", p: "rg", label: ["Where", "地区"], keys: () => Object.keys(Store.vocab.regions || {}), val: (c) => (c.regions && c.regions.length ? c.regions : ["Global"]), more: true },
    { g: "verify", p: "vf", label: ["Entry checked", "条目核实"], keys: () => ["checked", "secondary", "unchecked"], val: (c) => [c.verify], more: true, lab: (k) => verifyLabel(k) },
  ];
  const facetLabel = (f, k) => (f.lab ? f.lab(k) : L(f.g, k));

  pages.directory = {
    F: null, mx: null, showHidden: false,
    render(el) {
      const n = Store.all.length, acc = Store.all.filter((c) => c._accepting).length;
      const vf = (v) => Store.all.filter((c) => c.verify === v).length;
      el.innerHTML = `<div class="crumbs">${T("Explore", "浏览")} / ${T("Communities", "社区")}</div>
        <h1>${T("AI communities you can contribute to", "可以参与贡献的 AI 社区")}</h1>
        <p class="lede">${T("Crowdsourced benchmarks, datasets, RL environments and open research groups, with what each one asks for and what contributors get back.",
          "众包 benchmark、数据集、RL environment 和开放研究社区：每个社区需要什么贡献、贡献者能得到什么。")}<span class="wide-only">${lang === "zh" ? "" : " "}${T("Each square is one community, grouped by how you take part; its colour answers the question picked above the grid. Click a square or a card to read the details.",
          "每个方块是一个社区，按参与方式分组；颜色表示网格上方选中的问题。点击方块或卡片查看详情。")}</span></p>
        <div class="fresh"><span><b class="tnum">${n}</b> ${T("communities", "个社区")}</span><span><b class="tnum">${acc}</b> ${T("accepting contributions now", "正在接受贡献")}</span>
          <span>${T("Entries", "条目")}: <a data-vfl="checked">${vf("checked")} ${T("checked", "已核实")}</a> · <a data-vfl="secondary">${vf("secondary")} ${T("secondary source", "二手来源")}</a> · <a data-vfl="unchecked">${vf("unchecked")} ${T("not re-checked", "未复核")}</a></span>
          <span>${T("Entries checked up to", "条目核实至")} ${esc(fmtDate(Store.meta.updated))}</span></div>
        <div class="dir dside">
          <aside class="panel dfac" id="facets"><div class="dfh">${ico("filter", 15)}<b>${T("Filters", "筛选")}</b><span class="dfn tnum" id="dfn"></span><button class="linkbtn" id="clearAll" hidden>${T("Clear all", "全部清除")}</button>
              <button class="btn dftog" id="ftog" aria-expanded="false">${T("Show filters", "显示筛选")}</button></div>
            <input class="search" id="q" type="search" placeholder="${T("Search name or topic", "搜索名称或主题")}" title="${T("Search name, organizer or topic", "搜索名称、组织或主题")}">
            <div id="fgroups"></div></aside>
          <div class="stack">
            ${panel("p-mx", "grid", T("Overview", "总览"), T("one square per community", "每个方块代表一个社区"), `<div id="mx"></div>`)}
            ${panel("p-list", "list", T("Communities", "社区列表"), "", `<div class="listbar"><label class="sortsel">${T("Sort", "排序")} <select id="sort">
                <option value="rec">${T("Best match: open first", "推荐：开放的在前")}</option><option value="deadline">${T("Deadline, soonest first", "截止日期最近的在前")}</option>
                <option value="new">${T("Newest first", "最新的在前")}</option><option value="name">${T("Name A–Z", "名称 A–Z")}</option></select></label><span class="qnote" id="qnote"></span></div>
              <div class="cards" id="cards"></div><div id="moreBox"></div><div id="hiddenNote"></div>`)}
          </div>
        </div>`;
      const { params } = parseHash();
      this.F = Object.fromEntries(FACETS.map((f) => [f.g, new Set((params.get(f.p) || "").split(",").filter(Boolean))]));
      this.F.q = params.get("q") || ""; this.sort = params.get("sort") || "rec"; this.limit = 24;
      $("#q", el).value = this.F.q; $("#sort", el).value = this.sort;
      let qt = 0; $("#q", el).oninput = (e) => { clearTimeout(qt); qt = setTimeout(() => { this.F.q = e.target.value.trim(); this.limit = 24; this.update(); }, 120); };
      $("#sort", el).onchange = (e) => { this.sort = e.target.value; this.update(); };
      $$("[data-vfl]", el).forEach((a) => (a.onclick = () => { this.F.verify = new Set([a.dataset.vfl]); this.update(); flashEl($("#p-list")); }));
      this.buildMatrix();
      this.update();
    },
    passes(c, skip) {
      const F = this.F;
      for (const f of FACETS) { if (f.g === skip) continue; const set = F[f.g]; if (set.size && !f.val(c).some((v) => set.has(v))) return false; }
      if (F.q && !this.qrank.has(c.id)) return false;
      return true;
    },
    /* a filter column beside the overview: the four main questions always open with a count on every choice,
       the rest folded under "More filters"; on phones the column folds behind one button */
    renderFacets() {
      const host = $("#fgroups"); const F = this.F;
      const chip = (f, k) => { const cnt = Store.all.filter((c) => this.passes(c, f.g) && f.val(c).includes(k)).length; const on = F[f.g].has(k);
        return `<button class="chip${on ? " on" : ""}${cnt ? "" : " zero"}" aria-pressed="${on}" data-g="${f.g}" data-k="${esc(k)}" ${f.raw || f.lab ? "" : `data-term="${f.g}:${esc(k)}"`}>${f.dot ? `<span class="dot" style="background:${f.dot(k)}"></span>` : ""}${f.ico ? ico("f_" + k, 12) : ""}${esc(facetLabel(f, k))} <span class="c">${cnt}</span></button>`; };
      const group = (f) => `<div class="fg" data-g="${f.g}"><div class="fg-h"><span>${T(...f.label)}</span>${F[f.g].size ? `<button class="linkbtn q" data-clear="${f.g}">${T("clear", "清除")}</button>` : ""}</div><div class="chips">${f.keys().map((k) => chip(f, k)).join("")}</div></div>`;
      const main = FACETS.filter((f) => ["status", "format", "credit", "level"].includes(f.g)), more = FACETS.filter((f) => !main.includes(f));
      const nMore = more.reduce((s, f) => s + F[f.g].size, 0), nAll = FACETS.reduce((s, f) => s + F[f.g].size, 0);
      host.innerHTML = main.map(group).join("") + `<details class="fmore"${this.moreOpen || nMore ? " open" : ""}><summary>${T("More filters", "更多筛选")}${nMore ? ` <b class="tnum">${nMore}</b>` : ""}</summary>${more.map(group).join("")}</details>`;
      $("#dfn").textContent = nAll ? T(`${nAll} on`, `已选 ${nAll}`) : "";
      $("#clearAll").hidden = !nAll && !F.q;
      $("details.fmore", host).ontoggle = (e) => { this.moreOpen = e.target.open; };
      const bar = $("#facets");
      bar.onclick = (e) => {
        const ch = e.target.closest(".chip"), cl = e.target.closest("[data-clear]");
        if (e.target.closest("#ftog")) { const on = !bar.classList.contains("open"); bar.classList.toggle("open", on); $("#ftog").setAttribute("aria-expanded", on); $("#ftog").textContent = on ? T("Hide filters", "收起筛选") : T("Show filters", "显示筛选"); return; }
        if (ch) { const st = F[ch.dataset.g]; st.has(ch.dataset.k) ? st.delete(ch.dataset.k) : st.add(ch.dataset.k); this.update(); }
        else if (cl) { F[cl.dataset.clear].clear(); this.update(); }
        else if (e.target.id === "clearAll") { FACETS.forEach((f) => F[f.g].clear()); F.q = ""; $("#q").value = ""; this.update(); }
      };
    },
    buildMatrix() {
      const groups = FORMATS().map((k) => ({ key: k, label: L("format", k) }));
      const items = Store.all.map((c) => ({ ...c, group: c.formats[0] }));
      const CR_ORD = Object.keys(Store.vocab.credit), LV_ORD = Object.keys(Store.vocab.level), VF_ORD = ["checked", "secondary", "unchecked"];
      const lens = (key, label, field, keys, fillOf, labOf, valOf) => ({ key, label, classify: (it) => field(it), value: valOf,
        legend: keys.map((k) => ({ key: k, label: labOf(k), fill: fillOf(k) })) });
      const IMX_ZH = { "Uniform": "统一形状", "Fill width": "铺满宽度", "Blocks of 5": "每 5 个一列", "Re-order": "按值重排", "Cell size": "格子大小",
        "Rounded square": "圆角方块", "Squircle": "超椭圆", "Circle": "圆形", "Leaf": "叶形", "Soft hexagon": "柔六边形", "Hexagon": "六边形", "Other": "其他",
        "One shape for every cell (pick it on the right)": "所有格子用同一种形状（右侧切换）", "Each value of this field gets its own shape": "该字段的每个值对应一种形状",
        "One even field across the block": "铺满整块宽度", "Round column counts with a wider gap every 5": "按 5 列分组，方便计数" };
      this.mx = ItemMatrix($("#mx"), {
        items, groups, storageKey: "mx.dir", t: (s) => (lang === "zh" && IMX_ZH[s] ? IMX_ZH[s] : s),
        showTip, hideTip,
        controls: { lens: true, reorder: true, shape: true, size: true, layout: true },
        shapeBy: [{ key: "level", label: T("Experience", "经验"), of: (it) => it.level,
          values: LV_ORD.map((k) => ({ key: k, label: L("level", k) })) }],
        shapeByDefault: "",
        lenses: [
          lens("status", T("Status", "状态"), (it) => it.status, STATUS_ORDER, (k) => `var(--st-${k})`, (k) => L("status", k), (it) => STATUS_ORDER.length - STATUS_ORDER.indexOf(it.status)),
          lens("credit", T("Main credit", "主要回报"), (it) => it.credit[0], CR_ORD, (k) => `var(--cr-${k})`, (k) => L("credit", k), (it) => CR_ORD.length - CR_ORD.indexOf(it.credit[0])),
          lens("level", T("Experience", "经验要求"), (it) => it.level, LV_ORD, (k) => `var(--lvl-${k})`, (k) => L("level", k), (it) => LV_ORD.length - LV_ORD.indexOf(it.level)),
          lens("verify", T("Entry checked", "条目核实"), (it) => it.verify, VF_ORD, (k) => `var(--vf-${k})`, verifyLabel, (it) => VF_ORD.length - VF_ORD.indexOf(it.verify)),
        ],
        tip: (it) => `<b>${esc(it.name)}</b> · ${esc(it.org)}<br>${esc(L("status", it.status))} · ${esc(L("format", it.formats[0]))} · ${esc(L("level", it.level))}<br>${T("Get", "回报")}: ${esc(it.credit.map((k) => L("credit", k)).join(", "))}<br><span class="muted">${T("Click to open", "点击查看")}</span>`,
        onOpen: (it) => openDrawer(it.id),
      });
    },
    update() {
      const qr = Search.query(this.F.q); this.qrank = new Map(qr.results.map((r, i) => [r.c.id, i])); this.qmode = qr.mode;
      const dl = (c) => { const k = nextCall(c); return k ? k.closes || k.opens : c._accepting ? "9998" : "9999"; };
      const SORTS = {
        rec: (a, b) => (this.F.q ? this.qrank.get(a.id) - this.qrank.get(b.id) : 0) || STATUS_ORDER.indexOf(a.status) - STATUS_ORDER.indexOf(b.status) || dl(a).localeCompare(dl(b)) || a.name.localeCompare(b.name),
        deadline: (a, b) => dl(a).localeCompare(dl(b)) || STATUS_ORDER.indexOf(a.status) - STATUS_ORDER.indexOf(b.status) || a.name.localeCompare(b.name),
        new: (a, b) => (b._start || "0").localeCompare(a._start || "0") || a.name.localeCompare(b.name),
        name: (a, b) => a.name.localeCompare(b.name),
      };
      this.shown = Store.all.filter((c) => this.passes(c)).sort(SORTS[this.sort] || SORTS.rec);
      const ids = new Set(this.shown.map((c) => c.id));
      const key = [...ids].join(",");
      this.mx.filter((it) => ids.has(it.id), key);
      this.renderFacets();
      const hidden = Store.all.filter((c) => !ids.has(c.id));
      const page = this.shown.slice(0, this.limit);
      const picked = FACETS.reduce((s, f) => s + this.F[f.g].size, 0);
      $("#cards").innerHTML = page.length ? page.map((c) => cardHtml(c)).join("") : `<div class="empty" style="grid-column:1/-1"><b>${this.F.q ? T(`Nothing found for “${this.F.q}”`, `没有找到“${this.F.q}”`) : T("No community matches these filters", "没有符合这些条件的社区")}</b>
        ${this.F.q && picked ? T("Some filters are on; the search only looks inside them. ", "已选了部分筛选，搜索只在筛选结果中进行。") : ""}<button class="linkbtn" id="clr2">${T("Clear search and filters", "清除搜索和筛选")}</button>
        <div style="margin-top:8px;font-size:13px">${T("Know a community that is missing?", "知道缺少的社区？")} <a href="#/organizers">${T("List it", "提交它")}</a></div></div>`;
      $("#moreBox").innerHTML = this.shown.length > this.limit ? `<div class="morebox"><button class="btn" id="showMore">${T(`Show ${Math.min(48, this.shown.length - this.limit)} more`, `再显示 ${Math.min(48, this.shown.length - this.limit)} 个`)}</button><span class="muted">${T(`${page.length} of ${this.shown.length}`, `${page.length} / ${this.shown.length}`)}</span></div>` : "";
      if ($("#showMore")) $("#showMore").onclick = () => { this.limit += 48; this.update(); };
      $("#qnote").innerHTML = this.F.q ? (this.qmode === "any" ? T(`No community has every word; showing ones with most of them`, "没有同时包含所有词的社区，显示包含最多词的") : T(`Ranked by how well they match “${esc(this.F.q)}”`, `按与“${esc(this.F.q)}”的匹配程度排序`)) : "";
      $("#hiddenNote").innerHTML = hidden.length && this.shown.length ? `<p class="hidden-note">${T(`${hidden.length} more hidden by the filters`, `还有 ${hidden.length} 个被筛选隐藏`)} · <button class="linkbtn" id="showHidden">${this.showHidden ? T("hide them", "收起") : T("show them", "显示")}</button></p>${this.showHidden ? `<div class="cards">${hidden.map((c) => cardHtml(c, true)).join("")}</div>` : ""}` : "";
      $("#p-list .sub").textContent = `${this.shown.length} ${T("shown", "个")}`;
      if ($("#clr2")) $("#clr2").onclick = () => { FACETS.forEach((f) => this.F[f.g].clear()); this.F.q = ""; $("#q").value = ""; this.update(); };
      if ($("#showHidden")) $("#showHidden").onclick = () => { this.showHidden = !this.showHidden; this.update(); };
      setTimeout(() => (this.lastQs = stripC(parseHash().params)), 0);
      writeParams((p) => { FACETS.forEach((f) => (this.F[f.g].size ? p.set(f.p, [...this.F[f.g]].join(",")) : p.delete(f.p))); this.F.q ? p.set("q", this.F.q) : p.delete("q"); this.sort !== "rec" ? p.set("sort", this.sort) : p.delete("sort"); });
    },
  };
  /* one card shape everywhere: name, org, two-line summary, status / deadline / credit, star */
  function cardHtml(c, dim) {
    const k = nextCall(c);
    return `<div class="card${dim ? " dim" : ""}${drawerId === c.id ? " sel" : ""}" data-id="${c.id}" tabindex="0" role="button" aria-label="${esc(c.name)}"><div class="t"><b>${esc(c.name)}</b>${c.org && c.org !== c.name ? `<span class="org">${esc(c.org)}</span>` : ""}${starBtn(c.id)}</div>
      <p>${esc(sum(c))}</p><div class="tags">${statusTag(c.status)}${formatTag(c.formats[0])}</div>
      <div class="cfoot"><span class="cget">${esc(c.credit.filter((x) => x !== "none").slice(0, 3).map((x) => L("credit", x)).join(" · ") || T("No reward stated", "未写回报"))}</span>${k && k.closes && k._state === "open" ? `<span class="cdue${soon(k) ? " hot" : ""}">${esc(shortDue(k))}</span>` : ""}</div></div>`;
  }
  document.addEventListener("click", (e) => { const c = e.target.closest(".card[data-id]"); if (c && !e.target.closest("a, button")) openDrawer(c.dataset.id); });
  document.addEventListener("keydown", (e) => { if ((e.key === "Enter" || e.key === " ") && e.target.matches(".card[data-id]")) { e.preventDefault(); openDrawer(e.target.dataset.id); } });
  function flashEl(el) { if (!el) return; el.scrollIntoView({ behavior: "smooth", block: "start" }); el.classList.remove("flash"); void el.offsetWidth; el.classList.add("flash"); }

  document.addEventListener("click", (e) => { const a = e.target.closest(".js-open"); if (a) { e.preventDefault(); openDrawer(a.dataset.id); } });

  /* ---------------- Timeline ---------------- */
  pages.timeline = {
    range: ls.get("tl.view", "next"), kinds: new Set(), hideClosed: ls.get("tl.hideClosed", false),
    render(el) {
      el.innerHTML = `<div class="crumbs">${T("Explore", "浏览")} / ${T("Timeline", "时间线")}</div>
        <h1>${T("Timeline", "时间线")}</h1>
        <p class="lede" id="tlLede"></p>
        <div class="fresh"></div>
        <div class="panel maxable" id="p-tl"><div class="tl-bar"><div class="seg" id="tlRange"><span class="thumb"></span>
          <button data-r="next">${T("Next 12 weeks", "未来 12 周")}</button><button data-r="2023">${T("Since 2023", "2023 年起")}</button><button data-r="2020">${T("Since 2020", "2020 年起")}</button><button data-r="all">${T("All years", "全部年份")}</button></div>
          <div class="chips" id="tlKinds">${FORMATS().map((k) => `<button class="chip${this.kinds.has(k) ? " on" : ""}" data-k="${k}" data-term="format:${k}">${ico("f_" + k, 12)}${esc(L("format", k))} <span class="c">${Store.all.filter((c) => c.formats[0] === k).length}</span></button>`).join("")}</div>
          <label class="toggle" style="margin:0"><input type="checkbox" id="tlHide" ${this.hideClosed ? "checked" : ""}>${T("Hide ended", "隐藏已结束")}</label>
          <button class="ibtn" id="tlDl" title="${T("Download timeline as SVG", "下载时间线（SVG）")}" aria-label="${T("Download SVG", "下载 SVG")}" style="margin-left:auto">${ico("dl", 15)}</button>
          <div class="legend">${STATUS_ORDER.map((s) => `<span${["open", "upcoming", "check"].includes(s) ? "" : ' class="yr"'}><i style="background:var(--st-${s})"></i>${esc(L("status", s))}</span>`).join("")}<span class="yr"><i class="cl"></i>${T("Call window", "征集窗口")}</span><span class="yr"><i class="ev"></i>${T("Milestone", "里程碑")}</span></div></div>
          <div class="body" id="tl" style="padding-top:8px"></div></div>`;
      $("#tlKinds", el).onclick = (e) => { const b = e.target.closest(".chip"); if (!b) return; this.kinds.has(b.dataset.k) ? this.kinds.delete(b.dataset.k) : this.kinds.add(b.dataset.k); b.classList.toggle("on"); this.draw(); };
      $("#tlHide", el).onchange = (e) => { this.hideClosed = e.target.checked; ls.set("tl.hideClosed", this.hideClosed); this.draw(); };
      $("#tlRange", el).onclick = (e) => { const b = e.target.closest("button"); if (!b) return; this.range = b.dataset.r; ls.set("tl.view", this.range); this.draw(); };
      $("#tlDl", el).onclick = () => { const svg = $("#tl svg"); if (svg) { download("ai-communities-timeline.svg", svg.outerHTML, "image/svg+xml"); toast(T("Timeline downloaded as SVG", "已下载时间线 SVG")); } };
      this.draw();
      new ResizeObserver(() => { clearTimeout(this.rt); this.rt = setTimeout(() => this.draw(), 140); }).observe($("#tl", el));
    },
    draw() {
      const host = $("#tl"); if (!host || !host.offsetParent) return;
      segThumb($("#tlRange"), this.range);
      const next = this.range === "next";
      $("#tlLede").textContent = next
        ? T("Calls with dates in the next 12 weeks, one row each, soonest deadline first. The bar runs from when a call opens to when it closes; an arrow means it closes later. Calls without a deadline and communities you can join any time are on Opportunities.",
          "未来 12 周内有日期的征集，每行一个，最早截止的在前。条从征集开放画到截止；箭头表示截止日期更晚。没有截止日期的征集和随时可以加入的社区见“参与机会”页。")
        : T("One row per community, grouped by how you take part. The thick bar runs from start to end, or to today if it is still going, coloured by status. The thin violet bar under it is a call window; dots are milestones. A paler bar means the start date is not known, so the bar starts at the first known date.",
          "每行一个社区，按参与方式分组。粗条从开始到结束（仍在进行的到今天），颜色表示状态。下方的细紫条是征集窗口，圆点是里程碑。颜色较浅的条表示开始日期未知，从第一个已知日期画起。");
      $("#tlHide").parentElement.style.display = next ? "none" : "";
      $$("#p-tl .legend .yr").forEach((x) => (x.style.display = next ? "none" : ""));
      if (next) return this.drawNext(host);
      const W = Math.max(720, host.clientWidth), LBL = 230, PADR = 24, RH = 34, GH = 34, TOP = 30;
      const P = Store.parseDate;
      const minYear = this.range === "all" ? Math.min(...Store.all.map((c) => (c._start ? +c._start.slice(0, 4) : 9999))) : +this.range;
      const x0 = new Date(minYear, 0, 1), x1 = new Date(Store.today.getFullYear() + 1, 5, 30);
      const X = (d) => LBL + ((Math.max(d, x0) - x0) / (x1 - x0)) * (W - LBL - PADR);
      const rows = [];
      FORMATS().forEach((t) => {
        if (this.kinds.size && !this.kinds.has(t)) return;
        const cs = Store.all.filter((c) => c.formats[0] === t && !(this.hideClosed && (c.status === "closed" || c.status === "between"))).sort((a, b) => (a._start || "9").localeCompare(b._start || "9"));
        if (!cs.length) return; rows.push({ group: t, n: cs.length }); cs.forEach((c) => rows.push({ c }));
      });
      const H = TOP + rows.reduce((s, r) => s + (r.group ? GH : RH), 0) + 10;
      let y = TOP, out = "";
      for (let yr = minYear; yr <= x1.getFullYear(); yr++) { const xx = X(new Date(yr, 0, 1));
        out += `<line x1="${xx}" x2="${xx}" y1="${TOP - 6}" y2="${H}" stroke="var(--line-2)" stroke-width="1"/><text x="${xx + 4}" y="${TOP - 12}" font-size="12" fill="var(--ink-3)">${yr}</text>`; }
      for (const r of rows) {
        if (r.group) { out += `<text x="4" y="${y + 22}" font-size="11" font-weight="650" letter-spacing=".06em" style="fill:var(--ink-3)">${esc(L("format", r.group).toUpperCase())} · ${r.n}</text>`; y += GH; continue; }
        const c = r.c, start = c._start ? P(c._start) : null, end = c.ended ? P(c.ended, true) : Store.today;
        const name = c.name.length > 26 ? c.name.slice(0, 25) + "…" : c.name;
        const early = start && start < x0 ? ` ← ${c._start.slice(0, 4)}` : "";
        out += `<g class="row" data-id="${c.id}"><rect class="rowbg" x="0" y="${y}" width="${W}" height="${RH}" rx="8" fill="transparent"/>
          <text x="4" y="${y + 15}" font-size="13.5" font-weight="600" style="fill:var(--ink)">${esc(name)}</text><text x="4" y="${y + 28}" font-size="12" style="fill:var(--ink-3)">${esc(fmtDate(c._start))}${early ? "" : ""}</text>`;
        if (!start) out += `<text x="${LBL + 6}" y="${y + 15}" font-size="12" style="fill:var(--ink-3)">${T("no dates found yet", "尚未找到日期")}</text>`;
        if (start) { const a = X(start), b = Math.max(a + 6, X(end));
          out += `<rect class="bar" x="${a}" y="${y + 6}" width="${b - a}" height="10" rx="3" fill="var(--st-${c.status})" opacity="${c._startKnown ? 1 : .5}"/>`;
          if (early) out += `<text x="${a + 4}" y="${y + 14.5}" font-size="12" style="fill:var(--ink-2)">${early.trim()}</text>`; }
        for (const k of c.calls) {
          const ce = k.closes ? P(k.closes, true) : Store.today, cs = k.opens ? P(k.opens) : null;
          if (cs) out += `<rect x="${X(cs)}" y="${y + 20}" width="${Math.max(4, X(ce) - X(cs))}" height="4" rx="2" fill="var(--rc-orchid)" opacity=".7"/>`;
          else out += `<circle cx="${X(ce)}" cy="${y + 22}" r="3.5" fill="var(--rc-orchid)"/>`;
        }
        for (const e of c.events) { const d = P(e.date); if (d >= x0) out += `<circle class="ev" data-ev="${esc(fmtDate(e.date))}: ${esc(e.label)}" cx="${X(d)}" cy="${y + 28}" r="3.2" fill="var(--accent-fill)"/>`; }
        out += `</g>`; y += RH;
      }
      const tx = X(Store.today);
      out += `<line x1="${tx}" x2="${tx}" y1="${TOP - 6}" y2="${H}" stroke="var(--accent-fill)" stroke-width="1.5"/><text x="${tx + 4}" y="${H - 4}" font-size="12" font-weight="600" style="fill:var(--accent)">${T("Today", "今天")}</text>`;
      host.innerHTML = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${out}</svg>`;
      const fr = $('[data-page="timeline"] .fresh');
      const unknown = Store.all.filter((c) => !c._startKnown).length;
      fr.innerHTML = `<span><b>${Store.all.length}</b> ${T("communities", "个社区")}</span><span><b>${unknown}</b> ${T("without a known start date (pale bars)", "个开始日期未知（浅色条）")}</span><span>${T("Today is", "今天是")} ${esc(fmtDate(isoDay(Store.today)))}</span>`;
      const svg = $("svg", host);
      svg.onpointermove = (e) => { const ev = e.target.closest(".ev"); const g = e.target.closest(".row"); if (!g) return hideTip(); const c = Store.byId.get(g.dataset.id);
        if (ev) return showTip(esc(ev.dataset.ev), e);
        showTip(`<b>${esc(c.name)}</b> · ${esc(L("status", c.status))}<br>${T("Start", "开始")}: ${esc(fmtDate(c.started))}${c._startKnown ? "" : ` (${T("bar starts at first known date", "从第一个已知日期画起")})`} · ${T("End", "结束")}: ${c.ended ? esc(fmtDate(c.ended)) : T("ongoing", "进行中")}${c.calls.map((k) => `<br>${esc(k.title)}: ${esc(dueText(k))}`).join("")}<br><span class="muted">${T("Click to open", "点击查看")}</span>`, e); };
      svg.onpointerleave = hideTip;
      svg.onclick = (e) => { const g = e.target.closest(".row"); if (g) openDrawer(g.dataset.id); };
    },
    /* the next 12 weeks: one row per dated call, open ones by deadline, then the ones that open later */
    drawNext(host) {
      const P = Store.parseDate, t0 = Store.today, DAY = 864e5;
      const x0 = new Date(+t0 - 7 * DAY), x1 = new Date(+t0 + 84 * DAY);
      const inWin = (o) => { const a = o.opens ? P(o.opens) : null, b = o.closes ? P(o.closes, true) : null;
        return (o.state === "open" && b && b <= x1) || (o.state === "open" && b && b > x1) || ((o.state === "upcoming" || o.state === "check") && ((a && a <= x1) || (b && b <= x1 && b >= t0))); };
      const opps = Store.opps.filter((o) => o.k && (o.closes || o.opens) && inWin(o) && (!this.kinds.size || this.kinds.has(o.format)));
      const openRows = opps.filter((o) => o.state === "open").sort((a, b) => a.closes.localeCompare(b.closes) || a.c.name.localeCompare(b.c.name));
      const laterRows = opps.filter((o) => o.state !== "open").sort((a, b) => (a.opens || a.closes).localeCompare(b.opens || b.closes) || a.c.name.localeCompare(b.c.name));
      const rows = [];
      if (openRows.length) rows.push({ group: T("Open now", "正在开放"), n: openRows.length }, ...openRows.map((o) => ({ o })));
      if (laterRows.length) rows.push({ group: T("Opening later or not confirmed", "稍后开放或未确认"), n: laterRows.length }, ...laterRows.map((o) => ({ o })));
      const W = Math.max(600, host.clientWidth), LBL = Math.min(330, Math.max(190, Math.round(W * .3))), RTX = 118, PADR = 12, RH = 36, GH = 34, TOP = 34;
      const X = (d) => LBL + ((Math.min(Math.max(+d, +x0), +x1) - x0) / (x1 - x0)) * (W - LBL - RTX - PADR);
      const H = TOP + rows.reduce((s, r) => s + (r.group ? GH : RH), 0) + 14;
      /* CJK characters are about twice as wide as Latin ones */
      const fit = (s, px, fs) => { let w = 0, i = 0; const lim = px - fs; for (; i < s.length; i++) { w += (/[\u3000-\u9fff\uff00-\uffef]/.test(s[i]) ? 1 : .56) * fs; if (w > lim) break; } return i < s.length ? s.slice(0, i) + "…" : s; };
      const wk = X(new Date(+t0 + 7 * DAY)) - X(t0), every = Math.max(1, Math.ceil(64 / wk));
      const dm = (d) => (lang === "zh" ? `${d.getMonth() + 1}月${d.getDate()}日` : `${d.getDate()} ${MONTHS[d.getMonth()]}`);
      let out = "";
      for (let i = 0; i <= 12; i++) { const d = new Date(+t0 + i * 7 * DAY), xx = X(d);
        out += `<line x1="${xx}" x2="${xx}" y1="${TOP - 8}" y2="${H}" stroke="var(--line-2)" stroke-width="1"/>${i % every === 0 && i < 12 ? `<text x="${xx + 4}" y="${TOP - 14}" font-size="12" style="fill:var(--ink-3)">${esc(dm(d))}</text>` : ""}`; }
      let y = TOP;
      for (const r of rows) {
        if (r.group) { out += `<text x="4" y="${y + 22}" font-size="11" font-weight="650" letter-spacing=".06em" style="fill:var(--ink-3)">${esc(r.group.toUpperCase())} · ${r.n}</text>`; y += GH; continue; }
        const o = r.o, k = o.k, a = o.opens ? P(o.opens) : null, b = o.closes ? P(o.closes, true) : null;
        const xa = X(a && a > x0 ? a : x0), xb = b ? X(b) : X(x1), past = b && b > x1, dd = b ? dayDiff(o.closes) : null;
        const col = o.state === "open" ? "var(--st-open)" : o.state === "check" ? "var(--st-check)" : "var(--st-upcoming)";
        const right = o.state === "check" ? T("not confirmed", "未确认") : o.state === "upcoming" && !b ? T(`opens ${shortDate(o.opens)}`, `${shortDate(o.opens)} 开放`)
          : o.state === "upcoming" ? T(`opens ${shortDate(o.opens)}`, `${shortDate(o.opens)} 开放`) : dd <= 0 ? T("closes today", "今天截止") : T(`${shortDate(o.closes)} · ${dd} d`, `${shortDate(o.closes)} · ${dd} 天`);
        out += `<g class="row nrow" data-o="${o.id}" data-id="${o.c.id}"><rect class="rowbg" x="0" y="${y}" width="${W}" height="${RH}" rx="8" fill="transparent"/>
          <text x="4" y="${y + 15}" font-size="13.5" font-weight="600" style="fill:var(--ink)">${esc(fit(k.title, LBL - 22, 13.5))}</text><text x="4" y="${y + 29}" font-size="12" style="fill:var(--ink-3)">${esc(fit(o.c.name, LBL - 22, 12))}</text>
          <rect class="bar" x="${xa}" y="${y + 12}" width="${Math.max(6, xb - xa)}" height="10" rx="3" fill="${col}"${o.state === "upcoming" && !b ? ' opacity=".55"' : ""}/>
          ${past ? `<path d="M${xb - 1},${y + 10} l6,7 l-6,7" fill="none" stroke="${col}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>` : ""}
          <text x="${Math.min(xb + (past ? 10 : 6), W - RTX - PADR + 6)}" y="${y + 21}" font-size="12" style="fill:${dd != null && dd <= 7 && o.state === "open" ? "var(--apricot-deep)" : "var(--ink-2)"}">${esc(right)}</text></g>`;
        y += RH;
      }
      const tx = X(t0);
      out += `<line x1="${tx}" x2="${tx}" y1="${TOP - 8}" y2="${H}" stroke="var(--accent-fill)" stroke-width="1.5"/><text x="${tx + 4}" y="${H - 4}" font-size="12" font-weight="600" style="fill:var(--accent)">${T("Today", "今天")}</text>`;
      const nodl = Store.opps.filter((o) => o.state === "rolling" || o.state === "anytime").length;
      host.innerHTML = rows.length ? `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${out}</svg>` : `<div class="empty">${T("No dated call in the next 12 weeks for these formats.", "这些参与方式在未来 12 周内没有限期征集。")}</div>`;
      host.insertAdjacentHTML("beforeend", `<p class="chint" style="margin:6px 4px 0">${T(`Not shown: ${nodl} calls and communities without a deadline.`, `未显示：${nodl} 个没有截止日期的征集和社区。`)} <a href="#/opps?w=nodeadline,anytime">${T("See them on Opportunities", "在参与机会页查看")} →</a></p>`);
      $('[data-page="timeline"] .fresh').innerHTML = `<span><b>${openRows.length}</b> ${T("open calls with a deadline", "个开放的限期征集")}</span><span><b>${laterRows.length}</b> ${T("opening later or not confirmed", "个稍后开放或未确认")}</span><span>${T("Today is", "今天是")} ${esc(fmtDate(isoDay(t0)))}</span>`;
      const svg = $("svg", host); if (!svg) return;
      svg.onpointermove = (e) => { const g = e.target.closest(".nrow"); if (!g) return hideTip(); const o = Store.oppById(g.dataset.o);
        showTip(`<b>${esc(o.k.title)}</b><br>${esc(o.c.name)} · ${esc(L("format", o.format))}<br>${esc(dueText(o.k))}${o.k.reward ? `<br>${esc(rw(o.k))}` : ""}<br><span class="muted">${T("Click to open", "点击查看")}</span>`, e); };
      svg.onpointerleave = hideTip;
      svg.onclick = (e) => { const g = e.target.closest(".nrow"); if (!g) return; const o = Store.oppById(g.dataset.o); openDrawer(o.c.id, { focus: { k: o.k } }); };
    },
    onShow() { this.draw(); },
  };
  function segThumb(seg, val) { const b = $(`button[data-r="${val}"]`, seg) || $("button", seg); $$("button", seg).forEach((x) => x.classList.toggle("on", x === b));
    const th = $(".thumb", seg); th.style.left = b.offsetLeft + "px"; th.style.width = b.offsetWidth + "px"; th.style.top = b.offsetTop + "px"; th.style.height = b.offsetHeight + "px"; }

  /* ---------------- Table ---------------- */
  pages.table = {
    render(el) {
      el.innerHTML = `<div class="crumbs">${T("Explore", "浏览")} / ${T("Table", "表格")}</div><h1>${T("All communities as a table", "全部社区（表格）")}</h1>
        <p class="lede">${T("Sort by any column (shift-click adds a second key), show or hide columns, and download what you see as CSV. Click a row to open the community.",
          "点击任意列排序（按住 Shift 再点可加第二排序键），可显示或隐藏列，可下载当前视图为 CSV。点击行查看社区详情。")}</p><div class="fresh"></div>
        <div class="panel maxable" id="p-table" style="height:calc(100vh - 230px);min-height:420px"><header>${ico("table", 15)}<h3>${T("Communities", "社区")}</h3><span class="sub">${Store.all.length}</span></header><div class="body" id="tbl" style="padding:0 0 12px;overflow:hidden;flex:0 0 auto"></div></div>`;
      const rows = Store.all.map((c) => ({ id: c.id, name: c.name, format: c.formats.map((k) => L("format", k)).join(", "), builds: c.builds.map((k) => L("builds", k)).join(", "), status: c.status, credit: c.credit.map((k) => L("credit", k)).join(", "), level: L("level", c.level),
        commitment: L("commitment", c.commitment), started: c.started || "", skills: c.skills.map((k) => L("skills", k)).join(", "), domains: c.domains.map((k) => L("domains", k)).join(", "), org: c.org, verify: verifyLabel(c.verify),
        calls: c.calls.filter((k) => k._state !== "closed").length, regions: (c.regions || []).map((r) => L("regions", r)).join(", "),
        ...(() => { const k = nextCall(c); return k && k.closes ? { deadline: k.closes, dk: "closes" } : k && k.opens ? { deadline: k.opens, dk: "opens" } : c.calls.some((x) => x._state === "rolling") ? { deadline: "", dk: "rolling" } : { deadline: "", dk: "" }; })() }));
      const dlText = (v, r) => (r.dk === "closes" ? shortDate(v) : r.dk === "opens" ? T(`opens ${shortDate(v)}`, `${shortDate(v)} 开放`) : r.dk === "rolling" ? T("no deadline", "无截止") : "");
      DataTable($("#tbl", el), { id: "communities", name: "ai-communities", mode: "full", rows, per: "fit", fitTo: $("#p-table", el), t: T,
        showTip, hideTip, getParam: (k) => parseHash().params.get(k), setParam: (k, v) => writeParams((p) => (v == null ? p.delete(k) : p.set(k, v))),
        defaultSort: [["status", 1], ["name", 1]], defaultText: ["status (open first), then name", "先按状态（开放在前），再按名称"],
        rowTip: (r) => `<b>${esc(r.name)}</b> · ${esc(r.org)}<br>${esc(L("status", r.status))} · ${esc(r.format)}<br>${T("Click to open", "点击查看")}`,
        onOpen: (r) => openDrawer(r.id),
        cols: [
          { k: "name", label: T("Community", "社区"), w: 230 },
          { k: "status", label: T("Status", "状态"), w: 108, fmt: (v) => statusTag(v), text: (v) => L("status", v), sortv: (r) => STATUS_ORDER.indexOf(r.status), tip: T("Whether the community is accepting contributions today, updated automatically from call dates", "今天是否接受贡献，由征集日期自动更新") },
          { k: "format", label: T("How you take part", "参与方式"), w: 158, tip: T("Participation format: task call, open source, competition, hackathon, fellowship, etc.", "参与方式：出题征集、开源贡献、竞赛、黑客松、fellowship 等") },
          { k: "builds", label: T("The work becomes", "成果是"), w: 150, hidden: true, tip: T("What your contribution turns into (benchmark, dataset, software, model, research, skills)", "你的贡献会变成什么（benchmark、数据集、软件、模型、研究、技能）") },
          { k: "credit", label: T("What you get", "回报"), w: 150, tip: T("Co-authorship, pay, prizes, mentorship or acknowledgment", "论文署名、报酬、奖金、导师指导或致谢") },
          { k: "level", label: T("Experience", "经验要求"), w: 116, tip: T("Background needed to make an accepted contribution", "做出被接受贡献所需的背景") },
          { k: "calls", label: T("Calls", "征集"), r: true, w: 72, tip: T("Calls with a future deadline or no deadline", "截止日期未到或无截止日期的征集") },
          { k: "deadline", label: T("Deadline", "截止"), w: 118, fmt: (v, r) => esc(dlText(v, r)), text: dlText, csv: (v, r) => (r.dk === "rolling" ? "rolling" : v), sortv: (r) => (r.dk === "closes" ? "1" + r.deadline : r.dk === "opens" ? "2" + r.deadline : r.dk === "rolling" ? "3" : "4"), tip: T("Soonest deadline of a call that is open or about to open", "正在进行或即将开放的征集中最近的截止日期") },
          { k: "started", label: T("Started", "开始"), w: 100, hidden: true, fmt: (v) => esc(v ? fmtDate(v) : ""), text: (v) => (v ? fmtDate(v) : ""), csv: (v) => v },
          { k: "commitment", label: T("Time", "时间投入"), w: 170, hidden: true },
          { k: "skills", label: T("Skills", "技能"), w: 240, hidden: true },
          { k: "domains", label: T("Topics", "领域"), w: 180, hidden: true },
          { k: "org", label: T("Run by", "主办方"), w: 168, hidden: true },
          { k: "regions", label: T("Where", "地区"), w: 160, hidden: true },
          { k: "verify", label: T("Entry checked", "条目核实"), w: 130, hidden: true, tip: T("Whether confirmed on an official page, a secondary source, or not re-checked", "是在官方页面确认、来自二手来源，还是未复核") },
        ] });
    },
  };

  /* ---------------- Find a match ---------------- */
  pages.match = {
    P: null,
    render(el) {
      let shared = null; try { const sp = parseHash().params.get("p"); if (sp) shared = JSON.parse(decodeURIComponent(escape(atob(sp)))); } catch { shared = null; }
      this.P = { skills: [], domains: [], formats: [], level: "", commitment: "", wants: [], regions: [], about: "", onlyOpen: true, includeClosed: false, ...(shared || ls.get("profile", {})) };
      if (!Array.isArray(this.P.formats)) this.P.formats = [];
      this.shared = !!shared;
      const W = Match.WEIGHTS;
      el.innerHTML = `<div class="crumbs">${T("For contributors", "贡献者")} / ${T("Find a match", "匹配")}</div>
        <h1>${T("Find communities that fit you", "找到适合你的社区")}</h1>
        <p class="lede">${T("Tell us what you can do and what you want back. Each community gets a score from 0 to 100 from the parts you filled in; the bars show where the points came from. Your answers stay in this browser.",
          "填写你的技能和期望回报。每个社区根据你填写的部分得到 0–100 的分数，进度条显示分数来源。你的回答只保存在本浏览器中。")}</p><div class="fresh"></div>
        <div class="match">
          <div class="panel form"><header>${ico("match", 15)}<h3>${T("Your profile", "你的资料")}</h3></header><div class="body" id="pform"></div></div>
          <div><div class="results" id="results"></div></div>
        </div>
        <p class="weights">${T(`How the score is made: skills ${W.skills} points, topics ${W.domains}, format ${W.formats}, experience ${W.level}, time ${W.commitment}, credit ${W.credit}. Only parts you fill in count, and the total is scaled to 100. Skills and topics score the share of matches out of the smaller list (yours or the community's). Format: full points if the community offers one of the ways you picked. Experience: full points if you have at least the level asked, 30% if one level short. Time: full if it fits, 40% if one step more. Your words (${W.words}): distinctive words from your description, such as “legal” or “Yoruba”, that a community mentions; two hits give full points. What you want back and how you want to take part are wishes: communities that meet every wish you picked come first, whatever their score, and the rest follow under a divider. Ties go to the community that covers more of your picks, then to one focused on your region, then to one with a live call.`,
          `分数计算：技能 ${W.skills} 分、领域 ${W.domains} 分、参与方式 ${W.formats} 分、经验 ${W.level} 分、时间 ${W.commitment} 分、回报 ${W.credit} 分。只计算你填写的部分，总分换算到 100。技能和领域按匹配数占较短列表（你的或社区的）的比例计分。参与方式：社区提供你选的任一方式即得满分。经验：达到要求得满分，差一级得 30%。时间：符合得满分，多一档得 40%。你的描述（${W.words} 分）：描述里的特征词（如 legal、Yoruba）被社区提到即得分，命中两个得满分。你希望的回报和参与方式是硬性要求：满足你所选全部要求的社区无论分数高低都排在前面，其余的排在分隔线下方。同分时，覆盖你所选项更多的社区优先，其次是面向你所在地区的社区，再次是有进行中征集的社区。`)}</p>`;
      this.form(); this.results();
    },
    form() {
      const P = this.P, V = Store.vocab;
      const chips = (g, keys, lab) => `<div class="chips" data-pg="${g}">${keys.map((k) => `<button class="chip${P[g].includes(k) ? " on" : ""}" data-k="${esc(k)}"${g === "formats" ? ` data-term="format:${k}"` : ""}>${g === "formats" ? ico("f_" + k, 12) : ""}${esc(lab(k))}</button>`).join("")}</div>`;
      const seg = (g, keys, lab) => `<div class="seg" data-ps="${g}"><span class="thumb"></span><button data-r="">${T("Any", "不限")}</button>${keys.map((k) => `<button data-r="${k}">${esc(lab(k))}</button>`).join("")}</div>`;
      const REG = Store.vocab.regions ? Object.keys(Store.vocab.regions).filter((k) => k !== "Global") : [];
      const EX = this.EX = [[T("Chemistry PhD student", "化学博士生"), T("PhD student in chemistry, some Python, about 5 hours a week, I'd like co-authorship", "化学博士生，会一点 Python，每周约 5 小时，希望获得论文署名")],
        [T("Yoruba speaker, new to AI", "会说约鲁巴语的 AI 新手"), T("Undergrad in Nigeria, I speak Yoruba and English, new to AI, 2 hours a week, want mentorship", "尼日利亚本科生，会说 Yoruba 和英语，AI 新手，每周 2 小时，希望有导师指导")],
        [T("Inference engineer, paid", "推理系统工程师，有报酬"), T("Software engineer working on GPU inference and serving, C++ and Python, 10 hours a week, want paid work", "做 GPU inference 和 serving 的软件工程师，会 C++ 和 Python，每周 10 小时，希望有报酬")],
        [T("Lawyer, legal benchmarks", "律师，法律评测"), T("Lawyer with 10 years experience, want to write legal questions for benchmarks", "有 10 年经验的律师，想为评测写 legal 题目")]];
      $("#pform").innerHTML = `
        <div class="fg about"><div class="fg-h"><span>${T("Describe yourself (optional)", "介绍一下你自己（可选）")}</span></div>
          <textarea id="pabout" rows="3" placeholder="${T("e.g. PhD student in chemistry, some Python, about 5 hours a week, I'd like co-authorship", "例如：化学博士生，会一点 Python，每周约 5 小时，希望获得论文署名")}">${esc(P.about || "")}</textarea>
          <div class="btns" style="margin-top:8px"><button class="btn" id="pfill">${T("Fill in the choices below from this", "根据这段话填写下面的选项")}</button></div><div id="pwhy" class="pwhy"></div>
          <div class="pex"><span>${T("Examples:", "示例：")}</span>${EX.map((x, i) => `<button type="button" class="pexb" data-ex="${i}">${esc(x[0])}</button>`).join("")}</div></div>
        <div class="fg" data-g="skills"><div class="fg-h"><span>${T("What you can do", "你能做什么")}</span></div>${chips("skills", V.skills, (k) => L("skills", k))}</div>
        <div class="fg" data-g="domains"><div class="fg-h"><span>${T("Topics you know", "你熟悉的领域")}</span></div>${chips("domains", V.domains, (k) => L("domains", k))}</div>
        <div class="fg" data-g="format"><div class="fg-h"><span>${T("How you want to take part", "你想怎样参与")}</span></div>${chips("formats", Object.keys(V.format), (k) => L("format", k))}</div>
        <div class="fg" data-g="level"><div class="fg-h"><span>${T("Your experience", "你的经验")}</span></div>${seg("level", Object.keys(V.level), (k) => ({ beginner: T("Student / new", "学生 / 新手"), intermediate: T("Some", "有一定经验"), expert: T("Expert", "专家") }[k]))}</div>
        <div class="fg" data-g="commitment"><div class="fg-h"><span>${T("Time you have", "你能投入的时间")}</span></div>${seg("commitment", Object.keys(V.commitment), (k) => ({ light: T("< 2 h/wk", "每周 < 2 小时"), medium: T("2–8 h/wk", "每周 2–8 小时"), heavy: T("8+ h/wk", "每周 8 小时以上") }[k]))}</div>
        <div class="fg" data-g="credit"><div class="fg-h"><span>${T("What you want back", "你希望得到")}</span></div>${chips("wants", Object.keys(V.credit).filter((k) => k !== "none"), (k) => L("credit", k))}</div>
        ${REG.length ? `<div class="fg" data-g="regions"><div class="fg-h"><span>${T("Where you are (optional)", "你所在的地区（可选）")}</span></div>${chips("regions", REG, (k) => L("regions", k))}<div class="hint2">${T("Keeps communities open worldwide plus those focused on your region.", "保留面向全球的社区，以及聚焦你所在地区的社区。")}</div></div>` : ""}
        <label class="toggle"><input type="checkbox" id="onlyOpen" ${P.onlyOpen ? "checked" : ""}>${T("Only communities accepting contributions now", "只看正在接受贡献的社区")}</label>
        <label class="toggle"><input type="checkbox" id="inclClosed" ${P.includeClosed ? "checked" : ""}>${T("Include closed ones (to learn from)", "包括已结束的（供参考）")}</label>
        <div class="btns"><button class="btn" id="pshare">${ico("link", 14)} ${T("Copy a link to these results", "复制结果链接")}</button><button class="btn" id="pexport">${T("Download profile (JSON)", "下载资料（JSON）")}</button><button class="btn" id="preset">${T("Reset", "重置")}</button></div>`;
      $$("[data-ps]").forEach((s) => { requestAnimationFrame(() => segThumb(s, P[s.dataset.ps] || ""));
        s.onclick = (e) => { const b = e.target.closest("button"); if (!b) return; P[s.dataset.ps] = b.dataset.r; segThumb(s, b.dataset.r); this.save(); }; });
      $$("[data-pg]").forEach((g) => (g.onclick = (e) => { const b = e.target.closest(".chip"); if (!b) return; const arr = P[g.dataset.pg], k = b.dataset.k;
        const i = arr.indexOf(k); i >= 0 ? arr.splice(i, 1) : arr.push(k); b.classList.toggle("on", i < 0); this.save(); }));
      $("#onlyOpen").onchange = (e) => { P.onlyOpen = e.target.checked; this.save(); };
      $("#inclClosed").onchange = (e) => { P.includeClosed = e.target.checked; this.save(); };
      $("#pshare").onclick = async (e) => { const { about, ...rest } = P; const u = `${location.origin}${location.pathname}#/match?p=${btoa(unescape(encodeURIComponent(JSON.stringify(rest))))}`;
        try { await navigator.clipboard.writeText(u); flashCopied(e.currentTarget, T("Link copied", "已复制")); toast(T("It holds your choices, not your description.", "链接包含你的选项，不含你的描述。")); } catch { prompt(T("Copy this link", "复制此链接"), u); } };
      $("#pexport").onclick = () => { download("contributor-profile.json", JSON.stringify({ schema: "profile/1", ...P }, null, 2)); toast(T("Profile downloaded", "已下载资料")); };
      $("#preset").onclick = () => { this.P = { skills: [], domains: [], formats: [], level: "", commitment: "", wants: [], regions: [], about: "", onlyOpen: true, includeClosed: false }; this.save(); this.form(); };
      $("#pabout").oninput = (e) => { P.about = e.target.value; ls.set("profile", P); clearTimeout(this._ab); this._ab = setTimeout(() => this.results(), 350); };
      $$("#pform [data-ex]").forEach((x) => (x.onclick = () => { $("#pabout").value = P.about = EX[+x.dataset.ex][1]; $("#pfill").click(); }));
      $("#pfill").onclick = () => {
        const { profile: X, why } = Match.extract($("#pabout").value);
        if (!why.length) { $("#pwhy").innerHTML = `<span class="muted">${T("No skills, topics or wishes recognised. Pick them below instead.", "没有识别出技能、领域或期望，请在下方直接选择。")}</span>`; return; }
        const keepRegions = REG.length;
        Object.assign(P, { skills: X.skills, domains: X.domains, formats: X.formats, wants: X.wants.filter((k) => k !== "none"), level: X.level || P.level, commitment: X.commitment || P.commitment, regions: keepRegions ? X.regions : [] });
        const FL = { skills: T("skill", "技能"), domains: T("topic", "领域"), formats: T("format", "参与方式"), level: T("experience", "经验"), commitment: T("time", "时间"), wants: T("wants", "期望"), regions: T("region", "地区") };
        const val = (w) => (w.field === "wants" ? L("credit", w.value) : w.field === "formats" ? L("format", w.value) : L(w.field, w.value));
        this.save(); this.form();
        $("#pwhy").innerHTML = `<b>${T(`Picked ${why.length} from your words`, `从你的描述中选出 ${why.length} 项`)}</b> ${T("(check and adjust below):", "（请在下方检查和调整）：")} ${why.map((w) => `<span class="pw"><i>${esc(FL[w.field])}</i> ${esc(val(w))} <span class="muted">← “${esc(w.words)}”</span></span>`).join("")}`;
      };
    },
    save() { ls.set("profile", this.P); if (this.shared) { this.shared = false; writeParams((p) => p.delete("p")); } this.results(); },
    results() {
      const P = this.P, ranked = Match.rank(P, Store.all), W = Match.WEIGHTS;
      const KW = Match.keywords(P.about, Store.all).map((k) => k.w);
      const filled = (KW.length ? 1 : 0) + P.skills.length + P.domains.length + P.formats.length + (P.level ? 1 : 0) + (P.commitment ? 1 : 0) + P.wants.length + (P.regions || []).length;
      const PART = { skills: T("Skills", "技能"), domains: T("Topics", "领域"), formats: T("Format", "方式"), level: T("Experience", "经验"), commitment: T("Time", "时间"), credit: T("Credit", "回报"), words: T("Your words", "你的描述") };
      $('[data-page="match"] .fresh').innerHTML = `<span><b>${ranked.length}</b> ${T("communities considered", "个社区参与排序")}</span><span>${P.onlyOpen ? T("accepting now only", "只含正在接受贡献的") : T("all statuses", "所有状态")}${P.includeClosed ? "" : T(", closed left out", "，不含已结束的")}</span>${KW.length ? `<span title="${T("Distinctive words from your description; communities that mention them score higher", "你描述中的特征词；提到这些词的社区得分更高")}">${T("Your words", "你的描述")}: <b>${esc(KW.join(", "))}</b></span>` : ""}`;
      if (!filled) { $("#results").innerHTML = `<div class="empty mempty"><b>${T("Pick a few skills or topics to see matches", "选择几个技能或领域即可看到匹配结果")}</b><span>${T("Results update as you click. Or start from someone like you:", "结果会随你的选择即时更新。也可以从和你相似的人开始：")}</span>
          <div class="mex">${this.EX.map((x, i) => `<button type="button" class="mexb" data-ex="${i}"><b>${esc(x[0])}</b><small>${esc(x[1])}</small></button>`).join("")}</div>
          <div class="mhowflow" id="mflow"></div></div>`;
        $$("#results [data-ex]").forEach((x) => (x.onclick = () => { $("#pabout").value = this.P.about = this.EX[+x.dataset.ex][1]; $("#pfill").click(); }));
        FlowDiagram($("#mflow"), { note: T("Click a step for what it does, or press ▶ to walk through them.", "点击任意一步查看说明，或按 ▶ 逐步回放。"), steps: [
          { title: "What you fill in", zh: "你填写的内容", sub: "skills, topics, time…", detail: T("Only the parts you fill in count. Empty parts are left out of both the earned and the possible points, so a short answer is not punished.", "只有你填写的部分参与计分。未填写的部分既不计入得分也不计入满分，所以回答简略不会被扣分。"),
            detailZh: "只有你填写的部分参与计分。未填写的部分既不计入得分也不计入满分，所以回答简略不会被扣分。" },
          { title: "Compare per part", zh: "逐项对比", sub: "for every community", detail: T(`Each community is compared with your profile one part at a time: your skills against the skills it lists (${W.skills} points), topics (${W.domains}), the way you want to take part (${W.formats}), experience (${W.level}), time (${W.commitment}), credit you want (${W.credit}), plus distinctive words from your description (${W.words}).`, `每个社区逐项与你的资料比较：你的技能与它列出的技能（${W.skills} 分）、领域（${W.domains}）、参与方式（${W.formats}）、经验（${W.level}）、时间（${W.commitment}）、期望回报（${W.credit}），以及你描述中的特征词（${W.words}）。`),
            detailZh: `每个社区逐项与你的资料比较：你的技能与它列出的技能（${W.skills} 分）、领域（${W.domains}）、参与方式（${W.formats}）、经验（${W.level}）、时间（${W.commitment}）、期望回报（${W.credit}），以及你描述中的特征词（${W.words}）。` },
          { title: "Points per part", zh: "逐项计分", sub: "shown as bars", detail: T("Every bar in the results shows the points one part earned out of its weight, e.g. skills 26/40. The hover on a result shows the full sum.", "结果中的每条 bar 显示该项得分/权重，例如技能 26/40。悬停可看到完整求和。"),
            detailZh: "结果中的每条 bar 显示该项得分/权重，例如技能 26/40。悬停可看到完整求和。" },
          { title: "Scale to 100", zh: "换算成百分制", sub: "earned ÷ possible", detail: T("Score = points earned ÷ points possible × 100, so 100 means everything you asked for is there — not that the community is perfect for everyone.", "分数 = 得分 ÷ 满分 × 100。100 分表示你提出的条件它全部满足，而不是它对所有人都是最好的。"),
            detailZh: "分数 = 得分 ÷ 满分 × 100。100 分表示你提出的条件它全部满足，而不是它对所有人都是最好的。" },
          { title: "Ranked list", zh: "排序输出", sub: "best first", detail: T("Communities that meet every wish you picked (what you want back, how you want to take part) come first, best score first; the rest follow under a divider. A closed or non-accepting one is only left out when you ask for that.", "满足你所选全部要求（希望的回报、参与方式）的社区排在最前，按分数从高到低；其余的排在分隔线下方。只有你要求时，已结束或暂不接受的社区才会被排除。"),
            detailZh: "满足你所选全部要求（希望的回报、参与方式）的社区排在最前，按分数从高到低；其余的排在分隔线下方。只有你要求时，已结束或暂不接受的社区才会被排除。" },
        ] });
        return; }
      const wishes = [P.wants.length ? T("what you want back", "你希望的回报") : "", P.formats.length ? T("how you want to take part", "你想要的参与方式") : ""].filter(Boolean).join(T(" and ", "和"));
      const nMeet = ranked.filter((x) => x.r.meets).length, top = ranked.slice(0, 15);
      const missLine = (r) => r.missed.map((k) => (k === "credit" ? T("not the credit you want", "不提供你想要的回报") : T("not a format you picked", "不是你选的参与方式"))).join(" · ");
      const divider = (i) => wishes && nMeet && i === nMeet ? `<div class="mdiv"><b>${T("These miss something you asked for", "以下结果缺少你要求的某一项")}</b><span>${T(`Ranked below every community that offers ${wishes}, whatever their score.`, `无论分数多高，都排在提供${wishes}的社区之后。`)}</span></div>` : "";
      const head = wishes ? `<div class="mhead">${nMeet ? T(`<b>${nMeet}</b> ${nMeet === 1 ? "community offers" : "communities offer"} ${wishes}; they come first.`, `<b>${nMeet}</b> 个社区提供${wishes}，排在最前。`) : T(`No community here offers ${wishes}; the closest come first.`, `这里没有社区提供${wishes}，按接近程度排序。`)}</div>` : "";
      $("#results").innerHTML = head + top.map(({ c, r }, i) => divider(i) + `<div class="panel res${wishes && !r.meets ? " miss" : ""}" data-open="${c.id}">
        <div class="sc">${r.score}<small>/ 100</small></div>
        <div><div class="nm">${esc(c.name)}</div>${c.org !== c.name ? `<div class="rorg">${esc(c.org)}</div>` : ""}${wishes && !r.meets ? `<div class="rmiss">${esc(missLine(r))}</div>` : ""}
          ${(() => { const one = (p) => `${esc(whyZh(p.why))}${p.hit && p.hit.length && p.key !== "credit" ? ` (${esc(p.hit.map((k) => (p.key === "skills" || p.key === "domains" ? L(p.key, k) : p.key === "formats" ? L("format", k) : k)).join(", "))})` : ""}`;
            const yes = r.parts.filter((p) => p.got > 0), no = r.parts.filter((p) => p.got === 0);
            return `${yes.length ? `<div class="why"><b>${T("Fits", "符合")}</b>${yes.map(one).join(" · ")}</div>` : ""}${no.length ? `<div class="why miss"><b>${T("Not a fit", "不符合")}</b>${no.map(one).join(" · ")}</div>` : ""}`; })()}
          <div class="tags" style="display:flex;gap:5px;flex-wrap:wrap;margin-top:6px;align-items:center">${statusTag(c.status)}${nextCall(c) ? `<span class="tag due-${soon(nextCall(c)) ? "soon" : "later"}">${esc(shortDue(nextCall(c)))}</span>` : ""}${c.credit.map(creditTag).join("")}${starBtn(c.id)}</div></div>
        <div class="parts">${r.parts.map((p) => `<div class="part" title="${Math.round(p.got)} of ${p.weight} points"><span>${PART[p.key]}</span><span class="track"><span class="fill" data-p="${(p.got / p.weight) * 100}"></span></span><span class="v">${Math.round(p.got)}/${p.weight}</span></div>`).join("")}</div>
      </div>`).join("") + (ranked.length > 15 ? `<p class="hidden-note">${T(`${ranked.length - 15} lower matches not shown`, `另有 ${ranked.length - 15} 个较低的匹配未显示`)}</p>` : "");
      requestAnimationFrame(() => $$("#results .fill").forEach((f) => (f.style.clipPath = `inset(0 ${100 - +f.dataset.p}% 0 0 round 3px)`)));
      $$("#results [data-open]").forEach((d) => d.addEventListener("pointermove", (e) => {
        const { r } = ranked.find((x) => x.c.id === d.dataset.open);
        showTip(`<b>${r.score} = ${Math.round(r.earned)} ${T("of", "/")} ${r.possible} ${T("points", "分")} × 100 / ${r.possible}</b><br>${r.parts.map((p) => `${PART[p.key]}: ${Math.round(p.got)} / ${p.weight}`).join("<br>")}<br><span class="muted">${T("Click to open", "点击查看")}</span>`, e);
      }));
      $$("#results [data-open]").forEach((d) => { d.onpointerleave = hideTip; d.onclick = () => openDrawer(d.dataset.open); });
    },
  };

  /* the matcher's reasons are written in English; these are their Chinese forms */
  function whyZh(w) {
    if (lang !== "zh") return w;
    const m = w.match(/^(\d+) of (\d+) (skills|topics) match$/);
    if (m) return `${m[3] === "skills" ? "技能" : "领域"}匹配 ${m[1]} / ${m[2]}`;
    return ({ "your experience is enough": "你的经验足够", "asks for one level more experience": "要求高一级的经验", "asks for expert knowledge": "要求专家级知识",
      "fits your time": "符合你的时间", "needs more time than you have": "需要的时间比你多", "offers the credit you want": "提供你想要的回报",
      "does not offer the credit you want": "不提供你想要的回报", "mentions words you wrote": "提到了你写的词", "takes part the way you want": "参与方式符合你的选择", "not a format you picked": "不是你选的参与方式", "none of your specific words": "没有提到你写的具体词" })[w] || w;
  }

  /* ---------------- List a community (organizers) ---------------- */
  pages.organizers = {
    render(el) {
      const V = Store.vocab;
      const hp = parseHash().params, fix = hp.get("fix"); let base = fix ? Store.byId.get(fix) : null;
      if (!base && hp.get("lead")) { const l = Store.leads.leads.find((x) => x.url === hp.get("lead"));
        if (l) base = { name: l.title.replace(/^[^/]+\/[^:]+:\s*/, ""), org: "", summary: "", contribute: [], credit: [], skills: [], domains: [], channels: [{ url: l.url, label: l.source }], _lead: true }; }
      const opt = (g, keys, sel) => keys.map((k) => `<option value="${k}" ${k === sel ? "selected" : ""}>${esc(L(g, k))}</option>`).join("");
      const TERM = { formats: "format", builds: "builds", credit: "credit" };
      const chips = (name, keys, sel, lab) => `<div class="chips" data-fc="${name}">${keys.map((k) => `<button type="button" class="chip${sel.includes(k) ? " on" : ""}" data-k="${esc(k)}"${TERM[name] ? ` data-term="${TERM[name]}:${esc(k)}"` : ""}>${name === "formats" ? ico("f_" + k, 12) : ""}${esc(lab(k))}</button>`).join("")}</div>`;
      const v = (k, d = "") => esc(base ? base[k] ?? d : d);
      const api = [["GET", "/v1/communities", T("List and filter communities", "列出并筛选社区"), T("public", "公开")], ["GET", "/v1/communities/{id}", T("One community", "单个社区"), T("public", "公开")],
        ["GET", "/v1/calls", T("Calls, open first", "征集列表，开放的在前"), T("public", "公开")], ["POST", "/v1/match", T("Rank communities for a profile (same rules as Find a match)", "按资料排序社区（与匹配页规则相同）"), T("public", "公开")],
        ["POST", "/v1/submissions", T("Submit or correct a listing; reviewed before it goes live", "提交或更正条目；审核后上线"), T("organizer key", "组织者密钥")],
        ["GET", "/v1/partners/contributors", T("Search contributors who opted in", "搜索主动公开资料的贡献者"), T("partner key, paid", "合作方密钥，付费")]];
      const SUBMIT = { repo: Store.meta.submit_repo || "", email: Store.meta.submit_email || "" };
      el.innerHTML = `<div class="crumbs">${T("For organizers", "组织者")} / ${T("List a community", "提交社区")}</div>
        <h1>${base && !base._lead ? T(`Suggest a correction to ${base.name}`, `更正：${base.name}`) : base ? T("List a community from a lead", "根据线索提交社区") : T("List your community or call", "提交你的社区或征集")}</h1>
        <p class="lede">${SUBMIT.repo || SUBMIT.email ? T("Fill in the form and send it. A maintainer checks every listing against its official page before it goes live. The fields are the same ones the site uses for filtering and matching.", "填写表单并提交。维护者会先对照官方页面核实，再上线。这些字段就是网站用于筛选和匹配的字段。")
          : T("Fill in the form and download the entry as JSON. Submissions are not sent anywhere yet: send the file to the maintainers or open a pull request that adds it to data/communities.json. The fields are the same ones the site uses for filtering and matching.",
          "填写表单并下载 JSON 条目。目前提交不会自动发送：请把文件发给维护者，或提交 pull request 加入 data/communities.json。这些字段就是网站用于筛选和匹配的字段。")}</p><div class="fresh"></div>
        <div class="two">
          ${panel("p-form", "plus", T("Entry", "条目"), T("fields marked * are required", "带 * 为必填"), `<form id="oform" autocomplete="off">
            <div class="field"><label>${T("Name", "名称")} <span class="req">*</span></label><input name="name" value="${v("name")}"></div>
            <div class="field"><label>${T("Run by", "主办方")} <span class="req">*</span></label><input name="org" value="${v("org")}"></div>
            <div class="field wide"><label>${T("How people take part", "参与方式")} <span class="req">*</span></label>${chips("formats", Object.keys(V.format), base ? base.formats || [] : [], (k) => L("format", k))}<span class="hint">${T("Pick the main one first. Hover a choice to see what it means.", "先选最主要的一项。")}</span></div>
            <div class="field wide"><label>${T("The work becomes", "成果是")}</label>${chips("builds", Object.keys(V.builds), base ? base.builds || [] : [], (k) => L("builds", k))}</div>
            <div class="field"><label>${T("Status", "状态")}</label><select name="status">${opt("status", STATUS_ORDER, base ? base.status : "open")}</select></div>
            <div class="field"><label>${T("Started", "开始日期")}</label><input name="started" placeholder="2026-03" value="${v("started")}"><span class="hint">YYYY, YYYY-MM ${T("or", "或")} YYYY-MM-DD</span></div>
            <div class="field wide"><label>${T("Short description", "简介")} <span class="req">*</span></label><textarea name="summary" maxlength="400">${v("summary")}</textarea><span class="hint">${T("Two sentences: what it builds and who contributes. Up to 400 characters.", "两句话：做什么、谁来贡献。最多 400 字符。")}</span></div>
            <div class="field wide"><label>${T("How to contribute", "如何参与")} <span class="req">*</span></label><textarea name="contribute">${esc(base ? base.contribute.join("\n") : "")}</textarea><span class="hint">${T("One step per line, in order.", "每行一步，按顺序。")}</span></div>
            <div class="field wide"><label>${T("What contributors get", "贡献者回报")}</label>${chips("credit", Object.keys(V.credit), base ? base.credit : [], (k) => L("credit", k))}</div>
            <div class="field wide"><label>${T("Credit details", "回报说明")}</label><input name="credit_note" value="${v("credit_note")}"></div>
            <div class="field"><label>${T("Experience needed", "经验要求")}</label><select name="level">${opt("level", Object.keys(V.level), base && base.level)}</select></div>
            <div class="field"><label>${T("Time asked", "时间投入")}</label><select name="commitment">${opt("commitment", Object.keys(V.commitment), base && base.commitment)}</select></div>
            <div class="field wide"><label>${T("Skills needed", "所需技能")}</label>${chips("skills", V.skills, base ? base.skills : [], (k) => L("skills", k))}</div>
            <div class="field wide"><label>${T("Topics", "领域")}</label>${chips("domains", V.domains, base ? base.domains : [], (k) => L("domains", k))}</div>
            ${V.regions ? `<div class="field wide"><label>${T("Who can take part from where", "面向哪些地区")}</label>${chips("regions", Object.keys(V.regions), base ? base.regions || [] : ["Global"], (k) => L("regions", k))}</div>` : ""}
            <div class="field wide"><label>${T("Who can join", "参与条件")}</label><input name="eligibility" placeholder="${T("e.g. University students 18+, anywhere", "例如：18 岁以上在校大学生，不限地区")}" value="${v("eligibility")}"></div>
            <div class="field wide"><label>${T("Other names people search for", "其他常用名称")}</label><input name="aliases" placeholder="${T("Acronyms, Chinese name … separated by commas", "缩写、中文名……用逗号分隔")}" value="${esc(base && base.aliases ? base.aliases.join(", ") : "")}"></div>
            <div class="field"><label>${T("Main link", "主链接")} <span class="req">*</span></label><input name="url" placeholder="https://" value="${esc(base ? base.channels[0].url : "")}"></div>
            <div class="field wide"><label>${T("Other channels", "其他渠道")}</label><textarea name="channels" placeholder="Discord | https://discord.gg/…">${esc(base ? base.channels.slice(1).map((k) => `${k.label} | ${k.url}`).join("\n") : "")}</textarea><span class="hint">${T("One per line: label | link", "每行一个：名称 | 链接")}</span></div>
            <div class="field"><label>${T("Call title", "征集标题")}</label><input name="call_title" placeholder="${T("e.g. Tasks for version 2", "例如：第二版任务征集")}"></div>
            <div class="field"><label>${T("Call deadline", "征集截止日期")}</label><input name="call_closes" type="date"><span class="hint">${T("Leave empty for a rolling call.", "常年开放请留空。")}</span></div>
            <div class="btns">${SUBMIT.repo ? `<button type="button" class="btn primary" id="oissue">${T("Send as a GitHub issue", "作为 GitHub issue 提交")}</button>` : ""}${SUBMIT.email ? `<button type="button" class="btn${SUBMIT.repo ? "" : " primary"}" id="omail">${T("Send by email", "通过邮件发送")}</button>` : ""}
              ${window.Auth && Auth.user ? `<button type="button" class="btn" id="osave">${T("Save to my events", "保存到我的活动")}</button>` : ""}<button type="button" class="btn" id="odl">${T("Download JSON", "下载 JSON")}</button><button type="button" class="btn" id="ocopy">${T("Copy JSON", "复制 JSON")}</button></div>
          </form>`, { max: false })}
          <div class="stack">
            ${panel("p-json", "list", T("Entry as JSON", "JSON 条目"), T("updates as you type", "随输入更新"), `<pre class="json" id="ojson"></pre>`, { max: false })}
            ${panel("p-plan", "info", T("Planned for organizers and partners", "为组织者和合作方规划的功能"), T("not built yet", "尚未实现"), `<div class="plan">
              <div class="it"><b>${T("Verified listing", "认证条目")}</b>${T("Organizers confirm their entry; it shows as checked and stays up to date through the submissions API.", "组织者确认条目，显示为已核实，并通过提交 API 保持更新。")}</div>
              <div class="it"><b>${T("Call alerts", "征集提醒")}</b>${T("Contributors follow topics and get told when a matching call opens.", "贡献者关注领域，有匹配征集开放时收到通知。")}</div>
              <div class="it"><b>${T("Contributor pipeline", "贡献者渠道")}</b>${T("Organizers receive applications with the matching profile attached, instead of a cold form.", "组织者收到附带匹配资料的申请，而不是空白表单。")}</div>
              <div class="it"><b>${T("Expert search for partners (paid)", "合作方专家搜索（付费）")}</b>${T("Labs and companies search contributors who opted in, by skill and track record. Contact details are shared only when the contributor accepts.", "实验室和公司按技能和贡献记录搜索主动公开资料的贡献者。只有贡献者同意后才会共享联系方式。")}</div>
            </div>`, { max: false })}
            ${panel("p-api", "table", T("Planned API", "规划中的 API"), "api/openapi.yaml", `<div id="oapi"></div>
              <p class="muted" style="font-size:12.5px;margin:10px 0 0">${T("Data shape: schema/community.schema.json. The site loads data only in js/store.js, so moving to the API changes one file.", "数据结构见 schema/community.schema.json。网站只在 js/store.js 中加载数据，换成 API 只需改这一个文件。")}</p>`, { max: false })}
          </div>
        </div>`;
      DataTable($("#oapi", el), { id: "org_api", name: "planned-api", mode: "compact", per: "all", shrink: true, t: T, showTip, hideTip,
        rows: api.map(([m, path, desc, access]) => ({ m, path, desc, access })),
        cols: [
          { k: "m", label: T("Method", "方法"), w: 68, mono: true },
          { k: "path", label: T("Endpoint", "路径"), w: 180, mono: true },
          { k: "desc", label: T("What it does", "用途"), wrap: true },
          { k: "access", label: T("Access", "权限"), w: 110 },
        ] });
      const form = $("#oform", el);
      $$("[data-fc]", form).forEach((g) => (g.onclick = (e) => { const b = e.target.closest(".chip"); if (b) { b.classList.toggle("on"); this.preview(); } }));
      form.oninput = () => this.preview();
      if ($("#osave", el)) $("#osave", el).onclick = async () => { if (!this.check()) return; const ev = { ...this.entry(), saved: new Date().toISOString().slice(0, 10) };
        await Auth.update((u) => { if (u.role !== "organizer") u.role = "organizer"; u.events = u.events.filter((x) => x.id !== ev.id); u.events.push(ev); }); toast(T("Saved to your events (Account page)", "已保存到你的活动（账号页）")); };
      $("#odl", el).onclick = () => { const d = this.entry(); if (!this.check()) return; download(`${d.id || "community"}.json`, JSON.stringify(d, null, 2)); toast(T("Entry downloaded", "已下载条目")); };
      const body = () => `${base && !base._lead ? `Correction to ${base.id}` : "New listing"}\n\n\`\`\`json\n${JSON.stringify(this.entry(), null, 2)}\n\`\`\`\n`;
      const title = () => `${base && !base._lead ? "Correction" : "Listing"}: ${this.entry().name || "community"}`;
      if ($("#oissue", el)) $("#oissue", el).onclick = () => { if (!this.check()) return; window.open(`https://github.com/${SUBMIT.repo}/issues/new?title=${encodeURIComponent(title())}&labels=listing&body=${encodeURIComponent(body().slice(0, 6000))}`, "_blank", "noopener"); };
      if ($("#omail", el)) $("#omail", el).onclick = () => { if (!this.check()) return; location.href = `mailto:${SUBMIT.email}?subject=${encodeURIComponent(title())}&body=${encodeURIComponent(body().slice(0, 1800))}`; };
      $("#ocopy", el).onclick = async (e) => { if (!this.check()) return; try { await navigator.clipboard.writeText(JSON.stringify(this.entry(), null, 2)); flashCopied(e.currentTarget); } catch { toast(T("Copy was blocked by the browser", "浏览器阻止了复制")); } };
      this.preview();
    },
    entry() {
      const f = $("#oform"), val = (n) => (f.elements[n].value || "").trim(), on = (n) => $$(`[data-fc="${n}"] .chip.on`, f).map((b) => b.dataset.k);
      const id = val("name").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
      const channels = [{ kind: "website", label: val("name") || "Website", url: val("url") }].concat(val("channels").split("\n").map((l) => l.split("|").map((s) => s.trim())).filter((p) => p[1])
        .map(([label, url]) => ({ kind: /github/.test(url) ? "github" : /discord/.test(url) ? "discord" : /arxiv|doi/.test(url) ? "paper" : "website", label, url })));
      const calls = val("call_title") ? [{ title: val("call_title"), format: on("formats")[0] || "task_call", opens: null, closes: val("call_closes") || null, url: val("url"), note: "" }] : [];
      return { id, name: val("name"), org: val("org"), formats: on("formats"), builds: on("builds"), status: val("status"), started: val("started") || null, ended: null, summary: val("summary"),
        contribute: val("contribute").split("\n").map((s) => s.trim()).filter(Boolean), asks: [], credit: on("credit"), credit_note: val("credit_note"), level: val("level"), commitment: val("commitment"),
        skills: on("skills"), domains: on("domains"), regions: on("regions"), ...(val("eligibility") ? { eligibility: val("eligibility") } : {}),
        ...(val("aliases") ? { aliases: val("aliases").split(/[,，]/).map((x) => x.trim()).filter(Boolean) } : {}), channels, events: [], calls, verify: "unchecked", checked: new Date().toISOString().slice(0, 10) };
    },
    check() {
      const f = $("#oform"); let ok = true;
      ["name", "org", "summary", "contribute", "url"].forEach((n) => { const bad = !f.elements[n].value.trim() || (n === "url" && !/^https:\/\//.test(f.elements[n].value.trim()));
        f.elements[n].closest(".field").classList.toggle("bad", bad); if (bad) ok = false; });
      if (!ok) toast(T("Fill in the required fields (the link must start with https://)", "请填写必填项（链接需以 https:// 开头）"));
      return ok;
    },
    preview() { $("#ojson").textContent = JSON.stringify(this.entry(), null, 2); },
  };
  function download(name, text, type = "application/json") { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); }

  /* ---------------- New leads (from scripts/discover.py) ---------------- */
  const dismissed = () => new Set(ls.get("leads.dismissed", []));
  pages.leads = {
    showDismissed: false,
    render(el) {
      const L0 = Store.leads, W0 = Store.watch, gone = dismissed();
      const run = L0.runs[0], wrun = (W0.runs || [])[0];
      const fresh = (l) => !l.state || l.state === "new";
      const leads = L0.leads.filter((l) => fresh(l) && (this.showDismissed || !gone.has(l.url)));
      const reviewed = L0.leads.filter((l) => !fresh(l));
      const bySrc = {}; L0.leads.forEach((l) => (bySrc[l.source] = (bySrc[l.source] || 0) + 1));
      const changes = (W0.changes || []).slice(0, 40);
      const leadCard = (l) => `<div class="panel call${gone.has(l.url) ? " dim" : ""}" data-lead="${esc(l.url)}"><div class="top"><span class="tag st-check">${T("Not checked", "未核实")}</span><span class="who">${esc(l.source)} · ${esc(fmtDate(l.date))}</span><span class="due" title="${T("Score: sum of the signal words found", "分数：命中信号词的权重之和")}">${T("score", "分数")} ${l.score}</span></div>
        <h3>${esc(l.title)}</h3>${l.text ? `<p>${esc(l.text.slice(0, 220))}${l.text.length > 220 ? "…" : ""}</p>` : ""}
        <div class="row">${(l.signals || []).map((w) => `<span class="tag">${esc(w)}</span>`).join("")}</div>
        <div class="acts"><a href="${esc(l.url)}" target="_blank" rel="noopener">${T("Open", "打开")} ↗</a><a href="#/organizers?lead=${encodeURIComponent(l.url)}">${T("List it", "提交为社区")}</a>
          <a href="javascript:void 0" class="js-dismiss">${gone.has(l.url) ? T("Restore", "恢复") : T("Not relevant", "不相关")}</a></div></div>`;
      el.innerHTML = `<div class="crumbs">${T("Explore", "浏览")} / ${T("Candidates", "待核实候选")}</div>
        <h1>${T("Unchecked candidates", "待核实候选")}</h1>
        <p class="lede">${T("Possible new communities and calls, found automatically on arXiv, GitHub and Hugging Face by scripts/discover.py. None of these has been checked: open each one, and if it really invites outside contributors, list it. Higher scores mean more signal words such as \"call for contributions\", \"co-author\", \"bounty\" or \"Last Exam\".",
          "由 scripts/discover.py 在 arXiv、GitHub 和 Hugging Face 上自动找到的可能的新社区和征集。这些都未经核实：请逐个打开，确认确实邀请外部贡献后再提交。分数越高，表示命中的信号词越多，例如 \"call for contributions\"、\"co-author\"、\"bounty\" 或 \"Last Exam\"。")}</p>
        <div class="fresh">${run ? `<span>${T("Last search", "上次搜索")} <b>${esc(run.at.slice(0, 16).replace("T", " "))} UTC</b></span><span><b>${run.results}</b> ${T("results", "条结果")} · <b>${run.new_leads}</b> ${T("new", "条新候选")}</span>` : `<span>${T("No search has run yet. Run python3 scripts/discover.py discover", "尚未运行搜索。请运行 python3 scripts/discover.py discover")}</span>`}
          ${Object.entries(bySrc).map(([k, v]) => `<span>${esc(k)} <b>${v}</b></span>`).join("")}
          ${gone.size ? `<span><button class="linkbtn" id="showDis">${this.showDismissed ? T("Hide the ones marked not relevant", "隐藏标为不相关的") : T(`Show ${gone.size} marked not relevant`, `显示 ${gone.size} 条标为不相关的`)}</button></span>` : ""}</div>
        <h2>${T("Changes to listed communities", "已收录社区的变化")}<span class="n">${changes.length}</span></h2>
        ${changes.length ? `<div class="panel" style="padding:10px 14px"><div id="lchanges"></div></div>`
          : `<div class="empty"><b>${wrun ? T("No changes since the last check", "上次检查以来没有变化") : T("Pages have not been checked yet", "尚未检查页面")}</b>${T("Run python3 scripts/discover.py watch to re-check every listed page and repository; changed deadlines, new 'help wanted' issues and dead links appear here.", "运行 python3 scripts/discover.py watch 重新检查所有已收录页面和仓库；截止日期变化、新的 help wanted issue 和失效链接会显示在这里。")}</div>`}
        <h2>${T("Possible new communities", "可能的新社区")}<span class="n">${leads.length}</span></h2>
        ${leads.length ? `<div class="calls">${leads.map(leadCard).join("")}</div>` : `<div class="empty"><b>${T("No open candidates", "没有待处理的候选")}</b>${T("New ones appear after the next search.", "下次搜索后会出现新的候选。")}</div>`}
        ${reviewed.length ? `<details class="csec"><summary><h2>${T("Already reviewed", "已审核")}<span class="n">${reviewed.length}</span></h2></summary><div class="panel" style="padding:10px 14px"><div id="lrev"></div></div></details>` : ""}`;
      if (changes.length) {
        DataTable($("#lchanges", el), { id: "watch_changes", name: "community-changes", mode: "compact", per: "all", shrink: true, t: T, showTip, hideTip,
          rows: changes.map((ch) => ({ id: ch.id, name: (Store.byId.get(ch.id) || { name: ch.id }).name, kind: ch.kind, detail: ch.detail, found: (ch.found || "").slice(0, 10) })),
          onOpen: (r) => Store.byId.has(r.id) && openDrawer(r.id),
          cols: [
            { k: "name", label: T("Community", "社区"), w: 200 },
            { k: "kind", label: T("Change", "变化"), w: 120 },
            { k: "detail", label: T("Detail", "详情"), wrap: true },
            { k: "found", label: T("Found", "发现日期"), w: 100, mono: true },
          ] });
      }
      if (reviewed.length) {
        DataTable($("#lrev", el), { id: "reviewed_candidates", name: "reviewed-candidates", mode: "compact", per: "all", shrink: true, t: T, showTip, hideTip,
          rows: reviewed.map((l) => ({ state: l.state, title: l.title, url: l.url, reason: l.reason || "" })),
          cols: [
            { k: "state", label: T("Decision", "结果"), w: 100, fmt: (v) => v === "listed" ? `<span class="tag st-open">${T("Listed", "已收录")}</span>` : `<span class="tag st-closed">${T("Not listed", "未收录")}</span>`, text: (v) => v === "listed" ? T("Listed", "已收录") : T("Not listed", "未收录") },
            { k: "title", label: T("Candidate", "候选"), wrap: true, fmt: (v, r) => `<a href="${esc(r.url)}" target="_blank" rel="noopener">${esc(v)}</a>`, text: (v) => v },
            { k: "reason", label: T("Reason", "理由"), wrap: true },
          ] });
      }
      el.onclick = (e) => {
        const d = e.target.closest(".js-dismiss"); if (d) { e.preventDefault(); const u = d.closest("[data-lead]").dataset.lead, s2 = dismissed(); s2.has(u) ? s2.delete(u) : s2.add(u); ls.set("leads.dismissed", [...s2]); this.render(el); buildNav(); }
        if (e.target.id === "showDis") { this.showDismissed = !this.showDismissed; this.render(el); }
      };
    },
  };

  /* ---------------- About ---------------- */
  pages.about = {
    render(el) {
      const cnt = (f) => Store.all.filter(f).length;
      const regionLine = (lg) => Object.keys(Store.vocab.regions || {}).filter((r) => r !== "Global").map((r) => `${lg === "zh" ? Store.label("regions", r).zh : r} ${cnt((c) => (c.regions || []).includes(r))}`).join(lg === "zh" ? "，" : ", ");
      const kpi = (n, l, b, go) => `<div class="panel kpi" data-go="${go}"><div class="big">${n}</div><div class="l">${l}</div><div class="b">${b}</div></div>`;
      const gl = (g) => Object.keys(Store.vocab[g]).map((k) => `<dt>${esc(L(g, k))}</dt><dd>${esc(hint(g, k) || L("commitment", k))}</dd>`).join("");
      el.innerHTML = `<div class="crumbs">${T("About", "关于")}</div><h1>${T("Sources, terms and limits", "来源、术语与局限")}</h1>
        <p class="lede">${T("How this list is made, how much of it has been checked, and what each label means.", "这份列表如何整理、核实了多少，以及各标签的含义。")}</p><div class="fresh"><span>${T("Entries checked up to", "条目核实至")} ${esc(fmtDate(Store.meta.updated))}</span><span>${T("Schema", "Schema")} ${esc(Store.meta.schema_version)}</span></div>
        <div class="kpis">
          ${kpi(Store.all.length, T("communities listed", "个社区"), T("every format", "全部参与方式"), "")}
          ${kpi(cnt((c) => c._accepting), T("accepting now", "正在接受贡献"), T(`of ${Store.all.length}`, `共 ${Store.all.length}`), "st=open,rolling")}
          ${kpi(cnt((c) => c.verify === "checked"), T("checked on the date shown", "已核实"), T(`of ${Store.all.length}`, `共 ${Store.all.length}`), "vf=checked")}
          ${kpi(cnt((c) => c.verify === "secondary"), T("from a secondary source", "来自二手来源"), T(`of ${Store.all.length}`, `共 ${Store.all.length}`), "vf=secondary")}
          ${kpi(cnt((c) => c.verify === "unchecked"), T("not re-checked", "未复核"), T(`of ${Store.all.length}`, `共 ${Store.all.length}`), "vf=unchecked")}
          ${kpi(cnt((c) => !c._startKnown), T("without a start date", "缺少开始日期"), T("shown as pale bars on the Timeline", "在时间线上显示为浅色条"), "@timeline")}
        </div>
        <h2 id="formats">${T("How the formats differ", "各种参与方式的区别")}</h2>
        <p class="sublede">${T("Every entry and every call has one of these formats. They differ in who can join, how long it takes and what you usually get. Counts open those rows on the Opportunities page.", "每个条目和每个征集都属于其中一种方式。它们在谁能参加、需要多久、通常得到什么上有所不同。点击数字可在参与机会页打开对应的行。")}</p>
        <div class="panel fmx" style="padding:10px 14px"><div id="fmxTbl"></div></div>
        <div class="panel chart" id="flow" style="margin-top:14px"><header>${ico("match", 15)}<h3>${T("What each format gives back", "每种方式的回报")}</h3><span class="sub">${T("open today · line width = number of opportunities", "今天开放 · 线宽 = 机会数量")}</span><span class="tools"><button class="ibtn" id="flowDl" title="${T("Download chart (SVG)", "下载图表（SVG）")}" aria-label="${T("Download SVG", "下载 SVG")}">${ico("dl", 14)}</button></span></header><div class="body" id="flowb"></div></div>
        <h2>${T("How a status is worked out", "状态如何得出")}</h2>
        <p class="sublede">${T("Each entry stores what was true on the day it was checked. Dated calls then move the status on by themselves, so an expired call never shows as open. The rules run in this order; the first that applies decides.", "每个条目保存的是核实当天的状态。之后由带日期的征集自动更新状态，所以过期的征集不会显示为开放。规则按以下顺序执行，第一条适用的规则决定结果。")}</p>
        <div class="panel ladder" id="ladBox">
          <div class="lad-head"><label class="sortsel">${T("Trace one community", "查看某个社区的判定过程")} <select id="ladPick"><option value="">${T("All communities (counts)", "全部社区（按规则统计）")}</option>
            ${[...Store.all].sort((a, b) => a.name.localeCompare(b.name)).map((c) => `<option value="${c.id}">${esc(c.name)} (${esc(L("status", c.status))})</option>`).join("")}</select></label><span class="lad-why" id="ladWhy"></span></div>
          ${[[1, T("A dated call is open today", "今天有一个限期征集正在开放"), "open"], [2, T("Stored as rolling, by invitation or unclear: keep it. A call that is not confirmed makes it unclear", "保存为常年开放、仅限邀请或待确认：保持不变。征集未确认时标为待确认"), ""], [3, T("A call opens later", "有征集稍后开放"), "upcoming"], [4, T("A call is open with no deadline", "有无截止日期的征集正在开放"), "open"], [5, T("The last call closed and the program runs in rounds", "最后一个征集已截止，且项目按轮次举办"), "between"], [6, T("Otherwise", "其他情况"), "closed"]].map(([i, t, st]) => { const n = cnt((c) => c._rule === i), mx = Store.all.length, pct = Math.max(2, (n / mx) * 100);
          return `<div class="lr" data-rule="${i}"><span class="li">${i}</span><span class="lt">${t}</span><span class="lres">${st ? statusTag(st) : `<span class="muted">${T("stored status", "保存的状态")}</span>`}</span><span class="lbar"><i style="clip-path:inset(0 ${(100 - pct).toFixed(1)}% 0 0 round 3px)"></i></span><a class="ln tnum" href="#/directory?st=${st || "rolling,invite,check"}" title="${T("Open these in Communities (filtered by the resulting status)", "在社区页打开（按结果状态筛选）")}">${n}</a></div>`; }).join("")}</div>
        <h2>${T("How the list is made", "列表如何整理")}</h2>
        <div class="panel" style="padding:16px 18px 12px" id="pipeflow"></div>
        <div class="prose" style="margin-top:14px"><p>${T("Each entry was written from the project's own pages, papers and announcements. Every entry says how it was checked: confirmed on an official page on the date shown, taken from a news or aggregator page, or written from papers and pages without a fresh check. Dates and money amounts change often, so open the call page before you plan around a deadline.",
          "每个条目都根据项目自己的页面、论文和公告整理。每条都注明核实方式：在所示日期对照官方页面确认、来自新闻或汇总页面，或根据论文和页面整理但未重新核实。日期和金额经常变化，安排时间前请先打开征集页面确认。")}</p>
          <p>${T("A community is listed when people outside the organising team can contribute work to it: questions, tasks, data, recordings, code, environments or research time. Closed efforts stay on the list because their papers show how credit was handled and their teams often run another round.",
          "只要组织团队之外的人可以贡献——题目、任务、数据、录音、代码、environment 或研究时间——就会被收录。已结束的项目也保留，因为它们的论文说明了署名方式，团队也常常开始下一轮。")}</p>
          <p>${T(`Known limits: ${Store.all.length} entries, still weighted toward English-language efforts (${regionLine("en")}); ${cnt((c) => c.summary_zh) ? `Chinese summaries (${cnt((c) => c.summary_zh)}) are translations of the English text;` : "community descriptions are in English only;"} ${cnt((c) => c.status === "check") ? `entries marked “Status unclear” (${cnt((c) => c.status === "check")}) could not be confirmed from an official page; ` : `${cnt((c) => c.verify !== "checked")} entries rest on news, aggregators or papers rather than a fresh official-page check; `}the matching score is a simple rule, not a learned model. New candidates found by the automatic search wait on the <a href="#/leads">Candidates page</a> until someone checks them. <a href="#/account">Accounts</a> are a preview kept in this browser; nothing is sent anywhere.`,
          `已知局限：共 ${Store.all.length} 条，仍以英文项目为主（${regionLine("zh")}）；${cnt((c) => c.summary_zh) ? `中文介绍（${cnt((c) => c.summary_zh)} 条）译自英文原文；` : "社区介绍只有英文；"}${cnt((c) => c.status === "check") ? `标为“状态待确认”的 ${cnt((c) => c.status === "check")} 条无法从官方页面确认；` : `有 ${cnt((c) => c.verify !== "checked")} 条来自新闻、汇总网站或论文而非最新官方页面核实；`}匹配分数是简单规则，不是训练出来的模型。自动搜索找到的候选会先放在<a href="#/leads">“待核实候选”页</a>，等待人工核实。<a href="#/account">账号</a>目前是只保存在本浏览器的预览版，不会发送任何数据。`)}</p></div>
        <h2>${T("Where the communities are", "社区分布")}</h2>
        <div class="kpis">${Object.keys(Store.vocab.regions || {}).map((r) => kpi(cnt((c) => (c.regions || ["Global"]).includes(r)), esc(L("regions", r)), r === "Global" ? T("open to anyone online", "任何人可在线参与") : T("focused on this region", "聚焦该地区"), "rg=" + encodeURIComponent(r))).join("")}</div>
        <h2>${T("Terms", "术语")}</h2>
        <div class="panel" style="padding:20px 22px"><dl class="gloss">${gl("status")}</dl><h4 style="margin:22px 0 10px;font-size:11px;letter-spacing:.06em;text-transform:uppercase;color:var(--ink-3)">${T("What you get", "回报")}</h4><dl class="gloss">${gl("credit")}</dl>
          <h4 style="margin:22px 0 10px;font-size:11px;letter-spacing:.06em;text-transform:uppercase;color:var(--ink-3)">${T("How you take part", "参与方式")}</h4><dl class="gloss">${gl("format")}</dl>
          <h4 style="margin:22px 0 10px;font-size:11px;letter-spacing:.06em;text-transform:uppercase;color:var(--ink-3)">${T("The work becomes", "成果是")}</h4><dl class="gloss">${gl("builds")}</dl>
          <h4 style="margin:22px 0 10px;font-size:11px;letter-spacing:.06em;text-transform:uppercase;color:var(--ink-3)">${T("Experience", "经验")}</h4><dl class="gloss">${gl("level")}</dl></div>`;
      const frows = FAMILIES().flatMap((fm) => FORMATS().filter((f) => Store.vocab.format[f].family === fm).map((f) => {
        const v = Store.vocab.format[f], open = Store.opps.filter((x) => x.format === f && (x.state === "open" || x.state === "rolling" || x.state === "anytime")).length;
        return { key: f, name: L("format", f), group: L("family", fm), who: T(...v.who), time: T(...v.time), team: T(...v.team), reward: T(...v.reward), open, comms: cnt((c) => c.formats.includes(f)) };
      }));
      DataTable($("#fmxTbl", el), { id: "about_formats", name: "ai-formats", mode: "compact", per: "all", height: 700, shrink: true, t: T, showTip, hideTip, rows: frows,
        cols: [
          { k: "name", label: T("Format", "参与方式"), w: 198, wrap: true, fmt: (v, r) => `<span class="fcell" data-term="format:${r.key}">${ico("f_" + r.key, 15)}<b>${esc(v)}</b></span>`, text: (v) => v },
          { k: "group", label: T("Group", "分组"), w: 104, wrap: true },
          { k: "who", label: T("Who can take part", "谁能参加"), w: 168, wrap: true },
          { k: "time", label: T("Time", "时间"), w: 120, wrap: true },
          { k: "team", label: T("Team", "团队"), w: 92, wrap: true },
          { k: "reward", label: T("Usual reward", "常见回报"), w: 168, wrap: true },
          { k: "open", label: T("Open now", "正在开放"), r: true, w: 70, fmt: (v, r) => `<a href="#/opps?f=${r.key}">${v}</a>`, text: (v) => String(v) },
          { k: "comms", label: T("Communities", "社区"), r: true, w: 96, fmt: (v, r) => `<a href="#/directory?fm=${r.key}">${v}</a>`, text: (v) => String(v) },
        ] });
      FlowDiagram($("#pipeflow", el), { steps: [
        { title: "Automatic watch", zh: "自动监测", sub: "scripts watch known sources", detail: T("Scripts scan the sources that produced entries before — project pages, call pages and aggregators — plus searches for new efforts. Nothing is published automatically.", "脚本扫描之前产出过条目的来源——项目页面、征集页面和汇总网站——并搜索新的项目。不会自动发布任何内容。"),
          detailZh: "脚本扫描之前产出过条目的来源——项目页面、征集页面和汇总网站——并搜索新的项目。不会自动发布任何内容。" },
        { title: "Candidate found", zh: "发现候选", sub: "lands on Candidates", count: Store.leads.leads.filter((l) => l.state === "new").length, detail: T("A possible new community or call lands on the Candidates page with the evidence the script captured. It is not on the directory yet; the queue is linked below the diagram.", "可能的新社区或征集带着脚本抓到的证据进入“待核实候选”页，此时还不属于社区目录。候选队列的链接在图下方。"),
          detailZh: "可能的新社区或征集带着脚本抓到的证据进入“待核实候选”页，此时还不属于社区目录。候选队列的链接在图下方。" },
        { title: "Human check", zh: "人工核实", sub: "official page or not", detail: T("A person opens the project's own pages and writes the entry from what is there: who can take part, what you get, dates. The entry records how it was checked — official page, secondary source, or unchecked.", "人工打开项目自己的页面，根据页面内容整理条目：谁能参与、有什么回报、日期。条目会记录核实方式——官方页面、二手来源或未复核。"),
          detailZh: "人工打开项目自己的页面，根据页面内容整理条目：谁能参与、有什么回报、日期。条目会记录核实方式——官方页面、二手来源或未复核。" },
        { title: "Listed", zh: "收录", sub: "joins the directory", count: Store.all.length, detail: T("Checked entries join the directory with the date they were checked. Closed efforts stay listed because their papers show how credit was handled.", "核实后的条目带着核实日期进入社区目录。已结束的项目保留，因为它们的论文说明了署名方式。"),
          detailZh: "核实后的条目带着核实日期进入社区目录。已结束的项目保留，因为它们的论文说明了署名方式。" },
        { title: "Dates take over", zh: "日期自动更新", sub: "status moves by itself", detail: T("After that, dated calls move the status on by themselves — the rules in the ladder above run every time the data loads, so an expired call never shows as open.", "之后由带日期的征集自动更新状态——上方阶梯中的规则在每次加载时运行，过期的征集不会显示为开放。"),
          detailZh: "之后由带日期的征集自动更新状态——上方阶梯中的规则在每次加载时运行，过期的征集不会显示为开放。" },
      ] });
      requestAnimationFrame(() => App.formatFlow && App.formatFlow($("#flowb", el)));
      $("#flowDl", el).onclick = () => { const s = $("#flowb svg", el); if (s) { download("formats-to-credits.svg", s.outerHTML, "image/svg+xml"); toast(T("Chart downloaded (SVG)", "已下载图表（SVG）")); } };
      const ladPick = $("#ladPick", el), ladWhy = $("#ladWhy", el);
      ladPick.onchange = () => {
        const c = Store.byId.get(ladPick.value);
        $$(".lr", $("#ladBox", el)).forEach((r) => { const k = +r.dataset.rule; r.classList.toggle("hit", !!c && k === c._rule); r.classList.toggle("after", !!c && k > c._rule); });
        ladWhy.innerHTML = c ? `${T("Decided by rule", "由规则")} ${c._rule} → ${statusTag(c.status)} (${T("stored:", "保存为：")} ${esc(L("status", c._stored))}, ${c.calls.length} ${T(c.calls.length === 1 ? "call" : "calls", "个征集")}) · <a class="js-open" data-id="${c.id}" href="#/directory?c=${c.id}">${T("Open details", "查看详情")}</a>` : "";
      };
      const sec = parseHash().params.get("s"); if (sec) setTimeout(() => { const t = $("#" + sec, el); if (t) t.scrollIntoView({ behavior: "smooth", block: "start" }); }, 200);
      $$(".kpi[data-go]", el).forEach((k) => (k.onclick = () => { const g = k.dataset.go; location.hash = g.startsWith("@") ? `#/${g.slice(1)}` : `#/directory${g ? "?" + g : ""}`; }));
    },
  };

  /* same counting as the Open calls page: live calls plus rolling communities without a rolling call */
  function openCallCount() { return Store.opps.filter((o) => o.state === "open" || o.state === "rolling" || o.state === "anytime").length; }

  /* ================= shell ================= */
  const NAV = [
    { g: ["Start", "开始"], items: [["home", "home", ["Home", "首页"]], ["saved", "star", ["Saved", "收藏"], () => saved.get().size || ""]] },
    { g: ["Explore", "浏览"], items: [["opps", "opps", ["Opportunities", "参与机会"], () => openCallCount()], ["directory", "grid", ["Communities", "社区"], () => Store.all.length],
      ["timeline", "timeline", ["Timeline", "时间线"]], ["table", "table", ["Table", "表格"]]] },
    { g: ["For contributors", "贡献者"], items: [["match", "match", ["Find a match", "匹配"]]] },
    { g: ["For organizers", "组织者"], items: [["organizers", "plus", ["List a community", "提交社区"]]] },
    { g: ["About", "关于"], items: [["about", "info", ["Sources and terms", "来源与术语"]], ["changes", "list", ["What changed", "更新内容"]]] },
  ];
  function buildNav() {
    $("#nav").innerHTML = NAV.map((s) => `<div class="nav-group">${T(...s.g)}</div>` + s.items.map(([k, i, l, n]) =>
      `<a href="#/${k}" data-k="${k}" title="${esc(T(...l.map((x) => (typeof x === "function" ? x() : x))))}">${ico(i, 18)}<span class="lbl">${esc(T(...l.map((x) => (typeof x === "function" ? x() : x))))}</span>${n && n() ? `<span class="n">${n()}</span>` : ""}</a>`).join("")).join("");
    markNav();
  }
  const markNav = () => { const { page } = parseHash(); $$("#nav a").forEach((a) => a.classList.toggle("on", a.dataset.k === page)); };

  let current = null;
  const scrollPos = {};
  function route() {
    if (current) scrollPos[current] = window.scrollY;
    const { page, params } = parseHash();
    const key = pages[page] ? page : "home";
    if (key === "directory" && pages.directory.done) {
      /* coming back with a bare link restores the filters as left; any link with other filters applies them,
         also when it is opened while the directory is already showing (pasted link, Home collection) */
      const qs = stripC(params), last = pages.directory.lastQs || "", c = params.get("c");
      if (!qs && current !== "directory") { if (last) history.replaceState(null, "", `#/directory?${last}${c ? "&c=" + c : ""}`); }
      else if (qs !== last) pages.directory.done = false;
    }
    if (key === "organizers" || key === "leads" || key === "about" || key === "account" || key === "saved" || (key === "match" && params.get("p"))) pages[key].done = false;   // re-read ?fix= and saved items each visit
    $$(".page").forEach((p) => p.classList.toggle("on", p.dataset.page === key));
    const el = $(`.page[data-page="${key}"]`);
    if (!pages[key].done) { pages[key].render(el); pages[key].done = true; }
    else if (pages[key].onShow) pages[key].onShow();
    if (key === "directory") pages.directory.lastQs = stripC(parseHash().params);
    if (current !== key) { const y = scrollPos[key] || 0; requestAnimationFrame(() => scrollTo(0, y)); }
    current = key; markNav(); setTitle(key);
    const c = params.get("c"); if (c && c !== drawerId) openDrawer(c, { push: false });
    else if (!c && drawerId) closeDrawer();   // a link without ?c= (another page, or Back) closes the details panel
  }
  addEventListener("hashchange", route);
  const TITLES = { account: ["Account", "账号"], home: ["Find AI communities to contribute to", "找到可以参与贡献的 AI 社区"], directory: ["Communities", "社区"], opps: ["Opportunities", "参与机会"], timeline: ["Timeline", "时间线"], table: ["Table", "表格"],
    match: ["Find a match", "匹配"], organizers: ["List a community", "提交社区"], leads: ["Candidates", "待核实候选"], about: ["Sources and terms", "来源与术语"], saved: ["Saved", "收藏"], changes: ["What changed", "更新内容"] };
  function setTitle(key) { const c = drawerId && Store.byId.get(drawerId); document.title = `${c ? c.name + " · " : ""}${T(...(TITLES[key] || TITLES.home))} · ${T("AI communities", "AI 社区")}`; }

  function rerenderAll() { applyStatic(); buildNav(); Object.values(pages).forEach((p) => (p.done = false)); const keep = drawerId; route(); if (keep) openDrawer(keep, { push: false }); setLangBtn(); }
  const setLangBtn = () => { $("#lang").textContent = lang === "zh" ? "EN" : "中文"; $("#theme").textContent = root.dataset.theme === "dark" ? T("Light", "浅色") : T("Dark", "深色"); };
  $("#lang").onclick = () => { lang = lang === "zh" ? "en" : "zh"; root.lang = lang; localStorage.setItem("lang", lang); rerenderAll(); };
  $("#theme").onclick = () => { const d = root.dataset.theme !== "dark"; theming(); root.dataset.theme = d ? "dark" : "light"; localStorage.setItem("theme", root.dataset.theme); setLangBtn();
    setTimeout(() => pages.timeline.done && pages.timeline.draw(), 50); };
  function theming() { root.classList.add("theming"); setTimeout(() => root.classList.remove("theming"), 350); }

  /* theme colour picker: hover previews, click keeps */
  const ACCENTS = [["", ["Sky", "天空"]], ["lagoon", ["Lagoon", "湖蓝"]], ["periwinkle", ["Periwinkle", "长春花"]], ["lavender", ["Lavender", "薰衣草"]], ["sakura", ["Sakura", "樱花"]], ["peach", ["Peach", "蜜桃"]]];
  $("#accent").onclick = (e) => {
    e.stopPropagation(); const old = $(".pop.acc"); if (old) return old.remove();
    const cur = root.dataset.accent || "";
    const pop = document.createElement("div"); pop.className = "pop acc";
    pop.innerHTML = `<div class="themes">${ACCENTS.map(([k, n]) => `<button data-a="${k}" class="${k === cur ? "on" : ""}"><span class="c" ${k ? `data-accent="${k}"` : ""}></span>${T(...n)}</button>`).join("")}</div>`;
    document.body.appendChild(pop); const r = e.currentTarget.getBoundingClientRect(); pop.style.left = r.left + "px"; pop.style.bottom = innerHeight - r.top + 10 + "px";
    let kept = cur; const set = (a) => { a ? (root.dataset.accent = a) : delete root.dataset.accent; };
    pop.onmouseover = (ev) => { const b = ev.target.closest("[data-a]"); if (b) set(b.dataset.a); };
    pop.onmouseleave = () => set(kept);
    pop.onclick = (ev) => { const b = ev.target.closest("[data-a]"); if (!b) return; theming(); kept = b.dataset.a; set(kept); localStorage.setItem("accent", kept); pop.remove(); };
    setTimeout(() => document.addEventListener("click", function off(ev) { if (!pop.contains(ev.target)) { pop.remove(); set(kept); document.removeEventListener("click", off); } }), 0);
  };

  /* rail: drag to resize (180–360) using transform during drag for 60 fps, fold to icons ( [ ), both remembered.
     Until the reader folds or unfolds it, the rail starts folded on tablet widths so the page keeps its room. */
  const shell = $("#shell"), tablet = matchMedia("(min-width: 761px) and (max-width: 1099px)");
  let railW = ls.get("rail.w", 232), foldPref = ls.get("rail.folded", null), folded = foldPref == null ? tablet.matches : foldPref;
  tablet.addEventListener("change", () => { if (foldPref == null && folded !== tablet.matches) { folded = tablet.matches; setRail(false); } });
  function setRail(animate) {
    const main = $("#main"), before = main.getBoundingClientRect().left;
    shell.classList.toggle("folded", folded); shell.style.gridTemplateColumns = `${folded ? 56 : railW}px 1fr`;
    if (animate && !$(".panel.max") && !matchMedia("(prefers-reduced-motion: reduce)").matches) { const dx = before - main.getBoundingClientRect().left; main.animate([{ transform: `translateX(${dx}px)` }, { transform: "none" }], { duration: 350, easing: "cubic-bezier(.22,.8,.24,1)" }); }
    $("#fold").title = folded ? T("Unfold the menu ( [ )", "展开菜单（[）") : T("Fold the menu ( [ )", "收起菜单（[）");
    clearTimeout(setRail.t); setRail.t = setTimeout(() => window.dispatchEvent(new Event("resize")), 380);
  }
  $("#fold").onclick = () => { folded = !folded; foldPref = folded; ls.set("rail.folded", folded); setRail(true); };
  const grip = $("#grip");
  grip.onpointerdown = (e) => {
    if (folded) return;
    hideTip(); grip.setPointerCapture(e.pointerId); grip.classList.add("drag");
    const rail = $("#rail"), main = $("#main"), x0 = e.clientX, w0 = railW; let raf = 0, last = e, cur = w0;
    const block = (ev) => ev.preventDefault(); document.addEventListener("selectstart", block);
    grip.onpointermove = (m) => { last = m; if (!raf) raf = requestAnimationFrame(() => { raf = 0; cur = Math.max(180, Math.min(360, Math.round(w0 + last.clientX - x0)));
      rail.style.width = cur + "px"; main.style.transform = `translateX(${cur - w0}px)`; showReadout(`${cur} px`, last); }); };
    const end = () => { grip.onpointermove = null; grip.onpointerup = null; grip.onpointercancel = null; grip.classList.remove("drag");
      document.removeEventListener("selectstart", block); hideReadout();
      rail.style.width = ""; main.style.transform = ""; railW = cur; shell.style.gridTemplateColumns = `${railW}px 1fr`;
      ls.set("rail.w", railW); window.dispatchEvent(new Event("resize")); };
    grip.onpointerup = end; grip.onpointercancel = end;
  };
  grip.ondblclick = () => { railW = 232; ls.set("rail.w", railW); setRail(true); };

  /* shared keymap: ? opens the shortcuts dialog; Esc closes only the topmost thing and ignores ~400 ms after a tour ends */
  let tourEndT = 0;
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && $(".tour-card.in")) tourEndT = performance.now(); }, true);
  const KEYMAP = {
    site: () => [["/ or ⌘K", T("Quick search", "快速搜索")], ["[", T("Fold or unfold the left menu", "收起或展开左侧菜单")],
      ["?", T("Show keyboard shortcuts", "显示快捷键")], ["Esc", T("Close the topmost panel or menu", "关闭最上层的面板或菜单")]],
    home: () => [["← / →", T("Previous or next “Worth a look” call", "切换“值得一看”征集")]],
    opps: () => [["↑ / ↓", T("Move through rows", "在列表中上下移动")], ["Enter", T("Open the focused row", "打开当前行")],
      ["e / f", T("Expand all / fold all groups", "全部展开 / 全部折叠")], ["Shift + Click", T("On a group header: fold or expand every group", "在组标题上：同时折叠或展开全部")]],
    directory: () => [["Enter", T("Open the focused card or square", "打开当前卡片或方块")]],
    table: () => [["Shift + Click", T("On a column header: add a second sort key", "在列标题上：添加第二排序键")]],
  };
  function toggleKeys() {
    const old = $("#keyModal"); if (old) { old.remove(); return; }
    const pk = KEYMAP[current] ? KEYMAP[current]() : [];
    const sec = (title, rows) => `<div class="ksec"><h4>${title}</h4>${rows.map(([k, d]) => `<div class="krow"><span class="kkeys">${k.split(" ").map((w, idx) => (idx > 0 && /^(or|\+|\/)$/.test(w)) ? `<i>${esc(w)}</i>` : `<kbd>${esc(w)}</kbd>`).join(" ")}</span><span>${esc(d)}</span></div>`).join("")}</div>`;
    const m = document.createElement("div"); m.id = "keyModal"; m.className = "kwrap";
    m.innerHTML = `<div class="panel kpop" role="dialog" aria-modal="true" aria-label="${T("Keyboard shortcuts", "快捷键")}"><header>${ico("info", 15)}<h3>${T("Keyboard shortcuts", "快捷键")}</h3><span class="tools"><button class="ibtn" id="kClose" aria-label="${T("Close", "关闭")}">${ico("x")}</button></span></header>
      <div class="body">${sec(T("Everywhere", "全局"), KEYMAP.site())}${pk.length ? sec(T("On this page", "当前页面"), pk) : ""}</div></div>`;
    document.body.appendChild(m);
    m.onclick = (e) => { if (!e.target.closest(".kpop") || e.target.closest("#kClose")) m.remove(); };
  }

  document.addEventListener("keydown", (e) => {
    if ((e.key === "k" && (e.metaKey || e.ctrlKey))) { e.preventDefault(); return Palette.open(); }
    if (e.target.closest("input, textarea, select")) { if (e.key === "Escape" && e.target.blur) e.target.blur(); return; }
    if (e.key === "/") { e.preventDefault(); return Palette.open(); }
    if (e.key === "?") { e.preventDefault(); return toggleKeys(); }
    if (e.key === "Escape") {
      if (performance.now() - tourEndT < 400 || $(".tour-card.in")) return;
      if ($("#keyModal")) return $("#keyModal").remove();
      if ($(".u-menu")) return $(".u-menu").remove();
      if ($(".pop.acc")) return $(".pop.acc").remove();
      if ($(".opop")) { if (pages.opps && pages.opps.openPill) { pages.opps.openPill = null; pages.opps.facets(); } if (pages.directory && pages.directory.openPill) { pages.directory.openPill = null; pages.directory.renderFacets(); } return; }
      if ($("#cmpView.on")) return $("#cmpX") && $("#cmpX").click();
      if ($(".panel.max")) return backdrop.onclick();
      if (drawerId) return closeDrawer();
      return;
    }
    if (e.key === "[") { folded = !folded; foldPref = folded; ls.set("rail.folded", folded); setRail(true); }
    if (current === "home" && !drawerId && !$("#keyModal")) {
      if (e.key === "ArrowLeft" && $("#spPrev")) { e.preventDefault(); $("#spPrev").click(); }
      if (e.key === "ArrowRight" && $("#spNext")) { e.preventDefault(); $("#spNext").click(); }
    }
    if (current === "opps" && !drawerId && !$("#keyModal") && pages.opps.setAllFolds) {
      if (e.key === "e") { e.preventDefault(); pages.opps.setAllFolds(false); }
      if (e.key === "f") { e.preventDefault(); pages.opps.setAllFolds(true); }
    }
  });

  $("#qs").onclick = () => Palette.open(); $("#mqs").onclick = () => Palette.open();
  /* phones: the rail is a top bar; the menu button shows the page list */
  $("#menu").onclick = () => { const o = !$("#rail").classList.contains("open"); $("#rail").classList.toggle("open", o); $("#menu").setAttribute("aria-expanded", o); };
  addEventListener("hashchange", () => { $("#rail").classList.remove("open"); $("#menu").setAttribute("aria-expanded", false); });
  $(".skip").onclick = (e) => { e.preventDefault(); const h = $(".page.on h1"); $("#main").focus(); if (h) h.scrollIntoView(); };

  /* ---------------- guided tours, one per page ---------------- */
  const TOURS = {
    directory: () => [
      { sel: "#nav", title: T("Pages", "页面"), body: T("Opportunities lists every call and open project by deadline. Communities shows every effort as one square. Timeline shows when each one ran. Find a match ranks them for your skills.", "参与机会按截止日期列出所有征集和开放项目；社区页把每个项目显示为一个方块；时间线显示各项目的时间；匹配按你的技能排序。") },
      { sel: "#facets", title: T("Filters", "筛选"), body: T("Status, how you take part, what you get and experience are always open; each count says how many communities you would see. Picks in one group are alternatives. Time, skills, topics, region and how the entry was checked are under More filters.", "状态、参与方式、回报和经验要求始终展开，数字表示选中后会看到多少社区。同一组内是“或”的关系。时间、技能、领域、地区和核实方式在“更多筛选”里。") },
      { sel: "#p-mx", title: T("Overview", "总览"), body: T("One square per community, rows by how you take part. Switch what the colour shows above the grid: status, main credit, experience or how the entry was checked. Click a legend entry to light only those.", "每个方块是一个社区，按参与方式分行。在网格上方切换颜色含义：状态、主要回报、经验要求或核实方式。点击图例只突出显示该类。") },
      { sel: "#p-list", title: T("Cards", "卡片"), body: T("The same communities as cards, open calls first. Click one to read how to contribute, what you get and where to talk to people.", "与上面相同的社区，以卡片列出，正在征集的在前。点击可查看参与方式、回报和交流渠道。") },
      { sel: "#drawer", title: T("Details", "详情"), body: T("Steps to contribute, calls with deadlines, credit, timeline and channels. The last section says how the entry was checked.", "参与步骤、带截止日期的征集、回报、时间线和渠道。最后一节说明条目的核实方式。"), before: () => openDrawer(pages.directory.shown[0].id) },
      { sel: '#nav a[data-k="match"]', title: T("Next: find a match", "下一步：匹配"), body: T("Tell the site your skills and the time you have, and it ranks the communities for you.", "填写你的技能和可投入时间，网站会为你排序社区。"), before: () => closeDrawer() },
    ],
    opps: () => [
      { sel: "#olens", title: T("Quick picks", "快速筛选"), body: T("One click for the common questions: what closes soon, what gives co-authorship or money, what suits beginners, and what needs no application. Click again to undo.", "一键回答常见问题：哪些快截止、哪些给署名或报酬、哪些适合新手、哪些不用申请。再点一次取消。") },
      { sel: "#opills", title: T("Filters", "筛选"), body: T("Each pill opens its choices: when, how you take part, what you get, experience, and more (topics, region, companies). Counts say how many rows each choice would leave; picked choices show as chips you can remove.", "每个按钮打开一组选项：时间、参与方式、回报、经验，以及更多（领域、地区、公司）。数字表示选中后剩下多少行；已选的选项显示为可删除的标签。") },
      { sel: "#orows .ogh", title: T("Grouped by when", "按时间分组"), body: T("Closing soon comes first, then open with a later deadline, open with no deadline, join any time and opening soon. Click a group title to fold it. Switch to By format above.", "先列快截止的，然后是截止较晚的、无截止日期的、随时加入的和即将开放的。点击组标题可折叠，也可以在上方切换为按方式分组。") },
      { sel: "#orows .orow", title: T("One row", "一行"), body: T("The icon is the format, then the call and who runs it, the reward, and the days left. Arrow keys move through the rows.", "图标是参与方式，然后是征集和主办方、回报和剩余天数。可以用方向键上下移动。") },
      { sel: "#odet", title: T("The selected one", "选中的机会"), body: T("Deadline, reward and the call page first, then the steps to contribute, other calls, who it suits and the sources.", "先是截止日期、回报和征集页面，然后是参与步骤、其他征集、适合谁和来源。") },
      { sel: "#odet .js-cmp", title: T("Compare", "比较"), body: T("Add up to four opportunities to compare, then open them side by side from the tray at the bottom.", "最多加入四个机会，然后在底部托盘中并排比较。") },
      { sel: "#oics", title: T("Calendar", "日历"), body: T("One calendar file with every deadline in the list, with a reminder three days before.", "一个日历文件，包含列表中的所有截止日期，提前三天提醒。") },
    ],
    timeline: () => [
      { sel: "#tlRange", title: T("Range", "范围"), body: T("Next 12 weeks shows the calls you can still act on, soonest deadline first. Since 2023, since 2020 and all years show each community's whole history instead.", "“未来 12 周”显示还来得及参与的征集，最早截止的在前。“2023 年起”“2020 年起”和“全部年份”显示每个社区的完整历史。") },
      { sel: "#tlKinds", title: T("Formats", "参与方式"), body: T("Pick formats to show only those rows. In the history views, Hide ended keeps only what is still running.", "选择参与方式只显示对应的行。在历史视图中，“隐藏已结束”只保留仍在进行的。") },
      { sel: '[data-page="timeline"] .legend', title: T("How to read a row", "如何读一行"), body: T("In the next 12 weeks each bar is one call, from when it opens to when it closes, with the deadline at its end. In the history views the thick bar is the community's life, the thin violet bar a call window and dots milestones.", "在“未来 12 周”中，每条是一个征集，从开放画到截止，末端写着截止日期。在历史视图中，粗条是社区的存续时间，细紫条是征集窗口，圆点是里程碑。") },
      { sel: "#tl .row", title: T("Rows", "行"), body: T("Hover a row for its dates and reward; click it to open the call or community.", "悬停查看日期和回报，点击打开征集或社区详情。") },
    ],
    table: () => [
      { sel: '[data-page="table"] .js-per', title: T("Rows and pages", "行数与分页"), body: T("Fit shows as many rows as the block holds. Pick 10, 25, 50 or All instead, and page with the arrows.", "“适应”会显示区块能容纳的行数，也可选 10、25、50 或全部，用箭头翻页。") },
      { sel: '[data-page="table"] thead', title: T("Sort", "排序"), body: T("Click a header to sort; click again to reverse, a third time to go back. Shift-click adds a second key. The line under the table says which order is on.", "点击表头排序，再点反向，第三次恢复。按住 Shift 点击可加第二排序键。表格下方一行说明当前顺序。") },
      { sel: '[data-page="table"] .js-colm', title: T("Columns", "列"), body: T("Show or hide columns, such as Where and Topics. Drag a header to move its column, drag its edge to resize.", "显示或隐藏列（如“地区”“领域”）。拖动表头可移动列，拖动边缘可调整宽度。") },
      { sel: '[data-page="table"] .js-dl', title: T("Download", "下载"), body: T("A CSV of the rows shown, in the current order.", "按当前顺序下载所显示行的 CSV。") },
      { sel: '[data-page="table"] tbody tr', title: T("Open a row", "打开一行"), body: T("Click any row to read the community's details beside the table.", "点击任意一行，在表格旁查看社区详情。") },
    ],
    match: () => [
      { sel: '[data-page="match"] .fg.about', title: T("Describe yourself", "介绍自己"), body: T("Write a sentence in English or Chinese: field, skills, hours a week, what you want back, where you are. Distinctive words like “legal” or “CUDA” also count toward the score.", "用中文或英文写一句话：专业、技能、每周时间、想要的回报、所在地区。像 legal、CUDA 这样的特征词也会计入分数。") },
      { sel: '[data-page="match"] .fg[data-g="format"]', title: T("How you want to take part", "你想怎样参与"), body: T("Pick formats such as competitions or fellowships. Like what you want back, this is a wish: communities that offer one of them come first.", "选择竞赛、fellowship 等参与方式。和希望的回报一样，这是硬性要求：提供其中任一方式的社区排在前面。") },
      { sel: ".pex", title: T("Or try an example", "或试一个示例"), body: T("One click fills the box and the choices below.", "点一下即可填好描述和下面的选项。") },
      { sel: '[data-page="match"] .fg[data-g="skills"]', title: T("Check the picks", "检查选项"), body: T("The sentence only fills these in. Click chips to add or remove skills and topics; results update at once.", "描述只是帮你填好这些。点击标签增减技能和领域，结果即时更新。") },
      { sel: "#results", title: T("Results", "结果"), body: T("Communities that offer what you asked for come first; the rest follow under a divider that says what they miss. Each has a score out of 100; the bars show where the points came from. Hover for the sum, click to open.", "提供你所要求回报的社区排在前面，其余的排在分隔线下，并注明缺少什么。每个社区有一个 100 分制的分数，进度条显示分数来源。悬停查看计算，点击打开。") },
      { sel: "#pshare", title: T("Share or keep", "分享或保存"), body: T("Copy a link to these results (your description is left out). Your choices stay in this browser.", "复制这些结果的链接（不含你的描述）。你的选择保存在本浏览器。") },
    ],
    organizers: () => [
      { sel: "#p-form", title: T("Entry form", "条目表单"), body: T("The same fields the site filters and matches on. Fields marked * are required.", "与网站筛选和匹配使用的字段相同，带 * 的为必填。") },
      { sel: '#p-form .field.wide', title: T("Skills, topics, region", "技能、领域、地区"), body: T("These decide who the community is matched with, so pick what contributors really need.", "这些决定社区会匹配给谁，请选择贡献者真正需要的。") },
      { sel: "#p-json", title: T("The entry as JSON", "JSON 条目"), body: T("Updates as you type. Download or copy it and send it to the maintainers.", "随输入实时更新。下载或复制后发给维护者。") },
      { sel: "#p-plan", title: T("Planned", "计划中"), body: T("Services for organizers and partners that are not built yet.", "面向组织者和合作方、尚未实现的服务。") },
    ],
    leads: () => [{ sel: '[data-page="leads"] .fresh', title: T("Automatic search", "自动搜索"), body: T("When the last search ran and how many results each source gave.", "上次搜索时间和各来源的结果数。") }, { sel: '[data-page="leads"] details.csec > summary', title: T("Already reviewed", "已审核"), body: T("Each candidate the automatic search found is opened by hand. New ones appear above; reviewed ones fold here with the reason they were listed or left out.", "自动搜索找到的每条候选都会人工打开审核。新候选显示在上方；已审核的折叠在这里，并注明收录或排除的理由。") }],
    about: () => [
      { sel: ".kpis", title: T("How much is checked", "核实情况"), body: T("Click a tile to see those communities in the directory.", "点击卡片在目录中查看对应社区。") },
      { sel: ".fmx", title: T("How the formats differ", "各种参与方式的区别"), body: T("Who can join, the time, the team and the usual reward for each format. The counts open those rows.", "每种方式谁能参加、需要多久、团队和常见回报。数字可打开对应的行。") },
      { sel: "#flow", title: T("What each format gives back", "每种方式的回报"), body: T("Bands join each format to the credit it gives, as wide as the number of open opportunities. Hover a band for the count, click it to open those rows.", "每条线把参与方式和它提供的回报连起来，线宽代表开放机会的数量。悬停查看数量，点击打开对应的行。") },
      { sel: ".ladder", title: T("How a status is worked out", "状态如何得出"), body: T("The rules run top to bottom and the first that applies decides. The bar and count show how many entries each rule decided.", "规则从上到下执行，第一条适用的规则决定结果。进度条和数字显示每条规则决定了多少条目。") },
      { sel: '#nav a[data-k="changes"]', title: T("What changed", "更新内容"), body: T("Every change in the latest round, each with a link to try it.", "最近一轮的全部改动，每项都附有试用链接。") },
    ],
  };
  const startTour = (i = 0) => { const steps = (TOURS[current] || TOURS.home || TOURS.directory)(); Tour({ storageKey: "tour." + current, steps, labels: { back: T("Back", "上一步"), next: T("Next", "下一步"), done: T("Done", "完成"), skip: T("Skip tour", "跳过导览"), end: T("End tour", "结束导览") } }).start(Math.max(0, Math.min(steps.length - 1, i))); };
  $("#guide").onclick = () => startTour(0);
  $("#mguide").onclick = () => { $("#rail").classList.remove("open"); startTour(0); };
  /* a link with ?tour=3 opens that page's tour at step 3 (counted from 1) */
  addEventListener("hashchange", () => { const t = parseHash().params.get("tour"); if (t) setTimeout(() => startTour(+t - 1), 500); });
  setTimeout(() => { const t = parseHash().params.get("tour"); if (t) startTour(+t - 1); }, 1200);

  /* ---------------- start ---------------- */
  /* shared with page files (js/home.js, js/saved.js, js/palette.js) */
  window.App = { $, $$, esc, ls, T, L, hint, pages, panel, ico, toast, showTip, hideTip, flashCopied, showReadout, hideReadout, statusTag, creditTag, formatTag, buildsTag, FORMATS, FAMILIES, fmtOf, fmtHint, dossier, callHero, isoDay, writeParams, parseHash, verifyTag, verifyLabel, fmtDate, shortDate, rw, nt, dueText, shortDue, dayDiff,
    nextCall, startLink, cardHtml, starBtn, saved, downloadIcs, openDrawer, closeDrawer, flashEl, openCallCount, STATUS_ORDER, callStateLabel, segThumb, download,
    TOURS, KEYMAP, get lang() { return lang; }, get current() { return current; } };

  Store.load().then(() => {
    Search.build(Store.all, (g, k) => Store.label(g, k));
    if (window.Auth) { Auth.init(Store.meta); document.addEventListener("auth-change", () => buildNav()); }
    applyStatic(); buildNav(); setLangBtn(); setRail(false); route();
    document.dispatchEvent(new Event("app-ready"));
    addEventListener("resize", () => { if (current === "timeline") { clearTimeout(pages.timeline.rt); pages.timeline.rt = setTimeout(() => pages.timeline.draw(), 140); } });
  }).catch((err) => {
    $("#main").innerHTML = `<div class="empty"><b>${T("The data could not be loaded", "数据加载失败")}</b>${esc(err.message)}. ${T("Open the site through a local server (see README), not as a file.", "请通过本地服务器打开网站（见 README），不要直接打开文件。")}</div>`;
  });
})();
