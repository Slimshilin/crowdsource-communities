/* FlowDiagram: how a method works — a static strip of steps with quiet directional motion,
   plus a replay that walks it step by step. Click a step for its detail in the side box.
   Follows the skill's flow-strip/lineage rules: light connectors, no dark arrows, house easing. */
(function () {
  const A = window.App;
  /* steps: [{ id, title, zh, sub, subZh, detail, detailZh, count? }] — detail is plain HTML (already escaped where needed) */
  window.FlowDiagram = function (host, opts) {
    const { esc, T } = window.App;
    const { steps, note, noteZh } = opts;
    let cur = -1, playing = false, timer = 0, replayMode = false;
    const chev = '<svg class="flc" viewBox="0 0 26 12" width="26" height="12" aria-hidden="true"><path d="M1 6h21M17 1.8 21.8 6 17 10.2" fill="none" stroke="var(--accent-fill)" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="3 4" class="flcd"/></svg>';
    host.innerHTML = `<div class="flowd">
      <div class="flstrip">${steps.map((s, i) => `${i ? chev : ""}<button class="flstep" data-i="${i}">
          <span class="fln">${i + 1}</span><span class="flt">${esc(T(s.title, s.zh))}</span>
          ${s.sub ? `<span class="fls">${esc(T(s.sub, s.subZh || s.sub))}</span>` : ""}
          ${s.count != null ? `<span class="flct tnum">${s.count}</span>` : ""}</button>`).join("")}
        <span class="flctl"><button class="flb" data-a="replay" title="${T("Replay step by step", "逐步回放")}" aria-label="${T("Replay", "回放")}">▶</button></span></div>
      <div class="flrow"><div class="fldet" hidden></div>
        <div class="flplay" hidden><button class="flb" data-a="prev" aria-label="${T("Step back", "上一步")}">◀</button>
          <button class="flb" data-a="play" aria-label="${T("Play or pause", "播放/暂停")}">⏸</button>
          <button class="flb" data-a="next" aria-label="${T("Step forward", "下一步")}">▶</button>
          <span class="flnum tnum"></span><span class="flcap"></span>
          <button class="flb flx" data-a="off" aria-label="${T("Back to the static view", "回到静态视图")}">×</button></div></div>
      ${note ? `<p class="flnote">${esc(T(note, noteZh || note))}</p>` : ""}</div>`;
    const strip = host.querySelector(".flstrip"), det = host.querySelector(".fldet"), play = host.querySelector(".flplay");
    const stepEls = () => [...strip.querySelectorAll(".flstep")];
    function light() {
      stepEls().forEach((el, i) => {
        el.classList.toggle("cur", replayMode && i === cur);
        el.classList.toggle("done", replayMode && cur >= 0 && i < cur);
        el.classList.toggle("dim", replayMode && cur >= 0 && i !== cur);
        el.classList.toggle("sel", !replayMode && i === cur);
      });
      if (replayMode && cur >= 0) {
        host.querySelector(".flnum").textContent = `${cur + 1} / ${steps.length}`;
        host.querySelector(".flcap").textContent = T(steps[cur].title, steps[cur].zh);
      }
    }
    function showDetail(i) {
      const s = steps[i];
      det.hidden = false;
      det.innerHTML = `<b>${esc(T(s.title, s.zh))}</b><div>${T(s.detail, s.detailZh || s.detail)}</div>`;
    }
    function pick(i, replay) {
      cur = i;
      if (replay) replayMode = true;
      play.hidden = !replayMode;
      if (replayMode) host.querySelector(".flnum").textContent = "";
      if (i >= 0) showDetail(i); else det.hidden = true;
      light();
    }
    function stop() { playing = false; clearInterval(timer); }
    function go(d) { stop(); pick(Math.max(0, Math.min(steps.length - 1, cur + d)), true); }
    host.onclick = (e) => {
      const st = e.target.closest(".flstep"), b = e.target.closest(".flb");
      if (st) { const i = +st.dataset.i; if (replayMode) { stop(); pick(i, true); } else pick(i === cur && !replayMode ? -1 : i, false); return; }
      if (!b) return;
      const a = b.dataset.a;
      if (a === "replay") { replayMode = true; pick(0, true); playing = true; clearInterval(timer);
        timer = setInterval(() => { if (cur >= steps.length - 1) { stop(); return; } pick(cur + 1, true); }, 1600); }
      else if (a === "play") { playing = !playing; b.textContent = playing ? "⏸" : "▶"; clearInterval(timer);
        if (playing) timer = setInterval(() => { if (cur >= steps.length - 1) { stop(); host.querySelector('[data-a="play"]').textContent = "▶"; return; } pick(cur + 1, true); }, 1600); }
      else if (a === "next") go(1);
      else if (a === "prev") go(-1);
      else if (a === "off") { stop(); replayMode = false; cur = -1; play.hidden = true; det.hidden = true; light(); }
    };
    /* edges draw in once when the strip first appears */
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) strip.classList.add("drawin");
    return { pick };
  };
})();
