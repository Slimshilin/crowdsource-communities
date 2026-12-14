/* KPI: numbers that tell a story. Every number with its base, its change in words, its context and its arithmetic.

     KPI.tile(host, o)      a KPI tile: label, big number, base ("744 of 1,200 tasks"), the change in words
                            ("up 3.1 pts since v0.2", coloured by better / worse), sparkline, target, the field's rank
                            strip, provenance, the arithmetic on hover (a click pins it)
     KPI.strip(host, o)     a row of compact KPIs for a page header
     KPI.panel(el, o)       one evidence label for every tile in el ({ status, statusNote }): tiles take it unless they
                            name their own, and only a tile whose kind differs shows its chip
     KPI.sentence(host, o)  number + sentence: the finding said plainly beside its number
     KPI.compare(host, o)   A vs B on one measure, with whether the difference is real
     KPI.goal(host, o)      progress to a goal, the pace and the projected date
     KPI.counter(el, to, o) roll a number to a new value
     KPI.delta(v, prev, o)  { text: "up 3.1 pts since v0.2", head: "up 3.1 pts", by: " since v0.2", tone: "good" | "bad" | "flat" | "none" }
     KPI.fromShape(env) → [tile options]; KPI.fits(shape, stats) → { ok, why }

   Uses the charts core (templates/charts/) for the sparkline and the hover / pinned card, and InContext
   (templates/pale-learned/context.js) for the rank strip and the provenance chips, when they are on the page.
   Needs references/tokens.css and kpi.css. Text comes through o.t(en, zh); labels may be [en, zh] or { en, zh }. */
(function (global) {
  "use strict";
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const isNum = (v) => typeof v === "number" && Number.isFinite(v);
  const EASE = "cubic-bezier(.22,.8,.24,1)";
  const zh = () => /^zh/i.test(document.documentElement.lang || "");
  const tDef = (en, z) => (zh() && z ? z : en);
  // slim-text:begin (one text helper for every template; scripts/sync_text.py copies this block from controls.js)
  // A text field takes "text", [en, zh] or { en, zh } ({ label, zh } and a function returning one work too); a missing
  // half falls back to the other language. SlimText.L(v, t) gives the reader's text: t is the page's (en, zh) => text
  // (Page.t, o.t; plain text goes through t(text) too), else <html lang> decides. SlimText.Lz(v, zh, t) is the same for
  // a field with a sibling zh ({ label, zh }); SlimText.pair(v) is [en, zh] or null; SlimText.for("Name") is L that
  // warns once in the console when a field holds data but no text ({ name: "x" }, [{ en }]) instead of drawing a blank.
  const SlimText = window.SlimText || (window.SlimText = (() => {
    const one = (x) => (typeof x === "string" ? x : typeof x === "number" ? String(x) : ""), seen = new Set();
    const pair = (v, who) => {
      if (typeof v === "function") v = v();
      if (v == null || v === "" || v === false) return null;
      if (typeof v !== "object" || v instanceof Date) return [String(v), null];
      const arr = Array.isArray(v), en = one(arr ? v[0] : v.en ?? v.label), zh = one(arr ? v[1] : v.zh);
      if (en || zh) return [en || zh, zh || en];
      let s = ""; try { s = (JSON.stringify(v) || "").slice(0, 80); } catch (e) { s = String(v); }
      const blank = arr ? v.every((x) => x == null || x === "") : "en" in v || "zh" in v || "label" in v;   // [ "", "" ], { en: "" }: empty on purpose
      if (who && !blank && (arr ? v.length : Object.keys(v).length) && !seen.has(who + s)) { seen.add(who + s);
        console.warn(`${who}: a text field holds ${s} but no text; text fields take "text", [en, zh] or { en, zh }.`); }
      return null;
    };
    const L = (v, t, who) => {
      const p = pair(v, who); if (!p) return "";
      const s = t ? (p[1] == null ? t(p[0]) : t(p[0], p[1])) : p[1] != null && /^zh/i.test(document.documentElement.lang || "") ? p[1] : p[0];
      return s == null || s === "" ? p[0] : String(s);
    };
    return { L, pair: (v) => { const p = pair(v); return p && [p[0], p[1] ?? p[0]]; },
      Lz: (v, zh, t, who) => L(zh == null || typeof v !== "string" ? v : [v, String(zh)], t, who), for: (who, t0) => (v, t) => L(v, t || t0, who) };
  })());
  // slim-text:end
  const L = (v, t) => SlimText.L(v, t, "KPI");
  const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches || document.body.classList.contains("calm") || document.documentElement.classList.contains("swap");
  const C = () => global.Charts, IC = () => global.InContext;
  const MINUS = "\u2212";

  /* ---------------------------------------------------------------- numbers */
  // kind: share (0–1, shown as %, changes in points), count, money, duration (seconds), number; format overrides
  function fmt(v, o = {}) {
    if (!isNum(v)) return "—";
    if (typeof o.format === "function") return o.format(v);
    const kind = o.kind || "number", a = Math.abs(v), sign = v < 0 ? MINUS : "";
    const loc = zh() ? "zh-CN" : "en-US";
    if (kind === "share") return sign + (a * 100).toFixed(o.dec ?? (a * 100 >= 10 ? 1 : 1)) + "%";
    if (kind === "money") return sign + "$" + (a >= 1e4 ? compact(a, loc) : a.toFixed(o.dec ?? (a < 1 ? 2 : a < 100 ? 2 : 0)));
    if (kind === "duration") return sign + (a >= 3600 ? (a / 3600).toFixed(1) + " h" : a >= 60 ? (a / 60).toFixed(1) + " min" : a.toFixed(o.dec ?? 0) + " s");
    if (a >= 1e5) return sign + compact(a, loc);
    // a count shows the decimals it has (3.3 h, not 3.30), at most two
    const own = kind === "count" ? decOf(a) : null;
    const dec = o.dec ?? own ?? (Number.isInteger(v) ? 0 : a < 10 ? 2 : 1);
    return sign + a.toLocaleString("en-US", { minimumFractionDigits: dec, maximumFractionDigits: dec });
  }
  const decOf = (v) => Math.min(2, (String(+Math.abs(v).toFixed(2)).split(".")[1] || "").length);
  // 1.2M, 34k (one decimal under 10 of the unit); Chinese uses 万 / 亿
  function compact(a, loc) {
    if (loc === "zh-CN") return a >= 1e8 ? +(a / 1e8).toFixed(a >= 1e9 ? 0 : 1) + "亿" : +(a / 1e4).toFixed(a >= 1e5 ? 0 : 1) + "万";
    const [d, u] = a >= 1e9 ? [1e9, "B"] : a >= 1e6 ? [1e6, "M"] : [1e3, "k"];
    return +(a / d).toFixed(a / d >= 10 ? 0 : 1) + u;
  }
  const full = (v, o) => (isNum(v) ? (o.kind === "share" ? (v * 100).toFixed(2) + "%" : v.toLocaleString("en-US", { maximumFractionDigits: 4 })) : "—");

  // the change in words, coloured by better / worse (not by sign)
  function delta(v, prev, o = {}) {
    const t = o.t || tDef, since = prev && prev.label != null ? L(prev.label, t) : null, p = prev && isNum(prev.value) ? prev.value : isNum(prev) ? prev : null;
    if (!isNum(v)) return { text: t("no value yet", "还没有数值"), tone: "none", d: null };
    if (!isNum(p)) return { text: t("no earlier run to compare", "没有更早的记录可比"), tone: "none", d: null };
    const kind = o.kind || "number", d = v - p, eps = o.flat ?? (kind === "share" ? 0.0005 : Math.abs(p) * 0.002);
    // Chinese takes no space between 较 / 与 and a Chinese label ("较第一轮"), one before a Latin one ("较 v0.2");
    // prev.phrase: [en, zh] says the whole comparison ("vs the plan" / "对比计划") instead of "since …"
    const sp = (x) => (/^[\u3400-\u9fff]/.test(x) ? "" : " "), ph = prev && prev.phrase ? L(prev.phrase, t) : null;
    const by = ph ? t(` ${ph}`, `（${ph}）`) : since ? t(` since ${since}`, `（较${sp(since)}${since}）`) : "";
    if (Math.abs(d) <= eps) return { text: ph ? t(`level ${ph}`, `持平（${ph}）`) : since ? t(`level with ${since}`, `与${sp(since)}${since}${sp(since) ? " " : ""}持平`) : t("no change", "没有变化"), tone: "flat", d: 0 };
    const up = d > 0, mag = kind === "share" ? (Math.abs(d) * 100).toFixed(1) : fmt(Math.abs(d), Object.assign({}, o, { kind: kind === "share" ? "number" : kind }));
    const rel = kind !== "share" && p !== 0 ? ` (${up ? "+" : MINUS}${Math.abs((d / p) * 100).toFixed(Math.abs(d / p) < 0.1 ? 1 : 0)}%)` : "";
    const head = kind === "share" ? t(`${up ? "up" : "down"} ${mag} pts`, `${up ? "上升" : "下降"} ${mag} 个百分点`) : t(`${up ? "up" : "down"} ${mag}${rel}`, `${up ? "增加" : "减少"} ${mag}${rel}`);
    const tone = !o.better ? "none" : (up === (o.better === "up")) ? "good" : "bad";
    return { text: head + by, head, by, tone, d, arrow: up ? "↑" : "↓" };
  }
  // the arrow stays with its verb and "since v0.2" stays whole, so a narrow tile wraps between the two
  const deltaHTML = (d) => d.head ? `<span class="kp-nw">${d.arrow ? `<span class="kp-ar">${d.arrow}</span>` : ""}${esc(d.head)}</span>${d.by ? `${d.by[0] === " " ? " " : ""}<span class="kp-by">${esc(d.by.trim())}</span>` : ""}`
    : `${d.arrow ? `<span class="kp-ar">${d.arrow}</span>` : ""}${esc(d.text)}`;

  /* ---------------------------------------------------------------- the card on hover, pinned on click */
  function cardHTML(title, rows, foot) {
    if (C() && C().tipHTML) return C().tipHTML(title, rows.map((r) => [null, r[0], r[1], r[2]]), foot || "");
    return `<b>${esc(title)}</b><br>${rows.map((r) => `${esc(r[0])}: ${esc(r[1])}`).join("<br>")}${foot ? `<br>${esc(foot)}` : ""}`;
  }
  // hover previews the card; a click pins it (copyable) and the tile stays as it is; Esc or the × closes it
  function wireCard(el, html) {
    const Tip = C() && C().tip;
    if (!Tip) { el.title = el.textContent; return () => {}; }
    let pin = null;
    // in a strip the numbers sit side by side, so the card drops under the whole strip, aligned with this number,
    // and holds still there: it covers neither the pointer nor the neighbouring numbers
    const strip = el.closest(".kp-strip"), under = () => { const t = Tip.el; if (!t || !Tip.put) return;
      const b = t.getBoundingClientRect(), r = (el.closest(".kp-si") || el).getBoundingClientRect(), R = strip.getBoundingClientRect();
      const x = Math.max(8, Math.min(r.left, innerWidth - b.width - 8)), y = R.bottom + 8 + b.height <= innerHeight - 8 ? R.bottom + 8 : Math.max(8, R.top - b.height - 8);
      Tip.put(x, y); };
    const enter = (e) => { if (pin) return; Tip.show(html(), e, "card"); if (strip) under(); },
      move = (e) => { if (!pin && !strip) Tip.place(e.clientX, e.clientY); }, leave = () => { if (!pin) Tip.hide(); };
    const click = (e) => { e.stopPropagation(); if (pin) { pin.close(); return; } pin = Tip.pin(html(), e, { onClose: () => { pin = null; el.classList.remove("kp-pinned"); } }); el.classList.add("kp-pinned"); };
    el.addEventListener("pointerenter", enter); el.addEventListener("pointermove", move); el.addEventListener("pointerleave", leave); el.addEventListener("click", click);
    el.tabIndex = 0; el.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); click(e); } });
    return () => { if (pin) pin.close(); };
  }

  /* ---------------------------------------------------------------- rolling counter */
  // rolls from the shown value to `to` over ~560 ms (glide), only when the number changes or first comes into view
  function counter(el, to, o = {}) {
    const from = isNum(el._kpV) ? el._kpV : isNum(o.from) ? o.from : null, f = (v) => fmt(v, o);
    el._kpV = to;
    if (!isNum(to) || !isNum(from) || from === to || reduced()) { el.textContent = f(to); return; }
    cancelAnimationFrame(el._kpRaf); const t0 = performance.now(), dur = o.dur || 560, ease = (x) => 1 - Math.pow(1 - x, 3);
    // frames round to the target's own decimals (a count of 7.5 rolls in halves, never ends at 8); the last frame is the value
    const dp = o.kind === "share" ? null : o.dec ?? (o.kind === "count" ? decOf(to) : Number.isInteger(to) && Number.isInteger(from) ? 0 : null), m = dp == null ? 0 : 10 ** dp;
    const fr = o.kind === "count" && o.dec == null ? (v) => fmt(v, Object.assign({}, o, { dec: dp })) : f;
    const step = (now) => { const k = Math.min(1, (now - t0) / dur), v = from + (to - from) * ease(k);
      el.textContent = k >= 1 ? f(to) : fr(m ? Math.round(v * m) / m : v); if (k < 1) el._kpRaf = requestAnimationFrame(step); };
    el._kpRaf = requestAnimationFrame(step);
  }
  // the first time a tile comes into view its number rolls up from its base (0, or the previous value)
  const seen = new WeakSet();
  const io = typeof IntersectionObserver !== "undefined" ? new IntersectionObserver((en) => en.forEach((e) => { if (!e.isIntersecting || seen.has(e.target)) return; seen.add(e.target); const f = e.target._kpFirst; if (f) f(); }), { threshold: 0.4 }) : null;
  const firstView = (el, fn) => { el._kpFirst = fn; if (io && !reduced()) io.observe(el); else fn(); };

  /* ---------------------------------------------------------------- pieces of a tile */
  const pct = (x) => Math.max(0, Math.min(100, x * 100));
  // a thin track with the value and the target as a tick, and the gap in words
  function targetHTML(o, t) {
    const T = o.target; if (!T || !isNum(T.value) || !isNum(o.value)) return "";
    const max = T.max ?? (o.kind === "share" ? 1 : Math.max(o.value, T.value) * 1.25), better = o.better || "up";
    const gap = o.value - T.value, ok = better === "up" ? gap >= 0 : gap <= 0;
    const mag = o.kind === "share" ? `${(Math.abs(gap) * 100).toFixed(1)} ${t("pts", "个百分点")}` : fmt(Math.abs(gap), o);
    const name = L(T.label, t) || t("the target", "目标");
    const words = Math.abs(gap) < 1e-9 ? t(`exactly at ${name}`, `正好在${name}`) : better === "up" ? (ok ? t(`${mag} above ${name}`, `高于${name} ${mag}`) : t(`${mag} short of ${name}`, `距${name}还差 ${mag}`)) : ok ? t(`${mag} under ${name}`, `低于${name} ${mag}`) : t(`${mag} over ${name}`, `超出${name} ${mag}`);
    return `<div class="kp-target ${ok ? "ok" : "short"}"><span class="kp-track"><i class="kp-fill" style="--p:${pct(o.value / max).toFixed(1)}%"></i><i class="kp-tick" style="left:${pct(T.value / max).toFixed(1)}%"></i></span><span class="kp-tw">${esc(words)}</span></div>`;
  }
  function baseHTML(o, t) {
    const B = o.base; if (!B) return "";
    const unit = L(B.unit, t);
    if (isNum(B.n) && isNum(B.of)) return `<span class="kp-base">${esc(t(`${fmt(B.n, { kind: "count" })} of ${fmt(B.of, { kind: "count" })}${unit ? " " + unit : ""}`, `${fmt(B.of, { kind: "count" })}${unit ? " " + unit : ""}中的 ${fmt(B.n, { kind: "count" })}`))}</span>`;
    if (isNum(B.of) || isNum(B.n)) { const N = isNum(B.of) ? B.of : B.n; return `<span class="kp-base">${esc(`n = ${fmt(N, { kind: "count" })}${unit ? " " + unit : ""}`)}</span>`; }
    return "";
  }
  const STATUS = { provisional: ["Provisional", "暂定", "Still changing: some items are not reviewed yet", "仍在变化：部分条目还没审完"] };
  function statusHTML(o, t) {
    const s = o.status; if (!s || s === "measured" && !o.statusNote) return "";
    if (IC() && IC().provenance && s !== "provisional") return IC().provenance(s, { t, note: L(o.statusNote, t) || undefined });
    const p = STATUS[s] || STATUS.provisional;
    return `<span class="kp-prov" title="${esc(t(p[2], p[3]))}">◔ ${esc(t(p[0], p[1]))}${o.statusNote ? ` · ${esc(L(o.statusNote, t))}` : ""}</span>`;
  }
  const small = (o) => o.base && isNum(o.base.of) && o.base.of < (o.minN ?? 30);

  /* ---------------------------------------------------------------- tile */
  function tile(host, o0) {
    // a panel's evidence (KPI.panel) is the default; the tile's chip shows only when its own kind or note differs
    const pv = host.closest && host.closest("[data-kp-ev]"), pe = pv && pv._kpEv;
    const inherit = pe && (o0.status == null || o0.status === pe.status) ? { status: pe.status, statusNote: pe.statusNote } : {};   // a tile of another kind keeps its own note
    let o = Object.assign({ size: "m", t: tDef }, inherit, o0);
    const sameEv = () => !!pe && o.status === pe.status && L(o.statusNote, o.t) === L(pe.statusNote, o.t);
    const el = document.createElement("div"); el.className = `kp-tile kp-${o.size}`; host.appendChild(el);
    let spark = null, offCard = () => {};
    function draw(first) {
      const t = o.t, d = delta(o.value, o.prev, o), tiny = small(o), dirTip = o.better === "down" ? t("Lower is better", "越低越好") : o.better === "up" ? t("Higher is better", "越高越好") : "";
      el.innerHTML = `<div class="kp-head"><span class="kp-l">${esc(L(o.label, t))}${dirTip ? ` <span class="kp-dir" title="${esc(dirTip)}">${o.better === "down" ? "↓" : "↑"}</span>` : ""}</span>${sameEv() ? "" : statusHTML(o, t)}</div>
        <div class="kp-main"><span class="kp-v" aria-live="polite">${isNum(o.value) ? esc(fmt(o.value, o)) : `<span class="kp-na">${esc(t("not run", "未运行"))}</span>`}</span>${o.unit ? `<span class="kp-u">${esc(L(o.unit, t))}</span>` : ""}${o.spark ? `<span class="kp-spark"></span>` : ""}</div>
        <div class="kp-sub">${baseHTML(o, t)}${tiny ? `<span class="kp-small" title="${esc(t(`Fewer than ${o.minN ?? 30} items: a change this size can be chance`, `少于 ${o.minN ?? 30} 个条目：这么大的变化可能是偶然`))}">${esc(t("small sample", "样本小"))}</span>` : ""}</div>
        <div class="kp-delta ${tiny && d.tone !== "none" ? "muted" : d.tone}">${deltaHTML(d)}${tiny && d.d ? ` <span class="kp-why">${esc(t("· too few to tell", "· 太少，看不出"))}</span>` : ""}</div>
        ${targetHTML(o, t)}
        ${o.cohort && IC() ? `<div class="kp-ctx">${IC().rankStrip(o.cohort.values, o.cohort.me, { higher: o.better !== "down", w: 150, h: 16 })}<span class="kp-rank">${esc(rankText(o, t))}</span></div>` : ""}
        ${o.note ? `<p class="kp-note">${esc(L(o.note, t))}</p>` : ""}`;
      const v = el.querySelector(".kp-v");
      offCard(); offCard = wireCard(v, () => arithHTML(o, d));
      if (first && isNum(o.value) && !reduced()) { v.textContent = fmt(o.countFrom ?? (o.prev && isNum(o.prev.value) ? o.prev.value : 0), o); firstView(el, () => { v._kpV = o.countFrom ?? (o.prev && isNum(o.prev.value) ? o.prev.value : 0); counter(v, o.value, o); }); }
      else v._kpV = o.value;
      if (spark) { spark.destroy(); spark = null; }
      const sp = el.querySelector(".kp-spark");
      if (sp && C() && C().has && C().has("sparkline")) { const pts = o.spark.map((p, i) => (isNum(p) ? { x: i, y: p } : p));
        spark = C().mount(sp, { type: "sparkline", data: pts, color: d.tone === "bad" ? "neg" : "accent", area: "gradient", download: false, minW: 72, minH: 30, legend: false, crosshair: true, title: L(o.label, t) }); }
    }
    draw(true);
    const relabel = () => { if (el.isConnected) draw(false); };
    const mo = new MutationObserver(relabel); mo.observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
    return { el, update(patch) { const v = el.querySelector(".kp-v"), prevShown = v && v._kpV; o = Object.assign(o, patch); draw(false); const nv = el.querySelector(".kp-v"); if (isNum(prevShown) && isNum(o.value) && prevShown !== o.value) { nv._kpV = prevShown; counter(nv, o.value, o); } },
      destroy() { mo.disconnect(); offCard(); if (spark) spark.destroy(); if (io) io.unobserve(el); el.remove(); } };
  }
  function rankText(o, t) {
    const vs = o.cohort.values.filter((x) => isNum(x.v)), me = vs.find((x) => x.id === o.cohort.me); if (!me) return "";
    const r = 1 + vs.filter((x) => (o.better === "down" ? x.v < me.v : x.v > me.v)).length;
    return t(`#${r} of ${vs.length}`, `第 ${r} / ${vs.length}`);
  }
  // §2 show the arithmetic: the formula with its parts, the change, the base
  function arithHTML(o, d) {
    const t = o.t, rows = [];
    const A = o.arithmetic || {};
    if (A.text) rows.push([t("How", "怎么算"), L(A.text, t), true]);
    (A.rows || []).forEach((r) => rows.push([L(r[0], t), isNum(r[1]) ? fmt(r[1], { kind: r[2] || "count" }) : L(r[1], t)]));
    if (o.base && isNum(o.base.n) && isNum(o.base.of) && !A.text) rows.push([t("How", "怎么算"), `${fmt(o.base.n, { kind: "count" })} / ${fmt(o.base.of, { kind: "count" })} = ${full(o.value, o)}`, true]);
    if (o.prev && isNum(o.prev.value)) rows.push([t(`At ${L(o.prev.label, t) || "the last run"}`, `${L(o.prev.label, t) || "上一次"}时`), fmt(o.prev.value, o)]);
    if (d && isNum(d.d)) rows.push([t("Change", "变化"), (d.d > 0 ? "+" : MINUS) + (o.kind === "share" ? (Math.abs(d.d) * 100).toFixed(2) + " " + t("pts", "个百分点") : fmt(Math.abs(d.d), o))]);
    if (o.target && isNum(o.target.value)) rows.push([L(o.target.label, t) || t("Target", "目标"), fmt(o.target.value, o)]);
    rows.push([t("Exact value", "精确值"), full(o.value, o)]);
    return cardHTML(L(o.label, t), rows, t("Click to pin and copy", "点击固定并复制"));
  }

  /* ---------------------------------------------------------------- strip: compact KPIs for a page header */
  function strip(host, o0) {
    const o = Object.assign({ t: tDef }, o0), el = document.createElement("div"); el.className = "kp-strip"; host.appendChild(el);
    let offs = [];
    function draw(first) {
      const t = o.t; offs.forEach((f) => f()); offs = [];
      // evidence: items take the strip's status / statusNote unless they name their own; when every item has the same
      // kind (and note) the strip shows one label for all of them, a chip per item only when kinds differ
      const ev = o.items.map((it) => ({ status: it.status ?? o.status, statusNote: it.statusNote ?? o.statusNote })), evKey = (e) => `${e.status || ""}\u0000${L(e.statusNote, t) || ""}`;
      const one = ev.length > 1 && !!ev[0].status && ev.every((e) => evKey(e) === evKey(ev[0]));
      // kinds differ: the most common kind is the strip's one label and only the items of another kind get a chip
      const cnt = new Map(); ev.forEach((e) => e.status && cnt.set(evKey(e), (cnt.get(evKey(e)) || 0) + 1));
      const majK = !one && cnt.size > 1 ? [...cnt.entries()].sort((a, z) => z[1] - a[1])[0] : null, maj = majK && majK[1] > 1 ? ev.find((e) => evKey(e) === majK[0]) : null;
      // quiet (strip or item): no "no earlier run to compare" line where there is nothing to compare; a note takes its place
      el.innerHTML = o.items.map((it, i) => { const d = delta(it.value, it.prev, Object.assign({ t }, it)), tiny = small(it), quiet = (it.quiet ?? o.quiet) && d.d == null;
        // a note and a change both show (the note in place of "no earlier run" when there is nothing to compare)
        const sd = (d.d == null && (it.note || quiet) ? "" : `<span class="kp-sd ${tiny && d.tone !== "none" ? "muted" : d.tone}">${deltaHTML(d)}</span>`) + (it.note ? `<span class="kp-sd kp-sn none">${esc(L(it.note, t))}</span>` : "");
        const chip = !one && ev[i].status && ev[i].status !== "measured" && !(maj && evKey(ev[i]) === evKey(maj));
        // an item's own evidence chip goes under its numbers, so every value in the strip stays on one baseline
        return `<div class="kp-si" data-i="${i}"><span class="kp-sl">${esc(L(it.label, t))}</span>
          <span class="kp-sv"><span class="kp-v">${isNum(it.value) ? esc(fmt(it.value, it)) : "—"}</span>${it.unit ? `<span class="kp-u">${esc(L(it.unit, t))}</span>` : ""}</span>
          ${sd}${it.base ? `<span class="kp-sb">${baseHTML(it, t)}</span>` : ""}${targetHTML(Object.assign({ kind: it.kind }, it), t)}${chip ? `<span class="kp-sch">${statusHTML(ev[i], t)}</span>` : ""}</div>`; }).join("")
        + ((one || maj) && statusHTML(one ? ev[0] : maj, t) ? `<div class="kp-sev">${statusHTML(one ? ev[0] : maj, t)}</div>` : "");
      el.querySelectorAll(".kp-si").forEach((n) => { const it = o.items[+n.dataset.i], d = delta(it.value, it.prev, Object.assign({ t }, it)), v = n.querySelector(".kp-v");
        offs.push(wireCard(v, () => arithHTML(Object.assign({ t }, it), d)));
        if (first && isNum(it.value) && !reduced()) { const f0 = it.prev && isNum(it.prev.value) ? it.prev.value : 0; v.textContent = fmt(f0, it); firstView(n, () => { v._kpV = f0; counter(v, it.value, it); }); } else v._kpV = it.value; });
    }
    draw(true);
    const mo = new MutationObserver(() => el.isConnected && draw(false)); mo.observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
    // update rolls each changed number from what it showed, as a tile does
    return { el, update(items) { const was = [...el.querySelectorAll(".kp-si .kp-v")].map((v) => v._kpV); o.items = items; draw(false);
        el.querySelectorAll(".kp-si").forEach((n, i) => { const it = o.items[i], v = n.querySelector(".kp-v"); if (isNum(was[i]) && isNum(it.value) && was[i] !== it.value && !reduced()) { v._kpV = was[i]; counter(v, it.value, it); } }); },
      destroy() { mo.disconnect(); offs.forEach((f) => f()); el.remove(); } };
  }

  /* ---------------------------------------------------------------- number + sentence */
  function sentence(host, o0) {
    const o = Object.assign({ t: tDef }, o0), el = document.createElement("div"); el.className = "kp-sent"; host.appendChild(el);
    let off = () => {};
    const draw = (first) => { const t = o.t, s = typeof o.sentence === "function" ? o.sentence(t) : L(o.sentence, t);
      el.innerHTML = `<div class="kp-sn"><span class="kp-v">${esc(fmt(o.value, o))}</span>${o.unit ? `<span class="kp-u">${esc(L(o.unit, t))}</span>` : ""}<span class="kp-sl">${esc(L(o.label, t))}</span></div><p class="kp-st">${s}</p>${o.status ? `<div class="kp-sf">${statusHTML(o, t)}</div>` : ""}`;
      const v = el.querySelector(".kp-v"); off(); off = wireCard(v, () => arithHTML(o, delta(o.value, o.prev, o)));
      if (first && !reduced()) { v.textContent = fmt(0, o); firstView(el, () => { v._kpV = 0; counter(v, o.value, o); }); } else v._kpV = o.value; };
    draw(true);
    const mo = new MutationObserver(() => el.isConnected && draw(false)); mo.observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
    return { el, destroy() { mo.disconnect(); off(); el.remove(); } };
  }

  /* ---------------------------------------------------------------- A vs B */
  // a, b: { name, value, lo?, hi?, n? }; intervals apart are reported as apart, on how many items: never "a real
  // difference" (on a few dozen items or fewer that is a hint, not a finding)
  function compare(host, o0) {
    const o = Object.assign({ t: tDef, better: "up", unit: ["tasks", "个任务"], smallN: 30 }, o0), el = document.createElement("div"); el.className = "kp-cmp"; host.appendChild(el);
    let offs = [];
    const draw = () => {
      const t = o.t, A = o.a, B = o.b, max = o.max ?? (o.kind === "share" ? 1 : Math.max(A.hi ?? A.value, B.hi ?? B.value) * 1.1), d = A.value - B.value;
      const lead = (o.better === "down" ? d < 0 : d > 0) ? A : B, other = lead === A ? B : A, hasCI = [A, B].every((x) => isNum(x.lo) && isNum(x.hi));
      const nn = [A.n, B.n].filter(isNum), n = nn.length ? Math.min(...nn) : null, u = Array.isArray(o.unit) ? o.unit : [o.unit, o.unit];
      const on = n == null ? ["", ""] : [` on ${fmt(n, { kind: "count" })} ${u[0]}`, `（${fmt(n, { kind: "count" })} ${u[1]}）`];
      const apart = () => n != null && n < o.smallN ? t(`${lead.name} is ahead by ${mag}; the 95% intervals don't overlap${on[0]}, a small sample: read it as a hint.`, `${lead.name} 领先 ${mag}；95% 区间不重叠${on[1]}，样本很小：只能当作提示。`)
        : t(`${lead.name} is ahead by ${mag}; the 95% intervals don't overlap${on[0]}.`, `${lead.name} 领先 ${mag}；95% 区间不重叠${on[1]}。`);
      const overlap = hasCI && A.lo <= B.hi && B.lo <= A.hi, mag = o.kind === "share" ? `${(Math.abs(d) * 100).toFixed(1)} ${t("pts", "个百分点")}` : fmt(Math.abs(d), o);
      const verdict = Math.abs(d) < 1e-9 ? t("Level.", "持平。") : hasCI ? (overlap ? t(`${lead.name} is ahead by ${mag}, but the 95% intervals overlap: this could be chance.`, `${lead.name} 领先 ${mag}，但 95% 区间重叠：可能只是偶然。`) : apart()) : t(`${lead.name} is ahead by ${mag} (no intervals given).`, `${lead.name} 领先 ${mag}（没有给出区间）。`);
      const row = (x, cls) => `<div class="kp-cr ${cls}"><span class="kp-cn">${esc(x.name)}</span><span class="kp-cb"><i class="kp-ci" style="left:${pct((x.lo ?? x.value) / max)}%;width:${(pct((x.hi ?? x.value) / max) - pct((x.lo ?? x.value) / max)).toFixed(1)}%"></i><i class="kp-cv" style="--p:${pct(x.value / max).toFixed(1)}%"></i></span><span class="kp-v">${esc(fmt(x.value, o))}</span>${isNum(x.n) ? `<span class="kp-base">n = ${fmt(x.n, { kind: "count" })}</span>` : ""}</div>`;
      el.innerHTML = `<div class="kp-head"><span class="kp-l">${esc(L(o.label, t))}</span></div>${row(A, lead === A ? "lead" : "")}${row(B, lead === B ? "lead" : "")}<p class="kp-cs ${hasCI && !overlap ? "real" : "maybe"}">${esc(verdict)}</p>`;
      offs.forEach((f) => f()); offs = [...el.querySelectorAll(".kp-cr")].map((r, i) => { const x = i ? B : A; return wireCard(r, () => cardHTML(x.name, [[L(o.label, t), fmt(x.value, o), true]].concat(hasCI ? [[t("95% interval", "95% 区间"), `${fmt(x.lo, o)} – ${fmt(x.hi, o)}`]] : [], isNum(x.n) ? [["n", fmt(x.n, { kind: "count" })]] : [], [[t("Difference", "差"), (i ? -d : d) > 0 ? "+" + mag : MINUS + mag]]))); });
    };
    draw();
    const mo = new MutationObserver(() => el.isConnected && draw()); mo.observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
    return { el, destroy() { mo.disconnect(); offs.forEach((f) => f()); el.remove(); } };
  }

  /* ---------------------------------------------------------------- goal */
  // value now, target, start { t, value }, due (Date), now (Date): progress, the pace it would take, a projected date
  function goal(host, o0) {
    const o = Object.assign({ t: tDef, kind: "count" }, o0), el = document.createElement("div"); el.className = "kp-goal"; host.appendChild(el);
    let off = () => {};
    const draw = (intro) => {
      const t = o.t, s = o.start || { t: o.now, value: 0 }, span = +o.due - +s.t, el0 = Math.max(0, +o.now - +s.t), done = (o.value - s.value) / ((o.target - s.value) || 1);
      const expected = s.value + (o.target - s.value) * Math.min(1, el0 / (span || 1)), behind = expected - o.value, rate = el0 > 0 ? (o.value - s.value) / el0 : 0;
      const eta = rate > 0 ? new Date(+o.now + ((o.target - o.value) / rate)) : null, df = (dt) => dt.toLocaleDateString(zh() ? "zh-CN" : "en-GB", { day: "numeric", month: "short" });
      // a count is behind by whole items, with its unit; the projection says how many days it lands from the due date
      const gap = (v) => (o.kind === "count" ? Math.max(1, Math.round(v)) + (o.unit ? (zh() ? "" : " ") + L(o.unit, t) : "") : fmt(v, o));
      const days = eta ? Math.round(Math.abs(+eta - +o.due) / 864e5) : 0, dn = t(`${days} day${days === 1 ? "" : "s"}`, `${days} 天`);
      const pace = o.value >= o.target ? t("Goal reached.", "已达成目标。") : Math.abs(behind) < (o.target - s.value) * 0.02 ? t("On pace.", "进度正常。") : behind > 0 ? t(`${gap(behind)} behind pace.`, `比计划落后 ${gap(behind)}。`) : t(`${gap(-behind)} ahead of pace.`, `比计划超前 ${gap(-behind)}。`);
      const proj = o.value >= o.target ? "" : eta ? (days === 0 ? t(`At this rate it finishes on the due date, ${df(o.due)}.`, `按现在的速度，正好在截止日 ${df(o.due)} 完成。`) : eta <= o.due ? t(`At this rate it finishes on ${df(eta)}, ${dn} before the ${df(o.due)} due date.`, `按现在的速度，${df(eta)} 完成，比截止日 ${df(o.due)} 早 ${dn}。`) : t(`At this rate it finishes on ${df(eta)}, ${dn} after the ${df(o.due)} due date.`, `按现在的速度，${df(eta)} 完成，比截止日 ${df(o.due)} 晚 ${dn}。`)) : t("No progress yet.", "还没有进展。");
      el.innerHTML = `<div class="kp-head"><span class="kp-l">${esc(L(o.label, t))}</span><span class="kp-gp">${Math.round(Math.min(1, done) * 100)}%</span></div>
        <div class="kp-main"><span class="kp-v">${esc(fmt(o.value, o))}</span><span class="kp-u">${esc(t(`of ${fmt(o.target, o)}`, `/ ${fmt(o.target, o)}`))}${o.unit ? " " + esc(L(o.unit, t)) : ""}</span></div>
        <div class="kp-gtrack" role="progressbar" aria-valuenow="${Math.round(done * 100)}"><i class="kp-gfill" style="--p:${pct(done).toFixed(1)}%"></i><i class="kp-gpace" style="left:${pct((expected - s.value) / ((o.target - s.value) || 1)).toFixed(1)}%" title="${esc(t("Where it should be today", "今天应达到的位置"))}"></i></div>
        <p class="kp-gt ${behind > 0 && o.value < o.target ? "behind" : "ok"}">${esc(pace)} ${esc(proj)}</p>`;
      off(); off = wireCard(el.querySelector(".kp-v"), () => cardHTML(L(o.label, t), [[t("Now", "现在"), fmt(o.value, o), true], [t("Goal", "目标"), fmt(o.target, o)], [t("Expected today", "今天应达到"), fmt(expected, o)], [t("Rate", "速度"), t(`${fmt(rate * 864e5, o)} a day`, `每天 ${fmt(rate * 864e5, o)}`)], [t("Due", "截止"), df(o.due)]]));
      const f = el.querySelector(".kp-gfill"); if (intro !== false && !reduced()) f.animate([{ clipPath: "inset(0 100% 0 0 round 0 3px 3px 0)" }, { clipPath: "inset(0 0 0 0 round 0 3px 3px 0)" }], { duration: 700, easing: EASE });
    };
    draw();
    const mo = new MutationObserver(() => el.isConnected && draw(false)); mo.observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
    return { el, destroy() { mo.disconnect(); off(); el.remove(); } };
  }

  /* ---------------------------------------------------------------- data shapes (notes/dataviews-shapes.md) */
  // timeSeries → one tile per series (latest point, the one before, the path); values → the mean with n;
  // byCategory / partWhole → the total, or the share of the largest part; ranked → the leader's score
  function fromShape(env, o = {}) {
    const R = env.roles || {}, rows = env.rows || [], m = env.measure || {}, kind = m.domain && m.domain[0] === 0 && m.domain[1] === 1 ? "share" : m.type === "count" ? "count" : "number";
    const better = m.better === "down" ? "down" : "up", t = o.t || tDef, label = m.label ? { en: m.label, zh: m.zh || m.label } : String(R.value || "value");
    if (env.shape === "timeSeries") {
      const by = new Map(); rows.forEach((r) => { const k = R.series ? String(r[R.series]) : "_"; if (!by.has(k)) by.set(k, []); by.get(k).push(r); });
      return [...by].map(([k, rs]) => { rs = rs.slice().sort((a, b) => +new Date(a[R.time]) - +new Date(b[R.time])); const vs = rs.map((r) => r[R.value]).filter(isNum), last = rs[rs.length - 1], prev = rs[rs.length - 2];
        return { label: k === "_" ? label : k, value: last ? last[R.value] : null, kind, better, spark: vs, prev: prev ? { value: prev[R.value], label: new Date(prev[R.time]).toLocaleDateString(zh() ? "zh-CN" : "en-GB", { day: "numeric", month: "short" }) } : null }; });
    }
    if (env.shape === "values") { const vs = rows.map((r) => r[R.value]).filter(isNum), mean = vs.reduce((a, b) => a + b, 0) / (vs.length || 1);
      return [{ label: { en: `Mean ${L(label, (e) => e)}`, zh: `平均${L(label, (e, z) => z || e)}` }, value: vs.length ? mean : null, kind: kind === "share" ? "number" : kind, base: { of: vs.length, unit: ["items", "个条目"] }, better }]; }
    if (env.shape === "byCategory" || env.shape === "partWhole") { const vs = rows.map((r) => r[R.value]).filter(isNum), tot = vs.reduce((a, b) => a + b, 0), top = rows.slice().sort((a, b) => b[R.value] - a[R.value])[0];
      return env.shape === "partWhole" && top ? [{ label: { en: `${top[R.category]} share`, zh: `${top[R.category]} 占比` }, value: top[R.value] / (tot || 1), kind: "share", base: { n: top[R.value], of: tot } }] : [{ label: { en: "Total", zh: "合计" }, value: tot, kind: "count", base: { of: rows.length, unit: ["categories", "个类别"] } }]; }
    if (env.shape === "ranked") { const top = rows.slice().sort((a, b) => (better === "down" ? a[R.value] - b[R.value] : b[R.value] - a[R.value]))[0];
      return top ? [{ label: { en: `Leader: ${top[R.item]}`, zh: `第一：${top[R.item]}` }, value: top[R.value], kind, better, cohort: { values: rows.map((r) => ({ id: String(r[R.item]), v: r[R.value] })), me: String(top[R.item]) } }] : []; }
    return [];
  }
  const fits = (shape, s = {}) => (/^(timeSeries|values|byCategory|partWhole|ranked)$/.test(shape) ? (shape === "timeSeries" && (s.nS || 1) > 8 ? { ok: false, why: ["Over 8 series: one tile each is a wall; show the top few.", "超过 8 个系列：每个一张卡片太多；只显示前几个。"] } : { ok: true, why: ["A headline number with its change and base.", "一个主数字，带变化和基数。"] }) : { ok: false, why: ["This shape has no single headline number.", "这种数据没有单个主数字。"] });

  /* panel(el, { status, statusNote, t }): one evidence label for every KPI.tile mounted in el (call it before the
     tiles). The label sits after the tiles (.kp-sev); returns { el: label, set({ status, statusNote }) }. */
  function panel(el, o0) {
    const o = Object.assign({ t: tDef }, o0); el.dataset.kpEv = o.status || ""; el._kpEv = o;
    const lab = document.createElement("div"); lab.className = "kp-sev kp-pev"; el.appendChild(lab);
    const draw = () => { lab.innerHTML = statusHTML(o, o.t); el.appendChild(lab); };
    draw(); new MutationObserver((ms) => { if (ms.some((m) => [...m.addedNodes].some((n) => n !== lab))) draw(); }).observe(el, { childList: true });
    return { el: lab, set(v) { Object.assign(o, v); el.dataset.kpEv = o.status || ""; draw(); } };
  }
  global.KPI = { tile, strip, panel, sentence, compare, goal, counter, delta, fmt, fromShape, fits };
})(typeof window !== "undefined" ? window : globalThis);
