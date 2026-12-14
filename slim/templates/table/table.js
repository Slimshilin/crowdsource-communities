/* DataTable: the one table component. Every table on a site — a 3-row summary or a 2,000-row sheet — is this,
   with the same abilities everywhere:
   - sort that can be turned off (header click: ascending → descending → off), several keys (shift-click, ①②③),
     a Sort menu (reorder, flip, remove, add, reset, clear) and an order line under the table;
   - columns: resize (min 44 px, live px readout, double-click resets), hide / show / reorder (Columns menu),
     drag a header to move its column; the first column stays first and frozen;
   - rows: drag ⠿ into a manual order, resize a row by its bottom edge;
   - every column, always: a sheet wider than its block scrolls sideways (and down), header and first column sticky;
     whole rows fit the block: rows per page Fit (default) / 10 / 25 / 50 / All, where the rows shown are
     min(what fits, the page); fit: "width" (an author's choice, e.g. a compact card list) shows whole columns only;
   - sticky opaque header and first column (one solid band, no gaps), ellipsis with the full text on hover,
     click a cut-off cell to read it, click any other cell to open the whole row;
   - scale cells show their maximum (3/4) with ⓘ on the header for the levels; total rows stay at the bottom,
     never smaller than other rows; a summary tooltip per row; ⤓ downloads the rows shown as CSV.
   Small tables (≤ 8 rows, or mode: "compact") show the same controls compactly: Sort, Columns and ⤓ appear on
   the header strip while the pointer is over the table; no pager. Under 10 rows with every column in view a compact
   table shows none of them (its headers still sort; tools: true keeps them).

     const dt = DataTable(host, {
       id: "results", name: "results",           // name → download file name
       rows: [{ id: "item-1", score: .8, … }],   // rows with _total: true stay at the bottom
       cols: [{ k: "id", label: "Item", w: 96 }, { k: "score", label: "Score", r: true, fmt, cell, max: 1 }, …],
       mode: "auto" | "full" | "compact", per: "fit" | 10 | 25 | 50 | "all",
       defaultSort: [["group", 1], ["score", -1]], defaultText: ["group, then score high → low", "…"],
       toggles: [{ label, zh?, test: (r) => bool }],   // label / defaultText: text, [en, zh] or { label, zh }
       rowTip: (r) => html, onOpen: (r) => {}, bands: "<th style='--dt-bg:…'>…</th>",
       shrink: true,                             // narrow text columns to fit the block (default: compact tables only)
       rowNumbers: "auto",                       // no row-number column where it would push the sheet past its block; true / false
       rowHeight: 36,                            // a full sheet's row height in px (default 30)
       rowClass: (r) => "my-class",              // extra classes on a row (tie groups, selection)
       head: true,                               // the size line and the order line sit under the toolbar, beside the header (default: under the table)
       tools: true,                              // a compact sheet under 10 rows keeps Sort, Columns and ⤓ (default: none; headers still sort)
       cols[i].menu: { html(), wire(pop, close) } // a ▾ in the header opens the column's own menu (cell views)
       cols[i].nogrow: true                     // a drawn cell (sparkline, strip) keeps its width when the table has room
       cols[i].better: "up" | "down"           // which way is better: said in the header's tip, never as ↑ / ↓ in the header
       empty: ["No releases that day", "那天没有发布"], // the line a sheet with no rows shows (default "No rows to show")
       tall: "auto" | "hug" | "rise" | "stretch", // the block is taller than the page needs (see below)
       more: "fade" | "chip" | "none",           // how a block says rows or columns wait beyond its edge
       fit: "width",                             // optional: whole columns only, the rest under Columns, and a phone-width block folds
                                                 // the right-most into each row; default: every column, the sheet scrolls sideways
       height: 360,                              // only when no container gives the sheet a height
       fill: 1.4,                                // optional cap: never wider than fill × the natural width
       fitTo: el,                                // optional: the block to fit, when it isn't found by itself
       // optional hooks: t(en, zh), showTip / hideTip, popover(anchor, html, {width}) / closePop, flip, flash,
       // reduced(), storage {get, set}, storageKey, getParam / setParam (URL state), urlPrefix, onLang(fn)
     });
     dt.setRows(rows); dt.draw(); dt.fit(); dt.view; dt.state; dt.csv(); dt.download();

   Fitting the block. The block is the nearest element around the sheet (the host included) whose height does not
   follow the sheet's content: a panel with a height, a flex: 1 child of a column that has one, a grid cell
   stretched by its row. It is found again on every resize, re-measured when the sheet becomes visible, and the
   rows follow every frame of a resize, with one full fit once the size has been still for 140 ms. Extra width
   first widens cut-off text columns up to their cap (320 px), then opens wrapped columns toward one line (560 px),
   then is shared by the text columns, so the sheet reaches the block's edge (fill caps it); a narrower block keeps
   every column and scrolls sideways (fit: "width" shows whole columns only, see draw). When nothing around the sheet has a height (a panel sized by its content), the
   block grows with the sheet: Fit shows every row up to 70% of the window (or `height`), and the console says so
   once when rows are left over. With 10 / 25 / 50 / All in a block taller than the page needs, `tall` decides:
   "auto" hugs when the block holds just the sheet ("hug": `dt-hug` and `panel:prefer-height` events), stretches
   rows up to 10 px when something sits beside it ("stretch"), and otherwise lets the pager ride up ("rise").
   While the block is resized the sheet follows live (see liveFrame).
   After each fit the host gets a `dt-view` event and `dt.view` says what is shown:
   { rows, rowsTotal, cols, colsTotal, page, pages, per, fitted }.

   Column options: k, label (text, html or a function for the current language), w (else sized to content, 44–320 px), r (right, tabular), c (centre), mono, hidden,
   nosort, wrap (multi-line cell), fmt(v, r) → html, text(v, r) → plain text for width / tooltip / CSV,
   csv(v, r), cell(v, r) → background, tint ("--sky-soft"), tip (header tooltip), cellTip(v, r),
   sortv(r), max (show "/max"), scale { max, levels: [[n, name, meaning]], note }. */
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
  const CIRC = "①②③④⑤⑥⑦⑧";
  const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const h = (html) => { const t = document.createElement("template"); t.innerHTML = html.trim(); return t.content.firstElementChild; };
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const plain = (html) => String(html ?? "").replace(/<[^>]*>/g, "");
  // the width a text needs at 12.5 px: CJK and other wide characters take about twice a Latin one
  const textW = (s) => { let w = 0; for (const ch of String(s ?? "")) w += ch.codePointAt(0) >= 0x2e80 ? 12.8 : 7.1; return w; };
  const coll = new Intl.Collator(undefined, { numeric: true });
  const labOf = (c) => SlimText.L(c.label);   // a function follows the page language
  const IC = {
    sort: '<path d="M7 5v14M4 8l3-3 3 3M17 19V5M14 16l3 3 3-3"/>', cols: '<rect x="3.5" y="4.5" width="17" height="15" rx="3"/><path d="M9.5 4.5v15M14.5 4.5v15"/>',
    dl: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>', x: '<path d="M6 6l12 12M18 6 6 18"/>',
    copy: '<rect x="8.5" y="8.5" width="11" height="11" rx="2.5"/><path d="M15.5 5.5v-.5a2 2 0 0 0-2-2h-8a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h.5"/>',
  };
  const HOUSE = { cols: "columns", dl: "download", x: "close" };
  const ic = (n) => (window.Icons && Icons.bare && Icons.bare(HOUSE[n] || n, "dt-ic")) || `<svg class="dt-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${IC[n]}</svg>`;

  // fallbacks when the host page brings no tooltip / popover / motion helpers of its own
  let tipEl = null, tipFor = null, tipT = 0;
  const ownTip = {
    // from: the table it describes; a table redrawn or removed under the tip takes the tip with it
    show(html, e, from) { if (!tipEl) { tipEl = h('<div class="dt-tip"></div>'); document.body.append(tipEl); }
      tipEl.innerHTML = html; tipEl.classList.add("on"); tipFor = from || null; clearInterval(tipT);
      if (tipFor) tipT = setInterval(() => { if (!tipFor || !tipFor.isConnected) ownTip.hide(); }, 300);
      tipEl.style.left = Math.min(e.clientX + 12, innerWidth - tipEl.offsetWidth - 8) + "px"; tipEl.style.top = Math.min(e.clientY + 16, innerHeight - tipEl.offsetHeight - 8) + "px"; },
    hide() { clearInterval(tipT); tipFor = null; tipEl && tipEl.classList.remove("on"); },
  };
  let ownPop = null;
  const closeOwnPop = () => { if (ownPop) { document.removeEventListener("pointerdown", ownPop._off, true); ownPop.remove(); ownPop = null; } };
  function openOwnPop(anchor, html, opt = {}) {
    closeOwnPop();
    const p = h(`<div class="dt-pop" role="dialog"></div>`); p.innerHTML = html; if (opt.width) p.style.width = opt.width + "px"; document.body.append(p);
    const r = anchor.getBoundingClientRect(); p.style.left = Math.max(12, Math.min(innerWidth - p.offsetWidth - 12, r.left)) + "px"; p.style.top = r.bottom + 8 + "px";
    p._off = (e) => { if (!p.contains(e.target) && !anchor.contains(e.target)) closeOwnPop(); };
    setTimeout(() => document.addEventListener("pointerdown", p._off, true));
    if (window.Controls && Controls.own) Controls.own(p, anchor, closeOwnPop);
    ownPop = p; return p;
  }
  addEventListener("keydown", (e) => { if (e.key === "Escape") closeOwnPop(); });
  const glideMs = () => (window.Change && window.Change.DUR) || 260;   // one reorder speed with every other view
  const ownFlip = (els, mutate, dur = glideMs()) => {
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

  // A translucent cell() fill (rgba(…), a dark soft token) is laid onto the paper, so the cell's ground and the ink read
  // from it are solid whatever the fill's alpha; opaque fills pass through unchanged and keep following the theme.
  const flatMemo = new Map(); let flatCtx = null, flatProbe = null;
  const themeKey = () => { const d = document.documentElement; return `${d.dataset.theme || ""}|${d.dataset.accent || ""}|${d.className}`; };
  const alphaOf = (col) => { let m = /^rgba?\(([^)]*)\)$/.exec(col); if (m) { const p = m[1].split(/[\s,/]+/).filter(Boolean); return p.length > 3 ? parseFloat(p[3]) * (/%$/.test(p[3]) ? 0.01 : 1) : 1; }
    m = /\/\s*([\d.]+)(%?)\s*\)\s*$/.exec(col); return m ? parseFloat(m[1]) * (m[2] ? 0.01 : 1) : 1; };
  function solidFill(bg, host) {
    if (!bg) return bg;
    const key = bg + "§" + themeKey(); if (flatMemo.has(key)) return flatMemo.get(key);
    if (!flatProbe) { flatProbe = document.createElement("i"); flatProbe.style.cssText = "position:absolute;width:0;height:0;visibility:hidden;pointer-events:none"; }
    host.append(flatProbe);
    flatProbe.style.background = "var(--paper)"; const paper = getComputedStyle(flatProbe).backgroundColor;
    flatProbe.style.background = ""; flatProbe.style.background = bg; const col = getComputedStyle(flatProbe).backgroundColor;
    flatProbe.remove();
    let out = bg; const a = alphaOf(col);
    if (a > 0 && a < 0.999) {
      if (!flatCtx) { const cv = document.createElement("canvas"); cv.width = cv.height = 1; flatCtx = cv.getContext("2d", { willReadFrequently: true }); }
      flatCtx.globalCompositeOperation = "copy"; flatCtx.fillStyle = paper; flatCtx.fillRect(0, 0, 1, 1);
      flatCtx.globalCompositeOperation = "source-over"; flatCtx.fillStyle = col; flatCtx.fillRect(0, 0, 1, 1);
      const d = flatCtx.getImageData(0, 0, 1, 1).data; out = `rgb(${d[0]} ${d[1]} ${d[2]})`;
    }
    if (flatMemo.size > 2000) flatMemo.clear();
    flatMemo.set(key, out); return out;
  }

  function DataTable(host, opts) {
    const o = Object.assign({ mode: "auto", download: true, tall: "auto", more: "fade" }, opts);
    const t = o.t || ((en, zh) => SlimText.L(zh == null ? en : [en, zh]));
    // every label option (toggles, defaultText, cols[i].label / tip) may be text already in the reader's language,
    // [en, zh], { label | en, zh } or a function; a missing translation falls back to the English, never to blank
    const say = (v, zh) => SlimText.L(zh == null || typeof v !== "string" ? v : [v, String(zh)], o.t, "DataTable");
    const T = (en, zh) => esc(say(en, zh));
    const labOf = (c) => (c.label != null && typeof c.label === "object" ? esc(say(c.label)) : typeof c.label === "function" ? c.label() : c.label ?? "");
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
    const headW = (c) => Math.round(textW(plain(labOf(c))) * 1.02 + 28 + 24 + (c.scale ? 14 : 0));
    // a header narrower than its label wraps (up to three lines) instead of widening the column: a given `w` wins, and
    // a sized column takes at most HEADCAP for its header; the floor is the label's longest word, so no word is split
    const HEADCAP = 200;
    const headMin = (c) => Math.round(Math.max(0, ...plain(labOf(c)).split(/\s+/).flatMap((w) => (/[\u2e80-\u9fff]/.test(w) ? w.match(/.{1,4}/gu) : [w])).map((w) => textW(w))) * 1.02 + 28 + 18 + (c.scale ? 14 : 0));
    // NEED: the width a column's longest value asks for, capped (320 px text, 360 px wrapped); extra block width
    // goes to text columns up to this
    const textOf = (c, v, r) => (c.text ? c.text(v, r) : plain(c.fmt ? c.fmt(v, r) : v ?? ""));
    // LINE: a wrapped column's longest value on one line, up to a reading line (560 px): width left after NEED goes here
    const NEED = {}, LINE = {};
    const needOf = (c) => { const vals = rows.slice(0, 200).map((r) => textOf(c, r[c.k], r));
      const longest = Math.max(0, ...vals.map((v) => textW(v) * (c.mono ? 1.08 : 1) + (c.tags ? 22 * (String(v).split(", ").length) : 0)));
      const body = Math.min(c.wrap || AUTO.has(c.k) ? 360 : 320, Math.round(longest + 30));
      LINE[c.k] = c.wrap || AUTO.has(c.k) ? Math.min(560, Math.round(longest + 30)) : 0;
      return (NEED[c.k] = Math.max(MIN, headMin(c), body, Math.min(headW(c), Math.max(body, HEADCAP)))); };
    // the key column (first) is never cut: a given width is its minimum there; other columns start at the given width
    const natW = (c) => { const n = needOf(c); return c.w ? Math.max(c.w, headMin(c), c === o.cols[0] && !c.wrap && !AUTO.has(c.k) ? Math.min(n, 320) : 0) : n; };
    o.cols = o.cols.map((c) => (!c.tags ? c : Object.assign({ text: (v) => (Array.isArray(v) ? v.map((x) => (typeof x === "object" ? x.label : x)).join(", ") : v ?? ""),
      sortv: (r) => (Array.isArray(r[c.k]) && r[c.k].length ? (typeof r[c.k][0] === "object" ? r[c.k][0].label : r[c.k][0]) : null) }, c)));
    // text columns wrap by default (up to three lines, the row grows), so a screenshot holds the whole text; ids,
    // paths, hashes and code stay on one line and are cut in the middle, keeping their distinctive end (full text on
    // hover, a copy button). wrap: false keeps a text column on one line; a page longer than 40 rows keeps one line.
    const AUTO = new Set(), PROSE = (v) => /\S\s+\S/.test(v) || /[\u2e80-\u9fff]{3}/.test(v);
    const idLike = (v) => /^\S+$/.test(v) && /[\/._:#@\d-]/.test(v);
    const decideWrap = () => { AUTO.clear(); o.cols.forEach((c) => { if (c.wrap !== undefined || c.r || c.c || c.mono || c.tags || c.scale) return;
      if (rows.slice(0, 200).some((r) => { const v = textOf(c, r[c.k], r); return PROSE(v); })) AUTO.add(c.k); }); };
    decideWrap();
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
      pin: new Set((saved.pin || []).filter((k) => byK[k])),   // columns the reader ticked: they show even past the room
      per: saved.per || o.per || "fit", page: 0, tog: new Set(), fixed: false,
    };
    o.cols.forEach((c) => { if (!st.order.includes(c.k)) st.order.push(c.k); });
    const sort0 = st.sort.map((x) => x.slice()); let orderSaid = false;
    const rowH = {};
    const fitW = o.fit === "width";
    let fold = [], out = [], fitted = false;   // columns folded into the first cell of each row (a narrow block), and columns
    // waiting under "Columns +n" because they do not fit whole (see draw)
    const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
    const persist = () => {
      store.set(key + ".w", st.W);
      store.set(key + ".s", { sort: st.sort, order: st.order, hidden: [...st.hidden], pin: [...st.pin], manual: st.manual, per: st.per });
      if (!o.setParam) return;
      setP("ss", same(st.sort, defSort) ? null : st.sort.map(([k, d]) => `${k}:${d > 0 ? "+" : "-"}`).join(",") || "none");
      setP("sc", same(st.order, o.cols.map((c) => c.k)) ? null : st.order.join(","));
      setP("sh", same([...st.hidden].sort(), o.cols.filter((c) => c.hidden).map((c) => c.k).sort()) ? null : [...st.hidden].join(",") || "none");
      // manual order: the full index list for tables up to 120 rows; longer ones keep it in this browser only
      setP("sm", st.manual && st.manual.length <= 120 ? st.manual.join(".") : null);
    };

    host.classList.add("dt-host");
    // translucent cell() fills are laid onto this theme's paper (solidFill), so they are drawn again on a theme switch
    let flatUsed = false;
    const solid = (bg) => { const s = solidFill(bg, host); if (s !== bg) flatUsed = true; return s; };
    const themeObs = new MutationObserver(() => { if (!host.isConnected) { themeObs.disconnect(); return; } if (flatUsed) draw(); });
    themeObs.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "data-accent", "class"] });
    const footHTML = `<div class="dt-foot"><div class="dt-status"></div><div class="dt-mini"></div></div>`;
    host.innerHTML = `${o.legend || ""}<div class="dt-bar"></div>${o.head ? `<div class="dt-headline"><div class="dt-size"></div>${footHTML}</div>` : ""}
      <div class="dt-outer"><div class="dt-frame"><div class="dt-wrap"><table class="dt"><colgroup></colgroup><thead></thead><tbody></tbody></table></div></div><i class="dt-drop"></i></div>
      ${o.head ? "" : `${footHTML}<div class="dt-size"></div>`}`;
    const bar = $(".dt-bar", host), mini = $(".dt-mini", host), tbl = $("table", host), wrap = $(".dt-wrap", host), outer = $(".dt-outer", host), statusEl = $(".dt-status", host);
    // the row-number column is as wide as its largest number (with the ⠿ grip), so "10" never shows as "1…"
    // rowNumbers "auto" (default): off when the number column alone would push the columns past the block (or make a
    // compact table cut its text); true always, false never
    let rnOn = o.rowNumbers === true;
    const rnBase = () => Math.max(compact() ? 46 : 58, Math.ceil(34 + String(Math.max(9, lastTotal)).length * 7.6));
    const rnW = () => (rnOn ? rnBase() : 0);
    const cols = () => st.order.filter((k) => !st.hidden.has(k)).map((k) => byK[k]);
    const waiting = () => st.hidden.size + out.length;   // the "+n" on Columns: hidden, and out of room
    const valOf = (c, r) => (c.sortv ? c.sortv(r) : r[c.k]);
    const empty = (x) => x == null || x === "";
    const cmp = (c, a, b) => { const x = valOf(c, a), y = valOf(c, b);
      if (empty(x)) return empty(y) ? 0 : 1; if (empty(y)) return -1;
      return typeof x === "number" && typeof y === "number" ? x - y : coll.compare(String(x), String(y)); };
    // the sorted list is kept until the rows, sort, filter or manual order change (10,000 rows sort once, not per redraw)
    let memo = null;
    function sorted() {
      const k = JSON.stringify(st.sort) + "|" + [...st.tog].join(",");
      if (memo && memo.rows === rows && memo.k === k && memo.manual === st.manual) return memo.list;
      const list = sortNow(); memo = { rows, k, manual: st.manual, list }; return list;
    }
    function sortNow() {
      const out = body().filter((r) => [...st.tog].every((k) => o.toggles[k].test(r)));
      if (st.manual) { const pos = new Map(st.manual.map((i, k) => [i, k])); out.sort((a, b) => (pos.get(a._i) ?? 1e9) - (pos.get(b._i) ?? 1e9)); }
      else if (st.sort.length) out.sort((a, b) => { for (const [k, d] of st.sort) { const c = byK[k], v = cmp(c, a, b); if (v) return [valOf(c, a), valOf(c, b)].some(empty) ? v : v * d; } return a._i - b._i; });
      else out.sort((a, b) => a._i - b._i);
      return out;
    }
    let fitN = 12, lastTotal = 0;
    const perN = () => (compact() || o.noPager || st.per === "all" ? 1e9 : st.per === "fit" ? fitN : +st.per);
    const labelOf = (k) => plain(labOf(byK[k])).replace(/ [↑↓]$/, "");
    const sortLabel = (list) => list.map(([k, d], n) => `${list.length > 1 ? CIRC[n] + " " : ""}${esc(labelOf(k))} ${d > 0 ? "↑" : "↓"}`).join(", ");
    const maxOf = (c) => (c.scale ? c.scale.max : c.max);
    const cellHTML = (c, v, r) => (c.fmt ? c.fmt(v, r) : empty(v) ? (r._total ? "" : `<span class="dt-na">${T("n/a", "无")}</span>`) : maxOf(c) != null ? `<b>${esc(v)}</b><span class="dt-max">/${maxOf(c)}</span>` : esc(v));

    // a small reference sheet (under 10 rows, every column in view) carries no tools: its headers still sort
    const bare = () => compact() && o.tools !== true && body().length < 10 && !waiting();
    function chrome() {
      const btns = `${(o.toggles || []).map((g, k) => `<label class="dt-ck"><input type="checkbox" data-tg="${k}" ${st.tog.has(k) ? "checked" : ""}><span class="dt-box"></span>${T(g.label, g.zh)} <b>${body().filter(g.test).length}</b></label>`).join("")}${bare() ? "" : `
        <button class="btn dt-btn js-sortm" data-tip="${T("Sort keys: reorder, flip, remove", "排序条件：调整顺序、方向或删除")}">${ic("sort")}<span>${T("Sort", "排序")}</span><span class="dt-n">${st.manual ? "⠿" : st.sort.length || ""}</span></button>
        <button class="btn dt-btn js-colm" data-tip="${waiting() ? T(`${waiting()} more column${waiting() > 1 ? "s" : ""} · show, hide and reorder columns`, `还有 ${waiting()} 列 · 显示、隐藏或调整列的顺序`) : T("Show, hide and reorder columns", "显示、隐藏或调整列的顺序")}">${ic("cols")}<span>${T("Columns", "列设置")}</span><span class="dt-n">${waiting() ? `+${waiting()}` : ""}</span></button>
        ${o.download ? `<button class="btn dt-btn dt-ib js-dl" aria-label="${T("Download (CSV)", "下载（CSV）")}" data-tip="${T("Download (CSV): the rows shown, every page", "下载（CSV）：当前显示的行，所有页")}">${ic("dl")}</button>` : ""}`}`;
      if (compact()) { bar.innerHTML = ""; bar.hidden = true; mini.innerHTML = btns; mini.hidden = !mini.children.length; }
      else {
        bar.hidden = false; mini.hidden = true; mini.innerHTML = "";
        bar.innerHTML = `${o.noPager ? "" : `<span class="dt-lab">${T("Rows", "行数")}</span><span class="dt-seg js-per">${["fit", "10", "25", "50", "all"].map((v) => `<button data-v="${v}" aria-pressed="${String(st.per) === v}"${v === "fit" ? ` data-tip="${T("As many rows as the block holds; resize the block for more", "能放下多少行就显示多少行；把区块拉大能看到更多")}"` : ""}>${v === "fit" ? T("Fit", "适应") : v === "all" ? T("All", "全部") : v}</button>`).join("")}</span><span class="dt-pager js-pg"></span>`}<span class="dt-tools">${btns}</span>`;
      }
    }
    // Rows. A long page of rows that all have the same height is virtual: only the rows near the visible part are
    // in the page, with spacers above and below, so 10,000 rows scroll, sort and fit as fast as 50.
    let pageRows = [], pageStart = 0, curC = [], curWd = {}, curRn = 58, vA = 0, vB = 0, vStart = 0;
    // every drawn row adds two frozen cells, and each frozen cell is a compositing layer the browser re-sorts on
    // every frame of a resize, so pages longer than 40 rows draw only what is near the view
    const VIRT = 40, wrapOf = (c) => !!c.wrap || (AUTO.has(c.k) && (pageRows.length <= VIRT || compact()));
    const odd = () => cols().some(wrapOf) || Object.keys(rowH).length > 0 || fold.length > 0;
    const virtual = () => pageRows.length > VIRT && !compact() && !odd();
    const RH = o.rowHeight || 30;   // a full sheet's row height (rowHeight: 36 for comfortable rows, 56 for two-line card rows)
    if (RH !== 30) tbl.style.setProperty("--dt-rh", RH + "px");
    const rowPx = () => parseFloat(tbl.style.getPropertyValue("--dt-rh")) || RH;
    const tagsHTML = (c, v, w) => { const L = (Array.isArray(v) ? v : []).map((x) => (typeof x === "object" ? x : { label: String(x) }));
      if (!L.length) return `<span class="dt-na">${T("none", "无")}</span>`;
      // tags stay on one line: as many as fit, then "+n" (the full list is on hover)
      let room = w - 28, k = 0; for (const x of L) { const need = textW(x.label) * 0.93 + 18 + 4; if (room - need < (k < L.length - 1 ? 30 : 0)) break; room -= need; k++; }
      k = Math.max(1, k);
      return `<span class="dt-tags">${L.slice(0, k).map((x) => `<span class="dt-tg${x.tone ? " " + esc(x.tone) : ""}">${esc(x.label)}</span>`).join("")}${L.length > k ? `<span class="dt-tg more">+${L.length - k}</span>` : ""}</span>`; };
    const rowHTML = (r, n) => `<tr data-i="${r._i}" data-n="${n}" class="${r._total ? "dt-total" : ""}${o.rowClass && !r._total ? " " + (o.rowClass(r) || "") : ""}" style="${rowH[r._i] ? `height:${rowH[r._i]}px;` : ""}" ${o.rowTip && !r._total ? `data-tip="${esc(o.rowTip(r))}"` : ""}><td class="dt-rn">${!r._total ? `<span class="js-rg dt-grip" data-tip="${T("Drag to move this row", "拖动移动这一行")}">⠿</span>${pageStart + n + 1}` : ""}</td>${winCols().map(([c, j]) => (j < 0 ? `<td class="dt-hpad"></td>` : tdOf(r, c, j))).join("")}</tr>`;
    const tdOf = (r, c, j) => {
          const v = r[c.k], txt = textOf(c, v, r), Wd = curWd, auto = !c.wrap && wrapOf(c), wr = !!c.wrap || (auto && textW(txt) + 28 > Wd[c.k]);
          const long = c.tags ? false : wr ? auto && textW(txt) > 3 * (Wd[c.k] - 28) : textW(txt) + 28 > Wd[c.k];
          const raw = c.cell ? c.cell(v, r) : "", bg = c.cell ? solid(raw) : r._total ? "" : c.tint ? `rgb(from color-mix(in srgb, var(${c.tint}) 60%, var(--paper)) r g b / 1)` : "";
          // every tip is HTML: a cut cell's plain text is escaped as HTML first, then for the attribute
          // (a wrapped cell right or left of the view keeps one line until it scrolls in: its tip holds the whole text)
          const tp = long || (c.tags && Array.isArray(v) && v.length > 1) || (wr && offCol(j) && txt) ? ` data-tip="${esc(esc(txt))}"` : c.cellTip ? ` data-tip="${esc(c.cellTip(v, r))}"` : "";
          const mid = long && !wr && !c.fmt && idLike(txt);
          const cls = `${c.r ? "r " : ""}${c.c ? "c " : ""}${wr ? (c.wrap ? "wrap " : "wrap aw ") : ""}${wr && offCol(j) ? "dt-off " : ""}${long && !mid ? "trunc " : ""}${bg ? "filled " : ""}${bg && /--dt-score/.test(raw) ? "sf " : ""}`;
          const st2 = `${bg ? `--dt-bg:${bg};` : ""}${c.mono ? "font-family:var(--f-code);" : ""}`;
          const cut = mid ? Math.max(txt.length - txt.lastIndexOf("/") - 1, 8) : 0, tail = mid ? txt.slice(-Math.min(cut, 24)) : "";
          const inner = c.tags && !c.fmt ? tagsHTML(c, v, Wd[c.k]) : mid
            ? `<span class="dt-mid" data-cut="id"><span class="dt-mh">${esc(txt.slice(0, txt.length - tail.length))}</span><span class="dt-mt">${esc(tail)}</span><button class="dt-cp" data-full="${esc(txt)}" aria-label="${T("Copy", "复制")}">${ic("copy")}</button></span>`
            : long && wr ? `<div class="dt-cl3" data-cut="more">${cellHTML(c, v, r)}</div><span class="dt-cmore" data-more>${T("more", "更多")}</span>` : cellHTML(c, v, r);
          // (a long or prose value takes the whole line of the fold)
          const folded = j === 0 && fold.length ? `<div class="dt-fold">${fold.map((f) => `<span class="dt-fi${wrapOf(f) || textW(textOf(f, r[f.k], r)) > 84 ? " dt-fw" : ""}"><span class="dt-fk">${headLab(f)}</span><span class="dt-fv"${f.mono ? ' style="font-family:var(--f-code)"' : ""}>${f.tags ? esc(textOf(f, r[f.k], r)) : cellHTML(f, r[f.k], r)}</span></span>`).join("")}</div>` : "";
          return j === 0 ? `<th class="${cls}${folded ? " dt-fh" : ""}" style="--dt-l:${curRn}px;${st2}" data-c="${c.k}"${tp}>${folded ? `<div class="dt-fkey">${inner}</div>${folded}` : inner}<span class="dt-rg"></span></th>`
            : `<td class="${cls}" style="${st2}" data-c="${c.k}"${tp}>${inner}</td>`;
        };
    // Columns. A sheet with more than 24 columns (no wrapped cells, no header bands) draws only the columns in view
    // plus 3 on each side; a spacer column on each side keeps the scroll width, the key column stays frozen, and the
    // header and every row share the same window. Sort, the Columns menu, CSV and the inspector work on the data,
    // so hidden columns take part as usual.
    let colX = [], cA = 1, cB = 0, scrollX0 = 0;
    const CVIRT = 24, cvirt = () => curC.length > CVIRT && !o.bands && !curC.some(wrapOf);
    const tableW = () => (colX.length ? colX[curC.length] : 0);
    // [column, index] pairs to draw after the key column; index -1 is a spacer
    const winCols = () => { const v = cvirt(), out = [[curC[0], 0]]; if (v) out.push([null, -1]); for (let i = cA; i < cB; i++) out.push([curC[i], i]); if (v) out.push([null, -1]); return out; };
    // the columns in view [a, b), and the window to draw: those plus half a view on each side (a fast scroll moves it seldom)
    function colsInView(left, viewW) {
      const n = curC.length, from = left + colX[1], to = left + viewW; let a = 1;
      while (a < n - 1 && colX[a + 1] <= from) a++;
      let b = a; while (b < n && colX[b] < to) b++;
      return [a, b];
    }
    function colWindow(left, viewW) {
      const n = curC.length; if (!cvirt()) return [1, n];
      const [a, b] = colsInView(left, viewW), os = Math.max(3, Math.ceil((b - a) / 2));
      return [Math.max(1, a - os), Math.min(n, b + os)];
    }
    // arrows in a header belong to its sort mark: a better direction (better: "up" | "down", or a label ending in ↑ / ↓,
    // which leaves the label) is said in the header's tip
    const ARR = / ?[↑↓]$/, dirOf = (c) => c.better || ((m) => (m ? (m[0].trim() === "↓" ? "down" : "up") : null))(ARR.exec(plain(labOf(c))));
    const headLab = (c) => (typeof labOf(c) === "string" ? labOf(c).replace(ARR, "") : labOf(c));
    const thHTML = (c, i) => { const n = st.sort.findIndex((x) => x[0] === c.k), on = n >= 0 && !st.manual, dir = dirOf(c);
      const btip = dir ? T(dir === "down" ? "Lower is better" : "Higher is better", dir === "down" ? "越低越好" : "越高越好") + " · " : "";
      const htip = btip + (c.tip ? T(c.tip) : i ? T("Click to sort (again: descending, a third time: off) · shift-click adds a key · drag to move", "点击排序（再点降序，第三次取消）· Shift 点击再加一个排序条件 · 拖动可移动列") : T("Click to sort · shift-click adds a key · this column stays first", "点击排序 · Shift 点击再加一个排序条件 · 此列始终在最前"));
      return `<th class="dt-sort ${c.r ? "r" : ""} ${c.c ? "c" : ""} ${i === 0 ? "dt-first" : ""} ${on ? "sorted" : ""} ${headW(c) > (curWd[c.k] || 0) + 0.5 ? "hw" : ""}" data-k="${c.k}" data-ci="${i}" tabindex="0"${on ? ` aria-sort="${st.sort[n][1] > 0 ? "ascending" : "descending"}"` : ""} style="${i === 0 ? `--dt-l:${curRn}px;` : ""}" data-tip="${htip}"><span class="dt-hl">${headLab(c)}</span>${i === 0 && fold.length ? `<span class="dt-fn">${T(`+${fold.length} below`, `下方 +${fold.length} 列`)}</span>` : ""}${c.scale ? `<button class="dt-info js-scale" data-k="${c.k}" data-tip="${T(`What 1–${c.scale.max} means`, `1–${c.scale.max} 各代表什么`)}">${window.Icons ? Icons.get("info", { size: 12 }) : "ⓘ"}</button>` : ""}${c.menu ? `<button class="dt-info dt-cmb js-cmenu" data-k="${c.k}" data-tip="${esc(c.menu.tip || T("How this column shows its cells", "这一列的单元格怎么显示"))}" aria-label="${esc(c.menu.tip || T("Cell view", "单元格视图"))}">${window.Icons ? Icons.get("chev-down", { size: 12 }) : '<svg viewBox="0 0 12 12" width="11" height="11" aria-hidden="true"><path d="M2.5 4.5 6 8l3.5-3.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>'}</button>` : ""}${on ? `<span class="dt-ar">${window.Icons ? Icons.get(st.sort[n][1] > 0 ? "chev-up" : "chev-down", { size: 12 }) : st.sort[n][1] > 0 ? "▴" : "▾"}${st.sort.length > 1 ? CIRC[n] : ""}</span>` : ""}<span class="dt-cg" data-k="${c.k}"></span></th>`; };
    function renderCols() {
      const W = winCols(), pw = (i) => (i === "l" ? colX[cA] - colX[1] : tableW() - colX[cB]);
      $("colgroup", tbl).innerHTML = `<col style="width:${curRn}px">` + W.map(([c, i], k) => (i < 0 ? `<col class="dt-hpad" style="width:${pw(k === 1 ? "l" : "r")}px">` : `<col data-k="${c.k}" style="width:${curWd[c.k]}px">`)).join("");
      $("thead", tbl).innerHTML = (o.bands ? `<tr class="dt-band"><th class="dt-corner"></th>${o.bands}</tr>` : "") +
        `<tr class="dt-hd"><th class="dt-corner" data-tip="${T("Row number · drag ⠿ to reorder rows", "行号 · 拖动 ⠿ 调整行的顺序")}">#</th>${W.map(([c, i]) => (i < 0 ? `<th class="dt-hpad"></th>` : thHTML(c, i))).join("")}</tr>`;
      if (o.bands) { const h1 = $("thead tr.dt-band", tbl).offsetHeight || 28; $$("thead tr.dt-hd th", tbl).forEach((x) => (x.style.top = h1 + "px")); }
    }
    // The drawn columns no longer cover the view: draw the columns just reached and add them to the header, the
    // colgroup and every drawn row (the window only grows; a redraw starts it small again). Moving the window instead
    // would redraw every cell on each step of a fast scroll.
    function ensureCols(left, viewW) {
      if (!cvirt()) return false;
      const [va, vb] = colsInView(left, viewW), n = curC.length;
      if ((va >= cA || cA === 1) && (vb <= cB || cB === n)) return false;
      const [wa, wb] = colWindow(left, viewW), na = Math.min(cA, wa), nb = Math.max(cB, wb);
      const byI = new Map(rows.map((r) => [String(r._i), r])), cg = $("colgroup", tbl), cgs = cg.children, hd = $("thead tr.dt-hd", tbl);
      const add = (from, to, side) => {
        if (to <= from) return;
        const cs = curC.slice(from, to), at = side === "l" ? "afterend" : "beforebegin";
        const ref = (row) => { const pads = row.querySelectorAll(":scope > .dt-hpad"); return side === "l" ? pads[0] : pads[pads.length - 1]; };
        ref(cg).insertAdjacentHTML(at, cs.map((c) => `<col data-k="${c.k}" style="width:${curWd[c.k]}px">`).join(""));
        ref(hd).insertAdjacentHTML(at, cs.map((c, k) => thHTML(c, from + k)).join(""));
        for (const tr of $$("tbody tr:not(.dt-vpad)", tbl)) { const r = byI.get(tr.dataset.i); if (r) ref(tr).insertAdjacentHTML(at, cs.map((c, k) => tdOf(r, c, from + k)).join("")); }
      };
      add(na, cA, "l"); add(cB, nb, "r"); cA = na; cB = nb;
      const pc = cg.querySelectorAll(":scope > .dt-hpad"); pc[0].style.width = colX[cA] - colX[1] + "px"; pc[1].style.width = tableW() - colX[cB] + "px";
      $$("tbody tr.dt-vpad > td", tbl).forEach((td) => (td.colSpan = winCols().length + 1));
      return true;
    }
    // A wrapped column scrolled out of view stays on one line, so rows grow only for text the reader can see; its cells
    // wrap (and the rows grow) as it scrolls into view. In view: right of the frozen key column, left of the view's edge.
    const offCol = (j) => { const vw = wrap.clientWidth; return j > 0 && vw > 0 && colX.length > j + 1 && (colX[j + 1] <= scrollX0 + colX[1] || colX[j] >= scrollX0 + vw); };
    let offWas = new Map(), offRaf = 0;
    const reWrap = () => { offRaf = 0; curC.forEach((c, j) => { const off = offCol(j); if (!j || offWas.get(c.k) === off) return; offWas.set(c.k, off);
      $$(`tbody td.wrap[data-c="${CSS.escape(c.k)}"]`, tbl).forEach((td) => td.classList.toggle("dt-off", off)); }); };
    wrap.addEventListener("scroll", () => { if (wrap.scrollLeft !== scrollX0) { scrollX0 = wrap.scrollLeft; if (!offRaf) offRaf = requestAnimationFrame(reWrap); if (cvirt() && !lookRaf2) lookRaf2 = requestAnimationFrame(() => { lookRaf2 = 0; ensureCols(scrollX0, wrap.clientWidth); }); } }, { passive: true });
    let lookRaf2 = 0;
    let scrollY0 = 0;
    // filled cells (score fills, state washes) take the shared cell hover (SlimCells, templates/effects/effects.js):
    // one tile lifts and glides between them; the row keeps its own hover. Loaded after this file: on the first hover
    let cellsWait = false;
    const cellsOn = () => { const on = () => global.SlimCells && !wrap.__cells && global.SlimCells.hover(wrap, { cells: "td.filled", lock: "none" });
      if (wrap.__cells) wrap.__cells.refresh(); else if (global.SlimCells) on(); else if (!cellsWait) { cellsWait = true; wrap.addEventListener("pointerover", on, { once: true, capture: true }); } };
    function renderBody(force, vh) {
      const tb = $("tbody", tbl), totals = () => rows.filter((r) => r._total).map((r) => rowHTML(r, -1)).join("");
      if (!virtual()) { if (!force) return; vA = vStart = 0; vB = pageRows.length; tb.innerHTML = pageRows.map((r, i) => rowHTML(r, i)).join("") + totals(); return; }
      const rh = rowPx(), top = Math.floor((vh ? scrollY0 : wrap.scrollTop) / rh), seen = Math.ceil((vh || wrap.clientHeight || 600) / rh), len = pageRows.length;
      const buf = Math.max(8, seen), a = Math.max(0, top - buf), b = Math.min(len, top + seen + buf), html = (x, y) => pageRows.slice(x, y).map((r, i) => rowHTML(r, x + i)).join("");
      const pad = (cls, h) => `<tr class="dt-vpad ${cls}" aria-hidden="true"><td colspan="${winCols().length + 1}" style="height:${h}px"></td></tr>`;
      const tp = tb.querySelector("tr.dt-vpad.top"), bp = tb.querySelector("tr.dt-vpad.bot");
      if (force || !tp || !bp || b <= vA || a >= vB) tb.innerHTML = pad("top", a * rh) + html(a, b) + pad("bot", (len - b) * rh) + totals();
      else {   // scrolling: only the rows that leave or enter at the edges change
        for (let n = vA; n < a; n++) tp.nextElementSibling.remove();
        for (let n = b; n < vB; n++) bp.previousElementSibling.remove();
        if (a < vA) tp.insertAdjacentHTML("afterend", html(a, vA));
        if (b > vB) bp.insertAdjacentHTML("beforebegin", html(vB, b));
        tp.firstElementChild.style.height = a * rh + "px"; bp.firstElementChild.style.height = (len - b) * rh + "px";
      }
      vA = vStart = a; vB = b;
    }
    // scrolling a virtual page brings the next rows in once the visible part nears the edge of what is drawn
    wrap.addEventListener("scroll", () => { scrollY0 = wrap.scrollTop; if (!virtual()) return; const rh = rowPx(), top = Math.floor(scrollY0 / rh), seen = Math.ceil(wrap.clientHeight / rh);
      const near = Math.max(3, seen >> 1); if ((top < vA + near && vA > 0) || (top + seen > vB - near && vB < pageRows.length)) renderBody(); }, { passive: true });
    const pagerHTML = (total, N, page) => { const pages = Math.max(1, Math.ceil(total / N)), nr = total.toLocaleString("en-US"), np = pages.toLocaleString("en-US");
      return N >= total ? `<span class="dt-muted">${T(`${nr} rows`, `${nr} 行`)}</span>` : `<button class="btn dt-btn dt-ib js-pp" ${page ? "" : "disabled"}>‹</button><span><span class="dt-pgw">${T("Page", "第")} </span>${(page + 1).toLocaleString("en-US")} / ${np}<span class="dt-pgw">${T(` · ${nr} rows`, ` 页 · ${nr} 行`)}</span></span><button class="btn dt-btn dt-ib js-np" ${page < pages - 1 ? "" : "disabled"}>›</button>`; };
    // rowTip is for what the row does not show: one console note when the first rows' tips only repeat their cells
    let tipChecked = !o.rowTip;
    const checkTips = (C) => { tipChecked = true;
      const txt = (x) => { try { return new DOMParser().parseFromString(String(x ?? ""), "text/html").body.textContent; } catch (e) { return plain(x); } };   // inert: nothing loads
      const words = (x) => txt(x).toLowerCase().split(/[\s·,;:()/|"'“”‘’]+/).filter((w) => w.length > 1);
      const rs = rows.filter((r) => !r._total).slice(0, 3); if (!rs.length) return;
      if (rs.every((r) => { const seen = new Set(C.flatMap((c) => words(textOf(c, r[c.k], r)))), tw = words(o.rowTip(r)); return tw.length && tw.every((w) => seen.has(w)); }))
        console.warn(`DataTable${o.id ? ` "${o.id}"` : ""}: rowTip only repeats what the row shows (e.g. "${plain(o.rowTip(rs[0])).slice(0, 60)}"). Put detail the row does not show in it (a reason, a source, the full text), or leave it out.`); };
    // a new order: rows seen before glide to their new places, rows that arrive fade in; the page's swap for
    // replaced content (Change.auto) stays out of it so the header and toolbar do not flash
    let quiet = 0, quietWas;
    function resort() {
      if (reduced() || !tbl.isConnected) { draw(); return; }
      const vr = wrap.getBoundingClientRect(), shown = () => $$("tbody tr[data-i]:not(.dt-total)", tbl);
      const at = new Map(shown().map((tr) => [tr.dataset.i, tr.getBoundingClientRect()]).filter(([, r]) => r.bottom > vr.top && r.top < vr.bottom).map(([i, r]) => [i, r.top]));
      if (!quiet) quietWas = host.dataset.change;
      clearTimeout(quiet); host.dataset.change = "off";
      draw();
      const duration = glideMs(), easing = "cubic-bezier(.22,.8,.24,1)";
      shown().forEach((tr) => { const y = at.get(tr.dataset.i);
        if (y == null) tr.animate([{ opacity: 0 }, { opacity: 1 }], { duration, easing });
        else { const dy = y - tr.getBoundingClientRect().top; if (Math.abs(dy) > 0.5) tr.animate([{ transform: `translateY(${dy}px)` }, { transform: "none" }], { duration, easing }); } });
      quiet = setTimeout(() => { quiet = 0; if (quietWas == null) delete host.dataset.change; else host.dataset.change = quietWas; }, duration);
    }
    function draw() {
      const C0 = cols(), list = sorted(), N = perN(), pages = Math.max(1, Math.ceil(list.length / N)); st.page = Math.min(st.page, pages - 1); lastTotal = list.length;
      if (!tipChecked) checkTips(C0);
      pageRows = list.slice(st.page * N, st.page * N + N); pageStart = st.page * N;
      // Every column is shown and a sheet wider than its block scrolls sideways. Only with fit: "width" (an author's
      // choice): a phone-width block (under 480 px of room), or a narrow one (under 720 px) where fewer than three
      // columns fit whole even at their narrowest, folds the right-most columns (never the first, nor one the rows are
      // sorted by) into the first cell of every row as "label value" pairs; the first column takes the room the others
      // leave. Any other block then shows whole columns and keeps the rest under Columns; fold: false never folds.
      // (only once the sheet has fitted its real block: a first draw in a box still being laid out never folds, and a
      // fold made under 720 / 480 px holds up to 740 / 500)
      const hostW = Math.floor(host.getBoundingClientRect().width - (host.offsetWidth - host.clientWidth)) || 0;   // never rounded up past the block
      const room0 = hostW - 2 - (wrap.offsetWidth - wrap.clientWidth), wasFold = fold.length > 0;
      fold = [];
      const least = (c, i) => (i && (o.shrink ?? compact()) && !c.r && !c.c ? Math.min(st.W[c.k], Math.max(headMin(c), 96)) : st.W[c.k]);
      // fewer than three columns fit side by side at their narrowest
      const few = () => { let w = 0, n = 0; for (let i = 0; i < C0.length; i++) { w += least(C0[i], i); if (w > room0 + 1) break; n++; } return n < Math.min(3, C0.length); };
      if (fitW && o.fold !== false && fitted && !st.fixed && room0 > 0 && room0 < (wasFold ? 740 : 720) && C0.length > 1 && (room0 < (wasFold ? 500 : 480) || few())) {
        let w = C0.reduce((a, c, i) => a + least(c, i), 0);
        const take = (keep) => { for (let i = C0.length - 1; i > 0 && w > room0 + 1; i--) { if (fold.includes(C0[i]) || keep.has(C0[i].k)) continue; fold.unshift(C0[i]); w -= least(C0[i], i); } };
        take(new Set(st.manual ? [] : st.sort.map((x) => x[0])));
        // once folding, the first column holds the folded pairs: it keeps at least half the room (other sort keys fold too)
        if (fold.length) { w += Math.max(0, Math.round(room0 / 2) - least(C0[0], 0)); take(new Set(st.manual || !st.sort.length ? [] : [st.sort[0][0]])); }
        fold.sort((a, b) => C0.indexOf(a) - C0.indexOf(b));
      }
      let C = fold.length ? C0.filter((c) => !fold.includes(c)) : C0;
      { const room = room0, natW = C.reduce((a, c) => a + st.W[c.k], 0);
        // a sheet wider than its block keeps its numbers (a spreadsheet); one they would push past the block drops them
        rnOn = !fold.length && (o.rowNumbers === true || (o.rowNumbers !== false && (room >= rnBase() + natW || (!(o.shrink ?? compact()) && natW > room)))); }
      const rn = rnW(), av = room0 - rn;
      let Wd = sizeCols(C, av);
      // fit: "width" only: the right-most columns that do not fit whole wait under "Columns +n" (never the first, a
      // column the reader ticked, or, while others can go, a sort key), and the rest widen to the block's edge
      out = [];
      if (fitW && !st.fixed && av > 0) {
        const wide = () => C.reduce((a, c) => a + Wd[c.k], 0) > av + 0.5;
        const keys = new Set(st.manual ? [] : st.sort.map((x) => x[0])), first = st.manual || !st.sort.length ? null : st.sort[0][0];
        for (const spare of [(c) => !keys.has(c.k), (c) => c.k !== first]) {
          for (let i = C.length - 1; i > 0 && wide(); i--) {
            const c = C[i]; if (st.pin.has(c.k) || !spare(c)) continue;
            out.unshift(c); C = C.filter((x) => x !== c); Wd = sizeCols(C, av);
          }
        }
        out.sort((a, b) => C0.indexOf(a) - C0.indexOf(b));
      }
      if (fold.length) { const used = C.reduce((a, c) => a + Wd[c.k], 0); if (av > used) Wd[C[0].k] += Math.floor(av - used); }
      // folding or unfolding changes every row at once: the new rows fade in instead of snapping
      if (tbl.classList.contains("dt-folded") !== fold.length > 0 && fitted && !reduced()) tbl.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, easing: "cubic-bezier(.22,.8,.24,1)" });
      tbl.classList.toggle("compact", compact()); tbl.classList.toggle("full", !compact()); tbl.classList.toggle("norn", !rnOn); tbl.classList.toggle("dt-folded", fold.length > 0);
      tbl.style.width = rn + C.reduce((a, c) => a + Wd[c.k], 0) + "px";
      curC = C; curWd = Wd; curRn = rn;
      colX = [rn]; C.forEach((c) => colX.push(colX[colX.length - 1] + Wd[c.k]));   // left edge of each column, and the table's right edge
      [cA, cB] = colWindow(scrollX0, wrap.clientWidth || host.clientWidth || 800);
      chrome();
      offWas.clear(); renderCols();
      renderBody(true);
      // the key column is never cut: a drawn cell (a logo, a chip) can be wider than its text was measured, so it
      // widens once to its widest drawn cell
      if (!st.fixed && !draw.again && list.length && C[0]) {
        const k0 = C[0].k, need = Math.ceil(Math.max(0, ...$$(`tbody th[data-c="${k0}"]`, tbl).slice(0, 60).map((th) => th.scrollWidth)));
        if (need > Wd[k0] + 1 && need <= 400) { st.W[k0] = need + 1; draw.again = true; try { draw(); } finally { draw.again = false; } return; }
      }
      // no rows: one line in words under the header, never a bare header (o.empty: [en, zh] for what is missing)
      { let none = $(".dt-none", outer); const n0 = body().length;
        if (!list.length) { if (!none) { none = document.createElement("div"); none.className = "dt-none"; none.setAttribute("role", "status"); wrap.after(none); }
          none.textContent = n0 ? say("No rows match the filters", "没有符合筛选的行") : o.empty ? say(o.empty) : say("No rows to show", "没有可显示的行"); }
        else if (none) none.remove(); }
      requestAnimationFrame(() => host.isConnected && DataTable.calmFills(host, "td.sf"));
      cellsOn();
      const pg = $(".js-pg", host);
      if (pg) pg.innerHTML = pagerHTML(list.length, N, st.page);
      // the order line: which order is on, always in words
      const isDef = same(st.sort, defSort), parts = [];
      if (st.manual) parts.push(`<b>${T("Manual order", "手动顺序")}</b> <span class="dt-muted">${T("(rows you dragged)", "（按你拖动的顺序）")}</span> · <button class="dt-lnk js-clm">${T("Clear", "清除")}</button>`);
      else if (!st.sort.length) parts.push(`${T("No sort: rows in their original order", "未排序：保持原始顺序")}${defSort.length ? ` · <button class="dt-lnk js-rs">${T("Back to the default order", "恢复默认顺序")}</button>` : ""}`);
      else if (isDef) parts.push(`${T("Default order", "默认顺序")}: ${o.defaultText ? T(o.defaultText) : sortLabel(defSort)} · <button class="dt-lnk js-cs">${T("Clear", "清除")}</button>`);
      else parts.push(`${T("Sorted by", "排序")}: ${sortLabel(st.sort)} · <button class="dt-lnk js-cs">${T("Clear", "清除")}</button>${defSort.length ? ` · <button class="dt-lnk js-rs">${T("Reset to default", "恢复默认")}</button>` : ""}`);
      // hidden columns are mentioned when they differ from the default set (the Columns button always counts them)
      const defHidden = o.cols.filter((c) => c.hidden).map((c) => c.k).sort();
      if (st.hidden.size && !same([...st.hidden].sort(), defHidden)) parts.push(`${T(`${st.hidden.size} column${st.hidden.size > 1 ? "s" : ""} hidden`, `隐藏了 ${st.hidden.size} 列`)} · <button class="dt-lnk js-colm">${T("Columns", "列设置")}</button>`);
      if (st.tog.size) { const n = body().length - list.length; parts.push(T(`${n} rows hidden by the filter`, `筛选隐藏了 ${n} 行`)); }
      // at rest (the order it opened in, the default columns, no filter) the sheet says nothing: the header arrows show
      // the order. Once the reader changes the order the line speaks, also when they turn the sort back off
      if (!same(st.sort, sort0)) orderSaid = true;
      const quiet = !st.manual && same([...st.hidden].sort(), defHidden) && !st.tog.size && !orderSaid && (isDef || (!st.sort.length && !defSort.length));
      statusEl.innerHTML = quiet ? "" : parts.join(`<span class="dt-sep"></span>`);
      edges();
    }
    // the widths columns C take in a room of av px
    function sizeCols(C, av) {
      const nat = C.reduce((a, c) => a + st.W[c.k], 0), Wd = {}; C.forEach((c) => (Wd[c.k] = st.W[c.k]));
      // extra width goes to text columns whose values are cut, up to what their longest value needs (≤ 320 px);
      // numbers and tags keep their width (with o.fill the table then stops at its cap)
      if (!st.fixed && av > nat) {
        let extra = o.fill ? Math.min(av - nat, Math.max(0, nat * (o.fill - 1))) : av - nat;
        let grow = C.filter((c) => !c.r && !c.c && !c.nogrow && (NEED[c.k] || 0) > Wd[c.k]);
        while (extra >= 1 && grow.length) {
          const share = extra / grow.length;
          grow.forEach((c) => { const add = Math.min(share, NEED[c.k] - Wd[c.k]); Wd[c.k] += add; extra -= add; });
          grow = grow.filter((c) => NEED[c.k] - Wd[c.k] >= 1);
        }
        // what is left (no fill cap): wrapped columns open toward one line (LINE, so rows get shorter), then the text
        // columns share the rest, so the sheet reaches its block's right edge instead of leaving a band beside it
        if (!o.fill) {
          let open = C.filter((c) => !c.nogrow && (LINE[c.k] || 0) > Wd[c.k]);
          while (extra >= 1 && open.length) {
            const share = extra / open.length;
            open.forEach((c) => { const add = Math.min(share, LINE[c.k] - Wd[c.k]); Wd[c.k] += add; extra -= add; });
            open = open.filter((c) => LINE[c.k] - Wd[c.k] >= 1);
          }
          const text = C.filter((c) => !c.r && !c.c && !c.nogrow && !c.tags), sum = text.reduce((a, c) => a + Wd[c.k], 0);
          if (extra >= 1 && sum) text.forEach((c) => (Wd[c.k] += extra * Wd[c.k] / sum));
        }
        C.forEach((c) => (Wd[c.k] = Math.floor(Wd[c.k])));
      }
      // a table wider than its block: text columns (not the first, not numbers or centred tags) give up width first,
      // down to max(header, 96 px), and ellipsize; numbers keep theirs. Widths the reader set by hand are kept.
      if ((o.shrink ?? compact()) && !st.fixed && av > 0 && nat > av) {   // full sheets fit whole columns instead (see draw)
        const sh = C.slice(1).filter((c) => !c.r && !c.c), room = (c) => Math.max(0, Wd[c.k] - Math.max(headMin(c), 96));
        let deficit = nat - av; const total = sh.reduce((a, c) => a + room(c), 0);
        if (total > 0) sh.forEach((c) => { const cut = Math.min(room(c), Math.round(deficit * room(c) / total)); Wd[c.k] -= cut; });
      }
      return Wd;
    }

    // Fit: the block decides how many rows and columns show (see the note at the top of the file)
    let boxEl = null, lastArea = null, lastW = -1, lastLeft = 0, view = {};
    // the edge hints sit in a frame that hugs the scroll area, so CSS keeps them in place with no writes per frame
    const frame = $(".dt-frame", host);
    if (o.more === "fade") frame.insertAdjacentHTML("beforeend", `<i class="dt-fade b"></i><i class="dt-fade r"></i>`);
    if (o.more === "chip") frame.insertAdjacentHTML("beforeend", `<button type="button" class="dt-more b js-mb"></button><button type="button" class="dt-more r js-mr"></button>`);
    // Live resize. While the block is being resized the sheet follows every frame: the scroll area takes the new
    // height at once, rows that cross the edge are added or removed (row elements are kept and reused), new ones
    // fade in, and the pager and the "showing" counts update. Every size comes from the observer entry and from
    // what the last fit measured (L), so a frame does no layout reads. Rows of different heights (wrapped cells,
    // rows resized by hand) cannot be counted that way: those sheets keep their layout during the drag, cropped at
    // the block's edge, and are fitted on release. So does any drag whose frames fall well behind (slow machine).
    let frozen = false, L = null, live = null;
    // a frozen sheet is cropped at whole rows and whole columns, from edges measured once as the drag begins; it keeps
    // the width the last fit drew (the box may already be laid out at the new size, even a 1 px window mid-capture)
    let edgesAt = null, drawnW = 0;
    const freeze = () => { if (frozen || lastArea == null) return; frozen = true;
      const o0 = outer.getBoundingClientRect(), w0 = wrap.getBoundingClientRect(), ww = Math.max(wrap.offsetWidth, drawnW);
      edgesAt = { w: ww, top: ($("thead", tbl).getBoundingClientRect().bottom - o0.top) || 0,
        rows: $$("tbody tr:not(.dt-vpad)", tbl).map((tr) => tr.getBoundingClientRect().bottom - o0.top).filter((y) => y <= lastArea + 0.5),
        cols: $$("thead tr.dt-hd th.dt-sort", tbl).map((th) => th.getBoundingClientRect().right - w0.left).filter((x) => x <= ww - (wrap.offsetWidth - wrap.clientWidth) + 1) };
      wrap.style.width = ww + "px"; wrap.style.maxWidth = "none"; outer.style.overflow = "clip"; };
    const cropAt = (dh, dw) => {
      const h = Math.max(60, Math.min(lastArea, lastArea + dh)); let y = edgesAt.top; for (const b of edgesAt.rows) { if (b <= h + 0.5) y = b; else break; }
      outer.style.height = Math.max(Math.min(h, edgesAt.top + 30), y) + "px";
      const vw = edgesAt.w + dw, last = edgesAt.cols[edgesAt.cols.length - 1] || 0; let x = 0; for (const r of edgesAt.cols) { if (r <= vw + 1) x = r; else break; }
      const clip = fitW && x < last ? `inset(0 ${Math.max(0, Math.round(edgesAt.w - x))}px 0 0)` : ""; if (wrap.style.clipPath !== clip) wrap.style.clipPath = clip; };
    const tplRow = document.createElement("template");
    function liveFrame(dh, dw) {
      // the crop only ever cuts the old drawing shorter (growing it would feed back into a block that follows its content)
      if (!live || live.slow) { if (frozen && lastArea != null && edgesAt) cropAt(dh, dw); return; }
      if (BlockFit.behind()) { live.slow = true; freeze(); return; }
      if (dh > Math.max(2000, innerHeight * 2)) { live.slow = true; freeze(); return; }   // runaway: the block follows the sheet after all
      const room = Math.max(L.hh + L.rh + L.tot + L.sb, L.room + dh), body = room - L.hh - L.tot - L.sb, tb = $("tbody", tbl);
      let shownRows;
      if (L.per === "fit") {
        const n = Math.max(1, Math.floor(body / L.rh)), want = Math.max(0, Math.min(L.total - pageStart, n));   // whole rows only, as at rest
        const before = tb.querySelector("tr.dt-total");
        while (live.trs.length > want) { const tr = live.trs.pop(); live.pool.set(+tr.dataset.n, tr); tr.remove(); }
        while (live.trs.length < want) {
          const k = live.trs.length; let tr = live.pool.get(k);
          if (!tr) { tplRow.innerHTML = rowHTML(sorted()[pageStart + k], k); tr = tplRow.content.firstElementChild; }
          tr.classList.add("dt-in"); tb.insertBefore(tr, before); live.trs.push(tr);
        }
        const h = L.total - pageStart > n ? room + "px" : ""; if (wrap.style.height !== h) wrap.style.height = h;
        if (n !== live.n) { live.n = n; const pg = $(".js-pg", host); if (pg) pg.innerHTML = pagerHTML(L.total, n, Math.floor(pageStart / n)); }
        shownRows = Math.min(n, L.total - pageStart);
      } else {
        const h = L.need > room + 0.5 ? room + "px" : L.capped ? L.need + "px" : ""; if (wrap.style.height !== h) wrap.style.height = h;
        if (virtual()) renderBody(false, Math.min(room, L.need) - L.hh - L.tot - L.sb);
        shownRows = Math.max(0, Math.min(L.page, Math.floor((Math.min(room, L.need) - L.hh - L.tot - L.sb) / L.rh)));
      }
      // columns wholly in view at the new width, from the widths the last fit drew
      const ww = Math.min(L.tableW, L.hostW + dw - L.sbV); let c = 0; for (const x of L.cum) { if (x <= ww + 1) c++; else break; }
      // a sheet that fitted whole columns shows none cut while it narrows: the column crossing the edge stays out until release
      if (L.wholeW) { const clip = c < L.cum.length ? `inset(0 ${Math.max(0, Math.round(L.wrapW + dw - (c ? L.cum[c - 1] : 0)))}px 0 0)` : ""; if (wrap.style.clipPath !== clip) wrap.style.clipPath = clip; }
      if (ensureCols(scrollX0, ww) && live) live.trs = $$("tbody tr:not(.dt-total):not(.dt-vpad)", tbl), live.pool.clear();
      if (shownRows !== view.rows || c !== view.cols) {
        view = Object.assign({}, view, { rows: shownRows, cols: c, pages: L.per === "fit" ? Math.max(1, Math.ceil(L.total / (live.n || 1))) : view.pages, page: L.per === "fit" ? Math.floor(pageStart / (live.n || 1)) + 1 : view.page });
        host.fitView = view; sizeLine(); host.dispatchEvent(new CustomEvent("dt-view", { detail: view }));
      }
    }
    // nothing is hidden silently, and a sheet that shows everything says nothing: only what is out of view is counted
    // ("6 of 30 rows in view", "4 of 9 columns in view", "10 more under Columns"); a pager counts its own pages
    const sizeEl = $(".dt-size", host);
    function sizeLine() {
      const all = cols().length, nr = lastTotal, f = (n) => n.toLocaleString("en-US"), w = waiting(), parts = [];
      const vr = view.rows != null && view.rows < nr && !(view.pages > 1) ? view.rows : null;
      if (vr != null) parts.push(t(`${f(vr)} of ${f(nr)} rows in view`, `可见 ${f(vr)} / ${f(nr)} 行`));
      if (view.cols != null && view.cols + fold.length + w < all) parts.push(t(`${view.cols} of ${all} columns in view`, `可见 ${view.cols} / ${all} 列`));
      if (fold.length) parts.push(t(`${fold.length} folded into each row`, `${fold.length} 列折进每一行`));
      if (w) parts.push(t(`${w} more under Columns`, `另有 ${w} 列在“列设置”里`));
      const txt = parts.join(" · ");
      if (sizeEl.textContent !== txt) sizeEl.textContent = txt;
    }
    const watcher = BlockFit.watch(host, () => fit(), (dh, dw) => liveFrame(dh, dw), () => {
      if (frozen || live || lastArea == null) return;
      // the block is checked once as the resize begins: a layout that flips (a side block wrapping below) can turn
      // it into one that follows its content, and a live resize must not feed back into it
      const m = BlockFit.measure(host, wrap, { fitTo: o.fitTo });
      if (m.visible && m.box !== boxEl) { boxEl = m.box; watcher.mark(boxEl); L = null; }
      if (!L || !L.ok) { freeze(); return; }
      live = { trs: $$("tbody tr:not(.dt-total):not(.dt-vpad)", tbl), pool: new Map(), n: L.per === "fit" ? fitN : 0, slow: false };
      if (L.per === "fit" && virtual()) live = null;   // a Fit page is never long enough to be virtual; keep it simple if it is
    });
    const thaw = () => {
      if (live) { if (L && L.per === "fit" && live.n) { fitN = live.n; st.page = Math.floor(pageStart / fitN); } live = null; lastW = -1; }   // redrawn whole on release
      wrap.style.clipPath = "";
      if (!frozen) return; frozen = false; wrap.style.width = ""; wrap.style.maxWidth = ""; outer.style.overflow = ""; outer.style.height = ""; };
    function fit() {
      if (!host.isConnected) return;
      thaw();
      host.classList.toggle("dt-narrow", host.clientWidth > 0 && host.clientWidth < 480);   // icons only in the toolbar
      const m = BlockFit.measure(host, wrap, { fitTo: o.fitTo });
      if (!m.visible) return;
      boxEl = m.box; watcher.mark(boxEl);
      if (host.clientWidth !== lastW || !fitted) { fitted = true; lastW = host.clientWidth; draw(); }   // widths follow the block
      const name = `DataTable "${o.id || "table"}"`;
      if (m.fixed) BlockFit.warn("fixed:" + key, `${name}: ${m.fixed}, so the sheet keeps that size when the block is resized. Remove the fixed height and let the block give it (flex: 1 in a column, or height: 100%).`);
      const total = sorted().length, per = compact() || o.noPager ? "all" : st.per;
      const odd = cols().some(wrapOf) || Object.keys(rowH).length > 0 || fold.length > 0;   // rows of different heights
      // measure rows at their natural height (never under rowHeight, which they take back below), or a stretched row feeds back
      tbl.style.removeProperty("--dt-rh"); tbl.style.removeProperty("--dt-xp"); if (RH !== 30 && !compact()) tbl.style.setProperty("--dt-rh", RH + "px");
      const realRows = () => $$("tbody tr:not(.dt-total):not(.dt-vpad)", tbl);
      const pageH = () => (virtual() ? pageRows.length * rh : realRows().reduce((a, tr) => a + tr.offsetHeight, 0));   // a virtual page has the same height per row
      const hh = $("thead", tbl).offsetHeight || 30, tot = $("tbody tr.dt-total", tbl)?.offsetHeight || 0, sb = wrap.offsetHeight - wrap.clientHeight;
      const rh = !compact() && !odd ? RH : Math.max(24, Math.min(...realRows().map((tr) => tr.offsetHeight).concat([34])));
      let room;
      // the sheet's own height for its page, capped at 70% of the window
      const want = per === "fit" || per === "all" ? total : +per, cap = Math.round(innerHeight * 0.7);
      const natFull = () => { const shown = realRows(), avg = Math.max(rh, shown.length ? shown.reduce((a, tr) => a + tr.offsetHeight, 0) / shown.length : rh);   // rows that wrap are taller
        return Math.ceil(hh + avg * Math.min(want, total) + tot + sb + 2); };
      const natural = () => Math.min(cap, natFull());
      // beside a shorter neighbour: a sheet whose page fits in 70% of the window grows the row and shows every row; a
      // longer one fills the row's height and pages the rest (the pager and the size line count them)
      if (m.box) room = m.stretched && natFull() <= cap ? Math.max(m.room, natFull()) : m.room;
      else {
        // nothing around the sheet has a height (a page panel sized by its content): the block grows with the sheet,
        // so Fit shows every row up to 70% of the window (or `height`) and pages the rest
        room = o.height || natural();
      }
      // a page-starter panel with no height is this on purpose (templates/page/: sheets size themselves), so no warning there
      if (!m.box && per === "fit" && !o.height && natFull() > cap && !(host.closest && host.closest(".pg-body:not(.pg-fixed)"))) BlockFit.warn("nobox:" + key, `${name}: nothing around the sheet has a set height, so Fit shows the rows that fit in 70% of the window and pages the rest (the pager and the size line say how many). Give the block a height (height: 480px, or flex: 1 inside a column that has one), or pass fitTo.`);
      // a block that scrolls anyway (a panel body) gives the sheet a useful 4 rows at least; any other block 1 row
      room = Math.max(room, hh + rh * (m.scrolls ? Math.min(4, Math.max(1, total)) : 1) + tot + sb);
      const bodyRoom = room - hh - tot - sb;
      let limit = null, rhUse = rh, xpUse = 0;
      // rows folded into stacked records (a phone-width block): a Fit page of one or two records is no list, so every
      // row scrolls inside the block instead of paging ("1 / 30")
      if (per === "fit" && fold.length && total > 1) {
        if (fitN !== total) { fitN = total; draw(); }
        limit = m.box ? room : o.height || cap;
      } else if (per === "fit") {
        const n = Math.max(1, Math.floor(bodyRoom / rh));
        if (n !== fitN) { fitN = n; draw(); }
        if (odd) {   // count the rows that really fit
          let acc = 0, k = 0; for (const tr of realRows()) { acc += tr.offsetHeight; if (acc > bodyRoom + 1) break; k++; }
          if (k < realRows().length) { fitN = Math.max(1, k); draw(); }
        }
        // other content in the sheet's block (a lede or a note inside a panel body) takes rows from Fit without a word
        if (m.box && total > fitN && host.offsetHeight > rh * 2) {
          let other = 0; const add = (s) => { if (s.offsetHeight && getComputedStyle(s).position !== "absolute") other += s.offsetHeight; };
          [...host.children].forEach((s) => { if (!/(^|\s)dt-/.test(s.className) && s.tagName !== "STYLE") add(s); });   // put in the host after the sheet
          for (let e = host; e && e !== m.box && e.parentElement; e = e.parentElement) for (const s of e.parentElement.children) if (s !== e) add(s);
          if (other > rh * 2) BlockFit.warn("share:" + key, `${name}: Fit shows ${fitN} of ${total} rows because ${Math.round(other)} px of other content shares its block (a lede or note inside the panel body). Move it to Page.panel(…, { lede }) or beside the sheet, or give the block more height.`);
        }
        // more rows wait on later pages: rows grow up to 8 px so the last one ends at the block's bottom edge, and
        // every page keeps that height so the pager doesn't jump on the last page
        // (rows of different heights grow alike, by padding, up to the same 8 px)
        if (total > fitN) { if (!odd) rhUse = Math.min(rh + 8, Math.floor(bodyRoom / fitN * 4) / 4);
          else if (!fold.length) { const used = realRows().reduce((a, tr) => a + tr.getBoundingClientRect().height, 0); xpUse = Math.max(0, Math.min(4, Math.floor((bodyRoom - used) / (2 * fitN) * 4) / 4)); }
          limit = room; }
      } else {
        const N = per === "all" ? total : +per, full = Math.min(N, total), shown = virtual() ? pageRows.length : realRows().length;
        const need = hh + tot + sb + pageH() + Math.max(0, full - shown) * rh;
        limit = need > room + 0.5 ? room : total > N ? need : null;   // a page taller than the block scrolls inside it
      }
      // a page that scrolls inside the block ends its view at a row's edge, so no row shows cut before the reader scrolls
      const scrollsIn = limit != null && limit < hh + tot + sb + pageH() - 0.5;
      if (scrollsIn) {
        const px = (e) => (e ? e.getBoundingClientRect().height : 0);
        let acc = px($("thead", tbl)) + px($("tbody tr.dt-total", tbl)) + sb;
        if (virtual()) acc += Math.floor((limit - acc) / rh) * rh;
        else for (const tr of realRows()) { if (acc + px(tr) > limit + 0.5) break; acc += px(tr); }
        limit = Math.max(acc, hh + tot + sb + Math.min(rh, ...realRows().slice(0, 1).map((tr) => tr.offsetHeight)));
      }
      let left = m.box ? room - (limit ?? hh + tot + sb + pageH()) : 0;
      // the block is taller than the page needs. "auto": a block that holds just the sheet hugs it (A); with something
      // beside it the rows grow a little toward the neighbour's height (C); with components above or below the pager
      // simply rides up under the last row (B)
      const tall = left <= 1 ? "none" : o.tall !== "auto" ? o.tall : { alone: "hug", beside: "stretch", stacked: "rise" }[BlockFit.arrangement(host, m.box)];
      // a column that may wrap only makes rows uneven when one of them does: rows that came out even still grow
      const even = !odd || (!fold.length && !Object.keys(rowH).length && realRows().every((tr) => Math.abs(tr.offsetHeight - rh) < 1));
      if (tall === "stretch" && even && !compact() && !scrollsIn) {
        const n = realRows().length || 1, add = Math.min(10, Math.floor(left / n * 4) / 4); rhUse = rh + add; left -= add * n; if (limit != null) limit += add * n;
      }
      if (rhUse !== 30 && !compact() && even) tbl.style.setProperty("--dt-rh", rhUse + "px");
      else if (RH !== 30 && !compact()) tbl.style.setProperty("--dt-rh", RH + "px");
      if (xpUse) for (let k = 0; k < 2 && xpUse > 0; k++) {   // once more from what the rows really took (wrapped cells reflow a little)
        tbl.style.setProperty("--dt-xp", xpUse + "px"); tbl.style.setProperty("--dt-rh", RH + 2 * xpUse + "px");
        const rest = bodyRoom - realRows().reduce((a, tr) => a + tr.getBoundingClientRect().height, 0), step = Math.floor(rest / (2 * realRows().length) * 4) / 4;
        if (rest < -0.5) xpUse = Math.max(0, xpUse - 0.5); else if (step > 0 && xpUse < 4) xpUse = Math.min(4, xpUse + step); else break;
        if (!xpUse) { tbl.style.removeProperty("--dt-xp"); tbl.style.setProperty("--dt-rh", RH + "px"); }
      }
      wrap.style.maxHeight = "none"; wrap.style.height = limit != null ? limit + "px" : "";
      if (frame.style.getPropertyValue("--dt-sb") !== sb + "px") frame.style.setProperty("--dt-sb", sb + "px");   // changes only when a scrollbar comes or goes
      // the block is taller than this page needs: the page may shrink the block ("hug"); otherwise the pager and
      // order line simply sit under the last row
      if (tall === "hug" && m.box && left > 1 && Math.abs(left - lastLeft) > 1) {
        host.dispatchEvent(new CustomEvent("dt-hug", { bubbles: true, cancelable: true, detail: { box: m.box, spare: Math.floor(left), height: Math.ceil(m.box.getBoundingClientRect().height - left) } }));
        BlockFit.prefer(host, m.box, left, "DataTable", o.id);
      }
      lastLeft = left > 1 ? left : 0;
      lastArea = wrap.offsetHeight; drawnW = wrap.offsetWidth; look(true);
      // what a live resize needs, measured once here
      const C = curC, cum = C.map((c, i) => colX[i + 1]);   // right edge of each column
      const fullPage = per === "fit" ? 0 : Math.min(per === "all" ? total : +per, total);
      L = { ok: !odd, per, total, room: m.box ? room : room, hh, tot, sb, rh: rowPx(), page: fullPage, need: hh + tot + sb + (virtual() ? pageRows.length * rowPx() : pageH()) + Math.max(0, fullPage - (virtual() ? pageRows.length : realRows().length)) * rh,
        capped: per !== "fit" && total > (per === "all" ? total : +per), hostW: host.clientWidth, sbV: wrap.offsetWidth - wrap.clientWidth, tableW: tbl.offsetWidth, cum, wrapW: wrap.offsetWidth, wholeW: wrap.scrollWidth <= wrap.clientWidth + 1 };
      if (!m.box) L.ok = false;   // nothing to follow
    }
    // what is shown now: rows and columns wholly inside the scroll area, for readouts and the "more" hints
    let lookRaf = 0;
    function look(force) {
      const wr = wrap.getBoundingClientRect(); if (!wr.width) return;
      const top = wr.top + ($("thead", tbl).offsetHeight || 0), bottom = wr.top + wrap.clientHeight, left = wr.left, right = wr.left + wrap.clientWidth;
      const trs = $$("tbody tr:not(.dt-total):not(.dt-vpad)", tbl), ths = $$("thead tr.dt-hd th.dt-sort", tbl);
      let r = 0, below = 0, c = 0, after = 0, lastN = -1;
      trs.forEach((tr) => { const b = tr.getBoundingClientRect(); if (b.top >= top - 1 && b.bottom <= bottom + 1) { r++; lastN = +tr.dataset.n; } });
      below = Math.max(0, pageRows.length - 1 - (lastN < 0 ? -1 : lastN));
      let lastC = 0; ths.forEach((th) => { const b = th.getBoundingClientRect(); if (b.left >= left - 1 && b.right <= right + 1) { c++; lastC = Math.max(lastC, +th.dataset.ci); } });
      after = Math.max(0, curC.length - 1 - lastC);
      const N = perN(), pages = Math.max(1, Math.ceil(lastTotal / N));
      const next = { rows: r, rowsTotal: lastTotal, cols: c, colsTotal: curC.length + waiting(), page: st.page + 1, pages, per: compact() || o.noPager ? "all" : st.per, fitted: !!boxEl, below, after };
      const x = wrap.scrollLeft, mx = wrap.scrollWidth - wrap.clientWidth, y = wrap.scrollTop, my = wrap.scrollHeight - wrap.clientHeight;
      wrap.classList.toggle("sx", mx > 1); wrap.classList.toggle("sy", my > 1);   // freeze only the way it scrolls
      if (o.more === "fade") { frame.querySelector(".dt-fade.r").classList.toggle("on", mx > 1 && x < mx - 1); frame.querySelector(".dt-fade.b").classList.toggle("on", my > 1 && y < my - 1); }
      if (o.more === "chip") {
        const mb = $(".js-mb", frame), mr = $(".js-mr", frame);
        mb.textContent = t(`+${below} row${below === 1 ? "" : "s"} ↓`, `还有 ${below} 行 ↓`); mb.classList.toggle("on", below > 0);
        mr.textContent = t(`+${after} column${after === 1 ? "" : "s"} →`, `还有 ${after} 列 →`); mr.classList.toggle("on", after > 0);
      }
      if (force || next.rows !== view.rows || next.cols !== view.cols || next.page !== view.page || next.rowsTotal !== view.rowsTotal) { view = next; sizeLine(); host.dispatchEvent(new CustomEvent("dt-view", { detail: view })); }
      else view = next;
      host.fitView = view;
    }
    function edges() { if (!lookRaf) lookRaf = requestAnimationFrame(() => { lookRaf = 0; look(); }); }
    wrap.addEventListener("scroll", edges, { passive: true });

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
          if (to !== cur) flip(list.filter((x) => x !== it), () => (to > cur ? list[to].after(it) : list[to].before(it)), glideMs());
          it.style.transform = ""; const nat = it.getBoundingClientRect().top; it.style.transform = `translateY(${last.clientY - oy - nat}px)`; };
        const mv = (m) => { last = m; if (!raf) raf = requestAnimationFrame(step); };
        const up = () => { removeEventListener("pointermove", mv); removeEventListener("pointerup", up); cancelAnimationFrame(raf); holdSel(false);
          it.classList.remove("lifting"); const ty = parseFloat((it.style.transform.match(/-?[\d.]+/) || [0])[0]); it.style.transform = "";
          if (!reduced() && ty) it.animate([{ transform: `translateY(${ty}px)` }, { transform: "none" }], { duration: glideMs(), easing: "cubic-bezier(.22,.8,.24,1)" });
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
        <div class="dt-row">${defSort.length ? `<button class="btn dt-btn js-rs">${T("Reset to default", "恢复默认")}</button>` : ""}<button class="btn dt-btn ghost js-cs">${T("Clear", "清除")}</button></div>
        ${defSort.length ? `<div class="dt-muted dt-mnote">${T("Default", "默认")}: ${o.defaultText ? T(o.defaultText) : sortLabel(defSort)}</div>` : ""}</div>`, { width: 330 });
      const keys = () => { $(".js-keys", pop).innerHTML = st.sort.length ? st.sort.map(([k, d], n) => `<div class="dt-key" data-k="${k}"><span class="js-dg dt-grip">⠿</span><b>${CIRC[n]}</b><span style="flex:1">${esc(labelOf(k))}</span>
          <button class="btn dt-btn dt-ib ghost js-dir" data-tip="${d > 0 ? T("Ascending · click for descending", "升序 · 点击改为降序") : T("Descending · click for ascending", "降序 · 点击改为升序")}">${d > 0 ? "↑" : "↓"}</button><button class="btn dt-btn dt-ib ghost js-up" ${n ? "" : "disabled"}>▴</button><button class="btn dt-btn dt-ib ghost js-down" ${n < st.sort.length - 1 ? "" : "disabled"}>▾</button><button class="btn dt-btn dt-ib ghost js-rm" data-tip="${T("Remove this key", "删除这个条件")}">${ic("x")}</button></div>`).join("")
          : `<div class="dt-empty">${st.manual ? T("Manual order is on. Add a key to sort instead.", "现在是手动顺序。加一个排序条件，就会改回自动排序。") : T("No sort. Rows keep their original order.", "未排序，行保持原始顺序。")}</div>`;
        $$(".js-add option", pop).forEach((op) => (op.disabled = !!op.value && st.sort.some((x) => x[0] === op.value))); };
      const apply = () => { st.manual = null; st.page = 0; resort(); persist(); keys(); };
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
        <div class="dt-row"><button class="btn dt-btn js-call">${T("Show all", "全部显示")}</button><button class="btn dt-btn ghost js-cdef">${T("Default columns", "默认列")}</button></div></div>`, { width: 300 });
      const list = () => { $(".js-cl", pop).innerHTML = st.order.map((k, n) => `<div class="dt-key${n ? "" : " fixed"}" data-k="${k}">${n ? `<span class="js-dg dt-grip">⠿</span>${ck(esc(labelOf(k)), !st.hidden.has(k) && !out.some((c) => c.k === k), `data-ck="${k}"`)}` : `<span class="dt-grip" style="opacity:.25">⠿</span><b style="flex:1">${esc(labelOf(k))}</b><span class="dt-muted">${T("always shown", "始终显示")}</span>`}</div>`).join(""); };
      // a ticked column shows even when it pushes the sheet past its block (it then scrolls sideways); unticked, it hides
      pop.addEventListener("change", (e) => { const k = e.target.dataset.ck; if (!k) return; if (e.target.checked) { st.hidden.delete(k); st.pin.add(k); } else { st.hidden.add(k); st.pin.delete(k); } draw(); fit(); persist(); list(); });
      pop.addEventListener("click", (e) => { if (e.target.closest(".js-call")) { st.hidden.clear(); st.pin = new Set(st.order); } else if (e.target.closest(".js-cdef")) { st.hidden = new Set(o.cols.filter((c) => c.hidden).map((c) => c.k)); st.order = o.cols.map((c) => c.k); st.pin.clear(); } else return; draw(); fit(); persist(); list(); });
      dragList($(".js-cl", pop), ".dt-key:not(.fixed)", (ks) => { st.order = [st.order[0], ...ks]; draw(); persist(); });
      list(); refit(pop, anchor);
    }
    // a column's own menu (col.menu = { html(), wire(pop, close), width, tip }): e.g. how its cells show
    function cellMenu(anchor, c) {
      const pop = popover(anchor, `<div class="dt-menu">${c.menu.html()}</div>`, { width: c.menu.width || 300 });
      if (c.menu.wire) c.menu.wire(pop, () => (o.closePop ? o.closePop() : closeOwnPop()));
      refit(pop, anchor);
    }
    function scalePop(anchor, c) {
      const pop = popover(anchor, `<div class="dt-menu"><h4>${esc(labelOf(c.k))} · 1–${c.scale.max}</h4>${c.scale.levels.map(([n, nm, d]) => `<div class="dt-lv"><b style="${c.cell ? `background:${c.cell(n)}` : ""}">${n}/${c.scale.max}</b><div><b>${esc(nm)}</b><div class="dt-muted">${esc(d)}</div></div></div>`).join("")}${c.scale.note ? `<div class="dt-muted dt-mnote">${esc(c.scale.note)}</div>` : ""}</div>`, { width: 340 });
      refit(pop, anchor);
    }
    // a cut-off cell shows its text; any other cell opens the whole row (or calls onOpen)
    // one card per record (layout-motion.md §4.3 rule 20): a row that opens (or is touched) drops its hover tip until the
    // pointer leaves it
    const quietTip = (tr) => { if (!tr || tr.dataset.tip == null) return; tip.hide(); tr.dataset.tipOff = tr.dataset.tip; tr.removeAttribute("data-tip");
      tr.addEventListener("pointerleave", () => { if (tr.dataset.tipOff != null) { tr.dataset.tip = tr.dataset.tipOff; delete tr.dataset.tipOff; } }, { once: true }); };
    function inspect(tr, cell) {
      quietTip(tr);
      const r = rows.find((x) => x._i == tr.dataset.i); if (!r || r._total) return;
      const col = cell && cell.classList.contains("trunc") ? byK[cell.dataset.c] : null;
      if (!col && o.onOpen) return o.onOpen(r);
      $$("tr.sel", tbl).forEach((x) => x.classList.remove("sel")); tr.classList.add("sel"); $(".dt-insp", outer)?.remove();
      const bodyH = col ? `<div class="dt-full">${esc(textOf(col, r[col.k], r))}</div>` : `<div class="dt-rec">${cols().map((c) => `<div class="dt-muted">${labOf(c)}</div><div>${cellHTML(c, r[c.k], r)}</div>`).join("")}</div>`;
      const ins = h(`<div class="dt-insp"><div class="dt-row" style="margin:0 0 8px"><b>${esc(textOf(o.cols[0], r[o.cols[0].k], r))}${col ? " · " + esc(labelOf(col.k)) : ""}</b><span style="flex:1"></span><button class="btn dt-btn dt-ib ghost js-icl" data-tip="${T("Close (Esc)", "关闭（Esc）")}">${ic("x")}</button></div>${bodyH}</div>`);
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
      const cp = e.target.closest(".dt-cp"); if (cp) { e.stopPropagation(); navigator.clipboard?.writeText(cp.dataset.full); flash(cp); return; }
      if (e.target.closest(".js-mb")) { wrap.scrollBy({ top: wrap.clientHeight * 0.8, behavior: reduced() ? "auto" : "smooth" }); return; }
      if (e.target.closest(".js-mr")) { wrap.scrollBy({ left: wrap.clientWidth * 0.8, behavior: reduced() ? "auto" : "smooth" }); return; }
      if (e.target.closest(".js-np")) { st.page++; draw(); return; }
      const per = e.target.closest(".js-per button"); if (per) { st.per = per.dataset.v === "all" || per.dataset.v === "fit" ? per.dataset.v : +per.dataset.v; st.page = 0; draw(); fit(); persist(); return; }
      if (e.target.closest(".js-sortm")) return sortMenu(e.target.closest(".js-sortm"));
      if (e.target.closest(".js-colm")) return colMenu(e.target.closest(".js-colm"));
      if (e.target.closest(".js-dl")) { download(); return; }
      if (e.target.closest(".js-icl")) { closeInsp(); return; }
      if (e.target.closest(".js-clm")) { st.manual = null; resort(); persist(); return; }
      if (e.target.closest(".js-cs")) { st.sort = []; st.manual = null; resort(); persist(); return; }
      if (e.target.closest(".js-rs")) { st.sort = defSort.map((x) => x.slice()); st.manual = null; resort(); persist(); return; }
      const sc = e.target.closest(".js-scale"); if (sc) { e.stopPropagation(); return scalePop(sc, byK[sc.dataset.k]); }
      const cm = e.target.closest(".js-cmenu"); if (cm) { e.stopPropagation(); return cellMenu(cm, byK[cm.dataset.k]); }
      const th = e.target.closest("thead th.dt-sort");
      if (th && !e.target.closest(".dt-cg")) {
        if (dragged) { dragged = false; return; }
        const k = th.dataset.k; if (byK[k].nosort) return;
        const n = st.sort.findIndex((x) => x[0] === k);
        // ascending → descending → off; shift adds or cycles one key without touching the others
        if (e.shiftKey) { if (n < 0) st.sort.push([k, 1]); else if (st.sort[n][1] > 0) st.sort[n][1] = -1; else st.sort.splice(n, 1); }
        else if (n >= 0 && st.sort.length === 1 && !st.manual) { if (st.sort[0][1] > 0) st.sort[0][1] = -1; else st.sort = []; }
        else st.sort = [[k, 1]];
        st.manual = null; st.page = 0; resort(); persist(); return;
      }
      const cell = e.target.closest("tbody td, tbody th");
      if (cell && !e.target.closest(".dt-rg, .js-rg, a, button") && !cell.classList.contains("dt-rn")) inspect(cell.closest("tr"), cell);
    });
    // headers take the keyboard too: Tab reaches each, its explanation shows beside it, Enter or Space sorts (Shift adds a key)
    const headOf = (e) => e.target.closest && e.target.closest("thead tr.dt-hd th.dt-sort");
    tbl.addEventListener("keydown", (e) => { const th = headOf(e); if (!th || e.target !== th || (e.key !== "Enter" && e.key !== " ")) return; e.preventDefault();
      const k = th.dataset.k; th.dispatchEvent(new MouseEvent("click", { bubbles: true, shiftKey: e.shiftKey }));
      const again = $(`thead tr.dt-hd th.dt-sort[data-k="${CSS.escape(k)}"]`, tbl); if (again && again !== document.activeElement) again.focus({ preventScroll: true }); });
    tbl.addEventListener("focusin", (e) => { const th = headOf(e); if (!th || !th.matches(":focus-visible") || !th.dataset.tip) return; const r = th.getBoundingClientRect(); tip.show(th.dataset.tip, { clientX: r.left, clientY: r.bottom - 8 }, tbl); });
    tbl.addEventListener("focusout", (e) => { if (headOf(e)) tip.hide(); });
    host.addEventListener("change", (e) => { const k = e.target.dataset.tg; if (k == null) return; e.target.checked ? st.tog.add(+k) : st.tog.delete(+k); st.page = 0; draw(); fit(); });
    // own tooltips when the page brings none
    if (!o.showTip) {
      host.addEventListener("mouseover", (e) => { const el = e.target.closest("[data-tip]"); if (el && host.contains(el)) tip.show(el.dataset.tip, e, host); else tip.hide(); });
      host.addEventListener("mouseleave", () => tip.hide());
    }
    tbl.addEventListener("pointerdown", (e) => {
      if (e.pointerType === "touch") quietTip(e.target.closest("tbody tr[data-tip]"));
      const g = e.target.closest(".dt-cg, .dt-rg, .js-rg");
      const th = !g && e.target.closest("thead tr.dt-hd th.dt-sort");
      if (th && !e.target.closest(".js-scale, .js-cmenu")) return headDrag(e, th);
      if (!g) return;
      e.preventDefault(); e.stopPropagation(); holdSel(true); tip.hide();
      if (g.classList.contains("js-rg")) return rowDrag(e, g.closest("tr"));
      const x0 = e.clientX, y0 = e.clientY; let last = e, raf = 0;
      g.classList.add("drag");
      if (g.classList.contains("dt-cg")) {
        // a stretched table: take the widths as they look now, so the edge starts under the pointer
        { cols().forEach((c) => (st.W[c.k] = Math.round(curWd[c.k] ?? st.W[c.k]))); st.fixed = true; }
        const k = g.dataset.k, w0 = st.W[k], colEl = $(`col[data-k="${k}"]`, tbl);
        // the table is as wide as its columns as drawn, so the dragged edge stays under the pointer (a wider table
        // would share the surplus among every column and the edge would jump)
        const base = $$("col", tbl).reduce((a, ce) => a + (ce === colEl ? 0 : parseFloat(ce.style.width) || ce.getBoundingClientRect().width), 0);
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
        const vk = cols().map((c) => c.k).slice(1);
        let best = null; hs.forEach((hd) => { const r = hd.getBoundingClientRect(), n = vk.indexOf(hd.dataset.k); [[r.left, n], [r.right, n + 1]].forEach(([x, at]) => { const d = Math.abs(last.clientX - x); if (!best || d < best.d) best = { d, x, at }; }); });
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
      const ids = sorted().map((r) => r._i), off = pageStart + vStart;
      const trs = $$("tbody tr", tbl).filter((x) => !x.classList.contains("dt-total") && !x.classList.contains("dt-vpad"));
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

    draw(); requestAnimationFrame(() => fit());
    if (o.onLang) o.onLang(() => { if (host.isConnected) { draw(); fit(); } });   // text in the other language may need other widths and heights
    return {
      el: host, draw, fit, csv, download,
      get view() { return Object.assign({}, view); },
      shownRows() { return $$("tbody tr", tbl).map((tr) => (tr.classList.contains("dt-vpad") ? null : rows.find((r) => r._i == tr.dataset.i) || null)); },   // the row behind each <tr>, in order (null for spacers)
      get state() { return { sort: st.sort.map((x) => x.slice()), order: st.order.slice(), hidden: [...st.hidden], manual: st.manual ? st.manual.slice() : null, per: st.per, widths: { ...st.W } }; },
      setRows(next) { rows = next.map((r, i) => (r._i == null ? Object.assign(r, { _i: i }) : r)); st.manual = null; decideWrap(); draw(); fit(); },
      destroy() { watcher.stop(); themeObs.disconnect(); removeEventListener("keydown", onKey); if (wrap.__cells) wrap.__cells.destroy(); host.innerHTML = ""; },
    };
  }
  // tall: "hug" for a block the page can size: the block glides to the height its sheet's page needs (and back
  // there when a reader drags it taller). Returns a function that stops it.
  DataTable.hug = (block) => {
    const on = (e) => {
      if (!block.contains(e.target)) return;
      const cs = getComputedStyle(block), from = parseFloat(cs.height), to = Math.max(0, from - e.detail.spare);
      e.preventDefault();
      if (Math.abs(from - to) < 1) return;
      if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
        block.style.transition = "height .42s cubic-bezier(.22,.8,.24,1)";
        setTimeout(() => (block.style.transition = ""), 460);   // drags after this follow the pointer 1:1 again
      }
      block.style.height = to + "px";
    };
    block.addEventListener("dt-hug", on);
    return () => block.removeEventListener("dt-hug", on);
  };
  // Mount from a dataviews shape (notes/dataviews-shapes.md): the envelope { shape, rows, roles, measure, labels? }.
  // Any shape with rows becomes a table, one column per field: the item first, numbers right-aligned and formatted,
  // arrays as tags, a 0–1 measure with the score fill. Options are passed on to DataTable.
  // The score fill for a cell: cell: (v) => DataTable.scoreFill(v). A number on [lo, hi] (default 0–1) runs from a pale
  // mint (0 is still a value, never an empty-looking cell) to a light bright pastel; dark: deep calm tiles of the same
  // hue. `better: "down"` flips it; `mid` (e.g. 0.5) makes it diverging (rose below, mint above). A state word —
  // "error" / "missing", "not judged" / "pending" / "not run", anything else such as "none" — gets a soft wash; show
  // the word in the cell (fmt), the table gives it the ink of its ground. null / "" leaves the cell on the paper.
  DataTable.scoreFill = (v, opt = {}) => {
    if (v == null || v === "") return "";
    if (typeof v === "string" && Number.isNaN(+v)) { const k = v.toLowerCase().replace(/[\s_-]+/g, "");
      return /error|fail|crash|missing/.test(k) ? "var(--dt-state-error)" : /notjudged|pending|wait|notrun|queued|unscored/.test(k) ? "var(--dt-state-wait)" : "var(--dt-state-none)"; }
    const lo = opt.lo ?? 0, hi = opt.hi ?? 1; let s = Math.max(0, Math.min(1, (+v - lo) / (hi - lo || 1)));
    if (opt.better === "down") s = 1 - s;
    if (opt.mid == null) return `color-mix(in oklch, var(--dt-score-hi) ${(s * 100).toFixed(1)}%, var(--dt-score-lo))`;
    const m = Math.max(0.01, Math.min(0.99, (opt.mid - lo) / (hi - lo || 1))), x = s >= m ? (s - m) / (1 - m) : -(m - s) / m, k = Math.pow(Math.abs(x), 0.85);
    if (k < 0.02) return "var(--dt-score-mid)";
    const h = x > 0 ? "" : "n"; return `color-mix(in oklch, var(--dt-score-${h}hi) ${(k * 100).toFixed(1)}%, var(--dt-score-${h}lo))`;
  };
  // Area cap: pale fills still shout when they cover a slab of the window. Once the score fills of one sheet or matrix
  // (cells matching sel) cover more than 10% of the window, its ramp steps down (.dt-calm in table.css: the strongest
  // fill stays near the paper, light L >= .9, dark L <= .44); under 8% it steps back. Returns the share covered.
  DataTable.calmFills = (host, sel) => {
    let a = 0; host.querySelectorAll(sel).forEach((e) => { const r = e.getBoundingClientRect(); a += r.width * r.height; });
    const share = a / Math.max(1, innerWidth * innerHeight), on = host.classList.contains("dt-calm");
    if (!on && share > 0.1) host.classList.add("dt-calm"); else if (on && share < 0.08) host.classList.remove("dt-calm");
    return share;
  };
  const fillOf = (s) => DataTable.scoreFill(s, { mid: 0.5 });
  DataTable.fromShape = (host, data, opts = {}) => {
    const t = opts.t || ((en) => en), rows = (data.rows || []).map((r) => Object.assign({}, r)), roles = data.roles || {};
    const lab = (f) => { const l = (data.labels || {})[f] || (data.fields || {})[f]; return l == null ? f : typeof l === "object" ? () => t(l.en || l.label || f, l.zh) : l; };
    const seen = []; rows.slice(0, 200).forEach((r) => Object.keys(r).forEach((k) => { if (!seen.includes(k) && k[0] !== "_") seen.push(k); }));
    const first = [roles.item, roles.label, roles.id, roles.title].filter((k) => k && seen.includes(k));
    const F = [...new Set(first.concat(seen))];
    const num = (f) => { const v = rows.slice(0, 200).map((r) => r[f]).filter((x) => x != null && x !== ""); return v.length > 0 && v.every((x) => typeof x === "number"); };
    const m = data.measure || {}, dom = m.domain, pct = m.format && m.format.percent;
    const cols = F.map((f, i) => {
      if (rows.some((r) => Array.isArray(r[f]))) return { k: f, label: lab(f), tags: true };
      if (num(f)) { const val = f === roles.value || (Array.isArray(roles.fields) && roles.fields.includes(f)), score = val && dom && dom[0] === 0 && dom[1] === 1;
        const fmt = (v) => (v == null ? "" : val && pct ? (v * 100).toFixed(0) + "%" : Number.isInteger(v) ? v.toLocaleString("en-US") : v.toLocaleString("en-US", { maximumFractionDigits: 3 }));
        return { k: f, label: lab(f), r: true, text: fmt, fmt: (v) => (v == null ? `<span class="dt-na">${t("n/a", "无")}</span>` : fmt(v)), cell: score ? (v) => (v == null ? "" : fillOf(v)) : undefined }; }
      const long = rows.slice(0, 50).some((r) => String(r[f] ?? "").length > 80);
      return { k: f, label: lab(f), mono: i === 0 && /(^|_)(id|run|task|item)$/i.test(f), w: long ? 280 : undefined };
    });
    const title = data.title ? (typeof data.title === "object" ? data.title.en : data.title) : data.shape || "data";
    return DataTable(host, Object.assign({ id: "shape-" + String(title).toLowerCase().replace(/[^\w]+/g, "-").slice(0, 40), name: String(title).replace(/[^\w.-]+/g, "_"), rows, cols, mode: "auto" }, opts));
  };
  // does a table suit this data? (stats from DataShapes.describe: nI items, nF fields …)
  DataTable.fits = (stats = {}) => (stats.nI > 50000 ? { ok: false, why: "More than 50,000 rows: filter or aggregate first; the browser would hold too much." }
    : { ok: true, why: stats.nI > 40 ? "Long tables draw only the rows in view, so sorting and scrolling stay quick." : "A table shows every value exactly." });
  global.DataTable = DataTable;
})(window);
