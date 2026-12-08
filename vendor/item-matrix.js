/* Item matrix: one cell per item, rows by group, colour by the current lens.

     const mx = ItemMatrix(host, {
       items,                         // [{ id, group, ... }]
       groups,                        // optional order: ["A", "B"] or [{ key, label, sub }]
       lenses: [{                     // one entry per question the matrix answers; a switch appears when there are two or more
         key: "score", label: "Score",
         classify: (it) => "hi",      // legend key of an item
         legend: [{ key: "hi", label: "score ≥ .5", fill: "…", x: false }],   // counted; click pins
         fill: (it) => "…",           // optional: per-item colour (default: its legend entry's fill)
         x: (it) => false,            // optional: draw × (only for "unavailable" states)
         value: (it) => it.score,     // optional: Re-order puts high values first
         ramp: "0 → 1",               // optional: show the continuous ramp in the legend
         levels: ["lv0", "lv1", …],   // optional: these legend keys show as a "Less ▢▢▢ More" strip
       }],
       controls: { lens, reorder, shape, size, layout },   // which controls to show (all true by default)
       tip: (it) => "<b>…</b>",       // tooltip html
       onOpen: (it) => {},            // click a cell
       onPin: (key) => {},            // click a legend entry
       storageKey: "mx",              // remember shape / size / layout
       shape: "square",               // square | squircle | circle | leaf | softhex
       pack: "auto",                  // small groups side by side in 2–4 columns; "off", or a fixed number
       t: (en) => en,                 // translate a UI string
     });
     mx.filter((it) => …, key)  // items that fail leave, the rest close up; same key again = no-op      mx.pin(key)      mx.select(id)
     mx.filter(fn, key, { live: true })  // while a control is dragged: at most every 120 ms, cells move at once, no
                                         // legend rebuild; end the gesture with a plain mx.filter(fn, key) (glides)
     mx.pinWhere((it) => …, label)       // pin by any condition (dims the rest); combines with legend pins; null clears
     mx.setLens(key)       mx.render()                                      mx.counts()      mx.destroy()

   Geometry: the column count comes from the width, then the cell (never the gap) stretches so the last column ends
   flush right. Hover grows a cell only into half its gap. Size changes place cells at once; changes of meaning
   (filter, sort, lens, shape) glide. Needs references/tokens.css and item-matrix.css. */
(function (global) {
  const NS = "http://www.w3.org/2000/svg";
  // Every shape: lattice(s, g) → pitch, size and the visible gap; path(w, h) → outline at the origin; box(n) → the
  // shape's own width and height inside an n × n square (icons and legend swatches). A shape stays only if a field
  // of it looks calm at S, M and L.
  const sq = (n) => [n, n];
  const rr = (w, h, r) => `M${r},0H${w - r}Q${w},0 ${w},${r}V${h - r}Q${w},${h} ${w - r},${h}H${r}Q0,${h} 0,${h - r}V${r}Q0,0 ${r},0Z`;
  // round each corner of a polygon: cut a distance d along both edges and join the cuts with a quadratic curve
  const softPoly = (pts, d) => pts.map((v, i) => {
    const p = pts[(i + pts.length - 1) % pts.length], n = pts[(i + 1) % pts.length];
    const cut = (a) => { const dx = a[0] - v[0], dy = a[1] - v[1], l = Math.hypot(dx, dy), k = Math.min(0.5, d / l); return [v[0] + dx * k, v[1] + dy * k]; };
    const a = cut(p), b = cut(n);
    return `${i ? "L" : "M"}${a[0].toFixed(2)},${a[1].toFixed(2)}Q${v[0].toFixed(2)},${v[1].toFixed(2)} ${b[0].toFixed(2)},${b[1].toFixed(2)}`;
  }).join("") + "Z";
  const SHAPES = {
    square: { label: "Rounded square", box: sq,
      lattice: (s, g) => ({ dx: s + g, dy: s + g, stagger: 0, w: s, h: s, gap: g }),
      path: (w, h) => rr(w, h, Math.round(w * 0.24 * 2) / 2) },
    squircle: { label: "Squircle", box: sq,
      lattice: (s, g) => ({ dx: s + g, dy: s + g, stagger: 0, w: s, h: s, gap: g }),
      path: (w, h) => { const k = 0.09; return `M${w / 2},0C${w * (1 - k)},0 ${w},${h * k} ${w},${h / 2}S${w * (1 - k)},${h} ${w / 2},${h}S0,${h * (1 - k)} 0,${h / 2}S${w * k},0 ${w / 2},0Z`; } },
    circle: { label: "Circle", box: sq,
      // circles read smaller than squares of the same width: grow them ~6% into the gap
      lattice: (s, g) => { const d = Math.min(s + g * 0.5, s * 1.06); return { dx: s + g, dy: s + g, stagger: 0, w: d, h: d, gap: s + g - d }; },
      path: (w) => { const r = w / 2; return `M${r},0A${r},${r} 0 1 1 ${r - 0.01},0Z`; } },
    leaf: { label: "Leaf", box: sq,
      // two opposite corners fully round, the other two lightly round; it reads a little smaller, so grow it ~4%
      lattice: (s, g) => { const d = Math.min(s + g * 0.3, s * 1.04); return { dx: s + g, dy: s + g, stagger: 0, w: d, h: d, gap: s + g - d }; },
      path: (w, h) => { const R = w * 0.5, r = w * 0.18;
        return `M${R},0H${w - r}Q${w},0 ${w},${r}V${h - R}A${R},${R} 0 0 1 ${w - R},${h}H${r}Q0,${h} 0,${h - r}V${R}A${R},${R} 0 0 1 ${R},0Z`; } },
    hex: { label: "Hexagon", box: sq, mixOnly: true,
      // flat top and bottom, points left and right: a full-cell hexagon, still clearly a hexagon at 10 px
      lattice: (s, g) => ({ dx: s + g, dy: s + g, stagger: 0, w: s, h: s, gap: g }),
      path: (w, h) => softPoly([[w * 0.25, 0], [w * 0.75, 0], [w, h / 2], [w * 0.75, h], [w * 0.25, h], [0, h / 2]], w * 0.12) },
    softhex: { label: "Soft hexagon", box: (n) => [n / 1.1547, n],
      // pointy-top honeycomb, odd rows offset half a pitch; flat sides face each other with the square's gap;
      // rounded corners take some area, so the hexagon is ~10% wider than the square cell
      lattice: (s, g) => { const w = s * 1.1, h = w * 1.1547; return { dx: w + g, dy: h * 0.75 + g * 0.866, stagger: (w + g) / 2, w, h, gap: g }; },
      path: (w, h) => softPoly([[w / 2, 0], [w, h / 4], [w, h * 3 / 4], [w / 2, h], [0, h * 3 / 4], [0, h / 4]], (h / 2) * 0.26) },
  };
  // shapes that stay distinct cell by cell when a field drives shape (4-D). All are drawn on the square lattice, so
  // the field stays even; the hexagon is flat-top at the full cell width (the honeycomb softhex reads as a circle at
  // 10–12 px when it is squeezed into one square cell). Most distinct first; a field with more values than shapes
  // keeps MIX.length - 1 named values and puts the rest in "other".
  const MIX = ["square", "circle", "leaf", "hex"];
  // old saved choices
  const ALIAS = { hexagon: "softhex", diamond: "square", tri: "hex", triangle: "hex" };
  // a shape drawn inside an n × n square, centred (shape picker icons, legend swatches)
  const inBox = (key, n, pad = 0) => { const sh = SHAPES[key], [w, h] = sh.box(n - pad * 2); return `<path transform="translate(${((n - w) / 2).toFixed(2)} ${((n - h) / 2).toFixed(2)})" d="${sh.path(w, h)}"`; };
  const SIZES = { S: 10, M: 12, L: 16 };
  const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  let tipEl = null;
  const ownTip = {
    show(html, e) { if (!tipEl) { tipEl = document.createElement("div"); tipEl.className = "imx-tip"; document.body.appendChild(tipEl); }
      tipEl.innerHTML = html; tipEl.classList.add("on");
      tipEl.style.left = Math.min(e.clientX + 12, innerWidth - tipEl.offsetWidth - 8) + "px"; tipEl.style.top = Math.min(e.clientY + 14, innerHeight - tipEl.offsetHeight - 8) + "px"; },
    hide() { tipEl && tipEl.classList.remove("on"); },
  };

  function seg(el, opts, cur, onPick) {
    el.classList.add("imx-seg");
    el.innerHTML = `<span class="thumb"></span>` + opts.map(([k, html, title]) => `<button type="button" data-k="${esc(k)}" title="${esc(title || "")}" aria-pressed="${k === cur}">${html}</button>`).join("");
    const thumb = el.querySelector(".thumb");
    const place = () => { const b = el.querySelector('[aria-pressed="true"]'); if (!b || !b.offsetWidth) return; thumb.style.width = b.offsetWidth + "px"; thumb.style.transform = `translateX(${b.offsetLeft}px)`; };
    el.addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return;
      el.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b)); place(); onPick(b.dataset.k); });
    requestAnimationFrame(place); new ResizeObserver(place).observe(el);
    return { set(k) { el.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x.dataset.k === k)); place(); } };
  }

  function ItemMatrix(host, opt) {
    const o = Object.assign({ controls: {}, t: (s) => s, tip: null, onOpen: null, onPin: null, storageKey: null }, opt);
    const C = Object.assign({ lens: true, reorder: true, shape: true, size: true, layout: true }, o.controls);
    const t = o.t, mem = (k, d) => { try { return (o.storageKey && localStorage.getItem(o.storageKey + "." + k)) || d; } catch (e) { return d; } };
    const save = (k, v) => { try { o.storageKey && localStorage.setItem(o.storageKey + "." + k, v); } catch (e) { /* private mode */ } };
    const lenses = o.lenses || [o.lens];
    const shape0 = ((k) => ALIAS[k] || k)(mem("shape", o.shape || "square"));
    const st = { lens: o.lensKey || lenses[0].key, shape: SHAPES[shape0] ? shape0 : "square", pack: o.pack || "auto", packK: 1,
      size: SIZES[mem("size", o.size)] ? mem("size", o.size || "M") : "M", layout: mem("layout", o.layout || "fill"), sorted: false, pin: null, keep: null, sel: null };
    const groups = (o.groups || [...new Set(o.items.map((it) => it.group))]).map((g) => (typeof g === "string" ? { key: g, label: g } : g));
    const lens = () => lenses.find((l) => l.key === st.lens) || lenses[0];
    // 4-D: a discrete field can drive shape. shapeBy: one field or a list { key, label, of(it), values: [{ key, label, shape? }] }
    const shapeFields = o.shapeBy ? (Array.isArray(o.shapeBy) ? o.shapeBy : [o.shapeBy]) : [];
    const savedMap = (() => { try { return JSON.parse(mem("shapemap", "{}")); } catch (e) { return {}; } })();
    st.shapeBy = shapeFields.find((f) => f.key === mem("shapeby", o.shapeByDefault ?? (shapeFields[0] && shapeFields[0].key))) ? mem("shapeby", o.shapeByDefault ?? shapeFields[0].key) : "";
    st.spin = null;
    const OTHER = MIX[MIX.length - 1], named = (f) => (f.values.length > MIX.length ? MIX.length - 1 : MIX.length);
    const sfield = () => shapeFields.find((f) => f.key === st.shapeBy) || null;
    // value → shape: saved remap, then the field's own choice, then the next free shape; past 5 values, "other"
    const shapeOfVal = (f, vk) => { const m = savedMap[f.key] || {}; if (m[vk]) return m[vk];
      const i = f.values.findIndex((v) => v.key === vk); if (i < 0 || i >= named(f)) return OTHER;
      return f.values[i].shape || MIX[i]; };
    const valOf = (it) => { const f = sfield(); if (!f) return null; const v = f.of(it), i = f.values.findIndex((x) => x.key === v); return i >= 0 && i < named(f) ? v : "__other"; };
    const cellShape = (it) => { const f = sfield(); if (!f) return st.shape; const v = valOf(it); return v === "__other" ? OTHER : shapeOfVal(f, v); };
    const tip = o.showTip ? { show: o.showTip, hide: o.hideTip } : ownTip;

    host.classList.add("imx");
    host.innerHTML = `<div class="imx-bar">${C.lens && lenses.length > 1 ? `<span class="js-lens"></span>` : ""}<span class="imx-sp"></span>
        ${C.reorder ? `<button type="button" class="imx-btn js-re" aria-pressed="false" title="${esc(t("Sort each row, highest first; press again for the original order"))}">${esc(t("Re-order"))}</button>` : ""}
        ${shapeFields.length ? `<span class="imx-sb"><span class="imx-sbl">${esc(t("Shape"))}</span><span class="js-sby"></span></span>` : ""}${C.shape ? `<span class="js-shape"></span>` : ""}${C.size ? `<span class="js-size"></span>` : ""}${C.layout ? `<span class="js-lay"></span>` : ""}</div>
      <div class="imx-legend"></div><div class="imx-grid"></div>`;
    const bar = host.querySelector(".imx-bar"), lg = host.querySelector(".imx-legend"), grid = host.querySelector(".imx-grid");
    if (!bar.querySelector("span:not(.imx-sp), button")) bar.remove();
    host.classList.toggle("imx-4d", !!st.shapeBy);

    // rows and cells are built once; renders move and recolour them
    const nodes = new Map(), rows = new Map();
    grid.innerHTML = groups.map((g, gi) => `<div class="lab" data-g="${gi}" title="${esc(g.label)}">${g.badge ? `<span class="imx-badge">${g.badge}</span>` : ""}<span class="lt">${esc(g.label)}</span>${g.sub ? `<small>${esc(g.sub)}</small>` : ""}</div><div class="grp" data-g="${gi}"><svg></svg></div><div class="cnt" data-g="${gi}"></div>`).join("");
    groups.forEach((g, gi) => {
      const grp = grid.querySelector(`.grp[data-g="${gi}"]`), svg = grp.firstElementChild;
      const items = o.items.filter((it) => it.group === g.key);
      rows.set(gi, { grp, svg, lab: grp.previousElementSibling, cnt: grp.nextElementSibling, items, g });
      items.forEach((it) => { const el = document.createElementNS(NS, "g"); el.setAttribute("class", "cell out"); el.dataset.id = it.id;
        el.innerHTML = `<path class="s"/><path class="x" style="display:none"/>`; svg.appendChild(el); nodes.set(it.id, { el, it, gi, s: el.firstChild, x: el.lastChild }); });
    });

    /* ---- geometry ---- */
    // honeycomb (stagger): rows alternate n and n − 1 cells, the short rows set in half a pitch, so the long rows touch
    // both edges and the short rows sit symmetrically between them
    const blockWidth = (L, cols, tick) => (cols - 1) * L.dx + Math.floor((cols - 1) / 5) * (tick || 0) + L.w;
    const fitCols = (W, L0) => Math.max(1, Math.floor((W - L0.w) / L0.dx) + 1);
    // Packing: when even the largest group would fill less than about half of one full-width row, put groups side by
    // side in 2–4 columns, each with its own label | cells | count. K is the largest count where every group still
    // fits in at most two rows of its column with at least 6 cells per row. Labels and counts get one width for all
    // columns, so every column has the same cell area and the same cell size.
    const GUTTER = 28, COLGAP = 16;
    function split(u, k) {
      const n = u.length; let best = null;
      const rec = (start, left, acc) => {
        if (left === 1) { const parts = [...acc, [...Array(n - start).keys()].map((x) => x + start)], h = parts.map((g) => g.reduce((a, i) => a + u[i], 0)), m = Math.max(...h), sp = m - Math.min(...h);
          if (!best || m < best.m || (m === best.m && sp < best.sp)) best = { m, sp, parts }; return; }
        for (let e = start + 1; e <= n - left + 1; e++) rec(e, left - 1, [...acc, [...Array(e - start).keys()].map((x) => x + start)]);
      };
      rec(0, Math.min(k, n), []); return best.parts;
    }
    function packLayout() {
      const fill = st.layout === "fill";
      const labs = [...rows.values()].map((R) => R.lab), cnts = [...rows.values()].map((R) => R.cnt);
      const labW = Math.min(200, Math.ceil(Math.max(0, ...labs.map((x) => x.scrollWidth - (x.classList.contains("col0") || !grid.classList.contains("packed") ? 0 : 12))))), cntW = Math.ceil(Math.max(24, ...cnts.map((x) => x.scrollWidth)));
      let K = 1, plan = null;
      if (fill && st.pack !== "off" && rows.size > 1) {
        const s = SIZES[st.size], g = Math.max(2, Math.round(s * 0.18)), L0 = SHAPES[sfield() ? "square" : st.shape].lattice(s, g);
        const big = Math.max(...[...rows.values()].map((R) => R.items.length)), area = (k) => (grid.clientWidth - (k - 1) * GUTTER) / k - labW - cntW - 2 * COLGAP;
        // Groups are laid out column by column (reading order runs down, then across) and split so the columns come
        // out as even as possible, counted in rows of cells. Among the column counts that fit, take the one that leaves
        // the least of the block's cell area empty (short last rows and rows missing under a shorter column); within
        // 3 points, more columns.
        const vis = (R) => (st.keep ? R.items.filter(st.keep).length : R.items.length);
        const units = (k) => { const c = Math.min(fitCols(area(k), L0), Math.max(1, big)); return [...rows.values()].map((R) => Math.max(1, Math.ceil(vis(R) / c))); };
        if (st.pack === "auto" ? big < fitCols(area(1), L0) * 0.5 : true) {
          let best = null;
          for (const k of [2, 3, 4]) { if (k > rows.size) continue; const c = fitCols(area(k), L0); if (c < 6 || Math.ceil(big / c) > 2) continue;
            // score = share of the block's cell area left empty: short last rows plus empty rows under shorter columns
            const u = units(k), cut = split(u, k), hs = cut.map((g) => g.reduce((a, i) => a + u[i], 0)), cc = Math.max(Math.min(c, big), c / 1.6);   // cells stretch at most 1.6×
            const used = [...rows.values()].reduce((a, R) => a + vis(R), 0), empty = 1 - used / (k * Math.max(...hs) * cc);
            if (!best || empty < best.empty - 0.03 || (empty <= best.empty + 0.03 && k > best.k)) best = { k, empty, cut, u }; }
          if (best) { K = best.k; plan = best; }
        }
        if (typeof st.pack === "number") { K = Math.min(st.pack, rows.size); const u = units(K); plan = { k: K, u, cut: split(u, K) }; }
      }
      st.packK = K;
      st.mosaic = !fill ? mosaicPlan() : null;
      grid.classList.toggle("mosaic", !!st.mosaic);
      if (!st.mosaic) for (const R of rows.values()) for (const el of [R.lab, R.grp, R.cnt]) { el.style.transform = ""; el.style.width = ""; el.style.maxWidth = ""; }
      grid.style.height = st.mosaic ? st.mosaic.H + "px" : "";
      // place every group: column c, starting row r, spanning its own number of cell rows
      const list = [...rows.values()];
      list.forEach((R) => { for (const el of [R.lab, R.grp, R.cnt]) { el.style.gridColumn = ""; el.style.gridRow = ""; } });
      // a shorter column spreads its groups over the full height (spare rows go to its largest groups), so the
      // block ends level at the bottom instead of leaving an empty slot under one column
      const H = K > 1 && plan ? Math.max(...plan.cut.map((g) => g.reduce((a2, i) => a2 + plan.u[i], 0))) : 0;
      const span = {};
      // (blocks of 5 keep each group at its own height: their columns are round blocks, not one even field)
      if (K > 1 && plan) plan.cut.forEach((col) => { col.forEach((i) => (span[i] = plan.u[i])); let spare = st.layout === "fill" ? H - col.reduce((a2, i) => a2 + plan.u[i], 0) : 0;
        const byBig = col.slice().sort((x, y) => list[y].items.length - list[x].items.length); for (let q = 0; spare > 0; q++, spare--) span[byBig[q % byBig.length]]++; });
      if (K > 1 && plan) plan.cut.forEach((col, c) => { let r = 1; col.forEach((i) => { const R = list[i], u = span[i];
        [R.lab, R.grp, R.cnt].forEach((el, j) => { el.style.gridColumn = String((st.layout === "fill" ? 3 : 4) * c + j + 1); el.style.gridRow = `${r} / span ${u}`; }); r += u; }); });
      grid.classList.toggle("packed", K > 1);
      // the 28px gutter = 16px column gap + 12px of the next label's own track, so no label loses width to it
      grid.style.gridTemplateColumns = K <= 1 ? "" : Array.from({ length: K }, (_, k) => `${labW + (k ? 12 : 0)}px minmax(0, 1fr) ${cntW}px`).join(" ");
      grid.style.setProperty("--pack", K);
      for (const R of rows.values()) R.lab.classList.toggle("col0", K === 1 || R.lab.style.gridColumn === "1" || R.lab.style.gridColumn === "1 / auto");
    }
    // Blocks of 5: a mosaic of stacks. Each group is a stack 5 cells wide (10 or 15 for big groups), its label and
    // count above it. Stacks are laid in reading order on shelves; a shelf ends flush right (the spare width becomes
    // equal gutters), and its stacks may differ in height. For each target height h (in rows) every stack takes the
    // narrowest round width that keeps it within h rows; a linear partition then cuts the groups into shelves with the
    // least empty area (shelf height × block width − cells, label lines included). The best h wins; groups go
    // largest-first only if that saves more than 10% and the reader has not re-ordered.
    const HEAD = 20, SHELF = 16, GMIN = 18;
    function mosaicPlan() {
      const W = grid.clientWidth; if (!W) return null;
      const s = SIZES[st.size], g = Math.max(2, Math.round(s * 0.18)), L = SHAPES[sfield() ? "square" : st.shape].lattice(s, g), tick = L.stagger ? 0 : Math.max(2, Math.round(g * 1.2));
      const list = [...rows.entries()], vis = (R) => (st.keep ? R.items.filter(st.keep).length : R.items.length), n = list.map(([, R]) => vis(R));
      const rowsOf = (k, c) => (k ? position(k - 1, { L, cols: c, tick }).rows : 0), hOf = (k, c) => { const r = rowsOf(k, c); return r ? (r - 1) * L.dy + L.h : 0; };
      let wMax = 1; while (blockWidth(L, wMax + 1, tick) <= W) wMax++;
      const cap5 = wMax >= 5 ? wMax - (wMax % 5) : wMax, big = Math.max(1, ...n);
      const step = Math.min(5, cap5), area = L.dx * L.dy, gOK = 3 * L.dx;
      // gutters wider than 3 cell pitches read as holes: they count once more as empty area
      const shelfCost = (sw, k, hmax) => { const gap = k > 1 ? (W - sw) / (k - 1) : 0; return W * (hmax + HEAD + SHELF) + Math.max(0, gap - gOK) * (k - 1) * hmax; };
      const solve = (order, h, capW) => {
        const ws = order.map((i) => Math.min(capW, step * Math.max(1, Math.ceil(n[i] / (step * h))))), pw = ws.map((c) => blockWidth(L, c, tick)), ph = order.map((i, j) => hOf(n[i], ws[j]));
        const m = order.length, best = new Array(m + 1).fill(Infinity), cut = new Array(m + 1).fill(0); best[0] = 0;
        for (let i = 1; i <= m; i++) { let wsum = 0, hmax = 0;
          for (let j = i - 1, sw = 0; j >= 0; j--) { wsum += pw[j] + (j < i - 1 ? GMIN : 0); sw += pw[j]; if (wsum > W && j < i - 1) break; hmax = Math.max(hmax, ph[j]);
            const c = best[j] + shelfCost(sw, i - j, hmax); if (c < best[i]) { best[i] = c; cut[i] = j; } } }
        const shelves = []; for (let i = m; i > 0; i = cut[i]) shelves.unshift([cut[i], i]);
        const used = order.reduce((a, i) => a + n[i] * area, 0);
        return { score: best[m] - used, ws, pw, ph, shelves, order, h };
      };
      // stacks are 5 wide; big groups may take 10 or 15, and up to 30 only when that closes holes by more than 10%
      const run1 = (order, capW) => { let b = null; const h0 = Math.max(1, Math.ceil(big / capW)), h1 = Math.max(h0, Math.ceil(big / step));
        for (let h = h0; h <= h1; h++) { const r = solve(order, h, capW); if (!b || r.score < b.score - 1e-6 || (Math.abs(r.score - b.score) < 1e-6 && h > b.h)) b = r; } return b; };
      const run = (order) => { let b = null;
        for (const c of [15, 20, 25, 30]) { const capW = Math.min(cap5, c); if (b && capW <= b.cap) break; const r = run1(order, capW); r.cap = capW; if (!b || r.score < b.score * 0.9) b = r; }
        return b; };
      const idx = list.map((_, i) => i);
      let plan = run(idx);
      if (!st.sorted && list.length > 2) { const alt = run(idx.slice().sort((a, b) => n[b] - n[a] || a - b)); if (alt.score < plan.score * 0.9) plan = alt; }
      // place: every shelf is justified to one width, the widest shelf at gutters of 3 pitches (or the block, if
      // less), so the mosaic is a rectangle; with few items it ends before the right edge instead of opening holes
      const sws = plan.shelves.map(([a, z]) => plan.pw.slice(a, z).reduce((u, v) => u + v, 0));
      const Wc = Math.min(W, Math.max(...plan.shelves.map(([a, z], i) => sws[i] + (z - a - 1) * gOK)));
      const pos = new Map(); let y = 0;
      plan.shelves.forEach(([a, z], si) => { const k = z - a, sw = sws[si], gap = k > 1 ? Math.max(GMIN, (Wc - sw) / (k - 1)) : 0;
        let x = 0, hmax = 0;
        for (let j = a; j < z; j++) { const gi = list[plan.order[j]][0]; pos.set(gi, { x, y, cols: plan.ws[j], w: plan.pw[j], h: plan.ph[j] }); x += plan.pw[j] + gap; hmax = Math.max(hmax, plan.ph[j]); }
        y += HEAD + hmax + SHELF; });
      return { pos, H: Math.max(0, y - SHELF), Wc, L, tick, sig: [W, st.size, st.shape, st.shapeBy, ...[...pos.values()].map((p) => `${p.cols}@${Math.round(p.x)},${p.y}`)].join("|") };
    }
    function geometry() {
      const s = SIZES[st.size], g = Math.max(2, Math.round(s * 0.18)), sh = SHAPES[sfield() ? "square" : st.shape], L0 = sh.lattice(s, g);
      grid.classList.toggle("fill", st.layout === "fill");
      // the space the cells may use. Fill mode: the cell column itself. Blocks of 5: the grid minus label and count
      // (the cell column there is set to the block's own width, so measuring it would shrink the block every render)
      const g0 = grid.querySelector(".grp"), l0 = grid.querySelector(".lab"), c0 = grid.querySelector(".cnt");
      const free = grid.clientWidth - (l0 ? l0.getBoundingClientRect().width : 200) - (c0 ? c0.getBoundingClientRect().width : 40) - 2 * COLGAP;
      const W = Math.max(60, (st.layout === "fill" || st.packK > 1 ? (g0 ? g0.getBoundingClientRect().width : grid.clientWidth - 260) : free) - 0.5);
      let fit = Math.max(st.packK > 1 ? 3 : 5, fitCols(W, L0));
      // packed: the largest group fills its column's first row, the cells stretch to it (up to 1.6×, as everywhere)
      if (st.packK > 1) fit = Math.max(3, Math.min(fit, Math.max(...[...rows.values()].map((R) => R.items.length))));
      if (st.layout === "fill") {
        let lo = s, hi = s * 1.6;
        for (let k = 0; k < 24; k++) { const m = (lo + hi) / 2; if (blockWidth(sh.lattice(m, g), fit, 0) <= W) lo = m; else hi = m; }
        return { s: lo, g, L: sh.lattice(lo, g), cols: fit, tick: 0, W };
      }
      const cols = st.packK > 1 && st.packCols ? st.packCols : [40, 30, 25, 20, 15, 10, 5].find((c) => c <= Math.min(fit, 30)) || 5;
      return { s, g, L: L0, cols, tick: L0.stagger ? 0 : Math.max(2, Math.round(g * 1.2)), W };
    }
    function position(i, G) {
      const { L, cols, tick } = G;
      if (L.stagger) { const pair = 2 * cols - 1, p = Math.floor(i / pair), j = i % pair, odd = j >= cols, col = odd ? j - cols : j, row = p * 2 + (odd ? 1 : 0);
        return { x: col * L.dx + (odd ? L.stagger : 0), y: row * L.dy, rows: row + 1 }; }
      const row = Math.floor(i / cols), col = i % cols;
      return { x: col * L.dx + Math.floor(col / 5) * tick, y: row * L.dy, rows: row + 1 };
    }

    /* ---- colour ---- */
    const entry = (it) => { const L = lens(), k = L.classify(it); return [k, (L.legend || []).find((e) => e.key === k)]; };
    function paint(nd) {
      const L = lens(), [k, e] = entry(nd.it), f = L.fill ? L.fill(nd.it) : e ? e.fill : "var(--napp)", x = L.x ? L.x(nd.it) : !!(e && e.x);
      if (nd.f !== f) { nd.s.style.fill = f; nd.f = f; }
      if (nd.hasX !== x) { nd.x.style.display = x ? "" : "none"; nd.hasX = x; }
      nd.k = k;
    }
    // the outline of shape k in a cell of L.w × L.h. Uniform: the shape fills the cell. 4-D: the shape keeps its own
    // proportions inside the square cell and is shifted to its centre (path coordinates shifted, so the cell's
    // transform stays one translate and hover still scales around the centre)
    // move an absolute path (M L H V C S Q T A Z) by dx, dy: only coordinates move, never arc radii or flags
    const shiftPath = (d, dx, dy) => d.replace(/([MLHVCSQTAZ])([^MLHVCSQTAZ]*)/g, (m0, c, args) => {
      const n = (args.match(/-?\d*\.?\d+(?:e-?\d+)?/g) || []).map(Number); if (!n.length) return c;
      const out = n.map((v, i) => { if (c === "H") return v + dx; if (c === "V") return v + dy;
        if (c === "A") { const j = i % 7; return j === 5 ? v + dx : j === 6 ? v + dy : v; }
        return i % 2 === 0 ? v + dx : v + dy; });
      return c + out.map((v) => +v.toFixed(2)).join(" ");
    });
    const PC = new Map();
    function pathFor(k, L) {
      const id = k + "|" + L.w.toFixed(2) + "|" + L.h.toFixed(2) + "|" + (sfield() ? 1 : 0); if (PC.has(id)) return PC.get(id);
      const sh = SHAPES[k]; let d;
      if (!sfield()) d = sh.path(L.w, L.h);
      else { const n = Math.min(L.w, L.h) * (k === "circle" || k === "hex" ? 1 : 0.98), [bw0, bh0] = sh.box(n), ox = (L.w - bw0) / 2, oy = (L.h - bh0) / 2;
        d = shiftPath(sh.path(bw0, bh0), ox, oy); }
      PC.set(id, d); return d;
    }
    const rankBy = (L) => { const order = (L.legend || []).map((e) => e.key);
      return (a, b) => { const ka = order.indexOf(L.classify(a)), kb = order.indexOf(L.classify(b)), va = L.value ? L.value(a) : null, vb = L.value ? L.value(b) : null;
        if ((va == null) !== (vb == null)) return va == null ? 1 : -1;
        return va != null ? vb - va : ka - kb; }; };

    /* ---- render ---- */
    let firstPaint = true, geoKey = "", hs = "";
    const buckets = new Map();
    const later = (ms, fn) => { const k = Math.round(ms / 32) * 32; if (!buckets.has(k)) { buckets.set(k, []); setTimeout(() => { const fs = buckets.get(k); buckets.delete(k);
      const grown = fs.map((f) => f()); requestAnimationFrame(() => requestAnimationFrame(() => grown.forEach((n) => (n.style.transform = "")))); }, k); } buckets.get(k).push(fn); };
    function outline(nd, d, xd, delay) {
      if (!delay || reduced()) { nd.s.setAttribute("d", d); nd.x.setAttribute("d", xd); return; }
      nd.s.style.transitionDelay = delay + "ms"; nd.s.style.transform = "scale(.2)";
      later(180 + delay, () => { nd.s.setAttribute("d", d); nd.x.setAttribute("d", xd); nd.s.style.transitionDelay = ""; return nd.s; });
    }
    function render(r = {}) {
      if (!grid.clientWidth) return;
      grid.classList.toggle("quick", !!r.live);
      packLayout();
      const G = geometry(), { L } = G;
      const key = [G.cols, L.w, L.h, L.dx, L.dy, st.shape, st.size, st.layout, st.packK, st.shapeBy, st.mosaic ? st.mosaic.sig : ""].join("|");
      if (r.instant && key === geoKey && !firstPaint && !r.force) return;
      const dims = `|${L.w.toFixed(2)}|${L.h.toFixed(2)}|${st.shapeBy}`;
      geoKey = key;
      if ((r.instant || firstPaint) && !r.reshape) { grid.classList.add("snap"); requestAnimationFrame(() => requestAnimationFrame(() => grid.classList.remove("snap"))); }
      grid.style.setProperty("--row-gap", Math.round(G.g * 2.5 + 8) + "px");
      const gap = Math.max(1, L.gap ?? Math.min(L.dx - L.w, L.dy - L.h));
      const h = Math.min(1.14, 1 + (gap * 0.5) / Math.max(L.w, L.h)).toFixed(3); if (h !== hs) { hs = h; grid.style.setProperty("--hover-scale", h); }
      const c = Math.min(L.w, L.h) * 0.22, cx = L.w / 2, cy = L.h / 2;
      const xd = `M${cx - c},${cy - c}L${cx + c},${cy + c}M${cx + c},${cy - c}L${cx - c},${cy + c}`;
      const blockW = blockWidth(L, G.cols, G.tick), Ls = lens();
      let k = 0;
      for (const [gi, R] of rows) {
        const list = R.items.slice(); if (st.sorted) list.sort(rankBy(Ls));
        const M = st.mosaic && st.mosaic.pos.get(gi), GR = M ? { ...G, cols: M.cols } : G, bw = M ? M.w - L.w : blockW;
        let n = 0, nr = 0;
        for (const it of list) {
          const nd = nodes.get(it.id), vis = !st.keep || st.keep(it);
          if (vis) { const p = position(n++, GR); nr = p.rows; const tr = `translate(${p.x}px, ${p.y}px)`; if (nd.tr !== tr) { nd.el.style.transform = tr; nd.tr = tr; } }
          if (nd.out !== !vis) { nd.el.classList.toggle("out", !vis); nd.out = !vis; }
          const shp = cellShape(it), sk = shp + dims;
          if (nd.shape !== sk) { outline(nd, pathFor(shp, L), xd, r.reshape ? Math.min(260, n * 3) : 0); nd.shape = sk; nd.shp = shp; }
          if (firstPaint && vis && !reduced()) nd.s.style.setProperty("--d", Math.min(600, k++ * 2 + gi * 30) + "ms");
        }
        const gh = n ? (nr - 1) * L.dy + L.h : 0;
        R.grp.style.height = gh + "px"; R.grp.style.width = st.layout === "fill" ? "" : M ? M.w + "px" : Math.min(blockW, grid.clientWidth) + "px";
        R.svg.style.width = Math.ceil(bw + L.w) + "px"; R.svg.style.height = gh + "px";
        R.lab.style.opacity = R.cnt.style.opacity = n ? 1 : 0.35;
        // (a stack's head is narrow: there the count is the shown number, and "of N" moves to its tooltip)
        const ct = n === R.items.length || M ? `<b>${n}</b>` : `<b>${n}</b><i> / ${R.items.length}</i>`; if (M) R.cnt.title = n === R.items.length ? "" : `${n} / ${R.items.length}`;
        if (R.ct !== ct) { R.cnt.innerHTML = ct; R.ct = ct; R.cw = 0; }
        if (M) { // the stack's head: label left, ellipsized to the stack, count right
          if (!R.cw) R.cw = Math.ceil(R.cnt.scrollWidth);
          const tl = `translate(${M.x}px, ${M.y}px)`, tg = `translate(${M.x}px, ${M.y + HEAD}px)`, tc = `translate(${M.x + M.w - R.cw}px, ${M.y}px)`;
          if (R.lab.style.transform !== tl) R.lab.style.transform = tl; if (R.grp.style.transform !== tg) R.grp.style.transform = tg; if (R.cnt.style.transform !== tc) R.cnt.style.transform = tc;
          const mw = Math.max(0, M.w - R.cw - 6); R.lab.style.maxWidth = mw + "px";
          // a badged name that does not fit shows the badge alone (the name stays in the title)
          if (R.g.badge) { if (!R.nw) { R.lab.classList.remove("bonly"); R.lab.style.maxWidth = "none"; R.nw = R.lab.scrollWidth; R.lab.style.maxWidth = mw + "px"; } R.lab.classList.toggle("bonly", R.nw > mw); } }
        else R.lab.classList.remove("bonly");
      }
      if (firstPaint) { grid.classList.add("bloom"); setTimeout(() => grid.classList.remove("bloom"), 1300); }
      if (r.live) { firstPaint = false; return; }   // mid-gesture: colours, legend and pins are unchanged
      nodes.forEach(paint); legend(); applyPin(); applySel();
      // label and count columns size to their text; if that moved the cell column, lay out once more
      const g0 = grid.querySelector(".grp");
      if (g0 && !r.again && !st.mosaic && Math.abs(Math.max(60, g0.clientWidth - 1) - G.W) > 1) { firstPaint = false; return render({ instant: true, again: true, force: true }); }
      firstPaint = false;
    }

    /* ---- legend ---- */
    function counts() { const c = {}; nodes.forEach((nd) => { if (nd.out) return; c[nd.k] = (c[nd.k] || 0) + 1; }); return c; }
    function legend() {
      const L = lens(), c = counts(), d = inBox(sfield() ? "square" : st.shape, 12);
      const sw = (e) => `<svg viewBox="0 0 12 12">${d} fill="${e.fill}"/>${e.x ? '<path d="M3.4 3.4l5.2 5.2M8.6 3.4 3.4 8.6" stroke="var(--na-x)" stroke-width="1.4" stroke-linecap="round"/>' : ""}</svg>`;
      const lv = new Set(L.levels || []), ents = L.legend || [];
      const lvHtml = L.levels ? `<span class="imx-lv" title="${esc(t("Levels"))}">${esc(t(L.levelsLabel ? L.levelsLabel[0] : "Less"))}${ents.filter((e) => lv.has(e.key)).map((e) => `<button type="button" class="imx-lvc" data-k="${esc(e.key)}" title="${esc(t(e.label))}: ${c[e.key] || 0}">${sw(e)}</button>`).join("")}${esc(t(L.levelsLabel ? L.levelsLabel[1] : "More"))}</span>` : "";
      const f = sfield();
      let shapeKey = "";
      if (f) { const sc = {}; nodes.forEach((nd) => { if (nd.out) return; const v = valOf(nd.it); sc[v] = (sc[v] || 0) + 1; });
        const vals = f.values.slice(0, named(f)).concat(f.values.length > MIX.length ? [{ key: "__other", label: t("Other") }] : []);
        shapeKey = `<span class="imx-shk"><span class="imx-shl">${esc(t("Shape"))} · ${esc(t(f.label))}</span>${vals.map((v) => { const k = v.key === "__other" ? OTHER : shapeOfVal(f, v.key);
          return `<button type="button" class="imx-le imx-sh" data-s="${esc(v.key)}" title="${esc(t("Click to pin; double-click to change its shape"))}"><svg viewBox="0 0 12 12">${inBox(k, 12, 0.5)} fill="var(--accent-pastel)"/></svg>${esc(t(v.label))} <b>${sc[v.key] || 0}</b></button>`; }).join("")}</span>`; }
      lg.innerHTML = `<span class="imx-ck">${ents.filter((e) => !lv.has(e.key)).map((e, i) => `${i === 0 && lvHtml ? lvHtml : ""}<button type="button" class="imx-le" data-k="${esc(e.key)}">${sw(e)}${esc(t(e.label))} <b>${c[e.key] || 0}</b></button>`).join("") +
        (ents.every((e) => lv.has(e.key)) ? lvHtml : "") + (L.ramp ? `<span class="imx-ramp-w"><span class="imx-ramp"></span>${esc(L.ramp)}</span>` : "")}</span>${shapeKey}`;
    }
    function applyPin() {
      nodes.forEach((nd) => { const dim = (!!st.pin && nd.k !== st.pin) || (!!st.spin && valOf(nd.it) !== st.spin) || (!!st.where && !st.where.fn(nd.it)); if (nd.dim !== dim) { nd.el.classList.toggle("dim", dim); nd.dim = dim; } });
      const ck = lg.querySelector(".imx-ck"), sk = lg.querySelector(".imx-shk");
      if (ck) ck.classList.toggle("pinned", !!st.pin); if (sk) sk.classList.toggle("pinned", !!st.spin);
      const wc = lg.querySelector(".imx-where"); if (wc) wc.remove();
      if (st.where && st.where.label) lg.insertAdjacentHTML("afterbegin", `<button type="button" class="imx-le imx-where on" title="${esc(t("Show every item again"))}">${esc(st.where.label)}<span aria-hidden="true">×</span></button>`);
      lg.querySelectorAll("[data-k]").forEach((e) => e.classList.toggle("on", e.dataset.k === st.pin));
      lg.querySelectorAll("[data-s]").forEach((e) => e.classList.toggle("on", e.dataset.s === st.spin));
    }
    function applySel() { nodes.forEach((nd) => { const s = nd.it.id === st.sel; if (nd.sel !== s) { nd.el.classList.toggle("sel", s); nd.sel = s; } }); }
    lg.addEventListener("click", (e) => {
      if (e.target.closest(".imx-where")) { api.pinWhere(null); o.onPinWhere && o.onPinWhere(null); return; }
      const sb = e.target.closest("[data-s]"); if (sb) { st.spin = st.spin === sb.dataset.s ? null : sb.dataset.s; applyPin(); return; }
      const b = e.target.closest("[data-k]"); if (!b) return; api.pin(st.pin === b.dataset.k ? null : b.dataset.k); o.onPin && o.onPin(st.pin); });
    // double-click a shape key entry: a small picker remaps that value's shape (saved)
    lg.addEventListener("dblclick", (e) => {
      const sb = e.target.closest("[data-s]"); if (!sb || sb.dataset.s === "__other") return; e.preventDefault();
      const f = sfield(); const pop = document.createElement("div"); pop.className = "imx-pick";
      pop.innerHTML = MIX.map((k) => `<button type="button" data-shape="${k}" title="${esc(t(SHAPES[k].label))}" class="${shapeOfVal(f, sb.dataset.s) === k ? "on" : ""}"><svg viewBox="0 0 14 14">${inBox(k, 14, 0.8)} fill="var(--accent-pastel)"/></svg></button>`).join("");
      document.body.append(pop); const r = sb.getBoundingClientRect(); pop.style.left = Math.min(r.left, innerWidth - 220) + "px"; pop.style.top = r.bottom + 6 + "px";
      const off = (ev) => { if (!pop.contains(ev.target)) { pop.remove(); document.removeEventListener("pointerdown", off, true); } };
      setTimeout(() => document.addEventListener("pointerdown", off, true));
      pop.onclick = (ev) => { const b2 = ev.target.closest("[data-shape]"); if (!b2) return; (savedMap[f.key] ||= {})[sb.dataset.s] = b2.dataset.shape; save("shapemap", JSON.stringify(savedMap)); PC.clear(); pop.remove(); render({ reshape: true, force: true }); };
    });

    /* ---- controls ---- */
    const segs = {};
    if (bar.isConnected) {
      buildControls();
    }
    // labels go through o.t every time they are drawn, so relabel() after a language switch is enough
    function buildControls() {
      if (host.querySelector(".js-lens")) segs.lens = seg(host.querySelector(".js-lens"), lenses.map((l) => [l.key, esc(t(l.label)), ""]), st.lens, (k) => api.setLens(k));
      if (host.querySelector(".js-shape")) segs.shape = seg(host.querySelector(".js-shape"), Object.entries(SHAPES).filter(([, v]) => !v.mixOnly).map(([k, v]) => [k, `<svg viewBox="0 0 12 12">${inBox(k, 12, 0.6)}/></svg>`, t(v.label)]), st.shape, (k) => { st.shape = k; save("shape", k); render({ reshape: true }); });
      if (host.querySelector(".js-sby")) segs.sby = seg(host.querySelector(".js-sby"), [["", esc(t("Uniform")), t("One shape for every cell (pick it on the right)")]].concat(shapeFields.map((f) => [f.key, esc(t(f.label)), t("Each value of this field gets its own shape")])), st.shapeBy, (k) => { st.shapeBy = k; st.spin = null; save("shapeby", k); host.classList.toggle("imx-4d", !!k); render({ reshape: true, force: true }); });
      if (host.querySelector(".js-size")) segs.size = seg(host.querySelector(".js-size"), Object.keys(SIZES).map((k) => [k, k, t("Cell size") + " " + k]), st.size, (k) => { st.size = k; save("size", k); render({ reshape: true }); });
      if (host.querySelector(".js-lay")) segs.layout = seg(host.querySelector(".js-lay"), [["fill", esc(t("Fill width")), t("One even field across the block")], ["count", esc(t("Blocks of 5")), t("Round column counts with a wider gap every 5")]], st.layout, (k) => { st.layout = k; save("layout", k); render(); });
    }
    {
      const re = host.querySelector(".js-re"); if (re) re.onclick = () => { st.sorted = !st.sorted; re.setAttribute("aria-pressed", st.sorted); render(); };
    }

    /* ---- hover, click ---- */
    let hot = null;
    const setHot = (gi) => { if (hot === gi) return; if (hot != null) { const R = rows.get(hot); [R.lab, R.grp, R.cnt].forEach((x) => x.classList.remove("hot")); } hot = gi; if (gi != null) { const R = rows.get(gi); [R.lab, R.grp, R.cnt].forEach((x) => x.classList.add("hot")); } };
    grid.addEventListener("mousemove", (e) => { const c = e.target.closest(".cell"); if (!c) { tip.hide(); setHot(null); return; } const nd = nodes.get(c.dataset.id); setHot(nd.gi); if (o.tip) { const f = sfield(), v = f ? f.values.find((x) => x.key === f.of(nd.it)) : null; tip.show(o.tip(nd.it) + (f ? `<div class="imx-tsh">${esc(t(f.label))}: <b>${esc(v ? t(v.label) : String(f.of(nd.it)))}</b></div>` : ""), e); } });
    grid.addEventListener("mouseleave", () => { tip.hide(); setHot(null); });
    grid.addEventListener("click", (e) => { const c = e.target.closest(".cell"); if (!c || c.classList.contains("out")) return; const nd = nodes.get(c.dataset.id); api.select(nd.it.id); o.onOpen && o.onOpen(nd.it); });

    // size changes: while the size keeps changing (a rail or panel being dragged, a window resize) the old layout
    // stays, cropped at its own edge; once the size has been still for 140ms the cells take their new places at once
    let rt = 0, lastW = -1;
    const ro = new ResizeObserver(() => {
      const w = grid.clientWidth; if (w === lastW) return; const first = lastW <= 0; lastW = w;
      if (first) { render({ instant: true }); return; }
      grid.classList.add("live"); clearTimeout(rt);
      rt = setTimeout(() => { grid.classList.remove("live"); render({ instant: true }); }, 140);
    });
    ro.observe(grid);

    let liveT = 0, liveAt = 0, liveDirty = false;
    const api = {
      el: host, render: () => render({ force: true }), counts,
      filter(fn, key, opt = {}) {
        clearTimeout(liveT); liveT = 0;
        if (key !== undefined && key === st.keepKey) { if (!opt.live && liveDirty) { liveDirty = false; render({ force: true }); } return; }
        st.keepKey = key; st.keep = fn || null;
        if (!opt.live) { liveDirty = false; render({ force: true }); return; }
        // live: at most one layout every 120 ms; the last call of a burst is drawn when its turn comes
        liveDirty = true; const wait = 120 - (performance.now() - liveAt);
        const go = () => { liveT = 0; liveAt = performance.now(); render({ force: true, live: true }); };
        if (wait <= 0) go(); else liveT = setTimeout(go, wait);
      },
      pinWhere(fn, label) { st.where = fn ? { fn, label: label || "" } : null; applyPin(); },
      pin(k) { st.pin = k || null; applyPin(); },
      select(id) { st.sel = id || null; applySel(); },
      setPack(p) { st.pack = p; render({ force: true }); },
      relabel() {
        const re = host.querySelector(".js-re"); if (re) { re.textContent = t("Re-order"); re.title = t("Sort each row, highest first; press again for the original order"); }
        const sbl = host.querySelector(".imx-sbl"); if (sbl) sbl.textContent = t("Shape");
        buildControls(); legend(); applyPin();
        for (const R of rows.values()) { const lab = R.lab; lab.title = t(R.g.label); const lt = lab.querySelector(".lt"); if (lt) lt.textContent = t(R.g.label); R.nw = 0; }
      },
      setLens(k) { st.lens = k; segs.lens && segs.lens.set(k); nodes.forEach(paint); legend(); if (st.sorted) render({ force: true }); applyPin(); },
      get state() { return { ...st }; },
      destroy() { ro.disconnect(); clearTimeout(rt); clearTimeout(liveT); host.innerHTML = ""; },
    };
    requestAnimationFrame(() => render({ force: true }));
    return api;
  }
  ItemMatrix.SHAPES = SHAPES; ItemMatrix.SIZES = SIZES; ItemMatrix.shapeIcon = (k, n = 12) => `<svg viewBox="0 0 ${n} ${n}">${inBox(k, n, n * 0.05)}/></svg>`;
  global.ItemMatrix = ItemMatrix;
})(window);
