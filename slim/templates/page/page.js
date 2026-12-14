/* Page: what every real site needs around the components it mounts (the gallery shell is only the demo's).

     const P = Page.init({ key: "evalsite", tabs: [...], render });   // reads the reader's last theme and language
     Page.setTheme("dark" | "light")   Page.setLang("zh" | "en")      Page.setAccent("ivory" | null)
     Page.setTheme(v, { ease: true })   the same as dusk or dawn over the whole page (the switches do this);
                             Page.ease(fn)   any other change of colours, cross-faded (ThemeEase below)
     Page.t(en, zh)          the string for the current language: pass it as every component's `t` option
     Page.onLang(fn)         runs after a language switch (fn(lang)); Page.onTheme(fn) after a theme switch
     Page.switches(host)     theme colour picker, light / dark and language (Controls.seg when loaded); the Guide docks there
     Page.tabs(host, items, render)   one tab per job; render(key, el) draws the shown tab into el
     Page.board(el)  Page.panel(board, w, title, { n, lede, height, grow, id, movable, fixed })   the board and one panel;
                             returns its body. Every panel resizes (edges, live), maximises (⤢, double-click; Esc) and,
                             with movable: true, moves; kept per tab. fixed: true = none of it. Page.resetLayout()
     Page.grow(body, { max })   a fixed-height body grows when its content needs more (grow: true on a panel)
     Page.cases(el, groups)  one quiet "Sample: <case> ▾" control at a toolbar's right end for data size, stress cases
                             and display tuning (Controls.cases); the toolbar itself keeps only the job's controls
     Page.redraw()           draws the shown tab again (after a picker inside the tab changes its data)
     Page.tabKeys()          the tabs' keys (#key in the URL opens one)   Page.go(key)   shows that tab
     Page.setCount(key, n)   changes the count beside a tab's label (item n) after init; null removes it
     Page.param(k)  Page.setParam(k, v)   state in the URL after the tab: #key?k=v (Collection, DataTable use it)
     Page.lock(release)      a click lock (a picked row): Esc or an empty click on the board runs release()
     Page.guide({ steps })   the Guide button and a tour per tab (init option tour: true | { steps })
   More than 8 tabs become a rail (left column, groups, a count per item; tabs option rail: true | false).
   Rows balance by content: a given height is where a block starts (it shrinks to what its content uses, grows when
   the content can use more), tall text flows into columns, a column or two moves between neighbours (see balance).
   The tab's last board reaches the bottom of the window (rows that can use height share the gap, by up to a third of
   the window; init option fill: false).
   Every [data-tip] outside a sheet, matrix or chart shows on hover as HTML; Controls.lang follows Page.lang.
     Page.onHide(fn | component)      inside render: runs fn (or component.destroy()) once, when this drawing is cleared
     Page.onShow(tab, fn)  Page.onHide(tab, fn)   run each time that tab is shown / stops being shown ("*" = any tab)

   Tab lifecycle: a tab's body is cleared and render runs again on every tab switch, Page.redraw() and language
   switch. Before the body is cleared, the drawing's Page.onHide callbacks run (stop players, destroy flow charts),
   then Page.onHide(tab) hooks when the tab itself goes away. Page.onShow(tab) hooks run after render when the tab
   comes into view (first show, a tab click, a hash change), not on redraws.

   One switch reaches every component:
     - <html data-theme> and <html lang> are set; Charts, Controls, KPI, Annotate, Schedules, Sequence, Flows, Nebula,
       Palettes and the trajectory flow chart watch them and redraw by themselves;
     - Traj.setLang is called when templates/trajectory/ is loaded;
     - the shown tab is drawn again (Page.tabs), which re-mounts the components that take a t(en, zh) option
       (Leaderboard, DataTable, NumberMatrix, ItemMatrix, Collection, Nebula); register anything else with Page.onLang.
   The reading position is kept across a switch. The choice is remembered per site (localStorage, `key`), and
   ?theme=dark&lang=zh in the URL wins (for screenshots and links). */
(function (global) {
  "use strict";
  const root = document.documentElement, fns = { lang: [], theme: [], show: [], hide: [] };
  // the language code is "en" | "zh" everywhere (API, URL, storage); any zh-* means Chinese; <html lang> is written
  // "zh-CN", as the gallery and every demo write it (browsers then pick Simplified Chinese fonts)
  const code = (v) => (/^zh/i.test(String(v || "")) ? "zh" : "en"), TAG = { en: "en", zh: "zh-CN" };
  const accentKey = (key) => key === "sakura" ? "blossom" : key;
  let key = "page", tabState = null, cleanups = null, tabKeys = [];
  const warn = (m) => console.warn("Page: " + m);
  const run = (f, ...a) => { try { f(...a); } catch (e) { console.error(e); } };   // one failing hook does not stop the others
  const off = (list, e) => () => { const i = list.indexOf(e); if (i >= 0) list.splice(i, 1); };
  const knownTab = (tab) => tab === "*" || !tabKeys.length || tabKeys.includes(tab) || (warn(`no tab "${tab}" (tabs: ${tabKeys.join(", ")})`), false);
  const hook = (list, tab, fn) => { if (typeof fn !== "function") throw new TypeError("Page.on" + (list === fns.show ? "Show" : "Hide") + "(tab, fn): fn is not a function");
    knownTab(tab); const e = { tab, fn }; list.push(e); return off(list, e); };
  const fire = (list, tab, el) => list.filter((e) => e.tab === "*" || e.tab === tab).forEach((e) => run(e.fn, el, tab));
  const store = {
    get: (k, d) => { try { return localStorage.getItem(key + "." + k) || d; } catch (e) { return d; } },
    set: (k, v) => { try { v == null ? localStorage.removeItem(key + "." + k) : localStorage.setItem(key + "." + k, v); } catch (e) {} },
  };
  const keepScroll = (fn) => { const y = global.scrollY; fn(); requestAnimationFrame(() => global.scrollTo(0, y)); };
  // theme-ease:begin (the same block is in gallery/gallery.js; tokens.css holds the motion)
  /* ThemeEase(change, o): a theme change eases in over the whole page at once. View Transitions cross-fade it
     (--dur-theme); o.day: "dark" | "light" (light ↔ dark) is dusk or dawn instead: the whole page dims (or brightens)
     as the new mode comes up, slower and softer (--dur-theme-day). o.live (a hover preview, the pointer stays live) and
     browsers without View Transitions get a colour transition only while the switch runs. Reduced motion, or a change
     inside another one: at once. Canvases and charts redraw once, under the fade. */
  if (!global.ThemeEase) {
    let depth = 0, timer = 0, vt = null;
    // a click during the fade hits the transition, not the page: end the fade and pass the click to what was under it
    global.addEventListener("click", (e) => {
      const t = vt; if (!t || e.target !== document.documentElement) return;
      t.skipTransition(); t.finished.finally(() => { const el = document.elementFromPoint(e.clientX, e.clientY);
        if (el && el !== document.documentElement) el.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, clientX: e.clientX, clientY: e.clientY })); });
    }, true);
    global.ThemeEase = (change, o = {}) => {
      const html = document.documentElement, run = () => { depth++; try { change(); } finally { depth--; } };
      if (depth || global.matchMedia("(prefers-reduced-motion: reduce)").matches || document.body.classList.contains("calm")) return run();
      if (o.live || !document.startViewTransition) {
        html.classList.add("theme-easing"); run(); clearTimeout(timer);
        timer = setTimeout(() => html.classList.remove("theme-easing"), 520); return;
      }
      const cls = o.day === "dark" ? "te-dusk" : o.day === "light" ? "te-dawn" : "te-fade";
      html.classList.remove("te-fade", "te-dusk", "te-dawn"); html.classList.add(cls);
      const t = vt = document.startViewTransition(run);
      t.finished.finally(() => { if (vt === t) { vt = null; html.classList.remove(cls); } });
    };
  }
  // theme-ease:end
  const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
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
  const lab = SlimText.for("Page");
  // a panel's evidence label (Page.panel o.evidence): HTML or an element, or null
  let evWarned = false;
  const evidenceOf = (v) => {
    if (v == null || v === false || v === "") return null;
    if (typeof Node !== "undefined" && v instanceof Node) return v;
    if (typeof v === "object" && typeof v.panel === "string") return v.panel || null;   // InContext.evidence(items)
    if (typeof v === "string" && /</.test(v)) return v;
    const kind = typeof v === "string" ? v : v.kind, IC = global.InContext;
    if (IC && IC.provenance) return IC.provenance(kind, { t: P.t, note: typeof v === "object" ? v.note : undefined });
    if (!evWarned) { evWarned = true; warn(`panel evidence "${kind}" needs templates/pale-learned/context.js (InContext); shown as a plain word`); }
    return `<span class="pg-evw">${esc(kind)}</span>`;
  };
  // the hash is #tab or #tab?k=v&…: the tab first, component state after it
  const hashParts = () => { const h = global.location.hash.slice(1), i = h.indexOf("?"); return [decodeURIComponent(i < 0 ? h : h.slice(0, i)), new URLSearchParams(i < 0 ? "" : h.slice(i + 1))]; };
  // a tab the reader moves to is a step in the browser's history (Back returns to the tab before); state inside a tab
  // (a selected item, a filter: setParam) replaces the current step
  const writeHash = (tab, q, push) => { const s = q.toString(), h = "#" + encodeURIComponent(tab) + (s ? "?" + s : ""); const H = global.history; if (!H || !H.replaceState) return;
    if (push && global.location.hash !== h) H.pushState(null, "", h); else H.replaceState(null, "", h); };

  // a maximised panel: Esc restores it, unless a lock was taken inside it since (that lock is released first)
  let maxed = null, maxLocks = 0;
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !e.defaultPrevented && maxed && locks.length <= maxLocks) { e.preventDefault(); restoreMax(); } });
  // click locks: Esc (when no overlay, chart pin or tour took it) or an empty click on the board releases the latest
  let locks = [];
  const release = () => { const f = locks.pop(); if (f) run(f); return !!f; };
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !e.defaultPrevented && locks.length && release()) e.preventDefault(); });
  document.addEventListener("click", (e) => { if (locks.length && e.target.matches && e.target.matches(".pg-board, .pg-tab-body, .pg-page, body.pg")) release(); });

  // [data-tip] (HTML, as the gallery shell shows it; data-tip-zh in Chinese) on anything that does not show its own
  const OWN_TIP = ".dt-host, .nm-host, .ch, .ch-root, [data-tip-own], .ic-prov, .ic-dir, .ic-d, .tour-card";
  let tipEl = null, tipFor = null;
  const tipHide = () => { tipFor = null; if (global.Charts && global.Charts.tip) global.Charts.tip.hide(); if (tipEl) tipEl.classList.remove("on"); };
  const tipShow = (el) => {
    const html = (P.lang() === "zh" && el.getAttribute("data-tip-zh")) || el.getAttribute("data-tip"), r = el.getBoundingClientRect();
    if (!html) return;
    if (global.Charts && global.Charts.tip && global.Charts.tip.at) { global.Charts.tip.at(html, { left: r.left, top: r.bottom + 4, width: 0, height: 0 }); return; }
    if (!tipEl) { tipEl = document.createElement("div"); tipEl.className = "pg-tip"; tipEl.setAttribute("role", "tooltip"); document.body.append(tipEl); }
    tipEl.innerHTML = html; tipEl.classList.add("on");
    const w = tipEl.offsetWidth, h = tipEl.offsetHeight;
    tipEl.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.left)) + "px";
    tipEl.style.top = (r.bottom + 6 + h > innerHeight - 8 ? r.top - h - 6 : r.bottom + 6) + "px";
  };
  let tipsOn = false;
  const wireTips = () => {
    if (tipsOn || (global.G && global.G.showTip)) return; tipsOn = true;
    const pick = (t) => { const el = t && t.closest && t.closest("[data-tip]"); return el && !el.closest(OWN_TIP) ? el : null; };
    document.addEventListener("mouseover", (e) => { const el = pick(e.target); if (el) { if (el !== tipFor) { tipFor = el; tipShow(el); } } else if (tipFor) tipHide(); });
    document.addEventListener("focusin", (e) => { const el = pick(e.target); if (el) { tipFor = el; tipShow(el); } });
    document.addEventListener("focusout", () => tipFor && tipHide());
    global.addEventListener("scroll", () => tipFor && tipHide(), true);
  };
  // inputs written with data-zh-ph take the placeholder of the current language
  const placeholders = () => document.querySelectorAll("[data-zh-ph]").forEach((el) => {
    if (el.dataset.enPh == null) el.dataset.enPh = el.getAttribute("placeholder") || "";
    el.placeholder = P.lang() === "zh" ? el.dataset.zhPh : el.dataset.enPh; });

  // the board reaches the bottom of the window: when the tab's blocks end above it, the rows of the last board that
  // hold a block able to use height share the gap by their heights (their panels get .pg-last; a body given a height
  // there grows with its row), by at most a third of the window (or 35% of those rows): a small gap closes, a tab
  // that is mostly empty stays visibly short (check_bands --site --space fails it) and needs the figure it is missing,
  // not stretched blocks.
  // Only blocks whose content uses the height take it: a body given a height (charts, flows redraw to it), a drawing
  // that asked for more (data-grow-h), a sheet with rows still waiting, or Page.panel(…, { stretch: true }). Text
  // panels in those rows keep their height (.pg-hold); a tab with nothing that can use height does not stretch
  // (a gap up to 40 px still closes across the last row).
  let fillOn = true;
  const canGrow = (p) => { const bd = p.querySelector(":scope > .pg-body"); if (!bd || bd.dataset.stretch === "0" || p.classList.contains("pg-sized")) return false;
    if (bd.querySelector(".ch[data-spare-h]") || textOnly(bd)) return false;
    if (bd.dataset.stretch === "1" || bd.querySelector("[data-grow-h]")) return true;
    // a flow already as large as its width (or full size) allows has no use for more height
    const fl = bd.querySelector(".fl[data-want-h]"); if (fl) return +fl.dataset.wantH > (fl.querySelector(".fl-view") || fl).clientHeight + 8;
    // a chart of a handful of marks (6 bars or points or fewer) reads the same taller: it keeps its height
    const chs = [...bd.querySelectorAll(".ch-marks")];
    if (chs.length && chs.every((m) => Math.max(m.querySelectorAll("[data-k]").length, m.querySelectorAll("rect, circle, ellipse, path, polygon").length) <= 6)) return false;
    // a sheet whose rows all show, or a matrix (cells keep their size), has no use for more height
    if (!chs.length && within(bd, ".nm-host")) return false;
    if (bd.classList.contains("pg-fixed") && (chs.length || !within(bd, ".dt-host"))) return true;
    const w = bd.querySelector(".dt-host .dt-wrap"); return !!w && (w.scrollHeight > w.clientHeight + 2 || !!bd.querySelector(".dt-host .js-np:not([disabled])")); };
  /* Rows balanced by content (references/layout-motion.md "Rows balanced by content"). A row is as tall as its
     tallest block, so a short block beside a tall one leaves a band the reader sees as waste. Before the last row
     fills the window, every row of the board is balanced:
     - a body given a height is elastic: it shrinks to what its content uses (a sheet whose rows all show, a short bar
       list at its calm pitch, data-spare-h, a flow at full size) and grows, up to 1.5 x its height, when the content
       can use more (rows still waiting, a flow under its readable size, a chart of many marks, stretch: true), so it
       meets the row's height; the author's height is where it starts, never a floor for empty space;
     - a text block taller than everything beside it flows into 2 or 3 columns (each 260 px or more);
     - one or two columns move between the blocks of a row when that leaves under 70 % of the row's empty area
       (widths the reader set hold; no block under 3 columns or 240 px).
     A block that cannot use height is never stretched: its band stays visible and says the row needs other content. */
  const MIN_PANEL = 240, FLOW_COL = 260, FLOW_GAP = 28;
  // a component may be mounted into the body itself (DataTable(body)) or inside it
  const within = (bd, sel) => (bd.matches(sel) ? bd : bd.querySelector(sel));
  const textOnly = (bd) => !within(bd, ".dt-host, .nm-host, .ch, .fl, canvas, button, input, select, textarea, iframe, video");
  // a sheet whose block is taller than its rows need says the height it fits exactly (table.js "dt-hug")
  document.addEventListener("dt-hug", (e) => { const b = e.detail && e.detail.box; if (b && b.classList && b.classList.contains("pg-body")) b._dtNeed = e.detail.height; });
  // the height a body's content takes: the body measured at height auto (and put back in the same task)
  function contentH(bd) {
    const h = bd.style.height; bd.style.height = "auto"; const n = bd.getBoundingClientRect().height; bd.style.height = h;
    return Math.ceil(n);
  }
  // the heights a body given a height may take: [lo, hi]; h0 is the author's
  function elastic(bd) {
    const cur = bd.getBoundingClientRect().height, h0 = bd._h0 || (bd._h0 = parseFloat(bd.style.height) || cur);
    let lo = h0, hi = h0;
    const dt = within(bd, ".dt-host"), fl = bd.querySelector(".fl[data-want-h]"), chs = [...bd.querySelectorAll(".ch")];
    if (fl) {
      // a flow short of its readable size (data-need-h) keeps what it was granted at this width (it never shrinks:
      // its fit follows the box a frame late, and a card cut at the edge costs more than a band)
      const view = (fl.querySelector(".fl-view") || fl).clientHeight, want = +fl.dataset.wantH || 0, need = +fl.dataset.needH || 0, wk = Math.round(bd.clientWidth / 40);
      if (bd._flw !== wk) { bd._flw = wk; bd._flLo = 0; }
      if (need > 2) bd._flLo = Math.max(bd._flLo || 0, cur + need);
      lo = Math.max(cur, bd._flLo ? Math.min(h0 * 1.6, Math.max(h0, bd._flLo)) : h0);   // (a flow does not ask again after a shrink)
      hi = Math.max(lo, want > view + 8 ? Math.min(h0 * 1.6, cur + want - view) : lo);
    } else if (dt) {
      const v = dt.fitView, w = dt.querySelector(".dt-wrap");
      if (!v || !v.fitted) return { lo: cur, hi: cur, h0 };   // not fitted yet
      // rows waiting: not drawn (a page), scrolled out of view, or a next page (from the rows, not the sheet's own count)
      const trs = [...dt.querySelectorAll("tbody tr:not(.dt-total):not(.dt-vpad)")], scrolls = !!w && w.scrollHeight > w.clientHeight + 2, paged = v.rowsTotal > trs.length || !!dt.querySelector(".js-np:not([disabled])");
      // rows still waiting: the sheet shows them all when that takes at most 1.5 x its height, else it pages from here
      // (a sheet that scrolls says exactly how much is hidden; a paged one is estimated from its rows' heights)
      if (scrolls || paged) { const avg = trs.length ? trs.reduce((a, t) => a + t.offsetHeight, 0) / trs.length : 34;
        const all = cur + 8 + (scrolls && !paged ? w.scrollHeight - w.clientHeight : avg * Math.max(1, v.rowsTotal - trs.length));
        hi = Math.max(cur, Math.min(h0 * 1.5, innerHeight * 0.8)); lo = all <= hi ? all : Math.min(hi, Math.max(h0, cur)); }
      // rows all shown: the height the sheet asked for when it last had room to spare (dt-hug), else what it takes
      else lo = hi = Math.min(Math.max(h0, cur), bd._dtNeed || contentH(bd) + 8);
    } else if (chs.length) {
      // a chart keeps its plot's floor (196 px); a short list says what it leaves unused (data-spare-h)
      // (the spare belongs to the last drawing, whose height may not be the plot's yet), nor its block's min-height
      const spare = Math.min(...chs.map((c) => { const pl = c.querySelector(".ch-plot"), sv = pl && pl.querySelector(":scope > svg"); if (!sv || !c.dataset.spareH) return 0;
        const drawn = sv.getBoundingClientRect().height, used = Math.max(196, drawn - +c.dataset.spareH);
        return Math.max(0, Math.min(pl.clientHeight - used, c.offsetHeight - (parseFloat(getComputedStyle(c).minHeight) || 0))); }));
      const few = chs.every((c) => { const m = c.querySelector(".ch-marks"); return m && Math.max(m.querySelectorAll("[data-k]").length, m.querySelectorAll("rect, circle, ellipse, path, polygon").length) <= 6; });
      // a short list keeps the height it was cut to (at its pitch it no longer reports a spare)
      if (chs.some((c) => c.dataset.spareH)) bd._chLo = Math.max(contentH(bd), cur) - spare;
      if (bd._chLo) lo = hi = bd._chLo;
      else hi = few && !bd.querySelector("[data-grow-h]") ? h0 : h0 * 1.4;
    } else if (textOnly(bd) && bd.textContent.trim() && !bd.classList.contains("pg-grow")) return null;   // text in a body given a height takes its own height (a band under it is no use)
    else return { lo: cur, hi: cur, h0 };   // empty (content still to come) or something else: as it is
    if (bd.dataset.stretch === "1" && !(lo === hi && lo < h0)) hi = Math.max(hi, h0 * 1.4);
    if (bd.dataset.stretch === "0") hi = lo;
    return { lo, hi, h0 };
  }
  // the row's height and empty area at the current widths: rigid blocks at their own height, elastic ones within [lo, hi]
  function planRow(row) {
    row.forEach((x) => (x.p.style.alignSelf = "start"));
    let rigid = 0, lows = 0, prefs = 0;
    row.forEach((x) => { if (x.el) { x.extra = x.p.offsetHeight - x.bd.offsetHeight; lows = Math.max(lows, x.el.lo + x.extra); prefs = Math.max(prefs, Math.min(x.el.hi, Math.max(x.el.lo, x.el.h0)) + x.extra); }
      else { x.nat = x.p.offsetHeight; rigid = Math.max(rigid, x.nat); } });
    const H = Math.max(rigid, lows, row.some((x) => !x.el) ? 0 : prefs);
    // the empty area that counts is what the first view shows (a band far below the fold under a long list counts less)
    const top = row[0].p.getBoundingClientRect().top + global.scrollY, fold = Math.max(global.innerHeight, top + 240) - top;
    let waste = 0;
    row.forEach((x) => { x.h = x.el ? Math.min(x.el.hi, Math.max(x.el.lo, H - x.extra)) + x.extra : x.nat;
      waste += (Math.max(0, Math.min(H, fold) - x.h) + 0.25 * Math.max(0, H - Math.max(x.h, fold))) * x.p.offsetWidth; });
    row.forEach((x) => (x.p.style.alignSelf = ""));
    return { H, waste };
  }
  // text a body shows cut: an ellipsis on a box narrower than its text, a line clamp, an SVG label ending in "…"
  function cutsIn(bd) {
    let n = 0; const seen = new Set();
    const walk = document.createTreeWalker(bd, NodeFilter.SHOW_TEXT);
    for (let t; (t = walk.nextNode());) {
      if (!t.nodeValue.trim()) continue;
      // the box that cuts may hold the text in a child (a chip in a one-line row)
      for (let e = t.parentElement; e && e !== bd && !seen.has(e); e = e.parentElement) {
        seen.add(e);
        if (e instanceof SVGElement) { if (e.tagName === "text" && /\u2026\s*$/.test(e.textContent)) n++; continue; }
        if (!e.getClientRects().length) break;
        const cs = getComputedStyle(e);
        if ((cs.textOverflow === "ellipsis" && e.scrollWidth > e.clientWidth + 1) || (cs.webkitLineClamp !== "none" && e.scrollHeight > e.clientHeight + 1)) n++;
      }
    }
    return n;
  }
  // the widths a row settled on, per tab and board width: a language, theme or redraw keeps them (moving them by the
  // other language's text would give each language its own layout)
  const BAL_MEMO = new Map();
  function balance(b, shape) {
    const ps = panelsOf(b).filter((p) => p.getClientRects().length && !p.classList.contains("pg-max"));
    const memoAt = (tabState ? tabState.key : "") + "|" + Math.round(b.clientWidth / 8); if (!BAL_MEMO.has(memoAt)) BAL_MEMO.set(memoAt, new Map()); const memo = BAL_MEMO.get(memoAt);
    // a column move whose block cuts text once its content has drawn at the new width (a chart fits its labels a
    // frame later) goes back, and the row keeps the author's widths from then on
    if (!shape && b._moves) {
      const now = performance.now(), due = b._moves.filter((m) => now - m.at >= 300); b._moves = b._moves.filter((m) => !due.includes(m));
      for (const m of due) {
        if (!m.from.isConnected || !m.to.isConnected || spanOf(m.from) !== m.sa - m.dw) continue;
        const bd = m.from.querySelector(":scope > .pg-body"), n = bd ? cutsIn(bd) : 0;
        if (n <= m.cuts) continue;
        setSpan(m.from, m.sa); setSpan(m.to, spanOf(m.to) - m.dw); m.from._keepw = true;
        if (memo.has(m.rk)) memo.set(m.rk, memo.get(m.rk).map((w, i) => (i === m.ia ? m.sa : i === m.iz ? w - m.dw : w)));
        console.info(`Page: "${(m.from.querySelector(".pg-ph h2") || {}).textContent || pkey(m.from)}" keeps its ${m.sa} columns: at ${m.sa - m.dw} it cut ${n - m.cuts} text${n - m.cuts > 1 ? "s" : ""} (keepWidth: true keeps a width without asking)`);
        refill(b);
      }
    }
    const saved = layoutGet().w || {}, narrow = narrowNow();
    // widths and columns are decided once the blocks have drawn (and on a window resize); later passes only size heights
    if (shape) ps.forEach((p) => { if (p._w0 == null) p._w0 = p.dataset.w0 != null ? +p.dataset.w0 : spanOf(p); if (!saved[pkey(p)] && spanOf(p) !== p._w0) setSpan(p, p._w0);
      const bd = p.querySelector(":scope > .pg-body"); if (bd) bd.classList.remove("pg-flow"); });
    const rows = new Map();
    ps.forEach((p) => { const k = Math.round(p.offsetTop); if (!rows.has(k)) rows.set(k, []); rows.get(k).push(p); });
    const cs = getComputedStyle(b), gap = parseFloat(cs.columnGap) || 16, col = (b.clientWidth - 11 * gap) / 12, px = (n) => n * col + (n - 1) * gap;
    for (const r of rows.values()) {
      const row = r.map((p) => { const bd = p.querySelector(":scope > .pg-body"); const fixed = bd && !p.classList.contains("pg-sized") && (bd.classList.contains("pg-fixed") || bd.style.height);
        const el = fixed ? elastic(bd) : null; if (fixed && !el) bd.style.height = "";
        return { p, bd, el }; }).filter((x) => x.bd);
      if (!row.length) continue;
      let plan = planRow(row);
      // a text block taller than everything beside it flows into columns
      const tall = row.filter((x) => !x.el && !x.p.classList.contains("pg-sized")).sort((a, z) => z.nat - a.nat)[0];
      const others = Math.max(0, ...row.filter((x) => x !== tall).map((x) => (x.el ? x.el.hi + x.extra : x.nat)));
      if (shape && tall && row.length > 1 && tall.nat > others + 40 && textOnly(tall.bd)) {
        let best = plan.waste, bestK = 0;
        for (const k of [2, 3]) { if ((tall.bd.clientWidth - (k - 1) * FLOW_GAP) / k < FLOW_COL) break;
          tall.bd.style.setProperty("--pg-cols", k); tall.bd.classList.add("pg-flow"); const w = planRow(row).waste; if (w < best - 1) { best = w; bestK = k; } }
        if (bestK) tall.bd.style.setProperty("--pg-cols", bestK); else { tall.bd.classList.remove("pg-flow"); tall.bd.style.removeProperty("--pg-cols"); }
        plan = planRow(row);
      }
      // widths by content: one or two columns move from a block to a neighbour (never one whose author kept its width)
      const rk = row.map((x) => pkey(x.p)).join(","), was = shape && memo.get(rk);
      if (was && !row.some((x) => saved[pkey(x.p)] || x.p.classList.contains("pg-sized"))) { row.forEach((x, i) => { if (spanOf(x.p) !== was[i]) setSpan(x.p, was[i]); }); plan = planRow(row); }
      else if (shape && !narrow && row.length > 1 && plan.waste > 0 && !row.some((x) => saved[pkey(x.p)] || x.p.classList.contains("pg-sized") || x.p.dataset.keepw === "1")) {
        // moves that leave under 70% of the empty area, best first; the first whose narrowed block cuts no more text
        // than at its own width is taken (no block shrinks below what its content needs)
        const cands = [];
        for (const a of row) for (const z of row) for (const dw of [1, 2]) {
          if (a === z || a.p._keepw || spanOf(a.p) - dw < 3 || px(spanOf(a.p) - dw) < MIN_PANEL) continue;
          const sa = spanOf(a.p), sz = spanOf(z.p); setSpan(a.p, sa - dw); setSpan(z.p, sz + dw);
          const w = planRow(row).waste; if (w < 0.7 * plan.waste && w < plan.waste - 1) cands.push({ a, z, dw, w });
          setSpan(a.p, sa); setSpan(z.p, sz);
        }
        cands.sort((x, y) => x.w - y.w);
        for (const c of cands) {
          const sa = spanOf(c.a.p), sz = spanOf(c.z.p), cuts = c.a.cuts ?? (c.a.cuts = cutsIn(c.a.bd));
          setSpan(c.a.p, sa - c.dw); setSpan(c.z.p, sz + c.dw);
          if (cutsIn(c.a.bd) > cuts) { setSpan(c.a.p, sa); setSpan(c.z.p, sz); continue; }
          (b._moves || (b._moves = [])).push({ from: c.a.p, to: c.z.p, dw: c.dw, sa, cuts, rk, ia: row.indexOf(c.a), iz: row.indexOf(c.z), at: performance.now() });
          clearTimeout(b._mvT); b._mvT = setTimeout(() => refill(b), 400);
          break;
        }
        plan = planRow(row);
      }
      if (shape && !narrow && row.length > 1 && !was) memo.set(rk, row.map((x) => spanOf(x.p)));
      row.forEach((x) => { if (!x.el) return; const to = Math.round(x.h - x.extra); if (Math.abs(to - x.bd.getBoundingClientRect().height) > 3) x.bd.style.height = to + "px"; });
    }
  }
  // bal: balance the rows first ("shape": decide widths and text columns too, else heights only)
  function fillBoard(body, bal) {
    body.querySelectorAll(".pg-last").forEach((p) => p.classList.remove("pg-last"));
    body.querySelectorAll(".pg-hold").forEach((p) => { p.classList.remove("pg-hold"); p.style.removeProperty("--pg-hold"); });
    boardsOf(body).forEach((bb) => { bb.style.gridTemplateRows = ""; bb.style.minHeight = ""; if (bal) balance(bb, bal === "shape"); });
    const b = body.lastElementChild;
    body.classList.toggle("pg-filled", fillOn);
    if (!b || !b.classList.contains("pg-board")) return;
    b.style.gridTemplateRows = ""; b.style.minHeight = ""; b._fillH = null;
    if (!fillOn) return;
    watchFill(b);
    const ps = [...b.children].filter((p) => p.classList.contains("pg-panel") && p.getClientRects().length);
    if (!ps.length) return;
    const tops = [...new Set(ps.map((p) => Math.round(p.offsetTop)))].sort((x, y) => x - y);
    const page = b.closest(".pg-page"), padB = page ? parseFloat(getComputedStyle(page).paddingBottom) || 0 : 0;
    const gap = global.innerHeight - padB - (b.getBoundingClientRect().bottom + global.scrollY);
    delete b.dataset.unfilled; delete b.dataset.stretched;
    if (gap < 2) { b._fillH = b.offsetHeight; return; }
    const rows = tops.map((t) => ps.filter((p) => Math.round(p.offsetTop) === t)), hs = rows.map((r) => Math.max(...r.map((p) => p.offsetHeight)));
    const grows = rows.map((r) => r.some(canGrow)), sumH = hs.reduce((a, h, i) => a + (grows[i] ? h : 0), 0), lastI = rows.length - 1;
    let add = Math.min(gap, Math.max(160, sumH * 0.35, global.innerHeight * 0.32));
    // up to 40 px (under check_bands' band limit) the whole last row closes the gap; more goes only to blocks that can use it
    if (add <= 40 || !sumH) {
      if (add > 40) b.dataset.unfilled = Math.round(add);   // nothing can use the height: check_bands warns instead of failing up to this
      else { b.style.gridTemplateRows = rows.map((r, i) => (i === lastI ? `minmax(${Math.round(hs[i] + add)}px, auto)` : "auto")).join(" "); rows[lastI].forEach((p) => p.classList.add("pg-last")); }
      b._fillH = b.offsetHeight; return;
    }
    // every row with a block that can use height shares the spare height by its own height; a row whose only growing
    // blocks are flows grows no taller than the tallest of them can use (data-want-h)
    const capOf = (r) => Math.max(0, ...r.filter(canGrow).map((p) => { const fl = p.querySelector(":scope > .pg-body .fl[data-want-h]"); return fl ? +fl.dataset.wantH - (fl.querySelector(".fl-view") || fl).clientHeight : Infinity; }));
    let used = 0;
    const tracks = rows.map((r, i) => { if (!grows[i]) return "auto";
      const s = Math.round(Math.min(capOf(r), add * hs[i] / sumH)); used += s;
      // check_bands --site --space fails a stretched block whose content then covers under 55 % of it
      if (s > 40) r.forEach((p) => { if (!canGrow(p)) { p.style.setProperty("--pg-hold", p.offsetHeight + "px"); p.classList.add("pg-hold"); } });
      r.forEach((p) => p.classList.add("pg-last")); return `minmax(${hs[i] + s}px, auto)`; });
    b.style.gridTemplateRows = tracks.join(" ");
    if (used > 40) b.dataset.stretched = used;
    if (add - used > 40) b.dataset.unfilled = Math.round(add - used);
    b._fillH = b.offsetHeight;
  }
  // a block that grows after the first fill (a chart asking for its floor, a sheet that fitted its rows) fills again;
  // a drawing that asks for height later (data-need-h, a flow refitted to a new width) gets its row's heights refined
  let fillRO = null, fillMO = null, fillWatched = null;
  function watchFill(b) {
    if (typeof ResizeObserver === "undefined" || fillWatched === b) return;
    if (!fillRO) fillRO = new ResizeObserver((es) => es.forEach((e) => { const x = e.target;
      if (x._fillH == null || Math.abs(x.offsetHeight - x._fillH) <= 2) return;
      clearTimeout(x._fillT); x._fillT = setTimeout(() => x.isConnected && fillBoard(x.parentElement), 150); }));
    if (!fillMO && typeof MutationObserver !== "undefined") fillMO = new MutationObserver((ms) => { const x = fillWatched;
      if (!x || !x.isConnected || !ms.some((m) => m.target.dataset.needH)) return;
      clearTimeout(x._needT); x._needT = setTimeout(() => x.isConnected && fillBoard(x.parentElement, true), 150); });
    if (fillWatched) fillRO.unobserve(fillWatched);
    fillRO.observe(b); fillWatched = b;
    if (fillMO) { fillMO.disconnect(); fillMO.observe(b, { subtree: true, attributes: true, attributeFilter: ["data-need-h"] }); }
  }

  /* Panel furniture: every panel can be resized, maximised and (movable: true) moved, as the gallery's board does.
     The east and south edges and the corner follow the pointer every frame and the content reflows with them (charts,
     flows and sheets redraw to their box); the width snaps to whole columns on release, sharing the edge with the
     right-hand neighbour in its row. ⤢ or a double-click on the header maximises, Esc or the backdrop restores. The
     reader's widths, heights and order are kept per tab (localStorage key.layout.<tab>); a double-click on an edge
     gives the row back its widths. Page.panel(…, { fixed: true }) has none of it; init option furniture: false. */
  let furnOn = true, accentsOn = true;
  // the Guide button sits in front of the switches in the header (it covered sheet cells and text when it floated);
  // a page without switches keeps it floating and reserves its height under the board
  const dockGuide = (btn) => { const host = P._sw; if (!btn) return;
    if (host) { btn.classList.add("pg-guide-dock"); host.prepend(btn); document.body.classList.remove("pg-guide-float"); }
    else document.body.classList.add("pg-guide-float"); };
  const MINH = 120, EASE = "cubic-bezier(.22,.8,.24,1)";
  const reducedMo = () => !!(global.matchMedia && global.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const narrowNow = () => !!(global.matchMedia && global.matchMedia("(max-width: 900px)").matches);
  const curTab = () => (tabState ? tabState.key : "page");
  const layoutGet = () => { try { return JSON.parse(store.get("layout." + curTab(), "")) || {}; } catch (e) { return {}; } };
  const layoutSet = (L) => store.set("layout." + curTab(), (L.w && Object.keys(L.w).length) || (L.h && Object.keys(L.h).length) || (L.order && Object.keys(L.order).length) ? JSON.stringify(L) : null);
  const boardsOf = (body) => [...body.querySelectorAll(".pg-board")].filter((b) => !b.parentElement.closest(".pg-board"));
  const panelsOf = (b) => [...b.children].filter((p) => p.classList.contains("pg-panel"));
  const pkey = (p) => p.dataset.pid || p.id || "p" + p.dataset.pi;
  const bkey = (b) => { const h = b.closest(".pg-tab-body") || document.body; return "b" + boardsOf(h).indexOf(b); };
  const spanOf = (p) => +(p.dataset.w || 12);
  const setSpan = (p, n) => { if (n >= 12) delete p.dataset.w; else p.dataset.w = n; };
  // the elements glide from where they were drawn (Change.flip's look, without needing the effects kit)
  function glide(els, mutate, dur = 260) {
    els = els.filter(Boolean); const before = new Map(els.map((e) => [e, e.getBoundingClientRect()])); mutate();
    if (reducedMo()) return;
    els.forEach((e) => { const a = before.get(e), r = e.getBoundingClientRect(); if (!r.width || !a.width) return; const dx = a.left - r.left, dy = a.top - r.top;
      if (Math.abs(dx) < 1 && Math.abs(dy) < 1) return; e.animate([{ transform: `translate(${dx}px,${dy}px)` }, { transform: "none" }], { duration: dur, easing: EASE }); });
  }
  function restoreLayout(body) {
    if (!furnOn) return;
    const L = layoutGet();
    boardsOf(body).forEach((b) => {
      const ps = panelsOf(b), ord = L.order && L.order[bkey(b)];
      if (ord && ord.length) { const at = (p) => { const i = ord.indexOf(pkey(p)); return i < 0 ? 1e4 + ps.indexOf(p) : i; }; ps.slice().sort((x, y) => at(x) - at(y)).forEach((p) => b.append(p)); }
      ps.forEach((p) => { if (!p.classList.contains("pg-furn")) return; const k = pkey(p);
        if (L.w && L.w[k]) setSpan(p, L.w[k]);
        if (L.h && L.h[k]) { p.style.height = L.h[k] + "px"; p.classList.add("pg-sized"); } });
    });
  }
  function saveLayout(b) {
    const L = layoutGet(); L.w = L.w || {}; L.h = L.h || {};
    panelsOf(b).forEach((p) => { if (!p.classList.contains("pg-furn")) return; const k = pkey(p);
      if (spanOf(p) !== +(p.dataset.w0 || 12)) L.w[k] = spanOf(p); else delete L.w[k];
      if (p.classList.contains("pg-sized")) L.h[k] = Math.round(p.offsetHeight); else delete L.h[k]; });
    if (panelsOf(b).some((p) => p.dataset.moved)) { L.order = L.order || {}; L.order[bkey(b)] = panelsOf(b).map(pkey); }
    layoutSet(L);
  }
  const refill = (b) => { const body = b.closest(".pg-tab-body"); if (body) { clearTimeout(b._rf); b._rf = setTimeout(() => fillBoard(body, true), 60); } };
  function furnish(p, o) {
    p.classList.add("pg-furn"); p.dataset.w0 = p.dataset.w || 12;
    if (o.movable) p.classList.add("pg-movable");
    if (o.resize !== false) p.insertAdjacentHTML("beforeend", '<i class="pg-rz pg-rz-e" aria-hidden="true"></i><i class="pg-rz pg-rz-s" aria-hidden="true"></i><i class="pg-rz pg-rz-se" aria-hidden="true"></i>');
    const ph = p.querySelector(":scope > .pg-ph");
    if (ph && o.max !== false) {
      const b = document.createElement("button"); b.type = "button"; b.className = "pg-maxb"; ph.append(b); maxLabel(b, false);
    }
  }
  function maxLabel(b, on) {
    b.innerHTML = on ? '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M6.5 2.5v4h-4M9.5 13.5v-4h4M6.5 6.5 2 2M9.5 9.5 14 14"/></svg>'
      : '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M9.5 2.5h4v4M6.5 13.5h-4v-4M13.5 2.5 9 7M2.5 13.5 7 9"/></svg>';
    b.setAttribute("aria-label", on ? P.t("Restore (Esc)", "还原（Esc）") : P.t("Maximise (Esc restores)", "放大（Esc 还原）"));
    b.setAttribute("data-tip", on ? "Restore (Esc)" : "Maximise; Esc restores"); b.setAttribute("data-tip-zh", on ? "还原（Esc）" : "放大；Esc 还原");
    b.setAttribute("aria-pressed", on ? "true" : "false");
  }
  let backdrop = null, maxGhost = null;
  function maximise(p) {
    if (maxed) { const was = maxed; restoreMax(); if (was === p) return; }
    const r0 = p.getBoundingClientRect();
    maxGhost = document.createElement("div"); maxGhost.className = "pg-ghost"; maxGhost.style.gridColumn = getComputedStyle(p).gridColumnEnd === "auto" ? "span 12" : getComputedStyle(p).gridColumnEnd;
    maxGhost.style.height = p.offsetHeight + "px"; p.after(maxGhost);
    if (!backdrop) { backdrop = document.createElement("div"); backdrop.className = "pg-backdrop"; backdrop.onclick = () => restoreMax(); document.body.append(backdrop); }
    backdrop.classList.add("on"); p.classList.add("pg-max"); maxed = p; maxLocks = locks.length; tipHide();
    const b = p.querySelector(":scope > .pg-ph > .pg-maxb"); if (b) { maxLabel(b, true); b.focus({ preventScroll: true }); }
    const r1 = p.getBoundingClientRect();
    if (!reducedMo()) p.animate([{ transformOrigin: "0 0", transform: `translate(${r0.left - r1.left}px,${r0.top - r1.top}px) scale(${r0.width / r1.width},${r0.height / r1.height})`, opacity: 0.9 }, { transformOrigin: "0 0", transform: "none", opacity: 1 }], { duration: 300, easing: EASE });
  }
  function restoreMax(quiet) {
    const p = maxed; if (!p) return; maxed = null;
    const r0 = p.getBoundingClientRect();
    p.classList.remove("pg-max"); if (backdrop) backdrop.classList.remove("on");
    if (maxGhost) { maxGhost.remove(); maxGhost = null; }
    const b = p.querySelector(":scope > .pg-ph > .pg-maxb"); if (b) maxLabel(b, false);
    if (quiet || !p.isConnected) return;
    const r1 = p.getBoundingClientRect();
    if (!reducedMo() && r1.width) p.animate([{ transformOrigin: "0 0", transform: `translate(${r0.left - r1.left}px,${r0.top - r1.top}px) scale(${r0.width / r1.width},${r0.height / r1.height})` }, { transformOrigin: "0 0", transform: "none" }], { duration: 260, easing: EASE });
    if (b) b.focus({ preventScroll: true });
  }
  // edges and corner: the panel follows the pointer every frame (its content redraws to it), whole columns on release
  function startResize(e, h) {
    const p = h.closest(".pg-panel"), b = p && p.parentElement;
    if (!b || e.button !== 0 || p.classList.contains("pg-max")) return;
    e.preventDefault(); e.stopPropagation(); tipHide(); try { h.setPointerCapture(e.pointerId); } catch (x) {}
    const cs = getComputedStyle(b), gap = parseFloat(cs.columnGap) || 16, col = (b.clientWidth - 11 * gap) / 12, unit = col + gap;
    const horiz = !narrowNow() && !h.classList.contains("pg-rz-s"), vert = !h.classList.contains("pg-rz-e");
    const row = panelsOf(b).filter((q) => q.getClientRects().length && Math.abs(q.offsetTop - p.offsetTop) < 2).sort((x, y) => x.offsetLeft - y.offsetLeft);
    const nx = row[row.indexOf(p) + 1], nb = nx && nx.classList.contains("pg-furn") && nx.offsetLeft > p.offsetLeft ? nx : null;
    const w0 = spanOf(p), wb0 = nb ? spanOf(nb) : 0, used = row.reduce((s, q) => s + spanOf(q), 0);
    const maxN = nb ? w0 + wb0 - 2 : Math.max(w0, Math.min(12, 12 - used + w0)), x0 = e.clientX, y0 = e.clientY, pw0 = p.offsetWidth, nbw0 = nb ? nb.offsetWidth : 0, h0 = p.offsetHeight;
    let last = e, raf = 0, n = w0, px = pw0;
    h.classList.add("on"); p.classList.add("pg-sizing"); if (nb) nb.classList.add("pg-sizing", "pg-sizing-nb");
    document.body.classList.add("pg-dragging"); document.body.style.cursor = getComputedStyle(h).cursor;
    const step = () => { raf = 0;
      if (horiz) {
        px = Math.max(2 * col + gap, Math.min(maxN * unit - gap, pw0 + last.clientX - x0));
        const nn = Math.max(2, Math.min(maxN, Math.round((px + gap) / unit)));
        if (nn !== n) { n = nn; setSpan(p, n); if (nb) setSpan(nb, w0 + wb0 - n); }
        p.style.width = px + "px"; if (nb) nb.style.width = pw0 + nbw0 - px + "px";
      }
      if (vert) { p.style.height = Math.max(MINH, h0 + last.clientY - y0) + "px"; p.classList.add("pg-sized"); }
    };
    const move = (m) => { last = m; if (!raf) raf = requestAnimationFrame(step); };
    const up = () => {
      h.removeEventListener("pointermove", move); h.removeEventListener("pointerup", up); h.removeEventListener("pointercancel", up);
      cancelAnimationFrame(raf); step(); h.classList.remove("on"); document.body.classList.remove("pg-dragging"); document.body.style.cursor = "";
      // the width settles on its whole columns with a short glide
      [[p, px], nb ? [nb, pw0 + nbw0 - px] : null].filter(Boolean).forEach(([q, from]) => {
        q.style.width = ""; const to = q.offsetWidth; q.classList.remove("pg-sizing", "pg-sizing-nb");
        if (horiz && !reducedMo() && Math.abs(to - from) > 1) q.animate([{ width: from + "px" }, { width: to + "px" }], { duration: 200, easing: EASE });
      });
      // a drawing that is now under its readable height asks for it (data-need-h): the panel takes it
      setTimeout(() => { if (!vert || !p.isConnected) return; const need = Math.max(0, ...[...p.querySelectorAll("[data-need-h]")].map((x) => +x.dataset.needH || 0));
        if (need > 2) { const to = p.offsetHeight + need; if (!reducedMo()) p.animate([{ height: p.offsetHeight + "px" }, { height: to + "px" }], { duration: 220, easing: EASE }); p.style.height = to + "px"; saveLayout(b); } }, 260);
      saveLayout(b); refill(b);
    };
    h.addEventListener("pointermove", move); h.addEventListener("pointerup", up); h.addEventListener("pointercancel", up);
  }
  // double-click on an edge: the row takes its author's widths again, the panel its own height
  function resetSize(h) {
    const p = h.closest(".pg-panel"), b = p && p.parentElement; if (!b) return;
    const row = panelsOf(b).filter((q) => Math.abs(q.offsetTop - p.offsetTop) < 2);
    glide(panelsOf(b), () => { row.forEach((q) => { if (q.dataset.w0) setSpan(q, +q.dataset.w0); }); if (!h.classList.contains("pg-rz-e")) { p.style.height = ""; p.classList.remove("pg-sized"); } });
    saveLayout(b); refill(b);
  }
  // movable: true: the header drags the panel to another place on its board; the others glide out of the way
  function startMove(e, p) {
    const b = p.parentElement, x0 = e.clientX, y0 = e.clientY; let moving = false, ghost = null, ox = 0, oy = 0;
    const move = (m) => {
      if (!moving) {
        if (Math.hypot(m.clientX - x0, m.clientY - y0) < 5) return;
        moving = true; tipHide(); const r = p.getBoundingClientRect(); ox = x0 - r.left; oy = y0 - r.top;
        ghost = document.createElement("div"); ghost.className = "pg-ghost pg-ghost-move"; ghost.style.gridColumn = getComputedStyle(p).gridColumnEnd; ghost.style.height = r.height + "px";
        p.after(ghost); document.body.classList.add("pg-dragging");
        Object.assign(p.style, { width: r.width + "px", height: r.height + "px", left: r.left + "px", top: r.top + "px" }); p.classList.add("pg-lift");
      }
      p.style.left = m.clientX - ox + "px"; p.style.top = m.clientY - oy + "px";
      const over = panelsOf(b).find((q) => { if (q === p) return false; const r = q.getBoundingClientRect(); return m.clientX > r.left && m.clientX < r.right && m.clientY > r.top && m.clientY < r.bottom; });
      if (over) { const r = over.getBoundingClientRect(), before = m.clientX < r.left + r.width / 2;
        if ((before && over.previousElementSibling !== ghost) || (!before && over.nextElementSibling !== ghost)) glide(panelsOf(b).filter((q) => q !== p).concat(ghost), () => (before ? over.before(ghost) : over.after(ghost)), 300); }
    };
    const up = () => {
      removeEventListener("pointermove", move); removeEventListener("pointerup", up);
      if (!moving) return;
      const from = p.getBoundingClientRect();
      ghost.replaceWith(p); p.classList.remove("pg-lift"); Object.assign(p.style, { width: "", left: "", top: "", height: p.classList.contains("pg-sized") ? p.style.height : "" });
      document.body.classList.remove("pg-dragging"); p.dataset.moved = "1";
      const to = p.getBoundingClientRect();
      if (!reducedMo()) p.animate([{ transform: `translate(${from.left - to.left}px,${from.top - to.top}px)` }, { transform: "none" }], { duration: 320, easing: EASE });
      saveLayout(b); refill(b);
    };
    addEventListener("pointermove", move); addEventListener("pointerup", up);
  }
  document.addEventListener("pointerdown", (e) => {
    const t = e.target; if (!t.closest) return;
    const h = t.closest(".pg-furn > .pg-rz"); if (h) return startResize(e, h);
    const ph = t.closest(".pg-movable > .pg-ph");
    if (ph && e.button === 0 && !t.closest("button, a, input, select, textarea, [role=button]") && !ph.parentElement.classList.contains("pg-max")) startMove(e, ph.parentElement);
  });
  // a double-click on a header maximises; it does not select the title's words
  document.addEventListener("mousedown", (e) => { if (e.detail > 1 && e.target.closest && e.target.closest(".pg-furn > .pg-ph") && !e.target.closest("input, select, textarea")) e.preventDefault(); });
  document.addEventListener("dblclick", (e) => {
    const t = e.target; if (!t.closest) return;
    const h = t.closest(".pg-furn > .pg-rz"); if (h) return resetSize(h);
    const ph = t.closest(".pg-furn > .pg-ph");
    if (ph && ph.querySelector(":scope > .pg-maxb") && !t.closest("button, a, input, select, textarea")) { e.preventDefault(); maximise(ph.parentElement); }
  });
  document.addEventListener("click", (e) => { const b = e.target.closest && e.target.closest(".pg-furn > .pg-ph > .pg-maxb"); if (b) maximise(b.closest(".pg-panel")); });

  const P = {
    lang: () => (/^zh/i.test(root.lang || "") ? "zh" : "en"),
    theme: () => (root.dataset.theme === "dark" ? "dark" : "light"),
    t: (en, zh) => (P.lang() === "zh" && zh != null ? zh : en),
    onLang: (fn) => (fns.lang.push(fn), fn),
    onTheme: (fn) => (fns.theme.push(fn), fn),
    onShow: (tab, fn) => hook(fns.show, tab, fn),
    // onHide(fn | component): this drawing's cleanup; onHide(tab, fn): every time that tab stops being shown
    onHide(a, fn) {
      if (typeof a === "string") return hook(fns.hide, a, fn);
      const f = typeof a === "function" ? a : a && typeof a.destroy === "function" ? () => a.destroy() : null;
      if (!f) throw new TypeError("Page.onHide(fn): pass a function or an object with destroy()");
      if (!cleanups) { warn("onHide(fn) called outside a tab's render: it runs when the page unloads"); (P._loose = P._loose || []).push(f); return f; }
      cleanups.push(f); return f;
    },
    tabKeys: () => tabKeys.slice(),
    // go(key): show that tab, as a click on it would (a card that opens its item's tab)
    go(k) { if (!tabState) { warn("go() needs Page.tabs"); return false; } if (!tabKeys.includes(k)) { warn(`go("${k}"): no such tab (tabs: ${tabKeys.join(", ")})`); return false; } tabState.go(k); return true; },
    // setCount(key, n): the count beside a tab's label after init (n null removes it), e.g. the questions still waiting
    setCount(k, n) { if (!tabState) { warn("setCount() needs Page.tabs"); return false; } return tabState.setCount(k, n); },
    // URL state after the tab (#tab?k=v): kept across tab switches and reloads; Collection and DataTable read it by default
    param: (k) => hashParts()[1].get(k),
    setParam(k, v) { const [tab, q] = hashParts(); if (v == null || v === "") q.delete(k); else q.set(k, String(v)); writeHash(tab || (tabState && tabState.key) || "", q); },
    // lock(release): a click lock; Esc or an empty click on the board calls release() (latest first). Returns unlock(),
    // which releases it now. Locks of a drawing are dropped when its tab is drawn again.
    lock(fn) { if (typeof fn !== "function") throw new TypeError("Page.lock(release): release is not a function"); locks.push(fn);
      return () => { const i = locks.indexOf(fn); if (i >= 0) { locks.splice(i, 1); run(fn); } }; },
    /* guide({ steps, labels }): a Guide button (in the header before the switches; floating at the bottom right on a
       page without switches, with its height reserved under the board) that walks the reader through the shown tab
       (templates/tour/tour.js). steps: { tabKey: [{ sel | el, title, body }] } or (tab) => steps; title and body take
       text, [en, zh] or a function (body is HTML). A tab without steps gets one step per panel (up to 6): its title
       and lede. Without tour.js loaded it warns and does nothing. */
    guide(g = {}) {
      if (!global.Tour) { warn("guide() needs templates/tour/tour.js (copy_deps.py … tour)"); return null; }
      if (P._guide) return P._guide;
      const btn = document.createElement("button"); btn.type = "button"; btn.className = "pg-guide";
      const ic = global.Icons && global.Icons.get ? global.Icons.get("compass", { size: 15 }) : "";
      const label = () => { btn.innerHTML = `${ic}<span>${esc(P.t("Guide", "导览"))}</span>`; btn.setAttribute("aria-label", P.t("Guided tour of this page", "本页导览")); };
      label(); document.body.append(btn); dockGuide(btn); P.onLang(label);
      const stepsOf = (tab) => {
        const given = typeof g.steps === "function" ? g.steps(tab) : g.steps && g.steps[tab];
        if (given && given.length) return given.map((s) => Object.assign({}, s, { title: lab(s.title), body: s.body == null ? "" : lab(s.body) }));
        const host = tabState && tabState.body, out = [];
        const bar = host && host.parentElement && host.parentElement.querySelector(":scope > .pg-tabs, :scope > .pg-rail");
        if (bar && tabKeys.length > 1) out.push(bar.classList.contains("pg-rail")
          ? { el: bar, title: P.t("Sections", "章节"), body: esc(P.t(`${tabKeys.length} sections in groups, each with its count; ↑ and ↓ move between them.`, `共 ${tabKeys.length} 个章节，分组列出，各带数量；↑ ↓ 切换。`)) }
          : { el: bar, title: P.t("One tab per job", "每个标签页一件事"), body: esc(P.t(`${tabKeys.length} tabs; the address keeps the one you are on.`, `共 ${tabKeys.length} 个标签页；网址记住你所在的那一个。`)) });
        (host ? [...host.querySelectorAll(".pg-board > .pg-panel")] : []).filter((p) => p.getClientRects().length).slice(0, 6).forEach((p) => {
          const h = p.querySelector(".pg-ph h2"), le = p.querySelector(".pg-lede");
          if (h) out.push({ el: p, title: h.textContent.trim(), body: le ? esc(le.textContent.trim()) : "" }); });
        return out;
      };
      let tour = null;
      const start = (i = 0) => {
        if (tour && tour.end) tour.end();
        const steps = stepsOf(tabState ? tabState.key : "");
        if (!steps.length) { warn("guide: this tab has no steps and no panels"); return; }
        tour = global.Tour({ steps, storageKey: key + ".tour." + (tabState ? tabState.key : ""),
          labels: { back: P.t("Back", "上一步"), next: P.t("Next", "下一步"), done: P.t("Done", "完成"), skip: P.t("Exit tour", "退出导览"), end: P.t("Exit tour", "退出导览") } });
        tour.start(i);
      };
      btn.addEventListener("click", () => start(0));
      P._guide = { start, steps: () => stepsOf(tabState ? tabState.key : ""), button: btn };
      return P._guide;
    },
    redraw() { if (!tabState) { warn("redraw() needs Page.tabs (or Page.init with tabs); nothing to draw"); return false; } keepScroll(() => tabState.draw()); return true; },
    // the board's blocks glide when a resize rewraps them (Change.reflow, when templates/effects/change.js is loaded)
    board(el) { const b = document.createElement("div"); b.className = "pg-board"; el.append(b); if (global.Change && global.Change.reflow) global.Change.reflow(b); return b; },
    // resetLayout(): the shown tab's blocks take the author's widths, heights and order again
    resetLayout() { store.set("layout." + curTab(), null); if (tabState) keepScroll(() => tabState.draw()); },
    // a panel on the board; o.height (px number or CSS length) is the body's starting height (the board's balance
    // sizes it to what its content uses, see "Rows balanced by content"); without it the body takes its content's
    // height (sheets, matrices, text).
    // o.evidence is the panel's evidence label, in the header row right of the title (it wraps under the title when
    // the row is narrow), never in the body: a kind ("quoted"), { kind, note }, InContext.evidence(…) or its .panel
    // HTML, or an element. The body keeps its whole height.
    panel(board, w, title, o = {}) {
      const p = document.createElement("section"); p.className = "pg-panel"; if (w && w !== 12) p.dataset.w = w;
      const ev = evidenceOf(o.evidence);
      p.innerHTML = (title != null || ev ? `<div class="pg-ph${ev ? " pg-ph-ev" : ""}">${title != null ? `<h2>${esc(lab(title))}</h2>` : ""}${o.n != null ? `<span class="pg-n">${esc(lab(o.n))}</span>` : ""}${ev ? `<span class="pg-ev">${typeof ev === "string" ? ev : ""}</span>` : ""}</div>` : "")
        + (o.lede ? `<p class="pg-lede">${esc(lab(o.lede))}</p>` : "") + `<div class="pg-body"></div>`;
      if (ev && typeof ev !== "string") p.querySelector(".pg-ev").append(ev);
      const body = p.lastElementChild;
      if (o.height != null) { body.style.height = typeof o.height === "number" ? o.height + "px" : o.height; body.classList.add("pg-fixed"); }
      if (o.stretch != null) body.dataset.stretch = o.stretch ? "1" : "0";
      if (o.keepWidth) p.dataset.keepw = "1";
      p.dataset.pi = panelsOf(board).length; if (o.id) p.dataset.pid = o.id;
      if (furnOn && !o.fixed && o.furniture !== false) furnish(p, o);
      board.append(p);
      if (o.grow) P.grow(body, o.grow === true ? {} : o.grow);
      return body;
    },
    /* grow(body, { max }): a fixed-height body that grows when its content needs more (a chart under its floor
       says so with "ch:short"; any other content that overflows the body), up to max px; it never shrinks below the
       height it was given. Page.panel(…, { height, grow: true }) calls it. */
    grow(body, g = {}) {
      body.classList.add("pg-grow");
      const max = g.max || Infinity; let n = 0, t0 = performance.now();
      const to = (h) => { const cur = body.getBoundingClientRect().height; h = Math.min(max, Math.ceil(h)); if (h <= cur + 1) return;
        if (performance.now() - t0 > 2000) { t0 = performance.now(); n = 0; } if (++n > 8) return;   // a content that keeps asking is capped
        body.style.height = h + "px"; };
      body.addEventListener("ch:short", (e) => to(body.getBoundingClientRect().height + e.detail.need));
      const over = () => { const d = body.scrollHeight - body.clientHeight; if (d > 2) to(body.getBoundingClientRect().height + d); };
      if (typeof ResizeObserver !== "undefined") { const ro = new ResizeObserver(() => requestAnimationFrame(over)); const watch = () => [...body.children].forEach((c) => ro.observe(c));
        new MutationObserver(watch).observe(body, { childList: true }); watch(); }
      return body;
    },
    /* cases(el, groups, o): the toolbar's one quiet "Sample" control (Controls.cases, in the page's language); without
       the control kit the groups show as plain segmented rows in el */
    cases(el, groups, o = {}) {
      if (global.Controls && global.Controls.cases) return global.Controls.cases(el, groups, Object.assign({ tx: (en, zh) => esc(P.t(en, zh)) }, o));
      el.innerHTML = groups.map((g, i) => `<label class="pg-case">${esc(P.t(g.label, g.zh))} <select data-i="${i}">${g.items.map((it) => `<option value="${esc(it.v)}"${String(it.v) === String(g.value ?? g.items[0].v) ? " selected" : ""}>${esc(P.t(it.label, it.zh))}</option>`).join("")}</select></label>`).join("");
      el.onchange = (e) => { const s = e.target.closest("select"); if (s) groups[+s.dataset.i].onChange(s.value); };
      return { el, get: (i) => el.querySelector(`select[data-i="${i}"]`).value, set: (i, v) => { el.querySelector(`select[data-i="${i}"]`).value = v; } };
    },

    init(o = {}) {
      key = o.key || "page";
      const q = new URLSearchParams(global.location.search);
      const dark = global.matchMedia && global.matchMedia("(prefers-color-scheme: dark)").matches;
      const theme = q.get("theme") || store.get("theme", o.theme || (dark ? "dark" : "light"));
      const lang = q.get("lang") || store.get("lang", o.lang || "en");
      const accent = accentKey(q.get("accent") || store.get("accent", o.accent || ""));
      root.dataset.theme = theme === "dark" ? "dark" : "light";
      root.lang = TAG[code(lang)];
      if (accent) root.dataset.accent = accent;
      if (global.Traj && global.Traj.setLang) global.Traj.setLang(P.lang());
      // one language for every component: the kit's own labels and placeholders follow Page.lang
      if (global.Controls) { global.Controls.lang = P.lang; if (global.Controls.tips) global.Controls.tips(document); }
      fillOn = o.fill !== false; furnOn = o.furniture !== false; accentsOn = o.accents ?? true;
      document.body.classList.toggle("pg-wide", !!o.wide);
      wireTips();
      if (o.switches) P.switches(o.switches);
      if (o.tabs) P.tabs(o.tabs.host, o.tabs.items, o.tabs.render, o.tabs.value, o.tabs);
      // the guide is on whenever tour.js is loaded (copy_deps.py page brings it); tour: false turns it off
      const tour = o.tour ?? !!global.Tour;
      if (tour) P.guide(tour === true ? {} : tour);
      placeholders();
      return { theme: P.theme(), lang: P.lang() };
    },

    // o.ease (the switches pass it): dusk or dawn over the whole page (ThemeEase); without it the change is at once, so
    // code that reads the theme right after the call sees the new one
    setTheme(v, o) {
      v = v === "dark" ? "dark" : "light"; if (v === P.theme()) return;
      store.set("theme", v); if (global.Controls && global.Controls.closeOwned) global.Controls.closeOwned();
      const go = () => keepScroll(() => { root.dataset.theme = v; fns.theme.forEach((f) => f(v)); });
      if (o && o.ease) global.ThemeEase(go, { day: v }); else go();
    },
    setAccent(v, o) {
      v = accentKey(v); store.set("accent", v || null);
      const go = () => { if (v) root.dataset.accent = v; else delete root.dataset.accent; fns.theme.forEach((f) => f(P.theme())); };
      if (o && o.ease) global.ThemeEase(go); else go();
    },
    ease: (change, o) => global.ThemeEase(change, o),
    setLang(v) {
      v = code(v); if (v === P.lang()) return;
      store.set("lang", v); if (global.Controls && global.Controls.closeOwned) global.Controls.closeOwned();
      keepScroll(() => {
        root.lang = TAG[v];
        if (global.Traj && global.Traj.setLang) global.Traj.setLang(v);
        if (tabState) tabState.draw();
        fns.lang.forEach((f) => f(v));
        if (global.Controls && global.Controls.refit) global.Controls.refit();
        P.drawSwitchLabels(); placeholders();
      });
    },

    // the switches: theme colour, light / dark, language; labels follow the language. The Guide button docks in
    // front of them, so it never covers the board
    switches(host) {
      host = typeof host === "string" ? document.querySelector(host) : host; if (!host) return;
      host.classList.add("pg-switches");
      host.innerHTML = `${accentsOn ? '<span class="pg-sw" data-sw="accent"></span>' : ""}<span class="pg-sw" data-sw="theme"></span><span class="pg-sw" data-sw="lang"></span>`;
      P._sw = host; P.drawSwitchLabels();
      if (P._guide) dockGuide(P._guide.button);
    },
    /* the theme colours (tokens.css data-accent), grouped as the gallery's picker groups them; a theme recolours the
       accent, page tints and washes only: data colours stay the same. init option accents: false hides the picker,
       accents: ["", "book", "clay"] offers only those. */
    ACCENTS: [["", "Sky", "天空蓝"], ["lagoon", "Lagoon", "湖水青"], ["periwinkle", "Periwinkle", "长春花蓝"], ["lavender", "Lavender", "薰衣草紫"], ["blossom", "Blossom pink", "花瓣粉"], ["peach", "Peach", "蜜桃橙"],
      ["ivory", "Ivory", "米白"], ["clay", "Clay orange", "陶土橙"], ["monet", "Water garden", "水园"], ["sunrise", "Sunrise", "日出"], ["haze", "Haze", "雾蓝"], ["morandi", "Dusty blue", "灰蓝"], ["book", "Book page", "书页"], ["ink", "Ink", "墨白"]],
    ACCENT_GROUPS: [["Clear", "清透", ["", "lagoon", "periwinkle", "lavender"]], ["Warm", "暖调", ["blossom", "peach", "ivory", "clay"]], ["Painterly", "印象", ["monet", "sunrise"]], ["Quiet", "素雅", ["haze", "morandi", "book", "ink"]]],
    accent: () => root.dataset.accent || "",
    pickAccent(anchor) {
      const allow = Array.isArray(accentsOn) ? accentsOn : null;
      const groups = P.ACCENT_GROUPS.map(([en, zh, ks]) => [en, zh, ks.filter((k) => !allow || allow.includes(k))]).filter((g) => g[2].length);
      const html = `<p class="pg-acc-note">${esc(P.t("Changes the page colours. Data colours stay the same.", "只改页面配色，数据颜色不变。"))}</p>`
        + groups.map(([en, zh, ks]) => `<div class="pg-acc-grp">${esc(P.t(en, zh))}</div><div class="pg-acc-grid">${ks.map((k) => { const a = P.ACCENTS.find((x) => x[0] === k) || [k, k, k];
          return `<button type="button" class="pg-acc${k === P.accent() ? " on" : ""}" data-a="${esc(k)}" aria-pressed="${k === P.accent()}"><span class="pg-acc-dot"${k ? ` data-accent="${esc(k)}"` : ` data-theme="${P.theme()}"`}></span><span>${esc(P.t(a[1], a[2]))}</span></button>`; }).join("")}</div>`).join("");
      const C = global.Controls, pop = C && C.popover ? C.popover(anchor, html, { title: P.t("Theme colour", "主题色"), width: 312 }) : null;
      if (!pop) { const ks = groups.flatMap((g) => g[2]), i = ks.indexOf(P.accent()); P.setAccent(ks[(i + 1) % ks.length], { ease: true }); P.drawSwitchLabels(); return; }   // without the controls kit: the next theme
      pop.el.classList.add("pg-acc-pop");
      const kept = P.accent();
      let picked = kept;
      const paint = (v) => { if ((root.dataset.accent || "") !== v) global.ThemeEase(() => { if (v) root.dataset.accent = v; else delete root.dataset.accent; }, { live: true }); };
      pop.el.querySelectorAll(".pg-acc").forEach((b) => {
        b.onmouseenter = () => paint(b.dataset.a);           // hover previews the page
        b.onclick = () => { picked = b.dataset.a; P.setAccent(picked); pop.el.querySelectorAll(".pg-acc").forEach((x) => { x.classList.toggle("on", x === b); x.setAttribute("aria-pressed", x === b); }); P.drawSwitchLabels(); };
      });
      pop.el.addEventListener("mouseleave", () => paint(picked));
      const gone = new MutationObserver(() => { if (!pop.el.isConnected) { gone.disconnect(); if (P.accent() !== picked) paint(picked); } });
      gone.observe(document.body, { childList: true });
    },
    drawSwitchLabels() {
      const host = P._sw; if (!host) return;
      const ac = host.querySelector('[data-sw="accent"]');
      if (ac) { const a = P.ACCENTS.find((x) => x[0] === P.accent());
        ac.innerHTML = `<button type="button" class="pg-acc-btn" aria-haspopup="dialog" aria-label="${esc(P.t("Theme colour", "主题色") + (a ? ": " + P.t(a[1], a[2]) : ""))}" data-tip="Theme colour" data-tip-zh="主题色"><span class="pg-acc-sw"></span></button>`;
        ac.firstElementChild.onclick = (e) => P.pickAccent(e.currentTarget); }
      const th = host.querySelector('[data-sw="theme"]'), lg = host.querySelector('[data-sw="lang"]');
      const themes = [{ v: "light", label: P.t("Light", "浅色") }, { v: "dark", label: P.t("Dark", "深色") }];
      const langs = [{ v: "en", label: "EN" }, { v: "zh", label: "中文" }];
      if (global.Controls && global.Controls.seg) {
        global.Controls.seg(th, themes, P.theme(), (v) => P.setTheme(v, { ease: true }), { size: "sm", label: P.t("Theme", "主题") });
        global.Controls.seg(lg, langs, P.lang(), P.setLang, { size: "sm", label: P.t("Language", "语言") });
      } else {
        const plain = (el, items, cur, fn) => { el.innerHTML = items.map((it) => `<button type="button" class="pg-btn${it.v === cur ? " on" : ""}" data-v="${it.v}">${it.label}</button>`).join("");
          el.onclick = (e) => { const b = e.target.closest("button"); if (b) fn(b.dataset.v); }; };
        plain(th, themes, P.theme(), (v) => { th.querySelectorAll("button").forEach((b) => b.classList.toggle("on", b.dataset.v === v)); P.setTheme(v, { ease: true }); });
        plain(lg, langs, P.lang(), P.setLang);
      }
    },

    // items: [{ key, label: [en, zh], n?, group?: [en, zh] }]; the shown tab draws into one host, the rest are not
    // built until shown. More than 8 items (or o.rail: true) make a rail: a left column with the group names and a count
    // per item, ↑ / ↓ / Home / End move through it. o.rail: false keeps tabs.
    tabs(host, items, render, value, o = {}) {
      host = typeof host === "string" ? document.querySelector(host) : host;
      items = items.map((i) => Object.assign({}, i));   // setCount changes n on this copy
      const rail = o.rail === true || (o.rail !== false && items.length > 8);
      const bar = document.createElement(rail ? "nav" : "div"), body = document.createElement("div");
      bar.className = rail ? "pg-rail" : "pg-tabs"; body.className = "pg-tab-body";
      host.classList.add("pg-host"); host.classList.toggle("pg-railed", rail); host.append(bar, body);
      const fromHash = () => { const h = hashParts()[0]; return items.some((i) => i.key === h) ? h : null; };
      let cur = fromHash() || value || items[0].key, shown = null, drawN = 0; const first = cur;
      tabKeys = items.map((i) => i.key);
      const clear = () => { const c = cleanups || []; cleanups = null; c.reverse().forEach((f) => run(f)); };
      const draw = () => {
        restoreMax(true); clear(); locks = [];
        if (shown && shown !== cur) fire(fns.hide, shown, body);
        body.innerHTML = ""; cleanups = [];
        render(cur, body);
        restoreLayout(body); fillBoard(body, true); placeholders();
        // again once sheets, charts and matrices have laid out (and once more after they followed the balanced rows)
        const n = ++drawN; [[120, "shape"], [500, true]].forEach(([ms, how]) => setTimeout(() => n === drawN && fillBoard(body, how), ms));
        if (shown !== cur) { shown = cur; fire(fns.show, cur, body); }
      };
      global.addEventListener("pagehide", () => { clear(); if (shown) fire(fns.hide, shown, body); shown = null; (P._loose || []).forEach((f) => run(f)); });
      global.addEventListener("pageshow", (e) => { if (e.persisted) draw(); });   // back from the browser's page cache
      let rz = 0; global.addEventListener("resize", () => { clearTimeout(rz); rz = setTimeout(() => fillBoard(body, "shape"), 120); });
      const pick = (v) => { if (v === cur) return; cur = v; writeHash(v, hashParts()[1], true); draw(); };
      const drawRail = (focus) => {
        let g0 = null; const out = [];
        items.forEach((i) => { const g = i.group != null ? lab(i.group) : null;
          if (g && g !== g0) out.push(`<div class="pg-rg">${esc(g)}</div>`); g0 = g;
          out.push(`<button type="button" role="tab" class="pg-ri${i.key === cur ? " on" : ""}" data-v="${esc(i.key)}" aria-selected="${i.key === cur}" tabindex="${i.key === cur ? 0 : -1}"><span class="pg-rl">${esc(lab(i.label))}</span>${i.n != null ? `<span class="pg-n">${esc(i.n)}</span>` : ""}</button>`); });
        bar.innerHTML = out.join(""); bar.setAttribute("role", "tablist"); bar.setAttribute("aria-orientation", "vertical"); bar.setAttribute("aria-label", P.t("Sections", "章节"));
        if (focus) { const b = bar.querySelector(".pg-ri.on"); if (b) b.focus(); }
      };
      if (rail) {
        bar.onclick = (e) => { const b = e.target.closest(".pg-ri"); if (b) { pick(b.dataset.v); drawRail(); } };
        bar.onkeydown = (e) => {
          const bs = [...bar.querySelectorAll(".pg-ri")], i = bs.indexOf(document.activeElement); if (i < 0) return;
          const j = e.key === "ArrowDown" ? Math.min(bs.length - 1, i + 1) : e.key === "ArrowUp" ? Math.max(0, i - 1) : e.key === "Home" ? 0 : e.key === "End" ? bs.length - 1 : -1;
          if (j < 0) return; e.preventDefault(); pick(bs[j].dataset.v); drawRail(true);
        };
      }
      const drawBar = () => {
        if (rail) return drawRail();
        const list = items.map((i) => ({ v: i.key, label: lab(i.label), n: i.n }));
        if (global.Controls && global.Controls.tabs) global.Controls.tabs(bar, list, cur, pick);
        else { bar.innerHTML = list.map((i) => `<button type="button" class="pg-btn${i.v === cur ? " on" : ""}" data-v="${esc(i.v)}">${esc(i.label)}${i.n != null ? ` <span class="pg-n">${esc(i.n)}</span>` : ""}</button>`).join("");
          bar.onclick = (e) => { const b = e.target.closest("button"); if (b) { pick(b.dataset.v); drawBar(); } }; }
      };
      // a tab's count changes in place (the label, the sliding bar and the focus stay); null removes it
      const setCount = (k, n) => {
        const it = items.find((i) => i.key === k); if (!it) { warn(`setCount("${k}"): no such tab (tabs: ${tabKeys.join(", ")})`); return false; }
        it.n = n == null || n === "" ? undefined : n;
        const b = bar.querySelector(`[data-v="${CSS.escape(k)}"]`); if (!b) { drawBar(); return true; }
        let s = b.querySelector(":scope > .n, :scope > .pg-n");
        if (it.n == null) { if (s) s.remove(); }
        else if (!s || s.textContent !== String(it.n)) {
          if (!s) { s = document.createElement("span"); s.className = !rail && global.Controls && global.Controls.tabs ? "n" : "pg-n"; b.append(s); }
          s.textContent = it.n;
          if (s.animate && !(global.matchMedia && global.matchMedia("(prefers-reduced-motion: reduce)").matches))
            s.animate([{ transform: "scale(1)" }, { transform: "scale(1.25)" }, { transform: "scale(1)" }], { duration: 380, easing: "cubic-bezier(.34,1.56,.64,1)" });
        }
        if (bar.__k && bar.__k.fit) bar.__k.fit();
        return true;
      };
      tabState = { draw: () => { drawBar(); draw(); }, go: (v) => { if (v !== cur) { pick(v); drawBar(); } }, setCount, get key() { return cur; }, body, bar };
      const onNav = () => { const h = fromHash() || (global.location.hash ? null : first); if (h && h !== cur) { cur = h; tabState.draw(); } };
      global.addEventListener("hashchange", onNav); global.addEventListener("popstate", onNav);
      tabState.draw();
      return tabState;
    },
  };
  global.Page = P;
})(window);
