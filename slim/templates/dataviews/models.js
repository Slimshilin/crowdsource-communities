/* The demo model roster: released models only, each family at its latest version (December 2026), spelled as its
   vendor writes it, and the harnesses each model can really run in. Every gallery demo that names a model or a
   harness takes it from here, so a model keeps its name, palette colour and fallback shape on every page.

     DemoModels.names(5)                  → the five lead models, strongest first
     DemoModels.harnessesFor("GPT-6.3 Astra") → ["Codex CLI", "OpenHands", "Cursor", "Cline", "Goose", "plain API"]
     DemoModels.canRun("Codex CLI", "Claude Opus 5.5") → false (a vendor harness runs only its own vendor's models)
     DemoModels.released("GPT-6.3 Astra") → "2026-12-11"   · isOut("GPT-6.3 Astra", "2026-12-07") → false
     DemoModels.colourKey()               → { "Claude Opus 5.5": 0, …, "Claude Code": 0, … } (palette index per key)
     DemoModels.colourOf("Gemini 4 Carbon") → "var(--ch-3)" (outside a chart, give the block data-ch-order="${Charts.orderFor()}"
                                            so the slot reads in the charts' palette order)
     DemoModels.styleDefaults(names)      → { name: { c, fb } } for Charts.styles
     DemoModels.series(names)             → [{ key, label, color }]
   With the charts kit on the page it registers colourKey() as Charts.colorKeys, so a model is one colour in every chart. */
(function (global) {
  "use strict";
  // the day each model came out (its vendor's announcement or general availability; a month alone where the vendor
  // gives no day). No demo shows a model's score, run or rank dated before it.
  const RELEASED = {
    "Claude Opus 5.5": "2026-09-22", "Claude Sonnet 5.5": "2026-09-28", "Claude Haiku 5.5": "2026-10-07",
    "GPT-6.3 Astra": "2026-12-11", "GPT-6.2 Sol": "2026-11-17", "GPT-6 Luna": "2026-09-22",
    "Gemini 4 Carbon": "2026-11-10", "Gemini 4 Hydrogen": "2026-11-12", "DeepSeek-V4.1-Flash": "2026-09-10", "DeepSeek-V4-Pro": "2026-04-24",
    "Qwen4-Max": "2026-11-16", "Qwen4-35B-A3B": "2026-12-04", "Kimi K3.1 Pro": "2026-10-23", "GLM-5.4": "2026-11-23", "Grok 4.7": "2026-09-21",
    "Mistral Large 4": "2026-10-06", "Mistral Small 4": "2026-03", "Muse Spark Open": "2026-10-15", "Doubao-Seed-2.1-pro": "2026-06-28",
    "MiniMax M4": "2026-12-03", "Phi-4-reasoning-vision-15B": "2026-03-04", "Hy4": "2026-11-04", "Command A+": "2026-05-20", "Nemotron 3 Ultra": "2026-06-04",
  };
  // [name, family, fallback shape]; the index is the model's palette colour (models past the tenth share hues)
  const MODELS = [
    ["Claude Opus 5.5", "Claude", "circle"], ["GPT-6.3 Astra", "GPT", "triangle"], ["Gemini 4 Carbon", "Gemini", "hexagon"],
    ["DeepSeek-V4.1-Flash", "DeepSeek", "square"], ["Qwen4-Max", "Qwen", "leaf"], ["Kimi K3.1 Pro", "Kimi", "diamond"],
    ["GLM-5.4", "GLM", "circle"], ["Grok 4.7", "Grok", "triangle"], ["Mistral Large 4", "Mistral", "hexagon"],
    ["Muse Spark Open", "Muse", "square"], ["Doubao-Seed-2.1-pro", "Doubao", "leaf"], ["MiniMax M4", "MiniMax", "diamond"],
    ["Claude Sonnet 5.5", "Claude", "circle"], ["GPT-6.2 Sol", "GPT", "triangle"], ["Gemini 4 Hydrogen", "Gemini", "hexagon"],
    ["Qwen4-35B-A3B", "Qwen", "square"], ["DeepSeek-V4-Pro", "DeepSeek", "leaf"], ["Phi-4-reasoning-vision-15B", "Phi", "diamond"],
    ["Command A+", "Command", "circle"], ["Nemotron 3 Ultra", "Nemotron", "triangle"], ["GPT-6 Luna", "GPT", "hexagon"],
    ["Mistral Small 4", "Mistral", "square"], ["Hy4", "Hunyuan", "leaf"], ["Claude Haiku 5.5", "Claude", "diamond"],
  ].map(([name, family, shape], ci) => ({ name, family, shape, ci, released: RELEASED[name] }));

  // [name, the one family it runs (null: any family), palette index, pastel wash, ring on a model mark].
  // Vendor harnesses share the solid ring: a model runs in at most one of them, so one model's rings never repeat.
  const HARNESSES = [
    ["Claude Code", "Claude", 0, "#f2dc6b", "solid"], ["Codex CLI", "GPT", 1, "#e4b8f0", "solid"],
    ["Antigravity CLI", "Gemini", 2, "#c3e6a4", "solid"], ["OpenHands", null, 3, "#8fe3c4", "dashed"],
    ["Cursor", null, 4, "#b8d4f0", "dotted"], ["Cline", null, 5, "#f6c9b4", "dashed"],
    ["Goose", null, 6, "#d9cdf5", "dotted"], ["plain API", null, 7, "#e8e4dc", "none"],
  ].map(([name, family, ci, wash, ring]) => ({ name, family, ci, wash, ring }));

  const M = new Map(MODELS.map((m) => [m.name, m])), H = new Map(HARNESSES.map((h) => [h.name, h]));
  const canRun = (harness, model) => { const h = H.get(harness), m = M.get(model); return !!(h && m) && (h.family == null || h.family === m.family); };
  const harnessesFor = (model) => HARNESSES.filter((h) => canRun(h.name, model)).map((h) => h.name);
  const indexOf = (k) => (M.has(k) ? M.get(k).ci : H.has(k) ? H.get(k).ci : -1);
  const colourOf = (k) => { const i = Math.max(0, indexOf(k)); return global.Charts && global.Charts.color ? global.Charts.color(i) : `var(--ch-${(i % 10) + 1})`; };

  global.DemoModels = {
    YEAR: 2026, MODELS, HARNESSES,
    model: (name) => M.get(name) || null, harness: (name) => H.get(name) || null,
    names: (n = MODELS.length) => MODELS.slice(0, n).map((m) => m.name),
    harnessNames: () => HARNESSES.map((h) => h.name),
    canRun, harnessesFor, indexOf, colourOf,
    released: (name) => (M.get(name) || {}).released || null,
    // was the model out on this day? (a month-only release counts from the month's last day, so no doubt remains)
    isOut: (name, day) => { const r = (M.get(name) || {}).released; if (!r) return true;
      const t = r.length > 7 ? Date.parse(r + "T00:00:00Z") : Date.UTC(+r.slice(0, 4), +r.slice(5, 7), 0);
      const utc = day instanceof Date && day.getUTCHours() === 0 && day.getUTCMinutes() === 0;   // a Date.UTC day, else a local one
      const d = day instanceof Date ? (utc ? +day : Date.UTC(day.getFullYear(), day.getMonth(), day.getDate())) : Date.parse(String(day).slice(0, 10) + "T00:00:00Z");
      return d >= t; },
    pairs: (models, harnesses) => models.flatMap((m) => harnesses.filter((h) => canRun(h, m)).map((h) => [m, h])),
    colourKey: () => Object.fromEntries([...MODELS, ...HARNESSES].map((x) => [x.name, x.ci])),
    styleDefaults: (names = MODELS.map((m) => m.name)) => Object.fromEntries(names.map((n) => [n, { c: indexOf(n), fb: M.get(n).shape }])),
    series: (names) => names.map((n) => ({ key: n, label: n, color: colourOf(n) })),
  };
  // charts on a page with the roster paint every model and harness in its roster colour, in any subset or order
  const adopt = () => !!(global.Charts && global.Charts.colorKeys && global.Charts.colorKeys(global.DemoModels.colourKey()));
  if (!adopt() && typeof document !== "undefined") document.addEventListener("DOMContentLoaded", adopt, { once: true });
})(typeof window !== "undefined" ? window : globalThis);
