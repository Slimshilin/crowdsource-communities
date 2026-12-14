/* Every number in its context (see templates/pale-learned/README.md).

     InContext.rankStrip(values, me, { higher, w, h, orient })   SVG string: every entrant a tick, this one taller
     InContext.tile({ label, value, fmt, dfmt, higher, cohort, me, t })   a metric tile: arrow, number, strip, "3 of 30", Δ mean
     InContext.dossier(host, { entry, entries, metrics, parts, t })    header + tiles + standouts (above / below the mean)
     InContext.cohort(host, { rows, entries, focus, onFocus, t, showTip, hideTip })   one beeswarm row per part, one focus
     InContext.provenance(kind, { t, note })    "Measured" / "Quoted" / "Simulated" / "Proposed" / "Illustrative" /
                                                "Invented" / "Unverified" chip (HTML); its hover line works with no page handler
     InContext.evidence(items, { t, kind, note })   one panel label when every item is the same kind, else a chip each
     InContext.pairSummary(rows, A, B, { t, unit, level })    one sentence: who is ahead on how many, mean difference

   A metric is { key, label, zh, get(entry) → number|null, higher: true|false, fmt(v) → string }. Entries are any
   objects with { id, name, family? }. Better is always drawn to the right (a lower-is-better metric is flipped),
   so position reads as standing without checking the arrow; the arrow and the caption say which way the metric runs.
   Needs references/tokens.css and context.css; brand badges come from templates/brand-icons when loaded. */
(function (global) {
  "use strict";
  const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const isNum = (v) => typeof v === "number" && isFinite(v);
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
  const T = (o) => (o && o.t) || ((en) => en);
  const L = (v, o) => SlimText.L(v, o && o.t, "InContext");
  const mean = (a) => (a.length ? a.reduce((s, x) => s + x, 0) / a.length : null);
  const signed = (d, k = 1) => (!isNum(d) ? "—" : (d > 0 ? "+" : d < 0 ? "−" : "±") + Math.abs(d).toFixed(k));
  const badge = (e, size) => (global.brandIcon && e.family ? global.brandIcon(e.family, { badge: true, size }) : "");
  const f1 = (v) => (isNum(v) ? v.toFixed(1) : "—");

  /* rank of `me` among values (1 = best), ties share the better rank */
  function rankOf(values, me, higher) {
    const v = values.find((d) => d.id === me); if (!v || !isNum(v.v)) return null;
    return 1 + values.filter((d) => isNum(d.v) && (higher ? d.v > v.v : d.v < v.v)).length;
  }

  function rankStrip(values, me, o = {}) {
    const w = o.w || 168, h = o.h || 18, higher = o.higher !== false, flip = o.orient !== "value" && !higher;
    const vs = values.filter((d) => isNum(d.v)); if (!vs.length) return "";
    let lo = Math.min(...vs.map((d) => d.v)), hi = Math.max(...vs.map((d) => d.v));
    if (o.domain) [lo, hi] = o.domain;
    const X = (v) => { const u = hi === lo ? 0.5 : (v - lo) / (hi - lo); return 4 + (flip ? 1 - u : u) * (w - 8); };
    const mid = h / 2, others = vs.filter((d) => d.id !== me), mine = vs.find((d) => d.id === me);
    const m = mean(vs.map((d) => d.v));
    return `<svg class="ic-strip" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true">
      <line class="tr" x1="2" x2="${w - 2}" y1="${mid}" y2="${mid}"/>
      ${others.map((d) => `<line class="o" x1="${X(d.v).toFixed(1)}" x2="${X(d.v).toFixed(1)}" y1="${mid - 3.5}" y2="${mid + 3.5}"/>`).join("")}
      ${isNum(m) ? `<line class="mn" x1="${X(m).toFixed(1)}" x2="${X(m).toFixed(1)}" y1="1" y2="${h - 1}"/>` : ""}
      ${mine ? `<line class="me" x1="${X(mine.v).toFixed(1)}" x2="${X(mine.v).toFixed(1)}" y1="${mid - 6.5}" y2="${mid + 6.5}"/><circle class="me-d" cx="${X(mine.v).toFixed(1)}" cy="${mid}" r="3.1"/>` : ""}
    </svg>`;
  }

  function arrow(higher, t) {
    wireTips();
    return `<span class="ic-dir" data-tip="${esc(higher ? t("Higher is better", "越高越好") : t("Lower is better", "越低越好"))}" aria-label="${esc(higher ? t("higher is better", "越高越好") : t("lower is better", "越低越好"))}">${higher ? "↑" : "↓"}</span>`;
  }

  /* fmt(v) formats a value; the chip shows the sign, then the magnitude in the metric's own format ("+$0.66", "−12k") */
  function deltaChip(d, higher, t, k = 1, fmt) {
    if (!isNum(d)) return `<span class="ic-d na">—</span>`;
    wireTips();
    const good = Math.abs(d) < 0.05 ? "lv" : (d > 0) === higher ? "up" : "dn";
    const txt = fmt ? (d > 0 ? "+" : d < 0 ? "−" : "±") + String(fmt(Math.abs(d))).replace(/^[+±]/, "") : signed(d, k);
    return `<span class="ic-d ${good}" data-tip="${esc(t("Difference from the mean of all entrants", "与全部参赛者均值之差"))}">${esc(txt)}</span>`;
  }

  function tile(o) {
    const t = T(o), higher = o.higher !== false, fmt = o.fmt || f1;
    const vals = o.cohort || [], n = vals.filter((d) => isNum(d.v)).length, r = rankOf(vals, o.me, higher);
    const m = mean(vals.filter((d) => isNum(d.v)).map((d) => d.v)), d = isNum(o.value) && isNum(m) ? o.value - m : null;
    return `<div class="ic-tile" data-k="${esc(o.key || "")}">
      <div class="ic-tl">${esc(L(o.label, o))} ${arrow(higher, t)}</div>
      <div class="ic-tv">${isNum(o.value) ? esc(fmt(o.value)) : `<span class="ic-na">${esc(t("not run", "未运行"))}</span>`}</div>
      ${isNum(o.value) ? rankStrip(vals, o.me, { higher, w: o.w }) : `<div class="ic-strip-gap"></div>`}
      <div class="ic-tf"><span>${r ? esc(t(`${r} of ${n}`, `第 ${r} / ${n}`)) : esc(t(`${n} ran`, `${n} 个有结果`))}</span>${isNum(o.value) ? deltaChip(d, higher, t, o.dk, o.dfmt) : ""}</div>
    </div>`;
  }

  /* header, the headline tiles, then the parts above and below the mean */
  function dossier(host, o) {
    const t = T(o), e = o.entry, E = o.entries || [], M = o.metrics || [], P = o.parts || [];
    if (!e) { host.innerHTML = `<div class="ic-empty">${esc(t("Pick an entrant to see its numbers in context", "选一个参赛者，看它的数字放在整体里是什么位置"))}</div>`; return; }
    const cohort = (get) => E.map((x) => ({ id: x.id, v: get(x) }));
    const head = M[0], hr = head ? rankOf(cohort(head.get), e.id, head.higher !== false) : null;
    const rows = P.map((p) => { const vs = E.map((x) => p.get(x)).filter(isNum), m = mean(vs), v = p.get(e); return { p, v, m, d: isNum(v) && isNum(m) ? v - m : null }; }).filter((r) => isNum(r.d));
    const above = rows.filter((r) => r.d >= 0.05).sort((a, b) => b.d - a.d), below = rows.filter((r) => r.d <= -0.05).sort((a, b) => a.d - b.d);
    const list = (rs, title, none) => `<div class="ic-sl"><div class="ic-sh">${esc(title)}</div>${rs.length ? rs.map((r) => `<div class="ic-sr"><span class="ic-sn">${esc(SlimText.Lz(r.p.label, r.p.zh, t))}</span><b>${f1(r.v)}</b>${deltaChip(r.d, r.p.higher !== false, t)}</div>`).join("") : `<div class="ic-sr none">${esc(none)}</div>`}</div>`;
    host.innerHTML = `<div class="ic-dos">
      <div class="ic-dh">${badge(e, 34)}<div class="ic-dn"><b>${esc(L(e.name, o))}</b><span>${e.harness && global.brandIcon ? global.brandIcon(e.harness, { size: 13 }) + " " : ""}${esc([e.harness, hr ? t(`rank ${hr} of ${E.length}`, `第 ${hr} / ${E.length} 名`) : ""].filter(Boolean).join(" · "))}</span></div>${o.note ? `<span class="ic-dnote">${L(o.note, o)}</span>` : ""}</div>
      <div class="ic-tiles">${M.map((m) => tile({ key: m.key, label: SlimText.Lz(m.label, m.zh, t), value: m.get(e), fmt: m.fmt, dfmt: m.dfmt, higher: m.higher, cohort: cohort(m.get), me: e.id, dk: m.dk, t })).join("")}</div>
      ${!below.length && above.length ? `<div class="ic-stand one">${list(above, t(`Above the ${E.length}-entrant mean on all ${above.length}`, `全部 ${above.length} 项都高于 ${E.length} 个参赛者的均值`), "")}</div>`
        : !above.length && below.length ? `<div class="ic-stand one">${list(below, t(`Below the ${E.length}-entrant mean on all ${below.length}`, `全部 ${below.length} 项都低于 ${E.length} 个参赛者的均值`), "")}</div>`
        : `<div class="ic-stand">${list(above, t(`Above the ${E.length}-entrant mean`, `高于 ${E.length} 个参赛者的均值`), t("None: at or below the mean everywhere", "无：各项都不高于均值"))}${list(below, t("Below the mean", "低于均值"), t(`None: at or above the mean on all ${rows.length}`, `无：全部 ${rows.length} 项都不低于均值`))}</div>`}
    </div>`;
  }

  /* one row per part: every entrant a dot on a shared 0–100 axis, the mean a thin tick, the focus ringed with its
     value at the right. Hover previews (the dot grows, a card), click locks the focus and pins the entrant's card (its
     value on every part; Charts.tip.pin when the charts kit is loaded), empty click / Esc clears. */
  function swarm(pts, X, r) {
    const placed = [];
    pts.slice().sort((a, b) => a.v - b.v).forEach((d) => {
      const px = X(d.v); let lvl = 0;
      for (let k = 0; k < 30; k++) { const off = k === 0 ? 0 : (k % 2 ? 1 : -1) * Math.ceil(k / 2); if (placed.every((p) => p.lvl !== off || Math.abs(p.px - px) >= 2 * r + 0.8)) { lvl = off; break; } }
      d.px = px; d.lvl = lvl; placed.push(d);
    });
    return pts;
  }
  function cohort(host, o) {
    const t = T(o); let focus = o.focus || null, hover = null, W = 0, raf = 0;
    host.classList.add("ic-co-host");
    host.innerHTML = `<div class="ic-co" tabindex="0"></div>`;
    const root = host.firstChild;
    function draw() {
      const w = Math.max(260, root.clientWidth || host.clientWidth), rw = 52, r = w < 520 ? 3.4 : 4.2;
      // the label column grows to the longest part name (measured in the page's own font, so Chinese too), up to 42%
      const cv = cohort.cv || (cohort.cv = document.createElement("canvas").getContext("2d")); cv.font = `500 12px ${getComputedStyle(root).fontFamily}`;
      const lab = (row) => SlimText.Lz(row.label, row.zh, t), labW = Math.max(0, ...o.rows.map((row) => cv.measureText(lab(row)).width));
      const lw = Math.round(Math.max(Math.min(150, Math.max(96, w * 0.27)), Math.min(labW + 22, w * 0.42))), pw = w - lw - rw - 8;
      // a name still wider than its column wraps onto two lines, split at the space (or character) nearest the middle
      const lines = (s) => { if (cv.measureText(s).width <= lw - 16) return [s]; const sp = [...s.matchAll(/\s/g)].map((m) => m.index);
        const at = sp.length ? sp.reduce((a, b) => (Math.abs(b - s.length / 2) < Math.abs(a - s.length / 2) ? b : a)) : Math.ceil(s.length / 2);
        return [s.slice(0, at).trim(), s.slice(at).trim()]; };
      W = w;
      const X = (v) => lw + (Math.max(0, Math.min(100, v)) / 100) * pw;
      let y = 22, body = "";
      for (let g = 0; g <= 100; g += 25) body += `<text class="ax" x="${X(g)}" y="12" text-anchor="middle">${g}</text>`;
      const rowsSvg = o.rows.map((row) => {
        const pts = swarm(o.entries.map((e) => ({ e, v: row.get(e) })).filter((d) => isNum(d.v)), X, r);
        const maxL = Math.max(0, ...pts.map((p) => Math.abs(p.lvl))), hgt = Math.max(30, (2 * maxL + 1) * (2 * r - 0.3) + 10), cy = y + hgt / 2;
        const m = mean(pts.map((p) => p.v)), me = focus && pts.find((p) => p.e.id === focus);
        let s = `<g class="ic-row" data-k="${esc(row.key)}"><rect class="band" x="0" y="${y}" width="${w}" height="${hgt}" rx="10"/>`;
        const ls = lines(lab(row));
        s += `<text class="rl" x="${lw - 12}" y="${cy + 4 - (ls.length - 1) * 7}" text-anchor="end">${ls.map((l, i) => `<tspan x="${lw - 12}"${i ? ' dy="14"' : ""}>${esc(l)}</tspan>`).join("")}</text>`;
        for (let g = 0; g <= 100; g += 25) s += `<line class="gr" x1="${X(g)}" x2="${X(g)}" y1="${y + 3}" y2="${y + hgt - 3}"/>`;
        if (isNum(m)) s += `<line class="mn" x1="${X(m)}" x2="${X(m)}" y1="${y + 2}" y2="${y + hgt - 2}" data-tip="${esc(t(`Mean of ${pts.length}: ${m.toFixed(1)}`, `${pts.length} 个的均值：${m.toFixed(1)}`))}"/>`;
        pts.sort((a, b) => (a.e.id === focus) - (b.e.id === focus)).forEach((p) => {
          const on = p.e.id === focus, hv = p.e.id === hover;
          s += `<circle class="dot${on ? " on" : ""}${hv ? " hv" : ""}${focus && !on ? " dim" : ""}" cx="${p.px.toFixed(1)}" cy="${(cy + p.lvl * (2 * r - 0.3)).toFixed(1)}" r="${on ? r + 2.2 : hv ? r + 1.4 : r}" data-id="${esc(p.e.id)}" data-v="${p.v}" data-k="${esc(row.key)}"/>`;
        });
        s += `<text class="rv${me ? "" : " mute"}" x="${w - 4}" y="${cy + 4}" text-anchor="end">${me ? f1(me.v) : isNum(m) ? "μ " + m.toFixed(0) : ""}</text></g>`;
        y += hgt + 6;
        return s;
      }).join("");
      root.innerHTML = `<svg class="ic-co-svg" viewBox="0 0 ${w} ${y}" width="${w}" height="${y}" role="img" aria-label="${esc(t("Every entrant on each part, the mean as a tick", "每个部分上的全部参赛者，竖线为均值"))}">${body}${rowsSvg}</svg>`;
    }
    const ro = new ResizeObserver(() => { if (Math.abs((root.clientWidth || host.clientWidth) - W) > 1) { cancelAnimationFrame(raf); raf = requestAnimationFrame(draw); } });
    ro.observe(root);
    const nameOf = (id) => (o.entries.find((e) => e.id === id) || {}).name || id;
    const chartTip = () => (global.Charts && global.Charts.tip && global.Charts.tip.pin ? global.Charts.tip : null);
    let pinned = null;
    const closePin = () => { if (pinned) { const p = pinned; pinned = null; p.close(); } };
    function pinCard(c, ev) {
      const ct = chartTip(); closePin(); if (!ct || !c) return;
      const e = o.entries.find((x) => x.id === c.dataset.id); if (!e) return;
      const rows = o.rows.map((r) => [null, SlimText.Lz(r.label, r.zh, t), f1(r.get(e)), r.key === c.dataset.k]);
      const me = ct.pin(global.Charts.tipHTML(nameOf(e.id), rows), ev, { owner: host, onClose: () => {
        if (pinned !== me) return; pinned = null; const k = global.event;
        if (k && k.type === "keydown" && k.key === "Escape") set(null, true); } });
      pinned = me;
    }
    root.addEventListener("pointermove", (ev) => {
      const c = ev.target.closest("circle.dot"), id = c ? c.dataset.id : null, ct = chartTip();
      const show = ct ? (html, e) => { if (!pinned) ct.show(html, e, "card", undefined, host); } : o.showTip, hide = ct ? () => ct.hide() : o.hideTip;
      if (c && show) {
        const row = o.rows.find((r) => r.key === c.dataset.k);
        show(`<b>${esc(nameOf(id))}</b><br>${esc(SlimText.Lz(row.label, row.zh, t))} ${(+c.dataset.v).toFixed(1)}<br><span class="ic-muted">${esc(t("Click to focus", "点击聚焦"))}</span>`, ev);
      } else if (!c && hide && !ev.target.closest("[data-tip]")) hide();
      if (id !== hover) { hover = id; draw(); }
    });
    root.addEventListener("pointerleave", () => { hover = null; draw(); if (chartTip()) chartTip().hide(); else if (o.hideTip) o.hideTip(); });
    root.addEventListener("click", (ev) => {
      const c = ev.target.closest("circle.dot");
      set(c ? c.dataset.id : null, true); pinCard(c, ev);
    });
    root.addEventListener("keydown", (ev) => { if (ev.key === "Escape") set(null, true); });
    function set(id, user) {
      if (!id) closePin();
      if (id === focus) return; focus = id; draw();
      if (user && o.onFocus) o.onFocus(id);
      if (focus) { const c = root.querySelector(`circle.dot.on`); if (c) { c.classList.add("pop"); } }
    }
    draw();
    return { set: (id) => set(id, false), redraw: draw, get focus() { return focus; }, destroy: () => { closePin(); ro.disconnect(); } };
  }

  // the kinds of evidence, from observed to made up: measured · quoted · simulated · proposed · illustrative /
  // invented · unverified (reported, not checked). A number copied from a log, a build output or a conversation is
  // quoted (give its source and date in `note`), never measured: measured means this page counted it from the records.
  const GLYPH = { measured: "●", quoted: "“", simulated: "◌", proposed: "◇", illustrative: "○", invented: "○", unverified: "◐" };
  const PROV = {
    measured: ["Measured", "实测", "Counted from recorded runs", "来自已记录的运行"],
    quoted: ["Quoted", "引述", "Copied from another log or conversation; not re-run for this page", "摘自别的日志或对话，本页没有重新运行"],
    simulated: ["Simulated", "模拟", "Produced by a model of the process, not observed", "由过程模型生成，并非观测"],
    proposed: ["Proposed", "提议", "A design written down, not built or tested yet", "已写成方案，尚未实现或测试"],
    illustrative: ["Illustrative", "示意", "Made up to show the idea; not a record of anything", "为说明而编写，不是任何真实记录"],
    invented: ["Invented", "虚构", "Invented for this page; not a record of anything", "为本页编写，不是任何真实记录"],
    unverified: ["Unverified", "未核验", "Reported but not yet checked", "已上报但尚未核验"],
  };
  function provenance(kind, o = {}) {
    const t = T(o), p = PROV[kind] || PROV.illustrative, cls = PROV[kind] ? kind : "illustrative";
    wireTips();
    return `<span class="ic-prov ${esc(cls)}" data-tip="${esc(t(p[2], p[3]) + (o.note ? " · " + L(o.note, o) : ""))}"><i aria-hidden="true" data-icon-ok="evidence kind marker">${GLYPH[cls]}</i>${esc(t(p[0], p[1]))}${o.note ? `<span class="ic-prov-n"> · ${esc(L(o.note, o))}</span>` : ""}</span>`;
  }
  // A panel of numbers or claims: one label for the panel when they are all the same kind of evidence (with the same
  // note), a chip per item only when kinds differ. items: [kind | { kind, note }]; a missing kind takes o.kind.
  // → { same, panel: html (the one label, or ""), item(i): html (the item's chip, or "") }
  function evidence(items, o = {}) {
    const ks = items.map((x) => { const k = (x && typeof x === "object" ? x.kind : x) || o.kind || null, n = x && typeof x === "object" && x.note != null ? x.note : o.note; return { kind: k, note: n }; });
    const key = (x) => (x.kind || "") + "\u0000" + (x.note || ""), same = ks.length > 0 && !!ks[0].kind && ks.every((x) => key(x) === key(ks[0]));
    return { same, panel: same ? provenance(ks[0].kind, { t: o.t, note: ks[0].note }) : "", item: (i) => (same || !ks[i] || !ks[i].kind ? "" : provenance(ks[i].kind, { t: o.t, note: ks[i].note })) };
  }
  // Hover text for the chips this file writes (provenance, ↑ / ↓, the gap chip), with no handler on the page: one
  // delegated listener, installed on first use. Where the page already shows [data-tip] itself (the gallery shell, a
  // sheet's or matrix's own cells, a chart) it does nothing; the card is Charts.tip when loaded, else a small one here.
  const OWN = ".ic-prov[data-tip], .ic-dir[data-tip], .ic-d[data-tip]";
  let tipsOn = false, tipEl = null, tipFor = null;
  function wireTips() {
    if (tipsOn || typeof document === "undefined") return; tipsOn = true;
    const hide = () => { tipFor = null; if (global.Charts && global.Charts.tip) global.Charts.tip.hide(); if (tipEl) tipEl.classList.remove("on"); };
    const show = (el) => {
      const html = esc(el.getAttribute("data-tip")), r = el.getBoundingClientRect();
      if (global.Charts && global.Charts.tip && global.Charts.tip.at) { global.Charts.tip.at(html, { left: r.left, top: r.bottom + 4, width: 0, height: 0 }); return; }
      if (!tipEl) { tipEl = document.createElement("div"); tipEl.className = "ic-tip"; tipEl.setAttribute("role", "tooltip"); document.body.append(tipEl); }
      tipEl.innerHTML = html; tipEl.classList.add("on");
      const w = tipEl.offsetWidth, h = tipEl.offsetHeight;
      tipEl.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.left)) + "px";
      tipEl.style.top = (r.bottom + 6 + h > innerHeight - 8 ? r.top - h - 6 : r.bottom + 6) + "px";
    };
    document.addEventListener("mouseover", (e) => {
      const el = e.target.closest && e.target.closest(OWN);
      if (!el || (global.G && global.G.showTip) || el.closest(".dt-host, .nm-host, .ch")) { if (tipFor && !el) hide(); return; }
      if (el !== tipFor) { tipFor = el; show(el); }
    });
    document.addEventListener("focusin", (e) => { const el = e.target.closest && e.target.closest(OWN); if (el && !(global.G && global.G.showTip)) { tipFor = el; show(el); } });
    document.addEventListener("focusout", () => tipFor && hide());
    addEventListener("scroll", () => tipFor && hide(), true);
  }

  /* rows [{ label, zh?, a, b, higher? }] → "A ahead on 5 · level on 1 · B ahead on 2 of 8 · mean difference +3.4 points" */
  function pairSummary(rows, A, B, o = {}) {
    const t = T(o), level = o.level ?? 0.5, unit = o.unit || t("points", "分");
    let a = 0, b = 0, lv = 0, miss = 0; const diffs = [];
    rows.forEach((r) => {
      if (!isNum(r.a) || !isNum(r.b)) { miss++; return; }
      const d = (r.a - r.b) * (r.higher === false ? -1 : 1); diffs.push(r.a - r.b);
      if (Math.abs(d) < level) lv++; else if (d > 0) a++; else b++;
    });
    const n = a + b + lv, md = mean(diffs);
    return `<p class="ic-pair"><b class="pa">${esc(A)}</b> ${esc(t("ahead on", "领先"))} <b>${a}</b> · ${esc(t("level on", "持平"))} <b>${lv}</b> · <b class="pb">${esc(B)}</b> ${esc(t("ahead on", "领先"))} <b>${b}</b> ${esc(t(`of ${n}`, `（共 ${n} 项）`))}${miss ? ` · ${esc(t("not comparable", "无法比较"))} <b>${miss}</b>` : ""} · ${esc(t("mean difference", "平均差"))} <b>${signed(md)}</b> ${esc(unit)}<span class="ic-pair-n">${esc(t(`level = within ${level} ${unit}`, `持平 = 相差不到 ${level} ${unit}`))}</span></p>`;
  }

  global.InContext = { rankStrip, tile, dossier, cohort, provenance, evidence, pairSummary, rankOf, signed };
})(window);
