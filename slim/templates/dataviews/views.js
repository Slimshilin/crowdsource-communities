/* Views: one adapter per view, turning a data shape (shapes.js) into the options of the component that draws it.
   Nothing is drawn here that another template already draws: charts come from templates/charts/, tables from
   templates/table/ (DataTable, NumberMatrix), item matrices from templates/item-matrix/, cards from
   templates/collection/, the relationship timeline from templates/relation-timeline/, files from templates/file-view/.
   The three small views no other template has (reading view, tile grid map, and the placeholders) are marked below.

     DataViews.ensure()                     → Promise: loads the chart and timeline files the page has not loaded yet
     DataViews.get(id)                      → { id, label: [en, zh], glyph, owner, mount(host, ctx) }
     DataViews.mount(id, host, ctx)         → handle { el, kind, destroy(), marks() → Map(key → Element), switchTo?(id) }
     DataViews.ready(id)                    → true when the component the view needs is loaded

   ctx = { data, d (DataShapes.describe(data)), t(en, zh), tipHTML?, onItem? }. Marks are keyed the same way in every
   view of a shape ("<category>|<series>" for series × categories, the item id for items), so the switcher can glide
   a bar into a dot, a cell or a point. Plain browser JS. */
(function (global) {
  "use strict";
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const isNum = (v) => typeof v === "number" && Number.isFinite(v);
  const uniq = (a) => [...new Set(a)];
  const lab = (v) => (v && typeof v === "object" && "en" in v ? v : String(v ?? ""));
  const SRC = (document.currentScript && document.currentScript.src) || "";
  const BASE = SRC ? SRC.replace(/[^/]*$/, "") : "";

  /* ------------------------------------------------------------------ load what the page lacks (charts, timeline) */
  const DEPS = [
    { test: () => global.Charts, js: "../charts/charts-core.js", css: "../charts/charts.css" },
    { test: () => global.Charts && global.Charts.has("line"), js: "../charts/charts-basic.js" },
    { test: () => global.Charts && global.Charts.has("histogram"), js: "../charts/charts-dist.js", css: "../charts/charts-dist-rel.css" },
    { test: () => global.Charts && global.Charts.has("radar"), js: "../charts/charts-rel.js" },
    { test: () => global.Charts && global.Charts.has("gantt"), js: "../charts/charts-sets-graph-time.js" },
    { test: () => global.Charts && global.Charts.fromShape, js: "../charts/charts-shapes.js" },
    { test: () => global.Charts && global.Charts.adapters && global.Charts.adapters.gantt, js: "../charts/charts-shapes-dist-rel.js" },
    { test: () => global.RelationTimeline, js: "../relation-timeline/relation-timeline.js", css: "../relation-timeline/relation-timeline.css" },
    { test: () => global.Arrange, js: "../controls/arrange.js", css: "../controls/arrange.css" },
    { test: () => global.Nebula, js: "../nebula/nebula.js", css: "../nebula/nebula.css" },
    { test: () => global.Charts && global.Charts.has("results"), js: "../charts/charts-stats.js" },
    { test: () => global.Trees, js: "../trees/trees-core.js", css: "../trees/trees.css" },
    { test: () => global.Trees && global.Trees.graph, js: "../trees/trees-graph.js" },
    { test: () => global.Sequence && global.Sequence.mount, js: "../sequence/sequence.js", css: "../sequence/sequence.css" },
    { test: () => global.Sequence && global.Sequence.layouts && global.Sequence.layouts.rail, js: "../sequence/sequence-paths.js" },
    { test: () => global.Sequence && global.Sequence.layouts && global.Sequence.layouts.spine, js: "../sequence/sequence-flow.js" },
    { test: () => global.Leaderboard, js: "../leaderboard/leaderboard.js", css: "../leaderboard/leaderboard.css" },
    { test: () => global.Compare, js: "../compare/compare.js", css: "../compare/compare.css" },
  ];
  const loaded = new Map();
  const load = (src, css) => {
    if (css && !document.querySelector(`link[href$="${css.replace(/^\.\.\//, "")}"]`)) { const l = document.createElement("link"); l.rel = "stylesheet"; l.href = BASE + css; document.head.appendChild(l); }
    if (document.querySelector(`script[src$="${src.replace(/^\.\.\//, "")}"]`) && !loaded.has(src)) return Promise.resolve();
    if (!loaded.has(src)) loaded.set(src, new Promise((res) => { const s = document.createElement("script"); s.src = BASE + src; s.onload = res; s.onerror = () => res(); document.head.appendChild(s); }));
    return loaded.get(src);
  };
  async function ensure() { for (const d of DEPS) if (!d.test()) await load(d.js, d.css); else if (d.css) load(d.js, d.css); }

  /* ------------------------------------------------------------------ prepared data: accessors, levels, labels */
  function prep(ctx) {
    const data = ctx.data, d = ctx.d || global.DataShapes.describe(data), R = d.roles, rows = data.rows || [];
    const get = (role) => { const f = R[role]; return f == null ? () => undefined : typeof f === "function" ? f : (x) => x[f]; };
    const levels = (role) => { const f = R[role]; if (!f) return []; const seen = uniq(rows.map(get(role)).filter((v) => v != null && v !== "")); const o = data.order && data.order[role]; return o ? o.filter((v) => seen.includes(v)).concat(seen.filter((v) => !o.includes(v))) : seen; };
    const m = data.measure || {};
    const t = ctx.t || ((en) => en);
    const mlabel = m.label ? { en: m.label, zh: m.zh || m.label } : { en: String(R.value || "Value"), zh: String(R.value || "数值") };
    const fmt = (v) => (v == null ? t("n/a", "无") : global.Charts ? global.Charts.fmt(v, m.format || (Number.isInteger(v) ? {} : { dec: 2 })) : String(v));
    const title = data.title || { en: "", zh: "" };
    return { data, d, R, rows, get, levels, m, mlabel, fmt, t, title, S: d.stats, domain: m.domain };
  }
  const K = (a, b) => `${a}|${b}`;
  const C = () => global.Charts;

  /* ------------------------------------------------------------------ handles */
  // every mounted view answers with one of these
  // a sheet or matrix asks its panel to hug it (panel:prefer-height); inside a switcher the stage decides the size
  const stopHeight = (el) => el.addEventListener("panel:prefer-height", (e) => e.stopPropagation());
  function handle(el, kind, o = {}) {
    return Object.assign({ el, kind, destroy() { el.remove(); }, marks: () => new Map() }, o);
  }
  // marks of mounted charts: [data-k] inside the plot (not the legend); "|_" (no series) is dropped so a single-series
  // bar and a dot keep the same key
  function chartMarks(roots, remap) {
    const out = new Map();
    roots.forEach((svg) => svg && svg.querySelectorAll("[data-k]").forEach((n) => { if (n.closest(".ch-legend")) return; let k = n.getAttribute("data-k").replace(/\|_$/, ""); if (remap) k = remap(k, n); if (k != null && !out.has(k)) out.set(k, n); }));
    return out;
  }
  function placeholder(host, ctx, info) {
    const t = ctx.t || ((en) => en), el = document.createElement("div");
    el.className = "dv-view dv-ph";
    el.innerHTML = `<div class="dv-ph-in"><span class="dv-ph-g">${info.glyph || ""}</span><b>${esc(t(info.label[0], info.label[1]))}</b>
      <span class="dv-ph-t">${esc(t(info.why[0], info.why[1]))}</span><span class="dv-ph-o">${esc(info.owner === "nobody yet" ? t("Not built yet · no template draws it", "尚未实现 · 还没有模板") : t(`Not built yet · waiting for ${info.owner}`, `尚未实现 · 等待 ${info.owner}`))}</span></div>`;
    host.appendChild(el);
    return handle(el, "placeholder");
  }
  // a chart view: mount spec(P) when the type is registered, otherwise a labelled placeholder
  const chartView = (type, spec, o = {}) => (host, ctx, info) => {
    if (!C() || !C().has(type)) return placeholder(host, ctx, Object.assign({}, info, { why: [`Waiting for the "${type}" chart (templates/charts/).`, `等待 "${type}" 图表（templates/charts/）。`] }));
    const P = prep(ctx), el = document.createElement("div"); el.className = "dv-view dv-chart"; host.appendChild(el);
    const s = spec(P, ctx);
    if (s && s.__note) { el.innerHTML = `<div class="dv-empty">${esc(P.t(s.__note[0], s.__note[1]))}</div>`; return handle(el, "note"); }
    const api = C().mount(el, Object.assign({ type, title: P.title, legend: true }, ctx.selection ? { selection: ctx.selection, select: true } : {}, s));
    return handle(el, "chart", { chart: api, destroy() { api.destroy(); el.remove(); }, marks: () => (o.marks ? o.marks(api.chart.svg, P) : chartMarks([api.chart.svg], o.remap && ((k, n) => o.remap(k, n, P)))) });
  };
  const facetView = (spec, by, order, o = {}) => (host, ctx, info) => {
    if (!C() || !C().has(spec.type || "bar")) return placeholder(host, ctx, Object.assign({}, info, { why: ["Waiting for the chart core.", "等待图表核心。"] }));
    const P = prep(ctx), el = document.createElement("div"); el.className = "dv-view dv-facets"; host.appendChild(el);
    const S = typeof spec === "function" ? spec(P) : spec;
    const f = C().facets(el, Object.assign({ data: S.data, by: by(P), order: order(P), spec: Object.assign({}, S.spec, ctx.selection ? { selection: ctx.selection, select: true } : {}), minW: S.minW || 210, cell: S.cell || 170, share: S.share }, S.xOf ? { xOf: S.xOf } : {}, S.yOf ? { yOf: S.yOf } : {}));
    return handle(el, "facets", { destroy() { f.destroy(); el.remove(); }, marks: () => chartMarks(f.charts.map((c) => c.chart.svg)) });
  };

  /* ------------------------------------------------------------------ the shared value axis */
  const vaxis = (P) => Object.assign({ label: P.mlabel, format: P.m.format, domain: P.domain }, P.domain ? { nice: false } : {});
  const seriesList = (P, role = "series") => P.levels(role).map((k) => ({ key: String(k), label: String(k) }));
  const present = (P) => P.rows.filter((r) => isNum(P.get("value")(r)));

  /* ------------------------------------------------------------------ number matrix (templates/table/number-matrix.js) */
  function numberMatrix(host, ctx, o) {
    const P = prep(ctx), el = document.createElement("div"); el.className = "dv-view dv-nm"; host.appendChild(el);
    if (!global.NumberMatrix) return placeholder(host, ctx, { label: ["Number matrix", "数字矩阵"], why: ["Needs templates/table/number-matrix.js.", "需要 templates/table/number-matrix.js。"], owner: "sheet" });
    const mo = o.opts(P), keyOf = (r, c) => (o.key ? o.key(r, c) : K(c, r)), sel = ctx.selection;
    if (sel) mo.onCell = (r, c) => sel.toggle(keyOf(String(r.key), String(c.key)));
    // dark mode: only cells on a filled pastel take the dark ink; empty, zero and diagonal cells keep the light ink
    if (mo.fill) mo.ink = (v, r, c) => !/--(lv-0|wash|na-bg|paper)\)/.test(String(mo.fill(v, r, c)));
    const nm = global.NumberMatrix(el, Object.assign({ id: "dv" + Math.random().toString(36).slice(2, 7), size: o.size || "sm", t: P.t, download: true, showTip: global.G && global.G.showTip, hideTip: global.G && global.G.hideTip }, mo));
    stopHeight(el);
    // the matrix's own selected-cell look shows the lock (one cell); a lock of several leaves the matrix as it is
    const paintSel = () => { if (!nm.setSelected) return; let hit = null; if (sel && sel.active()) el.querySelectorAll("td[data-r][data-c]").forEach((td) => { if (!hit && sel.has(keyOf(td.dataset.r, td.dataset.c))) hit = [td.dataset.r, td.dataset.c]; }); nm.setSelected(hit); };
    const offSel = sel ? sel.on(paintSel) : null; requestAnimationFrame(paintSel);
    return handle(el, "matrix", { nm, destroy() { if (offSel) offSel(); try { nm.destroy(); } catch (e) { /* already gone */ } el.remove(); }, marks: () => { const m = new Map(); el.querySelectorAll("td[data-r][data-c]").forEach((td) => { const k = o.key ? o.key(td.dataset.r, td.dataset.c) : K(td.dataset.c, td.dataset.r); m.set(k, td); if (o.alias) o.alias(td.dataset.r, td.dataset.c).forEach((a) => m.set(a, td)); }); return m; } });
  }
  // one hue for counts and intensities: five levels, the lowest non-empty value still visible (§11)
  const levelFill = (v, max) => (v == null ? "var(--na-bg)" : v === 0 ? "var(--lv-0)" : `var(--lv-${Math.min(4, 1 + Math.floor((v / (max || 1)) * 3.999))})`);
  const valueFill = (P) => { const dom = P.domain || (P.S.domain || [0, 1]); return (v) => (v == null ? "var(--na-bg)" : dom[0] === 0 && dom[1] === 1 ? C().scoreFill(v) : levelFill(v - Math.min(0, dom[0]), dom[1] - Math.min(0, dom[0]))); };

  /* ------------------------------------------------------------------ item matrix (templates/item-matrix/) */
  function itemMatrix(host, ctx, build) {
    const P = prep(ctx), el = document.createElement("div"); el.className = "dv-view dv-imx"; host.appendChild(el);
    if (!global.ItemMatrix) return placeholder(host, ctx, { label: ["Item matrix", "条目矩阵"], why: ["Needs templates/item-matrix/.", "需要 templates/item-matrix/。"], owner: "item-matrix" });
    const b = build(P), inner = document.createElement("div"), sel = ctx.selection; el.appendChild(inner);
    const mx = global.ItemMatrix(inner, Object.assign({ pack: "off", t: (s, zh) => P.t(s, TZH[s] || zh), showTip: global.G && global.G.showTip, hideTip: global.G && global.G.hideTip,
      onOpen: sel ? (it) => sel.toggle(String(it.id)) : null }, b));
    const inSel = (it) => { const id = String(it.id), g = id.split("#")[0]; return sel.has(id) || sel.has(g) || (it._alias && (sel.has(it._alias) || sel.has(it._alias.split("#")[0]))); };
    const paintSel = () => mx.pinWhere(sel && sel.active() ? inSel : null, sel && sel.label);
    const offSel = sel ? sel.on(paintSel) : null; if (sel && sel.active()) requestAnimationFrame(paintSel);
    return handle(el, "matrix", { mx, destroy() { if (offSel) offSel(); mx.destroy(); el.remove(); }, marks: () => { const m = new Map(), byId = new Map(b.items.map((it) => [String(it.id), it])); el.querySelectorAll("g.cell[data-id]").forEach((g) => { m.set(g.dataset.id, g); const it = byId.get(g.dataset.id); if (it && it._alias) m.set(it._alias, g); }); return m; } });
  }
  const TZH = { "Re-order": "重新排序", "Sort each row, highest first; press again for the original order": "每行按数值从高到低排序；再按一次恢复原顺序", Shape: "形状" };
  const bandLegend = (P) => { const fill = valueFill(P), dom = P.domain || P.S.domain || [0, 1], f = (x) => P.fmt(x); const cuts = [0, 0.2, 0.4, 0.6, 0.8, 1].map((k) => dom[0] + k * (dom[1] - dom[0]));
    return { classify: (it) => (it.v == null ? "na" : "b" + Math.min(4, Math.floor(((it.v - dom[0]) / (dom[1] - dom[0] || 1)) * 5))), fill: (it) => fill(it.v), value: (it) => it.v,
      legend: [0, 1, 2, 3, 4].map((i) => ({ key: "b" + i, label: `${f(cuts[i])}–${f(cuts[i + 1])}`, fill: fill((cuts[i] + cuts[i + 1]) / 2) })).concat([{ key: "na", label: P.t("missing", "缺失"), fill: "var(--missing-fill, var(--na-bg))", x: true }]) }; };
  const VERDICT = { Accept: "var(--v-accept)", Revise: "var(--v-revise)", Reject: "var(--v-reject)" };
  const catLegend = (vals, t) => vals.map((v, i) => ({ key: String(v), label: String(v), fill: VERDICT[v] || (C() ? C().color(i) : `var(--series-${(i % 3) + 1})`) }));

  /* ------------------------------------------------------------------ table (templates/table/table.js) */
  function table(host, ctx, build) {
    const P = prep(ctx), el = document.createElement("div"); el.className = "dv-view dv-table"; host.appendChild(el);
    if (!global.DataTable) return placeholder(host, ctx, { label: ["Table", "表格"], why: ["Needs templates/table/table.js.", "需要 templates/table/table.js。"], owner: "sheet" });
    const b = build(P);
    const dt = global.DataTable(el, Object.assign({ id: "dv" + Math.random().toString(36).slice(2, 7), name: "data", mode: "full", per: "fit", t: P.t, showTip: global.G && global.G.showTip, hideTip: global.G && global.G.hideTip, popover: global.G && global.G.popover, closePop: global.G && global.G.closePop }, b));
    stopHeight(el);
    return handle(el, "table", { dt, destroy() { try { dt.destroy(); } catch (e) { /* already gone */ } el.remove(); } });
  }
  const numCol = (P, k, label) => ({ k, label, r: true, fmt: (v) => P.fmt(v), text: (v) => P.fmt(v), cell: P.domain && P.domain[0] === 0 && P.domain[1] === 1 ? (v) => (v == null ? "var(--na-bg)" : C().scoreFill(v)) : undefined });
  // a pivot: one row per `rowRole`, one column per `colRole`
  const pivot = (P, rowRole, colRole) => { const rs = P.levels(rowRole), cs = P.levels(colRole), at = new Map(P.rows.map((r) => [K(P.get(rowRole)(r), P.get(colRole)(r)), P.get("value")(r)]));
    return { rows: rs.map((r) => Object.assign({ _k: String(r), name: String(r) }, Object.fromEntries(cs.map((c, j) => ["c" + j, at.get(K(r, c)) ?? null])))), cols: [{ k: "name", label: String(P.R[rowRole]), w: 160 }].concat(cs.map((c, j) => numCol(P, "c" + j, String(c)))) }; };
  const rawTable = (fields) => (P) => { const F = fields || uniq(P.rows.slice(0, 50).flatMap((r) => Object.keys(r))); return { rows: P.rows.map((r) => Object.fromEntries(F.map((f) => [f, Array.isArray(r[f]) ? r[f].join(", ") : r[f]]))), cols: F.map((f, i) => (P.rows.some((r) => isNum(r[f])) ? numCol(P, f, f) : { k: f, label: f, w: i ? undefined : 130, mono: i === 0 && /id|run|task/i.test(f) })) }; };

  /* ------------------------------------------------------------------ cards and list (templates/collection/) */
  function collection(view) {
    return (host, ctx) => {
      const P = prep(ctx), el = document.createElement("div"); el.className = "dv-view dv-co"; host.appendChild(el);
      if (!global.Collection || !global.DataTable) return placeholder(host, ctx, { label: ["Cards", "卡片"], why: ["Needs templates/collection/.", "需要 templates/collection/。"], owner: "effects" });
      const R = P.R, cat = R.category, id = R.item || "id";
      const items = P.rows.map((r, i) => Object.assign({}, r, { id: String(r[id] ?? i) }));
      // category chips take the series palette's soft tint and ink (never a verdict hue)
      const tints = Array.from({ length: 10 }, (_, i) => `--series-${i + 1}-soft`), inks = Array.from({ length: 10 }, (_, i) => `--series-${i + 1}-ink`);
      const cats = cat ? uniq(items.map((r) => r[cat])) : [];
      const co = global.Collection(el, { id: "dvco", name: "records", items, key: "id", view, card: "summary",
        cols: [{ k: R.title, label: P.t("Title", "标题"), w: 240 }].concat(cat ? [{ k: cat, label: cat, w: 110 }] : [], [{ k: R.text, label: P.t("Text", "文字"), w: 360 }]),
        fields: { title: R.title, desc: R.text, chip: cat ? { k: cat, tint: (v) => tints[cats.indexOf(v) % tints.length], ink: (v) => inks[cats.indexOf(v) % inks.length] } : undefined },
        search: [R.title, R.text], noun: ["record", "records", "条"], t: P.t, showTip: global.G && global.G.showTip, hideTip: global.G && global.G.hideTip, popover: global.G && global.G.popover, closePop: global.G && global.G.closePop,
        storage: { get: (k, d) => d, set() {} }, getParam: () => null, setParam() {} });
      let cur = view;
      stopHeight(el);
      return handle(el, "collection", { co, destroy() { try { co.destroy(); } catch (e) { /* already gone */ } el.remove(); }, marks: () => new Map(),
        // cards ↔ list morph is the collection's own (each item glides from its row to its card)
        switchTo(next) { if (next !== "cards" && next !== "list") return false; if (next === cur) return true; cur = next; co.setView(next); return true; } });
    };
  }

  /* ------------------------------------------------------------------ the views */
  const V = {};
  const def = (id, label, owner, mount, glyph) => (V[id] = { id, label, owner, mount, glyph: glyph || GLY[id] || GLY.bar });

  // tiny view glyphs (16 × 16), drawn in the line style of the gallery icons
  const g = (b) => `<svg viewBox="0 0 16 16" aria-hidden="true">${b}</svg>`;
  const GLY = {
    bar: g('<path d="M2 3h9M2 8h12M2 13h6"/>'), lollipop: g('<path d="M2 3h8M2 8h10M2 13h5"/><circle cx="11.5" cy="3" r="1.4"/><circle cx="13.5" cy="8" r="1.4"/><circle cx="8.5" cy="13" r="1.4"/>'),
    dot: g('<path d="M2 4h12M2 8h12M2 12h12" class="thin"/><circle cx="5" cy="4" r="1.5"/><circle cx="10" cy="4" r="1.5" class="b"/><circle cx="7" cy="8" r="1.5"/><circle cx="12" cy="8" r="1.5" class="b"/><circle cx="4" cy="12" r="1.5"/><circle cx="8" cy="12" r="1.5" class="b"/>'),
    groupedBar: g('<path d="M3 14V7M5.5 14V4M9.5 14V9M12 14V6"/>'), stackedBar: g('<path d="M2 4h6M8.6 4h5M2 8h4M6.6 8h7M2 12h8M10.6 12h3"/>'),
    line: g('<path d="M2 12C4.5 11 5 6 8 7s4-4 6-4"/><path d="M2 14c3-1 5-3 8-3s3-2 4-2" class="b"/>'), slope: g('<path d="M3 4v9M13 4v9" class="thin"/><path d="M3 10l10-5M3 6l10 4" />'),
    heat: g('<rect x="2" y="2" width="5.5" height="5.5" rx="1.3"/><rect x="8.5" y="2" width="5.5" height="5.5" rx="1.3" class="f"/><rect x="2" y="8.5" width="5.5" height="5.5" rx="1.3" class="f"/><rect x="8.5" y="8.5" width="5.5" height="5.5" rx="1.3"/>'),
    itemMatrix: g('<rect x="2" y="3" width="3" height="3" rx=".8"/><rect x="6.5" y="3" width="3" height="3" rx=".8"/><rect x="11" y="3" width="3" height="3" rx=".8" class="f"/><rect x="2" y="9.5" width="3" height="3" rx=".8" class="f"/><rect x="6.5" y="9.5" width="3" height="3" rx=".8"/>'),
    radar: g('<path d="M8 2l5.5 4-2 6.5h-7L2.5 6z" class="thin"/><path d="M8 4.5l3.5 2.5-1.3 4H6l-1.7-4z"/>'), table: g('<rect x="2" y="3" width="12" height="10" rx="2"/><path d="M2 6.5h12M6 6.5V13" class="thin"/>'),
    cards: g('<rect x="2" y="2.5" width="5" height="5" rx="1.4"/><rect x="9" y="2.5" width="5" height="5" rx="1.4"/><rect x="2" y="9" width="5" height="5" rx="1.4"/><rect x="9" y="9" width="5" height="5" rx="1.4"/>'),
    list: g('<path d="M5.5 4h8M5.5 8h8M5.5 12h8"/><circle cx="2.6" cy="4" r=".9"/><circle cx="2.6" cy="8" r=".9"/><circle cx="2.6" cy="12" r=".9"/>'),
    facets: g('<rect x="2" y="2" width="5" height="5" rx="1.3"/><rect x="9" y="2" width="5" height="5" rx="1.3"/><rect x="2" y="9" width="5" height="5" rx="1.3"/><rect x="9" y="9" width="5" height="5" rx="1.3"/><path d="M3.5 5.5l1.2-1.5 1 .8M10.5 5.5l1.2-1 1 .4" class="thin"/>'),
    histogram: g('<path d="M2.5 14V10M5.5 14V6M8.5 14V3.5M11.5 14V7M14 14v-2.5"/>'), strip: g('<circle cx="3" cy="8" r="1.2"/><circle cx="5.5" cy="6.5" r="1.2"/><circle cx="7" cy="9.5" r="1.2"/><circle cx="9" cy="7" r="1.2"/><circle cx="11" cy="9" r="1.2"/><circle cx="13" cy="7.5" r="1.2"/>'),
    boxplot: g('<path d="M2 8h3M11 8h3M2 6v4M14 6v4" class="thin"/><rect x="5" y="5" width="6" height="6" rx="1.6"/><path d="M8 5.5v5"/>'), violin: g('<path d="M8 2c-2 3-4 4-4 6s2 3 4 6c2-3 4-4 4-6s-2-3-4-6z"/>'),
    raincloud: g('<path d="M2 8c2-4 5-5 7-5s4 2 5 5z"/><circle cx="4" cy="12" r="1"/><circle cx="7" cy="12.5" r="1"/><circle cx="10" cy="12" r="1"/>'), ridgeline: g('<path d="M2 6c3-3 5 0 7-2s3 1 5 2M2 10c2-2 4 1 6-1s4-2 6 1M2 14c3-2 4 0 6-1s4-1 6 0"/>'),
    ecdf: g('<path d="M2 14h3v-3h3v-4h3V4h3"/>'), donut: g('<circle cx="8" cy="8" r="5.5"/><path d="M8 2.5a5.5 5.5 0 0 1 5.5 5.5" class="b"/>'),
    stack100: g('<rect x="2" y="6" width="12" height="4" rx="1.5"/><path d="M7 6v4M11 6v4" class="thin"/>'),
    dumbbell: g('<path d="M4 4h7M3 8h9M6 12h4" class="thin"/><circle cx="4" cy="4" r="1.4"/><circle cx="11" cy="4" r="1.4" class="b"/><circle cx="3" cy="8" r="1.4"/><circle cx="12" cy="8" r="1.4" class="b"/><circle cx="6" cy="12" r="1.4"/><circle cx="10" cy="12" r="1.4" class="b"/>'),
    diverging: g('<path d="M8 2v12" class="thin"/><path d="M8 4h5M8 8H4M8 12h3"/>'), scatter: g('<circle cx="4" cy="11" r="1.3"/><circle cx="6.5" cy="8" r="1.3"/><circle cx="9" cy="9" r="1.3"/><circle cx="11" cy="5" r="1.3"/><circle cx="13" cy="3.5" r="1.3"/>'),
    parallel: g('<path d="M2.5 2v12M8 2v12M13.5 2v12" class="thin"/><path d="M2.5 5L8 10l5.5-6M2.5 11L8 6l5.5 6"/>'), corr: g('<rect x="2" y="2" width="3.5" height="3.5" rx=".8" class="f"/><rect x="6.2" y="6.2" width="3.5" height="3.5" rx=".8" class="f"/><rect x="10.5" y="10.5" width="3.5" height="3.5" rx=".8" class="f"/><rect x="6.2" y="2" width="3.5" height="3.5" rx=".8"/><rect x="10.5" y="2" width="3.5" height="3.5" rx=".8"/><rect x="10.5" y="6.2" width="3.5" height="3.5" rx=".8"/>'),
    projection: g('<circle cx="4" cy="5" r="1.2"/><circle cx="5.5" cy="7" r="1.2"/><circle cx="11" cy="10" r="1.2"/><circle cx="12" cy="12" r="1.2"/><circle cx="10" cy="4" r="1.2"/><path d="M2 14l12-12" class="thin"/>'),
    treemap: g('<rect x="2" y="2" width="7" height="12" rx="1.5"/><rect x="10" y="2" width="4" height="6" rx="1.2"/><rect x="10" y="9" width="4" height="5" rx="1.2"/>'), icicle: g('<rect x="2" y="2" width="3.5" height="12" rx="1"/><rect x="6.3" y="2" width="3.5" height="7" rx="1"/><rect x="6.3" y="10" width="3.5" height="4" rx="1"/><rect x="10.6" y="2" width="3.5" height="4" rx="1"/>'),
    tree: g('<path d="M3 3h5M5 6.5h6M5 10h4M7 13.5h6M3 3v7M5 6.5v7" class="thin"/>'), sankey: g('<path d="M2 3c6 0 6 6 12 6M2 9c6 0 6-5 12-5M2 13c6 0 6 0 12 0"/>'),
    network: g('<circle cx="4" cy="4" r="1.6"/><circle cx="12" cy="5" r="1.6"/><circle cx="7" cy="12" r="1.6"/><path d="M5.5 4.3l5 .5M4.7 5.4l1.6 5M11 6.3l-3 4.4" class="thin"/>'), timeline: g('<path d="M2 5h12M2 11h12" class="thin"/><rect x="2.5" y="3.5" width="4" height="3" rx="1"/><rect x="8" y="9.5" width="5" height="3" rx="1"/><path d="M6.5 5c2 0 1 6 1.5 6"/>'),
    gantt: g('<path d="M2 4h6M5 8h8M3 12h5"/>'), calendar: g('<rect x="2" y="3" width="12" height="11" rx="2"/><path d="M2 6.5h12M5.5 2v2M10.5 2v2" class="thin"/>'), reading: g('<path d="M3 3h10M3 6h10M3 9h10M3 12h6"/>'),
    nebula: g('<circle cx="4" cy="5" r="1"/><circle cx="8" cy="3" r=".8"/><circle cx="11" cy="7" r="1.3"/><circle cx="6" cy="10" r="1.1"/><circle cx="12" cy="12" r=".9"/><circle cx="3" cy="13" r=".7"/><circle cx="9" cy="13" r=".8"/>'),
    interval: g('<path d="M4 4h7M3 8h10M5 12h5" class="thin"/><circle cx="7.5" cy="4" r="1.4"/><circle cx="8" cy="8" r="1.4"/><circle cx="7.5" cy="12" r="1.4"/>'),
    roc: g('<path d="M2 14L14 2" class="thin"/><path d="M2 14C3 7 6 4 14 2"/>'), leaderboard: g('<path d="M6 4h8M6 8h6M6 12h4"/><path d="M2.5 3.2v1.6M2 8h1.2M2 11.2h1.4l-1.4 1.6h1.4" class="thin"/>'),
    treeLR: g('<circle cx="3" cy="8" r="1.5"/><circle cx="11" cy="4" r="1.5"/><circle cx="11" cy="12" r="1.5"/><path d="M4.5 8C8 8 7 4 9.5 4M4.5 8C8 8 7 12 9.5 12" class="thin"/>'),
    radialTree: g('<circle cx="8" cy="8" r="1.6"/><circle cx="8" cy="2.5" r="1.2"/><circle cx="13" cy="10.5" r="1.2"/><circle cx="3" cy="10.5" r="1.2"/><path d="M8 6.4V3.7M9.4 8.8l2.5 1.2M6.6 8.8 4.1 10" class="thin"/>'),
    mind: g('<rect x="5.5" y="6.5" width="5" height="3" rx="1.5"/><path d="M5.5 8C3.5 8 3.5 4 1.5 4M5.5 8C3.5 8 3.5 12 1.5 12M10.5 8c2 0 2-4 4-4M10.5 8c2 0 2 4 4 4" class="thin"/>'),
    seq_rail: g('<path d="M1.5 8h13" class="thin"/><circle cx="3.5" cy="8" r="1.4"/><circle cx="8" cy="8" r="1.4"/><circle cx="12.5" cy="8" r="1.4"/><path d="M3.5 6V4M8 10v2M12.5 6V4" class="thin"/>'),
    seq_spine: g('<path d="M4 2v12" class="thin"/><circle cx="4" cy="4" r="1.3"/><circle cx="4" cy="9" r="1.3"/><path d="M7 4h7M7 9h5M7 11h6" class="thin"/>'),
    seq_snake: g('<path d="M2 4h11a2 2 0 0 1 0 4H3a2 2 0 0 0 0 4h11" class="thin"/><circle cx="5" cy="4" r="1.2"/><circle cx="10" cy="8" r="1.2"/><circle cx="6" cy="12" r="1.2"/>'),
    seq_metro: g('<path d="M2 5h12M2 5c4 0 4 6 8 6h4" class="thin"/><circle cx="5" cy="5" r="1.3"/><circle cx="11" cy="5" r="1.3"/><circle cx="12" cy="11" r="1.3"/>'),
    seq_stem: g('<path d="M8 14V2" class="thin"/><path d="M8 5c2-2 4-2 5-1M8 9C6 7 4 7 3 8M8 12c2-1 3-1 4 0"/>'), seq_stepper: g('<circle cx="3" cy="8" r="1.8"/><circle cx="8" cy="8" r="1.8"/><circle cx="13" cy="8" r="1.8" class="thin"/><path d="M4.8 8h1.4M9.8 8h1.4" class="thin"/>'),
    claim: g('<rect x="2" y="2.5" width="5" height="11" rx="1.3"/><path d="M9 5h5M9 8h4M9 11h5"/>'), tileMap: g('<rect x="2" y="2" width="3.5" height="3.5" rx=".9"/><rect x="6.2" y="2" width="3.5" height="3.5" rx=".9" class="f"/><rect x="6.2" y="6.2" width="3.5" height="3.5" rx=".9"/><rect x="10.5" y="6.2" width="3.5" height="3.5" rx=".9" class="f"/><rect x="2" y="10.5" width="3.5" height="3.5" rx=".9"/>'),
  };

  // ---------- one measure (values) and distributions
  const valRows = (P) => present(P);
  const keyItem = (P) => { const f = P.get("item"); return (d, i) => String(f(d) ?? i); };
  const xSpec = (P) => ({ field: P.R.value, label: P.mlabel, format: P.m.format, domain: P.domain });
  const withKey = (P) => { const f = P.get("item"); return P.rows.map((r, i) => Object.assign({ _k: String(f(r) ?? i) }, r)); };
  def("histogram", ["Histogram", "直方图"], "chartsB", chartView("histogram", (P) => ({ data: withKey(P), x: xSpec(P), key: "_k" })));
  def("strip", ["Beeswarm plot", "蜂群图"], "chartsB", chartView("strip", (P) => ({ data: withKey(P), x: xSpec(P), by: P.R.group, series: P.R.group ? seriesList(P, "group") : undefined, key: "_k", mode: P.S.n > 300 ? "jitter" : "swarm", r: P.S.n > 300 ? 2.4 : 4 })));
  def("boxplot", ["Box plot", "箱线图"], "chartsB", chartView("boxplot", (P) => ({ data: withKey(P), x: xSpec(P), by: P.R.group, series: P.R.group ? seriesList(P, "group") : undefined, key: "_k", dots: P.S.n <= 600 })));
  def("violin", ["Violin plot", "小提琴图"], "chartsB", chartView("violin", (P) => ({ data: withKey(P), y: Object.assign(xSpec(P), { cut: P.domain }), by: P.R.group, series: seriesList(P, "group"), inner: "box" })));
  def("raincloud", ["Raincloud plot", "雨云图"], "chartsB", chartView("raincloud", (P) => ({ data: withKey(P), x: xSpec(P), by: P.R.group, series: seriesList(P, "group"), key: "_k" })));
  def("ridgeline", ["Ridgeline plot", "山脊图"], "chartsB", chartView("ridgeline", (P) => ({ data: withKey(P), x: xSpec(P), by: P.R.group, series: seriesList(P, "group") })));
  def("ecdf", ["ECDF plot", "经验分布函数图"], "chartsB", chartView("ecdf", (P) => ({ data: withKey(P), x: xSpec(P), by: P.R.group, series: P.R.group ? seriesList(P, "group") : undefined })));

  // ---------- one measure by category, ranked, part of a whole, places
  const catRole = (P) => (P.R.category ? "category" : P.R.item ? "item" : P.R.region ? "region" : "set");
  const catRows = (P) => { const cf = P.get(catRole(P)), vf = P.get("value"); return P.rows.map((r) => ({ label: String(cf(r)), value: vf(r) })); };
  def("bar", ["Bar chart", "条形图"], "chartsA", (host, ctx, info) => {
    const P = prep(ctx);
    if (P.d.shape === "sets") return chartView("bar", () => ({ data: setSizes(P), cat: "label", value: "value", sort: "desc", valueAxis: { label: P.t("Items", "条目数") } }))(host, ctx, info);
    if (P.d.shape === "hierarchy") return chartView("bar", () => ({ data: leaves(P).slice(0, 30), cat: "label", value: "value", sort: "desc", valueAxis: { label: P.mlabel } }))(host, ctx, info);
    return chartView("bar", () => ({ data: catRows(P).filter((r) => isNum(r.value)), cat: "label", value: "value", sort: P.d.shape === "partWhole" ? undefined : "desc", valueAxis: { label: P.mlabel, format: P.m.format, domain: P.domain }, horizontal: !(P.S.ordered && P.S.ordered.category),
      colorBy: P.data.semantic ? (d) => ({ Accept: "accept", Revise: "revise", Reject: "reject" }[d.label]) : undefined }))(host, ctx, info);
  });
  def("lollipop", ["Lollipop chart", "棒棒糖图"], "chartsA", chartView("lollipop", (P) => ({ data: catRows(P).filter((r) => isNum(r.value)), cat: "label", value: "value", valueAxis: { label: P.mlabel, format: P.m.format } })));
  def("dot1", ["Dot plot", "点图"], "chartsA", chartView("dot", (P) => ({ data: catRows(P).filter((r) => isNum(r.value)), cat: "label", value: "value", valueAxis: { label: P.mlabel, format: P.m.format }, legend: false })), GLY.dot);
  def("stack100", ["100% bar", "百分比条"], "chartsA", (host, ctx, info) => {
    const P = prep(ctx), rows = catRows(P).filter((r) => isNum(r.value)), tot = rows.reduce((a, r) => a + r.value, 0) || 1;
    const h = stack100Chart(host, ctx, info);
    if (h.kind !== "chart" || !global.DataTable) return h;
    h.el.classList.add("dv-s100"); const side = document.createElement("div"); side.className = "dv-s100-t"; h.el.appendChild(side);
    stopHeight(side);
    const sdt = global.DataTable(side, { id: "dvs100", name: "parts", mode: "compact", per: "all", t: P.t, rows: rows.map((r) => ({ part: r.label, n: r.value, share: r.value / tot })),
      cols: [{ k: "part", label: String(P.R.category), w: 180 }, { k: "n", label: P.t("Count", "数量"), r: true }, { k: "share", label: P.t("Share", "占比"), r: true, fmt: (v) => `${(v * 100).toFixed(v < 0.1 ? 1 : 0)}%`, text: (v) => `${(v * 100).toFixed(1)}%` }], defaultSort: [["n", -1]] });
    const d0 = h.destroy; h.destroy = () => { try { sdt.destroy(); } catch (e) { /* already gone */ } d0(); };
    return h;
  });
  const stack100Chart = chartView("stackedBar", (P) => ({ data: catRows(P).map((r) => ({ cat: P.t("All", "全部"), part: r.label, value: r.value ?? 0 })), cat: "cat", by: "part", value: "value", percent: true, horizontal: true,
      series: P.data.semantic ? catRows(P).map((r) => ({ key: r.label, label: r.label, color: r.label.toLowerCase() })) : undefined, minH: 120, thickness: 28 }), { remap: (k) => k.split("|").pop() });
  def("donut", ["Donut chart", "环形图"], "chartsA", chartView("donut", (P) => ({ data: catRows(P).map((r) => Object.assign(r, P.data.semantic ? { color: r.label.toLowerCase() } : {})), cat: "label", value: "value", rotate: { key: "view:donut" } })));
  // tile grid map: no other template draws one, and it needs no map file: equal squares at (gx, gy)
  def("tileMap", ["Tile grid map", "方块地图"], "dataviews", (host, ctx) => {
    const P = prep(ctx), el = document.createElement("div"); el.className = "dv-view dv-tiles"; host.appendChild(el);
    const rows = P.rows.filter((r) => r.gx != null), mx = Math.max(...rows.map((r) => P.get("value")(r) || 0)), W = Math.max(...rows.map((r) => r.gx)) + 1, H = Math.max(...rows.map((r) => r.gy)) + 1;
    el.innerHTML = `<div class="dv-tile-grid" style="grid-template-columns:repeat(${W}, minmax(34px, 58px));grid-template-rows:repeat(${H}, minmax(34px, 58px))">${rows.map((r) => { const v = P.get("value")(r); return `<div class="dv-tile" data-k="${esc(P.get("region")(r))}" style="grid-column:${r.gx + 1};grid-row:${r.gy + 1};background:${levelFill(v, mx)}" title="${esc(P.get("region")(r))}: ${esc(P.fmt(v))}"><b>${esc(P.get("region")(r))}</b><span>${esc(P.fmt(v))}</span></div>`; }).join("")}</div>
      <p class="dv-cap">${esc(P.t("Squares sit roughly where each country is; size carries no meaning, colour is the count (five levels).", "方块大致放在各国的位置；大小没有含义，颜色表示数量（五档）。"))}</p>`;
    return handle(el, "html", { marks: () => { const m = new Map(); el.querySelectorAll(".dv-tile").forEach((n) => m.set(n.dataset.k, n)); return m; } });
  }, GLY.tileMap);

  // ---------- series × categories (and the 2-D shapes that reuse it)
  const sbcRows = (P) => { const s = P.get("series"), c = P.get("category"), v = P.get("value"); return P.rows.map((r) => ({ s: String(s(r)), c: String(c(r)), v: v(r), k: K(c(r), s(r)) })); };
  def("groupedBar", ["Grouped bar chart", "分组柱状图"], "chartsA", (host, ctx, info) => {
    const P = prep(ctx);
    if (P.d.shape === "contingency") return chartView("groupedBar", () => ({ data: P.rows, cat: P.R.row, by: P.R.col, value: P.R.value, series: seriesList(P, "col"), valueAxis: { label: P.mlabel } }))(host, ctx, info);
    return chartView("groupedBar", () => ({ data: sbcRows(P).filter((r) => isNum(r.v)), cat: "c", by: "s", value: "v", series: seriesList(P), valueAxis: vaxis(P) }))(host, ctx, info);
  });
  def("dot", ["Dot plot", "点图"], "chartsA", chartView("dot", (P) => ({ data: sbcRows(P).filter((r) => isNum(r.v)), cat: "c", by: "s", value: "v", series: seriesList(P), valueAxis: vaxis(P), sort: false })));
  def("line", ["Line chart", "折线图"], "chartsA", (host, ctx, info) => {
    const P = prep(ctx);
    if (P.d.shape === "timeSeries") return chartView("line", () => ({ data: P.rows.map((r) => ({ t: new Date(P.get("time")(r)), v: P.get("value")(r), s: String(P.get("series")(r) ?? "_"), k: K(P.get("time")(r), P.get("series")(r) ?? "_") })), x: { field: "t", type: "time" }, y: Object.assign({ field: "v", label: P.mlabel, format: P.m.format, domain: P.domain }, P.domain ? { nice: false, pad: 0 } : {}), by: P.R.series ? "s" : undefined, series: P.R.series ? seriesList(P) : undefined, key: "k" }))(host, ctx, info);
    const cats = P.levels("category");
    return chartView("line", () => ({ data: sbcRows(P).map((r) => ({ x: cats.indexOf(r.c), y: r.v, s: r.s, k: r.k })), x: { field: "x", type: "linear", nice: false, domain: [0, cats.length - 1], label: String(P.R.category), format: (i) => (Number.isInteger(+i) ? String(cats[+i] ?? "") : "") }, y: Object.assign({ field: "y", label: P.mlabel, format: P.m.format, domain: P.domain }, P.domain ? { nice: false, pad: 0 } : {}), by: "s", series: seriesList(P), key: "k", points: true }))(host, ctx, info);
  });
  def("slope", ["Slope chart", "斜率图"], "chartsA", (host, ctx, info) => {
    const P = prep(ctx);
    if (P.d.shape === "paired") { const L = P.data.labels || { before: "before", after: "after" }; return chartView("slope", () => ({ data: pairLong(P), cat: "item", by: "phase", value: "v", series: [{ key: L.before, label: L.before }, { key: L.after, label: L.after }], valueAxis: vaxis(P), colorBy: "change" }), { marks: (svg) => pairMarks(svg, [L.before, L.after], (moment, item) => K(item, moment)) })(host, ctx, info); }
    const cats = P.levels("category");
    return chartView("slope", () => ({ data: sbcRows(P).filter((r) => isNum(r.v)), cat: "s", by: "c", value: "v", series: cats.map((c) => ({ key: String(c), label: String(c) })), valueAxis: vaxis(P), colorBy: "series" }), { marks: (svg) => pairMarks(svg, cats) })(host, ctx, info);
  });
  // slope dots come in pairs per line (left, right), keyed by their line's data-s
  function pairMarks(svg, moments, key = (moment, s) => K(moment, s)) { const m = new Map(), seen = new Map(); svg.querySelectorAll("circle.ch-dot[data-s]").forEach((n) => { const s = n.getAttribute("data-s"), j = seen.get(s) || 0; seen.set(s, j + 1); m.set(key(moments[j], s), n); }); return m; }
  def("radar", ["Radar chart", "雷达图"], "chartsB", (host, ctx, info) => {
    const P = prep(ctx);
    if (P.d.shape === "multivariate") { const F = P.R.fields, ext = F.map((f) => { const xs = P.rows.map((r) => r[f]).filter(isNum); return [Math.min(...xs), Math.max(...xs)]; });
      return chartView("radar", () => ({ rotate: { key: "view:radar" }, axes: F, by: "s", values: "v", domain: [0, 1], format: { dec: 2 }, data: P.rows.slice(0, 5).map((r) => ({ s: String(P.get("item")(r)), v: F.map((f, i) => (isNum(r[f]) ? (r[f] - ext[i][0]) / (ext[i][1] - ext[i][0] || 1) : 0)) })) }))(host, ctx, info); }
    const cats = P.levels("category"), ser = P.levels("series"), at = new Map(sbcRows(P).map((r) => [r.k, r.v]));
    return chartView("radar", () => ({ rotate: { key: "view:radar" }, axes: cats.map(String), by: "s", values: "v", domain: P.domain || [0, 1], format: P.m.format || { dec: 2 }, series: seriesList(P), data: ser.map((s) => ({ s: String(s), v: cats.map((c) => at.get(K(c, s)) ?? 0) })) }),
      { marks: (svg) => { const m = new Map(), seen = new Map(); svg.querySelectorAll(".c2-dot[data-s]").forEach((n) => { const s = n.getAttribute("data-s"), i = seen.get(s) || 0; seen.set(s, i + 1); m.set(K(cats[i], s), n); }); return m; } })(host, ctx, info);
  });
  def("heat", ["Heatmap with numbers", "带数值的热力图"], "sheet", (host, ctx) => {
    const P = prep(ctx), sh = P.d.shape;
    if (sh === "contingency" || sh === "pairwise" || sh === "cube") {
      const rs = P.levels("row"), cs = P.levels("col"), vf = P.get("value"), at = new Map();
      P.rows.forEach((r) => { const k = K(P.get("row")(r), P.get("col")(r)); if (sh === "cube") at.set(k, P.get("color")(r)); else at.set(k, (vf(r) ?? 0) + (at.get(k) || 0) * (P.R.value ? 0 : 1) + (P.R.value ? 0 : 1)); });
      const nums = [...at.values()].filter(isNum), mx = Math.max(1, ...nums), agree = sh === "pairwise" && P.data.kind !== "confusion";
      return numberMatrix(host, ctx, { size: rs.length * cs.length > 120 ? "sm" : "md", key: (r, c) => K(r, c), opts: () => ({ name: "matrix", rows: rs.map((k) => ({ key: String(k), label: String(k) })), cols: cs.map((k) => ({ key: String(k), label: String(k) })), corner: [String(P.R.row) + " ↓", String(P.R.col) + " →"],
        value: (r, c) => { const v = at.get(K(r.key, c.key)); return v === undefined ? null : v; },
        fmt: (v, r, c) => (sh === "cube" ? esc(v == null ? "×" : String(v)[0]) : agree && r.key === c.key ? "—" : v == null ? "" : esc(P.fmt(v))),
        fill: (v, r, c) => (sh === "cube" ? (v == null ? "var(--na-bg)" : VERDICT[v] || "var(--sky-soft)") : agree ? (r.key === c.key ? "var(--wash)" : C().scoreFill(v)) : sh === "pairwise" ? (v ? `color-mix(in srgb, ${r.key === c.key ? "var(--v-accept)" : "var(--v-disagree)"} ${Math.round(22 + 70 * Math.pow(v / mx, 0.85))}%, var(--paper))` : "var(--lv-0)") : levelFill(v, mx)),
        ink: () => true, tip: (v, r, c) => `${esc(r.label)} · ${esc(c.label)}: ${esc(v == null ? P.t("missing", "缺失") : sh === "cube" ? v : P.fmt(v))}` }) });
    }
    if (sh === "multivariate") return corrMatrix(host, ctx);
    const rs = P.levels("series"), cs = P.levels("category"), at = new Map(sbcRows(P).map((r) => [r.k, r.v])), fill = valueFill(P);
    return numberMatrix(host, ctx, { size: rs.length * cs.length > 60 ? "sm" : "md", opts: () => ({ name: "matrix", rows: rs.map((k) => ({ key: String(k), label: String(k) })), cols: cs.map((k) => ({ key: String(k), label: String(k) })), corner: [String(P.R.series) + " ↓", String(P.R.category) + " →"],
      value: (r, c) => { const v = at.get(K(c.key, r.key)); return v == null ? null : v; }, fmt: (v) => (v == null ? "×" : esc(P.fmt(v))), fill: (v) => fill(v), ink: () => true,
      tip: (v, r, c) => `${esc(r.label)} · ${esc(c.label)}: ${esc(v == null ? P.t("missing", "缺失") : P.fmt(v))}` }) });
  });
  def("itemMatrix", ["Item matrix", "条目矩阵"], "item-matrix", (host, ctx) => itemMatrix(host, ctx, (P) => {
    const sh = P.d.shape;
    if (sh === "cube") { const cf = P.get("color"), vals = P.levels("color"), shp = P.R.shape;
      const seen = new Map(), items = P.rows.map((r) => { const g = K(P.get("row")(r), cf(r) ?? "none"), n = (seen.get(g) || 0) + 1; seen.set(g, n); return { id: K(P.get("row")(r), P.get("col")(r)), _alias: `${g}#${n}`, group: String(P.get("row")(r)), c: cf(r), dom: shp ? r[shp] : null, col: P.get("col")(r) }; });
      return { items, groups: P.levels("row").map(String), lens: { key: "c", label: String(P.R.color), classify: (it) => (it.c == null ? "na" : String(it.c)), legend: catLegend(vals).concat([{ key: "na", label: P.t("no verdict", "无结论"), fill: "var(--na-bg)", x: true }]) },
        shapeBy: shp ? { key: shp, label: shp, of: (it) => it.dom, values: P.levels("shape").map((v) => ({ key: v, label: v })) } : undefined, tip: (it) => `<b>${esc(it.group)} · ${esc(it.col)}</b><br>${esc(it.c ?? P.t("no verdict", "无结论"))}${it.dom ? " · " + esc(it.dom) : ""}` }; }
    if (sh === "contingency") { const items = [], cs = P.levels("col").map(String);
      const cnt = new Map(); P.rows.forEach((r) => { const k = K(P.get("row")(r), P.get("col")(r)), n = P.R.value ? P.get("value")(r) || 0 : 1, i0 = cnt.get(k) || 0; cnt.set(k, i0 + n); for (let i = 1; i <= n; i++) items.push({ id: `${k}#${i0 + i}`, group: String(P.get("row")(r)), c: String(P.get("col")(r)) }); });
      return { items, groups: P.levels("row").map(String), lens: { key: "c", label: String(P.R.col), classify: (it) => it.c, legend: catLegend(cs) } }; }
    if (sh === "sets") { const items = [], cnt = new Map(); P.rows.forEach((r) => { const ss = P.get("sets")(r) || []; ss.forEach((s) => { const i = (cnt.get(s) || 0) + 1; cnt.set(s, i); items.push({ id: `${s}#${i}`, group: s, n: ss.length, it: P.get("item")(r) }); }); });
      return { items, groups: setNames(P), lens: { key: "n", label: "Sets", classify: (it) => "n" + Math.min(3, it.n), legend: [["n1", P.t("only this set", "只在这个集合")], ["n2", P.t("in 2 sets", "在 2 个集合")], ["n3", P.t("in 3 or more", "在 3 个以上")]].map(([key, label], i) => ({ key, label, fill: `var(--lv-${i + 2})` })) }, tip: (it) => `<b>${esc(it.it)}</b>` }; }
    // a count by category: one cell per counted item, grouped by category (one group for the parts of a whole)
    if (sh === "byCategory" || sh === "partWhole") { const one = sh === "partWhole", rows = catRows(P).filter((r) => isNum(r.value)), items = [];
      if (!one) rows.sort((a, b) => b.value - a.value);
      const cats = rows.map((r) => r.label);
      rows.forEach((r) => { for (let i = 1; i <= r.value; i++) items.push({ id: `${r.label}#${i}`, group: one ? "all" : r.label, part: r.label }); });
      return { items, groups: one ? [{ key: "all", label: P.t("All", "全部") }] : cats, lens: { key: "part", label: "Part", classify: (it) => it.part, legend: catLegend(cats) } }; }
    if (sh === "wide") { const items = P.rows.map((r, i) => ({ id: String(P.get("item")(r) ?? i), group: String(P.R.category ? r[P.R.category] : "all"), v: r.score }));
      return { items, groups: P.R.category ? uniq(items.map((x) => x.group)) : ["all"], lens: Object.assign({ key: "score", label: "score" }, bandLegend(Object.assign({}, P, { domain: [0, 1], S: { domain: [0, 1] } }))) }; }
    const items = sbcRows(P).map((r) => ({ id: r.k, group: r.s, v: r.v, c: r.c }));
    return { items, groups: P.levels("series").map(String), lens: Object.assign({ key: "v", label: "value" }, bandLegend(P)), pack: "off", tip: (it) => `<b>${esc(it.group)} · ${esc(it.c)}</b><br>${esc(P.fmt(it.v))}` };
  }));
  def("facetsBar", ["Small multiples", "小多图"], "chartsA", facetView((P) => ({ data: sbcRows(P).filter((r) => isNum(r.v)), spec: { type: "bar", cat: "c", value: "v", key: "k", valueAxis: { domain: P.domain || [0, Math.max(...present(P).map(P.get("value")))], format: P.m.format }, horizontal: true, download: false } }), () => (r) => r.s, (P) => P.levels("series").map(String)), GLY.facets);
  def("table", ["Table", "表格"], "sheet", (host, ctx) => table(host, ctx, (P) => {
    const sh = P.d.shape;
    if (sh === "seriesByCategory") return pivot(P, "series", "category");
    if (sh === "timeSeries" && P.R.series) { const p = pivot(P, "time", "series"); p.cols[0].label = String(P.R.time); return p; }
    if (sh === "paired") { const L = P.data.labels || { before: "before", after: "after" }; return { rows: P.rows.map((r) => ({ item: P.get("item")(r), a: P.get("before")(r), b: P.get("after")(r), d: isNum(P.get("before")(r)) && isNum(P.get("after")(r)) ? +(P.get("after")(r) - P.get("before")(r)).toFixed(3) : null })),
      cols: [{ k: "item", label: String(P.R.item), w: 180 }, numCol(P, "a", L.before), numCol(P, "b", L.after), { k: "d", label: P.t("Change", "变化"), r: true, fmt: (v) => (v == null ? "" : (v > 0 ? "+" : "") + P.fmt(v)), cell: (v) => (v == null ? "" : C().softFill(Math.max(-1, Math.min(1, v * 4)))) }], defaultSort: [["d", -1]] }; }
    if (sh === "flow") return rawTable([P.R.source, P.R.target, P.R.value])(P);
    if (sh === "events") return rawTable(Object.values(P.R).filter((f) => typeof f === "string"))(P);
    return rawTable()(P);
  }));

  // ---------- counts: stacked bars
  def("stackedBar", ["Stacked bar chart", "堆叠条形图"], "chartsA", (host, ctx, info) => {
    const P = prep(ctx), sh = P.d.shape;
    if (sh === "cube") { const cnt = new Map(); P.rows.forEach((r) => { const k = K(P.get("row")(r), P.get("color")(r) ?? "none"); cnt.set(k, (cnt.get(k) || 0) + 1); });
      const vals = P.levels("color"); return chartView("stackedBar", () => ({ data: [...cnt].map(([k, n]) => { const [a, b] = k.split("|"); return { a, b, n }; }), cat: "a", by: "b", value: "n", horizontal: true, legendCounts: true, series: vals.map((v) => ({ key: String(v), label: String(v), color: VERDICT[v] ? v.toLowerCase() : undefined })).concat([{ key: "none", label: P.t("no verdict", "无结论"), color: "none" }]) }))(host, ctx, info); }
    if (sh === "flow") return chartView("stackedBar", () => ({ data: P.rows, cat: P.R.source, by: P.R.target, value: P.R.value, horizontal: true }))(host, ctx, info);
    return chartView("stackedBar", () => ({ data: P.rows, cat: P.R.row, by: P.R.col, value: P.R.value, horizontal: true, series: seriesList(P, "col") }))(host, ctx, info);
  });
  def("stackedPct", ["100% stacked bar chart", "百分比堆叠条形图"], "chartsA", chartView("stackedBar", (P) => ({ data: P.rows, cat: P.R.row, by: P.R.col, value: P.R.value, horizontal: true, percent: true, series: seriesList(P, "col") })), GLY.stack100);
  def("facetsStack", ["Small multiples by a fourth field", "按第四个字段拆分的小多图"], "chartsA", facetView((P) => { const cnt = new Map(); P.rows.forEach((r) => { const k = [r[P.R.shape], P.get("row")(r), P.get("color")(r) ?? "none"].join("|"); cnt.set(k, (cnt.get(k) || 0) + 1); });
      return { data: [...cnt].map(([k, n]) => { const [f, a, b] = k.split("|"); return { f, a, b, n }; }), spec: { type: "stackedBar", cat: "a", by: "b", value: "n", horizontal: true, download: false, series: P.levels("color").map((v) => ({ key: String(v), label: String(v), color: VERDICT[v] ? v.toLowerCase() : undefined })).concat([{ key: "none", label: P.t("no verdict", "无结论"), color: "none" }]) }, minW: 240, cell: 200 }; },
    () => (r) => r.f, (P) => P.levels("shape").map(String)), GLY.facets);

  // ---------- time series
  def("facetsLine", ["Small multiples of lines", "折线小多图"], "chartsA", facetView((P) => ({ data: P.rows.map((r) => ({ t: new Date(P.get("time")(r)), v: P.get("value")(r), s: String(P.get("series")(r)), k: K(P.get("time")(r), P.get("series")(r)) })), spec: { type: "line", x: { field: "t", type: "time" }, y: Object.assign({ field: "v", format: P.m.format, domain: P.domain }, P.domain ? { nice: false, pad: 0 } : {}), key: "k", download: false, area: "gradient" }, minW: 220, cell: 150 }),
    () => (r) => r.s, (P) => P.levels("series").map(String)), GLY.facets);
  def("area", ["Area chart", "面积图"], "chartsA", chartView("area", (P) => ({ data: P.rows.map((r) => ({ t: new Date(P.get("time")(r)), v: P.get("value")(r), k: K(P.get("time")(r), "_") })), x: { field: "t", type: "time" }, y: Object.assign({ field: "v", label: P.mlabel, format: P.m.format, domain: P.domain }, P.domain ? { nice: false, pad: 0 } : {}), key: "k" })), GLY.line);
  def("stackedArea", ["Stacked area chart", "堆叠面积图"], "chartsA", chartView("stackedArea", (P) => ({ data: P.rows.map((r) => ({ t: new Date(P.get("time")(r)), v: P.get("value")(r) ?? 0, s: String(P.get("series")(r)) })), x: { field: "t", type: "time" }, y: { field: "v", label: P.mlabel }, by: "s", series: seriesList(P) })), GLY.line);
  def("heatTime", ["Heat strips over time", "时间热力条"], "chartsB", chartView("heatmap", (P) => { const ts = P.levels("time"), at = new Map(P.rows.map((r) => [K(P.get("series")(r), P.get("time")(r)), P.get("value")(r)])), C0 = C();
    return { rows: P.levels("series").map(String), cols: ts.map((t) => C0.fmtDate(t, "day")), value: (r, c) => { const t = ts[ts.map((x) => C0.fmtDate(x, "day")).indexOf(c)]; return at.get(K(r, t)) ?? null; }, scale: P.domain && P.domain[1] === 1 ? "score" : "one", format: P.m.format, numbers: false }; }), GLY.heat);
  def("calendar", ["Calendar heatmap", "日历热力图"], "chartsA", chartView("calendar", (P) => { const cnt = new Map(); P.rows.forEach((r) => { const d = String(P.get("start")(r)).slice(0, 10); cnt.set(d, (cnt.get(d) || 0) + 1); }); return { data: [...cnt].map(([date, value]) => ({ date, value })), date: "date", value: "value" }; }));

  // ---------- pairwise extras
  def("pairBars", ["Ranked pairs", "配对排名"], "chartsA", chartView("bar", (P) => { const seen = new Set(), out = []; P.rows.forEach((r) => { const a = P.get("row")(r), b = P.get("col")(r); if (a === b) return; const k = [a, b].sort().join(" · "); if (seen.has(k)) return; seen.add(k); out.push({ label: k, value: P.get("value")(r) }); });
    out.sort((x, y) => x.value - y.value); return { data: out.slice(0, 24), cat: "label", value: "value", horizontal: true, valueAxis: { label: P.mlabel, format: P.m.format, domain: P.domain } }; }), GLY.bar);

  // ---------- multivariate
  def("parallel", ["Parallel coordinates", "平行坐标图"], "chartsB", chartView("parallel", (P) => ({ data: P.rows.map((r, i) => Object.assign({ _k: String(P.get("item")(r) ?? i) }, r)).filter((r) => P.R.fields.every((f) => isNum(r[f]))), dims: P.R.fields.map((f) => ({ field: f, label: f })), by: P.R.group, series: P.R.group ? seriesList(P, "group") : undefined, key: "_k" })));
  function corrMatrix(host, ctx) {
    const P = prep(ctx), F = P.R.fields, rel = C() && C().rel;
    if (!rel) return placeholder(host, ctx, { label: ["Correlation matrix", "相关矩阵"], why: ["Needs Charts.rel (charts-rel.js) for the measures.", "需要 Charts.rel（charts-rel.js）计算相关。"], owner: "chartsB" });
    const rows = P.rows.filter((r) => F.every((f) => isNum(r[f])));
    const v = new Map(); F.forEach((a) => F.forEach((b) => v.set(K(a, b), a === b ? 1 : rel.assoc({ k: a, t: "c" }, { k: b, t: "c" }, rows).v)));
    return numberMatrix(host, ctx, { size: F.length > 10 ? "sm" : "md", key: (r, c) => K(r, c), opts: () => ({ name: "correlation", rows: F.map((f) => ({ key: f, label: f })), cols: F.map((f) => ({ key: f, label: f })), corner: ["", "Spearman ρ"],
      value: (r, c) => v.get(K(r.key, c.key)), fmt: (x, r, c) => (r.key === c.key ? "—" : (x > 0 ? "" : "−") + Math.abs(x).toFixed(2).replace(/^0/, "")), fill: (x, r, c) => (r.key === c.key ? "var(--wash)" : C().softFill(x)), ink: () => true,
      tip: (x, r, c) => `${esc(r.key)} × ${esc(c.key)}: Spearman ρ = ${x.toFixed(2)} (n = ${rows.length})` }) });
  }
  def("corr", ["Correlation matrix", "相关矩阵"], "chartsB + sheet", corrMatrix);
  def("splom", ["Scatter-plot matrix", "散点图矩阵"], "chartsB", (host, ctx, info) => {
    const P = prep(ctx), F = P.R.fields.slice(0, 6), pairs = [];
    F.forEach((a, i) => F.forEach((b, j) => { if (i < j) pairs.push([a, b]); }));
    const data = []; P.rows.forEach((r, n) => pairs.forEach(([a, b]) => { if (isNum(r[a]) && isNum(r[b])) data.push({ p: `${b} × ${a}`, x: r[a], y: r[b], g: P.R.group ? r[P.R.group] : "all", _k: `${String(P.get("item")(r) ?? n)}@${a}/${b}` }); }));
    return facetView({ data, spec: { type: "scatter2", x: { field: "x" }, y: { field: "y" }, by: "g", key: "_k", margins: false, brush: false, download: false, size: 3.4 }, minW: 170, cell: 160, share: "none" }, () => (r) => r.p, () => pairs.map(([a, b]) => `${b} × ${a}`))(host, ctx, info);
  }, GLY.scatter);
  // projection: the first two principal components of the z-scored fields (power iteration, no library)
  function pca2(X) {
    const n = X.length, m = X[0].length, mu = Array(m).fill(0), sd = Array(m).fill(0);
    X.forEach((r) => r.forEach((v, j) => (mu[j] += v / n))); X.forEach((r) => r.forEach((v, j) => (sd[j] += (v - mu[j]) ** 2 / n)));
    const Z = X.map((r) => r.map((v, j) => (v - mu[j]) / (Math.sqrt(sd[j]) || 1)));
    const cov = Array.from({ length: m }, (_, a) => Array.from({ length: m }, (_, b) => Z.reduce((s, r) => s + r[a] * r[b], 0) / n));
    const comp = []; let Cv = cov.map((r) => r.slice()), total = cov.reduce((s, r, i) => s + r[i], 0);
    for (let k = 0; k < 2; k++) { let v = Array(m).fill(1).map((x, i) => x + i * 0.01); for (let it = 0; it < 80; it++) { const w = Cv.map((r) => r.reduce((s, x, j) => s + x * v[j], 0)), L = Math.hypot(...w) || 1; v = w.map((x) => x / L); }
      const lam = v.reduce((s, x, i) => s + x * Cv[i].reduce((t, y, j) => t + y * v[j], 0), 0); comp.push({ v, share: lam / (total || 1) }); Cv = Cv.map((r, i) => r.map((x, j) => x - lam * v[i] * v[j])); }
    return { pts: Z.map((r) => comp.map((c) => r.reduce((s, x, j) => s + x * c.v[j], 0))), share: comp.map((c) => c.share) };
  }
  def("projection", ["2-D projection (PCA)", "二维投影图（PCA）"], "chartsB", (host, ctx, info) => {
    const P = prep(ctx), F = P.R.fields, rows = P.rows.filter((r) => F.every((f) => isNum(r[f])));
    const pc = rows.length > 2 ? pca2(rows.map((r) => F.map((f) => r[f]))) : { pts: [], share: [0, 0] };
    const h = chartView("scatter2", () => ({ data: rows.map((r, i) => ({ _k: String(P.get("item")(r) ?? i), pc1: +pc.pts[i][0].toFixed(3), pc2: +pc.pts[i][1].toFixed(3), g: P.R.group ? r[P.R.group] : "all" })), by: "g", key: "_k", margins: false,
      x: { field: "pc1", label: P.t(`Component 1 (${Math.round(pc.share[0] * 100)}% of the spread)`, `成分 1（占 ${Math.round(pc.share[0] * 100)}% 的差异）`) }, y: { field: "pc2", label: P.t(`Component 2 (${Math.round(pc.share[1] * 100)}%)`, `成分 2（${Math.round(pc.share[1] * 100)}%）`) } }))(host, ctx, info);
    if (h.kind === "chart") h.el.insertAdjacentHTML("afterbegin", `<p class="dv-cap">${esc(P.t("Close points have similar values across all fields. The axes are blends of fields and have no units.", "相近的点在所有字段上的值相似。两条轴是字段的混合，没有单位。"))}</p>`);
    return h;
  }, GLY.projection);
  def("heatTable", ["Table with heat cells", "带热力格的表格"], "sheet", (host, ctx) => {
    const P = prep(ctx), F = P.R.fields, ext = Object.fromEntries(F.map((f) => { const xs = P.rows.map((r) => r[f]).filter(isNum); return [f, [Math.min(...xs), Math.max(...xs)]]; }));
    return numberMatrix(host, ctx, { size: "sm", key: (r, c) => K(r, c), opts: () => ({ name: "metrics", rows: P.rows.slice(0, 400).map((r, i) => ({ key: String(P.get("item")(r) ?? i), label: String(P.get("item")(r) ?? i), r })), cols: F.map((f) => ({ key: f, label: f })), corner: [String(P.R.item), ""],
      value: (r, c) => (isNum(r.r[c.key]) ? r.r[c.key] : null), fmt: (v) => (v == null ? "×" : esc(C().fmt(v, Math.abs(v) >= 100 ? {} : { dec: 2 }))), fill: (v, r, c) => (v == null ? "var(--na-bg)" : levelFill(v - ext[c.key][0], ext[c.key][1] - ext[c.key][0])), ink: () => true }) });
  }, GLY.heat);

  // ---------- paired
  const pairLong = (P) => { const L = P.data.labels || { before: "before", after: "after" }; return P.rows.flatMap((r) => [{ item: String(P.get("item")(r)), phase: L.before, v: P.get("before")(r) }, { item: String(P.get("item")(r)), phase: L.after, v: P.get("after")(r) }]).filter((r) => isNum(r.v)).map((r) => Object.assign(r, { k: K(r.item, r.phase) })); };
  def("dumbbell", ["Dumbbell plot", "哑铃图"], "chartsA", chartView("dumbbell", (P) => { const L = P.data.labels || { before: "before", after: "after" }; return { data: pairLong(P), cat: "item", by: "phase", value: "v", series: [{ key: L.before, label: L.before }, { key: L.after, label: L.after }], valueAxis: vaxis(P) }; }));
  def("diverging", ["Diverging bar chart", "发散条形图"], "chartsA", chartView("divergingBar", (P) => ({ data: P.rows.filter((r) => isNum(P.get("before")(r)) && isNum(P.get("after")(r))).map((r) => ({ label: String(P.get("item")(r)), value: +(P.get("after")(r) - P.get("before")(r)).toFixed(3) })), cat: "label", value: "value", valueAxis: { label: P.t("Change", "变化"), format: P.m.format } })));
  def("scatterXY", ["Before–after scatter", "前后散点图"], "chartsB", chartView("scatter2", (P) => { const L = P.data.labels || { before: "before", after: "after" }; return { data: P.rows.filter((r) => isNum(P.get("before")(r)) && isNum(P.get("after")(r))).map((r) => ({ _k: String(P.get("item")(r)), a: P.get("before")(r), b: P.get("after")(r), g: "all" })), x: { field: "a", label: L.before, domain: P.domain }, y: { field: "b", label: L.after, domain: P.domain }, by: "g", key: "_k", margins: false }; }), GLY.scatter);

  // ---------- sets
  const setNames = (P) => uniq(P.rows.flatMap((r) => P.get("sets")(r) || []));
  const setSizes = (P) => setNames(P).map((s) => ({ label: s, value: P.rows.filter((r) => (P.get("sets")(r) || []).includes(s)).length }));
  // views another template draws from a shape (Charts.fromShape in charts-shapes*.js); a placeholder until it is loaded
  const shapeView = (type, envOf, why) => (host, ctx, info) => {
    const Ch = C();
    if (!Ch || !Ch.has(type) || !Ch.adapters || !Ch.adapters[type]) return placeholder(host, ctx, Object.assign({}, info, { why }));
    const P = prep(ctx), env = envOf ? envOf(P) : Object.assign({}, P.data, { shape: P.d.shape, roles: P.R });
    return chartView(type, () => Object.assign(Ch.fromShape(type, env), { title: P.title }), { marks: (svg) => chartMarks([svg]) })(host, ctx, info);
  };
  def("upset", ["UpSet plot", "UpSet 图"], "chartsB", shapeView("upset", null, ["Each combination of sets as a bar, with the sets it contains as filled dots below. Waiting for charts-sets-graph-time.js.", "每种集合组合一根柱，下方实心点表示包含哪些集合。等待 charts-sets-graph-time.js。"]), GLY.groupedBar);
  def("setMatrix", ["Set overlap matrix", "集合重叠矩阵"], "sheet", (host, ctx) => { const P = prep(ctx), S = setNames(P);
    return numberMatrix(host, ctx, { size: "md", key: (r, c) => K(r, c), opts: () => ({ name: "sets", rows: S.map((s) => ({ key: s, label: s })), cols: S.map((s) => ({ key: s, label: s })), corner: ["", P.t("both", "两者都有")],
      value: (r, c) => P.rows.filter((x) => { const ss = P.get("sets")(x) || []; return ss.includes(r.key) && ss.includes(c.key); }).length, fill: (v, r, c) => (r.key === c.key ? "var(--wash)" : levelFill(v, P.rows.length / 3)), ink: () => true,
      tip: (v, r, c) => (r.key === c.key ? `${esc(r.key)}: ${v}` : `${esc(r.key)} + ${esc(c.key)}: ${v}`) }) }); }, GLY.heat);

  // ---------- hierarchy
  function treeOf(P) {
    const id = P.get("id"), par = P.get("parent"), vf = P.get("value"), kids = new Map();
    P.rows.forEach((r) => { const p = par(r); if (!kids.has(p)) kids.set(p, []); kids.get(p).push(r); });
    const rootRow = P.rows.find((r) => par(r) == null) || P.rows[0];
    const build = (r) => { const ch = kids.get(id(r)) || []; return ch.length ? { name: String(id(r)), children: ch.map(build) } : { name: String(id(r)), value: vf(r) || 0 }; };
    return build(rootRow);
  }
  const leaves = (P) => { const out = []; const walk = (n) => (n.children ? n.children.forEach(walk) : out.push({ label: n.name, value: n.value })); walk(treeOf(P)); return out; };
  def("treemap", ["Treemap", "矩形树图"], "chartsB", chartView("treemap", (P) => ({ data: treeOf(P) })));
  def("icicle", ["Icicle chart", "冰柱图"], "chartsB", chartView("icicle", (P) => ({ data: treeOf(P) })));

  // ---------- flow
  function sankeyData(P) {
    const s = P.get("source"), t = P.get("target"), v = P.get("value"), ids = uniq(P.rows.flatMap((r) => [s(r), t(r)])), col = new Map(ids.map((i) => [i, 0]));
    for (let k = 0; k < ids.length; k++) P.rows.forEach((r) => col.set(t(r), Math.max(col.get(t(r)), col.get(s(r)) + 1)));
    return { nodes: ids.map((i) => ({ id: i, name: i, col: col.get(i), color: /Accept/.test(i) ? "accept" : /Revise/.test(i) ? "revise" : /Reject/.test(i) ? "reject" : undefined })), links: P.rows.map((r) => ({ source: s(r), target: t(r), value: v(r) })) };
  }
  def("sankey", ["Sankey diagram", "桑基图"], "chartsB", chartView("sankey", (P) => ({ data: sankeyData(P), stages: P.data.stages })));
  def("flowMatrix", ["Flow matrix", "流向矩阵"], "sheet", (host, ctx) => { const P = prep(ctx), S = uniq(P.rows.map(P.get("source"))), T = uniq(P.rows.map(P.get("target"))), at = new Map(P.rows.map((r) => [K(P.get("source")(r), P.get("target")(r)), P.get("value")(r)])), mx = Math.max(...at.values());
    return numberMatrix(host, ctx, { size: "md", key: (r, c) => K(r, c), opts: () => ({ name: "flows", rows: S.map((k) => ({ key: k, label: k })), cols: T.map((k) => ({ key: k, label: k })), corner: [P.t("from ↓", "来源 ↓"), P.t("to →", "去向 →")], value: (r, c) => at.get(K(r.key, c.key)) ?? 0, fill: (v) => levelFill(v, mx), ink: () => true, fmt: (v) => (v ? esc(P.fmt(v)) : "") }) }); }, GLY.heat);

  // ---------- network and ordered relations
  // network from three shapes: nodes + edges as given; ordered relations (events and their relations); entity pairs above the upper quartile
  const netEnv = (P) => { const sh = P.d.shape;
    if (sh === "orderedRelations") { const rel = new Map((P.data.relations || []).map((r) => [r.id, r])), lanes = new Map((P.data.lanes || []).map((l) => [l.id, l]));
      return { shape: "network", title: P.title, nodes: (P.data.events || []).map((e) => ({ id: e.id, label: e.title, group: (lanes.get(e.lane) || {}).label || e.lane })), edges: (P.data.edges || []).map((e) => ({ source: e.from, target: e.to, type: e.type })),
        types: Object.fromEntries([...rel.values()].map((r) => [r.id, { label: r.label }])) }; }
    if (sh === "pairwise") { const vals = P.rows.filter((r) => P.get("row")(r) !== P.get("col")(r)).map((r) => P.get("value")(r)).filter(isNum).sort((a, b) => a - b), cut = vals[Math.floor(vals.length * 0.75)] ?? 0;
      return { shape: "network", title: P.title, nodes: P.levels("row").map((k) => ({ id: String(k), label: String(k) })), edges: P.rows.filter((r) => String(P.get("row")(r)) < String(P.get("col")(r)) && P.get("value")(r) >= cut).map((r) => ({ source: String(P.get("row")(r)), target: String(P.get("col")(r)), type: "strong", value: P.get("value")(r) })), types: { strong: { label: P.t(`≥ ${P.fmt(cut)}`, `≥ ${P.fmt(cut)}`) } } }; }
    return { shape: "network", title: P.title, nodes: P.data.nodes, edges: P.data.edges, types: P.data.types }; };
  def("network", ["Network graph", "网络图"], "chartsB", shapeView("network", netEnv, ["Nodes and links coloured by kind, hover lights neighbours. Waiting for charts-sets-graph-time.js.", "节点和连线按类型着色，悬停高亮邻居。等待 charts-sets-graph-time.js。"]));
  def("adjacency", ["Adjacency matrix", "邻接矩阵"], "sheet", (host, ctx) => { const P = prep(ctx), N = (P.data.nodes || []).map((n) => n.id), cnt = new Map();
    (P.data.edges || []).forEach((e) => { const k = K(e.source ?? e.from, e.target ?? e.to); cnt.set(k, (cnt.get(k) || 0) + 1); });
    return numberMatrix(host, ctx, { size: "sm", key: (r, c) => K(r, c), opts: () => ({ name: "adjacency", rows: N.map((k) => ({ key: k, label: k })), cols: N.map((k) => ({ key: k, label: k })), corner: [P.t("from ↓", "从 ↓"), P.t("to →", "到 →")], value: (r, c) => cnt.get(K(r.key, c.key)) || 0, fill: (v) => (v ? `var(--lv-${Math.min(4, v + 1)})` : "var(--lv-0)"), ink: () => true, fmt: (v) => (v ? String(v) : "") }) }); }, GLY.heat);
  def("edgeTable", ["Edge list", "边列表"], "sheet", (host, ctx) => table(host, ctx, (P) => {
    const ev = new Map((P.data.events || P.data.nodes || []).map((e) => [e.id, e])), rel = new Map((P.data.relations || []).map((r) => [r.id, r]));
    const rows = (P.data.edges || []).map((e) => { const a = ev.get(e.from ?? e.source) || {}, b = ev.get(e.to ?? e.target) || {}; return { from: a.title || a.id || e.source, rel: (rel.get(e.type) || {}).label || e.type, to: b.title || b.id || e.target }; });
    return { rows, cols: [{ k: "from", label: P.t("From", "从"), w: 240 }, { k: "rel", label: P.t("Relation", "关系"), w: 120 }, { k: "to", label: P.t("To", "到"), w: 240 }] };
  }), GLY.table);
  def("relTimeline", ["Relationship timeline", "关系时间线"], "timeline", (host, ctx, info) => {
    const P = prep(ctx), el = document.createElement("div"); el.className = "dv-view dv-rt"; host.appendChild(el);
    if (!global.RelationTimeline) { el.remove(); return placeholder(host, ctx, Object.assign({}, info, { why: ["Waiting for templates/relation-timeline/.", "等待 templates/relation-timeline/。"] })); }
    let data = P.data;
    if (P.d.shape === "events") { const lanes = P.levels("lane").map((l, i) => ({ id: String(l), label: String(l) }));
      data = { id: "dv-events-" + P.rows.length, lanes, relations: [], edges: [], events: P.rows.map((r, i) => { const d = new Date(P.get("start")(r)); const wk = new Date(d); wk.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7)); return { id: "e" + i, lane: String(P.get("lane")(r)), bin: wk.toISOString().slice(5, 10), title: String(P.get("label")(r) ?? ""), sub: String(P.get("start")(r)) }; }) }; }
    const rt = global.RelationTimeline(el, { data, lang: () => (/^zh/i.test(document.documentElement.lang) ? "zh" : "en"), controls: "mini", compact: true, storeKey: "dv-rt", pane: el.clientWidth > 760 });
    return handle(el, "timeline", { rt, destroy() { try { rt.destroy(); } catch (e) { /* already gone */ } el.remove(); } });
  }, GLY.timeline);
  def("gantt", ["Gantt chart", "甘特图"], "chartsB", shapeView("gantt", null, ["Spans as rounded bars on a time axis, one lane each. Waiting for charts-sets-graph-time.js.", "时间段画成时间轴上的圆角条，每个泳道一行。等待 charts-sets-graph-time.js。"]));

  // ---------- text-heavy records and documents
  def("cards", ["Cards", "卡片"], "effects", collection("cards"));
  def("list", ["List", "列表"], "effects", collection("list"));
  // reading view: one record at reading width with a pager; no other template has it
  def("reading", ["Reading view", "阅读视图"], "dataviews", (host, ctx) => {
    const P = prep(ctx), el = document.createElement("div"); el.className = "dv-view dv-read"; host.appendChild(el); let i = 0;
    const draw = () => { const r = P.rows[i] || {}; el.innerHTML = `<div class="dv-read-bar"><button class="dv-btn" data-a="-1" ${i ? "" : "disabled"}>‹</button><span>${esc(P.t(`Record ${i + 1} / ${P.rows.length}`, `第 ${i + 1} / ${P.rows.length} 条`))}</span><button class="dv-btn" data-a="1" ${i < P.rows.length - 1 ? "" : "disabled"}>›</button></div>
      <article class="dv-read-doc"><h3>${esc(P.get("title")(r))}</h3>${P.R.category ? `<span class="dv-chip">${esc(r[P.R.category])}</span>` : ""}<p>${esc(P.get("text")(r))}</p></article>`; };
    el.addEventListener("click", (e) => { const b = e.target.closest("[data-a]"); if (!b) return; i = Math.max(0, Math.min(P.rows.length - 1, i + +b.dataset.a)); draw(); });
    draw(); return handle(el, "html");
  }, GLY.reading);
  def("claimSource", ["Claims with sources", "结论与来源"], "file-view", (host, ctx, info) => {
    const P = prep(ctx), el = document.createElement("div"); el.className = "dv-view dv-claims"; host.appendChild(el);
    if (!global.FileView) { el.remove(); return placeholder(host, ctx, Object.assign({}, info, { why: ["Needs templates/file-view/.", "需要 templates/file-view/。"] })); }
    const cl = P.data.claims || [], docs = P.data.docs || [];
    el.innerHTML = `<ol class="dv-claim-list">${cl.map((c, i) => `<li><button class="dv-claim${i ? "" : " on"}" data-i="${i}"><span>${esc(c.text)}</span>${(c.cites || []).map((x) => `<span class="dv-cite">${esc(x.doc)}:${esc(x.lines)}</span>`).join("")}</button></li>`).join("")}</ol><div class="dv-claim-file"></div>`;
    const fv = global.FileView(el.querySelector(".dv-claim-file"), { files: docs.map((d) => ({ path: d.id, text: d.text })), open: docs[0] && docs[0].id, list: "tabs", height: null, caption: true, t: P.t });
    const go = (i) => { const c = cl[i], x = c && c.cites && c.cites[0]; el.querySelectorAll(".dv-claim").forEach((b) => b.classList.toggle("on", +b.dataset.i === i)); if (x) fv.open(x.doc, { lines: x.lines, highlight: { caption: { label: x.doc + ":" + x.lines, finding: c.text } } }); };
    el.addEventListener("click", (e) => { const b = e.target.closest(".dv-claim"); if (b) go(+b.dataset.i); });
    requestAnimationFrame(() => go(0));
    return handle(el, "html");
  }, GLY.claim);
  def("claimTable", ["Claims table", "结论表"], "sheet", (host, ctx) => table(host, ctx, (P) => ({ rows: (P.data.claims || []).map((c) => ({ id: c.id, claim: c.text, cites: (c.cites || []).map((x) => `${x.doc}:${x.lines}`).join(", ") })), cols: [{ k: "id", label: "id", w: 60, mono: true }, { k: "claim", label: P.t("Claim", "结论"), w: 380 }, { k: "cites", label: P.t("Cites", "引用"), w: 200, mono: true }] })), GLY.table);

  // ---------- nebula (templates/nebula/): one star per item, for many separate items (adapter after notes/nebula-for-dataviews.md)
  def("nebula", ["Nebula", "星云图"], "nebula", (host, ctx, info) => {
    const P = prep(ctx);
    if (!global.Nebula || !global.Nebula.fromShape) return placeholder(host, ctx, Object.assign({}, info, { why: ["Waiting for templates/nebula/.", "等待 templates/nebula/。"] }));
    const el = document.createElement("div"); el.className = "dv-view dv-nebula"; host.appendChild(el);
    const data = P.d.shape === "cube" ? Object.assign({}, P.data, { rows: P.rows.map((r) => Object.assign({ __cell: K(P.get("row")(r), P.get("col")(r)) }, r)), roles: Object.assign({}, P.R, { item: "__cell" }) }) : P.data;
    const nb = global.Nebula.fromShape(el, data, { d: P.d, t: P.t, intro: ctx.intro !== false, onPick: (it) => ctx.selection && ctx.selection.toggle(String(it.__id)), showTip: global.G && global.G.showTip, hideTip: global.G && global.G.hideTip });
    return handle(el, "nebula", { nebula: nb, destroy() { try { nb.destroy(); } catch (e) { /* already gone */ } el.remove(); },
      // canvas stars are not elements: the switcher gets their boxes, and enters by flying each star from the old mark
      marks: () => new Map([...nb.rectsOf()].map(([k, r]) => [k, { virtual: true, getBoundingClientRect: () => r }])),
      enterFrom: (rects) => nb.flyFrom(rects) });
  }, GLY.nebula);

  // ---------- statistics (charts-stats.js): intervals, results tables, confusion matrices, ROC / PR
  def("interval", ["Interval plot", "区间估计图"], "stats", shapeView("interval", null, ["Each value with its 95% interval. Waiting for charts-stats.js.", "每个值带 95% 区间。等待 charts-stats.js。"]), GLY.interval);
  def("results", ["Results table", "结果表"], "stats", shapeView("results", null, ["Values with intervals and n per cell. Waiting for charts-stats.js.", "每格带区间和 n 的数值。等待 charts-stats.js。"]), GLY.table);
  def("confusion", ["Confusion matrix", "混淆矩阵"], "stats", shapeView("confusion", null, ["Counts with row and column shares. Waiting for charts-stats.js.", "计数加行列占比。等待 charts-stats.js。"]), GLY.heat);
  def("roc", ["ROC and precision–recall curves", "ROC 与精确率–召回率曲线"], "stats", shapeView("roc", null, ["How well a score separates true from false. Waiting for charts-stats.js.", "分数区分真假的能力。等待 charts-stats.js。"]), GLY.roc);

  // ---------- leaderboards (templates/leaderboard/) and comparisons (templates/compare/)
  const tplView = (cls, need, mount, why) => (host, ctx, info) => {
    if (!need()) return placeholder(host, ctx, Object.assign({}, info, { why }));
    const P = prep(ctx), el = document.createElement("div"); el.className = "dv-view " + cls; host.appendChild(el); stopHeight(el);
    const env = Object.assign({}, P.data, { shape: P.d.shape, roles: P.R, stats: P.S });
    const api = mount(el, env, P, ctx);
    if (!api) { el.remove(); return placeholder(host, ctx, Object.assign({}, info, { why: ["This data has nothing for this view to show.", "这份数据没有这个视图能显示的内容。"] })); }
    return handle(el, "html", { api, destroy() { try { (api.api || api).destroy && (api.api || api).destroy(); } catch (e) { /* already gone */ } el.remove(); }, marks: () => chartMarks([el.querySelector("svg")].filter(Boolean)) });
  };
  def("leaderboard", ["Leaderboard", "排行榜"], "leaderboard", tplView("dv-lb", () => !!global.Leaderboard, (el, env, P) => global.Leaderboard.fromShape("table", el, env, { t: P.t, id: "dvlb" }), ["Rank, score with interval, ties. Waiting for templates/leaderboard/.", "名次、带区间的分数、并列。等待 templates/leaderboard/。"]), GLY.leaderboard);
  def("bump", ["Bump chart", "排名变化图"], "leaderboard", tplView("dv-lb", () => !!global.Leaderboard, (el, env, P) => global.Leaderboard.fromShape("bump", el, env, { t: P.t }), ["How ranks changed. Waiting for templates/leaderboard/.", "名次怎么变化。等待 templates/leaderboard/。"]), GLY.line);
  const cmp = (use) => tplView("dv-cmp", () => !!global.Compare, (el, env, P) => { const r = global.Compare.fromShape(env, el, { t: P.t }); return r && r.use === use ? r : null; }, ["Waiting for templates/compare/.", "等待 templates/compare/。"]);
  def("pairs", ["Paired comparison", "配对比较"], "compare", cmp("pairs"), GLY.dumbbell);
  def("butterfly", ["Butterfly chart", "蝴蝶图"], "compare", cmp("butterfly"), GLY.diverging);
  def("manyWay", ["Against a baseline", "与基准比较"], "compare", cmp("manyWay"), GLY.diverging);
  def("cmpGrid", ["Panels on one scale", "共用刻度的小图"], "compare", cmp("grid"), GLY.facets);

  // ---------- trees (templates/trees/): the outline for any size, the drawn tree, radial, mind map
  const treeEnv = (P) => Object.assign({}, P.data, { roles: P.R });
  const treeView = (view, layout) => (host, ctx, info) => {
    if (!global.Trees || (view !== "outline" && !global.Trees.graph)) return placeholder(host, ctx, Object.assign({}, info, { why: ["Waiting for templates/trees/.", "等待 templates/trees/。"] }));
    const P = prep(ctx), el = document.createElement("div"); el.className = "dv-view dv-tree"; host.appendChild(el);
    const o = global.Trees.fromShape(view === "outline" ? "outline" : view, treeEnv(P));
    const api = view === "outline" ? global.Trees.outline(el, o) : global.Trees.graph(el, Object.assign(o, { layout }));
    return handle(el, "tree", { api, destroy() { try { api.destroy(); } catch (e) { /* already gone */ } el.remove(); },
      marks: () => { const m = new Map(); el.querySelectorAll(".tr-n[data-k], [data-k]:not(path)").forEach((n) => { if (!m.has(n.dataset.k)) m.set(n.dataset.k, n.querySelector("rect, circle, path") || n); }); return m; } });
  };
  def("outline", ["Indented tree", "缩进树"], "trees", treeView("outline"), GLY.tree);
  def("tidy", ["Tree diagram", "树形图"], "trees", treeView("tidy", "auto"), GLY.treeLR);
  def("radial", ["Radial tree", "径向树"], "trees", treeView("radial", "radial"), GLY.radialTree);
  def("mindmap", ["Mind map", "思维导图"], "trees", treeView("mindmap", "mind"), GLY.mind);

  // ---------- ordered events (templates/sequence/): rail, spine, snake, metro, stem, stepper
  const seqView = (layout) => (host, ctx, info) => {
    if (!global.Sequence || !global.Sequence.mount) return placeholder(host, ctx, Object.assign({}, info, { why: ["Waiting for templates/sequence/.", "等待 templates/sequence/。"] }));
    const P = prep(ctx), el = document.createElement("div"); el.className = "dv-view dv-seq"; host.appendChild(el);
    const api = global.Sequence.mount(el, { data: global.Sequence.fromShape(Object.assign({}, P.data, { roles: P.R })), layout, intro: ctx.intro !== false });
    return handle(el, "sequence", { api, destroy() { try { api.destroy(); } catch (e) { /* already gone */ } el.remove(); } });
  };
  [["rail", ["Horizontal timeline", "横向时间线"]], ["spine", ["Vertical timeline", "竖向时间线"]], ["snake", ["Snake timeline", "蛇形时间线"]], ["metro", ["Metro map", "地铁图"]], ["stem", ["Leaf-stem timeline", "叶茎时间线"]], ["stepper", ["Stepper", "步骤条"]]]
    .forEach(([l, lab]) => def("seq_" + l, lab, "sequence", seqView(l), GLY["seq_" + l] || GLY.timeline));

  /* ------------------------------------------------------------------ public */
  function mount(id, host, ctx) {
    const v = V[id];
    if (!v) return placeholder(host, ctx, { label: [id, id], why: ["Unknown view.", "未知视图。"], owner: "?" });
    try { return v.mount(host, ctx, v); }
    catch (err) { console.error("DataViews", id, err); host.querySelectorAll(":scope > .dv-view:not(.dv-old)").forEach((n) => n.remove()); const h = placeholder(host, ctx, { label: v.label, why: ["Could not draw this view: " + err.message, "无法绘制这个视图：" + err.message], owner: v.owner, glyph: v.glyph }); h.kind = "failed"; h.error = err; return h; }
  }
  const NEEDS = { chartsA: () => !!(global.Charts && global.Charts.has("bar")), chartsB: () => !!(global.Charts && global.Charts.has("radar")), sheet: () => !!(global.DataTable && global.NumberMatrix), "item-matrix": () => !!global.ItemMatrix,
    timeline: () => !!global.RelationTimeline, effects: () => !!global.Collection, nebula: () => !!global.Nebula, stats: () => !!(global.Charts && global.Charts.has("results") && global.Charts.adapters && global.Charts.adapters.results),
    leaderboard: () => !!global.Leaderboard, compare: () => !!global.Compare, trees: () => !!(global.Trees && global.Trees.graph), sequence: () => !!(global.Sequence && global.Sequence.mount), "file-view": () => !!global.FileView, dataviews: () => true, "chartsB + sheet": () => !!(global.Charts && global.Charts.rel && global.NumberMatrix), "nobody yet": () => false };
  ["upset", "network", "gantt"].forEach((t) => (V[t].ready = () => !!(global.Charts && global.Charts.has(t) && global.Charts.adapters && global.Charts.adapters[t])));
  const ready = (id) => { const v = V[id]; return !!v && (v.ready ? v.ready() : NEEDS[v.owner] ? NEEDS[v.owner]() : true); };
  global.DataViews = { ensure, mount, get: (id) => V[id], list: () => Object.keys(V), ready, glyph: (id) => (V[id] ? V[id].glyph : ""), prep, pca2 };
})(typeof window !== "undefined" ? window : globalThis);
