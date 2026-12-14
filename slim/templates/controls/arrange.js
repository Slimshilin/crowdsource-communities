/* Arrange: one control bar and one behaviour for every view of items (item matrix, nebula, cards, tiles,
   swatches, board cards): Order · Colour by · Shape · Size S / M / L · Layout. The look is the item matrix's
   segmented controls; every change glides (FLIP); reduced motion = instant. Needs references/tokens.css and
   arrange.css; Encode (templates/encode/) when a category field takes colour.

     const ar = Arrange.bar(host, {
       fields: [{ key: "verdict", label: ["Verdict", "结论"], of: (it) => it.verdict, kind: "verdict" },
                { key: "score", label: ["Score", "分数"], of: (it) => it.score, kind: "number" },      // one hue + steps
                { key: "model", label: ["Model", "模型"], of: (it) => it.model }],                     // category
       options: { order: ["original", "value", "name", "group"], colour: ["verdict", "score", "model"],
                  shape: ["uniform", "model"], size: ["S", "M", "L"], layout: ["fill", "blocks", "group"] },
       value: { order: "original", colour: "verdict", size: "M" },   // defaults; the reader's choice is remembered
       storageKey: "runs.ar", t: (en, zh) => en,
       blockN: 5,                                                    // optional: the author's n of "Blocks of n"; default: recommended
       blockRec: { n: 7, why: "week" },                              // optional (or a function): the content's n; default ItemMatrix.recommendBlock(items)
       labels: { layout: ["Formation", "排布"] },                     // a control's own name in this view (size is unnamed unless given)
       onChange: (state, what) => {},                                // state = { order, colour, shape, size, layout, blockN }
     });
     With "blocks" among the layouts, an arrow beside "Blocks of n" opens the item matrix's n menu (ItemMatrix.pickN:
     5 6 7 8 10 12 or any 2–30, the recommended n marked; needs item-matrix.js and .css on the page, else n stays the
     author's). The reader's n is remembered; picking the recommended n follows the content again. what = "blockN".
     An order may also be a field key: the items sort by that field (numbers high first, or low first with dir: 1;
     text A to Z; missing values last).
     ar.state   ar.set(what, value)   ar.set("blockN", n)   ar.blockRec   ar.relabel()   ar.relabelN() (the content's n changed)   ar.destroy()
     Arrange.order(items, state, fields, nameOf)   the items in the bar's order (stable)
     Arrange.look(items, state, fields, ctx)       Map item → { color, ink, shape (0–3) } for the bar's colour / shape
     Arrange.cards(container, { items, el(item) → element, ... same opts as bar })   a whole DOM view on the kit
     Arrange.flip(container, mutate)               record, mutate, glide every child from where it was (Change.flip)
     Arrange.seg(el, options, value, onPick)       the segmented control alone (the item matrix uses it)
     Arrange.keys(scope, { order, colour, shape, size(i), layout })   the keyboard map alone; returns off()

   An option a view cannot honour is left out of `options` and its control is not drawn (never shown disabled).
   A control with one choice left is not drawn either. Keys while the pointer is over the block or focus is in it
   (ignored while typing): O order · K colour · H shape · 1 / 2 / 3 size S / M / L · B layout. */
(function (global) {
  "use strict";
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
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
  const L2 = (v) => { const p = SlimText.pair(v) || ["", ""]; return { en: p[0], zh: p[1] }; };
  const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches || document.body.classList.contains("calm") || document.documentElement.classList.contains("swap");

  /* ---------------------------------------------------------------- the segmented control */
  function seg(el, opts, cur, onPick) {
    el.classList.add("imx-seg", "ar-seg");
    el.setAttribute("role", "radiogroup");
    el.innerHTML = `<span class="thumb"></span>` + opts.map(([k, html, title]) => `<button type="button" data-k="${esc(k)}" title="${esc(title || "")}" aria-pressed="${k === cur}">${html}</button>`).join("");
    const thumb = el.querySelector(".thumb");
    // no option pressed (an order set elsewhere, e.g. a table header): the thumb fades instead of marking a wrong one
    const place = () => { const b = el.querySelector('[aria-pressed="true"]'); thumb.style.opacity = b ? "" : "0"; if (!b || !b.offsetWidth) return; thumb.style.width = b.offsetWidth + "px"; thumb.style.transform = `translate(${b.offsetLeft}px, ${b.offsetTop - 2}px)`; };
    const pick = (b, fire) => { el.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b)); place(); if (fire) onPick(b.dataset.k); };
    el.addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) pick(b, true); });
    // arrow keys move along the options, like any radio group
    el.addEventListener("keydown", (e) => { if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return; const bs = [...el.querySelectorAll("button")], i = bs.findIndex((x) => x.getAttribute("aria-pressed") === "true");
      const n = bs[(i + (e.key === "ArrowRight" ? 1 : bs.length - 1)) % bs.length]; if (n) { e.preventDefault(); n.focus(); pick(n, true); } });
    requestAnimationFrame(place); new ResizeObserver(place).observe(el);
    return { el, set(k) { el.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x.dataset.k === k)); place(); },
      next() { const bs = [...el.querySelectorAll("button")], i = bs.findIndex((x) => x.getAttribute("aria-pressed") === "true"); const n = bs[(i + 1) % bs.length]; if (n) pick(n, true); } };
  }

  /* ---------------------------------------------------------------- FLIP — one engine: Change.flip (templates/effects/change.js).
     Change is looked up at call time, so it may load after this file. Alone (no Change), mutate is instant. */
  function flip(container, mutate, o = {}) {
    if (global.Change && typeof global.Change.flip === "function") return global.Change.flip(container, mutate, o);
    mutate();
  }

  /* ---------------------------------------------------------------- order and look */
  const fieldOf = (fields, k) => (fields || []).find((f) => f.key === k) || null;
  const isNum = (f) => f && (f.kind === "number" || f.kind === "ordered");
  // the value field of an order "by value": the colour field when it is a number, else the first number field
  const valueField = (st, fields) => { const c = fieldOf(fields, st.colour); return isNum(c) ? c : (fields || []).find(isNum) || null; };
  const groupField = (st, fields) => { const c = fieldOf(fields, st.colour); return c && !isNum(c) ? c : (fields || []).find((f) => !isNum(f)) || null; };
  function order(items, st, fields, nameOf) {
    const idx = new Map(items.map((it, i) => [it, i])), list = items.slice();
    const vf = valueField(st, fields), gf = groupField(st, fields), nm = nameOf || ((it) => it.name ?? it.label ?? it.id ?? "");
    const of = !["original", "value", "name", "group"].includes(st.order) ? fieldOf(fields, st.order) : null;
    const by = of ? (a, b) => { const x = of.of(a), y = of.of(b); if (x == null || y == null) return x == null ? (y == null ? 0 : 1) : -1;
        return isNum(of) ? (of.dir === 1 ? x - y : y - x) : String(x).localeCompare(String(y), undefined, { numeric: true }); }
      : st.order === "value" && vf ? (a, b) => { const x = vf.of(a), y = vf.of(b); if (x == null || y == null) return x == null ? (y == null ? 0 : 1) : -1; return y - x; }
      : st.order === "name" ? (a, b) => String(nm(a)).localeCompare(String(nm(b)), undefined, { numeric: true })
      : st.order === "group" && gf ? (a, b) => { const va = groupRank(gf, items), x = va.get(String(gf.of(a))), y = va.get(String(gf.of(b))); return x - y; } : null;
    if (st.layout === "group" && gf) { const r = groupRank(gf, items); list.sort((a, b) => (r.get(String(gf.of(a))) - r.get(String(gf.of(b)))) || (by ? by(a, b) : 0) || idx.get(a) - idx.get(b)); return list; }
    if (by) list.sort((a, b) => by(a, b) || idx.get(a) - idx.get(b));
    return list;
  }
  // groups in a meaningful order: verdicts accept → revise → reject, otherwise largest first
  const VORD = ["accept", "accepted", "pass", "revise", "partial", "reject", "rejected", "fail"];
  function groupRank(f, items) {
    const n = new Map(); items.forEach((it) => { const k = String(f.of(it)); n.set(k, (n.get(k) || 0) + 1); });
    const keys = [...n.keys()].sort((a, b) => f.kind === "verdict" ? (VORD.indexOf(a.toLowerCase()) + 99) % 99 - (VORD.indexOf(b.toLowerCase()) + 99) % 99 : f.values ? f.values.findIndex((v) => (v.key ?? v) === a) - f.values.findIndex((v) => (v.key ?? v) === b) : n.get(b) - n.get(a));
    return new Map(keys.map((k, i) => [k, i]));
  }
  // one hue + five steps for an ordered field (light = low), so order reads as order, never as categories
  const STEPS = [22, 38, 56, 76, 100];
  const step = (k) => `color-mix(in oklab, var(--accent-fill) ${STEPS[k]}%, var(--paper))`;
  function look(items, st, fields, ctx = {}) {
    const out = new Map(), cf = st.colour && st.colour !== "none" ? fieldOf(fields, st.colour) : null, sf = st.shape && st.shape !== "uniform" ? fieldOf(fields, st.shape) : null;
    let colourOf = () => null;
    if (cf && isNum(cf)) {
      const vs = items.map((it) => cf.of(it)).filter((v) => v != null && isFinite(v)).sort((a, b) => a - b);
      const q = (v) => { if (v == null || !isFinite(v) || !vs.length) return null; let k = 0; for (let j = 1; j < 5; j++) if (v >= vs[Math.min(vs.length - 1, Math.floor((vs.length * j) / 5))]) k = j; return k; };
      colourOf = (it) => { const k = q(cf.of(it)); return k == null ? { color: "var(--na-bg)", ink: "var(--ink-3)", key: "none" } : { color: step(k), ink: "var(--accent)", key: "s" + k }; };
    } else if (cf && global.Encode) {
      const P = global.Encode.plan([{ key: cf.key, label: L2(cf.label), of: cf.of, kind: cf.kind }], items, { root: ctx.root || null, hues: ctx.hues });
      colourOf = (it) => { const c = P.of(it); return { color: c.color, ink: c.ink, key: c.ck }; };
    }
    let shapeOf = () => 0;
    if (sf) { const r = groupRank(sf, items); shapeOf = (it) => Math.min(3, r.get(String(sf.of(it))) ?? 3); }
    items.forEach((it) => { const c = colourOf(it); out.set(it, { color: c ? c.color : null, ink: c ? c.ink : null, ck: c ? c.key : null, shape: shapeOf(it) }); });
    return out;
  }

  /* ---------------------------------------------------------------- the keyboard map */
  // active while the pointer is over the block or focus is inside it; ignored while typing. Returns an off().
  function keys(scope, h) {
    let over = false;
    const enter = () => (over = true), leave = () => (over = false);
    scope.addEventListener("pointerenter", enter); scope.addEventListener("pointerleave", leave);
    const onKey = (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey || (e.target.closest && e.target.closest("input,textarea,select,[contenteditable]"))) return;
      if (!over && !scope.contains(document.activeElement)) return;
      const k = e.key.toLowerCase(), map = { o: "order", k: "colour", h: "shape", b: "layout" };
      if (map[k] && h[map[k]]) { e.preventDefault(); h[map[k]](); return; }
      if (["1", "2", "3"].includes(k) && h.size) { e.preventDefault(); h.size(+k - 1); }
    };
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("keydown", onKey); scope.removeEventListener("pointerenter", enter); scope.removeEventListener("pointerleave", leave); };
  }

  /* ---------------------------------------------------------------- the bar */
  const WORDS = {
    order: [["Order", "顺序"], { original: ["Original order", "原始顺序"], value: ["Highest first", "从高到低"], name: ["A to Z", "按名称"], group: ["By group", "按分组"] }],
    colour: [["Colour by", "着色"], { none: ["None", "无"] }],
    shape: [["Shape", "形状"], { uniform: ["Uniform", "统一"] }],
    size: [["Size", "大小"], { S: ["S", "S"], M: ["M", "M"], L: ["L", "L"] }],
    layout: [["Layout", "布局"], { fill: ["Fill width", "铺满宽度"], blocks: ["Blocks of {n}", "每 {n} 个一组"], group: ["By group", "按分组"] }],
  };
  const TIPS = { order: ["Order the items (O)", "排列顺序（O）"], colour: ["What colour says (K)", "颜色编码的字段（K）"], shape: ["What shape says (H)", "形状编码的字段（H）"],
    size: ["Item size (1 / 2 / 3)", "条目大小（1 / 2 / 3）"], layout: ["How the items fill the block (B)", "条目怎样铺满区块（B）"] };
  const CONTROLS = ["colour", "order", "shape", "size", "layout"];
  let live = new Set();
  function bar(host, opt = {}) {
    const t = opt.t || ((en) => en), tx = (p) => t(p[0], p[1]), fields = opt.fields || [], O = opt.options || {};
    const mem = (k) => { try { return opt.storageKey ? localStorage.getItem(opt.storageKey + "." + k) : null; } catch (e) { return null; } };
    const save = (k, v) => { try { if (opt.storageKey) localStorage.setItem(opt.storageKey + "." + k, v); } catch (e) { /* private mode */ } };
    // Blocks of n: the reader's pick (saved; "" = follow the content) › the author's blockN › the content's own n
    const okN = (v) => { v = Math.round(+v); return v >= 2 && v <= 30 ? v : 0; }, IM = () => global.ItemMatrix;
    const recOf = () => { const r = typeof opt.blockRec === "function" ? opt.blockRec() : opt.blockRec;
      return r && r.n ? r : IM() && IM().recommendBlock && opt.items ? IM().recommendBlock(opt.items) : { n: 5, why: "fives" }; };
    let nUser = okN(mem("blockn"));
    const curN = () => nUser || okN(opt.blockN) || recOf().n;
    // each control's options: strings (known words or field keys) or [key, label] pairs
    const optsOf = (what) => { const list = O[what] === true ? (what === "size" ? ["S", "M", "L"] : null) : O[what]; if (!Array.isArray(list)) return [];
      return list.map((x) => { if (Array.isArray(x)) return { k: x[0], label: L2(x[1]), title: x[2] && L2(x[2]) };
        const w = WORDS[what][1][x]; if (w) return { k: x, label: L2(w.map((s) => s.replace("{n}", curN()))) };
        const f = fieldOf(fields, x); return f ? { k: x, label: L2(f.label) } : null; }).filter(Boolean); };
    const st = {};
    CONTROLS.forEach((w) => { const os = optsOf(w), saved = mem(w), dv = (opt.value || {})[w];
      st[w] = os.some((x) => x.k === saved) ? saved : os.some((x) => x.k === dv) ? dv : w === "size" && os.some((x) => x.k === "M") ? "M" : os.length ? os[0].k : (w === "size" ? "M" : null); });
    const el = document.createElement("div"); el.className = "ar-bar" + (opt.compact ? " compact" : "");
    host.append(el);
    const segs = {};
    function build() {
      el.innerHTML = "";
      CONTROLS.forEach((w, i) => {
        const os = optsOf(w); if (os.length < 2) return;
        if (w === "order" && os.length === 2 && os[0].k === "original") {
          // two orders only: one button named for the other order (press again for the original order)
          const b = document.createElement("button"); b.type = "button"; b.className = "imx-btn ar-btn js-ar-order"; b.dataset.ar = "order";
          b.textContent = t(os[1].label.en, os[1].label.zh); b.title = t(`${os[1].label.en}; press again for the original order (O)`, `${os[1].label.zh}；再按一次恢复原始顺序（O）`);
          b.setAttribute("aria-pressed", st.order !== "original");
          b.onclick = () => set("order", st.order === "original" ? os[1].k : "original");
          segs.order = { el: b, set: (k) => b.setAttribute("aria-pressed", k !== "original"), next: () => b.click() };
          el.append(b); return;
        }
        const g = document.createElement("span"); g.className = "ar-g"; g.dataset.ar = w; g.title = tx(TIPS[w]);
        if (w !== "size" || (opt.labels && opt.labels.size)) g.innerHTML = `<span class="ar-l">${esc(tx((opt.labels && opt.labels[w]) || WORDS[w][0]))}</span>`;
        const s = document.createElement("span"); g.append(s);
        segs[w] = seg(s, os.map((x) => [x.k, esc(t(x.label.en, x.label.zh)), x.title ? t(x.title.en, x.title.zh) : ""]), st[w], (k) => set(w, k));
        if (w === "layout" && os.some((x) => x.k === "blocks") && IM() && IM().pickN) {
          const bn = document.createElement("button"); bn.type = "button"; bn.className = "imx-bn ar-bn"; bn.setAttribute("aria-haspopup", "dialog"); bn.setAttribute("aria-expanded", "false");
          bn.innerHTML = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 6l4 4 4-4"/></svg>';
          bn.onclick = () => IM().pickN(bn, { n: curN(), rec: recOf(), t, onPick: setN }); g.append(bn);
        }
        if (i === 0 && w === "colour") { el.append(g); const sp = document.createElement("span"); sp.className = "ar-sp"; el.append(sp); } else el.append(g);
      });
      nLabel();
      if (!el.querySelector(".ar-sp")) el.insertAdjacentHTML("afterbegin", `<span class="ar-sp"></span>`);
      if (!el.querySelector("[data-ar]")) el.hidden = true;
      const tog = document.createElement("button"); tog.type = "button"; tog.className = "ar-btn ar-tog"; tog.setAttribute("aria-expanded", el.classList.contains("ar-open"));
      tog.onclick = () => { tog.setAttribute("aria-expanded", el.classList.toggle("ar-open")); };
      el.prepend(tog); sumUp();
    }
    // the toggle of a folded bar names what is not at its first choice ("Arrange · Category, Due date")
    function sumUp() {
      const tog = el.querySelector(".ar-tog"); if (!tog) return;
      const on = CONTROLS.map((w) => { const os = optsOf(w); if (os.length < 2 || st[w] === (w === "size" ? "M" : os[0].k)) return ""; const x = os.find((o2) => o2.k === st[w]); return x ? t(x.label.en, x.label.zh) : ""; }).filter(Boolean);
      tog.innerHTML = `${esc(t("Arrange", "排列"))}${on.length ? ` <span class="ar-tsum">· ${esc(on.join(", "))}</span>` : ""}${(window.Icons && Icons.bare && Icons.bare("chev-down")) || '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 6l4 4 4-4"/></svg>'}`;
    }
    // a narrow block folds the bar into one toggle, so its content comes first (opens below on a click)
    const foldAt = opt.foldAt ?? 420;
    if (foldAt) { let fw = -1; new ResizeObserver(() => { const w = (el.parentElement || el).clientWidth; if (!w || w === fw) return; fw = w;
      const f = el.classList.contains("ar-fold") ? w < foldAt + 24 : w < foldAt; if (f !== el.classList.contains("ar-fold")) el.classList.toggle("ar-fold", f); }).observe(el.parentElement || el); }
    function set(what, v, o2 = {}) {
      if (what === "blockN") return setN(v, o2);
      if (!(what in st) || st[what] === v) return;
      st[what] = v; save(what, v); segs[what] && segs[what].set(v); sumUp(); if (what === "layout") nLabel();
      if (!o2.silent && opt.onChange) opt.onChange(api.state, what);
    }
    // the n of "Blocks of n": the segment names it; the arrow beside it shows only while blocks are on
    function nLabel() {
      const n = curN(), rec = recOf(), b = el.querySelector('[data-ar="layout"] [data-k="blocks"]'), bn = el.querySelector(".ar-bn");
      if (b) { const w = L2(WORDS.layout[1].blocks.map((x) => x.replace("{n}", n))), s = t(w.en, w.zh); if (b.textContent !== s) { b.textContent = s; segs.layout && segs.layout.set(st.layout); } }
      if (bn) { bn.hidden = st.layout !== "blocks"; const lab = n === rec.n ? t(`Block size: ${n} (recommended)`, `每组个数：${n}（推荐）`) : t(`Block size: ${n}`, `每组个数：${n}`); bn.title = lab; bn.setAttribute("aria-label", lab); }
    }
    function setN(v, o2 = {}) {
      v = okN(v); if (!v || v === curN()) return;
      // picking the content's own n follows the content from then on (saved as ""); any other n is the reader's
      const auto = v === recOf().n && !okN(opt.blockN); nUser = auto ? 0 : v; save("blockn", auto ? "" : String(v));
      nLabel(); sumUp();
      if (!o2.silent && opt.onChange) opt.onChange(api.state, "blockN");
    }
    build();
    // one keyboard map for every arranged block
    const off = keys(opt.scope || host, { order: () => segs.order && segs.order.next(), colour: () => segs.colour && segs.colour.next(), shape: () => segs.shape && segs.shape.next(),
      layout: () => segs.layout && segs.layout.next(), size: (i) => { const x = optsOf("size")[i]; if (x && segs.size) set("size", x.k); } });
    const api = { el, get state() { return { ...st, blockN: curN() }; }, get blockRec() { return recOf(); }, set, relabel: build, relabelN: () => nLabel(),
      destroy() { off(); el.remove(); live.delete(api); } };
    live.add(api);
    return api;
  }

  /* ---------------------------------------------------------------- a DOM view on the kit */
  // container holds one element per item (cards, tiles, swatches). Order moves the elements, colour paints
  // --ar-c / --ar-ink on each (arrange.css gives a soft wash and an ink dot), size sets the container's
  // --ar-min (the card's minimum width) and the S / M / L class, layout fill / blocks / group (group heads).
  function cards(container, opt) {
    const items = opt.items.slice(), elOf = opt.el, t = opt.t || ((en) => en);
    const sizes = opt.sizes || { S: 0.78, M: 1, L: 1.32 };
    container.classList.add("ar-view");
    if (opt.base) { container.classList.add("ar-fluid"); container.style.setProperty("--ar-base", opt.base + "px"); }
    // a fluid grid that gains or loses a column while its block is resized glides its cards (Change.reflow)
    if (opt.base && global.Change && global.Change.reflow) global.Change.reflow(container);
    const heads = new Map();
    const host = opt.barHost || container.parentElement;
    const apply = (st, what) => {
      const order0 = order(items, st, opt.fields, opt.nameOf), L = look(items, st, opt.fields, { root: opt.root || container.closest(".panel") });
      const gf = st.layout === "group" ? groupField(st, opt.fields) : null;
      const mutate = () => {
        container.classList.remove("ar-S", "ar-M", "ar-L"); container.classList.add("ar-" + (st.size || "M"));
        container.style.setProperty("--ar-k", sizes[st.size || "M"]);
        container.classList.toggle("ar-blocks", st.layout === "blocks"); container.style.setProperty("--ar-n", st.blockN || opt.blockN || 5);
        container.classList.toggle("ar-grouped", !!gf);
        // the elements move only when the order changes: re-inserting a node drops its running transitions, so a
        // colour switch alone (same order) lets --ar-c glide
        const want = []; let prev = null;
        order0.forEach((it) => { const el = elOf(it); if (!el) return;
          if (gf) { const g = String(gf.of(it)); if (g !== prev) { prev = g; want.push({ g }); } }
          want.push(el); });
        const same = !gf && !heads.size && want.length === container.children.length && want.every((el, i) => container.children[i] === el);
        if (!same) {
          heads.forEach((h) => h.remove()); heads.clear();
          want.forEach((x) => { if (x.g === undefined) { container.append(x); return; }
            const g = x.g, lv = (gf.values || []).find((v) => String(v.key ?? v) === g), lab = lv && lv.label ? L2(lv.label) : L2(opt.groupLabel ? opt.groupLabel(gf, g) : g);
            const n = items.filter((y) => String(gf.of(y)) === g).length;
            const h = document.createElement("div"); h.className = "ar-gh"; h.innerHTML = `<b>${esc(t(lab.en, lab.zh))}</b><span>${n}</span>`; heads.set(g, h); container.append(h); });
        }
        order0.forEach((it) => {
          const el = elOf(it); if (!el) return;
          const lk = L.get(it), on = !!(lk && lk.color);
          el.classList.toggle("ar-tinted", on);
          if (on) { el.style.setProperty("--ar-c", lk.color); el.style.setProperty("--ar-ink", lk.ink || "var(--ink)"); } else { el.style.removeProperty("--ar-c"); el.style.removeProperty("--ar-ink"); }
        });
        opt.onApply && opt.onApply(st, what, L);
      };
      if (!what) { mutate(); return; }
      // a new layout is a change of formation: the slower ease-in-out morph; every other change is the reorder glide
      flip(container, mutate, (what === "layout" || what === "blockN") && global.Change ? { dur: global.Change.MORPH, ease: global.Change.MORPH_EASE } : {});
    };
    const ar = bar(host, Object.assign({}, opt, { scope: opt.scope || container.closest(".panel") || container, onChange: (st, what) => { apply(st, what); opt.onChange && opt.onChange(st, what); } }));
    if (opt.barBefore) opt.barBefore.before(ar.el);
    apply(ar.state, null);
    return Object.assign(ar, { apply: (what = "data") => apply(ar.state, what) });
  }

  global.Arrange = { bar, cards, flip, seg, keys, order, look, step, groupRank, WORDS };
})(window);
