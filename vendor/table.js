/* DataTable: the one table component. Every table on a site — a 3-row summary or a 2,000-row sheet — is this,
   with the same abilities everywhere:
   - sort that can be turned off (header click: ascending → descending → off), several keys (shift-click, ①②③),
     a Sort menu (reorder, flip, remove, add, reset, clear) and an order line under the table;
   - columns: resize (min 44 px, live px readout, double-click resets), hide / show / reorder (Columns menu),
     drag a header to move its column; the first column stays first and frozen;
   - rows: drag ⠿ into a manual order, resize a row by its bottom edge; Fit rows (as many as the block holds);
   - sticky opaque header and first column (one solid band, no gaps), ellipsis with the full text on hover,
     click a cut-off cell to read it, click any other cell to open the whole row;
   - scale cells show their maximum (3/4) with ⓘ on the header for the levels; total rows stay at the bottom,
     never smaller than other rows; a summary tooltip per row; ⤓ downloads the rows shown as CSV.
   Small tables (≤ 8 rows, or mode: "compact") show the same controls compactly: Sort, Columns and ⤓ appear on
   the header strip while the pointer is over the table; no pager, no Fit.

     const dt = DataTable(host, {
       id: "results", name: "results",           // name → download file name
       rows: [{ id: "item-1", score: .8, … }],   // rows with _total: true stay at the bottom
       cols: [{ k: "id", label: "Item", w: 96 }, { k: "score", label: "Score", r: true, fmt, cell, max: 1 }, …],
       mode: "auto" | "full" | "compact", height: 340, per: "fit" | 10 | 25 | 50 | "all", fill: 1.4,
       defaultSort: [["group", 1], ["score", -1]], defaultText: ["group, then score high → low", "…"],
       toggles: [{ label, zh, test: (r) => bool }], rowTip: (r) => html, onOpen: (r) => {}, bands: "<th>…</th>",
       shrink: true,                             // narrow text columns to fit the block (default: compact tables only)
       // optional hooks: t(en, zh), showTip / hideTip, popover(anchor, html, {width}) / closePop, flip, flash,
       // reduced(), storage {get, set}, storageKey, getParam / setParam (URL state), urlPrefix, onLang(fn), fitTo
     });
     dt.setRows(rows); dt.draw(); dt.state; dt.csv(); dt.download();

   Column options: k, label (text, html or a function for the current language), w (else sized to content, 44–320 px), r (right, tabular), c (centre), mono, hidden,
   nosort, wrap (multi-line cell), fmt(v, r) → html, text(v, r) → plain text for width / tooltip / CSV,
   csv(v, r), cell(v, r) → background, tint ("--sky-soft"), tip (header tooltip), cellTip(v, r),
   sortv(r), max (show "/max"), scale { max, levels: [[n, name, meaning]], note }. */
(function (global) {
  const CIRC = "①②③④⑤⑥⑦⑧";
  const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const h = (html) => { const t = document.createElement("template"); t.innerHTML = html.trim(); return t.content.firstElementChild; };
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const plain = (html) => String(html ?? "").replace(/<[^>]*>/g, "");
  const labOf = (c) => (typeof c.label === "function" ? c.label() : c.label);   // a function follows the page language
  const IC = {
    sort: '<path d="M7 5v14M4 8l3-3 3 3M17 19V5M14 16l3 3 3-3"/>', cols: '<rect x="3.5" y="4.5" width="17" height="15" rx="3"/><path d="M9.5 4.5v15M14.5 4.5v15"/>',
    dl: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>', x: '<path d="M6 6l12 12M18 6 6 18"/>',
  };
  const ic = (n) => `<svg class="dt-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${IC[n]}</svg>`;

  // fallbacks when the host page brings no tooltip / popover / motion helpers of its own
  let tipEl = null;
  const ownTip = {
    show(html, e) { if (!tipEl) { tipEl = h('<div class="dt-tip"></div>'); document.body.append(tipEl); }
      tipEl.innerHTML = html; tipEl.classList.add("on");
      tipEl.style.left = Math.min(e.clientX + 12, innerWidth - tipEl.offsetWidth - 8) + "px"; tipEl.style.top = Math.min(e.clientY + 16, innerHeight - tipEl.offsetHeight - 8) + "px"; },
    hide() { tipEl && tipEl.classList.remove("on"); },
  };
  let ownPop = null;
  const closeOwnPop = () => { if (ownPop) { document.removeEventListener("pointerdown", ownPop._off, true); ownPop.remove(); ownPop = null; } };
  function openOwnPop(anchor, html, opt = {}) {
    closeOwnPop();
    const p = h(`<div class="dt-pop" role="dialog"></div>`); p.innerHTML = html; if (opt.width) p.style.width = opt.width + "px"; document.body.append(p);
    const r = anchor.getBoundingClientRect(); p.style.left = Math.max(12, Math.min(innerWidth - p.offsetWidth - 12, r.left)) + "px"; p.style.top = r.bottom + 8 + "px";
    p._off = (e) => { if (!p.contains(e.target) && !anchor.contains(e.target)) closeOwnPop(); };
    setTimeout(() => document.addEventListener("pointerdown", p._off, true));
    ownPop = p; return p;
  }
  addEventListener("keydown", (e) => { if (e.key === "Escape") closeOwnPop(); });
  const ownFlip = (els, mutate, dur = 220) => {
    const first = new Map(els.map((e) => [e, e.getBoundingClientRect()])); mutate();
    els.forEach((e) => { const a = first.get(e), b = e.getBoundingClientRect(); const dy = a.top - b.top; if (Math.abs(dy) > 0.5) e.animate([{ transform: `translateY(${dy}px)` }, { transform: "none" }], { duration: dur, easing: "cubic-bezier(.22,.8,.24,1)" }); });
  };
  const ownFlash = (el) => { el.classList.remove("dt-flash"); void el.offsetWidth; el.classList.add("dt-flash"); setTimeout(() => el.classList.remove("dt-flash"), 1300); };
  const lsStore = { get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* private mode */ } } };
  const blockSel = (e) => e.preventDefault();          // no text selection mid-drag, without restyling the page
  const holdSel = (on) => (on ? document.addEventListener("selectstart", blockSel) : document.removeEventListener("selectstart", blockSel));
  let readout;
  const showReadout = (txt, e) => { if (!readout) { readout = h('<div class="dt-readout"></div>'); document.body.append(readout); }
    readout.textContent = txt; readout.style.transform = `translate(${e.clientX + 14}px, ${e.clientY - 30}px)`; readout.classList.add("on"); };
  const hideReadout = () => readout && readout.classList.remove("on");

  function DataTable(host, opts) {
    const o = Object.assign({ mode: "auto", fill: 1.4, download: true }, opts);
    const t = o.t || ((en) => en), T = (en, zh) => esc(t(en, zh));
    const tip = o.showTip ? { show: o.showTip, hide: o.hideTip || (() => {}) } : ownTip;
    const popover = o.popover || openOwnPop;
    const flip = o.flip || ownFlip, flash = (el) => (o.flash ? o.flash(el, true) : ownFlash(el));
    const reduced = o.reduced || (() => matchMedia("(prefers-reduced-motion: reduce)").matches);
    const store = o.storage || lsStore, key = o.storageKey || "dt." + (o.id || "table");
    const pre = o.urlPrefix || "", getP = (k) => (o.getParam ? o.getParam(pre + k) : null), setP = (k, v) => o.setParam && o.setParam(pre + k, v);
    let rows = o.rows.map((r, i) => (r._i == null ? Object.assign(r, { _i: i }) : r));
    const body = () => rows.filter((r) => !r._total);
    const compact = () => o.mode === "compact" || (o.mode === "auto" && body().length <= 8);
    const MIN = 44;
    // widths: given, or sized to the content (header incl. room for sort marks, the longest value), 44–320 px
    // a header always has room for its label, the sort mark (▾②) and ⓘ, so sorting never cuts the label
    const headW = (c) => Math.round(plain(labOf(c)).length * 7.2 + 28 + 24 + (c.scale ? 14 : 0));
    const natW = (c) => { if (c.w) return Math.max(c.w, headW(c));
      const vals = rows.slice(0, 200).map((r) => (c.text ? c.text(r[c.k], r) : plain(c.fmt ? c.fmt(r[c.k], r) : r[c.k])));
      const longest = Math.max(0, ...vals.map((v) => String(v ?? "").length));
      return Math.max(MIN, headW(c), Math.min(c.wrap ? 360 : 320, Math.round(longest * 7.1 + 30))); };
    const byK = Object.fromEntries(o.cols.map((c) => [c.k, c]));
    const parseSort = (s) => s.split(",").filter(Boolean).map((x) => { const [k, d] = x.split(":"); return [k, d === "-" ? -1 : 1]; }).filter(([k]) => byK[k]);
    const defSort = (o.defaultSort || []).map((x) => x.slice());
    const saved = store.get(key + ".s", {});
    const st = {
      W: Object.assign(Object.fromEntries(o.cols.map((c) => [c.k, natW(c)])), store.get(key + ".w", {})),
      sort: getP("ss") != null ? (getP("ss") === "none" ? [] : parseSort(getP("ss"))) : saved.sort || defSort.map((x) => x.slice()),
      order: (getP("sc") || "").split(",").filter((k) => byK[k]).length ? getP("sc").split(",").filter((k) => byK[k]) : (saved.order || o.cols.map((c) => c.k)).filter((k) => byK[k]),
      hidden: new Set(getP("sh") != null ? (getP("sh") === "none" ? [] : getP("sh").split(",").filter((k) => byK[k])) : saved.hidden || o.cols.filter((c) => c.hidden).map((c) => c.k)),
      manual: getP("sm") ? getP("sm").split(".").map(Number) : saved.manual || null,
      per: saved.per || o.per || "fit", page: 0, tog: new Set(), fixed: false,
    };
    o.cols.forEach((c) => { if (!st.order.includes(c.k)) st.order.push(c.k); });
    const rowH = {};
    const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
    const persist = () => {
      store.set(key + ".w", st.W);
      store.set(key + ".s", { sort: st.sort, order: st.order, hidden: [...st.hidden], manual: st.manual, per: st.per });
      if (!o.setParam) return;
      setP("ss", same(st.sort, defSort) ? null : st.sort.map(([k, d]) => `${k}:${d > 0 ? "+" : "-"}`).join(",") || "none");
      setP("sc", same(st.order, o.cols.map((c) => c.k)) ? null : st.order.join(","));
      setP("sh", same([...st.hidden].sort(), o.cols.filter((c) => c.hidden).map((c) => c.k).sort()) ? null : [...st.hidden].join(",") || "none");
      // manual order: the full index list for tables up to 120 rows; longer ones keep it in this browser only
      setP("sm", st.manual && st.manual.length <= 120 ? st.manual.join(".") : null);
    };

    host.classList.add("dt-host");
    host.innerHTML = `${o.legend || ""}<div class="dt-bar"></div>
      <div class="dt-outer"><div class="dt-wrap"><table class="dt"><colgroup></colgroup><thead></thead><tbody></tbody></table></div><i class="dt-drop"></i></div>
      <div class="dt-foot"><div class="dt-status"></div><div class="dt-mini"></div></div>`;
    const bar = $(".dt-bar", host), mini = $(".dt-mini", host), tbl = $("table", host), wrap = $(".dt-wrap", host), outer = $(".dt-outer", host), statusEl = $(".dt-status", host);
    const rnW = () => (compact() ? 46 : 58);
    const cols = () => st.order.filter((k) => !st.hidden.has(k)).map((k) => byK[k]);
    const valOf = (c, r) => (c.sortv ? c.sortv(r) : r[c.k]);
    const empty = (x) => x == null || x === "";
    const cmp = (c, a, b) => { const x = valOf(c, a), y = valOf(c, b);
      if (empty(x)) return empty(y) ? 0 : 1; if (empty(y)) return -1;
      return typeof x === "number" && typeof y === "number" ? x - y : String(x).localeCompare(String(y), undefined, { numeric: true }); };
    function sorted() {
      const out = body().filter((r) => [...st.tog].every((k) => o.toggles[k].test(r)));
      if (st.manual) { const pos = new Map(st.manual.map((i, k) => [i, k])); out.sort((a, b) => (pos.get(a._i) ?? 1e9) - (pos.get(b._i) ?? 1e9)); }
      else if (st.sort.length) out.sort((a, b) => { for (const [k, d] of st.sort) { const c = byK[k], v = cmp(c, a, b); if (v) return [valOf(c, a), valOf(c, b)].some(empty) ? v : v * d; } return a._i - b._i; });
      else out.sort((a, b) => a._i - b._i);
      return out;
    }
    let fitN = 12;
    const perN = () => (compact() || o.noPager || st.per === "all" ? 1e9 : st.per === "fit" ? fitN : +st.per);
    const labelOf = (k) => plain(labOf(byK[k])).replace(/ [↑↓]$/, "");
    const sortLabel = (list) => list.map(([k, d], n) => `${list.length > 1 ? CIRC[n] + " " : ""}${esc(labelOf(k))} ${d > 0 ? "↑" : "↓"}`).join(", ");
    const maxOf = (c) => (c.scale ? c.scale.max : c.max);
    const cellHTML = (c, v, r) => (c.fmt ? c.fmt(v, r) : empty(v) ? (r._total ? "" : `<span class="dt-na">${T("n/a", "无")}</span>`) : maxOf(c) != null ? `<b>${esc(v)}</b><span class="dt-max">/${maxOf(c)}</span>` : esc(v));
    const textOf = (c, v, r) => (c.text ? c.text(v, r) : plain(c.fmt ? c.fmt(v, r) : v ?? ""));

    function chrome() {
      const btns = `${(o.toggles || []).map((g, k) => `<label class="dt-ck"><input type="checkbox" data-tg="${k}" ${st.tog.has(k) ? "checked" : ""}><span class="dt-box"></span>${T(g.label, g.zh)} <b>${body().filter(g.test).length}</b></label>`).join("")}
        <button class="dt-btn js-sortm" data-tip="${T("Sort keys: reorder, flip, remove", "排序条件：调整顺序、方向或删除")}">${ic("sort")}<span>${T("Sort", "排序")}</span><span class="dt-n">${st.manual ? "⠿" : st.sort.length || ""}</span></button>
        <button class="dt-btn js-colm" data-tip="${T("Show, hide and reorder columns", "显示、隐藏或调整列的顺序")}">${ic("cols")}<span>${T("Columns", "列设置")}</span><span class="dt-n">${st.hidden.size ? `${cols().length}/${o.cols.length}` : ""}</span></button>
        ${o.download ? `<button class="dt-btn dt-ib js-dl" data-tip="${T("Download the rows shown as CSV", "把当前显示的行下载为 CSV")}">${ic("dl")}</button>` : ""}`;
      if (compact()) { bar.innerHTML = ""; bar.hidden = true; mini.hidden = false; mini.innerHTML = btns; }
      else {
        bar.hidden = false; mini.hidden = true; mini.innerHTML = "";
        bar.innerHTML = `${o.noPager ? "" : `<span class="dt-lab">${T("Rows", "行数")}</span><span class="dt-seg js-per">${["fit", "10", "25", "50", "all"].map((v) => `<button data-v="${v}" aria-pressed="${String(st.per) === v}"${v === "fit" ? ` data-tip="${T("As many rows as the block holds; resize the block for more", "能放下多少行就显示多少行；把区块拉大能看到更多")}"` : ""}>${v === "fit" ? T("Fit", "适应") : v === "all" ? T("All", "全部") : v}</button>`).join("")}</span><span class="dt-pager js-pg"></span>`}<span style="flex:1"></span>${btns}`;
      }
    }
    function draw() {
      chrome();
      const C = cols(), list = sorted(), N = perN(), pages = Math.max(1, Math.ceil(list.length / N)); st.page = Math.min(st.page, pages - 1);
      const view = list.slice(st.page * N, st.page * N + N).concat(rows.filter((r) => r._total));
      const rn = rnW(), nat = C.reduce((a, c) => a + st.W[c.k], 0), av = (host.clientWidth || 0) - rn - 2;
      // a table grows with its block only up to o.fill × its natural width, so cells never become wide empty bands
      const f = o.fill > 1 && !st.fixed && av > nat ? Math.min(o.fill, av / nat) : 1;
      // a table wider than its block: text columns (not the first, not numbers or centred tags) give up width first,
      // down to max(header, 96 px), and ellipsize; numbers keep theirs. Widths the reader set by hand are kept.
      const Wd = {}; C.forEach((c) => (Wd[c.k] = Math.floor(st.W[c.k] * f)));
      if ((o.shrink ?? compact()) && !st.fixed && av > 0 && nat > av) {   // full sheets scroll sideways instead
        const sh = C.slice(1).filter((c) => !c.r && !c.c), room = (c) => Math.max(0, Wd[c.k] - Math.max(headW(c), 96));
        let deficit = nat - av; const total = sh.reduce((a, c) => a + room(c), 0);
        if (total > 0) sh.forEach((c) => { const cut = Math.min(room(c), Math.round(deficit * room(c) / total)); Wd[c.k] -= cut; });
      }
      tbl.classList.toggle("compact", compact()); tbl.classList.toggle("full", !compact());
      $("colgroup", tbl).innerHTML = `<col style="width:${rn}px">` + C.map((c) => `<col style="width:${Wd[c.k]}px">`).join("");
      tbl.style.width = rn + C.reduce((a, c) => a + Wd[c.k], 0) + "px";
      const sIdx = (k) => st.sort.findIndex((x) => x[0] === k);
      $("thead", tbl).innerHTML = (o.bands ? `<tr class="dt-band"><th class="dt-corner"></th>${o.bands}</tr>` : "") +
        `<tr class="dt-hd"><th class="dt-corner" data-tip="${T("Row number · drag ⠿ to reorder rows", "行号 · 拖动 ⠿ 调整行的顺序")}">#</th>${C.map((c, i) => { const n = sIdx(c.k), on = n >= 0 && !st.manual;
          const htip = c.tip ? esc(c.tip) : i ? T("Click to sort (again: descending, a third time: off) · shift-click adds a key · drag to move", "点击排序（再点降序，第三次取消）· Shift 点击再加一个排序条件 · 拖动可移动列") : T("Click to sort · shift-click adds a key · this column stays first", "点击排序 · Shift 点击再加一个排序条件 · 此列始终在最前");
          return `<th class="dt-sort ${c.r ? "r" : ""} ${c.c ? "c" : ""} ${i === 0 ? "dt-first" : ""} ${on ? "sorted" : ""}" data-k="${c.k}" style="${i === 0 ? `left:${rn}px;` : ""}" data-tip="${htip}"><span class="dt-hl">${labOf(c)}</span>${c.scale ? `<button class="dt-info js-scale" data-k="${c.k}" data-tip="${T(`What 1–${c.scale.max} means`, `1–${c.scale.max} 各代表什么`)}">ⓘ</button>` : ""}${on ? `<span class="dt-ar">${st.sort[n][1] > 0 ? "▴" : "▾"}${st.sort.length > 1 ? CIRC[n] : ""}</span>` : ""}<span class="dt-cg" data-k="${c.k}"></span></th>`; }).join("")}</tr>`;
      if (o.bands) { const h1 = $("thead tr.dt-band", tbl).offsetHeight || 28; $$("thead tr.dt-hd th", tbl).forEach((x) => (x.style.top = h1 + "px")); }
      $("tbody", tbl).innerHTML = view.map((r, i) => `<tr data-i="${r._i}" class="${r._total ? "dt-total" : ""}" style="${rowH[r._i] ? `height:${rowH[r._i]}px;` : ""}" ${o.rowTip && !r._total ? `data-tip="${esc(o.rowTip(r))}"` : ""}><td class="dt-rn">${!r._total ? `<span class="js-rg dt-grip" data-tip="${T("Drag to move this row", "拖动移动这一行")}">⠿</span>${st.page * N + i + 1}` : ""}</td>${C.map((c, j) => {
          const v = r[c.k], txt = textOf(c, v, r), long = !c.wrap && txt.length * 7 + 28 > Wd[c.k];
          const bg = c.cell ? c.cell(v, r) : r._total ? "" : c.tint ? `color-mix(in srgb, var(${c.tint}) 60%, var(--paper))` : "";
          const tp = long ? ` data-tip="${esc(txt)}"` : c.cellTip ? ` data-tip="${esc(c.cellTip(v, r))}"` : "";
          const cls = `${c.r ? "r " : ""}${c.c ? "c " : ""}${c.wrap ? "wrap " : ""}${long ? "trunc " : ""}${bg ? "filled " : ""}`;
          const st2 = `${bg ? `background:${bg};` : ""}${c.mono ? "font-family:var(--f-code);" : ""}`;
          return j === 0 ? `<th class="${cls}" style="left:${rn}px;${st2}" data-c="${c.k}"${tp}>${cellHTML(c, v, r)}<span class="dt-rg"></span></th>`
            : `<td class="${cls}" style="${st2}" data-c="${c.k}"${tp}>${cellHTML(c, v, r)}</td>`;
        }).join("")}</tr>`).join("");
      const pg = $(".js-pg", host);
      if (pg) pg.innerHTML = N >= list.length ? `<span class="dt-muted">${T(`${list.length} rows`, `${list.length} 行`)}</span>` : `<button class="dt-btn dt-ib js-pp" ${st.page ? "" : "disabled"}>‹</button><span>${T(`Page ${st.page + 1} / ${pages} · ${list.length} rows`, `第 ${st.page + 1} / ${pages} 页 · ${list.length} 行`)}</span><button class="dt-btn dt-ib js-np" ${st.page < pages - 1 ? "" : "disabled"}>›</button>`;
      // the order line: which order is on, always in words
      const isDef = same(st.sort, defSort), parts = [];
      if (st.manual) parts.push(`<b>${T("Manual order", "手动顺序")}</b> <span class="dt-muted">${T("(rows you dragged)", "（按你拖动的顺序）")}</span> · <button class="dt-lnk js-clm">${T("Clear", "清除")}</button>`);
      else if (!st.sort.length) parts.push(`${T("No sort: rows in their original order", "未排序：保持原始顺序")}${defSort.length ? ` · <button class="dt-lnk js-rs">${T("Back to the default order", "恢复默认顺序")}</button>` : ""}`);
      else if (isDef) parts.push(`${T("Default order", "默认顺序")}: ${o.defaultText ? T(o.defaultText[0], o.defaultText[1]) : sortLabel(defSort)} · <button class="dt-lnk js-cs">${T("Clear", "清除")}</button>`);
      else parts.push(`${T("Sorted by", "排序")}: ${sortLabel(st.sort)} · <button class="dt-lnk js-cs">${T("Clear", "清除")}</button>${defSort.length ? ` · <button class="dt-lnk js-rs">${T("Reset to default", "恢复默认")}</button>` : ""}`);
      // hidden columns are mentioned when they differ from the default set (the Columns button always counts them)
      const defHidden = o.cols.filter((c) => c.hidden).map((c) => c.k).sort();
      if (st.hidden.size && !same([...st.hidden].sort(), defHidden)) parts.push(`${T(`${st.hidden.size} column${st.hidden.size > 1 ? "s" : ""} hidden`, `隐藏了 ${st.hidden.size} 列`)} · <button class="dt-lnk js-colm">${T("Columns", "列设置")}</button>`);
      if (st.tog.size) { const n = body().length - list.length; parts.push(T(`${n} rows hidden by the filter`, `筛选隐藏了 ${n} 行`)); }
      // a compact table only speaks up when the order is not the plain one
      const quiet = compact() && !st.manual && same([...st.hidden].sort(), o.cols.filter((c) => c.hidden).map((c) => c.k).sort()) && !st.tog.size && (isDef || (!st.sort.length && !defSort.length));
      statusEl.innerHTML = quiet ? "" : parts.join(`<span class="dt-sep"></span>`);
    }

    // Fit: as many rows as the block holds, recomputed once the size has been still for 140 ms
    const box = o.fitTo || host.closest(".panel") || null;
    function fit() {
      if (compact() || o.noPager || st.per !== "fit" || !box) {
        if (compact() || o.noPager) { wrap.style.maxHeight = o.height ? o.height + "px" : ""; return; }
        /* numeric rows-per-page and "all": the block grows with the viewport instead of a fixed inner
           box; beyond that cap the rows scroll inside under the frozen header (design brief §4) */
        const cap = Math.max(300, Math.floor(innerHeight - 250));
        wrap.style.maxHeight = (o.height && st.per === "fit" ? o.height : cap) + "px";
        return;
      }
      // the sheet takes exactly the height the block has left after everything else in it (text above, status
      // line and notes below), so the block is filled with no empty band and nothing pushed out of it
      const inner = box.querySelector(".ph-body") || box;
      const ir = inner.getBoundingClientRect(), cs = getComputedStyle(inner);
      const contentH = Math.max(0, ...[...inner.children].map((c) => c.getBoundingClientRect().bottom)) - ir.top + inner.scrollTop + (parseFloat(cs.paddingBottom) || 0);
      const rest = contentH - wrap.offsetHeight, bodyH = inner.clientHeight;
      // a block whose height follows its content (no height set) gives the sheet a comfortable 10 rows instead
      const hh0 = $("thead", tbl).offsetHeight || 30, rh0 = $("tbody tr", tbl)?.offsetHeight || 30;
      const auto = !box.style.height && !o.fitTo;
      const avail = auto ? hh0 + rh0 * Math.min(10, body().length) + 6 : Math.max(140, bodyH - rest);
      const hh = $("thead", tbl).offsetHeight || 30, sb = wrap.offsetHeight - wrap.clientHeight;
      const tot = $("tbody tr.dt-total", tbl)?.offsetHeight || 0, base = cols().some((c) => c.wrap) ? rh0 : 30;
      const room = avail - hh - sb - tot, n = Math.max(3, Math.floor(room / base));
      // when more rows wait on the next page, the rows grow by a few px so the last one ends at the block's
      // bottom edge (the pager and order line sit right under it, no empty band)
      tbl.style.setProperty("--dt-rh", (!auto && body().length > n ? Math.min(base + 8, Math.floor(room / n * 4) / 4) : base) + "px");
      wrap.style.maxHeight = avail + "px";
      if (n !== fitN) { fitN = n; draw(); }
      edges();
    }
    // a sheet wider than its block scrolls inside it; a soft fade on the side that has more columns says so
    const edges = () => { const x = wrap.scrollLeft, m = wrap.scrollWidth - wrap.clientWidth;
      outer.classList.toggle("more-r", m > 1 && x < m - 1); outer.classList.toggle("more-l", x > 1); };
    wrap.addEventListener("scroll", edges, { passive: true });
    let rT = 0, lw = 0;
    const ro = new ResizeObserver(() => { clearTimeout(rT); rT = setTimeout(() => { if (!host.isConnected) return; if (o.fill > 1 && host.clientWidth !== lw) { lw = host.clientWidth; draw(); } fit(); }, 140); });
    ro.observe(host); if (box && box !== host) ro.observe(box);

    // reorder a short list (sort keys, columns) by its ⠿ grip; neighbours glide out of the way
    function dragList(boxEl, sel, onDrop) {
      boxEl.addEventListener("pointerdown", (e) => {
        const g = e.target.closest(".js-dg"); if (!g) return; const it = g.closest(sel); if (!it) return;
        e.preventDefault(); holdSel(true); it.classList.add("lifting");
        const oy = e.clientY - it.getBoundingClientRect().top; let last = e, raf = 0;
        const step = () => { raf = 0;
          const list = $$(sel, boxEl), cur = list.indexOf(it); let to = cur;
          list.forEach((x, k) => { if (x === it) return; const r = x.getBoundingClientRect(), mid = r.top + r.height / 2;
            if (k < cur && last.clientY < mid) to = Math.min(to, k); if (k > cur && last.clientY > mid) to = Math.max(to, k); });
          if (to !== cur) flip(list.filter((x) => x !== it), () => (to > cur ? list[to].after(it) : list[to].before(it)), 200);
          it.style.transform = ""; const nat = it.getBoundingClientRect().top; it.style.transform = `translateY(${last.clientY - oy - nat}px)`; };
        const mv = (m) => { last = m; if (!raf) raf = requestAnimationFrame(step); };
        const up = () => { removeEventListener("pointermove", mv); removeEventListener("pointerup", up); cancelAnimationFrame(raf); holdSel(false);
          it.classList.remove("lifting"); const ty = parseFloat((it.style.transform.match(/-?[\d.]+/) || [0])[0]); it.style.transform = "";
          if (!reduced() && ty) it.animate([{ transform: `translateY(${ty}px)` }, { transform: "none" }], { duration: 220, easing: "cubic-bezier(.22,.8,.24,1)" });
          onDrop($$(sel, boxEl).map((x) => x.dataset.k)); };
        addEventListener("pointermove", mv); addEventListener("pointerup", up);
      });
    }
    // a popover is filled first, then placed again so it stays inside the window
    const refit = (pop, anchor) => { const r = anchor.getBoundingClientRect(), hh = pop.offsetHeight; let y = r.bottom + 8; if (y + hh > innerHeight - 12) y = Math.max(12, r.top - hh - 8); if (y + hh > innerHeight - 12) y = Math.max(12, innerHeight - 12 - hh); pop.style.top = y + "px";
      pop.style.left = Math.max(12, Math.min(innerWidth - pop.offsetWidth - 12, r.right - pop.offsetWidth)) + "px"; };
    const ck = (label, on, attr) => `<label class="dt-ck"><input type="checkbox" ${on ? "checked" : ""} ${attr}><span class="dt-box"></span>${label}</label>`;
    function sortMenu(anchor) {
      const pop = popover(anchor, `<div class="dt-menu"><h4>${T("Sort", "排序")}</h4><div class="dt-muted dt-mnote">${T("Rows sort by the first key, then the next. Empty values always go last.", "先按第一项排，相同时再看下一项。空值始终排在最后。")}</div><div class="dt-keys js-keys"></div>
        <select class="dt-sel js-add"><option value="">${T("Add a key…", "再加一个排序条件…")}</option>${o.cols.filter((c) => !c.nosort).map((c) => `<option value="${c.k}">${esc(labelOf(c.k))}</option>`).join("")}</select>
        <div class="dt-row">${defSort.length ? `<button class="dt-btn js-rs">${T("Reset to default", "恢复默认")}</button>` : ""}<button class="dt-btn ghost js-cs">${T("Clear", "清除")}</button></div>
        ${defSort.length ? `<div class="dt-muted dt-mnote">${T("Default", "默认")}: ${o.defaultText ? T(o.defaultText[0], o.defaultText[1]) : sortLabel(defSort)}</div>` : ""}</div>`, { width: 330 });
      const keys = () => { $(".js-keys", pop).innerHTML = st.sort.length ? st.sort.map(([k, d], n) => `<div class="dt-key" data-k="${k}"><span class="js-dg dt-grip">⠿</span><b>${CIRC[n]}</b><span style="flex:1">${esc(labelOf(k))}</span>
          <button class="dt-btn dt-ib ghost js-dir" data-tip="${d > 0 ? T("Ascending · click for descending", "升序 · 点击改为降序") : T("Descending · click for ascending", "降序 · 点击改为升序")}">${d > 0 ? "↑" : "↓"}</button><button class="dt-btn dt-ib ghost js-up" ${n ? "" : "disabled"}>▴</button><button class="dt-btn dt-ib ghost js-down" ${n < st.sort.length - 1 ? "" : "disabled"}>▾</button><button class="dt-btn dt-ib ghost js-rm" data-tip="${T("Remove this key", "删除这个条件")}">${ic("x")}</button></div>`).join("")
          : `<div class="dt-empty">${st.manual ? T("Manual order is on. Add a key to sort instead.", "现在是手动顺序。加一个排序条件，就会改回自动排序。") : T("No sort. Rows keep their original order.", "未排序，行保持原始顺序。")}</div>`;
        $$(".js-add option", pop).forEach((op) => (op.disabled = !!op.value && st.sort.some((x) => x[0] === op.value))); };
      const apply = () => { st.manual = null; st.page = 0; draw(); persist(); keys(); };
      pop.addEventListener("click", (e) => { const row = e.target.closest(".dt-key"), k = row?.dataset.k, n = st.sort.findIndex((x) => x[0] === k);
        if (e.target.closest(".js-dir")) { st.sort[n][1] *= -1; apply(); }
        else if (e.target.closest(".js-up") && n > 0) { [st.sort[n - 1], st.sort[n]] = [st.sort[n], st.sort[n - 1]]; apply(); }
        else if (e.target.closest(".js-down") && n < st.sort.length - 1) { [st.sort[n + 1], st.sort[n]] = [st.sort[n], st.sort[n + 1]]; apply(); }
        else if (e.target.closest(".js-rm")) { st.sort.splice(n, 1); apply(); }
        else if (e.target.closest(".js-rs")) { st.sort = defSort.map((x) => x.slice()); apply(); }
        else if (e.target.closest(".js-cs")) { st.sort = []; apply(); } });
      $(".js-add", pop).onchange = (e) => { if (e.target.value) { st.sort.push([e.target.value, 1]); e.target.value = ""; apply(); } };
      dragList($(".js-keys", pop), ".dt-key", (ks) => { st.sort = ks.map((k) => st.sort.find((x) => x[0] === k)); apply(); });
      keys(); refit(pop, anchor);
    }
    function colMenu(anchor) {
      const pop = popover(anchor, `<div class="dt-menu"><h4>${T("Columns", "列设置")}</h4><div class="dt-muted dt-mnote">${T("Tick to show, drag ⠿ to reorder. The first column stays first and frozen.", "勾选要显示的列，拖动 ⠿ 调整顺序。第一列始终在最前面。")}</div><div class="dt-keys js-cl"></div>
        <div class="dt-row"><button class="dt-btn js-call">${T("Show all", "全部显示")}</button><button class="dt-btn ghost js-cdef">${T("Default columns", "默认列")}</button></div></div>`, { width: 300 });
      const list = () => { $(".js-cl", pop).innerHTML = st.order.map((k, n) => `<div class="dt-key${n ? "" : " fixed"}" data-k="${k}">${n ? `<span class="js-dg dt-grip">⠿</span>${ck(esc(labelOf(k)), !st.hidden.has(k), `data-ck="${k}"`)}` : `<span class="dt-grip" style="opacity:.25">⠿</span><b style="flex:1">${esc(labelOf(k))}</b><span class="dt-muted">${T("always shown", "始终显示")}</span>`}</div>`).join(""); };
      pop.addEventListener("change", (e) => { const k = e.target.dataset.ck; if (!k) return; e.target.checked ? st.hidden.delete(k) : st.hidden.add(k); draw(); fit(); persist(); });
      pop.addEventListener("click", (e) => { if (e.target.closest(".js-call")) st.hidden.clear(); else if (e.target.closest(".js-cdef")) { st.hidden = new Set(o.cols.filter((c) => c.hidden).map((c) => c.k)); st.order = o.cols.map((c) => c.k); } else return; draw(); fit(); persist(); list(); });
      dragList($(".js-cl", pop), ".dt-key:not(.fixed)", (ks) => { st.order = [st.order[0], ...ks]; draw(); persist(); });
      list(); refit(pop, anchor);
    }
    function scalePop(anchor, c) {
      const pop = popover(anchor, `<div class="dt-menu"><h4>${esc(labelOf(c.k))} · 1–${c.scale.max}</h4>${c.scale.levels.map(([n, nm, d]) => `<div class="dt-lv"><b style="${c.cell ? `background:${c.cell(n)}` : ""}">${n}/${c.scale.max}</b><div><b>${esc(nm)}</b><div class="dt-muted">${esc(d)}</div></div></div>`).join("")}${c.scale.note ? `<div class="dt-muted dt-mnote">${esc(c.scale.note)}</div>` : ""}</div>`, { width: 340 });
      refit(pop, anchor);
    }
    // a cut-off cell shows its text; any other cell opens the whole row (or calls onOpen)
    function inspect(tr, cell) {
      const r = rows.find((x) => x._i == tr.dataset.i); if (!r || r._total) return;
      const col = cell && cell.classList.contains("trunc") ? byK[cell.dataset.c] : null;
      if (!col && o.onOpen) return o.onOpen(r);
      $$("tr.sel", tbl).forEach((x) => x.classList.remove("sel")); tr.classList.add("sel"); $(".dt-insp", outer)?.remove();
      const bodyH = col ? `<div class="dt-full">${esc(textOf(col, r[col.k], r))}</div>` : `<div class="dt-rec">${cols().map((c) => `<div class="dt-muted">${labOf(c)}</div><div>${cellHTML(c, r[c.k], r)}</div>`).join("")}</div>`;
      const ins = h(`<div class="dt-insp"><div class="dt-row" style="margin:0 0 8px"><b>${esc(textOf(o.cols[0], r[o.cols[0].k], r))}${col ? " · " + esc(labelOf(col.k)) : ""}</b><span style="flex:1"></span><button class="dt-btn dt-ib ghost js-icl" data-tip="${T("Close (Esc)", "关闭（Esc）")}">${ic("x")}</button></div>${bodyH}</div>`);
      outer.append(ins); tip.hide();
    }
    const closeInsp = () => { const ins = $(".dt-insp", outer); if (ins) { ins.remove(); $$("tr.sel", tbl).forEach((x) => x.classList.remove("sel")); return true; } return false; };
    const onKey = (e) => { if (e.key === "Escape" && host.isConnected) closeInsp(); };
    addEventListener("keydown", onKey);

    // CSV of the rows shown: after the filter and the sort, all pages, visible columns, total rows last
    function csv() {
      const C = cols(), q = (s) => { s = String(s ?? ""); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
      const lines = [C.map((c) => q(labelOf(c.k))).join(",")];
      sorted().concat(rows.filter((r) => r._total)).forEach((r) => lines.push(C.map((c) => q(c.csv ? c.csv(r[c.k], r) : c.text ? c.text(r[c.k], r) : r[c.k])).join(",")));
      return lines.join("\n");
    }
    function download() {
      const d = new Date(), stamp = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
      const name = `${String(o.name || o.id || "table").replace(/[^\w.-]+/g, "_")}${st.tog.size || st.hidden.size ? "_filtered" : ""}_${stamp}.csv`;
      const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob(["﻿" + csv()], { type: "text/csv;charset=utf-8" })); a.download = name;
      document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
      return name;
    }

    let dragged = false;
    host.addEventListener("click", (e) => {
      if (e.target.closest(".js-pp")) { st.page--; draw(); return; }
      if (e.target.closest(".js-np")) { st.page++; draw(); return; }
      const per = e.target.closest(".js-per button"); if (per) { st.per = per.dataset.v === "all" || per.dataset.v === "fit" ? per.dataset.v : +per.dataset.v; st.page = 0; draw(); fit(); persist(); return; }
      if (e.target.closest(".js-sortm")) return sortMenu(e.target.closest(".js-sortm"));
      if (e.target.closest(".js-colm")) return colMenu(e.target.closest(".js-colm"));
      if (e.target.closest(".js-dl")) { download(); return; }
      if (e.target.closest(".js-icl")) { closeInsp(); return; }
      if (e.target.closest(".js-clm")) { st.manual = null; draw(); persist(); return; }
      if (e.target.closest(".js-cs")) { st.sort = []; st.manual = null; draw(); persist(); return; }
      if (e.target.closest(".js-rs")) { st.sort = defSort.map((x) => x.slice()); st.manual = null; draw(); persist(); return; }
      const sc = e.target.closest(".js-scale"); if (sc) { e.stopPropagation(); return scalePop(sc, byK[sc.dataset.k]); }
      const th = e.target.closest("thead th.dt-sort");
      if (th && !e.target.closest(".dt-cg")) {
        if (dragged) { dragged = false; return; }
        const k = th.dataset.k; if (byK[k].nosort) return;
        const n = st.sort.findIndex((x) => x[0] === k);
        // ascending → descending → off; shift adds or cycles one key without touching the others
        if (e.shiftKey) { if (n < 0) st.sort.push([k, 1]); else if (st.sort[n][1] > 0) st.sort[n][1] = -1; else st.sort.splice(n, 1); }
        else if (n >= 0 && st.sort.length === 1 && !st.manual) { if (st.sort[0][1] > 0) st.sort[0][1] = -1; else st.sort = []; }
        else st.sort = [[k, 1]];
        st.manual = null; st.page = 0; draw(); persist(); return;
      }
      const cell = e.target.closest("tbody td, tbody th");
      if (cell && !e.target.closest(".dt-rg, .js-rg, a, button") && !cell.classList.contains("dt-rn")) inspect(cell.closest("tr"), cell);
    });
    host.addEventListener("change", (e) => { const k = e.target.dataset.tg; if (k == null) return; e.target.checked ? st.tog.add(+k) : st.tog.delete(+k); st.page = 0; draw(); });
    // own tooltips when the page brings none
    if (!o.showTip) {
      host.addEventListener("mouseover", (e) => { const el = e.target.closest("[data-tip]"); if (el && host.contains(el)) tip.show(el.dataset.tip, e); else tip.hide(); });
      host.addEventListener("mouseleave", () => tip.hide());
    }
    tbl.addEventListener("pointerdown", (e) => {
      const g = e.target.closest(".dt-cg, .dt-rg, .js-rg");
      const th = !g && e.target.closest("thead tr.dt-hd th.dt-sort");
      if (th && !e.target.closest(".js-scale")) return headDrag(e, th);
      if (!g) return;
      e.preventDefault(); e.stopPropagation(); holdSel(true); tip.hide();
      if (g.classList.contains("js-rg")) return rowDrag(e, g.closest("tr"));
      const x0 = e.clientX, y0 = e.clientY; let last = e, raf = 0;
      g.classList.add("drag");
      if (g.classList.contains("dt-cg")) {
        // a stretched table: take the widths as they look now, so the edge starts under the pointer
        { const cs = $$("col", tbl); cols().forEach((c, i) => (st.W[c.k] = Math.round(parseFloat(cs[i + 1].style.width)))); st.fixed = true; }
        const k = g.dataset.k, w0 = st.W[k], idx = cols().findIndex((c) => c.k === k) + 1, colEl = $$("col", tbl)[idx], base = rnW() + cols().reduce((a, c) => a + (c.k === k ? 0 : st.W[c.k]), 0);
        const step = () => { raf = 0; tip.hide(); st.W[k] = Math.max(MIN, Math.round(w0 + last.clientX - x0)); colEl.style.width = st.W[k] + "px"; tbl.style.width = base + st.W[k] + "px"; showReadout(`${st.W[k]} px`, last); };
        const mv = (m) => { last = m; if (!raf) raf = requestAnimationFrame(step); };
        const up = () => { removeEventListener("pointermove", mv); removeEventListener("pointerup", up); cancelAnimationFrame(raf); holdSel(false); hideReadout(); g.classList.remove("drag"); persist(); draw(); };
        addEventListener("pointermove", mv); addEventListener("pointerup", up);
      } else {
        const tr = g.closest("tr"), h0 = tr.offsetHeight;
        const step = () => { raf = 0; tip.hide(); const nh = Math.max(24, Math.round(h0 + last.clientY - y0)); tr.style.height = nh + "px"; rowH[tr.dataset.i] = nh; showReadout(`${nh} px`, last); };
        const mv = (m) => { last = m; if (!raf) raf = requestAnimationFrame(step); };
        const up = () => { removeEventListener("pointermove", mv); removeEventListener("pointerup", up); cancelAnimationFrame(raf); holdSel(false); hideReadout(); g.classList.remove("drag"); };
        addEventListener("pointermove", mv); addEventListener("pointerup", up);
      }
    });
    // drag a header to move its column; 6 px before it counts as a drag; the click after a drag is swallowed
    function headDrag(e, th) {
      const k = th.dataset.k; if (k === st.order[0]) return;
      const x0 = e.clientX, y0 = e.clientY; let moving = false, ghost, last = e, raf = 0, to = -1;
      const drop = $(".dt-drop", host);
      const step = () => { raf = 0;
        const hs = $$("thead tr.dt-hd th.dt-sort", tbl).slice(1), orect = outer.getBoundingClientRect();
        ghost.style.transform = `translate(${last.clientX - 30}px, ${last.clientY - 14}px)`; tip.hide();
        let best = null; hs.forEach((hd, n) => { const r = hd.getBoundingClientRect(); [[r.left, n], [r.right, n + 1]].forEach(([x, at]) => { const d = Math.abs(last.clientX - x); if (!best || d < best.d) best = { d, x, at }; }); });
        if (best) { to = best.at; drop.style.transform = `translateX(${Math.max(0, best.x - orect.left - 1.5)}px)`; drop.classList.add("on"); }
        const wr = wrap.getBoundingClientRect(); if (last.clientX > wr.right - 40) wrap.scrollLeft += 12; else if (last.clientX < wr.left + 100) wrap.scrollLeft -= 12; };
      const mv = (m) => { last = m;
        if (!moving) { if (Math.hypot(m.clientX - x0, m.clientY - y0) < 6) return; moving = true; dragged = true; holdSel(true); tip.hide();
          ghost = h(`<div class="dt-ghost">${th.querySelector(".dt-hl").innerHTML}</div>`); document.body.append(ghost); th.classList.add("moving"); }
        if (!raf) raf = requestAnimationFrame(step); };
      const up = () => { removeEventListener("pointermove", mv); removeEventListener("pointerup", up); cancelAnimationFrame(raf);
        if (!moving) return; holdSel(false); ghost.remove(); drop.classList.remove("on");
        const vis = cols().map((c) => c.k).slice(1), from = vis.indexOf(k);
        if (to >= 0 && to !== from && to !== from + 1) {
          const target = vis.filter((x) => x !== k); target.splice(to > from ? to - 1 : to, 0, k);
          st.order = [st.order[0], ...target, ...st.order.filter((x) => st.hidden.has(x) && x !== st.order[0])];
          draw(); persist(); const nh = $(`thead th[data-k="${k}"]`, tbl); if (nh) flash(nh);
        } else draw();
        setTimeout(() => (dragged = false), 0); };
      addEventListener("pointermove", mv); addEventListener("pointerup", up);
    }
    // drag a row by ⠿ into a manual order; neighbours slide aside, the sort is set aside while it is on
    function rowDrag(e, tr) {
      const ids = sorted().map((r) => r._i), off = st.page * Math.min(perN(), ids.length);
      const trs = $$("tbody tr", tbl).filter((x) => !x.classList.contains("dt-total"));
      const from = trs.indexOf(tr), rects = trs.map((x) => x.getBoundingClientRect()), oy = e.clientY - rects[from].top; let last = e, raf = 0, to = from;
      tr.classList.add("lifting");
      const step = () => { raf = 0; tip.hide();
        const y = last.clientY - oy, hh = rects[from].height; to = from;
        rects.forEach((r, n) => { if (n < from && y < r.top + r.height / 2) to = Math.min(to, n); if (n > from && y + hh > r.top + r.height / 2) to = Math.max(to, n); });
        trs.forEach((x, n) => { if (x === tr) return; const shift = from < to && n > from && n <= to ? -hh : from > to && n >= to && n < from ? hh : 0; x.style.transform = shift ? `translateY(${shift}px)` : ""; });
        tr.style.transform = `translateY(${Math.max(rects[0].top - rects[from].top, Math.min(rects[rects.length - 1].top - rects[from].top, y - rects[from].top))}px)`; };
      const mv = (m) => { last = m; if (!raf) raf = requestAnimationFrame(step); };
      const up = () => { removeEventListener("pointermove", mv); removeEventListener("pointerup", up); cancelAnimationFrame(raf); holdSel(false);
        trs.forEach((x) => (x.style.transform = "")); tr.classList.remove("lifting");
        if (to !== from) { const [m] = ids.splice(off + from, 1); ids.splice(off + to, 0, m); st.manual = ids; persist(); draw();
          const nt = $(`tbody tr[data-i="${m}"]`, tbl); if (nt) flash(nt); } };
      addEventListener("pointermove", mv); addEventListener("pointerup", up);
    }
    tbl.addEventListener("dblclick", (e) => { const g = e.target.closest(".dt-cg"); if (!g) return; const c = byK[g.dataset.k];
      st.W[c.k] = natW(c); st.fixed = false; persist(); draw(); });

    draw(); requestAnimationFrame(fit);
    if (o.onLang) o.onLang(() => { if (host.isConnected) draw(); });
    return {
      el: host, draw, fit, csv, download,
      get state() { return { sort: st.sort.map((x) => x.slice()), order: st.order.slice(), hidden: [...st.hidden], manual: st.manual ? st.manual.slice() : null, per: st.per, widths: { ...st.W } }; },
      setRows(next) { rows = next.map((r, i) => (r._i == null ? Object.assign(r, { _i: i }) : r)); st.manual = null; draw(); fit(); },
      destroy() { ro.disconnect(); removeEventListener("keydown", onKey); host.innerHTML = ""; },
    };
  }
  global.DataTable = DataTable;
})(window);
