/* A living timeline: who did what, when, and what is true now (see README.md).

     const ll = LiveLanes.mount(host, {
       title, lanes: [{ key, label, zh, sub, subZh, c }],          // c: a pastel series colour (fill), ink stays text
       hours, days: [{ h, label, zh }],                             // the time axis in hours from the start
       fields: [{ key, label, zh }], initial: { key: [en, zh] },    // the state strip: what is true now
       events: [{ h, lane, core, label, zh, set: { key: [en, zh] }, from }],   // from: index of the cause (a link)
       fmtTime(h, t) → string, t, showTip, hideTip, onLang, autoplay });
     ll.play() · ll.pause() · ll.seek(h) · ll.select(i) · ll.destroy()

   Events appear as the cursor reaches them, so a replay starts from a blank canvas (a short arrival ripple on key
   events); at rest the whole timeline shows. The state strip folds every `set` up to the cursor and tints the card
   that changed last. Hover previews an event; click pins its card (selectable) and moves the cursor there; Esc or an
   empty click unpins. The plot fits its block down to ~40 px a day; narrower still, it scrolls sideways with
   "Back to start" / "Current moment".
   Animation runs only while playing and visible; reduced motion: no ripples, playback steps between key events. */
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
  const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const reduced = () => (global.matchMedia && global.matchMedia("(prefers-reduced-motion: reduce)").matches) || (global.document && (document.body.classList.contains("calm") || document.documentElement.classList.contains("swap")));
  const LANE_H = 56, AXIS_H = 30, PAD = 18, MIN_W = 760;

  function mount(host, o) {
    const t = o.t || ((en, zh) => SlimText.L(zh == null ? en : [en, zh])), tt = (v) => SlimText.L(v, o.t, "Lanes");
    const ev = o.events.map((e, i) => Object.assign({ i }, e)).sort((a, b) => a.h - b.h || a.i - b.i);
    const byI = new Map(ev.map((e) => [e.i, e]));
    const core = ev.filter((e) => e.core);
    const laneIx = new Map(o.lanes.map((l, i) => [l.key, i]));
    const fmt = o.fmtTime || ((h) => `${Math.floor(h / 24) + 1}d ${String(Math.floor(h % 24)).padStart(2, "0")}:00`);
    let cur = 0, playing = false, speed = 1, raf = 0, last = 0, sel = -1, pw = MIN_W, visible = true, played = false, revealedTo = -1, lastChange = null;

    host.classList.add("ll-host");
    host.innerHTML = `<div class="ll">
      <div class="ll-state"></div>
      <div class="ll-head"><b class="ll-title"></b><span class="ll-legend"></span></div>
      <div class="ll-body"><div class="ll-labels"></div><div class="ll-scroll"><div class="ll-plot"><svg class="ll-svg"></svg><div class="ll-card" hidden></div></div></div></div>
      <div class="ll-jump" hidden><button type="button" class="ll-jb js-start"></button><button type="button" class="ll-jb js-now"></button></div>
      <div class="ll-bar"><button type="button" class="ll-play" aria-pressed="false"></button><span class="ll-time"></span><span class="ll-sum"></span>
        <input class="ll-range" type="range" min="0" max="${o.hours}" step="0.25" value="0"><span class="ll-speed" role="group"></span></div></div>`;
    const $ = (s) => host.querySelector(s);
    const svg = $(".ll-svg"), scroll = $(".ll-scroll"), card = $(".ll-card"), range = $(".ll-range"), playBtn = $(".ll-play");

    const X = (h) => PAD + (h / o.hours) * (pw - 2 * PAD);
    const laneY = (k) => AXIS_H + laneIx.get(k) * LANE_H;
    const evY = (e) => { const y0 = laneY(e.lane) + LANE_H / 2; return e.core ? y0 : y0 + (((e.i * 37) % 5) - 2) * 6.5; };
    const H = () => AXIS_H + o.lanes.length * LANE_H + 6;

    function chrome() {
      $(".ll-title").textContent = tt(o.title || "");
      $(".ll-legend").innerHTML = o.lanes.map((l) => `<span><i class="sl-sw" style="--c:${l.c}"></i>${esc(SlimText.Lz(l.label, l.zh, t))}</span>`).join("");
      $(".ll-labels").innerHTML = `<div class="ll-lab-gap" style="height:${AXIS_H}px"></div>` + o.lanes.map((l) => `<div class="ll-lab" style="height:${LANE_H}px"><i style="background:${l.c}"></i><span><b>${esc(SlimText.Lz(l.label, l.zh, t))}</b><small>${esc(t(l.sub || "", l.subZh))}</small></span></div>`).join("");
      $(".js-start").textContent = t("Back to start", "回到开头");
      $(".js-now").textContent = t("Current moment →", "当前时刻 →");
      $(".ll-speed").innerHTML = [0.5, 1, 2, 4].map((s) => `<button type="button" data-s="${s}" class="${s === speed ? "on" : ""}" aria-pressed="${s === speed}">${s}×</button>`).join("");
      range.setAttribute("aria-label", t("Time", "时间"));
      syncPlay(); state(); bar();
    }

    // the plot fits its block down to ~40 px a day (a day's name then takes two lines); only narrower does it scroll
    const minW = (o.days && o.days.length ? Math.max(200, o.days.length * 40) : 360) + 2 * PAD;
    function draw() {
      const avail = scroll.clientWidth || MIN_W; pw = Math.max(minW, avail);
      const dayW = o.days && o.days.length ? (pw - 2 * PAD) / o.days.length : 1e9;
      const h = H();
      svg.setAttribute("viewBox", `0 0 ${pw} ${h}`); svg.setAttribute("width", pw); svg.setAttribute("height", h);
      let s = "";
      o.lanes.forEach((l, i) => { if (i % 2 === 0) s += `<rect class="ll-band" x="2" y="${AXIS_H + i * LANE_H + 3}" width="${pw - 4}" height="${LANE_H - 6}" rx="12"/>`; });
      (o.days || []).forEach((d, i) => {
        const x = X(d.h), nx = X(i + 1 < o.days.length ? o.days[i + 1].h : o.hours);
        const lab = tt(d.zh == null ? d.label : [d.label, d.zh]), sp = lab.indexOf(" "), two = dayW < 7 * lab.length + 8 && sp > 0, cx = (x + nx) / 2;
        s += `<line class="ll-day" x1="${x}" x2="${x}" y1="${AXIS_H - 6}" y2="${h - 4}"/><text class="ll-dl" x="${cx}" y="${two ? 10 : 16}" text-anchor="middle">${two ? `<tspan x="${cx}">${esc(lab.slice(0, sp))}</tspan><tspan x="${cx}" dy="12">${esc(lab.slice(sp + 1))}</tspan>` : esc(lab)}</text>`;
      });
      ev.forEach((e) => { if (e.from != null && byI.has(e.from)) { const a = byI.get(e.from), x1 = X(a.h), y1 = evY(a), x2 = X(e.h), y2 = evY(e), mx = (x1 + x2) / 2;
        s += `<path class="ll-link" data-i="${e.i}" d="M${x1.toFixed(1)} ${y1.toFixed(1)} C${mx.toFixed(1)} ${y1.toFixed(1)} ${mx.toFixed(1)} ${y2.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}"/>`; } });
      s += `<g class="ll-cur"><rect class="ll-cband" x="-7" y="${AXIS_H - 6}" width="14" height="${h - AXIS_H + 2}" rx="7"/><line class="ll-cline" x1="0" x2="0" y1="${AXIS_H - 6}" y2="${h - 4}"/></g>`;
      const SL = window.SlimLines, mk = (x, y, r, ratio) => (SL ? `<g class="mk">${SL.dotSVG(+x, +y, { r: r / 1.14, color: "var(--c)", ratio })}</g>` : `<circle class="mk" cx="${x}" cy="${y}" r="${r}"/>`);
      ev.forEach((e) => {
        const c = o.lanes[laneIx.get(e.lane)].c, x = X(e.h).toFixed(1), y = evY(e).toFixed(1);
        s += e.core
          ? `<g class="ll-ev core" data-i="${e.i}" tabindex="-1" style="--c:${c}"><circle class="halo" cx="${x}" cy="${y}" r="13"/><circle class="rip" cx="${x}" cy="${y}" r="8"/>${mk(x, y, 6.6)}</g>`
          : `<g class="ll-ev tr" data-i="${e.i}" style="--c:${c}">${mk(x, y, 3, "D")}</g>`;
      });
      svg.innerHTML = s;
      revealedTo = -2; reveal(false); moveCursor(); placeCard();
      $(".ll-jump").hidden = !(scroll.scrollWidth > scroll.clientWidth + 4);
    }

    function reveal(animate) {
      let k = -1; for (let j = 0; j < ev.length && ev[j].h <= cur + 1e-6; j++) k = j;
      if (k === revealedTo) return;
      const from = revealedTo;
      svg.querySelectorAll(".ll-ev").forEach((g) => {
        const e = byI.get(+g.dataset.i), j = ev.indexOf(e), past = j <= k;
        g.classList.toggle("fut", !past);
        if (animate && past && j > from && !reduced() && e.core) arrive(g);
        g.classList.toggle("sel", e.i === sel);
      });
      svg.querySelectorAll(".ll-link").forEach((p) => p.classList.toggle("on", ev.indexOf(byI.get(+p.dataset.i)) <= k));
      revealedTo = k; state(animate);
    }

    function arrive(g) {
      const mk = g.querySelector(".mk"), rip = g.querySelector(".rip");
      mk.animate([{ transform: "scale(.45)", opacity: 0.3 }, { transform: "scale(1.12)", opacity: 1, offset: 0.6 }, { transform: "scale(1)", opacity: 1 }], { duration: 420, easing: "cubic-bezier(.34,1.56,.64,1)" });
      if (rip) rip.animate([{ transform: "scale(.6)", opacity: 0.7 }, { transform: "scale(2.2)", opacity: 0 }], { duration: 640, easing: "cubic-bezier(.22,.8,.24,1)" });
    }

    function moveCursor() {
      const g = svg.querySelector(".ll-cur"); if (g) g.setAttribute("transform", `translate(${X(cur).toFixed(1)} 0)`);
      range.value = cur; range.style.setProperty("--p", (cur / o.hours * 100).toFixed(2) + "%"); bar();
      if (playing && scroll.scrollWidth > scroll.clientWidth) {
        const x = X(cur) - scroll.scrollLeft;
        if (x > scroll.clientWidth - 30 || x < 40) scroll.scrollLeft = Math.max(0, X(cur) - scroll.clientWidth * 0.65);
      }
    }

    function stateAt() {
      const st = Object.assign({}, o.initial), when = {}; let lastKey = null, lastH = null;
      ev.forEach((e) => { if (e.h <= cur + 1e-6 && e.set) Object.keys(e.set).forEach((k) => { st[k] = e.set[k]; when[k] = e.h; lastKey = k; lastH = e.h; }); });
      return { st, when, lastKey, lastH };
    }
    function state(animate) {
      const { st, when, lastH } = stateAt(), el = $(".ll-state");
      const changed = new Set(Object.keys(when).filter((k) => when[k] === lastH));
      const sig = JSON.stringify(st);
      el.innerHTML = o.fields.map((f) => `<div class="ll-sc${changed.has(f.key) ? " chg" : ""}" data-k="${esc(f.key)}"><span class="ll-sl">${esc(SlimText.Lz(f.label, f.zh, t))}</span><b class="ll-sv">${esc(tt(st[f.key]))}</b><span class="ll-sw">${when[f.key] != null ? esc(t("since ", "自 ") + fmt(when[f.key], t)) : esc(t("from the start", "从一开始"))}</span></div>`).join("");
      if (animate && sig !== lastChange && !reduced()) el.querySelectorAll(".ll-sc.chg .ll-sv").forEach((b) => b.animate([{ opacity: 0.55, transform: "translateY(3px)" }, { opacity: 1, transform: "none" }], { duration: 260, easing: "cubic-bezier(.22,.8,.24,1)" }));
      lastChange = sig;
    }

    function latestCore() { let c = null; core.forEach((e) => { if (e.h <= cur + 1e-6) c = e; }); return c; }
    function bar() {
      $(".ll-time").textContent = fmt(cur, t);
      const c = sel >= 0 ? byI.get(sel) : latestCore();
      $(".ll-sum").textContent = c ? tt([c.label, c.zh]) : t("Before the first event", "第一件事之前");
    }
    function syncPlay() {
      playBtn.innerHTML = playing ? `<span aria-hidden="true">❚❚</span> ${esc(t("Pause", "暂停"))}` : cur >= o.hours - 1e-6 ? `<span aria-hidden="true">↻</span> ${esc(t("Replay", "重播"))}` : `<span aria-hidden="true">▶</span> ${esc(t("Play", "播放"))}`;
      playBtn.setAttribute("aria-pressed", playing); host.classList.toggle("ll-playing", playing);
    }

    function tick(now) {
      if (!playing) return;
      if (!visible) { raf = requestAnimationFrame(tick); last = now; return; }
      const dt = Math.max(0, Math.min(0.1, (now - last) / 1000)); last = now;   // a frame's timestamp can precede play()'s performance.now()
      if (reduced()) { const nx = core.find((e) => e.h > cur + 1e-6); cur = nx ? nx.h : o.hours; }
      else cur = Math.min(o.hours, cur + dt * speed * (o.hours / 12));
      reveal(true); moveCursor();
      if (cur >= o.hours) { pause(); return; }
      raf = reduced() ? setTimeout(() => requestAnimationFrame(tick), 900 / speed) : requestAnimationFrame(tick);
    }
    function play() { if (playing) return; if (cur >= o.hours - 1e-6) { cur = 0; revealedTo = -2; reveal(false); } unpin(); playing = true; played = true; syncPlay(); last = performance.now(); raf = requestAnimationFrame(tick); }
    function pause() { playing = false; cancelAnimationFrame(raf); clearTimeout(raf); syncPlay(); }
    function seek(h) { cur = Math.max(0, Math.min(o.hours, h)); reveal(false); moveCursor(); syncPlay(); }

    // with the charts kit loaded the hover card and the pinned card are the page's one card (Charts.tip, Charts.tip.pin);
    // without it, o.showTip and the card inside the plot
    const chartTip = () => (global.Charts && global.Charts.tip && global.Charts.tip.pin ? global.Charts.tip : null);
    let pinned = null;
    const closePin = () => { if (pinned) { const p = pinned; pinned = null; p.close(); } };
    function pin(i) {
      const e = byI.get(i); if (!e) return;
      sel = i; pause(); host.classList.add("ll-glide"); clearTimeout(host.__llg); host.__llg = setTimeout(() => host.classList.remove("ll-glide"), 520); seek(e.h); reveal(false);
      svg.querySelectorAll(".ll-ev").forEach((g) => g.classList.toggle("sel", +g.dataset.i === sel));
      const lane = o.lanes[laneIx.get(e.lane)];
      const before = (() => { const st = Object.assign({}, o.initial); ev.forEach((x) => { if (x.h < e.h - 1e-6 && x.set) Object.assign(st, x.set); }); return st; })();
      const ct = chartTip(), x = ct ? "" : `<button type="button" class="ll-x" aria-label="${esc(t("Close", "关闭"))}">×</button>`;
      const html = `<div class="ll-ch"><i style="background:${lane.c}"></i><b>${esc(SlimText.Lz(lane.label, lane.zh, t))}</b><span>${esc(fmt(e.h, t))}</span>${x}</div>
        <div class="ll-ct">${esc(tt([e.label, e.zh]))}</div>
        ${e.set ? `<div class="ll-cs">${Object.keys(e.set).map((k) => { const f = o.fields.find((x) => x.key === k); return `<div><span>${esc(f ? SlimText.Lz(f.label, f.zh, t) : k)}</span><s>${esc(tt(before[k]))}</s><b>${esc(tt(e.set[k]))}</b></div>`; }).join("")}</div>` : ""}
        ${e.from != null && byI.has(e.from) ? `<div class="ll-cf">${esc(t("Because: ", "起因："))}${esc(tt([byI.get(e.from).label, byI.get(e.from).zh]))}</div>` : ""}`;
      if (ct) {
        closePin(); bar();
        const g = svg.querySelector(`.ll-ev[data-i="${i}"]`);
        const me = ct.pin(`<div class="ll-cbody">${html}</div>`, g || host, { owner: host, onClose: () => { if (pinned === me) { pinned = null; unpin(); } } }); pinned = me;
        return;
      }
      card.innerHTML = html; card.hidden = false; placeCard(); bar();
    }
    function unpin() { if (sel < 0 && card.hidden && !pinned) return; sel = -1; card.hidden = true; closePin(); svg.querySelectorAll(".ll-ev.sel").forEach((g) => g.classList.remove("sel")); bar(); }
    function placeCard() {
      if (card.hidden || sel < 0) return;
      const e = byI.get(sel), x = X(e.h), y = evY(e), cw = card.offsetWidth || 260, ch = card.offsetHeight || 120;
      let left = x + 16; if (left + cw > pw - 6) left = x - 16 - cw;
      const top = Math.max(AXIS_H, Math.min(H() - ch - 4, y - ch / 2));
      card.style.transform = `translate(${Math.round(Math.max(4, left))}px, ${Math.round(top)}px)`;
    }

    svg.addEventListener("pointermove", (evt) => {
      const g = evt.target.closest(".ll-ev");
      const ct = chartTip(), show = ct ? (html, ev) => { if (sel < 0) ct.show(html, ev, "card", undefined, host); } : o.showTip, hide = ct ? () => ct.hide() : o.hideTip;
      if (g && show) { const e = byI.get(+g.dataset.i), lane = o.lanes[laneIx.get(e.lane)]; show(`<b>${esc(fmt(e.h, t))}</b> · ${esc(SlimText.Lz(lane.label, lane.zh, t))}<br>${esc(tt([e.label, e.zh]))}${e.core ? `<br><span class="ic-muted">${esc(t("Click to pin", "点击固定"))}</span>` : ""}`, evt); }
      else if (hide) hide();
    });
    svg.addEventListener("pointerleave", () => { if (chartTip()) chartTip().hide(); else if (o.hideTip) o.hideTip(); });
    svg.addEventListener("click", (evt) => { const g = evt.target.closest(".ll-ev"); if (g) pin(+g.dataset.i); else unpin(); });
    card.addEventListener("click", (evt) => { if (evt.target.closest(".ll-x")) unpin(); });
    // by hand (templates/effects/gesture.js): a press that slides along the lanes takes the cursor with it (playback
    // pauses, the events it passes light up and the state strip follows); a press that does not move still pins an event
    if (global.Gesture) global.Gesture.drag(svg, {
      start() { return { r: svg.getBoundingClientRect() }; },
      move(q, dx, dy, evt) { if (!q.on) { q.on = true; pause(); unpin(); } seek(((evt.clientX - q.r.left - PAD) / (pw - 2 * PAD)) * o.hours); },
    });
    // Esc lets go of a pinned event wherever focus is (a click on the lanes doesn't move focus into them)
    document.addEventListener("keydown", (evt) => { if (evt.key === "Escape" && sel >= 0 && host.isConnected) unpin(); });
    host.addEventListener("keydown", (evt) => {
      if (evt.key === "ArrowRight" || evt.key === "ArrowLeft") {
        if (evt.target === range) return;
        const list = evt.key === "ArrowRight" ? core.filter((e) => e.h > cur + 1e-6) : core.filter((e) => e.h < cur - 1e-6).reverse();
        if (list[0]) { pin(list[0].i); evt.preventDefault(); }
      }
    });
    playBtn.addEventListener("click", () => (playing ? pause() : play()));
    range.addEventListener("input", () => { pause(); unpin(); seek(+range.value); });
    $(".ll-speed").addEventListener("click", (evt) => { const b = evt.target.closest("button"); if (!b) return; speed = +b.dataset.s; chrome(); });
    $(".js-start").addEventListener("click", () => scroll.scrollTo({ left: 0, behavior: reduced() ? "auto" : "smooth" }));
    $(".js-now").addEventListener("click", () => scroll.scrollTo({ left: Math.max(0, X(cur) - scroll.clientWidth * 0.65), behavior: reduced() ? "auto" : "smooth" }));

    let W = 0, rq = 0;
    const ro = new ResizeObserver(() => { const w = scroll.clientWidth; if (Math.abs(w - W) > 1) { W = w; cancelAnimationFrame(rq); rq = requestAnimationFrame(draw); } });
    ro.observe(scroll);
    const io = global.IntersectionObserver ? new IntersectionObserver((ents) => {
      visible = ents.some((x) => x.isIntersecting);
      if (visible && o.autoplay && !played && !reduced()) play();
    }, { threshold: 0.35 }) : null;
    if (io) io.observe(host);
    if (o.onLang) o.onLang(() => { chrome(); draw(); if (sel >= 0) pin(sel); });
    chrome(); draw();
    return { play, pause, seek, select: pin, unpin, destroy() { pause(); closePin(); ro.disconnect(); io && io.disconnect(); host.innerHTML = ""; }, get time() { return cur; } };
  }

  global.LiveLanes = { mount };
})(window);
