/* Block walkthrough: a short tour of ONE block's own controls (zoom, column picker, legend, folds, …), built from
   what the block actually contains. Each template registers its features once (a detector + a plain tip in EN and
   中); BlockTour.start(el) asks every detector, keeps the features that are present and visible in that block, and
   runs them through Tour (tour.js) with a lighter veil, a smaller card and step dots. Costs nothing until started.

     BlockTour.register({ id: "sheet-columns", order: 40,
       find: (root) => root.querySelector(".js-colm"),          // Element, list of Elements, or null
       with: (el, root) => [],                                  // optional: neighbours lit together in one step
       title: ["Columns", "列"], text: ["Choose which columns show; drag a header edge to resize.", "…"] });
     BlockTour.start(el, { title: "Items", about: "Every item, one row each.",   // first step: what the block shows
       add: [{ sel: ".my-brush", title: [..], text: [..], after: "chart-hover" }], skip: ["block-hide"] });
     BlockTour.start(el, { steps: [{ sel, title, text }] });     // or your own steps only
     BlockTour.attach(el, opts)                                  // a quiet "?" button in the block's top corner

   Registrations made before this file loads go in window.BlockTourFeatures (an array), so a template never depends
   on load order. Tip text may write keys as {Esc}; they render as <kbd>. Needs tour.js + tour.css + block-tour.css. */
(function (global) {
  const queue = global.BlockTourFeatures = global.BlockTourFeatures || [];
  const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const zhNow = () => (global.G && G.isZh ? G.isZh() : /^zh/.test(document.documentElement.lang || ""));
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
  const pick = (v, zh, el) => SlimText.L(typeof v === "function" ? v(el) : v, (en, z) => (zh && z ? z : en), "BlockTour");
  const kbd = (s) => esc(s).replace(/\{([^}]{1,12})\}/g, "<kbd>$1</kbd>");

  // visible = drawn with a size, not hidden by an ancestor, and inside the block's own box (a scroller may hide it:
  // reveal() brings it in before the step shows)
  function visible(el, root) {
    if (!el || !el.isConnected || !root.contains(el)) return false;
    const r = el.getBoundingClientRect(); if (r.width < 4 || r.height < 4) return false;
    if (el.closest("[hidden], [inert]")) return false;
    for (let n = el; n && n !== root.parentElement; n = n.parentElement) { const cs = getComputedStyle(n); if (cs.visibility === "hidden" || cs.display === "none" || +cs.opacity === 0) return false; }
    const b = root.getBoundingClientRect();
    return r.right > b.left && r.left < b.right && r.bottom > b.top - 2 && r.top < b.bottom + 4000;
  }
  // scroll the block's own scrollers (never the window: the tour does that) so the control is in view
  function reveal(el, root) {
    for (let a = el.parentElement; a && a !== root.parentElement; a = a.parentElement) {
      const cs = getComputedStyle(a);
      if (!/(auto|scroll)/.test(cs.overflowY + cs.overflowX)) continue;
      const ra = a.getBoundingClientRect(), r = el.getBoundingClientRect(), behavior = reduced() ? "auto" : "smooth";
      let dy = 0, dx = 0;
      if (a.scrollHeight > a.clientHeight + 1) { if (r.top < ra.top + 8) dy = r.top - ra.top - 8; else if (r.bottom > ra.bottom - 8) dy = Math.min(r.top - ra.top - 8, r.bottom - ra.bottom + 8); }
      if (a.scrollWidth > a.clientWidth + 1) { if (r.left < ra.left + 8) dx = r.left - ra.left - 8; else if (r.right > ra.right - 8) dx = r.right - ra.right + 8; }
      if (dx || dy) a.scrollBy({ top: dy, left: dx, behavior });
    }
  }
  const asList = (v) => (!v ? [] : v instanceof Element ? [v] : [...v]);

  const BT = {
    features: queue,
    register(f) { const i = queue.findIndex((x) => x.id === f.id); if (i >= 0) queue[i] = f; else queue.push(f); return BT; },
    // the features present in a block, in order: [{ id, el, title, text }]
    detect(root, o = {}) {
      const zh = o.zh ?? zhNow(), used = new Set(), out = [], skip = new Set(o.skip || []);
      const ctx = { root, zh, used, t: (en, z) => (zh ? z || en : en) };
      [...queue].sort((a, b) => (a.order ?? 50) - (b.order ?? 50)).forEach((f) => {
        if (skip.has(f.id) || (f.when && !f.when(root, ctx))) return;
        let found; try { found = asList(f.find(root, ctx)); } catch (err) { console.warn("BlockTour", f.id, err); return; }
        // one step per control: a candidate inside (or around) a control already explained is the same place
        const clash = (n) => [...used].some((u) => u.contains(n) || n.contains(u));
        const el = found.find((n) => !clash(n) && visible(n, root));
        if (!el) return;
        used.add(el);
        const also = f.with ? asList(f.with(el, root)).filter((n) => n !== el && !clash(n) && visible(n, root)) : [];
        also.forEach((n) => used.add(n));
        out.push({ id: f.id, el, with: also, title: pick(f.title, zh, el), text: pick(f.text, zh, el), before: f.before });
      });
      return out;
    },
    // build the step list: about-step, detected features, then the block's own additions (placed after a feature id)
    steps(root, o = {}) {
      const zh = o.zh ?? zhNow();
      const own = (s) => ({ id: s.id, el: s.el || (s.sel ? root.querySelector(s.sel) : null), title: pick(s.title, zh), text: pick(s.text, zh), before: s.before });
      if (o.steps) return o.steps.map(own).filter((s) => s.el && visible(s.el, root));
      const list = BT.detect(root, { zh, skip: o.skip });
      for (const a of o.add || []) {
        const s = own(a); if (!s.el || !visible(s.el, root)) continue;
        const i = a.after === "start" ? 0 : a.after ? list.findIndex((x) => x.id === a.after) + 1 : list.length;
        list.splice(i <= 0 && a.after !== "start" ? list.length : i, 0, s);
      }
      const n = list.length;
      const about = o.about ? pick(o.about, zh) : "";
      const head = { id: "block", el: root, whole: true, title: pick(o.title, zh) || (zh ? "这一块" : "This block"),
        text: (about ? about + " " : "") + (n ? (zh ? `接下来介绍它的 ${n} 个功能，可以边看边试。` : `Next: its ${n} feature${n > 1 ? "s" : ""}, one at a time; try each as you go.`) : (zh ? "这一块没有别的控件。" : "This block has no other controls.")) };
      return [head, ...list];
    },
    start(root, o = {}) {
      if (!root || !global.Tour) return null;
      if (BT.cur) BT.cur.end();
      root.classList.add("bt-live");          // first: hover-only tools must be visible to be detected
      const zh = o.zh ?? zhNow(), steps = BT.steps(root, { ...o, zh });
      const tour = Tour({
        cls: "bt", pad: 6, gap: 12, order: ["bottom", "top", "right", "left"],
        labels: zh ? { back: "上一步", next: "下一步", done: "完成", skip: "", end: "结束讲解" } : { back: "Back", next: "Next", done: "Done", skip: "", end: "End walkthrough" },
        steps: steps.map((s) => ({ el: s.el, with: s.with, title: s.title, body: kbd(s.text),
          before: async () => { if (s.before) await s.before(s.el, root); if (!s.whole) reveal(s.el, root); await new Promise((r) => setTimeout(r, reduced() ? 0 : 40)); } })),
        onEnd: (done) => { root.classList.remove("bt-live"); if (BT.cur === tour) BT.cur = null; o.onEnd?.(done); },
      });
      BT.cur = tour; BT.curSteps = steps; tour.start(0);
      return tour;
    },
    // a quiet "?" in the block's top-right corner (for blocks outside the gallery's panel headers)
    attach(root, o = {}) {
      if (root.querySelector(":scope > .bt-q")) return root.querySelector(":scope > .bt-q");
      const zh = o.zh ?? zhNow(), b = document.createElement("button");
      b.type = "button"; b.className = "bt-q"; b.textContent = "?";
      b.setAttribute("aria-label", zh ? "讲解这一块" : "Tour this block"); b.title = zh ? "讲解这一块：每个控件做什么" : "Tour this block: what each control does";
      b.onclick = (e) => { e.stopPropagation(); BT.start(root, o); };
      if (getComputedStyle(root).position === "static") root.style.position = "relative";
      root.append(b); return b;
    },
  };
  global.BlockTour = BT;
})(window);
