/* Number matrix: a matrix of number cells (confusion matrices, counts, correlations, Δ tables), drawn as one mosaic:
   cells side by side with 1 px paper seams, only the outer corners rounded (tokens.css --cell-field-r).

     const nm = NumberMatrix(host, {
       id: "agree", name: "agreement",              // name → download file (agreement_2026-12-03.csv)
       rows: [{ key: "Accept", label: "Accept", html? }], cols: [...],   // labels: text, or html for icons
       corner: ["Reviewer ↓", "Checker →"],          // the two axis names in the corner cell
       value: (r, c) => 12,                         // a number, or null for "no cell" (lower triangle, n/a)
       fmt: (v, r, c) => "12",                      // what the cell shows (default: the number)
       fill: (v, r, c) => "var(--v-accept)",        // background; a score: DataTable.scoreFill(v, { mid }) (calms over 10% of the window)
       legendOf: (v, r, c) => "agree",              // optional: legend key of a cell, for counts and pins
       legend: [{ key: "agree", label: "same verdict", fill: "var(--v-accept)" }],
       totals: { row: true, col: true, label: "Total", fn: (vals) => sum, fmt: (v) => "62%" },   // aggregate row / column, never smaller
       ink: (v, r, c) => true,                      // dark mode: true = the fill is a light pastel, so the text takes dark ink
       tip: (v, r, c) => html,  onCell: (r, c, v) => {},  selected: [rKey, cKey],   // rows/cols may carry tip: html
       side: (el) => {},        // fills the side block beside the matrix (stacks below on narrow panels)
       size: "md",              // "sm" (13 px numbers) | "md" (15 px) | "lg" (20 px): cells are sized from the text
       cell: "mosaic",          // "mosaic" (default) | "pillow": small showcase grids (under ~100 cells), each cell a soft
                                //  key with 4 px gaps, a fall of light and a small shadow of its own hue
       t: (en, zh) => en, showTip, hideTip,
       download: true,          // or (button, api) => {} to open your own menu (image + data) from the same ⤓ button
       order: true,             // Order: Original order · Highest first (by mean) · A to Z above the matrix, O cycles it; a
                                //  square matrix keeps one order on both axes; a triangle (correlation) has none;
                                //  ordered: { rows, cols } | true keeps an ordered axis (weeks, levels) as it is
     });
     nm.draw(); nm.setSelected([r, c]); nm.pin(key); nm.csv(); nm.download(); nm.setOrder("value"); nm.order();

   Cells are sized by their content (width = widest value + 2 × 14–18 px, height = line + 2 × 9–12 px), never
   stretched to the block. The block hugs the matrix; the side block takes the rest of the width. A filled cell's
   number takes the ink of its ground. Needs references/tokens.css. */
(function (global) {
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
  const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const plain = (h) => String(h ?? "").replace(/<[^>]*>/g, "").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").trim();
  const SIZES = { sm: { f: 13, px: 14, py: 9 }, md: { f: 15, px: 16, py: 10 }, lg: { f: 20, px: 18, py: 12 } };
  let tipEl = null;
  const ownTip = { show(html, e) { if (!tipEl) { tipEl = document.createElement("div"); tipEl.className = "nm-tip"; document.body.appendChild(tipEl); }
      tipEl.innerHTML = html; tipEl.classList.add("on"); const w = tipEl.offsetWidth, h = tipEl.offsetHeight, x = e.clientX + 12 + w > innerWidth - 8 ? e.clientX - w - 12 : e.clientX + 12, y = e.clientY + 14 + h > innerHeight - 8 ? e.clientY - h - 12 : e.clientY + 14;
      tipEl.style.left = Math.max(8, x) + "px"; tipEl.style.top = Math.max(8, y) + "px"; },
    hide() { tipEl && tipEl.classList.remove("on"); } };
  const DL0 = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg>';

  /* BlockFit: finds the block a sheet or matrix fits and how much height that block leaves for its scroll area,
     and calls back when the size settles. The same code is in number-matrix.js; whichever loads first defines it. */
  const BlockFit = global.BlockFit || (global.BlockFit = (function () {
    const warned = new Set();
    const shown = (e) => e.getClientRects().length > 0;
    const px = (v) => parseFloat(v) || 0;
    const scrolls = (cs) => /auto|scroll|hidden|clip/.test(cs.overflowY);
    const chainOf = (el) => { const out = []; for (let e = el; e && e !== document.body && e !== document.documentElement; e = e.parentElement) out.push(e); return out; };
    const resolve = (host, f) => (typeof f === "string" ? host.closest(f) || document.querySelector(f) : f);
    // The block is the nearest element (host first) whose height neither shrinks when the scroll area is collapsed
    // nor grows when it is made very tall: a panel with a height, a flex: 1 child of a column that has one. A row
    // whose height comes from a side block, or a box with min-height, grows with the sheet, so it is not the block.
    function measure(host, area, opt = {}) {
      if (!host.isConnected || !shown(host)) return { visible: false };
      const chain = chainOf(host), forced = opt.fitTo ? resolve(host, opt.fitTo) : null;
      const heights = () => chain.map((e) => e.getBoundingClientRect().height);
      const before = heights();
      const keep = [area, ...chain, document.scrollingElement].filter((e) => e && (e.scrollTop || e.scrollLeft)).map((e) => [e, e.scrollTop, e.scrollLeft]);
      const mh = area.style.maxHeight, hs = area.style.height;
      area.style.maxHeight = "0px";
      const collapsed = heights(), clientC = chain.map((e) => e.clientHeight);
      // what each level needs besides the scroll area: walk up from the area, adding what sits above and below;
      // what sits beside (a side block in a row) takes no height from the sheet; opt.skip names parts to leave out
      const needAt = new Map(), floor = new Set();
      let p = area, need = area.getBoundingClientRect().height;
      while (p.parentElement && p.parentElement !== document.body && p.parentElement !== document.documentElement) {
        const q = p.parentElement, pr = p.getBoundingClientRect(), cs = getComputedStyle(q);
        let top = pr.top, bot = pr.bottom, low = pr.bottom;
        for (const c of q.children) {
          if (c === p || !shown(c)) continue;
          const cc = getComputedStyle(c); if (/absolute|fixed/.test(cc.position)) continue;
          const r = c.getBoundingClientRect(); low = Math.max(low, r.bottom + px(cc.marginBottom));
          if (r.right <= pr.left + 0.5 || r.left >= pr.right - 0.5 || (opt.skip && c.matches(opt.skip))) continue;
          top = Math.min(top, r.top - px(cc.marginTop)); bot = Math.max(bot, r.bottom + px(cc.marginBottom));
        }
        need = bot - top - pr.height + need + px(cs.paddingTop) + px(cs.paddingBottom);
        needAt.set(q, need);
        // held open beyond everything in it (a grid cell stretched by its row, a min-height page): a floor to fill
        const qr = q.getBoundingClientRect();
        if (qr.height - (low - qr.top + px(cs.paddingBottom) + px(cs.borderBottomWidth)) > 24) floor.add(q);
        need += px(cs.borderTopWidth) + px(cs.borderBottomWidth);
        p = q;
      }
      area.style.maxHeight = "none"; area.style.height = area.scrollHeight + 2400 + "px";
      const grown = heights();
      area.style.maxHeight = mh; area.style.height = hs;
      keep.forEach(([e, t, l]) => { e.scrollTop = t; e.scrollLeft = l; });
      const still = (i) => collapsed[i] > 0 && Math.abs(collapsed[i] - before[i]) < 0.5 && Math.abs(grown[i] - before[i]) < 0.5;
      let k = forced && chain.includes(forced) ? chain.indexOf(forced) : chain.findIndex((e, i) => still(i)), held = k >= 0;
      // nothing holds its height: take the nearest floor, at its height with the sheet collapsed
      if (k < 0) k = chain.findIndex((e) => floor.has(e));
      const box = k >= 0 ? chain[k] : null;
      const room = box ? (held ? box.clientHeight : clientC[k]) - (needAt.get(box) || 0) : 0;
      // stretched: the floor is a cell whose height comes from a neighbour in its row (not a min-height page), so the
      // sheet may grow past it to its own height; rows are never hidden just because the neighbour is shorter
      const stretched = !!box && !held && !forced && px(getComputedStyle(box).minHeight) < 1;
      return { visible: true, box, room, stretched, scrolls: box ? /auto|scroll/.test(getComputedStyle(box).overflowY) : false, fixed: box ? fixedNote(box) : null };
    }
    // a container with a height in px written into the page, inside a block with more room, keeps the sheet small
    function fixedNote(box) {
      if (box.hasAttribute("data-block") || box.classList.contains("panel")) return null;
      const h = box.style.height || box.style.maxHeight; if (!/px$/.test(h)) return null;
      for (let e = box.parentElement; e && e !== document.body; e = e.parentElement) {
        const cs = getComputedStyle(e);
        if (e.hasAttribute("data-block") || e.classList.contains("panel") || scrolls(cs)) return e.clientHeight > box.offsetHeight * 1.15 ? `its container has a fixed height (${h}) while the block around it is ${e.clientHeight} px tall` : null;
      }
      return null;
    }
    function warn(key, msg) { if (warned.has(key)) return; warned.add(key); console.warn(msg); }
    // long tasks (over 50 ms) the browser reports: four within a second during a live resize means this machine
    // can't keep up, and the component falls back to fitting on release
    const longs = [];
    try { new PerformanceObserver((l) => l.getEntries().forEach((e) => longs.push(e.startTime + e.duration))).observe({ type: "longtask", buffered: false }); } catch (e) { /* not supported: always live */ }
    const behind = () => { const now = performance.now(); while (longs.length && longs[0] < now - 1000) longs.shift(); return longs.length >= 4; };
    // the content needs less height than its block: ask the panel around it (a board may honour this only for a
    // panel alone in its row) for the height at which the content fits exactly
    function prefer(host, box, spare, source, id) {
      const panel = host.closest(".panel, [data-block]") || box;
      host.dispatchEvent(new CustomEvent("panel:prefer-height", { bubbles: true, cancelable: true,
        detail: { height: Math.ceil(panel.getBoundingClientRect().height - spare), spare: Math.floor(spare), source, id: id || null } }));
    }
    // Watch the host and its ancestors up to the first scroll container (or panel): a resize anywhere there can
    // change the block. `start()` runs when a resize begins, `live(dh, dw)` once per frame of it with the block's
    // size change read from the observer entry (no layout reads), `settle()` once the size has been still for
    // 140 ms (at once when the host becomes visible).
    function watch(host, settle, live, start) {
      let t = 0, was = false, raf = 0, base = null, baseW = 0, box = null, dh = 0, dw = 0, sizing = false, quiet = 0;
      const ro = new ResizeObserver((ents) => {
        if (!host.isConnected) return;
        const now = shown(host);
        if (now && !was) { was = true; clearTimeout(t); requestAnimationFrame(settle); return; }
        was = now; if (!now) return;
        const e = box && ents.find((x) => x.target === box || x.target.contains(box));
        // just after a fit the sheet's own new size comes back here: that is no drag, but something else may have
        // changed too (a side block wrapping below), so fit once more when it is still
        if (!e && performance.now() < quiet) { clearTimeout(t); t = setTimeout(() => { sizing = false; if (host.isConnected) settle(); }, 140); return; }
        if (!sizing) { sizing = true; if (start) start(); }
        if (e && e.target === box && base != null && live) { dh = e.contentRect.height - base; dw = e.contentRect.width - baseW; if (!raf) raf = requestAnimationFrame(() => { raf = 0; live(dh, dw); }); }
        clearTimeout(t); t = setTimeout(() => { sizing = false; if (host.isConnected) settle(); }, 140);
      });
      const targets = new Set();
      const add = (e) => { if (e && !targets.has(e)) { targets.add(e); ro.observe(e); } };
      chainOf(host).some((e, i) => { add(e); return i > 0 && (e.classList.contains("panel") || e.hasAttribute("data-block") || scrolls(getComputedStyle(e))); });
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => host.isConnected && settle());
      return {
        // after each settle: remember the block and its height, so a drag can crop the old drawing
        mark(b) { box = b || null; add(box); quiet = performance.now() + 250;
          if (!box) { base = null; return; }
          const cs = getComputedStyle(box), r = box.getBoundingClientRect();
          base = r.height - px(cs.paddingTop) - px(cs.paddingBottom) - px(cs.borderTopWidth) - px(cs.borderBottomWidth);
          baseW = r.width - px(cs.paddingLeft) - px(cs.paddingRight) - px(cs.borderLeftWidth) - px(cs.borderRightWidth); },
        stop() { ro.disconnect(); clearTimeout(t); },
      };
    }
    // what else shares the block (the nearest .panel / [data-block], or the box): "alone" (only captions and headings
    // above or below), "beside" (anything next to it), or "stacked" (other components above or below)
    const TEXT = "p, h1, h2, h3, h4, h5, h6, header, small, label, .expl, .lede, .muted, .small, .tiny, .ph-head";
    function arrangement(host, box) {
      const block = host.closest(".panel, [data-block]") || box; let beside = false, stacked = false;
      for (let p = host; p && p !== block && p.parentElement; p = p.parentElement) {
        const pr = p.getBoundingClientRect();
        for (const c of p.parentElement.children) {
          if (c === p || !shown(c) || /absolute|fixed/.test(getComputedStyle(c).position)) continue;
          const r = c.getBoundingClientRect(); if (r.width < 2 || r.height < 2) continue;
          if (r.right <= pr.left + 0.5 || r.left >= pr.right - 0.5) beside = true;
          else if (!(c.matches(TEXT) && r.height < 96)) stacked = true;
        }
      }
      return beside ? "beside" : stacked ? "stacked" : "alone";
    }
    return { measure, watch, warn, prefer, arrangement, behind };
  })());

  function NumberMatrix(host, opts) {
    const o = Object.assign({ size: "md", download: true, more: "fade", tall: "auto", fmt: (v) => (v == null ? "" : String(v)) }, opts);
    const place = o.side ? "side" : o.place || "center";
    const t = o.t || ((en, zh) => SlimText.L(zh == null ? en : [en, zh])), TL = (v) => SlimText.L(v, o.t, "NumberMatrix");
    const tip = o.showTip ? { show: o.showTip, hide: o.hideTip || (() => {}) } : ownTip;
    // a cell is a data mark: its card is the chart card (Charts.tip) whenever charts-core.js is on the page. Cells keep
    // their text in data-nm-tip, so a page's own [data-tip] handler never shows a second card over it; headers keep tip
    const CT = global.Charts && global.Charts.tip && o.card !== false ? global.Charts.tip : null;
    const cellTip = CT ? { show: (h, e) => CT.show(h, e, "card", undefined, host), hide: () => CT.hide() } : tip;
    const S = SIZES[o.size] || SIZES.md, cellLook = o.cell === "pillow" ? "pillow" : "mosaic", SP = cellLook === "pillow" ? 4 : 1;
    let sel = o.selected || null, pin = null;
    // Order, in the Arrange bar's words: rows by their mean, highest first, or A to Z, and the columns likewise. A square
    // matrix (the same keys on both axes: agreement, correlation) keeps one order on both axes, so its diagonal stays;
    // an ordered axis (weeks, levels: ordered: { rows, cols } or true) keeps its own order. order: false = no control.
    const ORD = [["original", "Original order", "原始顺序"], ["value", "Highest first", "从高到低"], ["name", "A to Z", "按名称"]];
    const okey = o.id ? "nm." + o.id + ".order" : null, OD = o.ordered === true ? { rows: true, cols: true } : o.ordered || {};
    let ord = (() => { try { const v = okey && localStorage.getItem(okey); return ORD.some((x) => x[0] === v) ? v : "original"; } catch (e) { return "original"; } })();
    const rows0 = () => (typeof o.rows === "function" ? o.rows() : o.rows), cols0 = () => (typeof o.cols === "function" ? o.cols() : o.cols);
    const mean = (vs) => { const n = vs.filter((v) => typeof v === "number" && isFinite(v)); return n.length ? n.reduce((a, b) => a + b, 0) / n.length : -Infinity; };
    const byName = (a, b) => labText(a).localeCompare(labText(b), undefined, { numeric: true });
    const ordered = () => { const R = rows0(), C = cols0(); if (ord === "original") return [R, C];
      const sq = R.length === C.length && R.every((r) => C.some((c) => c.key === r.key)), keep = (list, perm) => perm.map((x) => list.find((y) => y.key === x.key)).filter(Boolean);
      const sr = OD.rows ? R : R.slice().sort(ord === "name" ? byName : (a, b) => mean(C.map((c) => o.value(b, c))) - mean(C.map((c) => o.value(a, c))));
      const sc = sq && !OD.rows && !OD.cols ? keep(C, sr) : OD.cols ? C : C.slice().sort(ord === "name" ? byName : (a, b) => mean(R.map((r) => o.value(r, b))) - mean(R.map((r) => o.value(r, a))));
      return [sr, sc]; };
    const rowsOf = () => ordered()[0], colsOf = () => ordered()[1];
    // a triangle (correlation, pairwise: the same fields on both axes with about half the cells empty) keeps its order:
    // any new order would scatter the triangle; an empty diagonal alone (head-to-head) is not a triangle
    const triangle = () => { const R = rows0(), C = cols0(), shared = R.filter((r) => C.some((c) => c.key === r.key)).length;
      if (shared < Math.min(R.length, C.length) - 1) return false;
      let nil = 0; R.forEach((r) => C.forEach((c) => { if (o.value(r, c) == null) nil++; })); return nil >= 0.3 * R.length * C.length; };
    const canOrder = () => o.order !== false && ((!OD.rows && rows0().length >= 3) || (!OD.cols && cols0().length >= 3)) && !triangle();
    host.classList.add("nm-host");
    host.innerHTML = `<div class="nm-wrap nm-place-${place}" data-change="off"><div class="nm-block">${canOrder() ? `<div class="nm-bar"><span class="nm-ord"></span></div>` : ""}<div class="nm-frame"><div class="nm-scroll"><table class="nm nm-${cellLook}"></table></div>${o.more === "fade" ? `<i class="nm-fade b"></i><i class="nm-fade r"></i>` : ""}${o.more === "chip" ? `<button type="button" class="nm-more b js-mb"></button><button type="button" class="nm-more r js-mr"></button>` : ""}</div>
        <div class="nm-foot">${o.legend ? `<div class="nm-legend"></div>` : ""}${o.gaps === "x" ? `<span class="nm-gaps"></span>` : ""}<span class="nm-sp"></span>${o.download ? `<button type="button" class="btn ibtn nm-dl" title="${esc(t("Download the numbers (CSV)", "下载数字（CSV）"))}">${(typeof Icons !== "undefined" && Icons.bare && Icons.bare("download")) || DL0}</button>` : ""}</div></div>
      ${o.side ? `<div class="nm-side"></div>` : ""}</div>`;
    const tbl = host.querySelector(".nm"), lg = host.querySelector(".nm-legend"), side = host.querySelector(".nm-side"), scroll = host.querySelector(".nm-scroll"), block = host.querySelector(".nm-block");
    const labText = (x) => plain(x.html != null ? x.html : TL(x.label));
    host.classList.add("cell-r");
    // the shared cell hover (SlimCells, templates/effects/effects.js): one tile lifts and glides between cells, the
    // other rows and columns dim, the labels light; a click locks it, Esc or an empty click returns. A page that
    // loads effects.js after this file gets it on the first hover; without it the cells keep the CSS hover.
    let cellsWait = false;
    const cellsOn = () => {
      const on = () => global.SlimCells && !scroll.__cells && global.SlimCells.hover(scroll, { cells: "td.nm-c", cross: true, gridR: cellLook === "pillow" ? "var(--cell-r)" : "var(--cell-field-r)",
        labels: (td) => { const tr = td.parentElement, i = [...tr.children].indexOf(td), hr = tbl.tHead && tbl.tHead.rows[0];
          return [tr.querySelector("th.nm-rh .nm-lt"), hr && hr.children[i] && hr.children[i].querySelector(".nm-lt")]; } });
      if (global.SlimCells) on(); else if (!cellsWait) { cellsWait = true; host.addEventListener("pointerover", on, { once: true, capture: true }); }
    };
    // long or CJK labels are cut at a limit with the full label on hover, so one label never widens a whole column
    const lab = (x) => `<span class="nm-lt" title="${esc(labText(x))}">${x.html != null ? x.html : esc(TL(x.label))}</span>`;
    const totLabel = () => TL(o.totals && o.totals.label) || t("Total", "合计");
    const tot0 = (vals) => (o.totals && o.totals.fn ? o.totals.fn(vals) : vals.reduce((a, b) => a + (b || 0), 0));
    // totals.fmt formats aggregate cells (e.g. a mean as a percentage); the CSV keeps the same text
    const tot = (vals) => { const v = tot0(vals); return o.totals && o.totals.fmt ? o.totals.fmt(v) : v; };
    let mvirt = false, mA = 0, mB = 0, mW = 60, labW0 = 0, paint = () => {}, grow = () => {};
    // the columns to draw: those in view plus half a view on each side, so a fast scroll moves the window seldom
    const winOf = (left, view, n) => { const seen = Math.max(0, view - (labW0 || 140)), os = Math.max(3, Math.ceil(seen / 2 / mW));
      return [Math.max(0, Math.floor(left / mW) - os), Math.min(n, Math.ceil((left + seen) / mW) + os)]; };
    function draw() {
      const R = rowsOf(), C = colsOf();
      // one cell size for the whole matrix, from the widest value it shows
      const vals = []; R.forEach((r) => C.forEach((c) => { const v = o.value(r, c); if (v != null) vals.push(plain(o.fmt(v, r, c))); }));
      if (o.totals) { R.forEach((r) => vals.push(String(tot(C.map((c) => o.value(r, c)))))); }
      const widest = Math.max(2, ...vals.map((v) => v.length)), cw = Math.round(widest * S.f * 0.62 + 2 * S.px), ch = Math.round(S.f * 1.35 + 2 * S.py);
      let W = Math.max(ch, Math.min(Math.round(ch * 1.6), cw)), H = ch;
      // grow: in a wide block the cells widen up to the 96 px cap (height follows, up to 1.6 : 1), never further
      if (o.grow && host.clientWidth) {
        const labW = Math.max(60, ...R.map((r) => labText(r).length * 7.4 + 22)), n = C.length + (o.totals && o.totals.col !== false ? 1 : 0);
        const avail = host.clientWidth - labW - (side ? 268 : 0) - 4, g = Math.min(96, Math.floor(avail / n));
        if (g > W) { W = g; H = Math.min(64, Math.max(ch, Math.round(W / 1.6))); }
      }
      // a block too narrow for the row names beside the cells (a phone): the names wrap in the room the cells leave
      { const nCol = Math.min(C.length, 24) + (o.totals && o.totals.col !== false ? 1 : 0), room = host.clientWidth - nCol * (W + SP) - (side ? 268 : 0) - 30;
        host.classList.toggle("nm-tight", host.clientWidth > 0 && room < 220); host.style.setProperty("--nm-lmax", Math.max(72, room) + "px"); }
      // legend counts and missing values are counted over every cell, drawn or not
      const counts = {}; let gaps = 0;
      R.forEach((r) => C.forEach((c) => { const v = o.value(r, c); if (v == null) { if (o.gaps === "x") gaps++; return; } const k = o.legendOf ? o.legendOf(v, r, c) : null; if (k != null) counts[k] = (counts[k] || 0) + 1; }));
      // Columns. A matrix with more than 24 columns whose labels fit the cell width draws only the columns in view plus
      // 3 on each side (all data cells share one width), with a spacer cell on each side keeping the scroll width
      const nC = C.length, uniform = C.every((c) => labText(c).length * 7.4 + 20 <= W);
      mvirt = nC > 24 && uniform; mW = W + SP;
      if (mvirt) [mA, mB] = winOf(scroll.scrollLeft, scroll.clientWidth || host.clientWidth || 600, nC); else { mA = 0; mB = nC; }
      const cell = (r, c) => { const v = o.value(r, c);
        // gaps: "x" draws a missing value as the soft sky tile with a ×, counted under the matrix; otherwise null is "no cell"
        if (v == null) { if (o.gaps !== "x") return `<td class="nm-nil"></td>`; return `<td class="nm-c nm-x" data-r="${esc(r.key)}" data-c="${esc(c.key)}" data-nm-tip="${esc(t("No value", "没有数值"))}">×</td>`; }
        const f = o.fill ? o.fill(v, r, c) : "", k = o.legendOf ? o.legendOf(v, r, c) : null;
        const on = sel && sel[0] === r.key && sel[1] === c.key, dim = (pin && k !== pin) || (sel && !on && o.dimOthers);
        const ink = f && (o.ink ? o.ink(v, r, c) : true);
        return `<td class="nm-c${f ? " nm-f" : ""}${f && /--dt-score/.test(f) ? " nm-sf" : ""}${ink ? " ink-d" : ""}${on ? " on" : ""}${dim ? " dim" : ""}" data-r="${esc(r.key)}" data-c="${esc(c.key)}" style="${f ? `--nm-fill:${f};` : ""}" ${o.tip ? `data-nm-tip="${esc(o.tip(v, r, c))}"` : ""}>${o.fmt(v, r, c)}</td>`; };
      tbl.style.setProperty("--nm-w", W + "px"); tbl.style.setProperty("--nm-h", H + "px"); tbl.style.setProperty("--nm-f", S.f + "px");
      host.style.setProperty("--cell-s", Math.min(W, H) + "px");
      const tr = o.totals && o.totals.row !== false, tc = o.totals && o.totals.col !== false;
      const cn = typeof o.corner === "function" ? o.corner() : o.corner;
      // totals are computed once per draw; moving the column window only repaints the table from these
      const rowTot = tc ? R.map((r) => tot(C.map((c) => o.value(r, c)))) : [], colTot = tr ? C.map((c) => tot(R.map((r) => o.value(r, c)))) : [], allTot = tr && tc ? tot(R.flatMap((r) => C.map((c) => o.value(r, c)))) : "";
      const thC = (c) => `<th class="nm-ch"${c.tip ? ` data-tip="${esc(typeof c.tip === "function" ? c.tip() : c.tip)}"` : ""}>${lab(c)}</th>`;
      paint = () => {
        // only the header's spacers carry a width; the spacers in the rows follow their column
        const CW = C.slice(mA, mB), pd = (n, tag = "td") => (tag === "th" ? `<th class="nm-pad" style="min-width:${Math.max(0, n * (W + SP) - SP)}px;width:${Math.max(0, n * (W + SP) - SP)}px"></th>` : `<td class="nm-pad"></td>`);
        const lp = (tag) => (mvirt ? pd(mA, tag) : ""), rp = (tag) => (mvirt ? pd(nC - mB, tag) : "");
        tbl.innerHTML = `<thead><tr><th class="nm-corner">${cn && cn.length ? `<span>${esc(TL(cn[0]))}</span><span>${esc(TL(cn[1]))}</span>` : ""}</th>${lp("th")}${CW.map(thC).join("")}${rp("th")}${tc ? `<th class="nm-ch nm-tot">${esc(totLabel())}</th>` : ""}</tr></thead>
        <tbody>${R.map((r, ri) => `<tr><th class="nm-rh"${r.tip ? ` data-tip="${esc(typeof r.tip === "function" ? r.tip() : r.tip)}"` : ""}>${lab(r)}</th>${lp()}${CW.map((c) => cell(r, c)).join("")}${rp()}${tc ? `<td class="nm-tot">${rowTot[ri]}</td>` : ""}</tr>`).join("")}
        ${tr ? `<tr class="nm-totr"><th class="nm-rh nm-tot">${esc(totLabel())}</th>${lp()}${CW.map((c, k) => `<td class="nm-tot">${colTot[mA + k]}</td>`).join("")}${rp()}${tc ? `<td class="nm-tot nm-all">${allTot}</td>` : ""}</tr>` : ""}</tbody>`;
        if (global.DataTable && global.DataTable.calmFills) requestAnimationFrame(() => host.isConnected && global.DataTable.calmFills(host, "td.nm-sf"));
        if (scroll.__cells) scroll.__cells.refresh(); else cellsOn();
      };
      // the window only grows: newly reached columns are added to every row, between the spacers
      grow = (na, nb) => {
        const trs = [tbl.tHead.rows[0], ...tbl.tBodies[0].rows], add = (from, to, side) => { if (to <= from) return;
          trs.forEach((row, i) => { const pads = row.querySelectorAll(":scope > .nm-pad"), ref = side === "l" ? pads[0] : pads[1], cs = C.slice(from, to);
            const html = i === 0 ? cs.map(thC).join("") : row.classList.contains("nm-totr") ? cs.map((c, k) => `<td class="nm-tot">${colTot[from + k]}</td>`).join("") : cs.map((c) => cell(R[i - 1], c)).join("");
            ref.insertAdjacentHTML(side === "l" ? "afterend" : "beforebegin", html); }); };
        add(na, mA, "l"); add(mB, nb, "r"); mA = na; mB = nb;
        const hp = trs[0].querySelectorAll(":scope > .nm-pad"); hp[0].style.cssText = `min-width:${mA * W}px;width:${mA * W}px`; hp[1].style.cssText = `min-width:${(nC - mB) * W}px;width:${(nC - mB) * W}px`;
      };
      paint();
      // An aggregate is never smaller than what it sums: the totals column takes the widest data column's width.
      if (tc) { const ws = [...tbl.querySelectorAll("thead th.nm-ch:not(.nm-tot)")].map((th) => th.getBoundingClientRect().width);
        if (ws.length) tbl.style.setProperty("--nm-tw", Math.ceil(Math.max(W, ...ws)) + "px"); }
      if (lg) lg.innerHTML = o.legend.map((e) => `<button type="button" class="nm-le${pin === e.key ? " on" : ""}" data-k="${esc(e.key)}"><span class="nm-sw sl-chip" style="--c:${e.fill}"></span>${esc(TL(e.label))}${o.legendOf ? ` <b>${counts[e.key] || 0}</b>` : ""}</button>`).join("");
      if (lg) lg.classList.toggle("pinned", !!pin);
      const gn = host.querySelector(".nm-gaps"); if (gn) gn.textContent = gaps ? t(`× ${gaps} missing`, `× ${gaps} 个缺失`) : "";
      if (side && o.side) o.side(side, { sel, pin });
      // a redraw that changes the matrix's size (rows added, a longer label) fits it to the block again
      const sz = tbl.offsetWidth + "x" + tbl.offsetHeight;
      if (lastArea != null && sz !== lastSize) { lastSize = sz; fit(); } else { lastSize = sz; look(); }
    }
    // Fit: a matrix bigger than its block scrolls inside it with frozen labels; a smaller one keeps its natural
    // size and the space goes to the side block, or the matrix is centred (place: "center")
    let lastArea = null, lastW = -1, lastSize = "", view = {};
    // Live resize: while the block is resized the scroll area takes the new height every frame and the counts
    // follow, from the observer entry and what the last fit measured (L); no layout reads per frame. A drag whose
    // frames fall well behind keeps the cells as they are, cropped, and is fitted on release.
    const frame = host.querySelector(".nm-frame"); let frozen = false, lastLeft = 0, L = null, live = null, mBox = null;
    const freeze = () => { if (frozen || lastArea == null) return; frozen = true; scroll.style.width = scroll.offsetWidth + "px"; scroll.style.maxWidth = "none"; host.style.overflow = "clip"; };
    const watcher = BlockFit.watch(host, () => fit(), (dh, dw) => {
      if (frozen || !live || !L) { if (frozen && lastArea != null) { frame.style.height = Math.max(80, Math.min(lastArea, lastArea + dh)) + "px"; frame.style.overflow = "clip"; } return; }
      if (dh > Math.max(2000, innerHeight * 2)) { live = null; freeze(); return; }
      if (BlockFit.behind()) { live = null; freeze(); return; }
      const room = Math.max(L.head + L.H + L.sb, L.room + dh), v = L.nat > room + 0.5 ? room + "px" : "none";
      if (scroll.style.maxHeight !== v) scroll.style.maxHeight = v;
      const r = Math.max(0, Math.min(L.rows, Math.floor((Math.min(room, L.nat) - L.head - L.sb) / L.H)));
      const c = L.side ? view.cols : Math.max(0, Math.min(L.cols, Math.floor((Math.min(L.natW, L.hostW + dw) - L.labW) / L.W)));
      if (mvirt && !inWindow(scrollX0, L.hostW + dw)) { const [a, b] = winOf(scrollX0, L.hostW + dw, mvirtN()); grow(Math.min(a, mA), Math.max(b, mB)); }
      if (r !== view.rows || c !== view.cols) { view = Object.assign({}, view, { rows: r, cols: c }); host.fitView = view; host.dispatchEvent(new CustomEvent("nm-view", { detail: view })); }
    }, () => { if (frozen || live || lastArea == null) return;
      const m = BlockFit.measure(host, scroll, { fitTo: o.fitTo, skip: ".nm-side" }); if (m.visible && m.box !== mBox) { mBox = m.box; watcher.mark(mBox); L = null; }
      if (!L) { freeze(); return; } live = {}; host.classList.add("nm-sizing"); });
    const thaw = () => { live = null; host.classList.remove("nm-sizing"); if (!frozen) return; frozen = false; scroll.style.width = ""; scroll.style.maxWidth = ""; host.style.overflow = ""; frame.style.height = ""; frame.style.overflow = ""; };
    function fit() {
      if (!host.isConnected) return;
      thaw();
      const m = BlockFit.measure(host, scroll, { fitTo: o.fitTo, skip: ".nm-side" });   // a side block that wraps below takes no height from the matrix
      if (!m.visible) return;
      mBox = m.box; watcher.mark(m.box);
      if (o.grow && host.clientWidth !== lastW) { lastW = host.clientWidth; draw(); }
      const name = `NumberMatrix "${o.id || "matrix"}"`;
      if (m.fixed) BlockFit.warn("nmfixed:" + name, `${name}: ${m.fixed}, so the matrix keeps that size when the block is resized. Remove the fixed height and let the block give it.`);
      const sb = scroll.offsetHeight - scroll.clientHeight, nat = tbl.offsetHeight + sb, head = tbl.tHead ? tbl.tHead.offsetHeight : 32;
      const rowH = parseFloat(tbl.style.getPropertyValue("--nm-h")) || 40;
      // beside a shorter neighbour a matrix that fits in 70% of the window grows the row; a larger one fills the row and scrolls
      let room = m.box ? (m.stretched && nat <= Math.round(innerHeight * 0.7) ? Math.max(m.room, nat) : m.room) : o.height || Math.round(innerHeight * 0.7);
      if (!m.box && !o.height && nat > room) BlockFit.warn("nmbox:" + name, `${name}: nothing around the matrix has a set height, so it scrolls at 70% of the window. Give its block a height (or flex: 1 in a column that has one) to let it follow the block.`);
      room = Math.max(room, head + rowH * (m.scrolls ? 3 : 1) + sb);
      const v = nat > room + 0.5 ? room + "px" : "none";
      if (scroll.style.maxHeight !== v) scroll.style.maxHeight = v;
      // all of it shows with height to spare: the panel may shrink to it (see BlockFit.prefer)
      const left = m.box && v === "none" ? room - nat : 0;
      // a block that holds just the matrix may shrink to it; one shared with other content keeps its size
      if (left > 1 && Math.abs(left - lastLeft) > 1 && (o.tall === "hug" || (o.tall === "auto" && BlockFit.arrangement(host, m.box) === "alone"))) BlockFit.prefer(host, m.box, left, "NumberMatrix", o.id);
      lastLeft = left > 1 ? left : 0;
      lastArea = scroll.offsetHeight; look(true);
      const th1 = tbl.querySelector("thead th.nm-ch:not(.nm-tot)"), rh1 = tbl.querySelector("tbody th.nm-rh");
      if (rh1) labW0 = rh1.getBoundingClientRect().width;
      L = m.box ? { room, nat, head, sb, H: rowH, rows: tbl.querySelectorAll("tbody tr:not(.nm-totr)").length, cols: mvirtN(),
        W: th1 ? th1.getBoundingClientRect().width : 60, labW: rh1 ? rh1.getBoundingClientRect().width : 120, natW: tbl.offsetWidth, hostW: host.clientWidth, side: !!side } : null;
    }
    let lookRaf = 0;
    function look(force) {
      const sr = scroll.getBoundingClientRect(); if (!sr.width) return;
      const top = sr.top + (tbl.tHead ? tbl.tHead.offsetHeight : 0), bottom = sr.top + scroll.clientHeight, right = sr.left + scroll.clientWidth;
      const trs = [...tbl.querySelectorAll("tbody tr:not(.nm-totr)")], ths = [...tbl.querySelectorAll("thead th.nm-ch:not(.nm-tot)")];
      let r = 0, below = 0, c = 0, after = 0;
      trs.forEach((tr) => { const b = tr.getBoundingClientRect(); if (b.top >= top - 1 && b.bottom <= bottom + 1) r++; else if (b.bottom > bottom + 1) below++; });
      let lastC = -1; ths.forEach((th, i) => { const b = th.getBoundingClientRect(); if (b.left >= sr.left - 1 && b.right <= right + 1) { c++; lastC = mA + i; } });
      after = Math.max(0, mvirtN() - 1 - lastC);
      const x = scroll.scrollLeft, mx = scroll.scrollWidth - scroll.clientWidth, y = scroll.scrollTop, my = scroll.scrollHeight - scroll.clientHeight;
      scroll.classList.toggle("sx", mx > 1); scroll.classList.toggle("sy", my > 1);   // freeze only the way it scrolls
      if (o.more === "fade") { block.querySelector(".nm-fade.r").classList.toggle("on", mx > 1 && x < mx - 1); block.querySelector(".nm-fade.b").classList.toggle("on", my > 1 && y < my - 1); }
      if (o.more === "chip") {
        const mb = block.querySelector(".js-mb"), mr = block.querySelector(".js-mr");
        mb.textContent = t(`+${below} row${below === 1 ? "" : "s"} ↓`, `还有 ${below} 行 ↓`); mb.classList.toggle("on", below > 0);
        mr.textContent = t(`+${after} column${after === 1 ? "" : "s"} →`, `还有 ${after} 列 →`); mr.classList.toggle("on", after > 0);
      }
      const next = { rows: r, rowsTotal: trs.length, cols: c, colsTotal: mvirtN(), below, after };
      if (force || next.rows !== view.rows || next.cols !== view.cols || next.rowsTotal !== view.rowsTotal || next.colsTotal !== view.colsTotal) { view = next; host.dispatchEvent(new CustomEvent("nm-view", { detail: view })); }
      else view = next;
      host.fitView = view;
    }
    // scrolling sideways past the drawn columns moves the window
    let scrollX0 = 0;
    const inWindow = (left, view) => { const a = Math.floor(left / mW), b = Math.ceil((left + Math.max(0, view - (labW0 || 140))) / mW), n = mvirtN();
      return !mvirt || ((a >= mA || mA === 0) && (b <= mB || mB >= n)); };
    const mvirtN = () => cols0().length;
    scroll.addEventListener("scroll", () => { scrollX0 = scroll.scrollLeft; if (!lookRaf) lookRaf = requestAnimationFrame(() => { lookRaf = 0;
      // the first sideways scroll draws the remaining columns once: a matrix lays out all its rows again for every
      // column added, so growing step by step while scrolling costs more than drawing the rest one time
      if (mvirt && (mA > 0 || mB < mvirtN())) grow(0, mvirtN()); look(); }); }, { passive: true });
    host.addEventListener("mousemove", (e) => { const td = e.target.closest("td.nm-c[data-nm-tip]"), th = !td && e.target.closest("[data-tip]");
      if (td && host.contains(td)) { tip.hide(); cellTip.show(td.dataset.nmTip, e); } else { cellTip.hide(); if (th && host.contains(th) && th.dataset.tip) tip.show(th.dataset.tip, e); else tip.hide(); } });
    host.addEventListener("mouseleave", () => { tip.hide(); cellTip.hide(); });
    host.addEventListener("click", (e) => {
      const td = e.target.closest("td.nm-c"); if (td && tbl.contains(td)) { const R = rowsOf(), C = colsOf();
        const r = R.find((x) => String(x.key) === td.dataset.r), c = C.find((x) => String(x.key) === td.dataset.c);
        if (o.onCell) o.onCell(r, c, o.value(r, c)); return; }
      const le = e.target.closest(".nm-le"); if (le) { api.pin(pin === le.dataset.k ? null : le.dataset.k); return; }
      if (e.target.closest(".js-mb")) { scroll.scrollBy({ top: scroll.clientHeight * 0.8, behavior: "smooth" }); return; }
      if (e.target.closest(".js-mr")) { scroll.scrollBy({ left: scroll.clientWidth * 0.8, behavior: "smooth" }); return; }
      const dl = e.target.closest(".nm-dl"); if (dl) { if (typeof o.download === "function") o.download(dl, api); else api.download(); }
    });
    const api = {
      el: host, draw, fit, shownCells: () => [...tbl.querySelectorAll("td[data-r][data-c]")],
      get view() { return Object.assign({}, view); },
      destroy() { watcher.stop(); if (scroll.__cells) scroll.__cells.destroy(); host.innerHTML = ""; },
      setSelected(s) { sel = s; draw(); },
      pin(k) { pin = k || null; draw(); },
      csv() {
        const R = rowsOf(), C = colsOf(), q = (v) => { const s = String(v ?? ""); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
        const cn = typeof o.corner === "function" ? o.corner() : o.corner;
        const head = [cn && cn.length ? `${plain(TL(cn[0]))} \\ ${plain(TL(cn[1]))}` : ""].concat(C.map(labText)).concat(o.totals && o.totals.col !== false ? [totLabel()] : []);
        const lines = [head.map(q).join(",")];
        R.forEach((r) => lines.push([labText(r)].concat(C.map((c) => { const v = o.value(r, c); return v == null ? "" : plain(o.csvValue ? o.csvValue(v, r, c) : o.fmt(v, r, c)); }))
          .concat(o.totals && o.totals.col !== false ? [tot(C.map((c) => o.value(r, c)))] : []).map(q).join(",")));
        if (o.totals && o.totals.row !== false) lines.push([totLabel()].concat(C.map((c) => tot(R.map((r) => o.value(r, c))))).concat(o.totals.col !== false ? [tot(R.flatMap((r) => C.map((c) => o.value(r, c))))] : []).map(q).join(","));
        return "﻿" + lines.join("\n");
      },
      download() { const a = document.createElement("a"), d = new Date(), stamp = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
        a.href = URL.createObjectURL(new Blob([api.csv()], { type: "text/csv;charset=utf-8" })); a.download = `${o.name || o.id || "matrix"}_${stamp}.csv`;
        document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); },
    };
    // the Order control (the charts' look: Controls.seg labelled Order); O cycles it while the pointer is over the block
    const ordEl = host.querySelector(".nm-ord");
    if (ordEl) {
      const items = ORD.map(([v, label, zh]) => ({ v, label, zh }));
      // the matrix's own re-fits are not content swaps (data-change="off" on its wrap keeps Change.auto out of them); a new order is,
      // so it fades in once at the reorder speed
      const pick = (v) => { ord = v; try { if (okey) localStorage.setItem(okey, v); } catch (e) { /* private mode */ } draw();
        const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches || document.body.classList.contains("calm");
        if (!reduced && tbl.animate) tbl.animate([{ opacity: 0.35 }, { opacity: 1 }], { duration: (global.Change && global.Change.DUR) || 260, easing: "cubic-bezier(.22,.8,.24,1)" }); };
      let seg;
      if (global.Controls && global.Controls.seg) seg = global.Controls.seg(ordEl, items, ord, pick, { label: t("Order", "顺序") });
      else { ordEl.className = "nm-ord seg"; ordEl.setAttribute("role", "radiogroup");
        ordEl.innerHTML = items.map((x) => `<button type="button" role="radio" data-v="${x.v}">${esc(t(x.label, x.zh))}</button>`).join("");
        const set = (v) => ordEl.querySelectorAll("button").forEach((b) => { b.classList.toggle("on", b.dataset.v === v); b.setAttribute("aria-checked", b.dataset.v === v); });
        ordEl.onclick = (e) => { const b = e.target.closest("button"); if (b) { set(b.dataset.v); pick(b.dataset.v); } }; set(ord); seg = { set }; }
      ordEl.setAttribute("aria-keyshortcuts", "o");
      const scope = host.closest(".panel, .card") || host; let over = false;
      scope.addEventListener("pointerenter", () => (over = true)); scope.addEventListener("pointerleave", () => (over = false));
      const onKey = (e) => { if (!ordEl.isConnected) { document.removeEventListener("keydown", onKey); return; }
        if (e.key.toLowerCase() !== "o" || e.metaKey || e.ctrlKey || e.altKey || (e.target.closest && e.target.closest("input,textarea,select,[contenteditable]"))) return;
        if (!over && !scope.contains(document.activeElement)) return;
        e.preventDefault(); const v = ORD[(ORD.findIndex((x) => x[0] === ord) + 1) % ORD.length][0]; seg.set(v); pick(v); };
      document.addEventListener("keydown", onKey);
      api.setOrder = (v) => { if (ORD.some((x) => x[0] === v)) { seg.set(v); pick(v); } };
    }
    api.order = () => ord;
    if (o.onLang) o.onLang(() => host.isConnected && draw());
    draw(); requestAnimationFrame(() => fit());
    return api;
  }
  // Mount from a dataviews shape (notes/dataviews-shapes.md): contingency, pairwise or cube records with the roles
  // row, col and value (no value: the matrix counts records). Pairwise data with the same levels on both axes gets
  // the agreement look (same = verdict green, different = the disagree tint); counts get the five-step level fill;
  // a 0–1 measure the score fill. Missing combinations show the × tile and are counted.
  NumberMatrix.fromShape = (host, data, opts = {}) => {
    const R0 = data.roles || {}, rows = data.rows || [], rk = R0.row || R0.series, ck = R0.col || R0.category, vk = R0.value, ordered = data.ordered || [];
    const levels = (k, role) => { const given = (data.order || {})[role] || (data.order || {})[k]; if (given) return given.map(String);
      const out = []; rows.forEach((r) => { const v = String(r[k]); if (!out.includes(v)) out.push(v); });
      return ordered.includes(role) ? out.sort((a, b) => a.localeCompare(b, undefined, { numeric: true })) : out; };
    const RL = levels(rk, "row"), CL = levels(ck, "col"), at = new Map();
    rows.forEach((r) => { const k = r[rk] + "\u0001" + r[ck], v = vk ? r[vk] : 1; if (v == null) { if (!at.has(k)) at.set(k, null); return; } at.set(k, (at.get(k) || 0) + v); });
    const m = data.measure || {}, dom = m.domain, score = dom && dom[0] === 0 && dom[1] === 1, counts = !vk || data.shape === "contingency";
    const vals = [...at.values()].filter((x) => x != null), mx = Math.max(1, ...vals);
    const square = data.shape === "pairwise" && RL.length === CL.length && RL.every((x) => CL.includes(x));
    const scoreFill = (s) => global.DataTable && global.DataTable.scoreFill ? global.DataTable.scoreFill(s, { mid: 0.5 }) : oldFill(s);
    const oldFill = (s) => { const x = 2 * s - 1, k = Math.pow(Math.abs(x), 0.85); if (k < 0.02) return "var(--d-mid)"; const h = x > 0 ? "pos" : "neg"; return `color-mix(in oklch, var(--fill-${h}-hi) ${(k * 100).toFixed(1)}%, var(--fill-${h}-lo))`; };
    const fill = (v, r, c) => (v == null ? "" : square && counts ? (v === 0 ? "var(--lv-0)" : `color-mix(in srgb, ${r.key === c.key ? "var(--v-accept)" : "var(--v-disagree)"} ${Math.round(24 + 70 * Math.pow(v / mx, 0.85))}%, var(--paper))`)
      : score ? scoreFill(v) : v === 0 ? "var(--lv-0)" : `var(--lv-${Math.min(4, 1 + Math.floor((v / mx) * 3.999))})`);
    const fmt = (v) => (v == null ? "" : m.format && m.format.percent ? Math.round(v * 100) + "%" : Number.isInteger(v) ? v.toLocaleString("en-US") : v.toFixed(2));
    const t = opts.t || ((en) => en), title = data.title ? (typeof data.title === "object" ? data.title.en : data.title) : data.shape || "matrix";
    return NumberMatrix(host, Object.assign({ id: "shape-" + String(title).toLowerCase().replace(/[^\w]+/g, "-").slice(0, 40), name: String(title).replace(/[^\w.-]+/g, "_"),
      rows: RL.map((k) => ({ key: k, label: k })), cols: CL.map((k) => ({ key: k, label: k })), corner: [`${rk} ↓`, `${ck} →`], gaps: "x",
      ordered: { rows: ordered.includes("row") || ordered.includes("series"), cols: ordered.includes("col") || ordered.includes("category") },
      value: (r, c) => { const k = r.key + "\u0001" + c.key; return at.has(k) ? at.get(k) : counts ? 0 : null; }, fmt, fill,
      size: RL.length * CL.length > 300 ? "sm" : "md", totals: counts ? { row: true, col: true, label: t("Total", "合计") } : null,
      tip: (v, r, c) => `${esc(r.key)} · ${esc(c.key)}: <b>${fmt(v)}</b>` }, opts));
  };
  NumberMatrix.fits = (stats = {}) => { const n = (stats.nR || stats.nS || 0) * (stats.nC || 0);
    return n > 4000 ? { ok: false, why: "Over 4,000 cells are too many to read as numbers: use a heat matrix without numbers, or group the levels." }
      : { ok: true, why: n > 400 ? "A big matrix scrolls inside its block with the labels frozen." : "Every count is readable at a glance." }; };
  global.NumberMatrix = NumberMatrix;
})(window);
