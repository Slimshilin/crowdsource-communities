/* Side drawer (templates/controls/drawer.js + drawer.css): a panel that slides in from the right beside the page, so
   the overview stays in sight. It is a block like any panel: a panel header (icon, title, count, tools), the house
   type, tokens, radius and shadow, light / dark and EN / 中文.

     const d = Drawer.open({ key: "items", title: ["item-014", "item-014"], icon: "file", sub: "3 checks", body: html,
       width: 440, tabs: [{ v, label, zh, n }], tab: "details", onTab: (v, d) => …, page: "controls", ctx: "item-014" });
     d.set({ title, sub, icon, body, ctx, tabs, tab }) · d.fold() · d.unfold() · d.close() · d.setWidth(px)
     d.el (the drawer) · d.body (its scrolling body) · d.isOpen() · d.isFolded() · d.width()
     Drawer.get(key) · Drawer.top() · Drawer.closeAll({ group, except }) · Drawer.when(key, (ctx) => reopen it)
     Drawer.reveal("drawer-items~item-014") → the drawer element, open and unfolded (reopened through `when`)
     Controls.drawer({ title, body }) uses the same component in modal mode.

   Resizable: drag the inner edge (min 320 px, max 70% of the window); the width is remembered per key, a double-click
   on the edge resets it, and with the edge focused ← → (Shift: bigger steps), Home, End and Enter resize from the
   keyboard. The content reflows live while dragging: the drawer carries --sd-w and data-size="s|m|l" (< 420, < 640,
   wider) for layouts that switch, and fires a bubbling `drawer:change` event ({ type, width, live }).
   Foldable: the fold button (or Esc) slides it out to a slim tab on the window edge that keeps its icon and title;
   a click or Enter on the tab brings it back as it was. Esc folds the open drawer on top; Esc on the focused tab
   closes it; a modal drawer (modal: true, a dimmed backdrop, focus kept inside) closes on Esc. Overlays above it
   (menus, popovers, a tour) take Esc first.
   Commentable: with a key, the drawer is addressed like a panel, data-cpanel="drawer-<key>" (plus "~<ctx>" for the
   item it shows) and data-page, so the gallery's comment mode and pins work inside its body and following a comment
   opens it again (Drawer.when registers how).
   Guided: the "?" in its header runs BlockTour over its own controls (edge, tabs, fold, close, comments).
   Narrow windows (< 640 px): a bottom sheet with the same parts; the top edge resizes the height, fold leaves a tab
   at the bottom. Reduced motion: no slides. */
(function (global) {
  "use strict";
  const doc = document, root = doc.documentElement;
  const zh = () => /^zh/i.test(root.lang || "");
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches || doc.body.classList.contains("calm") || root.classList.contains("swap");
  // a text field: "text" (HTML, as given), [en, zh] or { en, zh } (escaped, in the reader's language)
  const pair = (v) => (Array.isArray(v) ? [v[0], v[1] ?? v[0]] : v && typeof v === "object" ? [v.en ?? v.label ?? "", v.zh ?? v.en ?? v.label ?? ""] : null);
  const html = (v, chinese = zh()) => { const p = pair(v); return p ? esc(chinese ? p[1] : p[0]) : v == null ? "" : String(v); };
  const plain = (v, chinese = zh()) => { const d = doc.createElement("div"); d.innerHTML = html(v, chinese); if (chinese) d.querySelectorAll("[data-zh]").forEach((x) => { x.innerHTML = x.dataset.zh; }); return d.textContent.trim(); };
  const SVG = (d) => `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const IC = { fold: SVG('<path d="m7 6 6 6-6 6"/><path d="m13 6 6 6-6 6"/>'), x: SVG('<path d="m6.5 6.5 11 11m0-11-11 11"/>'),
    help: SVG('<circle cx="12" cy="12" r="9"/><path d="M9.6 9.4a2.5 2.5 0 0 1 4.8.9c0 1.7-2.4 2.1-2.4 3.7M12 17.2v.01"/>'), panel: SVG('<rect x="3.5" y="4.5" width="17" height="15" rx="3"/><path d="M14 4.5v15"/>') };
  const icon = (v) => !v ? IC.panel : /^\s*</.test(v) ? v : global.Icons && Icons.has && Icons.has(v, "ui") ? Icons.get(v, { size: 16 }) : global.G && G.ic ? G.ic(v) : global.Controls ? Controls.ic(v, 16) : IC.panel;
  const LBL = {
    grip: ["Drag to resize · double-click resets · ← → keys", "拖动调整宽度 · 双击还原 · ← → 键"],
    gripV: ["Drag to resize · double-click resets · ↑ ↓ keys", "拖动调整高度 · 双击还原 · ↑ ↓ 键"],
    resize: ["Resize the drawer", "调整抽屉大小"],
    fold: ["Fold to the edge (Esc)", "收到边上（Esc）"],
    close: ["Close", "关闭"],
    guide: ["Tour this drawer: what each control does", "讲解这个抽屉：每个控件做什么"],
    tab: ["Open again · Esc closes", "重新打开 · Esc 关闭"],
    about: ["A side drawer: details beside the page, which stays in sight.", "侧边抽屉：在页面旁边显示详情，页面一直看得见。"],
  };
  const lbl = (k) => LBL[k][zh() ? 1 : 0];
  const tip = (el, k) => { el.dataset.tip = LBL[k][0]; el.dataset.tipZh = LBL[k][1]; el.setAttribute("aria-label", lbl(k)); };
  const store = {
    get: (k) => { try { return JSON.parse(localStorage.getItem("slim.drawer:" + k)) || {}; } catch (e) { return {}; } },
    set: (k, v) => { try { localStorage.setItem("slim.drawer:" + k, JSON.stringify(v)); } catch (e) { /* private mode */ } },
    del: (k) => { try { localStorage.removeItem("slim.drawer:" + k); } catch (e) { /* private mode */ } },
  };
  const NARROW = 640, MIN = 320, MAX = 0.7;
  const narrow = () => innerWidth < NARROW;
  const reg = new Map(), whens = new Map();
  let order = [], uid = 0;

  /* ---------- size ---------- */
  const minW = (d) => Math.max(0, Math.min(d.o.min || MIN, innerWidth - 20));
  const maxW = (d) => Math.max(minW(d), Math.min(innerWidth - 20, Math.round(innerWidth * (d.o.max || MAX))));
  const minH = () => Math.min(240, Math.round(innerHeight * 0.9));
  const maxH = () => Math.round(innerHeight * 0.9);
  const defW = (d) => (typeof d.o.width === "function" ? d.o.width() : d.o.width) || 440;
  const defH = () => Math.round(innerHeight * 0.6);
  const clampW = (d, w) => Math.round(Math.min(maxW(d), Math.max(minW(d), w)));
  const clampH = (h) => Math.round(Math.min(maxH(), Math.max(minH(), h)));
  function emit(d, type, extra) { d.el.dispatchEvent(new CustomEvent("drawer:change", { bubbles: true, detail: { type, key: d.key, width: d.w, height: d.h, sheet: d.sheet, drawer: d, ...extra } })); }
  function apply(d, live) {
    d.sheet = narrow();
    d.el.classList.toggle("sd-sheet", d.sheet); d.tab.classList.toggle("sd-sheet", d.sheet);
    d.el.style.width = d.sheet ? "" : d.w + "px";
    d.el.style.height = d.sheet ? d.h + "px" : "";
    const w = d.sheet ? innerWidth - 16 : d.w;
    d.el.style.setProperty("--sd-w", w + "px");
    d.el.dataset.size = w < 420 ? "s" : w < 640 ? "m" : "l";
    const g = d.grip; tip(g, d.sheet ? "gripV" : "grip"); g.setAttribute("aria-label", lbl("resize")); g.setAttribute("aria-orientation", d.sheet ? "horizontal" : "vertical");
    g.setAttribute("aria-valuemin", d.sheet ? minH() : minW(d)); g.setAttribute("aria-valuemax", d.sheet ? maxH() : maxW(d)); g.setAttribute("aria-valuenow", d.sheet ? d.h : d.w);
    emit(d, "resize", { live: !!live });
  }
  // glide: a keyboard step or a reset moves the edge smoothly; a drag follows the pointer exactly
  function size(d, { w, h }, save, glide, live) {
    if (Number.isFinite(w)) d.w = clampW(d, w);
    if (Number.isFinite(h)) d.h = clampH(h);
    if (glide && !reduced()) { d.el.classList.add("sd-glide"); clearTimeout(d._gt); d._gt = setTimeout(() => d.el.classList.remove("sd-glide"), 320); }
    apply(d, live);
    if (save) {
      if (w != null || (h == null && !d.sheet)) d.pref.w = d.w;
      if (h != null || (w == null && d.sheet)) d.pref.h = d.h;
      if (d.o.key && d.o.remember !== false) store.set(d.key, d.pref);
    }
  }
  function fit(d) { d.w = clampW(d, d.pref.w || defW(d)); d.h = clampH(d.pref.h || defH()); }
  function reset(d) {
    delete d.pref[d.sheet ? "h" : "w"];
    if (d.o.key && d.o.remember !== false) Object.keys(d.pref).length ? store.set(d.key, d.pref) : store.del(d.key);
    size(d, d.sheet ? { h: defH() } : { w: defW(d) }, false, true);
  }

  /* ---------- the element ---------- */
  function build(d) {
    const id = "sd-" + ++uid, el = (d.el = doc.createElement("aside"));
    el.className = "slim-drawer"; el.tabIndex = -1; el.inert = true;
    el.setAttribute("role", "dialog"); el.setAttribute("aria-labelledby", id + "-t");
    el.innerHTML = `<div class="sd-grip" role="separator" tabindex="0" aria-controls="${id}-body"><i></i></div>
      <header class="sd-head"><span class="sd-ic"></span><h3 class="sd-ttl" id="${id}-t"></h3><span class="sd-sub"></span><span class="sd-sp"></span><span class="sd-tools"></span><button type="button" class="sd-tb sd-guide">${IC.help}</button><button type="button" class="sd-tb sd-fold">${IC.fold}</button><button type="button" class="sd-tb sd-x">${IC.x}</button></header>
      <div class="sd-tabs" hidden></div><div class="sd-body" id="${id}-body"></div>`;
    const tab = (d.tab = doc.createElement("div"));
    tab.className = "sd-tab";
    tab.innerHTML = `<button type="button" class="sd-tab-o"><span class="sd-tic"></span><span class="sd-tt"></span></button><button type="button" class="sd-tab-x">${IC.x}</button>`;
    d.grip = el.querySelector(".sd-grip"); d.head = el.querySelector(".sd-head"); d.body = el.querySelector(".sd-body"); d.tabsEl = el.querySelector(".sd-tabs");
    doc.body.append(el, tab);
    el.querySelector(".sd-fold").onclick = () => fold(d);
    el.querySelector(".sd-x").onclick = () => close(d);
    el.querySelector(".sd-guide").onclick = (e) => { e.stopPropagation(); guide(d); };
    tab.querySelector(".sd-tab-o").onclick = () => unfold(d, true);
    tab.querySelector(".sd-tab-x").onclick = () => close(d);
    tab.addEventListener("keydown", (e) => { if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); close(d); } });
    el.addEventListener("pointerdown", () => toTop(d));
    el.addEventListener("focusin", () => toTop(d));
    el.addEventListener("transitionend", (e) => { if (e.target === el && /^(width|height)$/.test(e.propertyName)) emit(d, "resize"); });
    const g = d.grip;
    g.addEventListener("pointerdown", (e) => {
      if (e.button !== 0 || !e.isPrimary) return;
      e.preventDefault(); g.setPointerCapture(e.pointerId); g.focus({ preventScroll: true });
      const x0 = e.clientX, y0 = e.clientY, w0 = d.w, h0 = d.h, sheet = d.sheet;
      el.classList.add("sd-sizing"); doc.body.classList.add("sd-dragging"); doc.body.classList.toggle("sd-dragv", sheet);
      const mv = (m) => size(d, sheet ? { h: h0 - (m.clientY - y0) } : { w: w0 - (m.clientX - x0) }, false, false, true);
      const up = () => { g.removeEventListener("pointermove", mv); g.removeEventListener("lostpointercapture", up);
        el.classList.remove("sd-sizing"); doc.body.classList.remove("sd-dragging", "sd-dragv"); size(d, {}, true); };
      g.addEventListener("pointermove", mv); g.addEventListener("lostpointercapture", up);
    });
    g.addEventListener("dblclick", () => reset(d));
    g.addEventListener("keydown", (e) => {
      const big = e.shiftKey ? 64 : 16, k = e.key, s = d.sheet;
      const dv = s ? (k === "ArrowUp" ? big : k === "ArrowDown" ? -big : 0) : (k === "ArrowLeft" ? big : k === "ArrowRight" ? -big : 0);
      if (dv) { e.preventDefault(); size(d, s ? { h: d.h + dv } : { w: d.w + dv }, true, true); }
      else if (k === "Home" || k === "End") { e.preventDefault(); const lo = k === "Home"; size(d, s ? { h: lo ? minH() : maxH() } : { w: lo ? minW(d) : maxW(d) }, true, true); }
      else if (k === "Enter") { e.preventDefault(); reset(d); }
    });
  }
  function label(d, renderTabs = true) {
    const o = d.o, el = d.el;
    el.querySelector(".sd-ic").innerHTML = icon(o.icon);
    el.querySelector(".sd-ttl").innerHTML = html(o.title);
    const sub = el.querySelector(".sd-sub"); sub.innerHTML = html(o.sub); sub.hidden = !o.sub;
    const tools = el.querySelector(".sd-tools"); if (tools.innerHTML !== (o.tools || "")) tools.innerHTML = o.tools || "";
    const gb = el.querySelector(".sd-guide"); tip(gb, "guide"); gb.hidden = o.guide === false || !global.BlockTour;
    const fb = el.querySelector(".sd-fold"); tip(fb, "fold"); fb.hidden = !!o.modal;
    tip(el.querySelector(".sd-x"), "close");
    el.setAttribute("aria-modal", o.modal ? "true" : "false");
    el.dataset.key = d.key;
    // a panel address for comments: the page it belongs to and the item it shows
    const page = o.page || (global.G && G.cur) || "";
    if (page && (o.page || (o.comments !== false && o.key))) el.dataset.page = page; else delete el.dataset.page;
    if (o.comments !== false && o.key) el.dataset.cpanel = "drawer-" + d.key + (d.ctx != null && d.ctx !== "" ? "~" + d.ctx : "");
    else delete el.dataset.cpanel;
    const t = plain(o.title);
    d.tab.querySelector(".sd-tic").innerHTML = icon(o.icon);
    d.tab.querySelector(".sd-tt").textContent = t;
    const ob = d.tab.querySelector(".sd-tab-o"); ob.setAttribute("aria-label", (zh() ? "重新打开：" : "Open again: ") + t); ob.dataset.tip = `${esc(plain(o.title, false))} · ${LBL.tab[0]}`; ob.dataset.tipZh = `${esc(plain(o.title, true))} · ${LBL.tab[1]}`;
    tip(d.tab.querySelector(".sd-tab-x"), "close");
    tip(d.grip, d.sheet ? "gripV" : "grip"); d.grip.setAttribute("aria-label", lbl("resize"));
    if (renderTabs) tabs(d);
  }
  function tabs(d) {
    const o = d.o, box = d.tabsEl;
    box.hidden = !(o.tabs && o.tabs.length);
    if (box.hidden) { box.innerHTML = ""; return; }
    const items = o.tabs.map((t) => ({ ...t, label: zh() && t.zh ? t.zh : t.label }));
    const pick = (v) => { o.tab = v; if (o.onTab) o.onTab(v, d.api); emit(d, "tab", { tab: v }); };
    if (global.Controls && Controls.tabs) Controls.tabs(box, items.map(({ zh: _z, ...t }) => t), o.tab ?? items[0].v, pick, { label: plain(o.title) });
    else {
      box.setAttribute("role", "tablist"); box.setAttribute("aria-label", plain(o.title));
      const active = o.tab ?? items[0].v;
      box.innerHTML = items.map((t, i) => `<button type="button" role="tab" data-i="${i}" aria-selected="${t.v === active}" tabindex="${t.v === active ? 0 : -1}">${esc(t.label)}</button>`).join("");
      const buttons = [...box.children];
      const select = (i) => { buttons.forEach((b, j) => { b.setAttribute("aria-selected", i === j); b.tabIndex = i === j ? 0 : -1; }); pick(items[i].v); };
      box.onclick = (e) => { const b = e.target.closest("button"); if (b) select(+b.dataset.i); };
      box.onkeydown = (e) => {
        const i = buttons.indexOf(e.target), move = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (i < 0 || !move) return;
        const next = (i + move + buttons.length) % buttons.length; e.preventDefault(); buttons[next].focus(); select(next);
      };
    }
  }
  function setBody(d, b) { if (b instanceof Node) d.body.replaceChildren(b); else d.body.innerHTML = b ?? ""; d.body.scrollTop = 0; if (d.open) emit(d, "content"); }

  /* ---------- open, fold, close ---------- */
  const toTop = (d) => { if (!d.open) return; order = order.filter((x) => x !== d); order.push(d); };
  function layoutTabs() {
    let y = Math.max(72, Math.round(innerHeight * 0.3));
    let b = 0;
    [...order].reverse().forEach((d) => {
      if (!d.tab.classList.contains("on")) return;
      if (d.sheet) { d.tab.style.setProperty("--sd-tab-offset", b + "px"); b += d.tab.offsetHeight + 4; }
      else { d.tab.style.top = y + "px"; y += d.tab.offsetHeight + 8; }
    });
  }
  function show(d) {
    const was = d.open && !d.folded;
    if (!was && !d.el.contains(doc.activeElement) && !d.tab.contains(doc.activeElement)) d.opener = doc.activeElement;
    // one drawer shows at a time: another one of the same group closes, any other folds to its tab
    reg.forEach((x) => { if (x === d || !x.open) return; if (x.o.modal || (d.o.group && x.o.group === d.o.group)) close(x); else if (!x.folded) fold(x, true); });
    if (d.o.modal) global.Controls?.closeAll();
    d.open = true; d.folded = false; d.el.inert = false;
    d.tab.classList.remove("on");
    d.el.classList.remove("folded");
    if (d.o.modal && !d.back) { d.back = doc.createElement("div"); d.back.className = "sd-back"; d.back.onclick = () => close(d); doc.body.insertBefore(d.back, d.el); }
    size(d, {});
    if (!d.el.classList.contains("on")) { void d.el.offsetWidth; d.el.classList.add("on"); }
    toTop(d); layoutTabs();
    if (!was) { emit(d, "open"); if (d.o.modal || d.o.focus) (d.el.querySelector(".sd-x") || d.el).focus({ preventScroll: true }); }
  }
  function fold(d, quiet) {
    if (!d.open || d.folded || d.o.modal) return;
    const had = !quiet && d.el.contains(doc.activeElement);
    d.folded = true; d.el.classList.add("folded"); d.el.inert = true;
    d.tab.classList.add("on"); layoutTabs();
    if (had) d.tab.querySelector(".sd-tab-o").focus({ preventScroll: true });
    if (d.o.onFold) d.o.onFold(true, d.api);
    emit(d, "fold");
  }
  function unfold(d, focus) {
    if (!d.open || !d.folded) return;
    show(d);
    if (focus) d.el.querySelector(".sd-fold").focus({ preventScroll: true });
    if (d.o.onFold) d.o.onFold(false, d.api);
    emit(d, "unfold");
  }
  function close(d) {
    if (!d.open) return false;
    const had = d.el.contains(doc.activeElement) || d.tab.contains(doc.activeElement);
    d.open = false; d.folded = false; d.el.inert = true;
    d.el.classList.remove("on", "folded"); d.tab.classList.remove("on");
    if (d.back) { const b = d.back; d.back = null; b.classList.add("out"); setTimeout(() => b.remove(), reduced() ? 0 : 280); }
    order = order.filter((x) => x !== d); layoutTabs();
    if (had && d.opener && d.opener.isConnected && d.opener.focus) d.opener.focus({ preventScroll: true });
    if (d.o.onClose) d.o.onClose(d.api);
    emit(d, "close");
    return true;
  }
  function guide(d) {
    if (!global.BlockTour) return;
    BlockTour.start(d.el, { title: plain(d.o.title) || lbl("about"), about: d.o.about ? html(d.o.about) : lbl("about"), add: d.o.tour });
  }

  /* ---------- public ---------- */
  function open(o = {}) {
    const key = o.key || "drawer-" + (uid + 1);
    let d = reg.get(key);
    if (!d) {
      d = { key, o: {}, open: false, pref: o.key && o.remember !== false ? store.get(key) : {} }; build(d); reg.set(key, d);
      d.api = {
        get el() { return d.el; }, get body() { return d.body; }, get head() { return d.head; }, get tab() { return d.tab; }, key,
        set: (p = {}) => { Object.assign(d.o, p); if ("ctx" in p) d.ctx = p.ctx; label(d, "tabs" in p || "tab" in p || "title" in p); if ("cls" in p) cls(d); if ("body" in p) setBody(d, p.body); else if ("ctx" in p && d.open) emit(d, "content"); return d.api; },
        fold: () => fold(d), unfold: () => unfold(d), close: () => close(d), open: () => show(d),
        isOpen: () => d.open, isFolded: () => !!d.folded, width: () => d.w, height: () => d.h, ctx: () => d.ctx,
        setWidth: (w, save = true) => size(d, { w }, save, true), setHeight: (h, save = true) => size(d, { h }, save, true), reset: () => reset(d),
      };
    }
    d.o = { ...o }; d.ctx = o.ctx; fit(d);
    cls(d); label(d); if ("body" in o) setBody(d, o.body);
    show(d);
    return d.api;
  }
  function cls(d) { d.el.className = ["slim-drawer", d.o.cls || "", d.open ? "on" : "", d.folded ? "folded" : "", d.sheet ? "sd-sheet" : ""].filter(Boolean).join(" "); }
  const top = () => order.filter((d) => d.open && !d.folded).pop() || null;
  const Drawer = {
    open,
    get: (key) => (reg.get(key) || {}).api || null,
    top: () => { const d = top(); return d ? d.api : null; },
    list: () => [...reg.values()].map((d) => d.api),
    closeAll: (o = {}) => reg.forEach((d) => { if (!d.open || (o.group && d.o.group !== o.group)) return; if (o.except != null && d.el.dataset.page === o.except) return; if (o.pageOnly && !d.el.dataset.page) return; close(d); }),
    when: (key, fn) => { whens.set(key, fn); },
    // the drawer that holds an element, and whether it is showing (open, not folded)
    of: (el) => (el && el.closest ? el.closest(".slim-drawer") : null),
    shown: (el) => { const d = el && reg.get(el.dataset.key); return !!(d && d.open && !d.folded); },
    parse: (panel) => { const m = /^drawer-(.+?)(?:~(.*))?$/.exec(panel || ""); return m ? { key: m[1], ctx: m[2] ?? null } : null; },
    // open the drawer a comment address names ("drawer-<key>~<ctx>"), reopening it for that item when it shows another
    reveal: async (panel, page, where) => {
      const p = Drawer.parse(panel); if (!p) return null;
      const matches = (d) => d && d.open && (!page || d.el.dataset.page === page) && String(d.ctx ?? "") === String(p.ctx ?? "");
      let d = reg.get(p.key);
      if (!matches(d)) { const fn = whens.get(p.key) || (d && d.o.reopen); if (fn) await fn(p.ctx); d = reg.get(p.key); }
      if (!matches(d)) return null;
      if (d.folded) unfold(d);
      if (where && d.o.onReveal) await d.o.onReveal(where, d.api);
      if (!reduced()) await new Promise((r) => setTimeout(r, 460));
      return matches(d) && !d.folded ? d.el : null;
    },
    esc,
  };
  global.Drawer = Drawer;

  // Esc: the open drawer on top folds (a modal one closes). Overlays above it take Esc first: the control kit's stack
  // stops the event before this runs (cancelBubble), a gallery popover or a tour is still open.
  addEventListener("keydown", (e) => {
    if (e.key !== "Escape" || e.defaultPrevented || e.cancelBubble) return;
    if (doc.querySelector(".tour-card") || (global.G && G._pop)) return;
    const t = e.target; if (t && t.closest && t.closest("input:not([type=checkbox]):not([type=radio]):not([type=range]), textarea, select, [contenteditable]")) return;
    const d = top(); if (!d) return;
    e.preventDefault(); e.stopPropagation();
    d.o.modal ? close(d) : fold(d);
  }, true);
  // the window crosses the narrow width, or shrinks under a drawer's width: keep every drawer inside it
  let rz = 0;
  addEventListener("resize", () => { cancelAnimationFrame(rz); rz = requestAnimationFrame(() => { reg.forEach((d) => { fit(d); apply(d, false); }); layoutTabs(); }); });
  // a modal drawer keeps Tab inside
  doc.addEventListener("keydown", (e) => {
    if (e.key !== "Tab") return; const d = top(); if (!d || !d.o.modal) return;
    const f = [...d.el.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])')].filter((x) => !x.disabled && x.offsetParent && !x.hidden);
    if (!f.length) return; const a = f[0], z = f[f.length - 1];
    if (!d.el.contains(doc.activeElement)) { e.preventDefault(); a.focus(); }
    else if (e.shiftKey && doc.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && doc.activeElement === z) { e.preventDefault(); a.focus(); }
  });
  // a language switch relabels every drawer (titles given as [en, zh], tips, tabs)
  new MutationObserver(() => reg.forEach((d) => label(d))).observe(root, { attributes: true, attributeFilter: ["lang"] });

  // the drawer's own controls, for BlockTour (a walkthrough of one block)
  const F = (global.BlockTourFeatures = global.BlockTourFeatures || []);
  const add = (f) => { const i = F.findIndex((x) => x.id === f.id); if (i >= 0) F[i] = f; else F.push(f); };
  const own = (sel) => (r) => (r.matches && r.matches(".slim-drawer") ? r.querySelector(sel) : null);
  add({ id: "drawer-edge", order: 1, find: own(":scope > .sd-grip"), title: ["Resize", "调整大小"],
    text: (g) => g.closest(".sd-sheet")
      ? ["Drag this top edge to make the sheet taller or shorter; the content reflows as you drag. Double-click it for the default height; with it focused, ↑ ↓ resize from the keyboard. The height is remembered.", "拖动上边缘调整高度，内容随拖随排。双击回到默认高度；选中后可用 ↑ ↓ 键调整。高度会被记住。"]
      : ["Drag this edge to make the drawer wider or narrower; the content reflows as you drag. Double-click it for the default width; with it focused, ← → resize from the keyboard. The width is remembered.", "拖动这条边调整宽度，内容随拖随排。双击回到默认宽度；选中后可用 ← → 键调整。宽度会被记住。"] });
  add({ id: "drawer-tabs", order: 2, find: own(":scope > .sd-tabs:not([hidden])"), title: ["Tabs", "标签页"],
    text: ["Switch what the drawer shows about the same thing; ← → move between tabs.", "切换抽屉里显示的内容，仍是同一个对象；← → 键在标签之间移动。"] });
  add({ id: "drawer-fold", order: 3, find: own(".sd-fold:not([hidden])"), title: ["Fold", "收起"],
    text: ["Fold the drawer to a slim tab on the edge ({Esc} does the same); click the tab to bring it back as it was.", "把抽屉收成边上的一个窄标签（按 {Esc} 也一样）；点标签就按原样回来。"] });
  add({ id: "drawer-close", order: 4, find: own(".sd-x"), title: ["Close", "关闭"],
    text: ["Close the drawer; the page under it never moved.", "关闭抽屉；下面的页面一直没动。"] });
  add({ id: "drawer-comments", order: 5, find: (r) => (r.matches && r.matches(".slim-drawer[data-cpanel]") && global.G && G.commentMode && !G.noComments ? r.querySelector(".sd-body") : null), title: ["Comments", "评论"],
    text: ["Comments work in here too: press C and click any part to leave a note. Following the comment later opens the drawer again at that item.", "这里也能评论：按 C，再点任何地方留言。之后点这条评论，会重新打开抽屉，回到这一项。"] });
})(window);
