/* View switcher: one dataset, every view that fits it, and a morph between them.

     const sw = ViewSwitcher(host, {
       data,                       // a data envelope (shapes.js); its shape is inferred when not given
       key: "dv",                  // prefix for the URL parameter (<key>.view) and localStorage
       control: "seg",             // "seg" (segmented text) | "icons" (glyph tabs) | "lens" (a drawer of view cards)
       morph: "glide",             // "glide" (marks move to their new places) | "stagger" (left to right) | "fade" (cross-fade + scale)
       hint: "tag",                // how "Best fit" shows: "tag" (a small tag on the button) | "ink" (accent label) | "line" (only in the Why line)
       why: true,                  // the "Why this view" line under the control
       auto: true,                 // follow the block: when the view stops fitting the width, switch (if the reader has not picked) or suggest
       t: (en, zh) => en, getParam, setParam, storage: { get, set }, question, onView(id, handle),
     });
     sw.set("dot");  sw.setData(next);  sw.view;  sw.ranked;  sw.handle;  sw.destroy();

   The views and their order come from DataShapes.recommend(data, { W, H }). Views that don't fit are listed after
   the control ("2 don't fit") with the reason. Marks keyed the same way in two views glide from one to the other
   (bars ↔ dots ↔ points, bars ↔ matrix cells, heat cells ↔ bars); the rest cross-fades. Motion uses transform
   and opacity only, ~.52 s on the house glide, and is off under prefers-reduced-motion. Needs shapes.js, views.js,
   view-switcher.css and the templates the views mount (views.js loads the chart files it lacks). */
(function (global) {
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
  const GLIDE = "cubic-bezier(.22,.8,.24,1)", SPRING = "cubic-bezier(.34,1.56,.64,1)", DUR = 520;
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const raf = () => new Promise((r) => requestAnimationFrame(() => r()));
  const reducedDefault = () => matchMedia("(prefers-reduced-motion: reduce)").matches || document.body.classList.contains("calm") || document.documentElement.classList.contains("swap");
  const hashQ = () => new URLSearchParams(location.hash.split("?")[1] || "");
  const hashSet = (k, v) => { const [path, q] = location.hash.split("?"); const p = new URLSearchParams(q || ""); if (v == null || v === "") p.delete(k); else p.set(k, v); const s = p.toString(); history.replaceState(null, "", (path || "#") + (s ? "?" + s : "")); };
  const ls = { get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* storage blocked: the view still works */ } } };

  function ViewSwitcher(host, opts) {
    const o = Object.assign({ key: "dv", control: "seg", morph: "glide", hint: "tag", why: true, auto: true }, opts);
    const t = o.t || ((en, zh) => SlimText.L(zh == null ? en : [en, zh])), T = (pair) => SlimText.L(pair, o.t, "ViewSwitcher");
    const reduced = o.reduced || reducedDefault;
    const store = o.storage || ls, PG = window.Page && window.Page.param ? window.Page : null,
      getP = o.getParam || (PG ? PG.param : (k) => hashQ().get(k)), setP = o.setParam || (PG ? PG.setParam : hashSet);
    const DS = global.DataShapes, DV = global.DataViews;
    let data = o.data, desc = DS.describe(data), ranked = [], cur = null, h = null, manual = false, autoFrom = null, busy = Promise.resolve(), size = { W: 0, H: 0 }, dead = false;
    const sel = o.selection || (global.Charts && global.Charts.selection ? global.Charts.selection() : null);

    host.classList.add("dv-host");
    const root = document.createElement("div");
    root.className = `dv dv-c-${o.control} dv-h-${o.hint}`;
    root.innerHTML = `<div class="dv-bar"><span class="dv-vl">${esc(t("View", "视图"))}</span><div class="dv-ctl" role="tablist"></div><button type="button" class="dv-nofit" aria-haspopup="dialog" hidden></button></div>
      <div class="dv-drawer" hidden></div>
      ${o.why ? `<p class="dv-why"></p>` : ""}<p class="dv-note" hidden></p>
      <div class="dv-stage"><div class="dv-ghosts" aria-hidden="true"></div></div><span class="dv-selchip" hidden></span>`;
    host.appendChild(root);
    const ctl = root.querySelector(".dv-ctl"), nofit = root.querySelector(".dv-nofit"), drawer = root.querySelector(".dv-drawer"), whyEl = root.querySelector(".dv-why"), noteEl = root.querySelector(".dv-note"), stage = root.querySelector(".dv-stage"), ghosts = root.querySelector(".dv-ghosts");

    const label = (id) => { const v = DV.get(id); return v ? t(v.label[0], v.label[1]) : id; };
    const entry = (id) => ranked.find((r) => r.view === id);
    // the best fit the page can draw: a view that is still a placeholder keeps its rank but isn't picked by default
    const best = () => (ranked.find((r) => r.ok && DV.ready(r.view)) || ranked.find((r) => r.best) || ranked[0] || {}).view;
    const rank = () => { ranked = DS.recommend(desc, { W: size.W || stage.clientWidth || 760, H: size.H || stage.clientHeight || 420, question: o.question }); };

    /* ---------------------------------------------------------------- the control */
    function drawControl() {
      const fit = ranked.filter((r) => r.ok), no = ranked.filter((r) => !r.ok), b = best();
      const btn = (r) => { const v = DV.get(r.view) || { label: [r.view, r.view] }, on = r.view === cur, isBest = r.view === b, ready = DV.ready(r.view);
        const tip = `${isBest ? t("Best fit. ", "最适合。") : ""}${T(r.why)}${ready ? "" : " " + t("(not built yet)", "（尚未实现）")}`;
        return `<button type="button" role="tab" class="dv-opt${on ? " on" : ""}${isBest ? " best" : ""}${ready ? "" : " pending"}${r.ok ? "" : " nofit"}" data-v="${esc(r.view)}" aria-selected="${on}" title="${esc(tip)}">`
          + `<span class="dv-gl">${v.glyph || ""}</span><span class="dv-tx">${esc(label(r.view))}</span>${isBest && o.hint === "tag" ? `<span class="dv-best">${esc(t("Best fit", "最适合"))}</span>` : ""}</button>`; };
      if (o.control === "lens") {
        const c = entry(cur) || {};
        ctl.innerHTML = `<button type="button" class="dv-lensbtn" aria-expanded="${!drawer.hidden}"><span class="dv-gl">${DV.glyph(cur)}</span><span class="dv-tx">${esc(label(cur))}</span>${cur === b && o.hint !== "line" ? `<span class="dv-best">${esc(t("Best fit", "最适合"))}</span>` : ""}<span class="dv-chev">▾</span></button><span class="dv-cnt">${esc(t(`${fit.length} views fit`, `${fit.length} 种视图适合`))}</span>`;
        drawer.innerHTML = `<div class="dv-cards">${ranked.map((r, i) => { const v = DV.get(r.view) || { label: [r.view, r.view] };
          // a card shows the view's coloured glyph when templates/view-glyphs is loaded, the line icon otherwise
          const pic = global.ViewGlyph && global.ViewGlyph.has(r.view) ? `<span class="vg-tile dv-vgl">${global.ViewGlyph(r.view, { w: 50 })}</span>` : `<span class="dv-gl">${v.glyph || ""}</span>`;
          return `<button type="button" class="dv-vcard${pic.includes("dv-vgl") ? " has-vg" : ""}${r.view === cur ? " on" : ""}${r.ok ? "" : " off"}${r.view === b ? " best" : ""}" data-v="${esc(r.view)}" ${r.ok ? "" : "aria-disabled=\"true\""}>${pic}<b>${esc(label(r.view))}</b>${r.view === b ? `<span class="dv-best">${esc(t("Best fit", "最适合"))}</span>` : ""}<span class="dv-vw">${esc(T(r.why))}</span>${DV.ready(r.view) ? "" : `<span class="dv-pend">${esc(t("not built yet", "尚未实现"))}</span>`}</button>`; }).join("")}</div>`;
      } else {
        // a view the reader chose that no longer fits stays in the control, marked, so the choice stays visible
        const shown = fit.concat(no.filter((r) => r.view === cur));
        ctl.innerHTML = `<span class="dv-thumb"></span>` + shown.map(btn).join("");
      }
      fitControl();
      drawWhy();
    }
    // one row, never a cut label: as many views as fit (the current one always among them); the rest, and the
    // views that don't suit the data, sit behind "More views (n)"
    let overflow = [];
    function fitControl() {
      if (o.control === "lens") { nofit.hidden = true; overflow = []; return placeThumb(); }
      const opts = [...ctl.querySelectorAll(".dv-opt")];
      opts.forEach((x) => (x.hidden = false));
      const no = ranked.filter((r) => !r.ok && r.view !== cur);
      nofit.hidden = false; nofit.textContent = t("More views (00)", "更多视图（00）");
      const full = root.querySelector(".dv-bar").clientWidth - root.querySelector(".dv-vl").offsetWidth - 26, w = opts.map((x) => x.offsetWidth), on = opts.findIndex((x) => x.dataset.v === cur);
      // the current view first, then the others in rank order while they fit beside "More views"; if not even the
      // current one fits there, "More views" wraps to its own line and the first row takes the whole width
      const room = full - nofit.offsetWidth - 4 >= (on >= 0 ? w[on] : 0) + 4 ? full - nofit.offsetWidth - 4 : full;
      const keep = on >= 0 ? [on] : []; let used = 4 + (on >= 0 ? w[on] : 0);
      w.forEach((x, i) => { if (i !== on && used + x <= room) { keep.push(i); used += x; } });
      if (!keep.length && opts.length) keep.push(0);
      keep.sort((a, b2) => a - b2);
      opts.forEach((x, i) => (x.hidden = !keep.includes(i)));
      overflow = opts.filter((x) => x.hidden).map((x) => x.dataset.v);
      const n = overflow.length + no.length;
      nofit.hidden = !n;
      nofit.textContent = t(`More views (${n})`, `更多视图（${n}）`);
      nofit.title = t("Views that don't fit in this row, and the ones that don't suit this data", "这一行放不下的视图，以及不适合这份数据的视图");
      placeThumb();
    }
    function placeThumb() {
      const th = ctl.querySelector(".dv-thumb"), b = ctl.querySelector(".dv-opt.on"); if (!th) return;
      if (!b) { th.style.opacity = "0"; return; }
      th.style.opacity = "1"; th.style.width = b.offsetWidth + "px"; th.style.height = b.offsetHeight + "px"; th.style.transform = `translate(${b.offsetLeft}px, ${b.offsetTop}px)`;
    }
    function drawWhy() {
      if (!whyEl) return;
      const c = entry(cur), b = best(), sh = DS.get(desc.shape);
      const dims = statsLine();
      if (!c) { whyEl.innerHTML = ""; return; }
      whyEl.classList.toggle("warn", !c.ok);
      whyEl.innerHTML = `<b>${esc(c.ok ? t("Why this view", "为什么用这个视图") : t("Doesn't fit", "不太合适"))}</b> ${esc(T(c.why))}`
        + (cur !== b && b ? ` <span class="dv-sep">·</span> <span class="dv-bf">${esc(t("Best fit here:", "这里最适合："))} <button type="button" class="dv-link" data-v="${esc(b)}">${esc(label(b))}</button></span>` : o.hint === "line" ? ` <span class="dv-sep">·</span> <span class="dv-bf">${esc(t("Best fit for this data", "最适合这份数据"))}</span>` : "")
        + `<span class="dv-stats">${esc(sh ? T(sh.name) : desc.shape || "")}${dims ? " · " + esc(dims) : ""}</span>`;
    }
    function statsLine() {
      const s = desc.stats || {}, bits = [];
      if (s.nS) bits.push(t(`${s.nS} series`, `${s.nS} 个系列`)); if (s.nC) bits.push(t(`${s.nC} categories`, `${s.nC} 个类别`));
      if (s.nR && s.nCol) bits.push(`${s.nR} × ${s.nCol}`); if (s.nG > 1) bits.push(t(`${s.nG} groups`, `${s.nG} 组`));
      if (!s.nS && !s.nC && !s.nR && s.nI) bits.push(t(`${s.nI.toLocaleString("en-US")} items`, `${s.nI.toLocaleString("en-US")} 个条目`));
      if (s.nF) bits.push(t(`${s.nF} fields`, `${s.nF} 个字段`)); if (s.missing > 0) bits.push(t(`${Math.round(s.missing * 100)}% missing`, `缺失 ${Math.round(s.missing * 100)}%`));
      if (s.text && s.text !== "none") bits.push(t(s.text === "long" ? "long text" : "short text", s.text === "long" ? "长文字" : "短文字"));
      return bits.join(" · ");
    }
    function showNoFit() {
      const no = ranked.filter((r) => !r.ok && r.view !== cur), more = overflow.map(entry).filter(Boolean), b0 = best();
      const pop = document.createElement("div"); pop.className = "dv-pop";
      pop.innerHTML = (more.length ? `<div class="dv-ph4">${esc(t("Also fit", "同样适合"))}</div>` + more.map((r) => `<button type="button" class="dv-mi" data-force="${esc(r.view)}"><span class="dv-gl">${DV.glyph(r.view)}</span><span><b>${esc(label(r.view))}</b>${r.view === b0 && o.hint !== "line" ? ` <span class="dv-best">${esc(t("Best fit", "最适合"))}</span>` : ""}${DV.ready(r.view) ? "" : ` <span class="dv-pend">${esc(t("not built yet", "尚未实现"))}</span>`}<span class="dv-mw">${esc(T(r.why))}</span></span></button>`).join("") : "")
        + (no.length ? `<div class="dv-ph4"${more.length ? ' style="margin-top:10px"' : ""}>${esc(t("Don't fit this data", "不适合这份数据"))}</div>` + no.map((r) => `<div class="dv-nf"><span class="dv-gl">${DV.glyph(r.view)}</span><div><b>${esc(label(r.view))}</b><span>${esc(T(r.why))}</span><button type="button" class="dv-link" data-force="${esc(r.view)}">${esc(t("Show anyway", "仍然显示"))}</button></div></div>`).join("") : "");
      document.body.appendChild(pop);
      // below the button, else above it, else (taller than either side) as high as the window allows, scrolling inside
      pop.style.maxHeight = innerHeight - 16 + "px"; pop.style.overflowY = "auto";
      const r = nofit.getBoundingClientRect(), ph = pop.offsetHeight; pop.style.left = Math.min(innerWidth - pop.offsetWidth - 12, r.left) + "px";
      pop.style.top = (r.bottom + 8 + ph <= innerHeight - 8 ? r.bottom + 8 : r.top - ph - 8 >= 8 ? r.top - ph - 8 : Math.max(8, innerHeight - 8 - ph)) + "px";
      if (global.G && global.G.applyLang) global.G.applyLang(pop);
      const close = () => { pop.remove(); document.removeEventListener("pointerdown", off, true); removeEventListener("keydown", key, true); };
      const off = (e) => { if (!pop.contains(e.target) && e.target !== nofit) close(); };
      const key = (e) => { if (e.key === "Escape") { e.stopPropagation(); close(); } };
      if (global.Controls && Controls.own) Controls.own(pop, nofit, close);
      pop.addEventListener("click", (e) => { const b = e.target.closest("[data-force]"); if (b) { close(); pick(b.dataset.force, true); } });
      setTimeout(() => { document.addEventListener("pointerdown", off, true); addEventListener("keydown", key, true); });
    }
    const press = (el) => { if (!reduced() && el) el.animate([{ transform: "scale(.94)" }, { transform: "scale(1)" }], { duration: 280, easing: SPRING }); };
    root.addEventListener("click", (e) => {
      const b = e.target.closest(".dv-opt, .dv-vcard, .dv-link[data-v]");
      if (b && root.contains(b)) { press(b); if (b.classList.contains("off")) return; drawer.hidden = o.control === "lens" ? true : drawer.hidden; return pick(b.dataset.v, true); }
      if (e.target.closest(".dv-lensbtn")) { const lb = e.target.closest(".dv-lensbtn"); press(lb); toggleDrawer(); return; }
      if (e.target.closest(".dv-nofit")) { press(nofit); showNoFit(); return; }
      const nb = e.target.closest(".dv-note [data-act]"); if (nb) { const a = nb.dataset.act; if (a === "back" && autoFrom) { const f = autoFrom; autoFrom = null; pick(f, true); } else if (a === "switch") pick(nb.dataset.v, true); else hideNote(); }
    });
    // the row of views refits when the bar's width changes (cheap: one read per settled size)
    let barT = 0, barW = 0;
    const barRO = new ResizeObserver(() => { clearTimeout(barT); barT = setTimeout(() => { const w = root.querySelector(".dv-bar").clientWidth; if (Math.abs(w - barW) > 4 && !root.dataset.morphing) { barW = w; fitControl(); } }, 120); });
    barRO.observe(root.querySelector(".dv-bar"));
    // labels change width when the web font arrives: fit the row again then
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (!dead) fitControl(); });
    ctl.addEventListener("keydown", (e) => {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return; const list = [...ctl.querySelectorAll(".dv-opt")], i = list.findIndex((x) => x.dataset.v === cur); if (i < 0) return;
      const j = Math.max(0, Math.min(list.length - 1, i + (e.key === "ArrowRight" ? 1 : -1))); e.preventDefault(); pick(list[j].dataset.v, true).then(() => { const n = ctl.querySelector(`.dv-opt[data-v="${CSS.escape(list[j].dataset.v)}"]`); n && n.focus(); });
    });
    function toggleDrawer(force) {
      const open = force ?? drawer.hidden; drawer.hidden = !open; const lb = ctl.querySelector(".dv-lensbtn"); if (lb) lb.setAttribute("aria-expanded", open);
      if (open && !reduced()) drawer.animate([{ opacity: 0, transform: "translateY(-6px)" }, { opacity: 1, transform: "none" }], { duration: 300, easing: GLIDE });
    }

    /* ---------------------------------------------------------------- notes (never switch silently) */
    let noteT = 0;
    function note(html) { clearTimeout(noteT); noteEl.innerHTML = html; noteEl.hidden = false; if (!reduced()) noteEl.animate([{ opacity: 0, transform: "translateY(-3px)" }, { opacity: 1, transform: "none" }], { duration: 320, easing: GLIDE }); noteT = setTimeout(hideNote, 9000); }
    function hideNote() { if (noteEl.hidden) return; if (reduced()) { noteEl.hidden = true; return; } noteEl.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 220, easing: GLIDE }).onfinish = () => (noteEl.hidden = true); }

    /* ---------------------------------------------------------------- choosing a view */
    function pick(id, byReader, why) {
      if (!id) return busy;
      if (byReader) { manual = true; autoFrom = null; store.set(o.key + ".view", id); setP(o.key + ".view", id === best() ? null : id); hideNote(); }
      busy = busy.then(() => go(id, why)).catch((err) => console.error(err));
      return busy;
    }
    async function go(id, reason) {
      if (dead) return;
      // the old view keeps its size while it fades: the Why line may change height, and a resize would redraw it mid-morph
      if (h && h.layer && id !== cur && !reduced()) { h.layer.style.height = h.layer.offsetHeight + "px"; h.layer.style.bottom = "auto"; }
      const prev = cur; cur = id; drawControl();
      if (h && prev === id && reason !== "data") return;
      if (h && prev !== id && h.switchTo && h.switchTo(id)) { h.view = id; if (o.onView) o.onView(id, h); return; }
      await swap(id, reason === "data" ? "data" : "view");
      paintChip();
      if (o.onView) o.onView(id, h);
    }
    async function swap(id, why) {
      const old = h, layer = document.createElement("div");
      layer.className = "dv-layer"; stage.insertBefore(layer, ghosts);
      const ctx = { data, d: desc, t, selection: sel };
      const nh = DV.mount(id, layer, ctx); nh.view = id; nh.layer = layer; h = nh;
      const style = reduced() ? "none" : o.morph;
      if (!old || style === "none") { if (old) kill(old); return; }
      old.layer.classList.add("dv-old");
      // the new view stays unseen until the morph brings it in: its first visible frame is its final look
      layer.style.opacity = "0";
      await raf(); await raf();
      if (dead) return;
      // a chart whose legend took room after its first draw redraws once ~140 ms later; let that happen before the
      // glide starts, or it would redraw mid-morph (read-only look at the chart's size)
      const ch = nh.chart && nh.chart.chart;
      // item matrices lay their field out again once the size has been still for 140 ms: same wait
      if ((ch && ch.plotEl && ch.size && Math.abs(ch.plotEl.clientHeight - ch.size.H) > 2 && ch.plotEl.clientHeight > 200) || nh.mx) { await new Promise((r) => setTimeout(r, 170)); await raf(); }
      if (dead) return;
      layer.getAnimations({ subtree: true }).forEach((a) => { try { a.finish(); } catch (e) { /* infinite ambient: leave it */ } });
      if (nh.chart) nh.chart.chart.introDone = true;
      await morph(old, nh, style);
      layer.style.opacity = "";
      kill(old);
    }
    function kill(hh) { try { hh.destroy(); } catch (e) { /* already gone */ } if (hh.layer) hh.layer.remove(); }

    /* ---------------------------------------------------------------- the morph
       One ghost per pair of corresponding marks. It is a plain rounded box whose real geometry is interpolated —
       position (transform), width, height, corner radius and colour — so every frame is a clean shape: a bar's height
       shrinks and its radius grows until it is a dot; a dot grows into a cell. Keys "<g>#<n>" in one view and "<g>"
       in the other split a bar into equal slices that fly to their item cells (or gather them back into the bar).
       Marks with no counterpart cross-fade with their view. */
    const SR = () => stage.getBoundingClientRect();
    // a mark's paint as the ghost wears it: { c: a colour, img: a CSS gradient or null, mask: a CSS mask or null }.
    // A bar's fade (an SVG linearGradient, an HTML bar's mask) comes along, so a ghost never shows a flat stand-in
    function paintOf(n) {
      if (n.virtual) return { c: "var(--accent-fill)", img: null, mask: null };
      const s = n.tagName === "g" || n.tagName === "G" ? n.querySelector("path, rect, circle") || n : n, cs = getComputedStyle(s);
      if (s instanceof SVGElement) {
        const f = cs.fill, m = /^url\(["']?#([^"')]+)/.exec(f || ""), g = m && document.getElementById(m[1]);
        if (g && /lineargradient/i.test(g.tagName)) {
          const stops = [...g.querySelectorAll("stop")].map((x) => `${getComputedStyle(x).stopColor} ${Math.round(parseFloat(x.getAttribute("offset") || 0) * 100)}%`);
          const at = (k, d) => parseFloat(g.getAttribute(k) ?? d), dx = at("x2", 1) - at("x1", 0), dy = at("y2", 0) - at("y1", 0);
          if (stops.length) return { c: getComputedStyle(g.querySelector("stop:last-of-type")).stopColor, img: `linear-gradient(${Math.round(90 + (Math.atan2(dy, dx) * 180) / Math.PI)}deg, ${stops.join(", ")})`, mask: null };
        }
        if (f && f !== "none" && !f.startsWith("url")) return { c: f, img: null, mask: null }; const st = cs.stroke; if (st && st !== "none" && !st.startsWith("url")) return { c: st, img: null, mask: null };
        return { c: "var(--accent-fill)", img: null, mask: null };
      }
      const bg = cs.backgroundColor, mk = cs.maskImage || cs.webkitMaskImage;
      return { c: bg && bg !== "rgba(0, 0, 0, 0)" && bg !== "transparent" ? bg : "var(--accent-fill)", img: cs.backgroundImage !== "none" ? cs.backgroundImage : null, mask: mk && mk !== "none" ? mk : null };
    }
    // corner radius in px, so it interpolates: a circle is half its side, a cell ~24%, a bar 3 px
    function radiusOf(n, r) {
      const m = Math.min(r.width, r.height);
      if (n.virtual) return m / 2;
      const tag = n.tagName.toLowerCase();
      if (tag === "circle" || (tag === "g" && n.querySelector("circle") && !n.querySelector("path.s"))) return m / 2;
      if (tag === "g" && n.classList.contains("cell")) { const sh = n.closest(".imx") && n.querySelector("path.s"), d = sh ? sh.getAttribute("d") || "" : ""; return /A/.test(d) ? m / 2 : m * 0.24; }
      if (tag === "td" || tag === "div") { const br = parseFloat(getComputedStyle(n).borderTopLeftRadius); return br > 0 ? Math.min(br, m / 2) : 3; }
      return Math.min(3, m / 2);
    }
    // a bar (c.bar: data-dir) is square at its stem and round at its value end; the ghost takes the same corners
    function cornersOf(n, q) {
      const dir = !n.virtual && n.getAttribute && n.getAttribute("data-dir"), r = q.toFixed(2) + "px";
      if (!dir) return r;
      return { up: `${r} ${r} 0px 0px`, down: `0px 0px ${r} ${r}`, right: `0px ${r} ${r} 0px`, left: `${r} 0px 0px ${r}` }[dir] || r;
    }
    const barQ = (n, r0) => (!n.virtual && n.getAttribute && n.getAttribute("data-dir") ? Math.min(window.Charts && Charts.BAR ? Charts.BAR.r : 5, (/up|down/.test(n.getAttribute("data-dir")) ? r0.width : r0.height) / 2) : null);
    // the j-th of n equal slices of a mark, along its long side (bars grow from the left or from the bottom)
    const slice = (r, j, n) => (r.width >= r.height ? { left: r.left + (r.width * j) / n, top: r.top, width: r.width / n, height: r.height } : { left: r.left, top: r.bottom - (r.height * (j + 1)) / n, width: r.width, height: r.height / n });
    const unitsOf = (M) => { const g = new Map(); for (const [k, n] of M) { const i = k.lastIndexOf("#"); if (i > 0 && /^\d+$/.test(k.slice(i + 1))) { const gk = k.slice(0, i); if (!g.has(gk)) g.set(gk, []); g.get(gk).push([+k.slice(i + 1), n]); } } g.forEach((l) => l.sort((x, y) => x[0] - y[0])); return g; };
    function pairUp(MA, MB) {
      const pairs = [], usedA = new Set(), usedB = new Set();
      for (const [k, nb] of MB) { if (usedB.has(nb)) continue; const na = MA.get(k); if (na && !usedA.has(na)) { usedA.add(na); usedB.add(nb); pairs.push({ na, nb }); } }
      for (const [gk, list] of unitsOf(MB)) { const na = MA.get(gk); if (!na || usedA.has(na) || list.some(([, nb]) => usedB.has(nb))) continue; usedA.add(na); list.forEach(([, nb], j) => { usedB.add(nb); pairs.push({ na, nb, sa: [j, list.length] }); }); }
      for (const [gk, list] of unitsOf(MA)) { const nb = MB.get(gk); if (!nb || usedB.has(nb) || list.some(([, na]) => usedA.has(na))) continue; usedB.add(nb); list.forEach(([, na], j) => { usedA.add(na); pairs.push({ na, nb, sb: [j, list.length] }); }); }
      return pairs;
    }
    async function morph(A, B, style) {
      root.dataset.morphing = "1";
      try { await morphRun(A, B, style); } finally { delete root.dataset.morphing; }
    }
    // up to this many ghosts glide (measured with the CPU slowed 4×); past it the views cross-fade
    const BUDGET = 300;
    async function morphRun(A, B, style) {
      const a = A.layer, b = B.layer, sr = SR();
      // a view that draws on canvas (the nebula) flies its own stars in from the old marks' boxes
      if (B.enterFrom && style !== "fade") { const MA = A.marks(), boxes = new Map(); for (const [k, n] of MA) if (!n.virtual) boxes.set(k, n.getBoundingClientRect()); if (boxes.size) B.enterFrom(boxes); }
      let raw = style === "fade" || B.enterFrom ? [] : pairUp(A.marks(), B.marks());
      // too many item units: keep every one-to-one pair and an even sample of the units; the rest fade in with the view
      if (raw.length > BUDGET) { const one = raw.filter((p) => !p.sa && !p.sb), unit = raw.filter((p) => p.sa || p.sb), room = BUDGET - one.length;
        raw = room > 20 ? one.concat(unit.filter((_, i) => i % Math.ceil(unit.length / room) === 0)) : one; }
      const pairs = [], rects = new Map(), R = (n) => rects.get(n) || (rects.set(n, n.getBoundingClientRect()), rects.get(n));
      if (raw.length && raw.length <= BUDGET) for (const p of raw) {
        const ra0 = R(p.na), rb0 = R(p.nb);
        if ((ra0.width < 0.5 && ra0.height < 0.5) || (rb0.width < 0.5 && rb0.height < 0.5)) continue;
        if (rb0.bottom < sr.top - 40 || rb0.top > sr.bottom + 40) continue;
        const ra = p.sa ? slice(ra0, ...p.sa) : ra0, rb = p.sb ? slice(rb0, ...p.sb) : rb0;
        const qa = p.sa ? Math.min(2, radiusOf(p.na, ra0), ra.width / 2, ra.height / 2) : barQ(p.na, ra0) ?? radiusOf(p.na, ra0), qb = p.sb ? Math.min(2, radiusOf(p.nb, rb0), rb.width / 2, rb.height / 2) : barQ(p.nb, rb0) ?? radiusOf(p.nb, rb0);
        pairs.push(Object.assign(p, { ra, rb, ca: paintOf(p.na), cb: paintOf(p.nb), qa: p.sa ? qa.toFixed(2) + "px" : cornersOf(p.na, qa), qb: p.sb ? qb.toFixed(2) + "px" : cornersOf(p.nb, qb) }));
      }
      const anims = [];
      if (!pairs.length) {
        // nothing corresponds: cross-fade with a slight scale
        anims.push(a.animate([{ opacity: 1, transform: "none" }, { opacity: 0, transform: "scale(.985)" }], { duration: 300, easing: GLIDE, fill: "forwards" }));
        anims.push(b.animate([{ opacity: 0, transform: "scale(1.015)" }, { opacity: 1, transform: "none" }], { duration: 440, delay: 90, easing: GLIDE, fill: "backwards" }));
        await Promise.all(anims.map((x) => x.finished.catch(() => {})));
        return;
      }
      const hidden = [], seen = new Set();
      const hide = (n) => { if (seen.has(n) || n.virtual) return; seen.add(n); hidden.push([n, n.style.opacity]); n.style.opacity = "0"; };
      pairs.forEach((p) => { hide(p.na); hide(p.nb); });
      const frag = document.createDocumentFragment(), xs = pairs.map((p) => p.ra.left), x0 = Math.min(...xs), x1 = Math.max(...xs);
      const box = (r, q, c) => ({ transform: `translate(${(r.left - sr.left).toFixed(1)}px, ${(r.top - sr.top).toFixed(1)}px)`, width: Math.max(1, r.width).toFixed(1) + "px", height: Math.max(1, r.height).toFixed(1) + "px", borderRadius: q, backgroundColor: c.c });
      // the paint the ghost arrives in is worn from its first frame (a bar is already its final fade while it glides);
      // a fade that only the old mark had is dropped halfway, where the ghost is smallest
      const wear = (g, p) => { const img = p.cb.img || p.ca.img, mask = p.cb.mask || p.ca.mask;
        g.style.backgroundImage = img || ""; g.style.webkitMaskImage = g.style.maskImage = mask || "";
        return p.cb.img || p.cb.mask || !(p.ca.img || p.ca.mask) ? null : [{ backgroundImage: img || "none", maskImage: mask || "none" }, { backgroundImage: "none", maskImage: "none" }]; };
      const els = pairs.map(() => { const d = document.createElement("i"); d.className = "dv-ghost"; frag.appendChild(d); return d; });
      const spread = style === "stagger" ? 200 : 0;
      // up to 80 ghosts: the real geometry is interpolated (width, height, radius, colour). More than that (item units):
      // each ghost is drawn as its new shape, in its new colour, and moves by translate + one uniform scale, so a round
      // mark stays round and the compositor does the work (a colour tween restyles every unit each frame: ~100 ms at 4× CPU)
      const light = pairs.length > 80;
      pairs.forEach((p, i) => {
        const delay = spread ? ((p.ra.left - x0) / (x1 - x0 || 1)) * spread : 0, g = els[i];
        const drop = wear(g, p);
        if (drop) anims.push(g.animate(drop, { duration: DUR, delay, fill: "both" }));
        if (!light) { const k0 = box(p.ra, p.qa, p.ca); Object.assign(g.style, k0); anims.push(g.animate([k0, box(p.rb, p.qb, p.cb)], { duration: DUR, delay, easing: GLIDE, fill: "both" })); return; }
        const w = Math.max(1, p.rb.width), h = Math.max(1, p.rb.height), k = Math.max(0.12, Math.min(4, Math.min(p.ra.width / w, p.ra.height / h)));
        const ax = p.ra.left + p.ra.width / 2 - (w * k) / 2 - sr.left, ay = p.ra.top + p.ra.height / 2 - (h * k) / 2 - sr.top, bx = p.rb.left - sr.left, by = p.rb.top - sr.top;
        Object.assign(g.style, { width: w + "px", height: h + "px", borderRadius: p.qb, backgroundColor: p.cb.c, backgroundImage: p.cb.img || "", maskImage: p.cb.mask || "", webkitMaskImage: p.cb.mask || "" });
        anims.push(g.animate([{ transform: `translate(${ax.toFixed(1)}px, ${ay.toFixed(1)}px) scale(${k.toFixed(3)})` }, { transform: `translate(${bx.toFixed(1)}px, ${by.toFixed(1)}px) scale(1)` }], { duration: DUR, delay, easing: GLIDE, fill: "both" }));

      });
      ghosts.appendChild(frag);
      anims.push(a.animate([{ opacity: 1 }, { opacity: 0 }], { duration: DUR * 0.5, easing: GLIDE, fill: "forwards" }));
      anims.push(b.animate([{ opacity: 0 }, { opacity: 1 }], { duration: DUR * 0.55, delay: DUR * 0.35 + spread, easing: GLIDE, fill: "backwards" }));
      await Promise.all(anims.map((x) => x.finished.catch(() => {})));
      hidden.forEach(([n, v]) => (n.style.opacity = v));
      ghosts.textContent = "";
    }

    /* ---------------------------------------------------------------- the lock
       Hover previews (each view's own), a click locks the record in `sel`, the lock carries into the next view (its
       marks light the same keys), and an empty click or Esc returns to the whole picture. Charts show their own chip;
       other views get this one. */
    const selChip = root.querySelector(".dv-selchip");
    const paintChip = () => { if (!sel) return; const on = sel.active() && h && h.kind !== "chart" && h.kind !== "facets"; selChip.hidden = !on;
      if (on) selChip.innerHTML = `${esc(sel.label || t(`${sel.keys.size} locked`, `已锁定 ${sel.keys.size} 项`))} · <button type="button" class="dv-link">${esc(t("Clear", "清除"))}</button>`; };
    const offSel = sel ? sel.on(paintChip) : null;
    selChip.addEventListener("click", (e) => { if (e.target.closest("button")) sel.clear(); });
    const MARK = "[data-k], [data-id], td, .cell, .co-card, .tr-n, button, a, input, select, label, canvas, .ch-legend, .imx-legend, .nm-legend, .rt-card, .dv-claim, .sq-view *";
    stage.addEventListener("click", (e) => { if (!sel || !sel.active()) return; const m = e.target.closest(MARK); if (!m || !stage.contains(m)) sel.clear(); });
    const onKey = (e) => { if (e.key === "Escape" && sel && sel.active() && root.isConnected && !document.querySelector(".pop, .dv-pop, .ch-menu")) sel.clear(); };
    addEventListener("keydown", onKey, true);

    /* ---------------------------------------------------------------- following the block */
    let rt = 0, lastW = 0;
    const ro = new ResizeObserver(() => { clearTimeout(rt); rt = setTimeout(onSize, 160); });
    ro.observe(stage);
    function onSize() {
      if (dead || !stage.clientWidth) return;
      if (root.dataset.morphing) { rt = setTimeout(onSize, 200); return; }
      if (root.dataset.morphing) { rt = setTimeout(onSize, 200); return; }
      size = { W: stage.clientWidth, H: stage.clientHeight };
      if (Math.abs(size.W - lastW) < 8) return;
      lastW = size.W; const before = ranked.map((r) => r.view + r.ok).join(); rank();
      if (ranked.map((r) => r.view + r.ok).join() !== before) drawControl();
      if (!o.auto || !cur) return;
      const c = entry(cur), b = best();
      if (c && !c.ok && b && b !== cur) {
        if (!manual) { autoFrom = autoFrom || cur; const from = cur; pick(b, false); note(`${esc(t(`Switched to ${label(b)}:`, `已换成${label(b)}：`))} ${esc(T(c.why))} <button type="button" class="dv-link" data-act="back">${esc(t(`Back to ${label(from)}`, `换回${label(from)}`))}</button>`); }
        // the reader's own pick is kept; the Why line turns warm and offers the best fit
        else drawWhy();
      } else if (!manual && autoFrom && entry(autoFrom) && entry(autoFrom).ok && autoFrom !== cur) {
        const back = autoFrom; autoFrom = null; pick(back, false); note(esc(t(`Back to ${label(back)}: the block is wide enough again.`, `已换回${label(back)}：区块又够宽了。`)));
      }
    }

    /* ---------------------------------------------------------------- start */
    function first() {
      size = { W: stage.clientWidth, H: stage.clientHeight }; lastW = size.W; rank();
      const want = getP(o.key + ".view") || store.get(o.key + ".view", null);
      const okWant = want && entry(want) && (entry(want).ok || getP(o.key + ".view"));
      manual = !!(okWant && want !== best());
      pick(okWant ? want : best(), false);
    }
    const lang = new MutationObserver(() => { if (!dead) { drawControl(); } });
    lang.observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
    first();

    const api = {
      el: root,
      get view() { return cur; }, get handle() { return h; }, get ranked() { return ranked.slice(); }, get desc() { return desc; },
      set: (id) => pick(id, true),
      setOptions(p) { Object.assign(o, p); root.className = `dv dv-c-${o.control} dv-h-${o.hint}`; drawControl(); },
      // new data: keep the view if it still fits, else the best one, and say so
      setData(next, { keep = true } = {}) {
        data = next; desc = DS.describe(data); rank(); if (sel && sel.active()) sel.clear();
        const c = entry(cur), target = keep && c && c.ok ? cur : best();
        if (cur && target !== cur && c) note(`${esc(t(`${label(cur)} doesn't fit this data:`, `${label(cur)}不适合这份数据：`))} ${esc(T(c.why))} ${esc(t(`Showing ${label(target)}.`, `改为显示${label(target)}。`))}`);
        if (target !== cur) manual = false;
        cur = cur || target;
        busy = busy.then(() => { if (dead) return; if (h && h.layer && !reduced()) { h.layer.style.height = h.layer.offsetHeight + "px"; h.layer.style.bottom = "auto"; } cur = target; drawControl(); return swap(target, "data"); }).then(() => o.onView && o.onView(cur, h)).catch((e) => console.error(e));
        return busy;
      },
      settled: () => busy,
      selection: sel,
      destroy() { dead = true; if (offSel) offSel(); removeEventListener("keydown", onKey, true); ro.disconnect(); barRO.disconnect(); lang.disconnect(); clearTimeout(rt); clearTimeout(barT); if (h) kill(h); root.remove(); },
    };
    return api;
  }
  global.ViewSwitcher = ViewSwitcher;
})(typeof window !== "undefined" ? window : globalThis);
