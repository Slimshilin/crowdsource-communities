/* Prompt pack for image tools (ChatGPT Images, Nano Banana): assets that fit the skill's look.
   One style block per look, reused word for word across a set so every image in the set matches.

     PromptPack.compose(setId, subjectIndex, variant)   one full prompt: style block + subject + avoid list + format
     PromptPack.composeSet(setId, variant)              the opening message for a whole set (style + numbered subjects)
     PromptPack.sets, PromptPack.styles, PromptPack.tools
       a set with badge: true (avatars, role icons, data-type tiles) is already drawn by the badge family
       (Icons.badge, Icons.avatar); generate it only to replace that family on a whole site

   notes/icons-prompts.md is generated from this file (build_prompts.mjs); edit here. */
(function () {
  "use strict";
  const PAL = "Palette, light pastels only: mist blue #b7d9f4, mint #a9dccb, lilac #c9c0ef, apricot #f6cfa8, blossom pink #f7b8cf, lemon #f2dc6b, lagoon #8fd3f2, periwinkle #b6adf7. Lines and the darkest parts are a deeper shade of the same hue, never darker than #2f6fae (blue), #24806a (mint), #5a49b5 (lilac), #9a5718 (apricot), #a3337a (pink).";
  const STYLES = {
    flat: {
      name: "Flat duotone", zh: "扁平双色",
      text: "Style: a soft flat-duotone icon in a fresh, light, calm look (the Chinese xiaoqingxin style). One simple, friendly, rounded shape filled with a pale pastel tint, drawn with one smooth outline in a deeper shade of the same hue (line about 3% of the image width, round ends and round joins). Gentle rounded corners everywhere. At most one small soft highlight; at most a very faint gradient; no texture, no noise. Flat front view, no perspective, no cast shadow. The subject is centred and fills about 60% of the canvas, with even empty space around it. " + PAL,
    },
    clay: {
      name: "Soft clay 3D", zh: "柔和黏土 3D",
      text: "Style: a small, soft, matte 3D object modelled in smooth pastel clay: rounded, slightly puffy forms, no sharp edges, at most three parts. Calm diffuse light from the upper left; one very soft contact shadow directly below, tinted with the object's own colour (never grey or black). Matte, not glossy: no specular glare, no reflections, no glass. Same camera for every image in the set: three-quarter front view from slightly above. The subject is centred and fills about 60% of the canvas. " + PAL,
    },
    white: {
      name: "White clay figure", zh: "白色黏土小物",
      text: "Style: a small, soft, matte 3D figure made of white clay, like a tiny porcelain-white keepsake: rounded, slightly puffy forms, at most three parts. The figure is white and very pale cream; its shading is a light cool blue (#dbe9f7), never grey. Calm diffuse light from the upper left; no cast shadow at all, so it can sit on any coloured disc. Matte, not glossy. Same camera for every image: straight front view. The subject is centred and fills about 64% of the canvas.",
    },
    scene: {
      name: "Calm spot illustration", zh: "安静的小插画",
      text: "Style: a small, calm spot illustration in a fresh, light look (the Chinese xiaoqingxin style): flat pastel shapes with soft rounded outlines in a deeper shade of each shape's own hue, one or two objects only, lots of empty space. A single pale pastel oval under the objects instead of a ground line. Quiet and kind, a little playful, never busy. Gentle light from the upper left with soft tints instead of shadows. " + PAL,
    },
    sceneClay: {
      name: "Soft clay scene", zh: "黏土小场景",
      text: "Style: a small, calm 3D scene in matte pastel clay: one or two rounded objects on a soft pale oval, diffuse light from the upper left, very soft contact shadows tinted with each object's own colour (never grey), lots of empty space around. Quiet, kind, a little playful. Matte, not glossy. " + PAL,
    },
    wash: {
      name: "Watercolour wash", zh: "水彩晕染",
      text: "Style: an abstract, very soft watercolour wash on fine white paper, with the diffuse colours of light on water. Large soft-edged areas of colour that bleed gently into each other; faint paper grain. Extremely low contrast: the darkest part is only slightly darker than the lightest (keep every area light and airy, nothing below about 85% lightness). No shapes, no horizon, no objects, no figures. The image will sit behind text, so it must stay calm everywhere.",
    },
    mark: {
      name: "Site mark", zh: "站点标志",
      text: "Style: a simple, friendly app mark that still reads at 24 pixels. One bold rounded shape (or two at most) drawn as flat pastel fills with a single smooth line in a deeper shade of the same hue; generous rounded corners; no thin details, no gradients except a very faint one, no texture. Centred, filling about 70% of the canvas, on a transparent background (no tile, no circle behind it). " + PAL,
    },
  };
  const AVOID = "Avoid: any text, letters, numbers, labels, logos, watermarks or signatures; dark or saturated colours; black outlines; grey, brown or muddy tones; neon; glossy plastic or glass; heavy drop shadows; frames, borders or a background tile; photo-realism; extra objects. For animals: simple shapes, two small dot eyes at most, no detailed faces.";
  const BG = { transparent: "Background: transparent (PNG with alpha). If transparency is not available, use a plain, flat, pure white background #ffffff with nothing on it — no checkerboard.", white: "Background: plain paper white #ffffff.", full: "" };

  const TOOLS = [
    { id: "chatgpt", name: "ChatGPT Images (2.6)", zh: "ChatGPT 图像（2.6）",
      ratio: "Any ratio: pick it in the menu or write it in the prompt (\"square 1:1\"). API (gpt-image-2.6-sunburst / -flare): 1024×1024, 1536×1024, 1024×1536, or custom sizes in multiples of 16 between 1:3 and 3:1, up to 3840 px.",
      ratioZh: "任意比例：在菜单里选，或写进提示词（\"square 1:1\"）。API（gpt-image-2.6-sunburst / -flare）：1024×1024、1536×1024、1024×1536，或 16 的倍数、比例在 1:3 到 3:1 之间的自定义尺寸，最长边 3840 px。",
      alpha: "Ask for \"transparent background\" and it returns a PNG with alpha (API: background=transparent, output_format=png or webp). The API can also return SVG (output_format=svg), useful for site marks.",
      alphaZh: "写上 \"transparent background\" 就会给带透明通道的 PNG（API：background=transparent，output_format=png 或 webp）。API 还能直接出 SVG（output_format=svg），适合做站点标志。",
      set: "Keep one chat per set. Send the set's opening message, approve one sample, then ask for each subject with \"same style, line weight, palette, light and framing as the approved one\"." ,
      setZh: "一组图放在同一个对话里。先发这一组的开场消息，挑定一张样图，然后每个主题都说“和选定的那张保持同样的风格、线宽、配色、光线和构图”。" },
    { id: "gemini", name: "Nano Banana 3 (Gemini)", zh: "Nano Banana 3（Gemini）",
      ratio: "Presets 1:1, 2:3, 3:2, 3:4, 4:3, 4:5, 5:4, 9:16, 16:9, 21:9, 1:4, 4:1, 1:8, 8:1 (write the ratio in the prompt in the app). API: imageSize 1K / 2K / 4K / 8K.",
      ratioZh: "预设比例 1:1、2:3、3:2、3:4、4:3、4:5、5:4、9:16、16:9、21:9、1:4、4:1、1:8、8:1（在 App 里把比例写进提示词）。API：imageSize 1K / 2K / 4K / 8K。",
      alpha: "Transparent RGBA PNG through the API (background = TRANSPARENT, PNG). Not checked in the Gemini app: if the background comes back white or as a painted checkerboard, ask for a plain white background and remove it afterwards. Layered SVG through the API (task = svg_layering). Every image carries an invisible SynthID watermark.",
      alphaZh: "API 可出透明 RGBA PNG（background = TRANSPARENT，PNG）。Gemini App 里是否支持透明我没有核实：如果背景变成白色或画出来的棋盘格，就要求纯白背景，之后再去掉。API 还能出分层 SVG（task = svg_layering）。所有图片都带不可见的 SynthID 水印。",
      set: "Upload the approved sample as a reference image with every new subject, and repeat the same style block each time.",
      setZh: "每画一个新主题，都把选定的样图作为参考图一起上传，并且每次都重复同一段风格描述。" },
  ];

  const S = (name, zh, text, tone) => ({ name, zh, text, tone });
  const SETS = [
    { id: "avatars", title: "User identity avatars", zh: "用户身份头像", badge: true, variants: ["white", "flat"], rec: "white",
      purpose: "A small picture per person: it marks their comments, annotations and rows everywhere, on the identity colour they pick.",
      purposeZh: "每人一个小图：标在他们的评论、标注和表格行上，放在他们选的身份颜色上。",
      where: "Sign-in card (52 px preview, 34 px picker tiles), the user chip (28 px), comment pins and author rows (20–24 px).",
      whereZh: "登录卡片（预览 52 px，候选 34 px）、右上角用户胶囊（28 px）、评论图钉和作者行（20–24 px）。",
      ratio: "1:1", exportAs: "PNG with alpha, 512 × 512, trimmed to an even margin; ship 128 × 128 (and 256 for 2× screens).",
      exportZh: "带透明通道的 PNG，512 × 512，裁成四边留白一致；网站用 128 × 128（高清屏 256）。",
      bg: "transparent", slot: { w: 52, h: 52, round: true },
      variantNote: { white: "White figures sit on any of the 16 identity colours, so colour and picture stay independent.", flat: "Each picture has its own pastel colour; it sits on a pale disc and the identity colour then only tints the disc and the person's marks." },
      variantNoteZh: { white: "白色小物可以放在 16 种身份颜色中的任何一种上，颜色和图案仍是两个独立的选择（和现在一样）。", flat: "每个图案自带一种粉彩色，放在浅色圆盘上；身份颜色只用来给圆盘和这个人的标记上色。" },
      subjects: [
        S("leaf", "叶子", "a single rounded leaf with a gently curved midrib, tilted slightly"),
        S("flower", "花", "a simple five-petal flower with a round centre"),
        S("sprout", "嫩芽", "a small sprout with two round leaves rising from a short stem"),
        S("star", "星星", "a plump five-pointed star with rounded points"),
        S("sparkle", "闪光", "a soft four-pointed sparkle with a tiny second sparkle beside it"),
        S("moon", "月亮", "a smooth crescent moon"),
        S("sun", "太阳", "a round sun with short, rounded rays"),
        S("cloud", "云", "a fluffy rounded cloud made of three soft bumps"),
        S("wave", "海浪", "one gentle curling wave"),
        S("mountain", "山", "two soft rounded mountain peaks, the front one smaller"),
        S("heart", "心", "a plump rounded heart"),
        S("cat", "猫", "a round cat face with two small ears and two dot eyes"),
        S("paw", "爪印", "a paw print: one round pad and four small toe pads"),
        S("fish", "鱼", "a small round fish with a soft tail fin, facing left"),
        S("bird", "小鸟", "a small round bird sitting, seen from the side, one dot eye"),
        S("feather", "羽毛", "a single soft feather, gently curved"),
        S("music", "音符", "a pair of joined music notes with round heads"),
        S("coffee", "咖啡", "a small round cup on a saucer with a wisp of steam"),
        S("book", "书", "an open book with gently curved pages"),
        S("rocket", "火箭", "a small rounded rocket pointing up and to the right, with one round window"),
        S("bolt", "闪电", "a rounded lightning bolt"),
        S("gem", "宝石", "a faceted gem with softened edges"),
        S("planet", "星球", "a small round planet with one tilted ring"),
        S("umbrella", "伞", "an open umbrella with a curved handle"),
      ] },
    { id: "roles", title: "Role icons", zh: "角色图标", badge: true, variants: ["flat", "clay"], rec: "flat",
      purpose: "Who did what in a run or a review: each role gets one picture that says its job at a glance.",
      purposeZh: "在一次运行或评审里谁做了什么：每个角色一个图案，一眼看出它的职责。",
      where: "Role chips (16–20 px, use the line icons there), role tiles and legends in flow views and the review workspace (40–64 px), page headers.",
      whereZh: "角色标签（16–20 px，这里用线条图标）、流程视图和评审工作区里的角色方块与图例（40–64 px）、页面标题。",
      ratio: "1:1", exportAs: "PNG with alpha, 512 × 512; ship 128 and 256.", exportZh: "带透明通道的 PNG，512 × 512；网站用 128 和 256。", bg: "transparent", slot: { w: 56, h: 56 },
      variantNote: { flat: "Matches the line icons used beside text; reads best at 40 px.", clay: "Friendlier and more 有质感 at 56 px and up; too soft for small sizes." },
      variantNoteZh: { flat: "和文字旁的线条图标一致；40 px 时最清楚。", clay: "在 56 px 以上更亲切、更有质感；太小时会糊。" },
      subjects: [
        S("solver", "Solver", "a puzzle piece being slotted into place, in lilac", "iris"),
        S("grader", "Grader", "a clipboard with a big check mark and a short horizontal score bar, in lagoon blue", "lagoon"),
        S("reviewer", "Reviewer", "a magnifying glass resting over a page with a few lines, in mist blue", "accent"),
        S("checker", "Checker", "a short list of three lines, each with a small tick, in periwinkle", "iris"),
        S("human", "人工标注员", "a hand holding a pen that underlines one line on a small card, in apricot", "apricot"),
        S("orchestrator", "Orchestrator", "a small round hub connected by curved lines to three smaller nodes, in blossom pink", "pink"),
        S("tool", "工具", "a single rounded wrench, in lemon", "lemon"),
        S("model", "模型", "a friendly rounded robot head with two dot eyes and a short antenna, in mint", "mint"),
        S("judge", "Judge", "a balance scale with two round pans, level, in lilac", "iris"),
      ] },
    { id: "datatypes", title: "Data-type tiles", zh: "数据类型方块", badge: true, variants: ["flat", "clay"], rec: "flat",
      purpose: "One tile per kind of data on \"Pick a view by your data\": the picture says the shape of the data, not a chart type.",
      purposeZh: "“按数据选视图”页面上每种数据一个方块：图案说明数据的形状，而不是某种图表。",
      where: "Data-type picker cards (64–96 px), empty data views, the start page.", whereZh: "数据类型选择卡片（64–96 px）、空的数据视图、起始页。",
      ratio: "1:1", exportAs: "PNG with alpha, 512 × 512; ship 192 (2× of 96).", exportZh: "带透明通道的 PNG，512 × 512；网站用 192（96 的两倍）。", bg: "transparent", slot: { w: 72, h: 72 },
      variantNote: { flat: "Calm and exact; the shapes stay readable as diagrams.", clay: "Warmer; the little objects feel touchable but the diagram shapes blur." },
      variantNoteZh: { flat: "安静、准确；形状像示意图一样清楚。", clay: "更温暖；小物件有触感，但示意图的形状会变模糊。" },
      subjects: [
        S("table", "表格", "a small card with a header row and three rows of rounded cells", "accent"),
        S("matrix", "矩阵", "a three-by-three grid of rounded square tiles in a few different pastel tints", "iris"),
        S("timeline", "时间线", "a horizontal rounded track with three round markers and small cards above two of them", "lagoon"),
        S("tree", "树", "one round root node branching down into two, then four, small round nodes joined by soft curved lines", "mint"),
        S("network", "网络", "five round nodes of different sizes joined by soft curved links", "pink"),
        S("nebula", "星云", "a soft round cloud of small glowing dots gathered around a brighter centre", "iris"),
        S("document", "文档", "a page with a folded corner and four soft text lines", "accent"),
        S("code", "代码", "a small rounded window with two chevrons facing each other and two short lines", "lagoon"),
        S("image", "图片", "a small rounded picture card showing two hills and a round sun", "apricot"),
        S("audio", "音频", "a row of seven rounded vertical bars of different heights, like a sound wave", "pink"),
      ] },
    { id: "scenes", title: "Empty states and loading", zh: "空状态与加载", variants: ["scene", "sceneClay"], rec: "scene",
      purpose: "A quiet picture where there is nothing to show yet, so the block looks cared for and says what to do next (the words stay in the page, not in the picture).",
      purposeZh: "还没有内容时的一张安静小图，让这一块显得被用心照顾，并提示下一步（文字留在页面上，不画进图里）。",
      where: "Empty panels, no search results, nothing selected, first visit, offline, loading (240–320 px wide).",
      whereZh: "空面板、无搜索结果、未选择、首次访问、离线、加载中（宽 240–320 px）。",
      ratio: "4:3", exportAs: "PNG with alpha, 1200 × 900; ship 640 × 480 WebP.", exportZh: "带透明通道的 PNG，1200 × 900；网站用 640 × 480 的 WebP。", bg: "transparent", slot: { w: 240, h: 180 },
      variantNote: { scene: "Matches the flat icons; light enough to sit in any panel.", sceneClay: "Softer and warmer; use it if the role and avatar sets go clay too." },
      variantNoteZh: { scene: "和扁平图标一致；够轻，放在任何面板里都合适。", sceneClay: "更柔和温暖；如果角色和头像也选了黏土风格，就用这一套。" },
      subjects: [
        S("no-results", "没有结果", "a small magnifying glass resting on a soft cloud, a tiny sparkle beside it"),
        S("nothing-selected", "未选择", "a rounded pointer hovering above three blank rounded cards laid side by side"),
        S("all-done", "全部完成", "a big soft check mark in a rounded badge, resting on a neat stack of cards"),
        S("loading", "加载中", "a soft ring of dots turning slowly, like a calm spinner, above a small cloud"),
        S("first-visit", "首次访问", "a sprout in a small round pot, with a little sun above"),
        S("offline", "离线", "a sleepy cloud with a small unplugged cable hanging below it"),
        S("error", "出错了", "a round badge with a small exclamation mark beside a stack of rounded blocks, the top one gently tipped off, calm, not alarming"),
        S("empty-inbox", "收件箱为空", "an open folder, empty, with a single feather resting in it"),
      ] },
    { id: "backgrounds", title: "Decorative backgrounds", zh: "装饰背景", variants: ["wash"], rec: "wash",
      purpose: "Very light washes behind the page or a hero block, one per theme, so a theme has its own air without changing any meaning.",
      purposeZh: "放在页面或首屏区块后面的极淡底图，每个主题一张，让主题有自己的气息，但不改变任何含义。",
      where: "Behind the page header or the start page, at 30–60% opacity under the panels; never under data. Light mode only: dark mode keeps its plain navy (or the same image at 10% or less).", whereZh: "放在页头或起始页后面，在面板之下，透明度 30–60%；从不放在数据下面。只用于浅色模式：深色模式保持纯净的藏青色（或把同一张图降到 10% 以下）。",
      ratio: "16:9", exportAs: "2560 × 1440 (Nano Banana 2K, or ChatGPT custom 2560×1440); ship WebP at quality ~78, ≤ 250 KB. Tileable textures: 1024 × 1024.",
      exportZh: "2560 × 1440（Nano Banana 2K，或 ChatGPT 自定义 2560×1440）；网站用 WebP，质量约 78，≤ 250 KB。可平铺纹理：1024 × 1024。", bg: "full", slot: { w: 320, h: 180 },
      variantNote: { wash: "One style; the colours change per theme." }, variantNoteZh: { wash: "同一种风格，颜色随主题变化。" },
      subjects: [
        S("sky", "天空（默认）", "colours: pale mist blue #e3f0fb and sky #b7d9f4 with a breath of white, like morning light on water", "accent"),
        S("lagoon", "泻湖", "colours: pale lagoon teal #dff3f5 and #ade3ea with soft white, like shallow clear water", "lagoon"),
        S("periwinkle", "长春花", "colours: pale periwinkle #e6e9fb and #c1c8f4 with soft white", "iris"),
        S("lavender", "薰衣草", "colours: pale lavender #f0e8fb and #d8c4f4 with soft white", "iris"),
        S("blossom pink", "花瓣粉", "colours: pale pink #fbe7f0 and #f3c2d8 with soft white, like petals in light", "pink"),
        S("peach", "蜜桃", "colours: pale peach #fdeadb and #f8cfae with soft white", "apricot"),
        S("water garden", "水园", "a water-garden impression: pale lilac #ecebf8, soft lily-pad mint and sky blue dabs, very faint, no flowers drawn, only colour", "iris"),
        S("sunrise", "日出", "a dawn gradient, vertical: pale sky blue at the top, a thin soft blush band in the middle, a warm pale peach-orange glow near the bottom; very subtle, smooth, no sun drawn", "apricot"),
        S("haze", "雾蓝", "colours: quiet misty blue #e6eef6 and #c6d7e8, like fog over a lake at dawn; keep a clear blue hue throughout", "accent"),
        S("ivory-paper", "米白纸张", "make it a tileable paper texture instead of a wash (its edges match when repeated): warm ivory book paper #fbf3e4 with very fine fibres and a hint of pale orange, perfectly even, no stains, no edges, no vignette; square 1:1", "apricot"),
      ] },
    { id: "marks", title: "Site marks", zh: "站点标志", variants: ["mark", "clay"], rec: "mark",
      purpose: "A small mark for a site's rail header and browser tab, drawn from what the site shows (SKILL §3), for your own sites only.",
      purposeZh: "站点侧栏顶部和浏览器标签页用的小标志，从网站内容本身取材（SKILL §3），只用于你自己的网站。",
      where: "Rail header (24–32 px), favicon (32 px, 16 px), share card (180–512 px).", whereZh: "侧栏顶部（24–32 px）、网站图标（32 px、16 px）、分享卡片（180–512 px）。",
      ratio: "1:1", exportAs: "SVG if you can (ChatGPT API output_format=svg, or Nano Banana 3 svg_layering), else a 1024 PNG traced to SVG; check it at 16 and 24 px.",
      exportZh: "能出 SVG 就用 SVG（ChatGPT API output_format=svg，或 Nano Banana 3 svg_layering），否则用 1024 的 PNG 再描成 SVG；在 16 和 24 px 下检查。", bg: "transparent", slot: { w: 32, h: 32 },
      variantNote: { mark: "Reads at 16–28 px; matches the rail icons.", clay: "For the share card and app icon only; too soft at favicon size." },
      variantNoteZh: { mark: "16–28 px 下清楚；和侧栏图标一致。", clay: "只用于分享卡片和应用图标；网站图标尺寸下太软。" },
      subjects: [
        S("review-dashboard", "评审看板", "a two-by-two grid of rounded tiles, one tile a little brighter than the others", "accent"),
        S("annotation-tool", "标注工具", "a rounded speech bubble with a short pen stroke underlining inside it", "apricot"),
        S("report", "报告", "a page with a folded corner and a small rising bar chart of three bars", "lagoon"),
        S("leaderboard", "排行榜", "three rounded podium steps of different heights with a small star above the tallest", "iris"),
        S("lineage", "谱系图", "branching lines: one round dot splitting into two, one of them splitting again", "mint"),
        S("trajectory-replay", "Trajectory 回放", "a gently winding path of four dots ending in a small rounded play triangle", "pink"),
      ] },
  ];

  const FORMAT = (set) => `Format: ${set.ratio === "1:1" ? "square, aspect ratio 1:1" : `aspect ratio ${set.ratio}`}.`;
  function compose(setId, i, variant) {
    const set = SETS.find((s) => s.id === setId), sub = set.subjects[i], v = variant || set.rec;
    return [STYLES[v].text, `Subject: ${sub.text}.`, AVOID, BG[set.bg], FORMAT(set)].filter(Boolean).join("\n\n");
  }
  function composeSet(setId, variant) {
    const set = SETS.find((s) => s.id === setId), v = variant || set.rec;
    return [`I am making a matching set of ${set.subjects.length} images: ${set.title.toLowerCase()} for a light, calm data-review website. Every image must share exactly this style:`,
      STYLES[v].text, AVOID, BG[set.bg], FORMAT(set),
      `Start with number 1 only. When I approve it, make the others one at a time in the same style, line weight, palette, light and framing:`,
      set.subjects.map((s, k) => `${k + 1}. ${s.name}: ${s.text}`).join("\n")].filter(Boolean).join("\n\n");
  }
  window.PromptPack = { styles: STYLES, avoid: AVOID, sets: SETS, tools: TOOLS, compose, composeSet, bg: BG };
})();
