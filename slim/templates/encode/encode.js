/* Encode: decide, from the data, whether a view needs colour at all, which field gets colour and which gets shape,
   and paint every view (charts, scatter, item matrix, nebula, stations, legends) from that one plan. Needs
   references/tokens.css and encode.css; follows the colour library (templates/palettes/) when it is loaded.

     const plan = Encode.plan(["family", "harness"], runs, { root: panel })   // fields in order of importance
     plan.mode            "single" | "colour" | "fold" | "shape" | "colour×shape" | "family" | "verdict" | "highlight"
     plan.words           { en: "colour = model family · shape = harness", zh: … }: say it in the legend
     plan.of(record)      { key, color, ink, tint, shape (0–3), quiet }   plan.shapeName(i, "chart" | "scatter" | "matrix")
     Encode.legend(host, plan, { t, target })     the plan in words + a colour key and a shape key; hover lights, click locks
     plan.series()        chart series [{ key, label, color, shape }] + plan.by (record → series key): line, dot, … types
     plan.scatter()       { by, series, styleDefaults, legend: false } for scatter2 / bubble
     plan.matrix()        { lenses: [lens], shapeBy } for ItemMatrix
     plan.nebula()        { fields, colorBy, groupBy, shapeOf } for Nebula (each star its plan shape; the shape field forms the clouds)
     Encode.mark(g, x, y, style, { r })          one point / station marker in the plan's colour and shape (SlimLines.dot)
     Encode.hues(n)       the n hues a view with n categories takes ({ color, ink, tint, slot }), for views without records
     Encode.few(order, n) up to four categories: a near hue (within 30°) gives way to the next one in the order;
                          five or more: the order holds, but near hues never sit on neighbouring values

   A field is a key, or { key, label: { en, zh }, of(record), values: [{ key, label }], ordered, kind: "verdict",
   parent: "family" | (value) => parentValue } (parent: its values are sub-kinds of another field's values).
   Context: { hues: n already on screen, root: element whose legends say what is on screen, highlight: value(s),
   max: 6, prefer: "shape", named: true }. The rule (SKILL.md §6, "Colour × shape is decided, not picked"):
     no category / one series      one accent colour
     values named in place         (named: labelled frames, lanes or rows) one hue; the view steps it by size
     one thing matters             it takes a colour, everything else one quiet tint
     verdicts                      verdict colours always; a second field takes shape
     one field, ≤ budget values    colour (budget = 6 hues minus those already on screen)
     one field with sub-kinds      one hue per parent, sub-kinds by shape and a light → deep step of that hue
     two fields                    colour for the one that fits the budget (the first named when both do), shape for
                                   the other (≤ 4 shapes; more fold into "Other")
     too many values               the largest (budget − 1) keep colours, the rest one quiet "Other" tint; when the
                                   top ones cover under half the records, the plan says to split or label instead
     few values, no hue to spare   shapes in one colour */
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
  const LB = (v) => { const p = SlimText.pair(v) || ["", ""]; return { en: p[0], zh: p[1] }; };
  const tOf = (o) => (o && o.t) || ((en) => en);
  const say = (t, x) => t(x.en, x.zh);

  // defaults: at most six hues in one view, four shapes (the fifth value onward shares the last shape as Other)
  const RULE = { maxHues: 6, shapes: 4, cover: 0.5, few: 4, nearHue: 30 };
  // the shape vocabularies, most distinct first: the plan names shape 0–3, each view draws its own
  const SHAPES = {
    chart: ["circle", "square", "triangle", "diamond"],      // Charts.pointMark, SlimLines.dot, chart legends
    scatter: ["circle", "square", "triangle", "hexagon"],    // charts-rel scatter2 / bubble markers
    matrix: ["square", "circle", "leaf", "hex"],             // ItemMatrix shapeBy (its MIX order)
    nebula: ["orb", "squircle", "sparkle", "ring"],          // Nebula per-star shapes (o.shapeOf)
  };
  const VERDICT = { accept: "accept", accepted: "accept", pass: "accept", revise: "revise", reject: "reject", rejected: "reject", fail: "reject" };
  const VINK = { accept: "--ok", revise: "--warn", reject: "--bad" };
  const QUIET = { key: "__other", color: "var(--enc-quiet)", ink: "var(--ink-2)", tint: "var(--enc-quiet-soft)", quiet: true };
  const ACCENT = { color: "var(--accent-fill)", ink: "var(--accent)", tint: "var(--accent-soft)" };

  // the reader's n-th colour (the colour library's active order; Fresh's default order is remapped onto its tokens)
  const slots = () => (global.Palettes && global.Palettes.slots ? global.Palettes.slots() : [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  const hueAt = (slot) => ({ color: `var(--series-${slot})`, ink: `var(--series-${slot}-ink)`, tint: `var(--series-${slot}-soft)`, slot });
  // a colour's OKLCH hue angle as the browser paints it (null for near-greys); cached until the theme or palette changes
  let probe = null, hueKey = "";
  const hues = new Map();
  function hueOf(css) {
    const de = document.documentElement, k = [de.dataset.theme, de.dataset.series, (document.getElementById("pal-user") || {}).textContent || ""].join("|");
    if (k !== hueKey) { hueKey = k; hues.clear(); }
    if (hues.has(css)) return hues.get(css);
    if (!probe || !probe.isConnected) { probe = document.createElement("i"); probe.style.cssText = "position:absolute;width:0;height:0;visibility:hidden"; document.body.appendChild(probe); }
    probe.style.color = ""; probe.style.color = css;
    const m = getComputedStyle(probe).color.match(/[\d.]+/g), lin = (c) => { c /= 255; return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); };
    let h = null;
    if (m) { const [R, G, B] = m.slice(0, 3).map(Number).map(lin), l = Math.cbrt(0.4122214708 * R + 0.5363325363 * G + 0.0514459929 * B), mm = Math.cbrt(0.2119034982 * R + 0.6806995451 * G + 0.1073969566 * B), s = Math.cbrt(0.0883024619 * R + 0.2817188376 * G + 0.6299787005 * B);
      const a = 1.9779984951 * l - 2.428592205 * mm + 0.4505937099 * s, b = 0.0259040371 * l + 0.7827717662 * mm - 0.808675766 * s;
      if (Math.hypot(a, b) >= 0.04) h = (Math.atan2(b, a) * 180) / Math.PI + 360; h = h == null ? null : h % 360; }
    hues.set(css, h); return h;
  }
  // up to four categories: no two hues within 30° of each other. Fresh's order D puts Lilac fourth, beside Wisteria
  // second; with four values Lilac gives way to the next colour in the order that stands apart (Peony). Past four the
  // order is kept as designed, except that two near hues never sit on neighbouring values (apart). order: slots
  // (1-based --series-N); returns the order with the skipped ones moved back.
  const nearH = (a, b) => a != null && b != null && Math.min(Math.abs(a - b), 360 - Math.abs(a - b)) < RULE.nearHue;
  function apart(order, n, colourOf) {
    const o = order.slice(), H = (s) => hueOf(colourOf(s)), m = Math.min(n, o.length);
    const ok = (p) => p >= m || ((p < 1 || !nearH(H(o[p - 1]), H(o[p]))) && (p + 1 >= m || !nearH(H(o[p]), H(o[p + 1]))));
    for (let i = 1; i < m; i++) {
      if (!nearH(H(o[i - 1]), H(o[i]))) continue;
      // the later of two neighbouring near hues swaps with the next hue in the order that is near neither of its new
      // neighbours (and leaves the one it displaces clear too); with none later, the nearest earlier one that fits
      // (never the first colour, which the view's main value keeps)
      const cand = [...Array(o.length).keys()].filter((j) => j > i).concat([...Array(Math.max(0, i - 2)).keys()].map((k) => i - 2 - k));
      for (const j of cand) { [o[i], o[j]] = [o[j], o[i]]; if (ok(i) && ok(j)) break; [o[i], o[j]] = [o[j], o[i]]; }
    }
    return o;
  }
  function few(order, n, colourOf = (s) => `var(--series-${s})`) {
    if (n > RULE.few) return apart(order, n, colourOf);
    if (n < 2) return order;
    const keep = [], later = [], near = nearH;
    for (const s of order) { if (keep.length >= n) break; const h = hueOf(colourOf(s)); if (keep.some((x) => near(x.h, h))) later.push(s); else keep.push({ s, h }); }
    const head = keep.map((x) => x.s).concat(later);
    return head.concat(order.filter((s) => !head.includes(s)));
  }
  // the hues a view with n categories takes, in order (the colour library's order, with the rule above)
  const huesFor = (n, ctx = {}) => few(slots().filter((s) => !(ctx.skip || []).includes(s)), n).slice(0, Math.max(0, n)).map(hueAt);
  // sub-kinds of one hue: the hue itself, two steps toward its ink, then one softer step. Pastel hues have little
  // room toward white, so the steps go deeper first (light: deeper; dark, where the ink is light: brighter) and only
  // the fourth softens toward the page. Shape carries the sub-kind; the step only supports it.
  const step = (h, j) => (j === 0 ? h.color : j < 3 ? `color-mix(in oklab, ${h.color} ${j === 1 ? 70 : 46}%, ${h.ink})` : `color-mix(in oklab, ${h.color} 66%, var(--enc-soft-to))`);
  // a field label inside a sentence: "model family", but acronyms and names in capitals keep theirs
  const lc = (x) => ({ en: /^[A-Z][a-z]/.test(x.en) ? x.en[0].toLowerCase() + x.en.slice(1) : x.en, zh: x.zh });

  /* ---------------------------------------------------------------- fields */
  function norm(f0, data) {
    const f = typeof f0 === "string" ? { key: f0 } : Object.assign({}, f0);
    f.of = f.of || ((d) => d[f.key]);
    f.label = LB(f.label || f.key);
    const counts = new Map(), first = new Map();
    data.forEach((d, i) => { const v = f.of(d); if (v == null || v === "") return; const k = String(v); counts.set(k, (counts.get(k) || 0) + 1); if (!first.has(k)) first.set(k, i); });
    let vals = f.values ? f.values.map((v) => (typeof v === "object" ? Object.assign({}, v, { key: String(v.key) }) : { key: String(v) })) : [...counts.keys()].map((k) => ({ key: k }));
    vals.forEach((v) => { v.label = LB(v.label || v.key); v.count = counts.get(v.key) || 0; });
    if (!f.values && !f.ordered) vals.sort((a, b) => b.count - a.count || first.get(a.key) - first.get(b.key));
    f.values = vals.filter((v) => v.count || f.values);
    f.n = f.values.length;
    f.total = [...counts.values()].reduce((a, b) => a + b, 0);
    f.verdict = f.kind === "verdict" || (f.n > 0 && f.values.every((v) => VERDICT[v.key.toLowerCase()]));
    return f;
  }

  // what legends inside root already show: slot → { field, value }, and how many distinct hues
  function onScreen(root, self) {
    const taken = new Map();
    if (root && root.querySelectorAll) root.querySelectorAll("[data-enc-map]").forEach((el) => { if (self && el === self) return;
      try { const m = JSON.parse(el.dataset.encMap); Object.entries(m.v || {}).forEach(([v, s]) => taken.set(+s, { field: m.f, value: v })); } catch (e) { /* not ours */ } });
    return taken;
  }

  /* ---------------------------------------------------------------- the plan */
  function plan(fields, data, ctx = {}) {
    data = data || [];
    const F = (fields || []).map((f) => norm(f, data)).filter((f) => f.n);
    const taken = onScreen(ctx.root, ctx.self);
    const used = new Set(taken.keys()), hues0 = ctx.hues != null ? ctx.hues : used.size;
    const budget = Math.max(0, Math.min(ctx.max ?? RULE.maxHues, RULE.maxHues) - hues0);
    const P = { mode: "single", colour: null, shape: null, budget, hues: 0, fields: F, note: null, advice: null };

    // hues for a field's values: the same field already on screen keeps its colours; others skip taken slots
    const order = slots();
    const freeSlots = order.filter((s) => !used.has(s));
    const giveHues = (field, values) => { const out = [], mine = [...taken.entries()].filter(([, x]) => x.field === field.key), fs = few(freeSlots, values.length);
      let k = 0; values.forEach((v) => { const hit = mine.find(([, x]) => x.value === v.key); if (hit) { out.push(hueAt(hit[0])); return; }
        while (k < fs.length && mine.some(([s]) => s === fs[k])) k++; out.push(hueAt(fs[k % Math.max(1, fs.length)] || order[k % 10])); k++; }); return out; };
    const colourBy = (field, n, o = {}) => { const keep = field.values.slice(0, n), hs = giveHues(field, keep);
      const rest = field.values.slice(n), rc = rest.reduce((a, v) => a + v.count, 0);
      P.colour = { field, values: keep.map((v, i) => Object.assign({}, v, hs[i])), other: rest.length ? Object.assign({}, QUIET, { label: LB(o.otherLabel || { en: "Other", zh: "其他" }), count: rc, n: rest.length }) : null };
      P.hues = keep.length; };
    const shapeBy = (field) => { const S = RULE.shapes, named = field.n > S ? S - 1 : field.n;
      const rest = field.values.slice(named);
      P.shape = { field, values: field.values.slice(0, named).map((v, i) => Object.assign({}, v, { shape: i })), other: rest.length ? { key: "__other", label: LB({ en: "Other", zh: "其他" }), shape: S - 1, count: rest.reduce((a, v) => a + v.count, 0), n: rest.length } : null }; };

    const ver = F.find((f) => f.verdict);
    const fam = F.find((f) => f.parent);
    const hl = ctx.highlight == null ? null : [].concat(ctx.highlight).map(String);
    const nm = (f) => lc(f.label);

    if (!F.length || (F.length === 1 && F[0].n === 1 && !F[0].verdict)) {
      P.mode = "single";
      P.words = { en: "one series: one accent colour", zh: "单一序列：一个强调色" };
      P.why = { en: "Nothing to tell apart, so no palette: the accent colour carries the data.", zh: "没有需要区分的类别，不用调色板：用强调色表示数据。" };
    } else if (hl) {
      const f = F[0], on = f.values.filter((v) => hl.includes(v.key)), hs = giveHues(f, on);
      P.mode = "highlight";
      P.colour = { field: f, values: on.map((v, i) => Object.assign({}, v, hs[i])), other: Object.assign({}, QUIET, { label: LB({ en: "Everything else", zh: "其余" }), count: f.values.filter((v) => !hl.includes(v.key)).reduce((a, v) => a + v.count, 0), n: f.n - on.length }) };
      P.hues = on.length;
      const g = F.find((x) => x !== f && x.n <= RULE.shapes); if (g) shapeBy(g);
      const names = on.map((v) => v.label);
      P.words = { en: `colour = ${names.map((x) => x.en).join(", ")}; the rest quiet${g ? ` · shape = ${nm(g).en}` : ""}`, zh: `颜色 = ${names.map((x) => x.zh).join("、")}；其余淡色${g ? ` · 形状 = ${nm(g).zh}` : ""}` };
      P.why = { en: "One thing matters here: it takes the colour and everything else steps back to one quiet tint.", zh: "这里只有一件事要紧：它用颜色，其余退成同一种淡色。" };
    } else if (ver) {
      P.mode = "verdict";
      P.colour = { field: ver, values: ver.values.map((v) => { const k = VERDICT[v.key.toLowerCase()];
        return Object.assign({}, v, k ? { color: `var(--v-${k})`, ink: `var(${VINK[k]})`, tint: `color-mix(in oklab, var(--v-${k}) 24%, var(--paper))`, verdict: k } : QUIET); }), other: null };
      P.hues = P.colour.values.length;
      const g = F.find((x) => x !== ver); if (g) shapeBy(g);
      P.words = { en: `colour = ${nm(ver).en}${g ? ` · shape = ${nm(g).en}` : ""}`, zh: `颜色 = ${nm(ver).zh}${g ? ` · 形状 = ${nm(g).zh}` : ""}` };
      P.why = { en: `Verdicts keep their own green, amber and rose on every page${g ? `, so ${nm(g).en} takes shape instead of a second set of colours` : ""}.`, zh: `结论在每一页固定使用绿、琥珀和玫瑰色${g ? `，因此${nm(g).zh}改用形状区分，不叠加第二套颜色` : ""}。` };
    } else if (ctx.named) {
      // the view names every value where it sits (labelled frames, lanes, rows): a hue per value would only repeat
      // the label, so one hue, and the view says size or order with steps of it
      P.mode = "single"; P.named = true;
      P.words = { en: `one hue: each ${nm(F[0]).en} is named where it sits`, zh: `一种色相：每个${nm(F[0]).zh}都在原位标了名称` };
      P.why = { en: `${F[0].n} ${nm(F[0]).en} values are already told apart by their place and name; colour would say nothing new, so steps of one hue carry the size.`, zh: `${F[0].n} 个${nm(F[0]).zh}已经靠位置和名称区分；再加颜色不增加信息，所以用一种色相的深浅表示大小。` };
    } else if (fam) {
      // sub-kinds: parents get hues, each value takes its rank inside its parent as shape and step
      const parentOf = typeof fam.parent === "function" ? fam.parent : (() => { const m = new Map(); data.forEach((d) => { const v = fam.of(d); if (v != null && !m.has(String(v))) m.set(String(v), d[fam.parent]); }); return (v) => m.get(String(v)); })();
      const pf = F.find((f) => f.key === fam.parent) || norm({ key: "__parent", label: fam.parentLabel || { en: "Group", zh: "组" }, of: (d) => parentOf(fam.of(d)) }, data);
      const k = pf.n > budget ? Math.max(1, budget - 1) : pf.n;
      colourBy(pf, k);
      const rank = new Map(), steps = new Map();
      pf.values.forEach((p) => { fam.values.filter((v) => String(parentOf(v.key)) === p.key).forEach((v, j) => rank.set(v.key, j)); });
      P.mode = "family"; P.sub = { field: fam, parentOf: (v) => String(parentOf(v)), rank, steps };
      const maxSub = Math.max(...[...rank.values()].map((j) => j + 1));
      P.shape = { field: fam, family: true, values: [...Array(Math.min(RULE.shapes, maxSub))].map((_, i) => ({ key: "#" + i, label: LB({ en: `${["1st", "2nd", "3rd", "4th"][i]} in its group`, zh: `组内第 ${i + 1}` }), shape: i })), other: null };
      P.words = { en: `colour = ${nm(pf).en} · shape and shade = ${nm(fam).en}`, zh: `颜色 = ${nm(pf).zh} · 形状和深浅 = ${nm(fam).zh}` };
      P.why = { en: `${fam.n} ${nm(fam).en} values sit inside ${pf.n} ${nm(pf).en} groups: one hue per group, its kinds told apart by shape and a step of that hue, so ${P.hues} hues do the work of ${fam.n}.`,
        zh: `${fam.n} 个${nm(fam).zh}分属 ${pf.n} 个${nm(pf).zh}：每个${nm(pf).zh}一种色相，组内用形状和深浅区分，${P.hues} 种色相就够表示 ${fam.n} 个值。` };
      if (pf.n > k) P.note = { en: `${pf.n - k} smaller ${nm(pf).en} groups share Other.`, zh: `较小的 ${pf.n - k} 个${nm(pf).zh}合为“其他”。` };
    } else if (F.length === 1 || ctx.prefer === "shape") {
      const f = F[0];
      if ((ctx.prefer === "shape" || budget <= 1) && f.n <= RULE.shapes) {
        P.mode = "shape"; shapeBy(f);
        P.words = { en: `shape = ${nm(f).en}, one colour`, zh: `形状 = ${nm(f).zh}，一种颜色` };
        P.why = budget <= 1 ? { en: `The view already shows ${hues0} hues; ${f.n} ${nm(f).en} values take shapes in one colour instead of adding more.`, zh: `视图里已经有 ${hues0} 种颜色；${f.n} 个${nm(f).zh}改用形状、同一种颜色，不再加色。` }
          : { en: `${f.n} values read well as shapes in one calm colour.`, zh: `${f.n} 个值用同一种柔和颜色的不同形状就够清楚。` };
      } else if (f.n <= budget) {
        P.mode = "colour"; colourBy(f, f.n);
        P.words = { en: `colour = ${nm(f).en}`, zh: `颜色 = ${nm(f).zh}` };
        P.why = { en: `${f.n} ${nm(f).en} values fit within ${budget} hues: one colour each, in the calm order.`, zh: `${f.n} 个${nm(f).zh}在 ${budget} 种颜色以内：每个一种颜色，按柔和顺序。` };
      } else {
        const k = Math.max(1, budget - 1); P.mode = "fold"; colourBy(f, k);
        const cover = P.colour.values.reduce((a, v) => a + v.count, 0) / (f.total || 1);
        P.words = { en: `colour = ${nm(f).en}: the ${k} largest, the rest as Other`, zh: `颜色 = ${nm(f).zh}：最大的 ${k} 个，其余为“其他”` };
        P.why = { en: `${f.n} values are more than ${budget} hues can keep apart: the ${k} largest keep a colour, the other ${f.n - k} share one quiet tint.`, zh: `${f.n} 个值超过 ${budget} 种颜色能分开的数量：最大的 ${k} 个各有颜色，其余 ${f.n - k} 个共用一种淡色。` };
        if (cover < RULE.cover) { P.advice = "split"; P.note = { en: `The ${k} largest cover only ${Math.round(cover * 100)}% of the records: split into small multiples or label directly.`, zh: `最大的 ${k} 个只占 ${Math.round(cover * 100)}%：改成小多图，或直接标注。` }; }
      }
    } else {
      // two fields: colour for the one that fits (the first named when both do), shape for the other
      let [A, B] = F;
      const fitsC = (f) => f.n <= budget, fitsS = (f) => f.n <= RULE.shapes;
      if (!(fitsC(A) && fitsS(B)) && fitsC(B) && fitsS(A)) [A, B] = [B, A];
      else if (!fitsC(A) && !fitsS(A) && fitsS(B)) { /* A keeps colour (folded), B shape */ }
      else if (fitsS(A) && !fitsS(B) && B.n > A.n) [A, B] = [B, A];
      const k = A.n > budget ? Math.max(1, budget - 1) : A.n;
      P.mode = "colour×shape"; colourBy(A, k); shapeBy(B);
      P.words = { en: `colour = ${nm(A).en}${A.n > k ? ` (${k} largest + Other)` : ""} · shape = ${nm(B).en}`, zh: `颜色 = ${nm(A).zh}${A.n > k ? `（最大的 ${k} 个 + 其他）` : ""} · 形状 = ${nm(B).zh}` };
      P.why = { en: `Two fields: ${A.n} ${nm(A).en} values ${A.n <= budget ? "fit the hue budget" : "fold to the largest " + k} and take colour; ${B.n} ${nm(B).en} values take ${B.n > RULE.shapes ? RULE.shapes - 1 + " shapes and Other" : "shapes"}.`,
        zh: `两个字段：${A.n} 个${nm(A).zh}${A.n <= budget ? "在颜色预算内" : "只保留最大的 " + k + " 个"}，用颜色；${B.n} 个${nm(B).zh}用${B.n > RULE.shapes ? (RULE.shapes - 1) + " 种形状加“其他”" : "形状"}。` };
      if (F.length > 2) P.note = { en: `${F.slice(2).map((f) => nm(f).en).join(", ")}: in the card and filters, not encoded.`, zh: `${F.slice(2).map((f) => nm(f).zh).join("、")}：放在卡片和筛选里，不做编码。` };
    }
    return finish(P, ctx);
  }

  /* ---------------------------------------------------------------- per record */
  function finish(P, ctx) {
    const C = P.colour, S = P.shape, sub = P.sub;
    const cIdx = C ? new Map(C.values.map((v) => [v.key, v])) : null, sIdx = S && !S.family ? new Map(S.values.map((v) => [v.key, v])) : null;
    const ckOf = (d) => { if (!C) return "_"; const v = sub ? sub.parentOf(sub.field.of(d)) : C.field.of(d); return v == null ? "__other" : cIdx.has(String(v)) ? String(v) : "__other"; };
    const skOf = (d) => { if (!S) return "_"; const v = S.field.of(d); if (v == null) return "__other"; return S.family ? String(v) : sIdx.has(String(v)) ? String(v) : "__other"; };
    const cache = new Map();
    P.look = (ck, sk) => { const key = ck + "|" + sk; let x = cache.get(key); if (x) return x;
      const base = !C ? ACCENT : ck === "__other" || !cIdx.has(ck) ? (P.mode === "verdict" ? QUIET : C.other || QUIET) : cIdx.get(ck);
      let shape = 0, color = base.color;
      if (S && sub) { const j = sub.rank.get(sk) ?? 0; shape = Math.min(j, RULE.shapes - 1); if (!base.quiet) color = step(base, Math.min(j, 3)); }
      else if (S) shape = sk === "__other" ? (S.other ? S.other.shape : RULE.shapes - 1) : (sIdx.get(sk) || {}).shape ?? 0;
      x = { key, ck, sk, color, ink: base.ink, tint: base.tint, shape, quiet: !!base.quiet };
      cache.set(key, x); return x; };
    P.of = (d) => P.look(ckOf(d), skOf(d));
    P.by = (d) => P.of(d).key;
    P.shapeName = (i, target = "chart") => (SHAPES[target] || SHAPES.chart)[Math.min(i, 3)];
    P.style = (d) => { const x = P.of(d); return `--c:${x.color};--ink-c:${x.ink}`; };
    P.data = ctx.data;
    // the records' series, in legend order: colour values first, then shapes
    P.combos = (data) => { const seen = new Map(); (data || []).forEach((d) => { const x = P.of(d); if (!seen.has(x.key)) seen.set(x.key, x); });
      const cOrd = C ? C.values.map((v) => v.key).concat("__other") : ["_"];
      const sRank = (x) => (S ? (sub ? sub.rank.get(x.sk) ?? 9 : S.values.findIndex((v) => v.key === x.sk) + 1 || 9) : 0);
      return [...seen.values()].sort((a, b) => cOrd.indexOf(a.ck) - cOrd.indexOf(b.ck) || sRank(a) - sRank(b)); };
    const labelOf = (x, t = (en) => en) => { const cl = !C ? "" : x.ck === "__other" ? say(t, (C.other || QUIET).label || LB({ en: "Other", zh: "其他" })) : say(t, cIdx.get(x.ck).label);
      const sv = S && !sub ? (x.sk === "__other" ? (S.other ? say(t, S.other.label) : "") : say(t, sIdx.get(x.sk).label)) : sub ? say(t, (sub.field.values.find((v) => v.key === x.sk) || { label: LB(x.sk) }).label) : "";
      return sub ? sv || cl : [cl, sv].filter(Boolean).join(" · ") || say(t, { en: "All", zh: "全部" }); };
    P.labelOf = labelOf;
    P.series = (data = ctx.data, o = {}) => P.combos(data).map((x) => ({ key: x.key, label: labelOf(x, o.t), color: x.color, shape: P.shapeName(x.shape, "chart") }));
    P.scatter = (data = ctx.data, o = {}) => { const CH = global.Charts, sd = {};
      const ser = P.combos(data).map((x) => { const nmS = P.shapeName(x.shape, "scatter"); sd[x.key] = { c: CH ? CH.colorId(x.color, x.ink) : 0, s: nmS, fb: nmS }; return { key: x.key, label: labelOf(x, o.t) }; });
      return { by: P.by, series: ser, styleDefaults: sd, legend: false, styles: o.styles || "enc." + Math.random().toString(36).slice(2, 8), margins: false }; };
    P.matrix = (o = {}) => { const t = tOf(o), id = "enc";
      const lens = { key: id, label: C ? say(t, C.field.label) : say(t, { en: "Items", zh: "条目" }), classify: (it) => P.of(it).ck,
        legend: (C ? C.values.map((v) => ({ key: v.key, label: say(t, v.label), fill: v.color })) : [{ key: "_", label: say(t, { en: "Items", zh: "条目" }), fill: ACCENT.color }]).concat(C && C.other ? [{ key: "__other", label: say(t, C.other.label), fill: C.other.color }] : []),
        fill: (it) => P.of(it).color };
      const out = { lenses: [lens] };
      if (S && !sub) out.shapeBy = { key: S.field.key, label: say(t, S.field.label), of: (it) => P.of(it).sk, values: S.values.map((v) => ({ key: v.key, label: say(t, v.label), shape: P.shapeName(v.shape, "matrix") })).concat(S.other ? [{ key: "__other", label: say(t, S.other.label), shape: P.shapeName(S.other.shape, "matrix") }] : []) };
      return out; };
    P.nebula = () => { const fields = {};
      if (C) fields.enc_c = { label: C.field.label.en, zh: C.field.label.zh, get: (it) => P.of(it).ck, groups: C.values.map((v) => ({ key: v.key, label: v.label.en, zh: v.label.zh, fill: v.color })).concat(C.other ? [{ key: "__other", label: "Other", zh: "其他", fill: C.other.color }] : []) };
      if (S && !sub) fields.enc_s = { label: S.field.label.en, zh: S.field.label.zh, get: (it) => P.of(it).sk, groups: S.values.map((v) => ({ key: v.key, label: v.label.en, zh: v.label.zh, fill: "var(--enc-quiet)" })) };
      // each star takes its shape (Nebula draws shapes from 4 px up); the shape field also forms the clouds
      const shapeOf = S ? (it) => P.shapeName(P.of(it).shape, "nebula") : undefined;
      return { fields, colorBy: C ? "enc_c" : undefined, groupBy: fields.enc_s ? "enc_s" : C ? "enc_c" : undefined, shapeOf }; };
    P.map = () => ({ f: C ? C.field.key : "", v: C ? Object.fromEntries(C.values.filter((v) => v.slot).map((v) => [v.key, v.slot])) : {} });
    return P;
  }

  /* ---------------------------------------------------------------- drawing */
  const NS = "http://www.w3.org/2000/svg";
  // one point or station marker; SlimLines.dot when the page has it (the house point), else a flat shape
  function mark(parent, x, y, look, o = {}) {
    const shape = SHAPES.chart[Math.min(look.shape || 0, 3)], r = o.r || 3.8;
    if (global.SlimLines) { const g = global.SlimLines.dot(parent, x, y, { r, shape, color: look.color, state: o.state }); g.setAttribute("data-enc", look.key); return g; }
    const g = document.createElementNS(NS, "g"); g.setAttribute("transform", `translate(${x},${y})`); g.setAttribute("data-enc", look.key);
    const p = document.createElementNS(NS, "path"); p.setAttribute("d", shapePath(shape, r)); p.style.fill = look.color; g.append(p); parent.append(g); return g;
  }
  function shapePath(shape, r) {
    if (global.SlimLines) return global.SlimLines.shapePath(shape, r);
    if (global.Charts && global.Charts.shapePath) return global.Charts.shapePath(shape, r);
    return `M${-r},0A${r},${r} 0 1 0 ${r},0A${r},${r} 0 1 0 ${-r},0Z`;
  }
  // a small inline swatch: the shape in a colour (a shape key in the plan's neutral colour). With the shared lines kit
  // it is the one legend swatch (SlimLines.legendSw: the house marker, or a flat chip for areas, bars and cells)
  const swatch = (shape, color, z = 14, kind) => (global.SlimLines && global.SlimLines.legendSw ? global.SlimLines.legendSw(color, { shape: SHAPES.chart[Math.min(shape || 0, 3)], kind })
    : `<svg class="enc-sw" width="${z}" height="${z}" viewBox="${-z / 2} ${-z / 2} ${z} ${z}" aria-hidden="true"><path d="${shapePath(SHAPES.chart[Math.min(shape || 0, 3)], z * 0.33)}" style="fill:${color}"/></svg>`);

  // the legend: the plan in words, then a colour key and a shape key (or one row per group for sub-kinds).
  // Hover an entry to light its marks in o.target ([data-s] chart marks or [data-enc] markers); click locks; a
  // click on empty space or Esc releases (the house rule: hover previews, click locks).
  function legend(host, P, o = {}) {
    const t = tOf(o), C = P.colour, S = P.shape, sub = P.sub;
    const el = document.createElement("div"); el.className = "enc-legend";
    // the one legend (references/lines.css .sl-legend): each key is a row of .sl-li entries with the shared swatch;
    // o.kind "area" when the view paints areas, bars or cells (a flat chip), else the point marker
    const fmtN = (n) => (n != null && o.counts !== false ? `<b class="sl-n">${n.toLocaleString("en-US")}</b>` : "");
    const neutral = "var(--enc-shape-ink)", ck0 = (c) => swatch(0, c, 14, o.kind);
    const li = (attrs, sw, label, n) => `<button type="button" class="sl-li enc-li" ${attrs}>${sw}<span>${label}</span>${fmtN(n)}</button>`;
    let keys = "";
    if (sub) {
      keys = `<div class="enc-rows">${C.values.map((p) => `<div class="sl-legend enc-row"><span class="enc-gl" style="color:${p.ink}">${ck0(p.color)}${esc(say(t, p.label))}</span>${sub.field.values.filter((v) => sub.parentOf(v.key) === p.key).map((v) => { const x = P.look(p.key, v.key);
        return li(`data-ck="${esc(p.key)}" data-sk="${esc(v.key)}"`, swatch(x.shape, x.color), esc(say(t, v.label)), v.count); }).join("")}</div>`).join("")}
        ${C.other ? `<div class="sl-legend enc-row">${li(`data-ck="__other"`, ck0(C.other.color), esc(say(t, C.other.label)), C.other.count)}</div>` : ""}</div>`;
    } else {
      const ck = C ? `<div class="sl-legend enc-key"><span class="enc-kl">${esc(t("Colour", "颜色"))} · ${esc(say(t, C.field.label))}</span>${C.values.map((v) => li(`data-ck="${esc(v.key)}"`, ck0(v.color), esc(say(t, v.label)), v.count)).join("")}${C.other ? li(`data-ck="__other"`, ck0(C.other.color), `${esc(say(t, C.other.label))}${C.other.n > 1 ? ` <span class="enc-sub">(${C.other.n})</span>` : ""}`, C.other.count) : ""}</div>` : "";
      const sk = S ? `<div class="sl-legend enc-key"><span class="enc-kl">${esc(t("Shape", "形状"))} · ${esc(say(t, S.field.label))}</span>${S.values.map((v) => li(`data-sk="${esc(v.key)}"`, swatch(v.shape, C ? neutral : ACCENT.color), esc(say(t, v.label)), v.count)).join("")}${S.other ? li(`data-sk="__other"`, swatch(S.other.shape, C ? neutral : ACCENT.color), `${esc(say(t, S.other.label))} <span class="enc-sub">(${S.other.n})</span>`, S.other.count) : ""}</div>` : "";
      const one = !C && !S ? `<div class="sl-legend enc-key"><span class="sl-li enc-li static">${ck0(ACCENT.color)}<span>${esc(o.single ? say(t, LB(o.single)) : t("All records", "全部记录"))}</span></span></div>` : "";
      keys = `<div class="enc-keys">${ck}${sk}${one}</div>`;
    }
    el.innerHTML = `${o.words === false ? "" : `<div class="enc-words">${esc(say(t, P.words))}</div>`}${keys}${P.note && o.note !== false ? `<div class="enc-note">${esc(say(t, P.note))}</div>` : ""}`;
    el.dataset.encMap = JSON.stringify(P.map());
    host.append(el);
    // linking: which marks match an entry
    const target = () => (typeof o.target === "function" ? o.target() : o.target) || null;
    const matches = (b) => { const ck = b.dataset.ck, sk = b.dataset.sk; return (key) => { const [c, s] = String(key).split("|"); return (ck == null || c === ck) && (sk == null || s === sk); }; };
    let locked = null;
    const light = (b) => { const root = target(); if (!root) return; const m = b ? matches(b) : null;
      root.classList.toggle("enc-focusing", !!m);
      root.querySelectorAll("[data-enc], [data-s]").forEach((n) => { const k = n.getAttribute("data-enc") || n.getAttribute("data-s"); if (!k || k.indexOf("|") < 0) return; n.classList.toggle("enc-lit", !!m && m(k)); });
      el.querySelectorAll(".enc-li").forEach((x) => x.classList.toggle("lit", !!b && x === b)); };
    el.addEventListener("pointerover", (e) => { const b = e.target.closest(".enc-li:not(.static)"); if (b && !locked) light(b); });
    el.addEventListener("pointerleave", () => { if (!locked) light(null); });
    el.addEventListener("click", (e) => { const b = e.target.closest(".enc-li:not(.static)"); if (!b) return; e.stopPropagation(); locked = locked === b ? null : b; light(locked); el.querySelectorAll(".enc-li").forEach((x) => x.classList.toggle("lock", x === locked)); });
    const release = (e) => { if (!locked || (e.type === "keydown" && e.key !== "Escape") || (e.type === "click" && el.contains(e.target))) return; locked = null; light(null); el.querySelectorAll(".enc-li").forEach((x) => x.classList.remove("lock")); };
    document.addEventListener("click", release); document.addEventListener("keydown", release);
    el.destroy = () => { document.removeEventListener("click", release); document.removeEventListener("keydown", release); el.remove(); };
    return el;
  }

  // colour economy on its own: what a view with n categories should do with colour (no data needed)
  function economy(n, ctx = {}) {
    const budget = Math.max(0, Math.min(ctx.max ?? RULE.maxHues, RULE.maxHues) - (ctx.hues || 0));
    if (n <= 1) return { use: "single", hues: 0, budget };
    if (ctx.highlight) return { use: "highlight", hues: [].concat(ctx.highlight).length, budget };
    if (n <= budget) return { use: "colour", hues: n, budget };
    if (n <= RULE.shapes && budget <= 1) return { use: "shape", hues: 0, budget };
    return { use: "fold", hues: Math.max(1, budget - 1), budget };
  }

  global.Encode = { plan, legend, mark, swatch, economy, shapePath, few, hueOf, hues: huesFor, SHAPES, RULE, slots };
})(window);
