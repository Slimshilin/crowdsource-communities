/* Collection: the same items as a list (the one table component, ../table/table.js) or as a grid of cards, a switch
   between the two, and a morph in which each item glides from its row to its card and back. Search, facet filters
   and the sort are shared by both views: sorting the table re-orders the cards, Order on the Arrange bar
   (../controls/arrange.js) sorts both; it is the collection's only sort control.
   View, card style, search, filters and sort live in the URL (getParam / setParam, or the hash) and localStorage.
   Needs tokens.css, ../table/table.css + table.js, collection.css. Optional: ../brand-icons/ (logo badges) and
   references/effects.css (metric tiles lift in their own colour). */
(function (global) {
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const GLIDE = "cubic-bezier(.22,.8,.24,1)";
  const MIN = { summary: 250, metric: 170, compact: 260 }, GAP = 12, CAP = 1.7;
  const hashQ = () => new URLSearchParams(location.hash.split("?")[1] || "");
  const hashSet = (k, v) => { const [path, q] = location.hash.split("?"); const p = new URLSearchParams(q || "");
    if (v == null || v === "") p.delete(k); else p.set(k, v); const s = p.toString(); history.replaceState(null, "", (path || "#") + (s ? "?" + s : "")); };
  const lsStore = { get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} } };
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const ICON = {
    list: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5.5 4h8M5.5 8h8M5.5 12h8"/><circle cx="2.6" cy="4" r=".9"/><circle cx="2.6" cy="8" r=".9"/><circle cx="2.6" cy="12" r=".9"/></svg>',
    cards: '<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="2" y="2.5" width="5" height="5" rx="1.4"/><rect x="9" y="2.5" width="5" height="5" rx="1.4"/><rect x="2" y="9.5" width="5" height="5" rx="1.4"/><rect x="9" y="9.5" width="5" height="5" rx="1.4"/></svg>',
    search: '<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="7" cy="7" r="4.3"/><path d="m10.4 10.4 3.1 3.1"/></svg>',
  };
  for (const [k, n] of [["list", "list"], ["cards", "grid"], ["search", "search"]]) if (window.Icons && Icons.bare && Icons.bare(n)) ICON[k] = Icons.bare(n);

  /* opts: { id, name, items, key: "id", cols (DataTable columns for the list view), defaultSort: [[k, ±1]], defaultText,
       view: "cards" | "list", card: "summary" | "metric" | "compact" | (row, t) => html, designPicker: false,
       fields: { title, sub, brand, chip: { k, tint(v) → "--token-soft", ink(v) → "--token-deep" }, desc,
                 metric: { k, label, zh, fmt(v), max, fill(v) → css colour }, facts: [{ k, label, zh, fmt(v) }] },
       search: [keys], facets: [{ k, label, zh, tint: "--iris-soft", ink: "--iris-deep", get(row), values: [{ v, label, zh }] }],
       sorts: [{ k, dir, label, zh }] (the Order choices on the Arrange bar, after Original), noun: ["model", "models", "模型"],
       arrange: { colour: [row keys], name: row key } (Colour by on the bar; without it the bar has Order and Size),
       onOpen(item), rowTip(row), t(en, zh), showTip, hideTip, popover, closePop, flash, onLang(fn), reduced(),
       getParam(k), setParam(k, v), storage { get, set }, table: { …extra DataTable options },
       colorBy: a field (key or Encode field) naming each item's category or kind: Encode.plan gives every card that
         value's colour (its icon tile's tint and ink, and data-fx-c for the hover glow); values past the hue budget
         share the plan's quiet Other,
       balance: "auto" | true | false (cards of uneven length in balanced columns; "auto" when they differ by > 1.3 ×),
       select: "first" | key | true (one item is selected: its card and row are marked, it stays marked through the morph,
         and the first row names it; "first" opens on the first item shown; a click selects, then calls onOpen), onSelect(item | null),
       empty: [en, zh] (the line an empty collection shows, in both views; default "No models yet; they appear here as they
         are added" from noun),
       slot(el): fills a box at the right end of the first row (a page's quiet Sample control) }
   The first row keeps its places whatever changes: search, the selected item, the count, the view switch (and slot);
   facet chips and the card style sit on the row under it, then the Arrange bar. */
  function Collection(host, opts) {
    // fold: the first view shows three rows of cards and one row summarising the rest (false turns it off)
    const o = Object.assign({ view: "cards", card: "summary", key: "id", search: [], facets: [], sorts: [], fields: {}, noun: ["item", "items", "项"], fold: { rows: 3 } }, opts);
    // an empty collection says what will appear and when (the same line in the cards and the list)
    const EMPTY = o.empty || [`No ${o.noun[1]} yet; they appear here as they are added`, `还没有${o.noun[2]}，添加后会显示在这里`];
    if (o.bare) o.fold = false;
    const t = o.t || ((en, zh) => SlimText.L(zh == null ? en : [en, zh])), T = (en, zh) => esc(t(en, zh));
    const reduced = o.reduced || (() => matchMedia("(prefers-reduced-motion: reduce)").matches);
    const store = o.storage || lsStore, pre = (o.id || "co") + ".";
    // bare: cards only, no toolbar, nothing kept in the URL (for showing a few cards as an example)
    // URL state: your getParam / setParam, else the page starter's (#tab?k=v, Page.param), else the hash's query
    const PG = window.Page && window.Page.param ? window.Page : null;
    const getP = (k) => (o.bare ? null : o.getParam ? o.getParam(pre + k) : PG ? PG.param(pre + k) : hashQ().get(pre + k));
    const setP = (k, v) => (o.bare ? null : o.setParam ? o.setParam(pre + k, v) : PG ? PG.setParam(pre + k, v) : hashSet(pre + k, v));
    const colBy = Object.fromEntries((o.cols || []).map((c) => [c.k, c]));
    const defSort = () => (o.defaultSort || []).map((x) => x.slice());
    const encSort = (s) => s.map(([k, d]) => `${k}:${d > 0 ? "+" : "-"}`).join(",");
    const parseSort = (s) => String(s || "").split(",").filter(Boolean).map((x) => { const [k, d] = x.split(":"); return [k, d === "-" ? -1 : 1]; }).filter(([k]) => colBy[k] || o.sorts.some((z) => z.k === k));
    const parseF = (s) => { const out = {}; String(s || "").split(";").filter(Boolean).forEach((g) => { const [k, v] = g.split(":"); if (k && v) out[k] = new Set(v.split("|").map(decodeURIComponent)); }); return out; };
    // only the separators are escaped; URLSearchParams encodes the rest once
    const encV = (v) => String(v).replace(/[%;:|]/g, encodeURIComponent);
    const encF = () => Object.entries(st.f).filter(([, s]) => s.size).map(([k, s]) => `${k}:${[...s].map(encV).join("|")}`).join(";");

    const st = {
      view: o.bare ? "cards" : getP("v") || store.get(pre + "v", o.view),
      card: o.bare ? o.card : getP("cd") || store.get(pre + "cd", typeof o.card === "string" ? o.card : "custom"),
      q: getP("q") || "",
      unfold: getP("all") === "1",
      f: parseF(getP("f")),
      sort: getP("s") != null ? (getP("s") === "none" ? [] : parseSort(getP("s"))) : defSort(),
    };
    if (st.view !== "list" && st.view !== "cards") st.view = o.view;
    const selecting = !o.bare && o.select != null && o.select !== false;
    let sel = null;   // the selected item's key
    const slot = document.createElement("span"); slot.className = "co-slot";
    if (o.slot && !o.bare) o.slot(slot);
    let items = [], rows = [], dt = null, dtSortStale = false, tableLang = null, rT = 0, alive = true, sizeK = 1, ar = null;

    host.classList.add("co"); host.classList.toggle("co-bare", !!o.bare);
    host.innerHTML = `<div class="co-bar"></div><div class="co-tools"></div><div class="co-status"></div>
      <div class="co-stage"><div class="co-list"></div><div class="co-cards"></div><div class="co-ghosts" aria-hidden="true"></div></div>`;
    const $ = (s) => host.querySelector(s);
    const bar = $(".co-bar"), tools = $(".co-tools"), status = $(".co-status"), stage = $(".co-stage"), listEl = $(".co-list"), cardsEl = $(".co-cards"), ghosts = $(".co-ghosts");

    /* ---------- data, filters, sort ---------- */
    const keyOf = (it) => String(it[o.key]);
    const fv = (fc, r) => String(fc.get ? fc.get(r) : r[fc.k] ?? "");
    const hay = (r) => o.search.map((k) => r[k] ?? "").join(" ").toLowerCase();
    function passes(r, skip) {
      if (st.q && !hay(r).includes(st.q.toLowerCase())) return false;
      for (const fc of o.facets) { if (fc.k === skip) continue; const s = st.f[fc.k]; if (s && s.size && !s.has(fv(fc, r))) return false; }
      return true;
    }
    const shown = () => rows.filter((r) => passes(r));
    const val = (k, r) => { const c = colBy[k]; return c && c.sortv ? c.sortv(r) : r[k]; };
    const empty = (x) => x == null || x === "";
    function sortRows(list) {
      const s = st.sort;
      return list.slice().sort((a, b) => {
        for (const [k, d] of s) { const x = val(k, a), y = val(k, b);
          if (empty(x) || empty(y)) { if (empty(x) && empty(y)) continue; return empty(x) ? 1 : -1; }   // empty values last
          const v = typeof x === "number" && typeof y === "number" ? x - y : String(x).localeCompare(String(y), undefined, { numeric: true });
          if (v) return v * d; }
        return a._i - b._i;
      });
    }
    const labelOf = (k) => { const c = colBy[k], z = o.sorts.find((x) => x.k === k);
      const l = c ? (typeof c.label === "function" ? c.label() : c.label) : z ? SlimText.Lz(z.label, z.zh, t) : k;
      return String(l).replace(/<[^>]+>/g, "").replace(/ [↑↓▴▾]$/, ""); };
    // the sheet's mark: ▴ ascending, ▾ descending, then ① ② when there is more than one key
    const sortText = (s) => s.map(([k, d], n) => `${esc(labelOf(k))} ${d > 0 ? "▴" : "▾"}${s.length > 1 ? "①②③④⑤"[n] || "" : ""}`).join(", ");
    function saveSort() { setP("s", same(st.sort, defSort()) ? null : encSort(st.sort) || "none"); }

    /* ---------- toolbar ---------- */
    function renderBar() {
      const designs = [["summary", "Summary", "摘要"], ["metric", "Metric tile", "指标卡"], ["compact", "Compact", "紧凑"]];
      bar.innerHTML = `<label class="co-search">${ICON.search}<input type="search" value="${esc(st.q)}" placeholder="${T(`Search ${o.noun[1]}`, `搜索${o.noun[2]}`)}" aria-label="${T("Search", "搜索")}"></label>
        <span class="co-selbox" aria-live="polite"></span><span class="co-sp"></span>
        <span class="co-seg co-view" role="radiogroup" aria-label="${T("View", "视图")}"><i class="co-thumb"></i>
          <button type="button" data-v="list" aria-pressed="${st.view === "list"}">${ICON.list}${T("List", "列表")}</button>
          <button type="button" data-v="cards" aria-pressed="${st.view === "cards"}">${ICON.cards}${T("Cards", "卡片")}</button></span>`;
      tools.innerHTML = `<div class="co-facets"></div>${o.designPicker ? `<span class="co-sp"></span><span class="co-seg co-design" role="radiogroup" aria-label="${T("Card style", "卡片样式")}"><i class="co-thumb"></i>${designs.map(([v, en, zh]) => `<button type="button" data-cd="${v}" aria-pressed="${st.card === v}">${T(en, zh)}</button>`).join("")}</span>` : ""}`;
      bar.querySelector(".co-sp").after(status); bar.append(slot);
      if (window.Controls) Controls.searchField(bar.querySelector(".co-search"));
      const inp = bar.querySelector("input");
      inp.addEventListener("input", () => { clearTimeout(rT); rT = setTimeout(() => { st.q = inp.value.trim(); setP("q", st.q || null); limit = PAGE; refresh(true); }, 120); });
      inp.addEventListener("keydown", (e) => { if (e.key === "Escape" && inp.value) { e.stopPropagation(); inp.value = ""; st.q = ""; setP("q", null); refresh(true); } });
      bar.querySelectorAll(".co-view button").forEach((b) => (b.onclick = () => setView(b.dataset.v)));
      tools.querySelectorAll(".co-design button").forEach((b) => (b.onclick = () => setCard(b.dataset.cd)));
      requestAnimationFrame(placeThumbs);
      renderFacets(); renderSel();
    }
    function placeThumbs() {
      host.querySelectorAll(".co-bar .co-seg, .co-tools .co-seg").forEach((sg) => { const on = sg.querySelector('button[aria-pressed="true"]'), th = sg.querySelector(".co-thumb");
        if (!on || !on.offsetWidth) return; th.style.width = on.offsetWidth + "px"; th.style.transform = `translateX(${on.offsetLeft}px)`; });
    }
    // a facet's count says what picking it would leave: counted over the items that pass every other filter
    function renderFacets() {
      const box = tools.querySelector(".co-facets");
      tools.hidden = !o.facets.length && !o.designPicker;
      box.innerHTML = o.facets.map((fc) => {
        const base = rows.filter((r) => passes(r, fc.k)), cnt = new Map();
        base.forEach((r) => cnt.set(fv(fc, r), (cnt.get(fv(fc, r)) || 0) + 1));
        const vals = fc.values ? fc.values : [...new Set(rows.map((r) => fv(fc, r)))].filter((v) => v !== "").map((v) => ({ v }));
        const sel = st.f[fc.k] || new Set();
        return `<span class="co-fg" style="--co-soft:var(${fc.tint || "--accent-soft"});--co-ink:var(${fc.ink || "--accent"})"><span class="co-fl">${T(fc.label, fc.zh)}</span>${vals.map((x) => {
          const n = cnt.get(String(x.v)) || 0, on = sel.has(String(x.v));
          return `<button type="button" class="co-chip${on ? " on" : ""}${n ? "" : " zero"}" data-f="${esc(fc.k)}" data-v="${esc(x.v)}" aria-pressed="${on}">${x.label ? T(x.label, x.zh) : esc(x.v)}<b>${n}</b></button>`; }).join("")}</span>`;
      }).join("");
      box.querySelectorAll(".co-chip").forEach((b) => (b.onclick = () => {
        const s = (st.f[b.dataset.f] ||= new Set()); s.has(b.dataset.v) ? s.delete(b.dataset.v) : s.add(b.dataset.v);
        b.animate([{ transform: "scale(.94)" }, { transform: "scale(1.04)" }, { transform: "none" }], { duration: 300, easing: "cubic-bezier(.34,1.56,.64,1)" });
        setP("f", encF() || null); limit = PAGE; refresh(true);
      }));
    }
    function renderStatus() {
      const n = shown().length, all = rows.length, filtered = st.q || Object.values(st.f).some((s) => s.size);
      const noun = all === 1 ? o.noun[0] : o.noun[1];
      const N = (x) => Number(x).toLocaleString("en-US");
      status.innerHTML = `<span>${filtered ? T(`${N(n)} of ${N(all)} ${noun}`, `${N(all)} 个${o.noun[2]}中显示 ${N(n)} 个`) : T(`${N(all)} ${noun}`, `${N(all)} 个${o.noun[2]}`)}</span>` +
        (filtered && all > n ? `<span class="co-sep"></span><span>${T(`${N(all - n)} hidden by the filters`, `${N(all - n)} 个被筛选隐藏`)}</span>` : "") +
        (st.view === "cards" && !(ar && ar.el.querySelector('[data-ar="order"]')) ? `<span class="co-sep"></span><span>${st.sort.length ? `${T("Order", "顺序")}: ${sortText(st.sort)}` : T("Original order", "原始顺序")}</span>` : "") +
        (filtered ? `<span class="co-sep"></span><button type="button" class="co-lnk js-clear">${T("Clear filters", "清除筛选")}</button>` : "");
      const c = status.querySelector(".js-clear"); if (c) c.onclick = clearFilters;
    }
    /* ---------- selection: one item, marked in both views and named in the first row ---------- */
    const rowOf = (k) => (k == null ? null : rows.find((x) => x._k === k) || null);
    function renderSel() {
      const box = bar.querySelector(".co-selbox"); if (!box) return;
      const r = selecting ? rowOf(sel) : null;
      box.hidden = !r;
      if (!r) { box.innerHTML = ""; return; }
      const hidden = !passes(r), sub = get(F.sub, r);
      box.innerHTML = `<button type="button" class="co-sel${hidden ? " gone" : ""}" title="${T(hidden ? "Selected · hidden by the filters" : "Selected · show it", hidden ? "已选中 · 被筛选隐藏" : "已选中 · 定位到它")}">${badge(r, 18)}<b>${esc(get(F.title, r) || "")}</b>${hidden ? `<span>${T("hidden", "已隐藏")}</span>` : sub ? `<span>${esc(sub)}</span>` : ""}</button><button type="button" class="co-selx" aria-label="${T("Deselect", "取消选中")}">${(window.Icons && Icons.bare && Icons.bare("close")) || '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="m4.5 4.5 7 7m0-7-7 7"/></svg>'}</button>`;
      box.querySelector(".co-sel").onclick = () => reveal(true);
      box.querySelector(".co-selx").onclick = () => select(null);
      fitSel(box);
    }
    // a sub line the chip has no room for leaves whole rather than run under the × (a phone toolbar)
    const fitSel = (box) => { box.classList.remove("co-selfit"); const b = box.querySelector(".co-sel"); if (b && b.scrollWidth > b.clientWidth + 1) box.classList.add("co-selfit");
      if (!box._ro && global.ResizeObserver) { box._ro = new ResizeObserver((es) => { const w = Math.round(es[0].contentRect.width); if (w !== box._rw) { box._rw = w; if (box.isConnected && !box.hidden) fitSel(box); } }); box._ro.observe(box.parentElement); } };
    function markSel() {
      if (!selecting) return;
      const r = rowOf(sel);
      cardsEl.querySelectorAll(".co-card.on").forEach((el) => { if (!r || el.dataset.k !== r._k) { el.classList.remove("on"); el.removeAttribute("aria-current"); } });
      listEl.querySelectorAll("tbody tr.sel").forEach((tr) => { if (!r || +tr.dataset.i !== r._i) tr.classList.remove("sel"); });
      if (!r) return;
      const c = cardsEl.querySelector(`.co-card[data-k="${CSS.escape(r._k)}"]`); if (c) { c.classList.add("on"); c.setAttribute("aria-current", "true"); }
      const tr = listEl.querySelector(`tbody tr[data-i="${r._i}"]`); if (tr) tr.classList.add("sel");
    }
    // bring the selected item into the current view: unfold the cards it sits under, scroll the table box (never the page
    // unless asked), and flash it when the reader asked for it
    function reveal(ask) {
      const r = rowOf(sel); if (!r || !passes(r)) return;
      if (st.view === "cards") {
        if (o.fold && !st.unfold && !cardsEl.querySelector(`.co-card[data-k="${CSS.escape(r._k)}"]`)) { st.unfold = true; setP("all", "1"); renderStatus(); renderCards(true); markSel(); }
        const c = cardsEl.querySelector(`.co-card[data-k="${CSS.escape(r._k)}"]`);
        if (c && ask) { c.scrollIntoView({ block: "nearest", behavior: reduced() ? "auto" : "smooth" }); if (o.flash) o.flash(c); }
      } else {
        const tr = listEl.querySelector(`tbody tr[data-i="${r._i}"]`), box = tr && tr.closest(".dt-wrap");
        if (tr && box && box.scrollHeight > box.clientHeight + 1) { const a = tr.getBoundingClientRect(), b = box.getBoundingClientRect(), head = (box.querySelector("thead") || { offsetHeight: 0 }).offsetHeight;
          if (a.top < b.top + head) box.scrollTop -= b.top + head - a.top + 8; else if (a.bottom > b.bottom) box.scrollTop += a.bottom - b.bottom + 8; }
        if (tr && ask) { tr.scrollIntoView({ block: "nearest", behavior: reduced() ? "auto" : "smooth" }); if (o.flash) o.flash(tr); }
      }
    }
    function select(k, quiet) {
      const r = rowOf(k); k = r ? r._k : null;
      if (k === sel) return;
      sel = k; renderSel(); markSel();
      if (!quiet && o.onSelect) o.onSelect(r ? items[r._i] : null);
    }
    function clearFilters() { st.q = ""; st.f = {}; setP("q", null); setP("f", null); const i = bar.querySelector("input"); if (i) i.value = ""; refresh(true); }

    /* ---------- cards ---------- */
    const F = o.fields;
    const get = (spec, r) => (spec == null ? "" : typeof spec === "function" ? spec(r) : r[spec]);
    // a logo badge only where items have a brand (models, harnesses); a letter in a circle would mean nothing
    function badge(r, size) {
      // fields.icon(row) → svg markup: an item with a meaning icon (a page kind, an icon itself) shows it in a soft tile
      if (F.icon) { const s = F.icon(r, size); return s ? `<span class="co-ic" style="width:${size}px;height:${size}px">${s}</span>` : ""; }
      if (!F.brand && !F.badge) return "";
      const name = get(F.brand, r);
      if (name && typeof global.brandIcon === "function") return global.brandIcon(name, { badge: true, size });
      const s = String(get(F.title, r) || "?");
      return `<span class="co-mono" style="width:${size}px;height:${size}px">${esc(s.trim()[0] || "?")}</span>`;
    }
    function chip(r) {
      if (!F.chip) return ""; const v = r[F.chip.k]; if (empty(v)) return "";
      return `<span class="co-tag" style="background:var(${F.chip.tint ? F.chip.tint(v) : "--accent-soft"});color:var(${F.chip.ink ? F.chip.ink(v) : "--accent"})">${esc(F.chip.fmt ? F.chip.fmt(v) : v)}</span>`;
    }
    const metricOf = (r) => { const m = F.metric; if (!m) return null; const v = r[m.k];
      return { v, has: !empty(v), txt: empty(v) ? t("n/a", "无") : m.fmt ? m.fmt(v) : v, pct: empty(v) ? 0 : Math.max(0, Math.min(100, (v / (m.max || 1)) * 100)), fill: empty(v) ? "var(--na-bg)" : m.fill ? m.fill(v) : "var(--accent-fill)", label: SlimText.Lz(m.label, m.zh, t) }; };
    const facts = (r) => (F.facts || []).map((x) => { const v = r[x.k]; return empty(v) ? "" : `<span>${x.label ? `<span class="co-fk">${T(x.label, x.zh)}</span> ` : ""}${esc(x.fmt ? x.fmt(v, t) : v)}</span>`; }).join("");
    function ring(m) {
      // a thin ring wide enough that its value ("72.5%") sits inside the circle, never across it
      const R = 17.5, C = 2 * Math.PI * R;
      return `<span class="co-ring" title="${esc(m.label)}: ${esc(m.txt)}"><svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="${R}" class="tr"/>${m.has ? `<circle cx="20" cy="20" r="${R}" class="fg" style="stroke:color-mix(in oklch, ${m.fill} 55%, var(--ok))" stroke-dasharray="${(m.pct / 100 * C).toFixed(1)} ${C.toFixed(1)}"/>` : ""}</svg><b class="tnum">${esc(m.txt)}</b></span>`;
    }
    let tone = () => null;
    function planTones() {
      tone = () => null;
      if (!o.colorBy || !global.Encode || !rows.length) return;
      const p = global.Encode.plan([o.colorBy], rows, { root: host.closest(".panel") || host });
      tone = (r) => { const c = p.of(r); return c && c.color ? c : null; };
    }
    const toneAttr = (r, style = "") => { const c = tone(r);
      return (c ? ` data-fx-c="${esc(c.color)}"` : "") + ((c || style) ? ` style="${c ? `--co-tint:${esc(c.tint)};--co-ink:${esc(c.ink)};` : ""}${style}"` : ""); };
    function cardHTML(r) {
      const k = esc(r._k), title = esc(get(F.title, r)), sub = esc(get(F.sub, r)), m = metricOf(r);
      if (typeof o.card === "function" && st.card === "custom") return `<article class="co-card" data-k="${k}" tabindex="0"${toneAttr(r)}>${o.card(r, t)}</article>`;
      if (st.card === "metric") return `<article class="co-card fx-sem" data-k="${k}" tabindex="0" style="--fx-c:${m ? m.fill : "var(--accent-fill)"};--co-c:${m ? m.fill : "var(--accent-fill)"}">
          <div class="cd-v tnum">${m ? esc(m.txt) : ""}</div><div class="cd-vl">${m ? esc(m.label) : ""}</div>
          <div class="cd-n">${badge(r, 22)}<b>${title}</b></div>${sub ? `<div class="cd-s">${sub}</div>` : ""}</article>`;
      if (st.card === "compact") return `<article class="co-card" data-k="${k}" tabindex="0"${toneAttr(r)}>${badge(r, 34)}
          <div class="cd-t"><b>${title}</b><span>${sub}</span></div>${m ? ring(m) : ""}</article>`;
      // the card follows its content: a long description asks for two columns (layoutCards grants it where that leaves
      // no gap), a missing description leaves its slot empty (the row closes when no card in it has one), a missing
      // number says so in words, and a logo-led item (F.lead) gets a larger-logo head on a faint band of its hue.
      // Slots that exist in the collection are always rendered, so the rows line up across cards (subgrid).
      const desc = get(F.desc, r), full = esc(desc), long = desc && textLen(desc) > LONG, lead = F.lead && F.lead(r);
      const brandColor = lead && F.brand && global.BRAND ? global.BRAND.color(get(F.brand, r)) : null;
      return `<article class="co-card${long ? " cd-long" : ""}${desc ? "" : " cd-nodesc"}${lead ? " cd-lead" : ""}" data-k="${k}" tabindex="0"${toneAttr(r, brandColor ? `--co-brand:${brandColor}` : "")}>
          <div class="cd-h">${badge(r, lead ? 44 : ctx.text === "short" ? 30 : 36)}<div class="cd-t"><b data-co-tip="${esc(get(F.title, r))}">${title || T("(no name)", "（无名称）")}</b><span>${sub}</span></div></div>
          ${ctx.descRow ? (desc ? `<p class="cd-d" data-co-tip="${full}">${full}</p>` : `<p class="cd-d derived">${keyFact(r)}</p>`) : ""}
          ${ctx.metricRow ? (m && m.has ? `<div class="cd-m"><span class="cd-ml">${esc(m.label)}</span><span class="cd-bar"><i style="--p:${m.pct.toFixed(1)};background:${m.fill}"></i></span><b class="tnum">${esc(m.txt)}</b></div>`
            : `<div class="cd-m none"><span class="cd-ml">${esc(m ? m.label : "")}</span><span class="cd-nv">${T(F.metric.none || "No value yet", F.metric.noneZh || "暂无数值")}</span></div>`) : ""}
          ${F.facts || F.chip ? `<div class="cd-f">${chip(r)}${facts(r)}</div>` : ""}</article>`;
    }
    // a card without a description gets a line worked out from the data instead of a blank band: its own key fact
    // (fields.keyFact) or where its number ranks among the cards shown, with the median for scale
    let rank = new Map(), median = null;
    function ranks(list) {
      rank = new Map(); median = null; if (!F.metric) return;
      const k = F.metric.k, down = F.metric.better === "down", v = list.filter((r) => !empty(r[k])).sort((a, b) => (down ? a[k] - b[k] : b[k] - a[k]));
      v.forEach((r, i) => rank.set(r._i, [i + 1, v.length]));
      if (v.length) { const s2 = v.map((r) => r[k]).sort((a, b) => a - b), h = s2.length >> 1; median = s2.length % 2 ? s2[h] : (s2[h - 1] + s2[h]) / 2; }
    }
    const ord = (n) => n + (n % 100 >= 11 && n % 100 <= 13 ? "th" : ["th", "st", "nd", "rd"][n % 10] || "th");
    function keyFact(r) {
      if (F.keyFact) { const x = F.keyFact(r, t); if (x) return esc(x); }
      const m = F.metric, rk = rank.get(r._i);
      if (!m) return "";
      const lab = SlimText.Lz(m.label, m.zh, t), fmt = (v) => (m.fmt ? m.fmt(v) : v);
      if (!rk) return esc(t(`Not ranked yet: no ${lab.toLowerCase()}.`, `还没有${lab}，暂不排名。`));
      return esc(t(`${ord(rk[0])} of ${rk[1]} by ${lab.toLowerCase()}${median != null ? `; median ${fmt(median)}` : ""}.`,
        `${lab}在 ${rk[1]} 个中排第 ${rk[0]}${median != null ? `，中位数 ${fmt(median)}` : ""}。`));
    }
    // long collections show cards a page at a time (60, then 60 more, or all); the table pages itself (Fit)
    // past ~300 cards a grid is a wall to scan: the list (which pages everything) takes over instead of "Show all"
    const PAGE = o.pageSize || 60, WALL = o.cardWall || 300;
    let limit = PAGE;
    const num = (n) => Number(n).toLocaleString("en-US");
    let cardsKey = "";
    // what the visible cards hold decides the shape of the whole grid: short records (no description to speak of)
    // become narrower tiles, long text gets wider cards with a taller text slot, rows nobody fills are dropped
    const LONG = 140;
    // a Chinese, Japanese or Korean character carries about as much as two Latin ones, so it counts twice
    const textLen = (v) => { const x = String(v); return x.length + (x.match(/[\u2e80-\u9fff\uac00-\ud7af]/g) || []).length; };
    let ctx = { descRow: !!F.desc, metricRow: !!F.metric, text: "normal" };
    function profileCards(list) {
      const n = list.length || 1, descs = F.desc ? list.map((r) => String(get(F.desc, r) || "")).filter(Boolean) : [];
      const avg = descs.length ? descs.reduce((a, d) => a + textLen(d), 0) / descs.length : 0;
      const descRow = descs.length / n >= 0.2, metricRow = !!F.metric && list.some((r) => !empty(r[F.metric.k]));
      return { descRow, metricRow, text: !descRow ? "short" : avg > 160 ? "long" : "normal" };
    }
    // fold by importance (o.fold = { rows }): the first view shows the first rows in the current order (the most
    // important under the default sort) and one row that says what is folded — how many, the range of the number,
    // how many have none — so the whole list reads at a glance and its true length is stated
    const TEXTMIN = { short: 210, normal: 250, long: 320 };
    const minFor = () => ((o.minCard && o.minCard[st.card]) || (st.card === "summary" ? TEXTMIN[ctx.text] : MIN[st.card]) || 250) * sizeK;
    const colsFor = (W, min) => Math.max(1, Math.floor((W + GAP) / (min + GAP)));
    function foldHTML(rest) {
      const m = F.metric, vals = m ? rest.map((r) => r[m.k]).filter((v) => !empty(v)) : [], none = m ? rest.length - vals.length : 0, fmt = (v) => (m.fmt ? m.fmt(v) : v);
      const lo = vals.length ? Math.min(...vals) : null, hi = vals.length ? Math.max(...vals) : null, noun = rest.length === 1 ? o.noun[0] : o.noun[1];
      const parts = [T(`${num(rest.length)} more ${noun}`, `还有 ${num(rest.length)} 个${o.noun[2]}`)];
      if (vals.length) parts.push(`${T(m.label, m.zh)} ${esc(fmt(lo))}${hi !== lo ? `–${esc(fmt(hi))}` : ""}`);
      if (none) parts.push(T(`${num(none)} ${(m.none || "with no value").toLowerCase()}`, `${num(none)} 个${m.noneZh || "暂无数值"}`));
      return `<button type="button" class="co-fold js-unfold"><span class="co-fold-t">${parts.join(`<span class="co-sep"></span>`)}</span><span class="co-fold-a">${T("Show them", "展开")}</span></button>`;
    }
    let foldCols = 0;   // the column count the fold was cut for; layoutCards re-cuts it when the columns change
    function renderCards(force) {
      const all = sortRows(shown());
      ctx = profileCards(all.slice(0, Math.min(all.length, 60)));
      let list = all.slice(0, limit), folded = null;
      if (o.fold && !st.unfold) {
        const keep = (o.fold.rows || 2) * (foldCols || colsFor(cardsEl.clientWidth || host.clientWidth || 1000, minFor()));
        if (all.length > keep + 2) { folded = all.slice(keep); list = all.slice(0, keep); }
      }
      ranks(all);
      // same cards in the same order and style: keep the DOM (switching back from the list costs one layout)
      const key = `${st.card}|${limit}|${all.length}|${ctx.text}|${folded ? "f" : ""}|${list.map((r) => r._i).join(",")}`;
      if (!force && key === cardsKey && cardsEl.firstElementChild) return layoutCards();
      cardsKey = key;
      cardsEl.className = `co-cards cd-${st.card} text-${ctx.text}`; ghosts.className = `co-ghosts cd-${st.card}`;
      cardsEl.style.setProperty("--co-rows", String(1 + (ctx.descRow ? 1 : 0) + (ctx.metricRow ? 1 : 0) + (F.facts || F.chip ? 1 : 0)));
      const more = folded ? 0 : all.length - list.length;
      const refold = o.fold && st.unfold && !more && all.length > (o.fold.rows || 2) * (foldCols || 1) + 2;
      cardsEl.innerHTML = list.length ? list.map(cardHTML).join("") + (folded ? foldHTML(folded) : "") + (more > 0 ? `<div class="co-more">${T(`Showing ${num(list.length)} of ${num(all.length)}`, `显示 ${num(all.length)} 个中的 ${num(list.length)} 个`)} ·
          <button type="button" class="co-lnk js-more">${T(`Show ${num(Math.min(PAGE, more))} more`, `再显示 ${num(Math.min(PAGE, more))} 个`)}</button> ·
          ${all.length <= WALL ? `<button type="button" class="co-lnk js-all">${T(`Show all ${num(all.length)}`, `显示全部 ${num(all.length)} 个`)}</button>`
            : `<button type="button" class="co-lnk js-tolist">${T(`See all ${num(all.length)} in the list`, `在列表里查看全部 ${num(all.length)} 个`)}</button>`}</div>` : "") +
          (refold ? `<div class="co-more"><button type="button" class="co-lnk js-refold">${T("Fold the rest again", "重新折叠其余")}</button></div>` : "") :
        `<div class="co-empty">${rows.length ? `${T(`No ${o.noun[0]} matches these filters`, `没有符合这些筛选的${o.noun[2]}`)} · <button type="button" class="co-lnk js-clear2">${T("Clear", "清除")}</button>` : T(EMPTY[0], EMPTY[1] || EMPTY[0])}</div>`;
      const c = cardsEl.querySelector(".js-clear2"); if (c) c.onclick = clearFilters;
      const mb = cardsEl.querySelector(".js-more"), ab = cardsEl.querySelector(".js-all");
      if (mb) mb.onclick = () => { limit += PAGE; refresh(true); };
      if (ab) ab.onclick = () => { limit = Infinity; refresh(true); };
      const lb = cardsEl.querySelector(".js-tolist"); if (lb) lb.onclick = () => setView("list");
      const rf = cardsEl.querySelector(".js-refold"); if (rf) rf.onclick = () => { st.unfold = false; setP("all", null); limit = PAGE; refresh(true); };
      const ub = cardsEl.querySelector(".js-unfold"); if (ub) ub.onclick = () => { st.unfold = true; setP("all", "1"); renderStatus(); refresh(true); };
      layoutCards(); markSel();
    }
    // cards fill the width: as many columns as fit, cards up to 1.7 × their minimum width, and one column fewer
    // when that leaves the last row fuller (so a single card never sits alone on the last row if it can be helped)
    function layoutCards() {
      const W = cardsEl.clientWidth; if (!W) return;
      const min = minFor(), n = cardsEl.querySelectorAll(".co-card").length, paged = !!cardsEl.querySelector(".co-more, .co-fold");
      let c = Math.max(1, Math.floor((W + GAP) / (min + GAP)));
      if (n && n < c) c = Math.max(n, Math.ceil((W + GAP) / (min * CAP + GAP)));
      else if (n > c && c > 2 && !paged) {
        const r = n % c, r2 = n % (c - 1), w2 = (W - (c - 2) * GAP) / (c - 1);
        if (r && r <= c / 2 && w2 <= min * CAP && (r2 === 0 || r2 > r)) c -= 1;
      }
      const v = `repeat(${c}, minmax(0, 1fr))`;
      if (cardsEl.style.gridTemplateColumns !== v) cardsEl.style.gridTemplateColumns = v;
      if (o.fold && !st.unfold && cardsEl.querySelector(".co-fold") && foldCols !== c) { foldCols = c; return renderCards(true); }
      if (o.fold) foldCols = c;
      // long cards span two columns only where they fit in the current row, so the order never changes and no gap opens;
      // when most cards are long the grid uses wider cards instead (text-long) and nothing spans
      let pos = 0;
      cardsEl.querySelectorAll(".co-card").forEach((el) => {
        let span = c >= 3 && ctx.text !== "long" && el.classList.contains("cd-long") ? 2 : 1;   // only when long is the exception
        if ((pos % c) + span > c) span = 1;
        el.classList.toggle("wide", span === 2); pos += span;
      });
      balanceCards(c);
      // bars in one list share one length scale and one track width (§5): the track is what a one-column card has
      // room for, in every card; a wide card spends its extra width on text, never on a longer bar
      if (st.card === "summary" && ctx.metricRow) {
        const one = cardsEl.querySelector(".co-card:not(.wide)"), labs = [...cardsEl.querySelectorAll(".cd-ml")].slice(0, 24);
        if (one && labs.length) {
          const cs = getComputedStyle(one), inner = (W - (c - 1) * GAP) / c - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
          const lab = Math.ceil(Math.max(...labs.map((x) => x.scrollWidth))), track = Math.max(40, Math.floor(inner - lab - 40 - 20));
          const pl = lab + "px", pt = track + "px";
          if (cardsEl.style.getPropertyValue("--co-lab") !== pl) cardsEl.style.setProperty("--co-lab", pl);
          if (cardsEl.style.getPropertyValue("--co-track") !== pt) cardsEl.style.setProperty("--co-track", pt);
        }
      }
    }
    // cards of uneven length go into balanced columns (opts.balance: "auto" by default, true, false): each card, in
    // reading order, takes the shortest column (the leftmost on a tie, so the first row reads left to right), on 1 px
    // grid rows, so no card is stretched to its row and no hole opens under a short card. "auto" balances when the
    // tallest card is over 1.3 × the shortest and there is more than one row; otherwise the even grid stays.
    function balanceCards(c) {
      const cards = [...cardsEl.querySelectorAll(".co-card")], rest = [...cardsEl.children].filter((x) => !x.classList.contains("co-card"));
      const clear = () => { cardsEl.classList.remove("co-bal"); [...cards, ...rest].forEach((el) => { el.style.gridColumn = ""; el.style.gridRow = ""; }); };
      const mode = o.balance == null ? "auto" : o.balance;
      if (!mode || c < 2 || cards.length <= c) return clear();
      cardsEl.classList.add("co-bal");
      cards.forEach((el) => { el.classList.remove("wide"); el.style.gridColumn = ""; el.style.gridRow = ""; });
      const hs = cards.map((el) => Math.ceil(el.getBoundingClientRect().height));
      if (mode === "auto" && Math.max(...hs) <= 1.3 * Math.min(...hs)) return clear();
      const col = new Array(c).fill(0);
      cards.forEach((el, i) => {
        let j = 0; for (let k = 1; k < c; k++) if (col[k] < col[j] - 1) j = k;
        el.style.gridColumn = String(j + 1); el.style.gridRow = `${col[j] + 1} / span ${hs[i] + GAP}`; col[j] += hs[i] + GAP;
      });
      const end = Math.max(...col) + 1;
      rest.forEach((el) => { el.style.gridColumn = "1 / -1"; el.style.gridRow = String(end); });
    }
    let tipFor = null;
    cardsEl.addEventListener("mouseover", (e) => {
      const el = e.target.closest("[data-co-tip]");
      if (el === tipFor) return; tipFor = el;
      if (!el) return o.hideTip && o.hideTip();
      const clipped = el.scrollHeight > el.clientHeight + 1 || el.scrollWidth > el.clientWidth + 1;
      if (!clipped) return o.hideTip && o.hideTip();
      if (o.showTip) o.showTip(esc(el.dataset.coTip), e); else el.title = el.dataset.coTip;
    });
    cardsEl.addEventListener("mouseleave", () => { tipFor = null; if (o.hideTip) o.hideTip(); });
    cardsEl.addEventListener("click", (e) => { const el = e.target.closest(".co-card[data-k]"); if (el) open(el); });
    cardsEl.addEventListener("keydown", (e) => { const el = e.target.closest(".co-card[data-k]"); if (el && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); open(el); } });
    function open(el) {
      const r = rows.find((x) => x._k === el.dataset.k); if (!r) return;
      if (!reduced()) el.animate([{ transform: "scale(.97)" }, { transform: "none" }], { duration: 260, easing: "cubic-bezier(.34,1.56,.64,1)" });
      if (selecting) select(r._k);
      if (o.onOpen) o.onOpen(items[r._i]);
    }

    /* ---------- list (the table component) ---------- */
    function buildTable() {
      if (dt) dt.destroy();
      dt = global.DataTable(listEl, Object.assign({
        id: o.id || "co", name: o.name || o.id, rows: shown(), cols: o.cols, defaultSort: o.defaultSort, defaultText: o.defaultText, empty: EMPTY,
        t: o.t, showTip: o.showTip, hideTip: o.hideTip, popover: o.popover, closePop: o.closePop, flash: o.flash, reduced: o.reduced,
        rowTip: o.rowTip, onOpen: selecting ? (r) => { select(r._k); if (o.onOpen) o.onOpen(items[r._i]); } : undefined,
        onLang: (fn) => (tableLang = fn),
        // one sort for both views: the table reads the collection's sort and reports every change back
        getParam: (k) => (k === "ss" ? encSort(st.sort) || "none" : getP("t." + k)),
        setParam: (k, v) => { if (k !== "ss") return setP("t." + k, v);
          const ns = v == null ? defSort() : v === "none" ? [] : parseSort(v);
          if (!same(ns, st.sort)) { st.sort = ns; saveSort(); syncOrder(); } },
      }, o.table || {}, selecting ? { rowClass: (r) => [o.table && o.table.rowClass ? o.table.rowClass(r) : "", r._k === sel ? "sel" : ""].filter(Boolean).join(" ") } : {}));
      dtSortStale = false;
    }
    let drawnKey = "";
    const rowsKey = () => shown().map((r) => r._i).join(",");
    function showList() {
      const key = rowsKey();
      if (!dt || dtSortStale) { buildTable(); dt.draw(); dt.fit(); }
      else if (key !== drawnKey) dt.setRows(shown());
      else dt.fit();
      drawnKey = key;
    }

    /* ---------- switching views: each item glides from its row to its card ---------- */
    function rectsOf(view) {
      const out = new Map(), sr = stage.getBoundingClientRect();
      const keep = (r, clip) => { const L = Math.max(r.left, clip ? clip.left : -1e9), R = Math.min(r.right, clip ? clip.right : 1e9), top = r.top, bot = r.bottom;
        if (R - L < 4 || bot < Math.max(0, clip ? clip.top : 0) || top > Math.min(innerHeight, clip ? clip.bottom : 1e9)) return null;
        return { x: L - sr.left, y: top - sr.top, w: R - L, h: bot - top }; };
      if (view === "list") {
        const wrap = listEl.querySelector(".dt-wrap"), wr = wrap && wrap.getBoundingClientRect();
        listEl.querySelectorAll("tbody tr[data-i]").forEach((tr) => { const row = rows[+tr.dataset.i]; if (!row) return; const r = keep(tr.getBoundingClientRect(), wr); if (r) out.set(row._k, { r, el: tr }); });
      } else cardsEl.querySelectorAll(".co-card[data-k]").forEach((el) => { const r = keep(el.getBoundingClientRect()); if (r) out.set(el.dataset.k, { r, el }); });
      return out;
    }
    function ghost(r, radius) {
      const g = document.createElement("i"); g.className = "co-ghost";
      Object.assign(g.style, { left: r.x + "px", top: r.y + "px", width: r.w + "px", height: r.h + "px", borderRadius: radius });
      ghosts.append(g); return g;
    }
    function morph(a, b, to) {
      const dur = 560, radius = to === "cards" ? "var(--r-l)" : "var(--r-s)";
      let n = 0;
      b.forEach(({ r: rb, el }, k) => {
        const fa = a.get(k);
        if (fa && n++ < 90) {
          const ra = fa.r, g = ghost(rb, radius); if (k === sel) g.classList.add("sel");
          g.animate([{ transform: `translate(${ra.x - rb.x}px, ${ra.y - rb.y}px) scale(${ra.w / rb.w}, ${ra.h / rb.h})`, opacity: 1 },
            { transform: "none", opacity: 1, offset: 0.78 }, { transform: "none", opacity: 0 }], { duration: dur, easing: GLIDE }).onfinish = () => g.remove();
          el.animate([{ opacity: 0 }, { opacity: 0, offset: 0.55 }, { opacity: 1 }], { duration: dur, easing: "linear" });
        } else el.animate([{ opacity: 0, transform: "translateY(6px)" }, { opacity: 1, transform: "none" }], { duration: 380, delay: 220, easing: GLIDE, fill: "backwards" });
      });
      a.forEach(({ r }, k) => { if (b.has(k)) return; const g = ghost(r, to === "cards" ? "var(--r-s)" : "var(--r-l)");
        g.animate([{ opacity: 1, transform: "none" }, { opacity: 0, transform: "scale(.96)" }], { duration: 260, easing: GLIDE }).onfinish = () => g.remove(); });
    }
    function applyView() {
      // the inactive table stays laid out (out of sight, no height) once built, so showing it is one cheap layout
      listEl.hidden = st.view !== "list" && !dt; listEl.classList.toggle("co-pre", st.view !== "list" && !!dt); cardsEl.hidden = st.view !== "cards";
      host.dataset.view = st.view;
      if (st.view === "list") showList(); else renderCards();
    }
    function setView(v, animate = true) {
      if (v === st.view || (v !== "list" && v !== "cards")) return;
      const before = animate && !reduced() ? rectsOf(st.view) : null;
      st.view = v; store.set(pre + "v", v); setP("v", v === o.view ? null : v);
      bar.querySelectorAll(".co-view button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.v === v));
      placeThumbs();
      applyView(); renderStatus(); markSel(); reveal(false);
      if (before) morph(before, rectsOf(v), v);
    }
    function setCard(cd) {
      if (cd === st.card) return;
      st.card = cd; store.set(pre + "cd", cd); setP("cd", cd === o.card ? null : cd);
      tools.querySelectorAll(".co-design button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.cd === cd)); placeThumbs();
      if (st.view !== "cards") return;
      const before = reduced() ? null : rectsOf("cards"); renderCards();
      if (before) morph(before, rectsOf("cards"), "cards");
    }

    /* ---------- filter and sort changes re-flow the cards (FLIP); the table redraws itself ---------- */
    function refresh(animate) {
      const DUR = (global.Change && global.Change.DUR) || 260;   // the page's reorder speed, as Change.flip
      renderFacets(); renderStatus(); renderSel();
      if (st.view === "list") { if (dt) { if (dtSortStale) showList(); else { dt.setRows(shown()); drawnKey = rowsKey(); } } return; }
      if (!animate || reduced()) return renderCards();
      const first = new Map(); cardsEl.querySelectorAll(".co-card[data-k]").forEach((el) => { const r = el.getBoundingClientRect(); if (r.bottom >= 0 && r.top <= innerHeight) first.set(el.dataset.k, { r, el }); });
      const sr = stage.getBoundingClientRect();
      renderCards();
      const seen = new Set();
      cardsEl.querySelectorAll(".co-card[data-k]").forEach((el) => {
        const f = first.get(el.dataset.k), b = el.getBoundingClientRect(); seen.add(el.dataset.k);
        if (b.bottom < 0 || b.top > innerHeight) return;
        if (f) { const dx = f.r.left - b.left, dy = f.r.top - b.top; if (Math.abs(dx) + Math.abs(dy) > 1) el.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: "none" }], { duration: DUR, easing: GLIDE }); }
        else el.animate([{ opacity: 0, transform: "scale(.92)" }, { opacity: 1, transform: "none" }], { duration: DUR, delay: DUR * 0.25, fill: "backwards", easing: GLIDE });
      });
      first.forEach((f, k) => { if (seen.has(k) || f.r.bottom < 0 || f.r.top > innerHeight) return;
        const el = f.el; Object.assign(el.style, { position: "absolute", left: f.r.left - sr.left + "px", top: f.r.top - sr.top + "px", width: f.r.width + "px", height: f.r.height + "px", margin: 0 });
        ghosts.append(el); el.animate([{ opacity: 1, transform: "none" }, { opacity: 0, transform: "scale(.9)" }], { duration: DUR * 0.8, easing: GLIDE }).onfinish = () => el.remove(); });
    }

    let lastW = 0;
    const ro = new ResizeObserver(() => { clearTimeout(ro.t); ro.t = setTimeout(() => { if (cardsEl.clientWidth !== lastW) { lastW = cardsEl.clientWidth; layoutCards(); placeThumbs(); } }, 140); });
    ro.observe(stage);
    if (o.onLang) o.onLang(() => { if (!alive || !host.isConnected) return; renderBar(); renderStatus(); if (st.view === "cards") renderCards(true); else cardsKey = ""; if (tableLang) tableLang(); });

    function setItems(next) {
      // new items may carry new text under the same keys (a language switch): the cards are redrawn, not kept
      items = next.slice(); rows = items.map((it, i) => Object.assign({}, it, { _i: i, _k: keyOf(it) })); limit = PAGE; drawnKey = ""; cardsKey = ""; planTones();
      if (dt && st.view === "list") dt.setRows(shown()); else dtSortStale = dtSortStale || !!dt;
      if (sel != null && !rowOf(sel)) sel = null;
      renderFacets(); renderStatus(); if (st.view === "cards") renderCards();
      if (sel == null && o.select === "first" && booted) pickFirst(); else { renderSel(); markSel(); }
    }
    function pickFirst() { const f = sortRows(shown())[0]; select(f ? f._k : null, true); }
    let booted = false;
    renderBar(); setItems(o.items || []); applyView(); renderStatus();
    // the Arrange kit's bar (templates/controls/arrange.js) is the collection's only sort control. Order: Original
    // (the items as given), each of o.sorts (cost, release date … whenever the collection lists them; one that keeps
    // the given order is left out), the metric and the name if no sort names them, By group (the colour field).
    // o.arrange.colour adds Colour by (Encode.plan); Size S M L scales the cards' minimum width. The table follows
    // the same order; a header sort the bar has no choice for leaves no choice marked.
    let orderKeys = [];
    const sortOf = (k) => { const z = orderKeys.find((x) => x.k === k); return z ? z.sort() : null; };
    const keyOfSort = (s) => { const z = orderKeys.find((x) => same(x.sort(), s)); return z ? z.k : null; };
    function syncOrder() { if (ar) ar.set("order", keyOfSort(st.sort) || "custom", { silent: true }); }
    // the Arrange bar is on by default (Order from sorts, the metric and the name; Colour by from arrange.colour; Size);
    // bare card-style samples and arrange: false leave it out
    if (!o.bare && global.Arrange && o.arrange !== false) {
      const A = o.arrange || {}, M = F.metric, nameK = A.name || (typeof F.title === "string" ? F.title : null), W = global.Arrange.WORDS.order[1];
      const cf = (A.colour || []).map((k) => { const fc = o.facets.find((x) => x.k === k), c = colBy[k];
        return { key: k, label: fc ? [fc.label, fc.zh] : [String(c && c.label ? (typeof c.label === "function" ? c.label() : c.label) : k).replace(/<[^>]+>|[↑↓▴▾]/g, "").trim()], of: (r) => r[k] }; });
      const fields = cf.concat(M ? [{ key: "__v", label: [M.label, M.zh], of: (r) => r[M.k], kind: "number" }] : []);
      const cmp = (k, d) => (a, b) => { const x = val(k, a), y = val(k, b); if (empty(x) || empty(y)) return empty(x) === empty(y) ? 0 : empty(x) ? 1 : -1;
        return (typeof x === "number" && typeof y === "number" ? x - y : String(x).localeCompare(String(y), undefined, { numeric: true })) * d; };
      const keepsGiven = (k, d) => rows.length > 1 && rows.every((r, i) => i === 0 || cmp(k, d)(rows[i - 1], r) <= 0);
      const isDate = (k) => /date|release|updated|created|time/i.test(k) || rows.some((r) => typeof r[k] === "string" && /^\d{4}-\d\d/.test(r[k]));
      const tipOf = (k, d) => { const num = rows.some((r) => typeof val(k, r) === "number");
        return isDate(k) ? (d > 0 ? ["Oldest first", "最早的在前"] : ["Newest first", "最新的在前"]) : num ? (d > 0 ? ["Lowest first", "从低到高"] : ["Highest first", "从高到低"]) : d > 0 ? ["A to Z", "按名称正序"] : ["Z to A", "按名称倒序"]; };
      orderKeys = [{ k: "original", label: W.original, sort: () => [] }];
      const seen = new Set();
      o.sorts.forEach((z) => { const k = M && z.k === M.k ? "value" : z.k === nameK ? "name" : z.k, d = z.dir || 1;
        if (seen.has(k) || keepsGiven(z.k, d)) return; seen.add(k);
        orderKeys.push({ k, label: k === "name" && d > 0 ? W.name : [z.label, z.zh || z.label], tip: tipOf(z.k, d), sort: () => [[z.k, d]] }); });
      if (M && !seen.has("value")) { const d = M.better === "down" ? 1 : -1; orderKeys.push({ k: "value", label: [M.label, M.zh || M.label], tip: tipOf(M.k, d), sort: () => [[M.k, d]] }); }
      if (nameK && !seen.has("name") && !keepsGiven(nameK, 1)) orderKeys.push({ k: "name", label: W.name, tip: tipOf(nameK, 1), sort: () => [[nameK, 1]] });
      if (cf.length) orderKeys.push({ k: "group", label: W.group, sort: () => { const s = ar ? ar.state : {}; return [[s.colour && s.colour !== "none" ? s.colour : cf[0].key, 1]]; } });
      const resort = () => { const ns = sortOf(ar.state.order); if (ns) { st.sort = ns; saveSort(); dtSortStale = true; } };
      const apply = (s, what) => {
        if (what === "order" || (what === "colour" && s.order === "group")) resort();
        if (cf.length && (what === "colour" || !what)) { o.colorBy = s.colour && s.colour !== "none" ? s.colour : null; planTones(); }
        sizeK = { S: 0.8, M: 1, L: 1.3 }[s.size] || 1;
        cardsKey = ""; refresh(!!what);
      };
      ar = Arrange.bar(host, { t, fields, storageKey: pre + "ar", scope: host, onChange: apply,
        options: { order: orderKeys.map((x) => [x.k, x.label, x.tip]), colour: cf.length ? ["none"].concat(cf.map((f) => f.key)) : null, size: ["S", "M", "L"] },
        value: { order: keyOfSort(st.sort) || "original", colour: A.value || (typeof o.colorBy === "string" ? o.colorBy : "none") } });
      tools.after(ar.el); ar.el.classList.add("co-ar");
      // an order in the address wins (a shared link); otherwise the reader's remembered order
      if (getP("s") != null) syncOrder(); else if (sortOf(ar.state.order)) st.sort = sortOf(ar.state.order); else syncOrder();
      apply(ar.state, null);
    }
    booted = true;
    if (selecting && o.select !== true) { if (o.select === "first") pickFirst(); else select(String(o.select), true); }
    // build the hidden table while the page is idle, so the first switch to List only has to lay it out
    if (!o.bare && !dt && global.DataTable) (global.requestIdleCallback || ((f) => setTimeout(f, 300)))(() => {
      if (dt || !alive || !host.isConnected) return; buildTable(); drawnKey = rowsKey(); if (st.view !== "list") { listEl.hidden = false; listEl.classList.add("co-pre"); } });
    return {
      el: host, setItems, setView, setCard, clearFilters, select: (k) => select(k == null ? null : String(k)), get selected() { const r = rowOf(sel); return r ? items[r._i] : null; }, get table() { return dt; },
      get state() { return { view: st.view, card: st.card, q: st.q, sort: st.sort.map((x) => x.slice()), filters: Object.fromEntries(Object.entries(st.f).map(([k, s]) => [k, [...s]])), shown: shown().length }; },
      destroy() { alive = false; if (ar) ar.destroy(); ro.disconnect(); if (dt) dt.destroy(); dt = null; host.innerHTML = ""; host.classList.remove("co", "co-bare"); },
    };
  }
  /* ---------- mount from a dataviews shape (NOTES/dataviews-shapes.md): textRecords and wide ----------
     Collection.fits(data) → { ok, why, view }   Collection.fromShape(host, data, opts) → the collection */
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
  const L = (x, t) => SlimText.L(x, t, "Collection");
  function profile(data) {
    const rows = data.rows || [], R = Object.assign({}, data.roles || {});
    const keys = [...new Set(rows.slice(0, 200).flatMap((r) => Object.keys(r)))];
    const vals = (f) => rows.map((r) => r[f]).filter((v) => v != null && v !== "");
    const isNum = (f) => { const v = vals(f); return v.length > 0 && v.every((x) => typeof x === "number"); };
    const avgLen = (f) => { const v = vals(f).map(String); return v.length ? v.reduce((a, x) => a + x.length, 0) / v.length : 0; };
    const id = R.item || R.id || (keys.includes("id") ? "id" : null);
    const strs = keys.filter((f) => !isNum(f) && !vals(f).some(Array.isArray));
    const text = R.text || strs.filter((f) => f !== id).sort((a, b) => avgLen(b) - avgLen(a)).find((f) => avgLen(f) > 40) || null;
    const title = R.title || R.label || strs.find((f) => f !== id && f !== text && avgLen(f) <= 80) || id;
    const distinct = (f) => new Set(vals(f)).size;
    const cats = [R.category, R.group].filter(Boolean).concat(strs.filter((f) => ![id, title, text, R.category, R.group].includes(f) && distinct(f) >= 2 && distinct(f) <= 8)).slice(0, 3);
    const nums = keys.filter((f) => isNum(f) && f !== id);
    const shape = data.shape || (text ? "textRecords" : "wide");
    return { rows, R, id, title, text, cats, nums, shape, n: rows.length, textLen: text ? avgLen(text) : 0 };
  }
  Collection.fits = (data) => {
    const P = profile(data);
    if (P.shape !== "textRecords" && P.shape !== "wide") return { ok: false, why: ["Cards and the list need one record per item.", "卡片和列表需要每个条目一条记录。"] };
    if (!P.title) return { ok: false, why: ["No field names the items.", "没有可以当作名称的字段。"] };
    const long = P.textLen > 220;
    if (P.n > 300 || long) return { ok: true, view: "list", why: [long ? "Long text: the list, with the full text one click away." : "Over 300 records: the list scans faster than cards.", long ? "文字较长：用列表，点一下看全文。" : "超过 300 条：列表比卡片扫得快。"] };
    return { ok: true, view: "cards", why: ["Short records with a name and a few facts read well as cards.", "带名称和几个字段的短记录适合做成卡片。"] };
  };
  Collection.fromShape = (host, data, opts = {}) => {
    const P = profile(data), t = opts.t || ((en) => en), R = P.R, m = data.measure || {};
    const items = P.rows.map((r, i) => Object.assign({}, r, { __id: String(P.id && r[P.id] != null ? r[P.id] : i) }));
    // category tints from hues that carry no verdict meaning (green, amber and rose are Accept, Revise, Reject)
    const TINT = [["--sky-soft", "--sky-deep"], ["--iris-soft", "--iris-deep"], ["--accent-soft", "--accent"]];
    const catVals = (f) => [...new Set(items.map((r) => r[f]).filter((v) => v != null && v !== ""))];
    const c0 = P.cats[0], c0v = c0 ? catVals(c0) : [];
    // the first category's chips follow the colour plan (templates/encode/): its values in the reader's designer
    // order; past six, the largest five keep a hue and the rest share the quiet accent tint
    const cp = c0 && global.Encode ? global.Encode.plan([{ key: c0, of: (r) => r[c0] }], items) : null;
    const chipTok = (v, ink) => { if (!cp || !cp.colour) return null; const x = cp.colour.values.find((c) => c.key === String(v)); return x && x.slot ? `--series-${x.slot}-${ink ? "ink" : "soft"}` : ink ? "--ink-2" : "--accent-soft"; };
    const score = R.value && m.domain && m.domain[0] === 0 && m.domain[1] === 1 && m.better === "up";
    const ramp = global.collectionDemo && global.collectionDemo.scoreFill;
    const fmtNum = (v) => (v == null ? "" : m.format && m.format.percent ? Math.round(v * 100) + "%" : Number.isInteger(v) ? v.toLocaleString("en-US") : (+v).toFixed(2));
    const metricK = R.value || null, otherNums = P.nums.filter((f) => f !== metricK).slice(0, 3);
    const label = (f) => f.replace(/[_-]+/g, " ").replace(/^\w/, (c) => c.toUpperCase());
    const fit = Collection.fits(data);
    return Collection(host, Object.assign({
      id: opts.id || "shape", name: L(data.title, t) || "records", items, key: "__id", noun: opts.noun || ["record", "records", "条记录"], view: fit.view || "cards",
      cols: [{ k: P.title, label: label(P.title), w: 220 }]
        .concat(P.cats.map((f) => ({ k: f, label: label(f), w: 120 })), metricK ? [{ k: metricK, label: (m.label ? SlimText.Lz(m.label, m.zh, t) : label(metricK)), r: true, fmt: fmtNum, text: fmtNum, cell: score && ramp ? (v) => (v == null ? "" : ramp(v)) : undefined }] : [],
          otherNums.map((f) => ({ k: f, label: label(f), r: true })), P.text ? [{ k: P.text, label: label(P.text), w: 340 }] : []),
      fields: {
        title: P.title, desc: P.text || undefined, sub: P.cats[1] || undefined,
        chip: c0 ? { k: c0, tint: (v) => chipTok(v) || TINT[c0v.indexOf(v) % TINT.length][0], ink: (v) => chipTok(v, true) || TINT[c0v.indexOf(v) % TINT.length][1] } : undefined,
        metric: metricK ? { k: metricK, label: (m.label ? SlimText.Lz(m.label, m.zh, t) : label(metricK)), max: (m.domain && m.domain[1]) || Math.max(1, ...items.map((r) => +r[metricK] || 0)), fmt: fmtNum, fill: score && ramp ? ramp : () => "var(--accent-fill)" } : undefined,
        facts: otherNums.length ? otherNums.map((f) => ({ k: f, label: label(f) })) : undefined,
      },
      search: [P.title, P.text].concat(P.cats).filter(Boolean),
      facets: P.cats.slice(0, 2).map((f, i) => ({ k: f, label: label(f), tint: TINT[i][0], ink: TINT[i][1] })),
      sorts: [{ k: P.title, dir: 1, label: "Name", zh: "名称" }].concat(metricK ? [{ k: metricK, dir: m.better === "down" ? 1 : -1, label: m.label || label(metricK), zh: m.zh }] : []),
      defaultSort: metricK ? [[metricK, m.better === "down" ? 1 : -1]] : [[P.title, 1]],
    }, opts));
  };
  global.Collection = Collection;
})(window);
