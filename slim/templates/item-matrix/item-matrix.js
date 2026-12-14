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
         value: (it) => it.score,     // optional: Order · Highest first puts high values first
         ramp: "0 → 1",               // optional: show the continuous ramp in the legend
         levels: ["lv0", "lv1", …],   // optional: these legend keys show as a "Less ▢▢▢ More" strip
       }],
       controls: { lens, reorder, shape, shapeBy, size, layout },   // all on by default (the Arrange bar's set); false hides one
       tip: (it) => "<b>…</b>",       // tooltip html, shown in the chart card (Charts.tip) when charts-core.js is
                                      // loaded, else in showTip / hideTip, else the matrix's own; card: false skips Charts.tip
       onOpen: (it) => {},            // click a cell
       onPin: (key) => {},            // click a legend entry
       onBlockN: (n) => {},           // the reader picked another n for Blocks of n
       storageKey: "mx",              // remember shape / size / layout / n
       shape: "square",               // square | squircle | circle | leaf | softhex
       pack: "auto",                  // small groups side by side in 2–4 columns; "off", or a fixed number
       layout: "fill",                // fill | count (Blocks of n)
       blockN: 7,                     // optional: the n of Blocks of n (2–30); default: recommended from the items
       t: (en) => en,                 // translate a UI string
     });
     mx.filter((it) => …, key)  // items that fail leave, the rest close up; same key again = no-op      mx.pin(key)      mx.select(id)
     mx.filter(fn, key, { live: true })  // while a control is dragged: at most every 120 ms, cells move at once, no
                                         // legend rebuild; end the gesture with a plain mx.filter(fn, key) (glides)
     mx.pinWhere((it) => …, label)       // pin by any condition (dims the rest); combines with legend pins; null clears
     mx.setLens(key)       mx.render()                                      mx.counts()      mx.destroy()
     mx.arrange({ order, colour, shape, size, layout, blockN })   driven by a shared Arrange bar (templates/controls/arrange.js)
     mx.state.blockN  mx.state.blockRec   the n drawn, and the items' own { n, why }
     ItemMatrix.recommendBlock(items)     7 for weekdays or daily dates, 12 for months or dozens, else 5 (10 for big groups)
     ItemMatrix.planBlocks(spec) · blockPos(i, G) · blockWidth(L, cols, tick, n) · pickN(anchor, { n, rec, t, onPick })
                                          the Blocks of n mosaic and its n menu, for other views (the nebula, the Arrange bar)

   The control bar is the Arrange kit's look and keyboard map when arrange.js is loaded (O order, K colour,
   H shape, 1 / 2 / 3 size, B layout while the pointer is over the matrix): Colour by (the lenses) on the left;
   Order (Original order · Highest first · A to Z) · Shape · Size · Layout (Fill width · Blocks of n, an arrow beside
   it for n: 5 6 7 8 10 12 or any 2–30, the recommended one marked) on the right; under 420 px one Arrange toggle.
   The reader's n is saved with the matrix; until they pick one, the author's blockN, else the recommendation.

   Geometry: the column count comes from the width, then the cell (never the gap) stretches so the last column ends
   flush right. Hover grows a cell only into half its gap. Size changes place cells at once; changes of meaning
   (filter, sort, lens, shape) glide at Change.DUR, Fill width ↔ Blocks of n (or a new n) in 520 ms. Needs references/tokens.css
   and item-matrix.css. */
(function (global) {
  // the house chevron when the icon set is loaded; a drawn one otherwise
  const chev = () => (global.Icons && global.Icons.bare && global.Icons.bare("chev-down")) || '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 6l4 4 4-4"/></svg>';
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
  const NS = "http://www.w3.org/2000/svg";
  // Every shape: lattice(s, g) → pitch, size and the visible gap; path(w, h) → outline at the origin; box(n) → the
  // shape's own width and height inside an n × n square (icons and legend swatches). A shape stays only if a field
  // of it looks calm at S, M and L.
  const sq = (n) => [n, n];
  // the shared cell corner (tokens.css "cells", the same as SlimCells.r): 16% of the side, 2–4 px
  let cellTk = null;
  const cellR = (w, h) => { if (!cellTk) { const cs = getComputedStyle(document.documentElement), n = (k, d) => { const v = parseFloat(cs.getPropertyValue(k)); return Number.isFinite(v) ? v : d; };
    cellTk = { k: n("--cell-r-k", 0.16), lo: n("--cell-r-min", 2), hi: n("--cell-r-max", 4) }; }
    const s = Math.min(w, h); return Math.round((s < 8 ? s * 0.25 : Math.max(cellTk.lo, Math.min(cellTk.hi, s * cellTk.k))) * 100) / 100; };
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
      path: (w, h) => rr(w, h, cellR(w, h)) },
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
  // Blocks of n: the block sizes on the reader's menu (any other n from 2 to 30 can be typed in)
  const BLOCK_NS = [5, 6, 7, 8, 10, 12], NMIN = 2, NMAX = 30;
  const WEEKDAY = /^(mon(day)?|tue(s(day)?)?|wed(nesday)?|thu(rs(day)?)?|fri(day)?|sat(urday)?|sun(day)?)\.?$|^(周|星期|礼拜)[一二三四五六日天]$/i;
  const MONTH = /^(jan(uary)?|feb(ruary)?|mar(ch)?|apr(il)?|may|june?|july?|aug(ust)?|sep(t(ember)?)?|oct(ober)?|nov(ember)?|dec(ember)?)\.?$|^(十[一二]|[一二三四五六七八九十]|1[0-2]|0?[1-9])月$/i;
  // the n that suits the content: 7 when a field holds weekdays or daily dates (a row is a week), 12 for months or
  // groups that come in dozens (a row is a year, a dozen), else a multiple of 5, the easiest to count at a glance
  // (10 for big groups: a median group of 100 or more, when the block holds 20 cells across). { n, why, field }
  function recommendBlock(items, o = {}) {
    const its = items || [], N = its.length, enough = (c) => c >= Math.max(3, N * 0.8);
    const keys = new Set(); its.slice(0, 50).forEach((it) => Object.keys(it || {}).forEach((k) => k !== "id" && k !== "group" && keys.add(k)));
    for (const k of keys) {
      let wd = 0, mo = 0; const days = new Map(), day = (g, ms) => { if (!Number.isFinite(ms)) return; if (!days.has(g)) days.set(g, []); days.get(g).push(Math.round(ms / 864e5)); };
      for (const it of its) { const v = it[k]; if (v == null) continue;
        if (v instanceof Date) { day(it.group, v.getTime()); continue; }
        if (typeof v !== "string") continue; const s = v.trim();
        if (WEEKDAY.test(s)) wd++; else if (MONTH.test(s) || /^\d{4}-\d{2}$/.test(s)) mo++; else if (/^\d{4}-\d{2}-\d{2}/.test(s)) day(it.group, Date.parse(s.slice(0, 10))); }
      if (enough(wd)) return { n: 7, why: "week", field: k };
      if (enough(mo)) return { n: 12, why: "year", field: k };
      if (enough([...days.values()].reduce((a, d) => a + d.length, 0))) {
        const steps = []; days.forEach((d) => { const u = [...new Set(d)].sort((a, b) => a - b); for (let i = 1; i < u.length; i++) steps.push(u[i] - u[i - 1]); });
        steps.sort((a, b) => a - b); const med = steps.length ? steps[steps.length >> 1] : 0;
        if (med === 1) return { n: 7, why: "week", field: k };
        if (med >= 28 && med <= 31) return { n: 12, why: "year", field: k };
      }
    }
    const cnt = new Map(); its.forEach((it) => cnt.set(it.group, (cnt.get(it.group) || 0) + 1));
    const sz = [...cnt.values()].sort((a, b) => a - b);
    if (sz.length && sz.every((s) => s % 12 === 0) && sz.some((s) => s >= 24) && !sz.every((s) => s % 10 === 0)) return { n: 12, why: "dozens" };
    if (sz.length && sz[sz.length >> 1] >= 100 && !(o.cols < 20)) return { n: 10, why: "tens" };
    return { n: 5, why: "fives" };
  }
  const okN = (v) => { v = Math.round(+v); return v >= NMIN && v <= NMAX ? v : 0; };

  /* ---- Blocks of n geometry, shared with the nebula's Blocks formation (templates/nebula/) ---- */
  // the width of `cols` cells with a wider gap (tick) every n columns
  const blockWidth = (L, cols, tick, n = 5) => (cols - 1) * L.dx + Math.floor((cols - 1) / n) * (tick || 0) + L.w;
  // cell i of a stack `cols` wide: { x, y, rows }. Honeycomb (stagger): rows alternate n and n − 1 cells, the short
  // rows set in half a pitch, so the long rows touch both edges and the short rows sit symmetrically between them
  function position(i, G) {
    const { L, cols, tick } = G;
    if (L.stagger) { const pair = 2 * cols - 1, p = Math.floor(i / pair), j = i % pair, odd = j >= cols, col = odd ? j - cols : j, row = p * 2 + (odd ? 1 : 0);
      return { x: col * L.dx + (odd ? L.stagger : 0), y: row * L.dy, rows: row + 1 }; }
    const row = Math.floor(i / cols), col = i % cols;
    return { x: col * L.dx + Math.floor(col / (G.n || 5)) * tick, y: row * L.dy, rows: row + 1 };
  }
  // Blocks of n: a mosaic of stacks. Each group is a stack n cells wide (2n, 3n … for big groups), its label and
  // count above it. Stacks are laid in reading order on shelves; a shelf ends flush right (the spare width becomes
  // equal gutters), and its stacks may differ in height. For each target height h (in rows) every stack takes the
  // narrowest round width that keeps it within h rows; a linear partition then cuts the groups into shelves with the
  // least empty area (shelf height × block width − cells, label lines included). The best h wins; groups go
  // largest-first only if that saves more than 10% and the reader has not re-ordered.
  // A stack's head gives its name its own room (the shape grows to its text, else the text wraps): the stack is at
  // least as wide as the name's longest word (and KEEP px, three Chinese characters, so a Chinese name never breaks
  // a character at a time) beside its count, in whole blocks of n; a longer name wraps at its words and makes its
  // shelf's head taller, so no name ever runs under the cells.
  // planBlocks({ W, counts, heads, textH, L, tick, block, period, sorted }) → { pos: [{ x, y, hd, cols, w, h, cw, word }]
  // in group order, H, Wc }. counts: cells per group; heads: each name's { full, word, cw } in px (one line, longest
  // word, count); textH(i, w): the name's height wrapped at w px; block: n; period: n is the items' calendar period
  // (a row stays one week or one year); sorted: the reader re-ordered the cells (groups keep their order).
  const HEAD = 20, SHELF = 16, GMIN = 18, KEEP = 36;
  function planBlocks({ W, counts: n, heads: hm, textH, L, tick, block: bn, period, sorted }) {
    const bw = (c) => blockWidth(L, c, tick, bn);
    let wMax = 1; while (bw(wMax + 1) <= W) wMax++;
    const rowsOf = (k, c) => (k ? position(k - 1, { L, cols: c, tick, n: bn }).rows : 0), hOf = (k, c) => { const r = rowsOf(k, c); return r ? (r - 1) * L.dy + L.h : 0; };
    const capN = wMax >= bn ? wMax - (wMax % bn) : wMax, big = Math.max(1, ...n);
    const step = Math.min(bn, capN), area = L.dx * L.dy, gOK = 3 * L.dx;
    // each head: the room its name and count need, in columns (whole blocks of n, at most the block's width)
    const heads = hm.map((m) => { const need = Math.max(m.word, Math.min(m.full, KEEP)) + m.cw + 6;
      let c = step; while (c < capN && bw(c) < need) c += step; return { ...m, cols: c }; });
    const headH = (i, w) => Math.max(HEAD, textH(i, w - heads[i].cw - 6) + 4);
    // gutters wider than 3 cell pitches read as holes: they count once more as empty area
    const shelfCost = (sw, k, hmax, hd) => { const gap = k > 1 ? (W - sw) / (k - 1) : 0; return W * (hmax + hd + SHELF) + Math.max(0, gap - gOK) * (k - 1) * hmax; };
    const solve = (order, h, capW) => {
      const ws = order.map((i) => Math.max(heads[i].cols, Math.min(capW, step * Math.max(1, Math.ceil(n[i] / (step * h)))))), pw = ws.map(bw), ph = order.map((i, j) => hOf(n[i], ws[j]));
      const hh = order.map((i, j) => headH(i, pw[j]));
      const m = order.length, best = new Array(m + 1).fill(Infinity), cut = new Array(m + 1).fill(0); best[0] = 0;
      for (let i = 1; i <= m; i++) { let wsum = 0, hmax = 0, hd = 0;
        for (let j = i - 1, sw = 0; j >= 0; j--) { wsum += pw[j] + (j < i - 1 ? GMIN : 0); sw += pw[j]; if (wsum > W && j < i - 1) break; hmax = Math.max(hmax, ph[j]); hd = Math.max(hd, hh[j]);
          const c = best[j] + shelfCost(sw, i - j, hmax, hd); if (c < best[i]) { best[i] = c; cut[i] = j; } } }
      const shelves = []; for (let i = m; i > 0; i = cut[i]) shelves.unshift([cut[i], i]);
      const used = order.reduce((a, i) => a + n[i] * area, 0);
      return { score: best[m] - used, ws, pw, ph, hh, shelves, order, h };
    };
    // stacks are n wide; big groups may take 3n, and up to 6n only when that closes holes by more than 10%. When n
    // is a calendar period of the items (7 for days, 12 for months) a row stays one period: a week, a year
    const run1 = (order, capW) => { let b = null; const h0 = Math.max(1, Math.ceil(big / capW)), h1 = Math.max(h0, Math.ceil(big / step));
      for (let h = h0; h <= h1; h++) { const r = solve(order, h, capW); if (!b || r.score < b.score - 1e-6 || (Math.abs(r.score - b.score) < 1e-6 && h > b.h)) b = r; } return b; };
    const run = (order) => { let b = null;
      for (const c of period ? [step] : [3, 4, 5, 6].map((k) => k * step)) { const capW = Math.min(capN, c); if (b && capW <= b.cap) break; const r = run1(order, capW); r.cap = capW; if (!b || r.score < b.score * 0.9) b = r; }
      return b; };
    const idx = n.map((_, i) => i);
    let plan = run(idx);
    if (!sorted && n.length > 2) { const alt = run(idx.slice().sort((a, b) => n[b] - n[a] || a - b)); if (alt.score < plan.score * 0.9) plan = alt; }
    // place: every shelf is justified to one width, the widest shelf at gutters of 3 pitches (or the block, if
    // less), so the mosaic is a rectangle; with few items it ends before the right edge instead of opening holes
    const sws = plan.shelves.map(([a, z]) => plan.pw.slice(a, z).reduce((u, v) => u + v, 0));
    const Wc = Math.min(W, Math.max(...plan.shelves.map(([a, z], i) => sws[i] + (z - a - 1) * Math.max(gOK, GMIN))));
    const pos = []; let y = 0;
    plan.shelves.forEach(([a, z], si) => { const k = z - a, sw = sws[si], gap = k > 1 ? Math.max(GMIN, (Wc - sw) / (k - 1)) : 0;
      const hd = Math.max(...plan.hh.slice(a, z));
      let x = 0, hmax = 0;
      for (let j = a; j < z; j++) { const i = plan.order[j]; pos[i] = { x, y, hd, cols: plan.ws[j], w: plan.pw[j], h: plan.ph[j], cw: heads[i].cw, word: heads[i].word }; x += plan.pw[j] + gap; hmax = Math.max(hmax, plan.ph[j]); }
      y += hd + hmax + SHELF; });
    return { pos, H: Math.max(0, y - SHELF), Wc };
  }
  const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches || document.body.classList.contains("calm") || document.documentElement.classList.contains("swap");
  let tipEl = null;
  const ownTip = {
    show(html, e) { if (!tipEl) { tipEl = document.createElement("div"); tipEl.className = "imx-tip"; document.body.appendChild(tipEl); }
      tipEl.innerHTML = html; tipEl.classList.add("on");
      const w = tipEl.offsetWidth, h = tipEl.offsetHeight, x = e.clientX + 12 + w > innerWidth - 8 ? e.clientX - w - 12 : e.clientX + 12, y = e.clientY + 14 + h > innerHeight - 8 ? e.clientY - h - 12 : e.clientY + 14;
      tipEl.style.left = Math.max(8, x) + "px"; tipEl.style.top = Math.max(8, y) + "px"; },
    hide() { tipEl && tipEl.classList.remove("on"); },
  };

  // the segmented control is the Arrange kit's (templates/controls/arrange.js) when it is loaded; this copy keeps the
  // matrix working on its own
  function seg(el, opts, cur, onPick) {
    if (global.Arrange) return global.Arrange.seg(el, opts, cur, onPick);
    el.classList.add("imx-seg");
    el.innerHTML = `<span class="thumb"></span>` + opts.map(([k, html, title]) => `<button type="button" data-k="${esc(k)}" title="${esc(title || "")}" aria-pressed="${k === cur}">${html}</button>`).join("");
    const thumb = el.querySelector(".thumb");
    const place = () => { const b = el.querySelector('[aria-pressed="true"]'); if (!b || !b.offsetWidth) return; thumb.style.width = b.offsetWidth + "px"; thumb.style.height = b.offsetHeight + "px"; thumb.style.transform = `translate(${b.offsetLeft}px, ${b.offsetTop}px)`; };   // on its row when the control wraps
    el.addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return;
      el.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b)); place(); onPick(b.dataset.k); });
    requestAnimationFrame(place); new ResizeObserver(place).observe(el);
    return { set(k) { el.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x.dataset.k === k)); place(); },
      next() { const bs = [...el.querySelectorAll("button")], i = bs.findIndex((x) => x.getAttribute("aria-pressed") === "true"); if (bs[(i + 1) % bs.length]) bs[(i + 1) % bs.length].click(); } };
  }

  // the orders, named as on every Arrange bar: [key, label, tip]
  const ORDERS = [["original", "Original order", "Each row in its own order (O)"], ["value", "Highest first", "Each row sorted, highest first (O)"], ["name", "A to Z", "Each row sorted by name (O)"]];
  // the matrix's own words in Chinese, passed as t's second argument, so a page's t(en, zh) (Page.t) needs no table
  const ZH = { "Colour by": "着色", Order: "顺序", Layout: "布局", Arrange: "排列", "Original order": "原始顺序", "Highest first": "从高到低", "A to Z": "按名称",
    "Each row in its own order (O)": "每行保持原始顺序（O）", "Each row sorted, highest first (O)": "每行从高到低排列（O）", "Each row sorted by name (O)": "每行按名称排列（O）",
    Shape: "形状", Uniform: "统一", "One shape for every cell (pick it on the right)": "所有格子同一形状（在右边选）",
    "Each value of this field gets its own shape": "这个字段的每个值各用一种形状", "Cell size": "格子大小", "Fill width": "铺满宽度",
    "One even field across the block": "整块均匀铺开", "Blocks of {n}": "每 {n} 个一组", "Blocks of {n}, a wider gap every {n} columns": "每 {n} 个一组，每 {n} 列多留一点空",
    "Block size": "每组个数", "Block size: {n}": "每组个数：{n}", "Block size: {n} (recommended)": "每组个数：{n}（推荐）", "Recommended: {n}, {why}": "推荐：{n}，{why}",
    "a week": "一周七天", "a year of months": "一年十二个月", "they come in dozens": "按打（12 个）计", "easy to count at a glance": "一眼好数", "big groups count in tens": "大组按十个数",
    "Any number from 2 to 30": "2 到 30 之间任意整数",
    Levels: "分级", Less: "少", More: "多", Other: "其他", "Show every item again": "重新显示全部",
    "Click to pin; double-click to change its shape": "点击固定；双击换形状",
    "Rounded square": "圆角方块", Squircle: "超椭圆", Circle: "圆形", Leaf: "叶形", Hexagon: "六边形", "Soft hexagon": "圆角六边形", Square: "方块", "Soft hex": "圆六边" };
  // the name shown beside the picked shape in the one-shape picker
  const SHORT = { square: "Square", softhex: "Soft hex" };

  // the Blocks of n menu, opened beside any "Blocks of n" control (the matrix's own bar, a shared Arrange bar, the
  // nebula's Formation): 5 6 7 8 10 12 or any 2–30, the content's n marked with a dot and named under the row.
  // pickN(anchor, { n, rec: { n, why }, t: (en, zh) => text, onPick(n) }); the same anchor again closes it
  const WHY = { week: "a week", year: "a year of months", dozens: "they come in dozens", fives: "easy to count at a glance", tens: "big groups count in tens" };
  let nPop = null;
  const closeN = (focus) => { if (!nPop) return; const { el, anchor, off } = nPop; nPop = null; el.remove(); document.removeEventListener("pointerdown", off, true); anchor.setAttribute("aria-expanded", "false"); if (focus) anchor.focus(); };
  function pickN(anchor, o) {
    if (nPop) { const same = nPop.anchor === anchor; closeN(same); if (same) return; }
    const t = (s) => (o.t ? o.t(s, ZH[s]) : s), tn = (s, n) => t(s).replace(/\{n\}/g, n);
    const n = o.n, rec = o.rec || { n: 5, why: "fives" }, vals = [...new Set([...BLOCK_NS, n])].sort((a, b) => a - b);
    const el = document.createElement("div"); el.className = "imx-pick imx-npick"; el.setAttribute("role", "dialog"); el.setAttribute("aria-label", t("Block size"));
    el.innerHTML = `<div class="imx-nh">${esc(t("Block size"))}</div><div class="imx-nrow">${vals.map((v) => `<button type="button" data-n="${v}" aria-pressed="${v === n}" class="${v === n ? "on" : ""}${v === rec.n ? " rec" : ""}"${v === rec.n ? ` title="${esc(tn("Block size: {n} (recommended)", v))}"` : ""}>${v}</button>`).join("")}</div>
      <label class="imx-nother">${esc(t("Other"))}<input type="number" min="${NMIN}" max="${NMAX}" step="1" value="${n}" title="${esc(t("Any number from 2 to 30"))}"></label>
      <div class="imx-nrec"><i aria-hidden="true"></i>${esc(tn("Recommended: {n}, {why}", rec.n).replace("{why}", t(WHY[rec.why] || WHY.fives)))}</div>`;
    document.body.append(el);
    const r = anchor.getBoundingClientRect(), pw = el.offsetWidth; el.style.left = Math.max(8, Math.min(r.right - pw, innerWidth - pw - 8)) + "px"; el.style.top = r.bottom + 6 + "px";
    const off = (e) => { if (nPop && nPop.el === el && !el.contains(e.target) && !anchor.contains(e.target)) closeN(); };
    nPop = { el, anchor, off };
    anchor.setAttribute("aria-expanded", "true"); setTimeout(() => nPop && nPop.el === el && document.addEventListener("pointerdown", off, true));
    const bs = [...el.querySelectorAll("[data-n]")], inp = el.querySelector("input"), pick = (v) => { v = okN(v); if (v) o.onPick(v); return v; };
    (bs.find((b) => b.classList.contains("on")) || inp).focus();
    el.addEventListener("click", (e) => { const b = e.target.closest("[data-n]"); if (!b) return; pick(+b.dataset.n); closeN(true); });
    el.addEventListener("keydown", (e) => {
      if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); closeN(true); return; }
      const i = bs.indexOf(document.activeElement);
      if (i >= 0 && (e.key === "ArrowRight" || e.key === "ArrowLeft")) { e.preventDefault(); bs[(i + (e.key === "ArrowRight" ? 1 : bs.length - 1)) % bs.length].focus(); }
      if (e.target === inp && e.key === "Enter") { e.preventDefault(); if (pick(inp.value)) closeN(true); }
    });
    inp.addEventListener("change", () => pick(inp.value));
  }

  function ItemMatrix(host, opt) {
    const o = Object.assign({ controls: {}, t: (s) => s, tip: null, onOpen: null, onPin: null, storageKey: null }, opt);
    const C = Object.assign({ lens: true, reorder: true, shape: true, size: true, layout: true }, o.controls);
    const t = (s) => o.t(s, ZH[s]), gl = (v) => SlimText.L(v, (en, zh) => (zh == null ? t(en) : o.t(en, zh)), "ItemMatrix"), mem = (k, d) => { try { return (o.storageKey && localStorage.getItem(o.storageKey + "." + k)) || d; } catch (e) { return d; } };
    const save = (k, v) => { try { o.storageKey && localStorage.setItem(o.storageKey + "." + k, v); } catch (e) { /* private mode */ } };
    const lenses = o.lenses || [o.lens];
    const shape0 = ((k) => ALIAS[k] || k)(mem("shape", o.shape || "square"));
    const order0 = mem("order", o.order || "original"), byName = (x, y) => String(o.nameOf ? o.nameOf(x) : x.name ?? x.label ?? x.id).localeCompare(String(o.nameOf ? o.nameOf(y) : y.name ?? y.label ?? y.id), undefined, { numeric: true });
    const st = { lens: o.lensKey || lenses[0].key, shape: SHAPES[shape0] ? shape0 : "square", pack: o.pack || "auto", packK: 1,
      size: SIZES[mem("size", o.size)] ? mem("size", o.size || "M") : "M", layout: mem("layout", o.layout || "fill"), pin: null, keep: null, sel: null,
      order: ORDERS.some((x) => x[0] === order0) ? order0 : "original" };
    st.sorted = st.order !== "original"; st.sortBy = st.order === "name" ? byName : null;
    // Blocks of n: the reader's pick (saved; "" = follow the recommendation) › the author's blockN › the content's n
    st.nUser = okN(mem("blockn", "")); st.wMax = 0;
    const recBase = recommendBlock(o.items);
    const recN = () => (recBase.why === "tens" && st.wMax && st.wMax < 20 ? { n: 5, why: "fives" } : recBase);
    const blockN = () => st.nUser || okN(o.blockN) || recN().n;
    const tn = (s, n) => t(s).replace(/\{n\}/g, n);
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
    // a cell is a data mark: its card is the chart card (Charts.tip: 70 ms intent, glides between marks) whenever
    // charts-core.js is on the page, else the host's tooltip, else the matrix's own
    const card = global.Charts && global.Charts.tip;
    const tip = card && o.card !== false ? { show: (h, e) => card.show(h, e, "card", undefined, host), hide: () => card.hide() }
      : o.showTip ? { show: o.showTip, hide: o.hideTip || (() => {}) } : ownTip;

    host.classList.add("imx");
    // the Arrange bar's groups, words and order: Colour by on the left; Order · Shape · Size · Layout on the right
    const grp = (w, label, inner) => `<span class="imx-sb ar-g" data-ar="${w}">${label ? `<span class="imx-sbl ar-l" data-w="${esc(label)}">${esc(t(label))}</span>` : ""}${inner}</span>`;
    const sby = shapeFields.length && C.shapeBy !== false;
    host.innerHTML = `<div class="imx-bar ar-bar">${C.lens && lenses.length > 1 ? grp("colour", "Colour by", `<span class="js-lens"></span>`) : ""}<span class="imx-sp ar-sp"></span>
        ${C.reorder && C.order !== false ? grp("order", "Order", `<span class="js-ord"></span>`) : ""}
        ${sby || C.shape ? grp("shape", "Shape", `${sby ? `<span class="js-sby"></span>` : ""}${C.shape ? `<span class="js-shape"></span>` : ""}`) : ""}${C.size ? grp("size", "", `<span class="js-size"></span>`) : ""}${C.layout ? grp("layout", "Layout", `<span class="js-lay"></span><button type="button" class="imx-bn" aria-haspopup="dialog" aria-expanded="false" hidden>${chev()}</button>`) : ""}</div>
      <div class="imx-legend"></div><div class="imx-grid"></div>`;
    const bar = host.querySelector(".imx-bar"), lg = host.querySelector(".imx-legend"), grid = host.querySelector(".imx-grid");
    if (!bar.querySelector("[data-ar]")) bar.remove();
    // a narrow block folds the bar into one toggle that names the choices made, as the Arrange bar does (foldAt: 0 = never)
    const foldAt = o.foldAt ?? 420;
    if (bar.isConnected && foldAt) {
      bar.insertAdjacentHTML("afterbegin", `<button type="button" class="imx-btn ar-btn ar-tog" aria-expanded="false"></button>`);
      const tog = bar.firstElementChild; tog.onclick = () => tog.setAttribute("aria-expanded", bar.classList.toggle("ar-open"));
      let fw = -1; new ResizeObserver(() => { const w = host.clientWidth; if (!w || w === fw) return; fw = w;
        bar.classList.toggle("ar-fold", bar.classList.contains("ar-fold") ? w < foldAt + 24 : w < foldAt); }).observe(host);
    }
    host.classList.toggle("imx-4d", !!st.shapeBy);

    // rows and cells are built once; renders move and recolour them
    const nodes = new Map(), rows = new Map();
    // one cell per id: a repeated id would draw only its last copy and the counts would not add up
    { const seen = new Set(), dup = []; for (const it of o.items) { if (seen.has(it.id)) dup.push(it.id); else seen.add(it.id); }
      if (dup.length) console.warn(`ItemMatrix: ${dup.length} of ${o.items.length} items repeat an id (${[...new Set(dup)].slice(0, 3).join(", ")}…); only the last of each is drawn. Give every item its own id (e.g. "group/item").`); }
    grid.innerHTML = groups.map((g, gi) => `<div class="lab" data-g="${gi}" title="${esc(gl(g.label))}">${g.badge ? `<span class="imx-badge">${g.badge}</span>` : ""}<span class="lt">${esc(gl(g.label))}</span>${g.sub ? `<small>${esc(g.sub)}</small>` : ""}</div><div class="grp" data-g="${gi}"><svg></svg></div><div class="cnt" data-g="${gi}"></div>`).join("");
    groups.forEach((g, gi) => {
      const grp = grid.querySelector(`.grp[data-g="${gi}"]`), svg = grp.firstElementChild;
      const items = o.items.filter((it) => it.group === g.key);
      rows.set(gi, { grp, svg, lab: grp.previousElementSibling, cnt: grp.nextElementSibling, items, g });
      items.forEach((it) => { const el = document.createElementNS(NS, "g"); el.setAttribute("class", "cell out"); el.dataset.id = it.id;
        el.innerHTML = `<path class="s"/><path class="x" style="display:none"/>`; svg.appendChild(el); nodes.set(it.id, { el, it, gi, s: el.firstChild, x: el.lastChild }); });
    });

    /* ---- geometry ---- */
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
      // scrollWidth is rounded to a whole pixel: one more, or a name 96.4 px wide gets an ellipsis in a 96 px column
      const labW = Math.min(200, 1 + Math.ceil(Math.max(0, ...labs.map((x) => x.scrollWidth - (x.classList.contains("col0") || !grid.classList.contains("packed") ? 0 : 12))))), cntW = Math.ceil(Math.max(24, ...cnts.map((x) => x.scrollWidth)));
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
    // Blocks of n: the mosaic of stacks (planBlocks, above), each head measured in its own font
    let meas = null; const headMemo = new Map();
    // a group's name in the head's own font: { full, word, cw } (one line, longest word, count) or its height at w px
    const headOf = (R, k, w) => {
      const key = `${document.documentElement.dataset.type || ""}|${R.lab.innerHTML}|${k}|${w == null ? "" : Math.round(w)}`; if (headMemo.has(key)) return headMemo.get(key);
      if (!meas) { meas = document.createElement("div"); meas.className = "imx-meas"; meas.setAttribute("aria-hidden", "true"); host.appendChild(meas); }
      let v;
      if (w == null) { meas.innerHTML = `<span class="imx-mc"><b>${k}</b></span>`; const cw = Math.ceil(meas.firstChild.getBoundingClientRect().width);
        meas.innerHTML = `<div class="imx-ml">${R.lab.innerHTML}</div>`; const el = meas.firstChild;
        el.style.width = "max-content"; const full = Math.ceil(el.getBoundingClientRect().width) + 1; el.style.width = "min-content"; const word = Math.ceil(el.getBoundingClientRect().width) + 1;
        v = { full, word, cw }; }
      else { meas.innerHTML = `<div class="imx-ml" style="width:${Math.max(1, w)}px">${R.lab.innerHTML}</div>`; v = Math.ceil(meas.firstChild.getBoundingClientRect().height); }
      // a measure taken before the block is laid out (0) is not kept
      if ((w == null ? v.full > 2 : v > 0)) { if (headMemo.size > 4000) headMemo.clear(); headMemo.set(key, v); }
      return v;
    };
    // a new font (a type preset on <html data-type>, a web font arriving) changes every name's width: plan the heads again
    const refont = () => { headMemo.clear(); if (st.mosaic) render({ instant: true, force: true }); };
    const typeObs = new MutationObserver(refont); typeObs.observe(document.documentElement, { attributes: true, attributeFilter: ["data-type"] });
    if (document.fonts) document.fonts.addEventListener("loadingdone", refont);
    function mosaicPlan() {
      const W = grid.clientWidth; if (!W) return null;
      const s = SIZES[st.size], g = Math.max(2, Math.round(s * 0.18)), L = SHAPES[sfield() ? "square" : st.shape].lattice(s, g), tick = L.stagger ? 0 : Math.max(2, Math.round(g * 1.2));
      const list = [...rows.entries()], vis = (R) => (st.keep ? R.items.filter(st.keep).length : R.items.length), n = list.map(([, R]) => vis(R));
      let w5 = 1; while (blockWidth(L, w5 + 1, tick) <= W) w5++;
      st.wMax = w5; const bn = blockN(), rec = recN();
      const P = planBlocks({ W, counts: n, heads: list.map(([, R], i) => headOf(R, n[i])), textH: (i, w) => headOf(list[i][1], "h", w), L, tick, block: bn,
        period: bn === rec.n && (rec.why === "week" || rec.why === "year"), sorted: st.sorted });
      const pos = new Map(P.pos.map((p, i) => [list[i][0], p]));
      return { pos, H: P.H, Wc: P.Wc, L, tick, n: bn, sig: [W, st.size, st.shape, st.shapeBy, bn, ...[...pos.values()].map((p) => `${p.cols}@${Math.round(p.x)},${p.y},${p.hd}`)].join("|") };
    }
    function geometry() {
      const s = SIZES[st.size], g = Math.max(2, Math.round(s * 0.18)), sh = SHAPES[sfield() ? "square" : st.shape], L0 = sh.lattice(s, g);
      grid.classList.toggle("fill", st.layout === "fill");
      // the space the cells may use. Fill mode: the cell column itself. Blocks of n: the grid minus label and count
      // (the cell column there is set to the block's own width, so measuring it would shrink the block every render)
      const g0 = grid.querySelector(".grp"), l0 = grid.querySelector(".lab"), c0 = grid.querySelector(".cnt");
      const free = grid.clientWidth - (l0 ? l0.getBoundingClientRect().width : 200) - (c0 ? c0.getBoundingClientRect().width : 40) - 2 * COLGAP;
      const W = Math.max(60, (st.layout === "fill" || st.packK > 1 ? (g0 ? g0.getBoundingClientRect().width : grid.clientWidth - 260) : free) - 0.5);
      let fit = Math.max(st.packK > 1 ? 3 : 5, fitCols(W, L0));
      // packed: the largest group fills its column's first row, the cells stretch to it (up to 1.6×, as everywhere)
      if (st.packK > 1) fit = Math.max(3, Math.min(fit, Math.max(...[...rows.values()].map((R) => R.items.length))));
      if (st.layout === "fill") {
        // the longest group spans the row: fewer items than fit across stretch their cells (up to 1.6×) instead of stopping short
        fit = Math.max(5, Math.min(fit, Math.max(...[...rows.values()].map((R) => R.items.length))));
        let lo = s, hi = s * 1.6;
        for (let k = 0; k < 24; k++) { const m = (lo + hi) / 2; if (blockWidth(sh.lattice(m, g), fit, 0) <= W) lo = m; else hi = m; }
        return { s: lo, g, L: sh.lattice(lo, g), cols: fit, tick: 0, W };
      }
      const bn = blockN(), top = Math.min(fit, Math.max(30, 2 * bn)), cols = st.packK > 1 && st.packCols ? st.packCols : Math.max(bn, top - (top % bn));
      return { s, g, L: L0, cols, n: bn, tick: L0.stagger ? 0 : Math.max(2, Math.round(g * 1.2)), W };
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
    // one move speed with every other reorder on the page (Change.DUR); a change of formation (Fill width ↔ Blocks
    // of n, a new n, the packing) is a morph and takes longer
    const MORPH = 520, moveDur = () => (global.Change && global.Change.DUR) || 260;
    let moveNow = 0;
    function render(r = {}) {
      if (!grid.clientWidth) return;
      if (grid.__cells) grid.__cells.hide();
      grid.classList.toggle("quick", !!r.live);
      const mv = r.morph ? MORPH : moveDur(); if (mv !== moveNow) { moveNow = mv; grid.style.setProperty("--imx-move", mv + "ms"); }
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
      const blockW = blockWidth(L, G.cols, G.tick, G.n), Ls = lens();
      let k = 0;
      for (const [gi, R] of rows) {
        const list = R.items.slice(); if (st.sorted) list.sort(st.sortBy || rankBy(Ls));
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
          const tl = `translate(${M.x}px, ${M.y}px)`, tg = `translate(${M.x}px, ${M.y + M.hd}px)`, tc = `translate(${M.x + M.w - R.cw}px, ${M.y}px)`;
          if (R.lab.style.transform !== tl) R.lab.style.transform = tl; if (R.grp.style.transform !== tg) R.grp.style.transform = tg; if (R.cnt.style.transform !== tc) R.cnt.style.transform = tc;
          const mw = Math.max(0, M.w - Math.max(R.cw, M.cw) - 6); R.lab.style.maxWidth = mw + "px";
          // a badged name whose longest word does not fit shows the badge alone (the name stays in the title)
          R.lab.classList.toggle("bonly", !!R.g.badge && M.word > mw + 1); }
        else R.lab.classList.remove("bonly");
      }
      if (firstPaint) grid.classList.add("bloom");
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
          return `<button type="button" class="imx-le imx-sh" data-s="${esc(v.key)}" title="${esc(t("Click to pin; double-click to change its shape"))}"><svg viewBox="0 0 12 12">${inBox(k, 12, 0.5)} fill="var(--ink-3)"/></svg>${esc(t(v.label))} <b>${sc[v.key] || 0}</b></button>`; }).join("")}</span>`; }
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
    const segs = {}, bnBtn = host.querySelector(".imx-bn");
    if (bar.isConnected) {
      buildControls();
    }
    // labels go through o.t every time they are drawn, so relabel() after a language switch is enough
    function buildControls() {
      if (host.querySelector(".js-lens")) segs.lens = seg(host.querySelector(".js-lens"), lenses.map((l) => [l.key, esc(gl(l.label)), ""]), st.lens, (k) => { api.setLens(k); sumUp(); });
      if (host.querySelector(".js-ord")) segs.order = seg(host.querySelector(".js-ord"), ORDERS.map(([k, en, tip]) => [k, esc(t(en)), t(tip)]), st.order, (k) => setOrder(k));
      if (host.querySelector(".js-shape")) segs.shape = seg(host.querySelector(".js-shape"), Object.entries(SHAPES).filter(([, v]) => !v.mixOnly).map(([k, v]) => [k, `<svg data-glyph viewBox="0 0 12 12">${inBox(k, 12, 0.6)}/></svg><span class="imx-shn">${esc(t(SHORT[k] || v.label))}</span>`, t(v.label)]), st.shape, (k) => { st.shape = k; save("shape", k); render({ reshape: true }); sumUp(); });
      if (host.querySelector(".js-sby")) segs.sby = seg(host.querySelector(".js-sby"), [["", esc(t("Uniform")), t("One shape for every cell (pick it on the right)")]].concat(shapeFields.map((f) => [f.key, esc(t(f.label)), t("Each value of this field gets its own shape")])), st.shapeBy, (k) => { st.shapeBy = k; st.spin = null; save("shapeby", k); host.classList.toggle("imx-4d", !!k); render({ reshape: true, force: true }); sumUp(); });
      if (host.querySelector(".js-size")) segs.size = seg(host.querySelector(".js-size"), Object.keys(SIZES).map((k) => [k, k, t("Cell size") + " " + k]), st.size, (k) => { st.size = k; save("size", k); render({ reshape: true }); sumUp(); });
      if (host.querySelector(".js-lay")) segs.layout = seg(host.querySelector(".js-lay"), [["fill", esc(t("Fill width")), t("One even field across the block")], ["count", esc(tn("Blocks of {n}", blockN())), tn("Blocks of {n}, a wider gap every {n} columns", blockN())]], st.layout, (k) => { st.layout = k; save("layout", k); render({ morph: true }); sumUp(); nLabel(); });
      nLabel();
    }
    // the n of "Blocks of n": the segment names it, and a chevron beside it (Blocks layout only) opens the choices
    function nLabel() {
      const n = blockN(), b = host.querySelector('.js-lay [data-k="count"]');
      if (b) { const s = tn("Blocks of {n}", n); if (b.textContent !== s) { b.textContent = s; b.title = tn("Blocks of {n}, a wider gap every {n} columns", n); segs.layout && segs.layout.set(st.layout); } }
      if (bnBtn) { bnBtn.hidden = st.layout !== "count"; const lab = n === recN().n ? tn("Block size: {n} (recommended)", n) : tn("Block size: {n}", n); bnBtn.title = lab; bnBtn.setAttribute("aria-label", lab); }
    }
    function setN(v) {
      v = okN(v); if (!v) return;
      // picking the content's own n follows the content from then on (saved as ""); any other n is the reader's
      const auto = v === recN().n && !okN(o.blockN); st.nUser = auto ? 0 : v; save("blockn", auto ? "" : String(v));
      nLabel(); sumUp(); render({ morph: true, force: true }); o.onBlockN && o.onBlockN(blockN());
    }
    const openN = () => pickN(bnBtn, { n: blockN(), rec: recN(), t: o.t, onPick: setN });
    if (bnBtn) bnBtn.onclick = openN;
    sumUp();
    // the folded bar's toggle names what is not at its first choice ("Arrange · Score, Highest first")
    function sumUp() {
      const tog = bar.querySelector(".ar-tog"); if (!tog) return;
      const on = [lenses.length > 1 && st.lens !== lenses[0].key && gl(lens().label), st.order !== "original" && t((ORDERS.find((x) => x[0] === st.order) || [])[1] || ""),
        sfield() && gl(sfield().label), st.size !== "M" && st.size, st.layout === "count" && tn("Blocks of {n}", blockN())].filter(Boolean);
      tog.innerHTML = `${esc(t("Arrange"))}${on.length ? ` <span class="ar-tsum">· ${esc(on.join(", "))}</span>` : ""}${chev()}`;
    }
    function setOrder(k) { st.order = k; save("order", k); st.sorted = k !== "original"; st.sortBy = k === "name" ? byName : null; segs.order && segs.order.set(k); sumUp(); render(); }
    // the Arrange kit's keyboard map: O order, K colour (lens), H shape, 1 / 2 / 3 size, B layout
    const keysOff = global.Arrange && bar.isConnected ? global.Arrange.keys(host, {
      order: () => segs.order && segs.order.next(),
      colour: () => segs.lens && segs.lens.next(), shape: () => (segs.sby || segs.shape) && (segs.sby || segs.shape).next(),
      size: (i) => { const k = Object.keys(SIZES)[i]; if (k && segs.size && k !== st.size) { segs.size.set(k); st.size = k; save("size", k); render({ reshape: true }); } },
      layout: () => segs.layout && segs.layout.next() }) : null;

    /* ---- hover, click ---- */
    let hot = null;
    const setHot = (gi) => { if (hot === gi) return; if (hot != null) { const R = rows.get(hot); [R.lab, R.grp, R.cnt].forEach((x) => x.classList.remove("hot")); } hot = gi; if (gi != null) { const R = rows.get(gi); [R.lab, R.grp, R.cnt].forEach((x) => x.classList.add("hot")); } };
    grid.addEventListener("mousemove", (e) => { const c = e.target.closest(".cell"); if (!c) { tip.hide(); setHot(null); return; } const nd = nodes.get(c.dataset.id); setHot(nd.gi); if (o.tip) { const f = sfield(), v = f ? f.values.find((x) => x.key === f.of(nd.it)) : null; tip.show(o.tip(nd.it) + (f ? `<div class="imx-tsh">${esc(t(f.label))}: <b>${esc(v ? t(v.label) : String(f.of(nd.it)))}</b></div>` : ""), e); } });
    grid.addEventListener("mouseleave", () => { tip.hide(); setHot(null); });
    // the shared cell hover (SlimCells, templates/effects/effects.js): the cell lifts as its own shape into half its
    // gap and glides from cell to cell, without a glow (it would tint the neighbouring cells); the row lights as before
    const cellsOn = () => global.SlimCells && !grid.__cells && global.SlimCells.hover(grid, { cells: ".cell", lock: "none", glow: false,
      skip: (c) => c.classList.contains("out"), key: (c) => c.dataset.id, rect: (c) => c.firstChild.getBoundingClientRect(),
      lift: () => parseFloat(grid.style.getPropertyValue("--hover-scale")) || 1.08,
      shape: (c) => { const s = c.firstChild, x = c.lastChild, b = s.getBBox();
        return `<svg viewBox="${b.x} ${b.y} ${b.width} ${b.height}"><path class="s" d="${s.getAttribute("d")}" style="fill:${getComputedStyle(s).fill}"/>${x.style.display === "none" ? "" : `<path class="x" d="${x.getAttribute("d")}"/>`}</svg>`; } });
    if (global.SlimCells) cellsOn(); else grid.addEventListener("pointerover", cellsOn, { once: true, capture: true });
    // the first paint's bloom ends once its cells have played it, not on a timer: a grid drawn off screen (its
    // animations paused) or on a page left at once keeps it for its first real view
    let bloomT = 0;
    grid.addEventListener("animationend", (e) => { if (e.animationName !== "imxIn" || bloomT) return; bloomT = requestAnimationFrame(() => { bloomT = 0;
      if (!grid.getAnimations({ subtree: true }).some((a) => a.animationName === "imxIn" && a.playState !== "finished")) grid.classList.remove("bloom"); }); });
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
      setPack(p) { st.pack = p; render({ force: true, morph: true }); },
      relabel() {
        host.querySelectorAll(".imx-sbl[data-w]").forEach((l) => { l.textContent = t(l.dataset.w); });
        buildControls(); sumUp(); legend(); applyPin();
        for (const R of rows.values()) { const lab = R.lab; lab.title = t(R.g.label); const lt = lab.querySelector(".lt"); if (lt) lt.textContent = t(R.g.label); }
      },
      setLens(k) { st.lens = k; segs.lens && segs.lens.set(k); nodes.forEach(paint); legend(); if (st.sorted) render({ force: true }); applyPin(); },
      // driven by a shared Arrange bar (controls: all false): { order: "original" | "value" | "name" | fn,
      // colour: lens key, shape: "uniform" | shape-field key | shape name, size: "S" | "M" | "L", layout: "fill" | "blocks" }
      arrange(a) {
        if ("order" in a) { st.sorted = a.order !== "original"; st.order = typeof a.order === "string" ? a.order : "value"; st.sortBy = typeof a.order === "function" ? a.order : a.order === "name" ? byName : null; }
        if (a.colour && lenses.some((l) => l.key === a.colour)) st.lens = a.colour;
        if (a.shape) { if (a.shape === "uniform") st.shapeBy = ""; else if (shapeFields.some((f) => f.key === a.shape)) st.shapeBy = a.shape; else if (SHAPES[a.shape]) { st.shapeBy = ""; st.shape = a.shape; } st.spin = null; host.classList.toggle("imx-4d", !!st.shapeBy); }
        if (a.size && SIZES[a.size]) st.size = a.size;
        const lay0 = st.layout, n0 = blockN(); if (a.layout) st.layout = a.layout === "blocks" || a.layout === "count" ? "count" : "fill";
        if ("blockN" in a) st.nUser = okN(a.blockN);
        // the matrix's own bar (when drawn) shows what it draws
        segs.order && segs.order.set(st.order); segs.lens && segs.lens.set(st.lens); segs.size && segs.size.set(st.size); segs.layout && segs.layout.set(st.layout);
        segs.sby && segs.sby.set(st.shapeBy); segs.shape && segs.shape.set(st.shape); nLabel(); sumUp();
        nodes.forEach(paint); render({ reshape: true, force: true, morph: st.layout !== lay0 || blockN() !== n0 });
      },
      // blockN: the n drawn; blockRec: the content's own n ({ n, why: "week" | "year" | "dozens" | "fives" | "tens" })
      get state() { return { ...st, blockN: blockN(), blockRec: recN() }; },
      destroy() { keysOff && keysOff(); ro.disconnect(); typeObs.disconnect(); if (document.fonts) document.fonts.removeEventListener("loadingdone", refont); clearTimeout(rt); clearTimeout(liveT); if (nPop && host.contains(nPop.anchor)) closeN(); host.innerHTML = ""; },
    };
    requestAnimationFrame(() => render({ force: true }));
    return api;
  }
  ItemMatrix.SHAPES = SHAPES; ItemMatrix.SIZES = SIZES; ItemMatrix.BLOCK_NS = BLOCK_NS; ItemMatrix.recommendBlock = recommendBlock;
  ItemMatrix.planBlocks = planBlocks; ItemMatrix.blockPos = position; ItemMatrix.blockWidth = blockWidth; ItemMatrix.pickN = pickN; ItemMatrix.shapeIcon = (k, n = 12) => `<svg viewBox="0 0 ${n} ${n}">${inBox(k, n, n * 0.05)}/></svg>`;
  global.ItemMatrix = ItemMatrix;
})(window);
