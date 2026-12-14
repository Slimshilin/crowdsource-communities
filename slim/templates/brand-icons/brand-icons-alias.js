/* Match a model or harness name to its official logo (brand-icons.js) and render it as a prefix.

     brandIcon("Opus 5.5")              -> "<span class="brand-ico" …><svg…claude…/></span>"
     brandLabel("Claude Code", "Agent")  -> icon + name + role tag
     brandIcon("DeepSeek-V4.1-Flash", {badge: true, size: 28})  -> the logo on a light tint of its own colour
     BRAND.match("Codex CLI")            -> "codex"

   Rules are checked in order; the first match wins, so put specific names (claude code, codex) before
   general ones (claude, gpt). A name with no rule gets a neutral monogram — never a guessed or look-alike logo. */
(function (global) {
  const RULES = [
    // agent harnesses and coding tools (before their model families)
    [/claude[\s-]?code/i, "claudecode"], [/\bcodex\b/i, "codex"], [/\bcursor\b/i, "cursor"], [/openhands|open[\s-]?devin/i, "openhands"],
    [/\bcline\b/i, "cline"], [/roo[\s-]?code/i, "roocode"], [/github[\s-]?copilot/i, "githubcopilot"], [/\bcopilot\b/i, "copilot"],
    [/windsurf|codeium/i, "windsurf"], [/\bopencode\b/i, "opencode"], [/antigravity/i, "antigravity"], [/\bgoose\b/i, "goose"], [/\bamp\b/i, "amp"], [/\bkiro\b/i, "kiro"],
    [/\btrae\b/i, "trae"], [/\bdevin\b/i, "devin"], [/\bmanus\b/i, "manus"], [/\breplit\b/i, "replit"], [/\bv0\b/i, "v0"], [/lovable/i, "lovable"],
    [/\bdify\b/i, "dify"], [/langchain|langgraph/i, "langchain"], [/crew[\s-]?ai/i, "crewai"], [/\bn8n\b/i, "n8n"], [/open[\s-]?webui/i, "openwebui"],
    // model families
    [/claude|opus|sonnet|haiku|fable/i, "claude"], [/anthropic/i, "anthropic"],
    [/\bgpt|\bo[134](-mini|-pro)?\b|openai|chatgpt/i, "openai"],
    [/gemini/i, "gemini"], [/gemma/i, "gemma"], [/\bgoogle\b|palm|bard/i, "google"],
    [/llama|\bmuse\b|\bmeta\b/i, "meta"], [/mistral|mixtral|codestral|magistral|devstral/i, "mistral"],
    [/deepseek/i, "deepseek"], [/qwen|qwq|tongyi/i, "qwen"], [/grok/i, "grok"], [/\bxai\b|x\.ai/i, "xai"],
    [/hunyuan|\bhy\d/i, "hunyuan"], [/kimi/i, "kimi"], [/moonshot/i, "moonshot"], [/glm|zhipu|chatglm/i, "zhipu"],
    [/minimax|abab/i, "minimax"], [/doubao|seed-?\d/i, "doubao"], [/step-?\d|stepfun/i, "stepfun"], [/\bcommand\b|cohere|aya/i, "cohere"],
    [/perplexity|sonar/i, "perplexity"], [/nemotron|nvidia/i, "nvidia"], [/\bphi\b|\bphi-?\d|microsoft/i, "microsoft"],
    // platforms and gateways
    [/azure/i, "azure"], [/bedrock/i, "bedrock"], [/\baws\b|amazon|nova/i, "aws"], [/vertex/i, "vertexai"], [/\bgroq\b/i, "groq"],
    [/together/i, "together"], [/fireworks/i, "fireworks"], [/openrouter/i, "openrouter"], [/ollama/i, "ollama"], [/hugging\s?face/i, "huggingface"],
  ];
  // Brand colour per logo, used for the tinted badge behind it ({badge: true}). Taken from the logo's own fills
  // (most-used colour; the middle stop for gradients). Monochrome marks use the brand's accent where it has one,
  // else NEUTRAL. Picked by hand where the most-used fill would tint muddy or the mark is multicolour.
  const NEUTRAL = "#6aa6e0";
  const COLORS = {
    anthropic: "#d97757", claude: "#d97757", claudecode: "#d97757", openai: "#10a37f", codex: "#7a9dff",
    gemini: "#4796e3", google: "#4285f4", gemma: "#2e96ff", meta: "#0082fb", mistral: "#ff8205", deepseek: "#4d6bfe",
    qwen: "#082dff", grok: NEUTRAL, xai: NEUTRAL, cursor: NEUTRAL, openhands: "#f5c518", cline: NEUTRAL, roocode: NEUTRAL,
    githubcopilot: "#8957e5", copilot: "#3dcbff", windsurf: "#3cc8b4", ollama: NEUTRAL, huggingface: "#ffbd1e",
    hunyuan: "#0055e9", kimi: "#1783ff", moonshot: NEUTRAL, zhipu: "#3859ff", minimax: "#f03c6e", doubao: "#1e37fc",
    stepfun: "#01a9ff", cohere: "#ff7759", perplexity: "#22b8cd", nvidia: "#74b71b", microsoft: "#00a4ef", azure: "#0078d4",
    aws: "#ff9900", bedrock: "#3d8fff", vertexai: "#4285f4", groq: "#f55036", together: "#ef2cc1", fireworks: "#5019c5",
    openrouter: "#8fd400", trae: "#32f08c", kiro: "#9046ff", manus: NEUTRAL, devin: "#0294de", goose: NEUTRAL,
    opencode: NEUTRAL, antigravity: "#3186ff", amp: "#f34e3f", replit: "#fd5402", v0: NEUTRAL, lovable: "#fe529a", dify: "#0033ff",
    langchain: "#7fc8ff", crewai: "#ff5a50", n8n: "#ea4b71", openwebui: NEUTRAL,
  };
  const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  function match(name) { for (const [re, key] of RULES) if (re.test(name || "")) return key; return null; }
  // neutral monogram: up to two letters on a pale tint, for names without an official logo
  function monogram(name, bare) {
    const w = String(name || "?").replace(/[^A-Za-z0-9 ]/g, " ").trim().split(/\s+/);
    const t = ((w[0] || "?")[0] + (w[1] ? w[1][0] : (w[0] || "")[1] || "")).toUpperCase();
    return `<svg viewBox="0 0 24 24">${bare ? "" : `<rect x="1" y="1" width="22" height="22" rx="6" fill="var(--paper-2, #f6f9fd)"/>`}<text x="12" y="12" text-anchor="middle" dominant-baseline="central" font-size="${t.length > 1 ? 9.5 : 12}" font-weight="700" fill="var(--ink-2, #3d6487)" font-family="Inter, system-ui, sans-serif">${esc(t)}</text></svg>`;
  }
  // opt.badge: true (the house tile: a soft gradient rounded square of the logo's own colour, no frame; "square" and
  // "squircle" are the same tile) or "disc" (a matte round badge). Badge sizes snap to SIZES, ties to the smaller
  // step, so every view shows the same few sizes; opt.exact keeps the size as given.
  // Each logo's artwork is drawn at a different spot and size inside its own viewBox (Kimi sits 8% high and to the
  // right, AWS 5% low …). VB holds a square viewBox measured around the artwork itself (getBBox, centred on the
  // drawing, side = its longer edge), so every logo is optically centred and the same size in a badge or a prefix.
  // Measured once with scripts/measure_logos.py; re-run it when you add a logo. Antigravity draws blurred fills
  // through a mask, so its box is the mask's outline (getBBox would measure the blur).
  const VB = {
    amp: "-0.11 -0.00 24.00 24.00", anthropic: "0.00 -0.24 24.00 24.00", antigravity: "0.00 0.05 24.00 24.00", aws: "-0.00 1.18 24.00 24.00", azure: "0.00 -0.04 24.00 24.00",
    bedrock: "1.50 1.00 22.00 22.00", claude: "0.00 -0.00 24.00 24.00", claudecode: "0.00 0.50 24.00 24.00", cline: "0.04 0.00 24.00 24.00",
    codex: "-0.00 -0.00 24.00 24.00", cohere: "1.00 1.00 22.00 22.00", copilot: "0.05 0.05 23.95 23.95", crewai: "-0.31 -0.00 24.00 24.00",
    cursor: "0.00 0.00 24.00 24.00", deepseek: "0.00 -0.17 24.00 24.00", devin: "0.17 0.18 23.65 23.65", dify: "0.00 0.41 24.00 24.00",
    doubao: "0.14 0.00 24.00 24.00", fireworks: "0.00 -1.00 24.00 24.00", gemini: "1.00 1.00 22.00 22.00", gemma: "0.00 0.00 24.00 24.00",
    githubcopilot: "0.00 -0.00 24.00 24.00", google: "1.00 1.00 22.00 22.00", goose: "-0.00 0.00 24.00 24.00", grok: "0.00 0.02 24.00 24.00",
    groq: "2.00 2.00 20.00 20.00", huggingface: "1.00 1.00 22.00 22.00", hunyuan: "0.00 0.00 24.00 24.00", kimi: "3.00 -0.38 20.77 20.77",
    kiro: "0.00 -0.00 24.00 24.00", langchain: "0.00 -0.00 24.00 24.00", lovable: "-0.20 0.00 24.00 24.00", manus: "0.34 -0.01 24.01 24.01",
    meta: "-0.00 -0.00 24.00 24.00", microsoft: "2.00 2.00 20.00 20.00", minimax: "0.00 0.00 24.00 24.00", mistral: "0.00 -0.03 24.00 24.00",
    moonshot: "-0.00 -0.00 24.00 24.00", n8n: "0.00 -0.00 24.00 24.00", nvidia: "2.00 1.00 22.00 22.00", ollama: "1.00 1.00 22.00 22.00",
    openai: "0.00 -0.11 24.00 24.00", opencode: "2.00 2.00 20.00 20.00", openhands: "0.00 -0.82 24.00 24.00", openrouter: "0.00 0.35 24.00 24.00",
    openwebui: "0.00 0.00 24.00 24.00", perplexity: "0.00 0.00 24.00 24.00", qwen: "-0.20 0.00 24.00 24.00", replit: "0.23 0.00 24.00 24.00",
    roocode: "-0.00 0.50 24.00 24.00", stepfun: "0.00 -0.24 24.00 24.00", together: "0.00 0.67 24.05 24.05", trae: "0.00 -0.03 24.00 24.00",
    v0: "0.00 -0.00 24.00 24.00", vertexai: "-0.00 -0.00 24.00 24.00", windsurf: "0.00 0.00 24.00 24.00", xai: "1.00 1.00 22.00 22.00",
    zhipu: "-0.00 -0.00 24.00 24.00",
  };
  // Optical size: the share of a badge the logo's square takes. Measured once (scripts/measure_logos.py --optical) from
  // each logo's ink coverage and proportions, so a solid square mark (Codex, Microsoft) is drawn smaller and a thin or
  // wide one (Gemma, n8n) larger, and every badge looks equally full: about 55% of the badge on average, so the logo
  // sits in the disc with room around it; a square tile has more room, so it takes .94 of that (about 52%). Unknown
  // keys use .55. Under 24 px the share grows a little (up to ×1.14 at 14 px), so thin marks keep enough pixels.
  const OPT = {
    amp: 0.53, anthropic: 0.59, antigravity: 0.56, aws: 0.64, azure: 0.5, bedrock: 0.6, claude: 0.54, claudecode: 0.58, cline: 0.5,
    codex: 0.46, cohere: 0.47, copilot: 0.5, crewai: 0.5, cursor: 0.53, deepseek: 0.57, devin: 0.54, dify: 0.54,
    doubao: 0.53, fireworks: 0.64, gemini: 0.55, gemma: 0.64, githubcopilot: 0.59, google: 0.51, goose: 0.53,
    grok: 0.6, groq: 0.6, huggingface: 0.49, hunyuan: 0.47, kimi: 0.55, kiro: 0.46, langchain: 0.52, lovable:
    0.48, manus: 0.59, meta: 0.6, microsoft: 0.46, minimax: 0.59, mistral: 0.56, moonshot: 0.51, n8n: 0.64,
    nvidia: 0.57, ollama: 0.62, openai: 0.54, opencode: 0.52, openhands: 0.58, openrouter: 0.55, openwebui: 0.57,
    perplexity: 0.58, qwen: 0.52, replit: 0.55, roocode: 0.64, stepfun: 0.54, together: 0.51, trae: 0.56, v0:
    0.64, vertexai: 0.61, windsurf: 0.64, xai: 0.54, zhipu: 0.62,
  };
  const SIZES = [16, 20, 24, 32, 40];
  let uid = 0;
  const snap = (z) => SIZES.reduce((b, s) => (Math.abs(s - z) < Math.abs(b - z) ? s : b), SIZES[0]);
  function brandIcon(name, opt = {}) {
    const key = opt.key || match(name), ic = key && global.BRAND_ICONS && global.BRAND_ICONS[key], badge = opt.badge;
    const size = badge && !opt.exact && (opt.size || 16) >= 14 && (opt.size || 16) <= 44 ? snap(opt.size || 16) : opt.size || 16, color = (key && COLORS[key]) || NEUTRAL;
    let svg = ic ? (VB[key] ? ic.svg.replace(/viewBox="[^"]*"/, `viewBox="${VB[key]}"`) : ic.svg) : monogram(name, !!badge);
    // gradient ids are unique per copy: a url(#id) whose first copy sits in a hidden block would draw nothing
    if (/\bid="/.test(svg)) { const n = ++uid; svg = svg.replace(/\bid="([^"]+)"/g, `id="$1-b${n}"`).replace(/url\(#([^)]+)\)/g, `url(#$1-b${n})`).replace(/href="#([^"]+)"/g, `href="#$1-b${n}"`); }
    // whole-pixel sizes with an even margin, so the logo sits on the pixel grid (no half-pixel blur) in any badge
    const px = Math.round(size), share = ic ? (OPT[key] || 0.55) * (badge === "disc" ? 1 : 0.94) * (1 + 0.14 * Math.min(1, Math.max(0, (24 - px) / 10))) : 0.92;
    let inner = Math.round(px * share); if ((px - inner) % 2) inner += px * share >= inner ? 1 : -1;
    const cls = `brand-ico${ic ? "" : " mono"}${badge ? ` badge${badge === "disc" ? " disc" : ""}${px < 24 ? " sm" : ""}` : ""}`;
    return `<span class="${cls}" data-brand="${esc(key || "")}" title="${esc(name)}" style="width:${px}px;height:${px}px;--brand:${color}${badge ? `;--ib:${inner}px` : ""}">${svg}</span>`;
  }
  function brandLabel(name, role, opt = {}) {
    return `<span class="brand-label">${brandIcon(name, opt)}<b>${esc(name)}</b>${role ? `<span class="brand-role">${esc(role)}</span>` : ""}</span>`;
  }
  global.BRAND = { RULES, COLORS, NEUTRAL, VB, OPT, SIZES, match, monogram, color: (name) => COLORS[match(name)] || NEUTRAL };
  global.brandIcon = brandIcon; global.brandLabel = brandLabel;
})(window);
