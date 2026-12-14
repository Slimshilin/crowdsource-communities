/* Control kit (templates/controls): behaviour, keyboard and roles for controls.css. No dependencies; uses
   templates/icons (Icons.get) when it is loaded. Labels the kit writes itself come from Controls.L, in the language
   Controls.lang() returns ("en" | "zh"; set it once per site).

   Markup helpers return HTML strings; mount functions take an element and return a small handle.
     Controls.button(label, { variant: "primary"|"quiet"|"danger", size: "sm"|"lg", icon, attrs })
     Controls.busy(button, promiseOrBool)                 loading state that keeps the width; resolves with a pop
     Controls.seg(el, items, value, onChange, { size })   segmented control, roles radiogroup/radio, ← → keys; items
                                                          { v, label, zh }: zh shows when Controls.lang() is "zh"
     Controls.tabs(el, items, value, onChange)            tablist with counts (item.n), ← → keys
     Controls.check(label, checked, attrs) · Controls.toggle(label, on, attrs) · Controls.radios(name, items, value)
     Controls.slider(el, { min, max, step, value, fmt, onInput })
     Controls.range(el, { min, max, step, values: [a, b], hist: [..], fmt, onInput })
     Controls.stepper(el, { min, max, step, value, unit, onChange })
     Controls.search(el, { placeholder, value, count(q) → n, onInput })
     Controls.textarea(el, { placeholder, zhPlaceholder, value, rows, max, onInput })   a comment box (.k-textarea) that grows
     Controls.combo(el, { options: [{ v, label, zh, n }], value, placeholder, zhPlaceholder, onChange })
     Controls.filterChip(el, { label, options: [{ v, label, zh, n }], selected: [], onChange })   label: "text" or [en, zh]
     Controls.menu(anchor, items, { onPick, at: {x, y} }) · Controls.contextMenu(target, items(e) → items, onPick)
     Controls.popover(anchor, html, { title, width }) · Controls.tips(root) · Controls.toast(msg, { kind, action, sticky })
     Controls.overlay(el, { close, anchor, outside }) / Controls.release(el)   a page's own surface joins the Esc stack
     Controls.searchField(label)                         upgrade an existing search label: clear ×, Esc clears, focus halo
     Controls.dialog({ title, body, actions }) · Controls.drawer({ title, body })
     Controls.pager(el, { page, pages, total, per, onChange }) · Controls.crumbs(items) · Controls.kbd("Shift+E")
     Controls.progress(p, { label, kind, indeterminate }) · Controls.ring(p, { size })
     Controls.skeleton(kind, { rows, cols }) · Controls.state(kind, { title, body, actions, tech })
   Every overlay closes on Esc (topmost first) and on a press outside, and gives focus back to what opened it. */
(function () {
  "use strict";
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
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const h = (html) => { const t = document.createElement("template"); t.innerHTML = html.trim(); return t.content.firstElementChild; };
  const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches || document.body.classList.contains("calm") || document.documentElement.classList.contains("swap");
  const FALLBACK = { x: '<path d="m6.5 6.5 11 11m0-11-11 11"/>', ok: '<path d="m5 12.5 4.5 4.5L19 7.5"/>', search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    "chev-down": '<path d="m6 9 6 6 6-6"/>', "chev-left": '<path d="m15 18-6-6 6-6"/>', "chev-right": '<path d="m9 18 6-6-6-6"/>', minus: '<path d="M5 12h14"/>', add: '<path d="M12 5v14M5 12h14"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8v.01"/>', error: '<circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 16v.01"/>', warn: '<path d="M12 4 21 19.5H3z"/><path d="M12 10v4M12 17v.01"/>' };
  const ALIAS = { minus: "remove", error: "error", warn: "warn" };
  const ic = (n, size = 14) => window.Icons && Icons.has(ALIAS[n] || n, "ui") ? Icons.get(ALIAS[n] || n, { size }) :
    `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${FALLBACK[n] || FALLBACK.info}</svg>`;
  const TICK = () => (window.Icons && Icons.bare && Icons.bare("ok")) || '<svg viewBox="0 0 12 12"><path d="M2.5 6.3 5 8.6l4.6-5"/></svg>';
  const L = {
    en: { clear: "Clear", noMatch: "No matches", filter: "Filter", all: "All", selected: "selected", done: "Done", reset: "Reset", close: "Close", prev: "Previous page", next: "Next page",
      showing: (a, b, n) => `${a}–${b} of ${n}`, results: (n) => `${n} found`, page: "Page", search: "Search" },
    zh: { clear: "清除", noMatch: "没有匹配项", filter: "筛选", all: "全部", selected: "已选", done: "完成", reset: "重置", close: "关闭", prev: "上一页", next: "下一页",
      showing: (a, b, n) => `第 ${a}–${b} 条，共 ${n} 条`, results: (n) => `找到 ${n} 个`, page: "第几页", search: "搜索" },
  };
  const C = (window.Controls = { L, ic, esc, lang: () => (document.documentElement.lang || "en").startsWith("zh") ? "zh" : "en" });
  // an item's text in the reader's language: { label, zh }, or a label that is itself [en, zh] / { en, zh }
  const nm = (x) => SlimText.Lz(x && x.label, x && x.zh);
  const t = (k, ...a) => { const d = L[C.lang()] || L.en, v = d[k] ?? L.en[k]; return typeof v === "function" ? v(...a) : v; };
  let uid = 0; const id = (p) => `${p}-${++uid}`;

  /* one ResizeObserver for every thumb and bar in the page */
  const fits = new WeakMap();
  const ro = new ResizeObserver((es) => es.forEach((e) => { const f = fits.get(e.target); f && f(true); }));
  const watch = (el, fn) => { fits.set(el, fn); ro.observe(el); };

  /* overlays: a stack, so Esc and outside presses close the topmost one only */
  const stack = [];
  const open = (el, opts = {}) => {
    const item = { el, close: opts.close, anchor: opts.anchor, opener: document.activeElement, modal: !!opts.modal, outside: opts.outside !== false };
    if (opts.anchor) C.own(el, opts.anchor, opts.close);
    // the button that opened it says so (aria-haspopup, aria-expanded while open)
    const a = opts.anchor; if (a && a.matches && a.matches("button, [role=button]")) { if (!a.hasAttribute("aria-haspopup")) a.setAttribute("aria-haspopup", el.getAttribute("role") === "menu" ? "menu" : "dialog"); a.setAttribute("aria-expanded", "true"); }
    stack.push(item); return item;
  };
  /* ownership: a pop-up (menu, Sample cases, More views) floats in <body>, yet it belongs to the surface it was opened
     from (a kept card, a pinned card, a drawer). The owner is the anchor's chain of ancestors when it opened, so a view
     that redraws its own button still owns its open pop-up. */
  const owned = new Map();
  const chain = (n) => { const a = []; for (; n && n !== document; n = n.parentNode || n.host) a.push(n); return a; };
  C.own = (layer, anchor, close) => {
    if (owned.size > 40) for (const l of [...owned.keys()]) if (!l.isConnected) owned.delete(l);
    // resolved now: a pop-up opened from another pop-up keeps its owner even after that one closes
    if (layer && anchor) { const up = chain(anchor), o = ownerOf(up); owned.set(layer, { up: o ? up.concat(o) : up, close }); } return layer; };
  function ownerOf(nodes) { for (const n of nodes) { const o = owned.get(n); if (o) return o.up; } return null; }
  // whether an event (or a node) is inside el: its path as dispatched (a handler that re-renders the target leaves it
  // detached, and target.closest() then finds nothing) or a pop-up that el's controls opened, at any depth
  C.within = (el, x) => {
    if (!el || !x) return false;
    let nodes = x.composedPath ? x.composedPath() : chain(x);
    for (let i = 0; i < 8 && nodes; i++) { if (nodes.includes(el)) return true; nodes = ownerOf(nodes); }
    return false;
  };
  // a language or theme switch redraws every block: the pop-ups opened from the old drawing close first
  C.closeOwned = () => { C.closeAll(); for (const [layer, o] of [...owned].reverse()) { owned.delete(layer); if (!layer.isConnected) continue; const it = stack.find((s) => s.el === layer); (it && it.close) ? it.close() : o.close ? o.close() : layer.remove(); } };
  // close the pop-ups el's controls opened (el is closing: its controls must not outlive it), topmost first
  C.closeWithin = (el) => {
    for (const [layer, o] of [...owned].reverse()) {
      if (!layer.isConnected) { owned.delete(layer); continue; }
      if (layer !== el && C.within(el, layer) && !el.contains(layer)) { owned.delete(layer); const it = stack.find((s) => s.el === layer); (it && it.close) ? it.close() : o.close ? o.close() : layer.remove(); }
    }
  };
  const closeTop = () => { const it = stack[stack.length - 1]; if (it) it.close(); };
  const drop = (el) => { const i = stack.findIndex((s) => s.el === el); if (i < 0) return; const it = stack.splice(i, 1)[0]; if (it.anchor && it.anchor.getAttribute && it.anchor.getAttribute("aria-expanded") === "true") it.anchor.setAttribute("aria-expanded", "false"); if (it.opener && it.opener.focus && document.contains(it.opener)) it.opener.focus({ preventScroll: true }); };
  // Esc closes the topmost overlay only; a search field with text inside it clears first
  addEventListener("keydown", (e) => { if (e.key !== "Escape" || !stack.length) return; const f = e.target.closest && e.target.closest(".k-field"); if (f && e.target.value) return; e.stopPropagation(); closeTop(); }, true);
  addEventListener("pointerdown", (e) => { const it = stack[stack.length - 1]; if (!it || it.modal || !it.outside) return; if (C.within(it.el, e) || C.within(it.anchor, e)) return; it.close(); }, true);
  C.closeAll = () => { let n = stack.length; while (stack.length && n--) closeTop(); };
  // a surface made elsewhere (a page's own popover or menu) joins the stack: Esc order and focus return like the kit's.
  // outside: false when it already closes itself on a press outside. Call Controls.release(el) whenever it closes.
  C.overlay = (el, o = {}) => { if (!stack.some((s) => s.el === el)) open(el, o); return el; };
  C.release = (el) => drop(el);
  const place = (el, anchor, at) => {
    const r = at ? { left: at.x, right: at.x, top: at.y, bottom: at.y } : anchor.getBoundingClientRect(), w = el.offsetWidth, hh = el.offsetHeight;
    let x = r.left, y = r.bottom + 6;
    if (x + w > innerWidth - 8) x = Math.max(8, (at ? at.x : r.right) - w);
    if (y + hh > innerHeight - 8) y = Math.max(8, r.top - hh - 6);
    el.style.left = x + "px"; el.style.top = y + "px";
  };

  /* ---------- buttons ---------- */
  C.button = (label, o = {}) => `<button type="button" class="btn${o.variant ? " " + o.variant : ""}${o.size ? " " + o.size : ""}${label ? "" : " ibtn"}"${label ? "" : ` aria-label="${esc(o.title || "")}"`}${o.title ? ` data-tip="${esc(o.title)}"` : ""} ${o.attrs || ""}>${o.icon ? ic(o.icon, o.size === "sm" ? 12 : o.size === "lg" ? 16 : 14) : ""}${label ? `<span>${label}</span>` : ""}</button>`;
  // the same button as an element, with its click wired (Controls.button returns an HTML string)
  C.buttonEl = (label, o = {}) => { const t = document.createElement("template"); t.innerHTML = C.button(label, o).trim(); const b = t.content.firstElementChild;
    if (o.onClick) b.addEventListener("click", o.onClick); return b; };
  C.busy = (btn, work) => {
    btn.classList.add("busy"); btn.setAttribute("aria-busy", "true");
    const end = (ok) => { btn.classList.remove("busy"); btn.removeAttribute("aria-busy"); if (ok !== false && !reduced()) { btn.classList.remove("done-flash"); void btn.offsetWidth; btn.classList.add("done-flash"); } };
    if (work && typeof work.then === "function") return work.then((v) => { end(true); return v; }, (err) => { end(false); throw err; });
    if (work === false) end(true);
  };

  /* ---------- segmented control and tabs ---------- */
  function sliding(el, cls, items, value, onChange, o = {}) {
    const isSeg = cls === "seg";
    el.classList.add(cls); if (o.size) el.classList.add(o.size);
    el.setAttribute("role", isSeg ? "radiogroup" : "tablist"); if (o.label) el.setAttribute("aria-label", SlimText.L(o.label));
    // o.tx (en, zh) => html when the page has its own helper; without it an item's zh shows on a Chinese page
    const lab = (it) => (o.tx ? o.tx(it.label, it.zh) : esc(nm(it)));
    el.innerHTML = (isSeg ? `<span class="thumb" aria-hidden="true"></span>` : "") + items.map((it) => `<button type="button" role="${isSeg ? "radio" : "tab"}" data-v="${esc(it.v)}"${it.tip ? ` data-tip="${esc(it.tip)}"` : ""}${it.tipZh ? ` data-tip-zh="${esc(it.tipZh)}"` : ""}${it.disabled ? " disabled" : ""}>${lab(it)}${it.n != null ? `<span class="n">${esc(it.n)}</span>` : ""}</button>`).join("") + (isSeg ? "" : `<span class="bar" aria-hidden="true"></span>`);
    const mark = isSeg ? el.firstElementChild : el.lastElementChild;
    // a pick glides the thumb; a resize, a font load or a language switch (snap) moves it in place
    const fit = (snap) => { const b = el.querySelector("button.on"); if (!b || !b.offsetWidth) return;
      // (tabs wrap in a narrow host too: the bar sits under the chosen tab's own line)
      const w = b.offsetWidth + "px", tr = isSeg ? `translate(${b.offsetLeft}px, ${b.offsetTop - 2}px)` : `translate(${b.offsetLeft}px, ${b.offsetTop + b.offsetHeight - el.clientHeight}px)`; if (mark.style.width === w && mark.style.transform === tr) return;
      if (snap) { mark.style.transition = "none"; requestAnimationFrame(() => requestAnimationFrame(() => (mark.style.transition = ""))); }
      mark.style.width = w; mark.style.transform = tr; };
    const btns = () => [...el.querySelectorAll("button")];
    const set = (v, fire, snap) => {
      btns().forEach((b) => { const on = b.dataset.v === String(v); b.classList.toggle("on", on); b.setAttribute(isSeg ? "aria-checked" : "aria-selected", on); b.tabIndex = on ? 0 : -1; });
      fit(snap); if (fire && onChange) onChange(v);
    };
    el.onclick = (e) => { const b = e.target.closest("button"); if (b && el.contains(b) && !b.disabled) set(b.dataset.v, true); };
    el.onkeydown = (e) => {
      const k = e.key; if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(k)) return;
      const bs = btns().filter((b) => !b.disabled), i = bs.indexOf(document.activeElement); if (i < 0) return;
      const j = k === "Home" ? 0 : k === "End" ? bs.length - 1 : (i + (k === "ArrowRight" ? 1 : -1) + bs.length) % bs.length;
      e.preventDefault(); bs[j].focus(); set(bs[j].dataset.v, true);
    };
    set(value, false, true); watch(el, fit);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
    return (el.__k = { set: (v) => set(v, false), get: () => el.querySelector("button.on")?.dataset.v, fit, el });
  }
  // after a language switch, labels change width without the control changing size: refit every thumb and bar once
  C.refit = (root = document) => root.querySelectorAll(".seg, .tabs").forEach((e) => e.__k && e.__k.fit(true));
  C.seg = (el, items, value, onChange, o) => sliding(el, "seg", items, value, onChange, o);
  C.tabs = (el, items, value, onChange, o) => sliding(el, "tabs", items, value, onChange, o);

  /* ---------- checkbox, toggle, radio ---------- */
  C.check = (label, checked, attrs = "") => `<label class="ck"><input type="checkbox" ${checked ? "checked" : ""} ${attrs}><span class="box">${TICK()}</span><span>${label}</span></label>`;
  C.toggle = (label, on, attrs = "") => `<label class="k-tgl"><input type="checkbox" role="switch" ${on ? "checked" : ""} ${attrs}><span class="tr"></span><span>${label}</span></label>`;
  C.radios = (name, items, value) => `<div class="k-radios" role="radiogroup">${items.map((it) => `<label class="k-rdo"><input type="radio" name="${esc(name)}" value="${esc(it.v)}" ${String(it.v) === String(value) ? "checked" : ""}><span class="dot"></span><span>${it.label}</span></label>`).join("")}</div>`;

  /* ---------- sliders ---------- */
  const dec = (s) => (String(s).split(".")[1] || "").length;
  C.slider = (el, o) => {
    const fmt = o.fmt || ((v) => v);
    el.classList.add("k-sld");
    el.innerHTML = `<input type="range" min="${o.min}" max="${o.max}" step="${o.step || 1}" value="${o.value}"${o.label ? ` aria-label="${esc(o.label)}"` : ""}><span class="v" aria-hidden="true"></span>`;
    const inp = el.firstElementChild, out = el.lastElementChild;
    const upd = (fire) => { const v = +inp.value, p = ((v - o.min) / (o.max - o.min)) * 100; inp.style.setProperty("--p", p + "%"); out.textContent = fmt(v); inp.setAttribute("aria-valuetext", fmt(v)); if (fire && o.onInput) o.onInput(v); };
    inp.oninput = () => upd(true); upd(false);
    return { get: () => +inp.value, set: (v) => { inp.value = v; upd(false); } };
  };
  C.range = (el, o) => {
    const fmt = o.fmt || ((v) => v), step = o.step || 1, span = o.max - o.min, d = dec(step);
    let vals = o.values.slice();
    el.classList.add("k-range");
    el.innerHTML = `${o.hist ? `<div class="hist" aria-hidden="true">${o.hist.map(() => "<i></i>").join("")}</div>` : ""}<div class="track"><span class="fill"></span>
      <span class="th" role="slider" tabindex="0" aria-label="${esc(o.labels ? o.labels[0] : "From")}"></span><span class="th" role="slider" tabindex="0" aria-label="${esc(o.labels ? o.labels[1] : "To")}"></span></div><div class="rd"><b></b><span class="mid"></span><b></b></div>`;
    const track = el.querySelector(".track"), fill = el.querySelector(".fill"), ths = [...el.querySelectorAll(".th")], bars = [...el.querySelectorAll(".hist i")], rd = el.querySelectorAll(".rd b"), mid = el.querySelector(".rd .mid");
    const mx = o.hist ? Math.max(...o.hist, 1) : 1;
    bars.forEach((b, i) => (b.style.height = Math.max(4, (o.hist[i] / mx) * 100) + "%"));
    const snap = (v) => +Math.min(o.max, Math.max(o.min, Math.round((v - o.min) / step) * step + o.min)).toFixed(d);
    const draw = (fire) => {
      const p = vals.map((v) => ((v - o.min) / span) * 100);
      fill.style.left = p[0] + "%"; fill.style.width = p[1] - p[0] + "%";
      ths.forEach((th, i) => { th.style.left = p[i] + "%"; th.setAttribute("aria-valuemin", o.min); th.setAttribute("aria-valuemax", o.max); th.setAttribute("aria-valuenow", vals[i]); th.setAttribute("aria-valuetext", fmt(vals[i])); });
      rd[0].textContent = fmt(vals[0]); rd[1].textContent = fmt(vals[1]);
      if (o.hist) { const n = o.hist.length; let inN = 0, tot = 0; bars.forEach((b, i) => { const x0 = o.min + (span * i) / n, x1 = o.min + (span * (i + 1)) / n, on = x1 > vals[0] && x0 < vals[1]; b.classList.toggle("in", on); tot += o.hist[i]; if (on) inN += o.hist[i]; }); mid.textContent = o.countText ? o.countText(inN, tot) : `${inN} / ${tot}`; }
      if (fire && o.onInput) o.onInput(vals.slice());
    };
    const setV = (i, v) => { v = snap(v); if (i === 0) v = Math.min(v, vals[1]); else v = Math.max(v, vals[0]); if (v !== vals[i]) { vals[i] = v; draw(true); } };
    ths.forEach((th, i) => {
      th.onpointerdown = (e) => { e.preventDefault(); th.setPointerCapture(e.pointerId); th.classList.add("drag"); th.focus({ preventScroll: true });
        const r = track.getBoundingClientRect();
        th.onpointermove = (m) => setV(i, o.min + ((m.clientX - r.left) / r.width) * span);
        th.onpointerup = () => { th.classList.remove("drag"); th.onpointermove = th.onpointerup = null; }; };
      th.onkeydown = (e) => { const big = e.shiftKey ? 10 : 1, k = e.key;
        const dv = k === "ArrowRight" || k === "ArrowUp" ? step * big : k === "ArrowLeft" || k === "ArrowDown" ? -step * big : null;
        if (dv != null) { e.preventDefault(); setV(i, vals[i] + dv); } else if (k === "Home") { e.preventDefault(); setV(i, o.min); } else if (k === "End") { e.preventDefault(); setV(i, o.max); } };
    });
    track.onpointerdown = (e) => { if (e.target.classList.contains("th")) return; const r = track.getBoundingClientRect(), v = o.min + ((e.clientX - r.left) / r.width) * span; setV(Math.abs(v - vals[0]) < Math.abs(v - vals[1]) ? 0 : 1, v); };
    draw(false);
    return { get: () => vals.slice(), set: (v) => { vals = v.slice(); draw(false); } };
  };

  /* ---------- stepper, search, combobox ---------- */
  C.stepper = (el, o) => {
    const step = o.step || 1, d = dec(step);
    el.classList.add("k-step"); el.setAttribute("role", "group");
    el.innerHTML = `<button type="button" aria-label="−">${ic("minus", 14)}</button><input type="number" inputmode="decimal" min="${o.min}" max="${o.max}" step="${step}" value="${o.value}"${o.label ? ` aria-label="${esc(o.label)}"` : ""}>${o.unit ? `<span class="u">${esc(o.unit)}</span>` : ""}<button type="button" aria-label="+">${ic("add", 14)}</button>`;
    const [dn, up] = el.querySelectorAll("button"), inp = el.querySelector("input");
    let v = +o.value;
    const show = () => { inp.value = v.toFixed(d); dn.disabled = v <= o.min; up.disabled = v >= o.max; };
    const set = (n, fire = true) => { if (!isFinite(n)) { el.classList.remove("bad"); void el.offsetWidth; el.classList.add("bad"); show(); return; } n = +Math.min(o.max, Math.max(o.min, n)).toFixed(d); const ch = n !== v; v = n; el.classList.remove("bad"); show(); if (ch && fire && o.onChange) o.onChange(v); };
    let hold = 0; const rep = (dir) => { set(v + dir * step); hold = setTimeout(() => (hold = setInterval(() => set(v + dir * step), 60)), 380); };
    const stop = () => { clearTimeout(hold); clearInterval(hold); };
    dn.onpointerdown = () => rep(-1); up.onpointerdown = () => rep(1);
    [dn, up].forEach((b) => { b.onpointerup = b.onpointerleave = stop; b.onkeydown = (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); set(v + (b === up ? 1 : -1) * step); } }; });
    inp.onkeydown = (e) => { if (e.key === "ArrowUp" || e.key === "ArrowDown") { e.preventDefault(); set(v + (e.key === "ArrowUp" ? 1 : -1) * step * (e.shiftKey ? 10 : 1)); } if (e.key === "Enter") set(parseFloat(inp.value)); };
    inp.onchange = () => set(parseFloat(inp.value));
    show();
    return { get: () => v, set: (n) => set(n, false) };
  };
  C.search = (el, o = {}) => {
    el.classList.add("k-field"); el.setAttribute("role", "search");
    // the placeholder of the current language (C.lang()); data-en-ph / data-zh-ph let a page swap it on a switch
    const ph = C.lang() === "zh" && o.zhPlaceholder ? o.zhPlaceholder : o.placeholder || "";
    el.innerHTML = `${ic("search", 14)}<input type="search" placeholder="${esc(ph)}"${o.zhPlaceholder ? ` data-zh-ph="${esc(o.zhPlaceholder)}" data-en-ph="${esc(o.placeholder || "")}"` : ""} value="${esc(o.value || "")}" aria-label="${esc(SlimText.L(o.label) || ph || t("search"))}"><span class="meta" aria-live="polite"></span><button type="button" class="clr" aria-label="${esc(t("clear"))}">${ic("x", 12)}</button>`;
    const inp = el.querySelector("input"), meta = el.querySelector(".meta"), clr = el.querySelector(".clr");
    let tm = 0;
    const upd = (fire) => { const q = inp.value; el.classList.toggle("has", !!q); if (o.count) meta.textContent = q ? t("results", o.count(q)) : ""; if (fire && o.onInput) { clearTimeout(tm); tm = setTimeout(() => o.onInput(q), o.debounce ?? 80); } };
    inp.oninput = () => upd(true);
    inp.onkeydown = (e) => { if (e.key === "Escape" && inp.value) { e.stopPropagation(); inp.value = ""; upd(true); } };
    clr.onclick = () => { inp.value = ""; upd(true); inp.focus(); };
    upd(false);
    return { input: inp, get: () => inp.value, set: (q) => { inp.value = q; upd(true); } };
  };
  // a comment box: el is a <textarea> (or a host that gets one); it grows with its text up to o.max px, then scrolls
  C.textarea = (el, o = {}) => {
    const ta = el.tagName === "TEXTAREA" ? el : el.appendChild(document.createElement("textarea"));
    ta.classList.add("k-textarea"); ta.rows = o.rows || 2;
    const ph = C.lang() === "zh" && o.zhPlaceholder ? o.zhPlaceholder : o.placeholder || "";
    if (ph) ta.placeholder = ph; if (o.zhPlaceholder) { ta.dataset.zhPh = o.zhPlaceholder; ta.dataset.enPh = o.placeholder || ""; }
    if (o.label || o.placeholder) ta.setAttribute("aria-label", o.label || o.placeholder);
    if (o.value != null) ta.value = o.value;
    if (o.max) ta.style.maxHeight = o.max + "px";
    const fit = () => { ta.style.height = "auto"; ta.style.height = Math.min(ta.scrollHeight + 2, o.max || 240) + "px"; };
    let tm = 0;
    ta.addEventListener("input", () => { fit(); if (o.onInput) { clearTimeout(tm); tm = setTimeout(() => o.onInput(ta.value), o.debounce ?? 200); } });
    requestAnimationFrame(fit);
    return { input: ta, get: () => ta.value, set: (v) => { ta.value = v; fit(); } };
  };
  // upgrade a page's own search label (<label class="x"><svg/><input type="search"></label>) in place: a clear ×,
  // Esc clears, the kit's focus halo; the page keeps its classes, geometry and its own input handler
  C.searchField = (label) => {
    if (!label || label.__kSearch) return label; label.__kSearch = true;
    const inp = label.querySelector("input"); if (!inp) return label;
    label.classList.add("k-field", "k-up");
    const clr = h(`<button type="button" class="clr" aria-label="${esc(t("clear"))}">${ic("x", 12)}</button>`); label.append(clr);
    const upd = () => label.classList.toggle("has", !!inp.value);
    const fire = () => { inp.value = ""; upd(); inp.dispatchEvent(new Event("input", { bubbles: true })); inp.dispatchEvent(new Event("change", { bubbles: true })); };
    inp.addEventListener("input", upd);
    inp.addEventListener("keydown", (e) => { if (e.key === "Escape" && inp.value) { e.preventDefault(); e.stopPropagation(); fire(); } });
    clr.addEventListener("click", (e) => { e.preventDefault(); e.stopPropagation(); fire(); inp.focus(); });
    upd(); return label;
  };
  const hi = (label, q) => { if (!q) return esc(label); const i = label.toLowerCase().indexOf(q.toLowerCase()); return i < 0 ? esc(label) : esc(label.slice(0, i)) + `<mark>${esc(label.slice(i, i + q.length))}</mark>` + esc(label.slice(i + q.length)); };
  C.combo = (el, o) => {
    const lid = id("k-lb");
    el.classList.add("k-combo");
    el.innerHTML = `<div class="k-field"><input type="text" role="combobox" aria-expanded="false" aria-controls="${lid}" aria-autocomplete="list" placeholder="${esc(SlimText.Lz(o.placeholder, o.zhPlaceholder))}"${o.label ? ` aria-label="${esc(SlimText.L(o.label))}"` : ""}>${ic("chev-down", 14).replace("<svg", '<svg class="cv"')}</div>`;
    const inp = el.querySelector("input"), field = el.firstElementChild;
    let val = o.value, list = null, act = 0, shown = [];
    const lab = (v) => nm(o.options.find((x) => String(x.v) === String(v)));
    inp.value = lab(val);
    const render = () => {
      const q = inp.dataset.typed ? inp.value.trim() : "";
      shown = o.options.filter((x) => !q || nm(x).toLowerCase().includes(q.toLowerCase()) || String(x.v).toLowerCase().includes(q.toLowerCase()));
      act = Math.max(0, Math.min(act, shown.length - 1));
      list.innerHTML = shown.length ? shown.map((x, i) => `<div role="option" id="${lid}-${i}" data-i="${i}" aria-selected="${String(x.v) === String(val)}" class="${i === act ? "act" : ""}">${hi(nm(x), q)}${x.n != null ? `<span class="n">${esc(x.n)}</span>` : ""}</div>`).join("") : `<div class="none">${esc(t("noMatch"))}</div>`;
      inp.setAttribute("aria-activedescendant", shown.length ? `${lid}-${act}` : "");
      const a = list.querySelector(".act"); a && a.scrollIntoView({ block: "nearest" });
    };
    const close = () => { if (!list) return; const l = list; list = null; l.remove(); drop(l); inp.setAttribute("aria-expanded", "false"); el.classList.remove("open"); delete inp.dataset.typed; inp.value = lab(val); };
    const openL = () => {
      if (list) return; list = h(`<div class="k-list" role="listbox" id="${lid}"></div>`); document.body.append(list);
      list.style.minWidth = field.offsetWidth + "px"; act = Math.max(0, o.options.findIndex((x) => String(x.v) === String(val)));
      render(); place(list, field); open(list, { close, anchor: el }); inp.setAttribute("aria-expanded", "true"); el.classList.add("open");
      list.onpointerdown = (e) => e.preventDefault();
      list.onclick = (e) => { const r = e.target.closest("[role=option]"); if (r) pick(shown[+r.dataset.i]); };
    };
    const pick = (x) => { if (!x) return; val = x.v; close(); if (o.onChange) o.onChange(val); };
    inp.onfocus = () => { inp.select(); };
    inp.onclick = () => (list ? close() : openL());
    inp.oninput = () => { inp.dataset.typed = "1"; openL(); act = 0; render(); };
    inp.onkeydown = (e) => {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); if (!list) return openL(); act = (act + (e.key === "ArrowDown" ? 1 : -1) + shown.length) % Math.max(1, shown.length); render(); }
      else if (e.key === "Enter") { if (list) { e.preventDefault(); pick(shown[act]); } }
      else if (e.key === "Tab") close();
    };
    inp.onblur = () => setTimeout(() => { if (list && !list.contains(document.activeElement)) close(); }, 120);
    return { get: () => val, set: (v) => { val = v; inp.value = lab(v); } };
  };

  /* ---------- filter chip: a chip that opens a checklist with counts ---------- */
  C.filterChip = (el, o) => {
    let sel = new Set(o.selected || []);
    const draw = () => {
      const n = sel.size, names = o.options.filter((x) => sel.has(x.v)).map(nm);
      el.classList.add("chip", "filt", "act"); el.classList.toggle("on", n > 0); el.type = "button";
      el.setAttribute("aria-haspopup", "listbox");
      el.innerHTML = `<span>${esc(SlimText.L(o.label))}${n ? `: ${esc(n === 1 ? names[0] : `${n} ${t("selected")}`)}` : ""}</span>${n ? "" : `<span class="n">${o.options.length}</span>`}${ic("chev-down", 12).replace("<svg", '<svg class="cv"')}`;
    };
    let pop = null;
    const close = () => { if (!pop) return; const p = pop; pop = null; p.remove(); drop(p); el.setAttribute("aria-expanded", "false"); };
    el.onclick = () => {
      if (pop) return close();
      pop = h(`<div class="k-list" role="listbox" aria-multiselectable="true" style="width:260px"><div class="k-field js-q"></div><div class="js-items"></div><div class="foot"><button type="button" class="btn sm quiet js-reset">${esc(t("reset"))}</button><button type="button" class="btn sm primary js-done">${esc(t("done"))}</button></div></div>`);
      document.body.append(pop);
      const s = C.search(pop.querySelector(".js-q"), { placeholder: t("filter") + "…", onInput: () => items(), debounce: 0 });
      const items = () => { const q = s.get().toLowerCase(), list = o.options.filter((x) => !q || nm(x).toLowerCase().includes(q));
        pop.querySelector(".js-items").innerHTML = list.length ? list.map((x) => `<label class="ck"><input type="checkbox" value="${esc(x.v)}" ${sel.has(x.v) ? "checked" : ""}><span class="box">${TICK()}</span><span>${hi(nm(x), q)}</span><span class="n">${esc(x.n ?? "")}</span></label>`).join("") : `<div class="none">${esc(t("noMatch"))}</div>`; };
      items();
      pop.onchange = (e) => { const c = e.target.closest("input[type=checkbox]"); if (!c) return; const opt = o.options.find((x) => String(x.v) === c.value); if (c.checked) sel.add(opt.v); else sel.delete(opt.v); draw(); o.onChange && o.onChange([...sel]); };
      pop.querySelector(".js-reset").onclick = () => { sel.clear(); items(); draw(); o.onChange && o.onChange([]); };
      pop.querySelector(".js-done").onclick = close;
      place(pop, el); open(pop, { close, anchor: el }); el.setAttribute("aria-expanded", "true");
      setTimeout(() => s.input.focus(), 30);
    };
    draw();
    return { get: () => [...sel], set: (a) => { sel = new Set(a); draw(); } };
  };

  /* ---------- menus ---------- */
  C.menu = (anchor, items, o = {}) => {
    C.closeAll();
    const m = h(`<div class="k-menu" role="menu"></div>`);
    m.innerHTML = items.map((it, i) => it === "-" ? `<div class="sep" role="separator"></div>` : it.header ? `<div class="hd">${esc(it.header)}</div>` :
      `<button type="button" role="menuitem" data-i="${i}" class="${it.danger ? "danger" : ""}"${it.disabled ? ' aria-disabled="true"' : ""} tabindex="-1">${it.icon ? ic(it.icon, 15) : ""}<span>${it.label}</span>${it.kbd ? `<span class="kb">${esc(it.kbd)}</span>` : ""}</button>`).join("");
    document.body.append(m); place(m, anchor, o.at);
    const rows = () => [...m.querySelectorAll('[role=menuitem]:not([aria-disabled="true"])')];
    let k = -1; const focus = (j) => { const r = rows(); if (!r.length) return; k = (j + r.length) % r.length; r.forEach((x, i) => x.classList.toggle("act", i === k)); r[k].focus({ preventScroll: true }); };
    const close = () => { if (!m.isConnected) return; m.remove(); drop(m); };
    open(m, { close, anchor });
    m.onclick = (e) => { const b = e.target.closest("[role=menuitem]"); if (!b) return; const it = items[+b.dataset.i]; close(); if (it.onPick) it.onPick(); if (o.onPick) o.onPick(it); };
    m.onkeydown = (e) => { if (e.key === "ArrowDown") { e.preventDefault(); focus(k + 1); } else if (e.key === "ArrowUp") { e.preventDefault(); focus(k - 1); } else if (e.key === "Home") { e.preventDefault(); focus(0); } else if (e.key === "End") { e.preventDefault(); focus(-1); } else if (e.key === "Tab") close(); };
    if (o.keyboard !== false) setTimeout(() => focus(0), 0);
    return { close, el: m };
  };
  C.contextMenu = (target, itemsFor, onPick) => {
    target.addEventListener("contextmenu", (e) => { const items = itemsFor(e); if (!items) return; e.preventDefault(); C.menu(target, items, { onPick, at: { x: e.clientX, y: e.clientY }, keyboard: false }); });
  };

  /* ---------- popover and tooltips ---------- */
  C.popover = (anchor, html, o = {}) => {
    C.closeAll();
    const p = h(`<div class="k-pop" role="dialog"${o.title ? ` aria-label="${esc(o.title)}"` : ""}${o.width ? ` style="width:${o.width}px"` : ""}>${o.title ? `<h4>${o.title}</h4>` : ""}<button type="button" class="btn quiet ibtn sm x" aria-label="${esc(t("close"))}">${ic("x", 12)}</button>${html}</div>`);
    document.body.append(p); place(p, anchor);
    const close = () => { if (!p.isConnected) return; p.remove(); drop(p); anchor.setAttribute && anchor.setAttribute("aria-expanded", "false"); };
    p.querySelector(".x").onclick = close; open(p, { close, anchor }); anchor.setAttribute && anchor.setAttribute("aria-expanded", "true");
    return { el: p, close };
  };
  // [data-k-tip] tooltips: ~350 ms before the first one, then instant while moving between neighbours, where the same
  // card glides over with the new text (leaving a target hides it only after a short grace); they follow the pointer,
  // size to their text (controls.css) and stay inside the window. Clicking an element with data-k-pin pins its tip
  // until × or Esc.
  C.tips = (root = document) => {
    if (root.__kTips) return; root.__kTips = true;
    let tip = null, cur = null, warm = 0, tm = 0, gr = 0, gt = 0, side = 1, at = null, px = 0, py = 0;
    const el = () => tip || (tip = document.body.appendChild(h(`<div class="k-tip" role="tooltip"></div>`)));
    const pos = (x, y) => { const t2 = el(), w = t2.offsetWidth, hh = t2.offsetHeight; const lx = (s) => (s > 0 ? x + 14 : x - w - 12), ok = (l) => l >= 8 && l + w <= innerWidth - 8;
      if (!ok(lx(side)) && ok(lx(-side))) side = -side;
      const l = Math.round(Math.max(8, Math.min(innerWidth - w - 8, lx(side)))); let tp = y + 16; if (tp + hh > innerHeight - 8) tp = y - hh - 12; tp = Math.round(Math.max(8, tp));
      if (at && t2.classList.contains("on") && Math.hypot(l - at[0], tp - at[1]) > 24 && !reduced()) { t2.classList.add("glide"); clearTimeout(gt); gt = setTimeout(() => t2.classList.remove("glide"), 260); }
      at = [l, tp]; t2.style.left = l + "px"; t2.style.top = tp + "px"; };
    const text = (a) => (C.lang() === "zh" && a.dataset.kTipZh) || a.dataset.kTip;
    const hide = () => { clearTimeout(tm); clearTimeout(gr); if (tip && !tip.classList.contains("pinned")) tip.classList.remove("on", "glide"); cur = null; at = null; side = 1; warm = performance.now(); };
    root.addEventListener("pointerover", (e) => {
      const a = e.target.closest && e.target.closest("[data-k-tip]"); if (!a || a === cur || (tip && tip.classList.contains("pinned"))) return;
      cur = a; clearTimeout(tm); clearTimeout(gr); px = e.clientX; py = e.clientY;
      const show = () => { if (cur !== a) return; el().innerHTML = text(a); pos(px, py); if (!tip.classList.contains("on")) document.dispatchEvent(new CustomEvent("slim-tip", { detail: { el: tip } })); tip.classList.add("on"); };
      const shown = (tip && tip.classList.contains("on")) || document.querySelector(".ch-tip.on:not(.ch-pincard), #tip.on");
      performance.now() - warm < 600 || shown ? show() : (tm = setTimeout(show, 350));
    });
    root.addEventListener("pointermove", (e) => { px = e.clientX; py = e.clientY; if (cur && tip && tip.classList.contains("on") && !tip.classList.contains("pinned")) pos(px, py); });
    root.addEventListener("pointerout", (e) => { const a = e.target.closest && e.target.closest("[data-k-tip]"); if (a && a === cur && !a.contains(e.relatedTarget)) { cur = null; clearTimeout(tm); clearTimeout(gr); gr = setTimeout(hide, 180); } });
    root.addEventListener("focusin", (e) => { const a = e.target.closest && e.target.closest("[data-k-tip]"); if (!a) return; const r = a.getBoundingClientRect(); cur = a; el().innerHTML = text(a); pos(r.left, r.bottom - 8); tip.classList.add("on"); });
    root.addEventListener("focusout", hide);
    document.addEventListener("slim-tip", (e) => { const d = e.detail; if (tip && d.el !== tip && tip.classList.contains("on") && !tip.classList.contains("pinned")) { d.warm = true; hide(); } });
    root.addEventListener("click", (e) => {
      const a = e.target.closest && e.target.closest("[data-k-pin]"); if (!a) return;
      const t2 = el(); t2.innerHTML = text(a) + `<button type="button" class="btn quiet ibtn sm x" aria-label="${esc(t("close"))}">${ic("x", 12)}</button>`;
      const r = a.getBoundingClientRect(); pos(r.right - 10, r.bottom - 10); t2.classList.add("on", "pinned");
      const close = () => { t2.classList.remove("pinned", "on"); drop(t2); };
      t2.querySelector(".x").onclick = close; open(t2, { close, anchor: a });
    });
    addEventListener("scroll", () => hide(), true);
  };

  /* ---------- toast: only for what the reader can't see (saved, copied, background work, errors) ---------- */
  C.toast = (msg, o = {}) => {
    let box = document.getElementById("k-toasts"); if (!box) { box = h('<div id="k-toasts" role="status" aria-live="polite"></div>'); document.body.append(box); }
    const kind = o.kind || "info", icon = { ok: "ok", error: "error", warn: "warn", info: "info" }[kind];
    const el = h(`<div class="k-toast ${kind}"${kind === "error" ? ' role="alert"' : ""}>${ic(icon, 16)}<span>${msg}</span>${o.action ? `<button type="button" class="btn sm quiet js-act">${esc(o.action.label)}</button>` : ""}${o.sticky || kind === "error" ? `<button type="button" class="btn quiet ibtn sm js-x" aria-label="${esc(t("close"))}">${ic("x", 12)}</button>` : ""}</div>`);
    box.append(el);
    const bye = () => { if (!el.isConnected) return; el.classList.add("out"); setTimeout(() => el.remove(), 260); };
    el.querySelector(".js-act") && (el.querySelector(".js-act").onclick = () => { bye(); o.action.run(); });
    el.querySelector(".js-x") && (el.querySelector(".js-x").onclick = bye);
    if (!o.sticky && kind !== "error") setTimeout(bye, o.ms || 2600);
    return { close: bye };
  };

  /* ---------- dialog: modal, focus kept inside, Esc or backdrop closes ---------- */
  const trap = (box) => box.addEventListener("keydown", (e) => {
    if (e.key !== "Tab") return; const f = [...box.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])')].filter((x) => !x.disabled && x.offsetParent);
    if (!f.length) return; const a = f[0], z = f[f.length - 1];
    if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
  });
  function modal(box, focusSel) {
    C.closeAll();
    const back = h(`<div class="k-back"></div>`); document.body.append(back, box); trap(box);
    const close = () => { if (!box.isConnected || box.classList.contains("out")) return; box.classList.add("out"); back.classList.add("out"); setTimeout(() => { box.remove(); back.remove(); }, reduced() ? 0 : 280); drop(box); };
    back.onclick = close; open(box, { close, modal: true });
    setTimeout(() => (box.querySelector(focusSel) || box.querySelector("button")).focus({ preventScroll: true }), 30);
    return close;
  }
  C.dialog = (o) => {
    const tid = id("k-dt");
    const box = h(`<div class="k-dlg" role="${o.alert ? "alertdialog" : "dialog"}" aria-modal="true" aria-labelledby="${tid}"><h3 id="${tid}">${o.title}</h3><div class="body">${o.body || ""}</div><div class="acts"></div></div>`);
    const acts = box.querySelector(".acts"); let close;
    (o.actions || [{ label: t("close"), variant: "primary" }]).forEach((a, i) => { const b = h(C.button(a.label, { variant: a.variant })); if (a.autofocus || (i === (o.actions || []).length - 1)) b.dataset.af = "1";
      b.onclick = async () => { if (a.run) { const r = a.run(); if (r && r.then) { await C.busy(b, r); } } close(); }; acts.append(b); });
    close = modal(box, "[data-af]");
    return { close, el: box };
  };
  C.drawer = (o = {}) => {
    if (!window.Drawer) throw new Error("Controls.drawer needs templates/controls/drawer.js and drawer.css.");
    const drawer = Drawer.open({ key: "controls-drawer", width: 420, comments: false, modal: true, ...o });
    return { close: drawer.close, el: drawer.el, drawer };
  };

  /* ---------- pager, breadcrumbs, keyboard hints ---------- */
  C.pager = (el, o) => {
    let page = o.page || 1;
    el.classList.add("k-pager"); el.setAttribute("role", "navigation"); el.setAttribute("aria-label", o.label || t("page"));
    const nums = () => { const n = o.pages, s = new Set([1, n, page - 1, page, page + 1]); if (page <= 3) [2, 3, 4].forEach((x) => s.add(x)); if (page >= n - 2) [n - 1, n - 2, n - 3].forEach((x) => s.add(x));
      const a = [...s].filter((x) => x >= 1 && x <= n).sort((x, y) => x - y), out = []; a.forEach((x, i) => { if (i && x - a[i - 1] > 1) out.push(x - a[i - 1] === 2 ? x - 1 : "…"); out.push(x); }); return out; };
    const draw = () => {
      const per = o.per || 20, total = o.total || o.pages * per;
      el.innerHTML = `<button type="button" data-p="${page - 1}" ${page <= 1 ? "disabled" : ""} aria-label="${esc(t("prev"))}">${ic("chev-left", 14)}</button>` +
        nums().map((x) => x === "…" ? `<span class="gap" aria-hidden="true">…</span>` : `<button type="button" data-p="${x}"${x === page ? ' aria-current="page"' : ""}>${x}</button>`).join("") +
        `<button type="button" data-p="${page + 1}" ${page >= o.pages ? "disabled" : ""} aria-label="${esc(t("next"))}">${ic("chev-right", 14)}</button>` +
        (o.total ? `<span class="of">${esc(t("showing", (page - 1) * per + 1, Math.min(total, page * per), total))}</span>` : "");
    };
    el.onclick = (e) => { const b = e.target.closest("button[data-p]"); if (!b) return; const p = +b.dataset.p; if (p < 1 || p > o.pages || p === page) return; page = p; draw(); el.querySelector(`[data-p="${p}"][aria-current]`)?.focus(); o.onChange && o.onChange(page); };
    draw();
    return { get: () => page, set: (p) => { page = p; draw(); } };
  };
  C.crumbs = (items) => `<nav class="k-crumbs" aria-label="Breadcrumb">${items.map((it, i) => (i ? ic("chev-right", 12).replace("<svg", '<svg class="sep"') : "") +
    (i === items.length - 1 ? `<span aria-current="page" title="${esc(it.label)}">${esc(it.label)}</span>` : `<a href="${esc(it.href || "javascript:void 0")}" title="${esc(it.label)}">${esc(it.label)}</a>`)).join("")}</nav>`;
  C.kbd = (combo) => combo.split("+").map((k) => `<kbd class="kbd">${esc({ Shift: "⇧", Cmd: "⌘", Alt: "⌥", Ctrl: "Ctrl", Enter: "↵", Esc: "Esc" }[k] || k)}</kbd>`).join("");

  /* ---------- progress ---------- */
  C.progress = (p, o = {}) => `<div class="k-progrow">${o.label ? `<span>${o.label}</span><b>${o.indeterminate ? "" : Math.round(p * 100) + "%"}</b>` : ""}<div class="k-prog${o.kind ? " " + o.kind : ""}${o.indeterminate ? " ind" : ""}" role="progressbar" aria-valuemin="0" aria-valuemax="100"${o.indeterminate ? "" : ` aria-valuenow="${Math.round(p * 100)}"`}${o.aria ? ` aria-label="${esc(o.aria)}"` : ""}><span class="f" style="--p:${(p * 100).toFixed(1)}%"></span></div></div>`;
  C.ring = (p, o = {}) => { const s = o.size || 44, sw = o.stroke || 5, r = (s - sw) / 2, c = 2 * Math.PI * r;
    return `<span class="k-ring" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(p * 100)}" style="width:${s}px;height:${s}px"><svg width="${s}" height="${s}"><circle class="tk" cx="${s / 2}" cy="${s / 2}" r="${r}" fill="none" stroke-width="${sw}"/><circle class="vl" cx="${s / 2}" cy="${s / 2}" r="${r}" fill="none" stroke-width="${sw}" stroke-dasharray="${c.toFixed(2)}" stroke-dashoffset="${(c * (1 - p)).toFixed(2)}"/></svg>${o.label === false ? "" : `<b>${Math.round(p * 100)}%</b>`}</span>`; };

  /* ---------- states ---------- */
  // a skeleton matches the layout that will replace it: same rows, columns, gaps and heights
  C.skeleton = (kind, o = {}) => {
    const rows = o.rows || 5, cols = o.cols || [3, 1.2, 1, 1];
    if (kind === "table") return `<div class="k-skt" aria-busy="true" style="display:grid;gap:12px">${Array.from({ length: rows }, (_, r) => `<div style="display:grid;grid-template-columns:${cols.map((c) => c + "fr").join(" ")};gap:16px;align-items:center;height:${o.rowH || 22}px">${cols.map((c, i) => `<span class="k-skel ln" style="width:${i ? 60 + ((r * 7 + i * 13) % 35) : 55 + ((r * 17) % 40)}%"></span>`).join("")}</div>`).join("")}</div>`;
    if (kind === "cards") return `<div aria-busy="true" style="display:grid;grid-template-columns:repeat(${o.cols || 3},1fr);gap:12px">${Array.from({ length: rows }, () => `<div style="display:grid;gap:9px;padding:14px;border-radius:14px;background:var(--paper-2)"><span class="k-skel ln" style="width:60%;height:12px"></span><span class="k-skel ln" style="width:90%"></span><span class="k-skel ln" style="width:75%"></span><span class="k-skel blk" style="height:46px;margin-top:4px"></span></div>`).join("")}</div>`;
    if (kind === "chart") return `<div aria-busy="true" style="display:flex;align-items:flex-end;gap:10px;height:${o.h || 140}px;padding:8px 4px">${Array.from({ length: o.bars || 8 }, (_, i) => `<span class="k-skel" style="flex:1;height:${35 + ((i * 37) % 60)}%;border-radius:6px 6px 2px 2px"></span>`).join("")}</div>`;
    return `<div aria-busy="true" style="display:grid;gap:10px">${Array.from({ length: rows }, (_, i) => `<div style="display:flex;gap:10px;align-items:center"><span class="k-skel dot" style="width:28px;height:28px"></span><span class="k-skel ln" style="width:${50 + ((i * 23) % 40)}%"></span></div>`).join("")}</div>`;
  };
  C.state = (kind, o = {}) => {
    const art = o.art || (window.Icons ? Icons.tile({ empty: "empty", error: "error", offline: "offline", success: "done", partial: "loading", filtered: "no-results" }[kind] || "empty", { tone: { error: "pink", offline: "lagoon", success: "iris", partial: "lemon" }[kind] || "accent", size: 52 }) : "");
    return `<div class="k-state" role="${kind === "error" ? "alert" : "status"}">${art ? `<div class="art">${art}</div>` : ""}<h4>${o.title}</h4>${o.body ? `<p>${o.body}</p>` : ""}${o.tech ? `<div class="tech">${esc(o.tech)}</div>` : ""}${o.actions ? `<div class="acts">${o.actions}</div>` : ""}</div>`;
  };
  C.note = (kind, html, actions = "") => `<div class="k-note ${kind}" role="${kind === "error" ? "alert" : "status"}">${ic({ warn: "warn", error: "error", ok: "ok" }[kind] || "info", 16)}<div>${html}</div>${actions ? `<span class="sp"></span>${actions}` : ""}</div>`;
  C.saved = (el, text = "Saved") => { const s = h(`<span class="k-saved" role="status">${ic("ok", 13)}${esc(text)}</span>`); el.append(s); setTimeout(() => s.remove(), 2300); };

  /* Fold by importance: a very long list keeps the items that matter in view and puts one chip in place of each run
     of the rest, saying what it holds ("12 more routine steps"), so the view still looks long without an inner
     scroll. The chip opens its run in place (rows grow in); the "Fold" chip left at the run's top, or Esc, closes it.
       Controls.fold({ items, keep(el, i), label(n, els), min, group, open, key(el), less, onChange })
     items: elements in reading order; keep → always shown; label → the chip's words for n hidden items; min: shortest
     run worth folding (2); group: selector of a wrapper (a month, a section) hidden when all its items fold; open: a
     Set of run keys that stay open across re-renders (key(el) names a run by its first item). Returns { runs, n }.
     The box around the fold (fit: a selector, ".panel" by default; false for none) grows to fit instead of scrolling
     inside: it asks for its natural height with a bubbling, cancelable `panel:prefer-height` ({ height, source:
     "fold", duration }) when the fold is laid, opened and closed; a board that honours it glides the box and what is
     below it. While it glides the chip keeps its place on screen, so the opened rows stay where the reader looks. */
  const openFolds = [];
  const natural = (p) => { const s = p.style.height, a = p.style.alignSelf; p.style.height = "auto"; p.style.alignSelf = "start";
    const n = Math.ceil(p.getBoundingClientRect().height); p.style.height = s; p.style.alignSelf = a; return n; };
  const askFit = (p, duration) => { if (!p || !p.isConnected || !p.offsetHeight) return; const want = natural(p);
    if (Math.abs(want - p.offsetHeight) > 2) p.dispatchEvent(new CustomEvent("panel:prefer-height", { bubbles: true, cancelable: true, detail: { height: want, source: "fold", duration } })); };
  const pin = (el, ms) => { const y0 = el.getBoundingClientRect().top, t0 = performance.now();
    const step = () => { if (!el.isConnected) return; const d = el.getBoundingClientRect().top - y0; if (Math.abs(d) > 0.5) scrollBy(0, d); if (performance.now() - t0 < ms) requestAnimationFrame(step); };
    requestAnimationFrame(step); };
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape" || stack.length || e.defaultPrevented) return;
    for (let i = openFolds.length - 1; i >= 0; i--) { const r = openFolds[i], b = r.chip.isConnected && r.chip.getBoundingClientRect();
      if (!b) { openFolds.splice(i, 1); continue; }
      if (b.bottom > -innerHeight * 0.5 && b.top < innerHeight * 1.5) { r.close(); e.stopPropagation(); return; } }
  }, true);
  const grow = (els, show) => {
    if (reduced()) return Promise.resolve();
    return Promise.all(els.map((el, i) => {
      const cs = getComputedStyle(el), full = { height: el.offsetHeight + "px", paddingTop: cs.paddingTop, paddingBottom: cs.paddingBottom, marginTop: cs.marginTop, marginBottom: cs.marginBottom, opacity: 1 };
      const none = { height: "0px", paddingTop: "0px", paddingBottom: "0px", marginTop: "0px", marginBottom: "0px", opacity: 0 };
      const a = el.animate(show ? [none, full] : [full, none], { duration: show ? 420 : 300, delay: show ? Math.min(i * 22, 220) : 0, easing: "cubic-bezier(.22,.8,.24,1)", fill: show ? "backwards" : "forwards" });
      el.style.overflow = "hidden"; return a.finished.catch(() => {}).then(() => { el.style.overflow = ""; if (show) a.cancel(); });
    }));
  };
  C.fold = (o) => {
    const items = [...o.items], keep = o.keep || (() => false), min = o.min || 2, open = o.open || new Set();
    const less = o.less || (C.lang() === "zh" ? "收起" : "Fold");
    const runs = []; let cur = null;
    items.forEach((el, i) => { if (keep(el, i)) { cur = null; return; } if (!cur) runs.push((cur = { els: [] })); cur.els.push(el); });
    const inGroup = new Map();
    if (o.group) items.forEach((el) => { const g = el.closest(o.group); if (g) inGroup.set(g, (inGroup.get(g) || 0) + 1); });
    const R = runs.filter((r) => r.els.length >= min);
    const box = () => (o.fit === false || !items[0] || !items[0].closest ? null : items[0].closest(o.fit || ".panel"));
    if (R.length) requestAnimationFrame(() => requestAnimationFrame(() => askFit(box(), 300)));
    R.forEach((r, j) => {
      r.key = o.key ? o.key(r.els[0]) : String(j);
      const cnt = new Map(); if (o.group) r.els.forEach((el) => { const g = el.closest(o.group); if (g) cnt.set(g, (cnt.get(g) || 0) + 1); });
      const whole = new Set([...cnt].filter(([g, n]) => n === inGroup.get(g)).map(([g]) => g));
      r.hide = [...whole, ...r.els.filter((el) => !whole.has(el.closest(o.group || ":not(*)")))];
      const first = r.els[0], fg = o.group && first.closest(o.group), at = fg && whole.has(fg) ? fg : first;
      const text = o.label ? o.label(r.els.length, r.els) : (C.lang() === "zh" ? `还有 ${r.els.length} 项` : `${r.els.length} more`);
      r.chip = h(`<button type="button" class="k-fold" aria-expanded="false"><span class="k-fold-t">${text}</span><span class="k-fold-a">${ic("chev-down", 13)}</span></button>`);
      at.before(r.chip);
      const set = (on) => {
        r.open = on; r.chip.classList.toggle("open", on); r.chip.setAttribute("aria-expanded", on);
        r.chip.querySelector(".k-fold-t").innerHTML = on ? `${esc(less)} · ${text}` : text;
        if (on) { open.add(r.key); openFolds.push(r); } else { open.delete(r.key); const k = openFolds.indexOf(r); if (k >= 0) openFolds.splice(k, 1); }
      };
      r.close = () => { if (!r.open) return; set(false);
        const b = r.chip.getBoundingClientRect(), p = box(); if (b.top >= 0) pin(r.chip, 420);
        if (p) { r.hide.forEach((el) => el.classList.add("k-folded")); askFit(p, 300); r.hide.forEach((el) => el.classList.remove("k-folded")); }
        grow(r.hide, false).then(() => { if (!r.open) r.hide.forEach((el) => el.classList.add("k-folded")); r.hide.forEach((el) => el.getAnimations().forEach((a) => a.cancel())); if (o.onChange) o.onChange(r); });
        if (b.top < 0) r.chip.scrollIntoView({ block: "nearest", behavior: reduced() ? "auto" : "smooth" }); };
      r.openRun = () => { if (r.open) return; set(true); r.hide.forEach((el) => el.classList.remove("k-folded"));
        pin(r.chip, 700); askFit(box(), 460); grow(r.hide, true); if (o.onChange) o.onChange(r); };
      r.chip.onclick = (e) => { e.stopPropagation(); r.open ? r.close() : r.openRun(); };
      if (open.has(r.key)) set(true); else r.hide.forEach((el) => el.classList.add("k-folded"));
    });
    return { runs: R, n: R.reduce((s, r) => s + (r.open ? 0 : r.els.length), 0) };
  };
  // the same height request for a view that folds by itself (a tree's "+ n more" rows): Controls.fold.fit(el)
  C.fold.fit = (el, duration = 420, sel = ".panel") => askFit(el && el.closest(sel), duration);

  /* ---------- sample cases: one quiet control for what a demo's data looks like ----------
     A panel's toolbar keeps the job (view, sort, filter); data size, long or Chinese labels, few / many, empty or
     extreme values are test cases, and point style or colour tuning are display details. Both go in one quiet
     "Sample: <case> ▾" button at the right end of the toolbar. It opens a small panel: each group is a label and a
     segmented control; groups marked display: true sit under a line below the cases. A pick calls the group's onChange
     and keeps the panel open; Esc or a click outside closes it. The button names the first data group's case, and
     "+n" when other groups are off the value they started on. A group with mount(el, panel) instead of items draws its own
     control there (a button that opens a colour picker).
       Controls.cases(el, [{ label, zh, items: [{ v, label, zh }], value, onChange, display, mount }], { label, labelZh, tx })
       -> { set(i, v), get(i), el } */
  C.cases = (el, groups, o = {}) => {
    const L2 = (en, zh) => (o.tx ? o.tx(en, zh || en) : esc(C.lang() === "zh" && zh ? zh : en));
    el.classList.add("k-cases");
    el.innerHTML = `<button type="button" class="k-cases-b" aria-expanded="false" aria-haspopup="dialog"><span class="k-cases-l">${L2(o.label || "Sample", o.labelZh || "示例数据")}</span><span class="k-cases-v"></span>${ic("chev-down", 12)}</button>`;
    const btn = el.firstElementChild, cur = btn.querySelector(".k-cases-v");
    const val = groups.map((g) => (g.items ? String(g.value ?? g.items[0].v) : null)), base = val.slice();
    const item = (i) => groups[i].items.find((it) => String(it.v) === val[i]) || groups[i].items[0];
    const lead = groups.findIndex((g) => g.items && !g.display);
    const sum = () => { const off = groups.filter((g, i) => i !== lead && g.items && val[i] !== base[i]).length;
      cur.innerHTML = (lead >= 0 ? L2(item(lead).label, item(lead).zh) : "") + (off ? ` <b>+${off}</b>` : ""); };
    let pop = null;
    btn.onclick = () => {
      if (pop && pop.el.isConnected) { pop.close(); return; }
      const first = groups.findIndex((g) => g.display);
      pop = C.popover(btn, `<div class="k-cases-p">${groups.map((g, i) => `${i === first && i > 0 ? `<div class="k-cases-sep" role="separator"></div>` : ""}<div class="k-cases-g"><span class="k-cases-gl">${L2(g.label, g.zh)}</span><span class="k-cases-s" data-i="${i}"></span></div>`).join("")}</div>`);
      pop.el.classList.add("k-cases-pop");
      pop.el.querySelectorAll(".k-cases-s").forEach((s) => { const i = +s.dataset.i; if (groups[i].mount) return groups[i].mount(s, pop);
        C.seg(s, groups[i].items, val[i], (v) => { val[i] = String(v); sum(); groups[i].onChange(v); }, { tx: o.tx, size: "sm", label: groups[i].label }); });
      // under the button, its right edges aligned (the button sits at the toolbar's right end)
      const r = btn.getBoundingClientRect(), w = pop.el.offsetWidth; pop.el.style.left = Math.round(Math.max(8, Math.min(innerWidth - w - 8, r.right - w))) + "px";
    };
    sum();
    return { el, get: (i) => val[i], set: (i, v) => { val[i] = String(v); sum(); } };
  };
})();
