/* Data shapes: what kind of data you have decides which views fit it.

     DataShapes.describe(data)            → { shape, roles, stats, why }   infers the shape and measures the data
     DataShapes.validate(data, shapeId?)  → { ok, shape, errors: [{ en, zh }], warnings: [{ en, zh }] }
     DataShapes.recommend(data, ctx?)     → [{ view, ok, score, why: { en, zh }, best }]   best first
     DataShapes.get(id), DataShapes.list  → the catalogue (names, example, definition, JSON example, ranked views)

   The data envelope (NOTES/dataviews-shapes.md has the long form):
     { shape?, title?, rows: [...], roles: { series: "model", category: "bench", value: "pass" }, measure?: { label, zh,
       format, domain, better }, order?: { role: [values] }, ordered?: ["category"], nodes?, edges?, lanes?, relations?,
       events?, docs?, claims? }
   ctx for recommend: { W, H } (block size in px) and question ("compare" | "trend" | "distribution" | "composition" |
   "relationship" | "rank" | "find" | "profile" | "flow" | "read"). Plain browser JS, no dependencies. */
(function (global) {
  "use strict";
  const T = (en, zh) => ({ en, zh });
  const uniq = (a) => [...new Set(a)];
  const isNum = (v) => typeof v === "number" && Number.isFinite(v);
  const isEmpty = (v) => v == null || v === "" || (typeof v === "number" && Number.isNaN(v));
  const CJK = /[\u3400-\u9fff\uf900-\ufaff]/;
  const acc = (f) => (typeof f === "function" ? f : (d) => (d == null ? undefined : d[f]));

  /* ------------------------------------------------------------------ tiny glyphs for the shape list (16 × 16) */
  const G = (body) => `<svg viewBox="0 0 16 16" aria-hidden="true">${body}</svg>`;
  const r = (x, y, w, h, c = "a", rx = 1.2) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" class="g${c}"/>`;
  const ci = (x, y, rr = 1.6, c = "a") => `<circle cx="${x}" cy="${y}" r="${rr}" class="g${c}"/>`;
  const ln = (d, c = "a") => `<path d="${d}" class="l${c}"/>`;
  const GLYPH = {
    values: G(r(1.5, 9, 2.4, 5) + r(4.6, 5, 2.4, 9) + r(7.7, 2.5, 2.4, 11.5) + r(10.8, 6.5, 2.4, 7.5) + r(13.6, 11, 1.4, 3, "b", .6)),
    byCategory: G(r(1.5, 2, 11, 2.6) + r(1.5, 6.7, 8, 2.6) + r(1.5, 11.4, 5, 2.6)),
    partWhole: G(r(1.5, 6, 6, 4, "a", 1.4) + r(8, 6, 4, 4, "b", 0) + r(12.5, 6, 2, 4, "c", 1)),
    ranked: G(r(4, 2, 10.5, 2.4) + r(4, 6.8, 8, 2.4) + r(4, 11.6, 5, 2.4) + ci(1.8, 3.2, .9, "c") + ci(1.8, 8, .9, "c") + ci(1.8, 12.8, .9, "c")),
    wide: G(r(1.5, 2, 13, 2.6, "b") + r(1.5, 6.7, 13, 2.6, "a") + r(1.5, 11.4, 13, 2.6, "a")),
    contingency: G(r(1.5, 1.5, 4, 4, "a", .8) + r(6, 1.5, 4, 4, "b", .8) + r(10.5, 1.5, 4, 4, "c", .8) + r(1.5, 6, 4, 4, "c", .8) + r(6, 6, 4, 4, "a", .8) + r(10.5, 6, 4, 4, "b", .8) + r(1.5, 10.5, 4, 4, "b", .8) + r(6, 10.5, 4, 4, "c", .8) + r(10.5, 10.5, 4, 4, "a", .8)),
    pairwise: G(r(1.5, 1.5, 4, 4, "a", .8) + r(6, 6, 4, 4, "a", .8) + r(10.5, 10.5, 4, 4, "a", .8) + r(6, 1.5, 4, 4, "c", .8) + r(10.5, 1.5, 4, 4, "c", .8) + r(10.5, 6, 4, 4, "c", .8)),
    timeSeries: G(ln("M1.5 12 C4 10 5 7 7.5 8 S11 4 14.5 3") + ln("M1.5 14 C4 13 6 12 8 12.5 S12 10 14.5 9", "b")),
    seriesByCategory: G(r(1.5, 6, 2, 8) + r(3.8, 9, 2, 5, "b") + r(7, 3, 2, 11) + r(9.3, 7, 2, 7, "b") + r(12.5, 5, 2, 9) + r(14.8, 10, .7, 4, "b", .35)),
    cube: G(r(1.5, 1.5, 3.4, 3.4, "a", 1) + ci(7.8, 3.2, 1.8, "b") + r(11.1, 1.5, 3.4, 3.4, "c", 1) + ci(3.2, 7.8, 1.8, "c") + r(6.1, 6.1, 3.4, 3.4, "a", 1) + ci(12.8, 7.8, 1.8, "a") + r(1.5, 11.1, 3.4, 3.4, "b", 1) + ci(7.8, 12.8, 1.8, "a") + r(11.1, 11.1, 3.4, 3.4, "b", 1)),
    multivariate: G(ln("M2 2v12M6 2v12M10 2v12M14 2v12", "c") + ln("M2 5 L6 9 L10 4 L14 11") + ln("M2 11 L6 6 L10 12 L14 5", "b")),
    distribution: G(ln("M3 3v10M13 4v9", "c") + r(1, 5.5, 4, 5, "a", 1.2) + r(11, 6, 4, 4, "b", 1.2) + ln("M1 8h4M11 7.5h4", "d")),
    paired: G(ci(3, 4, 1.7, "b") + ci(12, 4, 1.7) + ln("M4.6 4h5.8", "c") + ci(5, 11, 1.7, "b") + ci(9, 11, 1.7) + ln("M6.6 11h0.8", "c")),
    sets: G(`<circle cx="6" cy="8" r="4.6" class="ga" style="opacity:.75"/><circle cx="10" cy="8" r="4.6" class="gb" style="opacity:.75"/>`),
    hierarchy: G(r(5.5, 1.5, 5, 3, "a", 1) + r(1.5, 11.5, 4, 3, "b", 1) + r(10.5, 11.5, 4, 3, "c", 1) + ln("M8 4.5 C8 8 3.5 8 3.5 11.5M8 4.5 C8 8 12.5 8 12.5 11.5", "c")),
    flow: G(r(1.5, 2, 2.4, 5, "a", .8) + r(1.5, 9, 2.4, 5, "b", .8) + r(12.1, 4, 2.4, 8, "c", .8) + `<path d="M3.9 3 C8 3 8 5 12.1 5 L12.1 8 C8 8 8 6.5 3.9 6.5Z" class="ga" style="opacity:.55"/><path d="M3.9 9.5 C8 9.5 8 8.5 12.1 8.5 L12.1 11.5 C8 11.5 8 13.5 3.9 13.5Z" class="gb" style="opacity:.55"/>`),
    network: G(ln("M3.5 4 L12 3.5 L8 12 Z M3.5 4 L8 12", "c") + ci(3.5, 4, 2) + ci(12, 3.5, 2, "b") + ci(8, 12, 2, "c")),
    orderedRelations: G(ln("M1 5.5h14M1 10.5h14", "e") + r(1.5, 2.5, 4, 3, "a", 1) + r(6.5, 7.5, 4, 3, "b", 1) + r(11, 2.5, 3.5, 3, "c", 1) + ln("M5.5 4 C7 4 6 9 6.5 9M10.5 9 C12 9 11 5.5 12.5 5.5", "c")),
    events: G(r(1.5, 2, 6, 2.6, "a", 1.2) + r(5, 6.7, 8, 2.6, "b", 1.2) + r(9, 11.4, 5.5, 2.6, "c", 1.2)),
    textRecords: G(r(1.5, 1.5, 13, 5.5, "b", 1.8) + r(1.5, 9, 13, 5.5, "b", 1.8) + ln("M3.5 3.6h6M3.5 5.2h8M3.5 11h5M3.5 12.6h7.5", "d")),
    citedDocs: G(r(1.5, 1.5, 6, 13, "b", 1.5) + ln("M3 4h3M3 6h3M3 8h2", "d") + r(9, 5.5, 5.5, 3, "a", 1.5) + ln("M7.5 7 C8 7 8 7 9 7", "c")),
    geo: G(r(1.5, 1.5, 4, 4, "a", 1) + r(6, 1.5, 4, 4, "b", 1) + r(6, 6, 4, 4, "a", 1) + r(10.5, 6, 4, 4, "c", 1) + r(1.5, 10.5, 4, 4, "c", 1) + r(10.5, 10.5, 4, 4, "b", 1)),
  };

  /* ------------------------------------------------------------------ fit helpers
     fit(s, ctx) returns { ok, score 0–1, why }: why says why it fits (ok) or why not (not ok). */
  const yes = (score, en, zh) => ({ ok: true, score, why: T(en, zh) });
  const no = (en, zh) => ({ ok: false, score: 0, why: T(en, zh) });
  const wOf = (c) => (c && c.W) || 760, hOf = (c) => (c && c.H) || 420;
  const q = (c, ...qs) => (c && c.question && qs.includes(c.question) ? 0.12 : 0);
  // views drawn by other templates rank by those templates' own fits() when they are loaded
  const W = typeof window !== "undefined" ? window : {};
  const whyOf = (w) => (typeof w === "string" ? [w, w] : Array.isArray(w) ? [w[0], w[1] || w[0]] : [w && w.en, (w && (w.zh || w.en)) || ""]);
  const tplFit = (r, score) => { if (!r) return null; const [en, zh] = whyOf(r.why); return r.ok ? yes(score, en, zh) : no(en, zh); };
  const needCI = (s) => s.hasCI ? null : no("Needs an interval per value (roles lo and hi).", "每个值需要一个区间（角色 lo 和 hi）。");

  /* ------------------------------------------------------------------ the catalogue */
  const SHAPES = [
    { id: "values", name: T("One measure over items", "一组数值"), ex: T("reward of 400 runs", "400 次运行的 Reward"),
      def: T("A list of numbers, one per item, with no grouping: the question is how they spread.", "每个条目一个数，不分组：要看的是它们怎么分布。"),
      roles: { req: ["value"], opt: ["item", "label"] }, questions: ["distribution", "find"],
      json: { rows: [{ run: "r-001", reward: 0.72 }, { run: "r-002", reward: 0.41 }, "…"], roles: { item: "run", value: "reward" } },
      views: [
        { v: "roc", fit: (s) => !s.hasLabel ? no("Needs a true / false label per item (role label).", "每个条目需要一个真 / 假标签（角色 label）。") : yes(0.99, "Scores with true labels: ROC and precision–recall show how well the score separates them.", "带真实标签的分数：ROC 和精确率–召回率显示分数区分得有多好。") },
        { v: "histogram", fit: (s, c) => s.nI < 20 ? no("Under 20 values: most bins would be empty. Show every dot.", "少于 20 个值：大部分分箱是空的。直接画出每个点。") : yes(s.nI >= 30 ? 0.92 : 0.6, "Many values: bins show the shape, gaps and long tails.", "数值多：分箱能看出形状、空档和长尾。") },
        { v: "strip", fit: (s) => s.nI > 3000 ? no("Over 3,000 dots merge into a band; use the histogram.", "超过 3,000 个点会糊成一条带；改用直方图。") : yes(s.nI <= 300 ? 0.95 : 0.5, s.nI <= 300 ? "Every item is a dot you can hover and open." : "Dots start to overlap; they are made smaller and translucent.", s.nI <= 300 ? "每个条目是一个点，可以悬停、点开。" : "点开始重叠；点会变小、变半透明。") },
        { v: "boxplot", fit: (s) => s.nI < 5 ? no("Fewer than 5 values: a box would be made up; list them.", "少于 5 个值：画箱体是编出来的；直接列出。") : yes(0.6, "The median and the middle half at a glance.", "一眼看到中位数和中间一半。") },
        { v: "ecdf", fit: (s, c) => s.nI < 10 ? no("Too few values for a smooth curve.", "数值太少，曲线不成形。") : yes(0.48 + q(c, "find") * 3, "Reads thresholds: what share is below 0.5?", "读阈值：低于 0.5 的占多少？") },
        { v: "nebula", fit: (s) => s.nI < 40 ? no(`${s.nI} items: a list or an item matrix shows each one better.`, `${s.nI} 个条目：列表或条目矩阵能更好地显示每一个。`) : s.nI > 60000 ? no("Over 60,000 items: aggregate first (counts per group, a hexbin).", "超过 60,000 个条目：先汇总（按组计数、六边形分箱）。") : s.nI > 1500 ? yes(0.99, "Too many items to count one by one: one star each, the overall structure shows.", "条目太多，一个个数不过来：每个一颗星，整体结构一目了然。") : yes(s.nI > 300 ? 0.55 : 0.3, "One star per item; the item matrix keeps every item countable at this size.", "每个条目一颗星；这个规模下条目矩阵能让每个都数得清。") },
        { v: "table", fit: () => yes(0.2, "Exact values, sortable.", "精确数值，可排序。") },
      ],
      avoid: [T("A line chart: items have no order, so a line invents a trend.", "折线图：条目没有先后顺序，连线会造出一个并不存在的趋势。"), T("A pie: there are no parts of a whole.", "饼图：这里没有“整体的组成部分”。")] },

    { id: "byCategory", name: T("One measure by category", "按类别的一个数"), ex: T("tasks per domain", "每个领域的任务数"),
      def: T("One number for each category. The reader compares them or looks for the largest.", "每个类别一个数。读者要比较大小或找最大的。"),
      roles: { req: ["category", "value"], opt: ["lo", "hi", "n"] }, questions: ["compare", "rank", "composition"],
      json: { rows: [{ domain: "Coding", tasks: 48 }, { domain: "Writing", tasks: 31 }, "…"], roles: { category: "domain", value: "tasks" } },
      views: [
        { v: "interval", fit: (s) => needCI(s) || yes(0.97, "Each value with its interval: whether two categories really differ shows at a glance.", "每个值带区间：两个类别是否真的不同，一眼可见。") },
        { v: "manyWay", fit: (s, c) => s.nC < 3 || s.nC > 30 ? no("Compare with a baseline works for 3–30 categories.", "以一个基准比较适合 3–30 个类别。") : yes(0.42 + q(c, "compare"), "Pick one category as the baseline; the others show as signed differences.", "选一个类别作基准，其余显示为带正负号的差。") },
        { v: "nebula", fit: (s) => s.valueType !== "count" ? no("Only for counts: one star per counted item.", "只适合计数：每个被计数的条目一颗星。") : s.total < 40 ? no("Under 40 items in all.", "总数不到 40 个。") : yes(s.total > 1500 ? 0.8 : 0.4, "One star per counted item, grouped by category.", "每个被计数的条目一颗星，按类别成团。") },
        { v: "bar", fit: (s, c) => s.nC > 60 ? no("Over 60 bars: show the top 20 and a table.", "超过 60 根柱：显示前 20 名，其余放表格。") : yes(s.nC <= 25 ? 0.95 : 0.6, s.labelMax > 10 || s.nC > 8 ? "Sorted horizontal bars: long labels read on the left, lengths compare exactly." : "A bar chart compares lengths exactly.", s.labelMax > 10 || s.nC > 8 ? "排序后的横向条形：长标签放左边，长度比较精确。" : "排序后的条形能精确比较长度。") },
        { v: "lollipop", fit: (s) => yes(s.nC > 15 ? 0.8 : 0.55, "Lighter than bars when there are many categories.", "类别多时比条形更轻。") },
        { v: "dot1", fit: (s) => yes(s.negatives || s.zeroFar ? 0.7 : 0.45, "Values far from zero: a dot doesn't need a baseline.", "数值离 0 很远时：点不需要从 0 画起。") },
        { v: "itemMatrix", fit: (s) => s.valueType !== "count" ? no("Only for counts: each cell is one item.", "只适合计数：每个格子是一个条目。") : s.total > 3000 ? no("Over 3,000 items: cells get too small to count.", "超过 3,000 个：格子太小，数不清。") : yes(0.6, "Each cell is one item: the total reads as area.", "每个格子是一个条目：总数读成面积。") },
        { v: "table", fit: () => yes(0.25, "Exact values.", "精确数值。") },
      ],
      avoid: [T("A pie with more than 5 slices: angles are hard to compare.", "超过 5 块的饼图：角度很难比较。"), T("Radar: there is only one series and the categories have no circular order.", "雷达图：只有一组数据，类别之间也没有环形的顺序。")] },

    { id: "partWhole", name: T("Part of a whole", "整体的组成"), ex: T("verdict shares of 1,200 items", "1,200 个条目的结论占比"),
      def: T("Counts or amounts that add up to a meaningful total.", "能加成一个有意义总数的计数或数量。"),
      roles: { req: ["category", "value"], opt: [] }, questions: ["composition", "compare"],
      json: { rows: [{ verdict: "Accept", n: 742 }, { verdict: "Revise", n: 301 }, { verdict: "Reject", n: 157 }], roles: { category: "verdict", value: "n" } },
      views: [
        { v: "stack100", fit: (s) => s.nC > 10 ? no("Over 10 parts: the thin ones vanish; use bars.", "超过 10 个部分：细的会看不见；改用条形。") : yes(0.9, "One bar split into parts: shares read left to right.", "一根条分成几段：占比从左往右读。") },
        { v: "donut", fit: (s) => s.nC > 5 ? no("More than 5 parts: angles are hard to compare.", "超过 5 个部分：角度很难比较。") : yes(0.75, "Few parts and a total in the middle.", "部分少，中间放总数。") },
        { v: "itemMatrix", fit: (s) => s.total > 3000 ? no("Over 3,000 items: cells get too small to count.", "超过 3,000 个：格子太小，数不清。") : yes(0.7, "Every item is a cell, so shares are countable.", "每个条目一个格子，占比数得出来。") },
        { v: "bar", fit: () => yes(0.55, "Exact comparison between parts.", "各部分之间精确比较。") },
        { v: "table", fit: () => yes(0.2, "Counts and shares.", "数量和占比。") },
      ],
      avoid: [T("3-D pies or exploded slices.", "3D 饼图或拉开的扇形。"), T("A donut for values that don't add up to a whole (scores).", "加不成整体的数值（比如分数）用环形图。")] },

    { id: "ranked", name: T("Ranked list", "排名"), ex: T("top issue types by count", "按数量排的问题类型"),
      def: T("Items ordered by one value; the rank itself is what the reader wants.", "按一个数值排好序的条目；读者关心的就是名次。"),
      roles: { req: ["item", "value"], opt: ["group", "lo", "hi", "n"] }, questions: ["rank", "find"],
      json: { rows: [{ issue: "Grader accepts a wrong answer", n: 41 }, "…"], roles: { item: "issue", value: "n" } },
      views: [
        { v: "leaderboard", fit: (s) => !(s.valueType === "share" || s.hasCI) ? no("A leaderboard ranks entrants by a score; these are counts, so a bar chart reads better.", "排行榜按分数给参赛者排名；这里是计数，用条形图更好。") : tplFit(W.Leaderboard && W.Leaderboard.fits("table", s), 0.97) || yes(0.97, "Rank, score with its interval, ties shown as ties.", "名次、带区间的分数，并列就显示并列。") },
        { v: "interval", fit: (s) => needCI(s) || yes(0.8, "Scores with their intervals, in rank order.", "按名次排列的分数及其区间。") },
        { v: "manyWay", fit: (s) => s.nI < 3 || s.nI > 30 ? no("Compare with one entry works for 3–30 entries.", "与其中一项比较适合 3–30 项。") : yes(0.4, "Compare every entry with one of them.", "每一项都和其中一项比较。") },
        { v: "bar", fit: (s) => yes(s.nI <= 30 ? 0.95 : 0.6, "A bar chart with the name on the left and the value at the end.", "条形图：名称在左，数值标在末端。") },
        { v: "lollipop", fit: (s) => yes(s.nI > 15 ? 0.75 : 0.5, "Many rows: a thin stem and a dot stay calm.", "行多时：细杆加圆点更清爽。") },
        { v: "table", fit: (s) => yes(s.nI > 30 ? 0.7 : 0.3, "Long lists: rank, name and value, with search.", "长列表：名次、名称、数值，可以搜索。") },
      ],
      avoid: [T("Unsorted bars: the reader has to rank them in their head.", "不排序的条形：读者得自己在脑子里排。")] },

    { id: "wide", name: T("Items × attributes", "条目 × 属性（宽表）"), ex: T("one row per task, 8 mixed fields", "每个任务一行，8 个不同类型的字段"),
      def: T("A record per item with several fields of mixed types (text, categories, numbers).", "每个条目一条记录，字段类型混合（文字、类别、数字）。"),
      roles: { req: ["item"], opt: ["fields"] }, questions: ["find", "compare"],
      json: { rows: [{ id: "task_014", domain: "Coding", difficulty: 3, score: 0.62, verdict: "Revise", note: "Grader skips the empty case" }, "…"], roles: { item: "id" } },
      views: [
        { v: "table", fit: () => yes(0.95, "The one view that shows every field: sort, filter, open a row.", "唯一能显示所有字段的视图：排序、筛选、打开一行。") },
        { v: "cards", fit: (s) => s.nI > 400 ? no("Over 400 cards is a wall; use the table.", "超过 400 张卡片就成了一堵墙；改用表格。") : yes(s.text !== "none" ? 0.7 : 0.4, "Records with a title and text read better as cards.", "有标题和文字的记录，做成卡片更好读。") },
        { v: "itemMatrix", fit: (s) => yes(0.6, "Every item as a cell, grouped by a category, coloured by one field at a time.", "每个条目一个格子，按类别分组，每次按一个字段着色。") },
        { v: "nebula", fit: (s) => s.nI < 40 ? no(`${s.nI} items: a list or an item matrix shows each one better.`, `${s.nI} 个条目：列表或条目矩阵能更好地显示每一个。`) : s.nI > 60000 ? no("Over 60,000 items: aggregate first (counts per group, a hexbin).", "超过 60,000 个条目：先汇总（按组计数、六边形分箱）。") : s.nI > 1500 ? yes(0.99, "Too many items to count one by one: one star each, the overall structure shows.", "条目太多，一个个数不过来：每个一颗星，整体结构一目了然。") : yes(s.nI > 300 ? 0.58 : 0.3, "One star per item; the item matrix keeps every item countable at this size.", "每个条目一颗星；这个规模下条目矩阵能让每个都数得清。") },
      ],
      avoid: [T("One chart per column: nobody reads fifteen charts; use a table with coloured cells.", "每列一张图：没人会看十五张图；用带颜色格子的表格。")] },

    { id: "contingency", name: T("Category × category counts", "类别 × 类别计数"), ex: T("verdict × domain", "结论 × 领域"),
      def: T("How many items fall in each pair of two categories.", "两个类别每种组合各有多少条目。"),
      roles: { req: ["row", "col"], opt: ["value"] }, questions: ["compare", "composition", "relationship"],
      json: { rows: [{ domain: "Coding", verdict: "Accept", n: 31 }, "…"], roles: { row: "domain", col: "verdict", value: "n" } },
      views: [
        { v: "cmpGrid", fit: (s) => s.nR > 12 ? no("Over 12 panels.", "超过 12 个小图。") : yes(0.42, "One small panel per row category, on one shared scale.", "每个行类别一个小图，共用刻度。") },
        { v: "heat", fit: (s) => s.nR * s.nCol > 400 ? yes(0.6, "A large grid: it scrolls inside its block.", "格子很多：在区块内滚动。") : yes(0.92, "Counts in a gapless matrix; colour shows where they pile up, numbers stay readable.", "格子之间不留空的数字矩阵里的计数；颜色显示哪里集中，数字照样可读。") },
        { v: "stackedBar", fit: (s) => s.nCol > 8 ? no("Over 8 column categories: too many segments per bar.", "列类别超过 8 个：每根条分段太多。") : yes(0.8, "Each row's mix, with totals.", "每一行的构成，带总数。") },
        { v: "stackedPct", fit: (s, c) => s.nCol > 8 ? no("Over 8 segments per bar.", "每根条超过 8 段。") : yes(0.7 + q(c, "composition"), "Shares within each row, so rows of different size compare.", "每行内部的占比，大小不同的行也能比较。") },
        { v: "groupedBar", fit: (s, c) => s.nR > 8 || s.nCol > 5 ? no("Too many bars for one chart: use the matrix.", "柱子太多：改用矩阵。") : yes(0.55, "Exact comparison of a few counts.", "精确比较少量计数。") },
        { v: "itemMatrix", fit: (s) => s.total > 1500 ? no("Over 1,500 items: cells get too small.", "超过 1,500 个条目：格子太小。") : yes(0.6, "Every item as a cell, grouped by row, coloured by column.", "每个条目一个格子，按行分组，按列着色。") },
        { v: "table", fit: () => yes(0.2, "Exact counts.", "精确计数。") },
      ],
      avoid: [T("A heatmap without numbers when cells are few: the numbers are the point.", "格子不多时用不带数字的热力图：数字才是重点。"), T("Pies per row.", "每行一个饼图。")] },

    { id: "pairwise", name: T("Entity × entity", "两两之间"), ex: T("reviewer agreement, confusion, similarity", "评审一致率、混淆矩阵、相似度"),
      def: T("A value for each pair from the same set: who agrees with whom, which label was taken for which.", "同一组对象两两之间的值：谁和谁一致，哪个标签被认成了哪个。"),
      roles: { req: ["row", "col", "value"], opt: [] }, questions: ["relationship", "compare", "find"],
      json: { rows: [{ a: "Lena", b: "Marco", agree: 0.82 }, "…"], roles: { row: "a", col: "b", value: "agree" }, kind: "agreement" },
      views: [
        { v: "confusion", fit: (s) => !s.confusion ? no("Only for a confusion table (counts of one label taken for another).", "只适合混淆表（一个标签被判成另一个的次数）。") : yes(0.99, "Counts with row and column shares, the diagonal set apart, the commonest confusions named.", "计数加行列占比，对角线单独标出，最常见的混淆写明。") },
        { v: "heat", fit: (s) => yes(s.nR <= 14 ? 0.95 : 0.75, s.nR <= 14 ? "A square heatmap with numbers, same order on both axes, the diagonal set apart." : "Many entities: smaller cells, numbers on hover.", s.nR <= 14 ? "方阵带数字，两条轴顺序相同，对角线单独标出。" : "对象多：格子变小，数字悬停显示。") },
        { v: "pairBars", fit: (s, c) => yes(0.6 + q(c, "find", "rank"), "The pairs as a ranked list: which agree least.", "把每一对排成列表：哪几对最不一致。") },
        { v: "network", fit: (s) => s.nR > 60 ? no("Over 60 entities: a hairball.", "超过 60 个对象：会缠成一团。") : yes(0.35, "Strong pairs as links; good for clusters.", "强关联画成连线；适合看聚类。") },
        { v: "table", fit: () => yes(0.2, "Every pair with its value.", "每一对和它的值。") },
      ],
      avoid: [T("Stacked bars of a confusion matrix: the diagonal is lost.", "把混淆矩阵画成堆叠条形：对角线就丢了。"), T("Different row and column orders.", "行和列用不同的顺序。")] },

    { id: "timeSeries", name: T("Series over time", "随时间变化"), ex: T("weekly pass rate per model", "每个模型每周的通过率"),
      def: T("Values at points in time, for one or several series.", "一组或几组数据在各个时间点的值。"),
      roles: { req: ["time", "value"], opt: ["series"] }, questions: ["trend", "compare"],
      json: { rows: [{ week: "2026-09-07", model: "Atlas-7B", pass: 0.44 }, "…"], roles: { time: "week", series: "model", value: "pass" } },
      views: [
        { v: "bump", fit: (s) => s.nS < 3 ? no("Fewer than 3 series: ranks barely change.", "少于 3 个系列：名次几乎不变。") : tplFit(W.Leaderboard && W.Leaderboard.fits("bump", s), 0.5) || yes(0.5, "How ranks changed over time.", "名次随时间怎么变化。") },
        { v: "line", fit: (s) => s.nS > 10 ? no("Over 10 lines tangle; use small multiples.", "超过 10 条线会缠在一起；改用小多图。") : yes(s.nS <= 6 ? 0.95 : 0.55, s.nS <= 6 ? "Lines with end labels: trend and order at a glance." : "7–10 lines: hover one to light it, others fade.", s.nS <= 6 ? "带末端标签的折线：一眼看到趋势和先后。" : "7–10 条线：悬停一条会高亮，其他变淡。") },
        { v: "facetsLine", fit: (s) => s.nS < 2 ? no("One series: nothing to split.", "只有一组：没什么可拆的。") : yes(s.nS > 6 ? 0.9 : 0.5, "One small chart per series, same scales.", "每组一张小图，刻度一致。") },
        { v: "area", fit: (s) => s.nS > 1 ? no("Areas of several series cover each other; use lines.", "几组面积会互相遮挡；改用折线。") : yes(0.75, "One series: the filled area gives the level weight.", "只有一组：填充的面积让高低更有分量。") },
        { v: "stackedArea", fit: (s, c) => s.valueType !== "count" ? no("Only for counts that add up; scores don't stack.", "只适合能相加的计数；分数不能堆叠。") : yes(0.6 + q(c, "composition"), "Parts of a total over time.", "总数的组成随时间的变化。") },
        { v: "heatTime", fit: (s) => s.nT > 120 ? no("Over 120 time points: cells get thinner than a pixel; use small multiples.", "超过 120 个时间点：格子比一个像素还窄；改用小多图。") : s.nS < 4 ? no("Fewer than 4 series: lines read better.", "少于 4 组：折线更好读。") : yes(s.nS > 10 ? 0.7 : 0.4, "Many series × many points: one row of colour per series.", "多组 × 多个时间点：每组一行颜色。") },
        { v: "table", fit: () => yes(0.15, "Exact values per time.", "每个时间点的精确值。") },
      ],
      avoid: [T("Bars for more than ~30 time points.", "超过约 30 个时间点用柱状图。"), T("Two y axes for unrelated measures.", "两个不相关的指标共用两条 y 轴。")] },

    { id: "seriesByCategory", name: T("Series × categories", "系列 × 类别"), ex: T("models × benchmarks scores", "模型 × 基准分数"),
      def: T("One value for every pair of a series (models) and a category (benchmarks), on one scale.", "每个系列（模型）与每个类别（基准）配对一个数值，共用同一刻度。"),
      roles: { req: ["series", "category", "value"], opt: ["lo", "hi", "n"] }, questions: ["compare", "profile", "rank", "find"],
      json: { rows: [{ model: "Atlas-7B", bench: "SWE-mini", pass: 0.62 }, "…"], roles: { series: "model", category: "bench", value: "pass" }, measure: { label: "Pass rate", domain: [0, 1] } },
      views: [
        { v: "results", fit: (s) => needCI(s) || yes(0.99, "A results table: every value with its interval and n, the best per column marked only when it is a real difference.", "结果表：每个值带区间和 n，只有差异确实存在时才标出每列最好的。") },
        { v: "butterfly", fit: (s) => s.nS !== 2 ? no("A butterfly chart needs exactly two series.", "蝴蝶图只能有两个系列。") : yes(0.86, "Two series over the same categories, mirrored around one axis.", "两个系列、同一组类别，沿一条轴镜像。") },
        { v: "groupedBar", fit: (s, c) => {
            if (s.nS > 6) return no("Over 6 bars per group: colours stop being tellable apart.", "每组超过 6 根柱：颜色分不清了。");
            if (s.nC > 10) return no("Over 10 groups of bars: too dense; use the dot plot or the matrix.", "超过 10 组柱：太密；改用点图或矩阵。");
            const need = s.nC * (s.nS * 7 + 18) + 80; if (wOf(c) < need) return no(`Needs about ${need} px of width; the block has ${wOf(c)}. The dot plot fits.`, `需要约 ${need} px 宽，区块只有 ${wOf(c)}。点图放得下。`);
            return yes(0.95 + q(c, "compare"), "Few series and few categories: bars side by side compare exactly.", "系列少、类别少：并排的柱子能精确比较。"); } },
        { v: "dot", fit: (s, c) => {
            if (s.nS > 10) return no("Over 10 dots per row overlap.", "每行超过 10 个点会重叠。");
            const need = s.nC * 16 + 60; if (hOf(c) < need && s.nC > 20) return no("Too many rows for this height.", "这个高度放不下这么多行。");
            return yes(s.nS > 6 || s.nC > 10 ? 0.9 : 0.78, "One row per category, one dot per series on a shared scale: precise, and calm with many series.", "每个类别一行，每个系列一个点，共用刻度：精确，系列多也不乱。"); } },
        { v: "heat", fit: (s) => yes(s.nS * s.nC > 48 ? 0.92 : 0.6, s.nS * s.nC > 48 ? "Many of both: a heatmap with numbers shows every value and where they are high." : "Every value as a number in a coloured cell.", s.nS * s.nC > 48 ? "两边都多：带数字的矩阵显示每个值，也看得出高低。" : "每个值都写在有颜色的格子里。") },
        { v: "line", fit: (s, c) => !s.ordered.category ? no("Categories have no order, so a line would invent a trend.", "类别没有顺序，连线会造出趋势。") : s.nS > 8 ? no("Over 8 lines tangle.", "超过 8 条线会缠在一起。") : yes(0.88 + q(c, "trend"), "Categories are ordered (checkpoints): a line shows the trend.", "类别有序（如 checkpoint）：折线能显示趋势。") },
        { v: "slope", fit: (s) => s.nC !== 2 ? no("Slope needs exactly two categories (before and after).", "斜率图只能有两个类别（变更前后）。") : yes(0.85, "Two moments: one line per series shows up or down.", "两个时刻：每个系列一条线，看升还是降。") },
        { v: "radar", fit: (s, c) => s.missing > 0 ? no("Some values are missing; a radar would have to draw them as 0. Use the dot plot or the matrix.", "有缺失值；雷达图只能把它们画成 0。改用点图或矩阵。") : s.nC < 4 ? no("Fewer than 4 axes: a radar is just a triangle; use bars.", "少于 4 条轴：雷达图只是个三角形；改用条形。") : s.nC > 12 ? no("Over 12 axes crowd the labels.", "超过 12 条轴，标签挤在一起。") : s.nS > 6 ? no("Over 6 outlines overlap; small multiples of radars, or the matrix.", "超过 6 个轮廓会重叠；改用雷达小多图或矩阵。") : !s.sameScale ? no("Axes are on different scales.", "各轴刻度不同。") : yes(s.nS <= 3 ? 0.7 + q(c, "profile") * 2 : 0.5, s.nS <= 3 ? "A few series on 4–12 axes: the outline shows each one's profile." : "4–6 outlines: thin strokes, fills only on hover.", s.nS <= 3 ? "少数几个系列、4–12 条轴：轮廓显示各自的长短板。" : "4–6 个轮廓：细线，悬停时才填充。") },
        { v: "itemMatrix", fit: (s) => s.nS * s.nC < 15 ? no(`Only ${s.nS * s.nC} cells: the heatmap with numbers shows them better. An item matrix pays off with more items.`, `只有 ${s.nS * s.nC} 个格子：数字矩阵更好。条目矩阵适合条目多一些的时候。`) : yes(s.discrete ? 0.8 : 0.45, s.discrete ? "Discrete values (levels, verdicts): one cell per pair, coloured by level." : "One cell per pair, coloured by value band.", s.discrete ? "离散的值（等级、结论）：每对一个格子，按等级着色。" : "每对一个格子，按数值分档着色。") },
        { v: "facetsBar", fit: (s) => s.nS < 3 ? no("Fewer than 3 series: one chart is enough.", "少于 3 个系列：一张图就够。") : yes(s.nS >= 10 ? 0.85 : 0.45, "One small bar chart per series, same scale.", "每个系列一张小条形图，同一刻度。") },
        { v: "table", fit: () => yes(0.2, "Series as rows, categories as columns, sortable.", "系列为行、类别为列，可排序。") },
      ],
      avoid: [T("3-D bars.", "3D 柱状图。"), T("Radar with 7 or more series overlaid.", "叠 7 个以上系列的雷达图。"), T("Stacked bars of scores: scores don't add up.", "把分数堆叠：分数不能相加。"), T("A line across unordered categories.", "在没有顺序的类别之间连线。")] },

    { id: "cube", name: T("3-D / 4-D records", "三维 / 四维记录"), ex: T("reviewer × task × verdict (+ domain)", "Reviewer × 任务 × 结论（+ 领域）"),
      def: T("Records with two dimensions to place and one or two more to show: two become position, a third colour, a fourth shape.", "记录有两个维度定位置，再加一两个维度要显示：两个做位置，第三个做颜色，第四个做形状。"),
      roles: { req: ["row", "col", "color"], opt: ["shape", "value"] }, questions: ["find", "compare", "relationship"],
      json: { rows: [{ reviewer: "Lena", task: "t-014", verdict: "Revise", domain: "Coding" }, "…"], roles: { row: "reviewer", col: "task", color: "verdict", shape: "domain" } },
      views: [
        { v: "itemMatrix", fit: (s) => yes(0.95, "Rows = the first dimension, cells = the second, colour = the third" + (s.hasShape ? ", shape = the fourth." : "."), "行 = 第一维，格子 = 第二维，颜色 = 第三维" + (s.hasShape ? "，形状 = 第四维。" : "。")) },
        { v: "facetsStack", fit: (s) => !s.hasShape ? no("No fourth dimension to split by.", "没有第四维可拆。") : yes(0.6, "One small stacked bar chart per value of the fourth dimension.", "第四维每个值一张小堆叠条形图。") },
        { v: "stackedBar", fit: () => yes(0.6, "Counts of the third dimension per row.", "每行里第三维的计数。") },
        { v: "heat", fit: (s) => yes(0.45, "Row × column with the colour value spelled out.", "行 × 列，颜色对应的值写出来。") },
        { v: "nebula", fit: (s) => s.nI < 40 ? no(`${s.nI} items: a list or an item matrix shows each one better.`, `${s.nI} 个条目：列表或条目矩阵能更好地显示每一个。`) : s.nI > 60000 ? no("Over 60,000 items: aggregate first (counts per group, a hexbin).", "超过 60,000 个条目：先汇总（按组计数、六边形分箱）。") : s.nI > 1500 ? yes(0.97, "Too many items to count one by one: one star each, the overall structure shows.", "条目太多，一个个数不过来：每个一颗星，整体结构一目了然。") : yes(s.nI > 300 ? 0.5 : 0.3, "One star per item; the item matrix keeps every item countable at this size.", "每个条目一颗星；这个规模下条目矩阵能让每个都数得清。") },
        { v: "table", fit: () => yes(0.2, "Every record.", "每一条记录。") },
      ],
      avoid: [T("3-D scatter or 3-D bars: depth can't be read.", "3D 散点或 3D 柱：深度读不出来。"), T("Encoding the fourth dimension as a second colour (two colours woven in a cell).", "把第四维也编成颜色（一个格子里两种颜色）。")] },

    { id: "multivariate", name: T("Many numeric fields", "多指标"), ex: T("tasks with 5–30 metrics", "每个任务 5–30 个指标"),
      def: T("Items measured on many numeric fields; the question is which fields go together and how items differ across all of them.", "条目有很多数值字段；要看哪些字段相关，以及条目在所有字段上的差别。"),
      roles: { req: ["item", "fields"], opt: ["group"] }, questions: ["relationship", "profile", "find"],
      json: { rows: [{ id: "t-001", steps: 31, tokens: 18200, minutes: 6.2, score: 0.7, checks: 5 }, "…"], roles: { item: "id", fields: ["steps", "tokens", "minutes", "score", "checks"] } },
      views: [
        { v: "parallel", fit: (s) => s.nF > 14 ? no("Over 14 axes get too thin; start from the correlation matrix.", "超过 14 条轴太窄；先看相关矩阵。") : s.nI > 800 ? no("Over 800 lines are a blur.", "超过 800 条线会糊。") : yes(0.85, "Each item is a line across every axis; brushing an axis filters.", "每个条目是穿过所有轴的一条线；在轴上框选可筛选。") },
        { v: "corr", fit: (s, c) => yes(s.nF > 8 ? 0.95 : 0.8 + q(c, "relationship"), "Every field against every other: which go together.", "每个字段两两对比：哪些一起变。") },
        { v: "splom", fit: (s) => s.nF > 6 ? no("Over 6 fields make a 36-cell grid too small to read.", "超过 6 个字段，36 格太小看不清。") : yes(0.6, "Every pair as a small scatter.", "每一对一张小散点图。") },
        { v: "radar", fit: (s) => s.nI > 5 ? no("Over 5 items overlap; radar is for a few profiles.", "超过 5 个条目会重叠；雷达图只适合几个轮廓。") : s.nF > 12 ? no("Over 12 axes.", "超过 12 条轴。") : yes(0.6, "A few items' profiles on normalised axes.", "几个条目在归一化轴上的轮廓。") },
        { v: "projection", fit: (s) => s.nI < 15 ? no("Too few items for a projection.", "条目太少，不适合投影。") : yes(0.4, "Items placed by similarity on two made-up axes (PCA). Distances mean something; the axes have no units.", "按相似度把条目放到两条合成轴上（PCA）。距离有意义，轴没有单位。") },
        { v: "heatTable", fit: (s) => s.nI > 400 ? no("Over 400 rows: start from the correlation matrix.", "超过 400 行：先看相关矩阵。") : yes(0.55, "Items × fields, each column coloured on its own scale.", "条目 × 字段，每列按自身刻度着色。") },
        { v: "table", fit: () => yes(0.2, "Every value, sortable.", "所有数值，可排序。") },
      ],
      avoid: [T("A radar for many items.", "很多条目的雷达图。"), T("Reading the projection's axes as measures.", "把投影图的坐标轴当成指标来读。")] },

    { id: "distribution", name: T("Raw values per group", "分组的原始数值"), ex: T("review minutes per reviewer", "每位评审每次评审用时"),
      def: T("Many values in each group; compare the groups' spread, not just their averages.", "每组有很多值；比较的是分布，而不只是平均数。"),
      roles: { req: ["value"], opt: ["group"] }, questions: ["distribution", "compare"],
      json: { rows: [{ reviewer: "Lena", minutes: 6.4 }, "…"], roles: { group: "reviewer", value: "minutes" } },
      views: [
        { v: "boxplot", fit: (s) => s.nG > 16 ? no("Over 16 groups: sort them and show the top ones.", "超过 16 组：排序后只显示前面的。") : yes(0.9, "Median and middle half per group, every item as a dot.", "每组的中位数和中间一半，每个条目一个点。") },
        { v: "violin", fit: (s) => s.minGroup < 30 ? no("Groups under 30 values: smoothing invents shape.", "每组少于 30 个值：平滑会编出形状。") : yes(0.7, "Shape of each group (two humps, long tails).", "每组的形状（双峰、长尾）。") },
        { v: "raincloud", fit: (s) => s.nG > 8 ? no("Over 8 groups get tall.", "超过 8 组太高。") : yes(0.72, "Shape, box and every item in one row per group.", "每组一行：形状、箱体和每个条目。") },
        { v: "ridgeline", fit: (s) => s.nG < 4 ? no("Fewer than 4 groups: overlay instead.", "少于 4 组：直接叠在一起。") : yes(s.ordered.group ? 0.8 : 0.45, "Shapes stacked by group; best when groups have an order.", "按组堆叠形状；组有顺序时最好。") },
        { v: "histogram", fit: (s) => s.nG > 1 ? no("Several groups' bars would overlap; use boxes or ridgelines.", "几组的柱会重叠；改用箱线图或山脊图。") : yes(0.6, "One group's shape in bins.", "一组数据的分箱形状。") },
        { v: "ecdf", fit: (s, c) => yes(0.45 + q(c, "find"), "Compare groups without choosing bins.", "不用分箱就能比较各组。") },
        { v: "strip", fit: (s) => s.n > 3000 ? no("Over 3,000 dots.", "超过 3,000 个点。") : yes(0.55, "Every item, jittered.", "每个条目，错开排列。") },
        { v: "nebula", fit: (s) => s.nI < 40 ? no(`${s.nI} items: a list or an item matrix shows each one better.`, `${s.nI} 个条目：列表或条目矩阵能更好地显示每一个。`) : s.nI > 60000 ? no("Over 60,000 items: aggregate first (counts per group, a hexbin).", "超过 60,000 个条目：先汇总（按组计数、六边形分箱）。") : s.nI > 1500 ? yes(0.99, "Too many items to count one by one: one star each, the overall structure shows.", "条目太多，一个个数不过来：每个一颗星，整体结构一目了然。") : yes(s.nI > 300 ? 0.5 : 0.3, "One star per item; the item matrix keeps every item countable at this size.", "每个条目一颗星；这个规模下条目矩阵能让每个都数得清。") },
      ],
      avoid: [T("A bar of each group's mean: hides spread, outliers and group size.", "每组平均数画成柱：看不到离散、离群值和每组多少个。")] },

    { id: "paired", name: T("Before → after", "前后对比"), ex: T("pass rate v0.2 → v0.3 per family", "每个任务族 v0.2 → v0.3 的通过率"),
      def: T("Two values per item from two moments or conditions; the change is the point.", "每个条目在两个时刻或条件下各有一个值；重点是变化。"),
      roles: { req: ["item", "before", "after"], opt: [] }, questions: ["compare", "rank"],
      json: { rows: [{ family: "SQL", v02: 0.41, v03: 0.58 }, "…"], roles: { item: "family", before: "v02", after: "v03" } },
      views: [
        { v: "pairs", fit: (s) => s.nI > 60 ? no("Over 60 pairs.", "超过 60 对。") : yes(0.88, "Paired comparison sorted by change, with the change in words.", "按变化排序的配对，变化用文字写明。") },
        { v: "dumbbell", fit: (s) => s.nI > 60 ? no("Over 60 rows; show the biggest changes.", "超过 60 行；只显示变化最大的。") : yes(0.92, "Two dots and the gap between them, sorted by the change.", "两个点和它们之间的距离，按变化排序。") },
        { v: "slope", fit: (s) => s.nI > 20 ? no("Over 20 lines cross into a tangle.", "超过 20 条线会交叉成一团。") : yes(0.8, "One line per item from before to after: up or down at a glance.", "每个条目一条线从前到后：一眼看出升降。") },
        { v: "diverging", fit: () => yes(0.7, "Only the change, sorted: who gained and who lost.", "发散条形图：按增减幅度排序，谁涨谁跌。") },
        { v: "scatterXY", fit: (s) => s.nI < 15 ? no("Few items: dumbbells read better.", "条目少：哑铃图更好读。") : yes(0.55, "Before on x, after on y, with the y = x line: above it improved.", "x 为变更前，y 为变更后，配 y = x 对角线：线上方即提升。") },
        { v: "table", fit: () => yes(0.2, "Before, after and change.", "前、后和变化。") },
      ],
      avoid: [T("Two separate bar charts: the reader has to match items by eye.", "两张分开的柱状图：读者得用眼睛去对应条目。")] },

    { id: "sets", name: T("Sets and memberships", "集合与归属"), ex: T("issues each task has", "每个任务有哪些问题"),
      def: T("Each item belongs to zero or more sets; which combinations are common?", "每个条目属于零个或多个集合；哪些组合最常见？"),
      roles: { req: ["item", "sets"], opt: [] }, questions: ["composition", "find"],
      json: { rows: [{ task: "t-014", issues: ["Lenient grader", "Unclear"] }, "…"], roles: { item: "task", sets: "issues" } },
      views: [
        { v: "upset", fit: (s) => s.nSets < 3 ? no("Two sets: a Venn diagram or a 2 × 2 table says it.", "只有两个集合：维恩图或 2 × 2 表就够。") : yes(0.92, "Each combination as a bar, the sets it contains as filled dots below.", "每种组合一根柱，下方实心点表示它包含哪些集合。") },
        { v: "setMatrix", fit: () => yes(0.75, "Set overlap matrix: how often two sets occur together.", "集合重叠矩阵：两两同时出现的次数。") },
        { v: "itemMatrix", fit: (s) => s.nI > 1500 ? no("Over 1,500 items.", "超过 1,500 个条目。") : yes(0.6, "One row per set, a cell per item in it.", "每个集合一行，每个成员一个格子。") },
        { v: "nebula", fit: (s) => s.nI < 40 ? no(`${s.nI} items: a list or an item matrix shows each one better.`, `${s.nI} 个条目：列表或条目矩阵能更好地显示每一个。`) : s.nI > 60000 ? no("Over 60,000 items: aggregate first (counts per group, a hexbin).", "超过 60,000 个条目：先汇总（按组计数、六边形分箱）。") : s.nI > 1500 ? yes(0.7, "Too many items to count one by one: one star each, the overall structure shows.", "条目太多，一个个数不过来：每个一颗星，整体结构一目了然。") : yes(s.nI > 300 ? 0.4 : 0.25, "One star per item; the item matrix keeps every item countable at this size.", "每个条目一颗星；这个规模下条目矩阵能让每个都数得清。") },
        { v: "bar", fit: () => yes(0.45, "Size of each set alone.", "每个集合单独的大小。") },
      ],
      avoid: [T("Venn diagrams with 4 or more sets: the regions can't be read.", "4 个及以上集合的维恩图：区域读不出来。")] },

    { id: "hierarchy", name: T("Tree", "层级"), ex: T("issue area → type → subtype", "问题领域 → 类型 → 子类型"),
      def: T("Items nested in parents, often with a size per leaf.", "条目嵌套在上级里，叶子通常有大小。"),
      roles: { req: ["id", "parent"], opt: ["value", "label"] }, questions: ["composition", "find"],
      json: { rows: [{ id: "all", parent: null }, { id: "Grading", parent: "all" }, { id: "Lenient", parent: "Grading", n: 41 }, "…"], roles: { id: "id", parent: "parent", value: "n" } },
      views: [
        { v: "outline", fit: (s) => tplFit(s.trees && s.trees.outline, 0.95) || yes(0.95, "Indented rows with counts and bars; folds keep the first view short at any depth.", "缩进的行，带计数和条形；任何深度下折叠都让首屏不长。") },
        { v: "tidy", fit: (s) => tplFit(s.trees && s.trees.tidy, s.trees && s.trees.tidy ? s.trees.tidy.score : 0.75) || yes(0.75, "The shape of the tree, left to right.", "树的形状，从左到右。") },
        { v: "radial", fit: (s) => tplFit(s.trees && s.trees.radial, s.trees && s.trees.radial ? s.trees.radial.score : 0.45) || (s.leaves < 20 ? no("Under 20 leaves: a left-to-right tree reads easier.", "少于 20 个叶子：从左到右的树更好读。") : yes(0.45, "Leaves round a ring: a big, balanced tree at a glance.", "叶子围成一圈：一眼看到大而均衡的树。")) },
        { v: "mindmap", fit: (s) => tplFit(s.trees && s.trees.mindmap, s.trees && s.trees.mindmap ? s.trees.mindmap.score * 0.6 : 0.4) || yes(0.4, "Topics around one centre, read outward.", "围绕一个中心的话题，向外读。") },
        { v: "treemap", fit: (s) => s.leaves > 60 ? no("Over 60 leaves: rectangles too small for labels.", "超过 60 个叶子：矩形太小放不下标签。") : !s.hasValue ? no("No size per leaf.", "叶子没有大小。") : yes(0.75, "Area = size; nesting shows the levels.", "面积 = 大小；嵌套显示层级。") },
        { v: "icicle", fit: (s) => s.depth < 3 ? no("Two levels: bars grouped by parent are enough.", "只有两层：按上级分组的条形就够。") : yes(0.7, "Levels left to right; labels fit in rectangles.", "从左到右一层一层；标签放得进矩形。") },
      ],
      avoid: [T("A treemap for exact comparison of similar sizes.", "大小接近还要精确比较时用矩形树图。"), T("Sunbursts: outer wedges get thin and labels don't fit.", "旭日图：外圈扇形很细，标签放不下。")] },

    { id: "flow", name: T("Flows with amounts", "带数量的流向"), ex: T("source → verdict → outcome counts", "来源 → 结论 → 结果的数量"),
      def: T("Amounts moving from one node to another, usually through stages.", "数量从一个节点流到另一个节点，通常分几个阶段。"),
      roles: { req: ["source", "target", "value"], opt: [] }, questions: ["flow", "composition"],
      json: { rows: [{ from: "Reviewer: Accept", to: "Checker: Accept", n: 610 }, "…"], roles: { source: "from", target: "to", value: "n" } },
      views: [
        { v: "sankey", fit: (s) => s.nNodes > 25 ? no("Over 25 nodes become noodles.", "超过 25 个节点会变成一团面条。") : s.nLinks > 12 && s.linkFill > 0.7 ? no("Nearly every source feeds every target: the ribbons cross into a tangle; a source × target matrix reads better.", "几乎每个来源都流向每个去向：带子交叉成一团；改用来源 × 去向矩阵更清楚。") : yes(0.92, "Ribbons as wide as their amount, stage by stage.", "带子的宽度等于数量，一个阶段接一个阶段。") },
        { v: "flowMatrix", fit: () => yes(0.75, "Source × target counts with numbers.", "来源 × 去向的计数，带数字。") },
        { v: "stackedBar", fit: () => yes(0.55, "For each source, where it went.", "每个来源都去了哪里。") },
        { v: "table", fit: () => yes(0.2, "Every link.", "每一条流向。") },
      ],
      avoid: [T("Sankeys with loops back.", "有回流的桑基图。"), T("Chord diagrams: direction and amount are hard to read.", "弦图：方向和数量都很难读。")] },

    { id: "network", name: T("Nodes and typed edges", "节点与关系"), ex: T("files that import files", "文件之间的引用"),
      def: T("Things and the relations between them, with a kind per relation.", "对象以及它们之间的关系，每条关系有类型。"),
      roles: { req: ["nodes", "edges"], opt: ["type"] }, questions: ["relationship", "find", "flow"],
      json: { nodes: [{ id: "grader/checks.py", group: "grader" }, "…"], edges: [{ source: "solve.py", target: "utils.py", type: "imports" }, "…"] },
      views: [
        { v: "network", fit: (s) => s.nNodes > 150 ? no("Over 150 nodes: a hairball; use the matrix.", "超过 150 个节点会缠成一团；改用矩阵。") : yes(0.85, "Nodes and links, coloured by kind; hover lights neighbours.", "节点和连线，按类型着色；悬停高亮邻居。") },
        { v: "adjacency", fit: (s) => yes(s.nNodes > 40 || s.edgeDensity > 0.2 ? 0.85 : 0.55, "Node × node matrix: dense graphs stay readable.", "节点 × 节点矩阵：边很密时也好读。") },
        { v: "edgeTable", fit: () => yes(0.25, "Every edge with its kind.", "每条边和它的类型。") },
      ],
      avoid: [T("An unfiltered hairball.", "不加筛选的一团乱线。")] },

    { id: "orderedRelations", name: T("Ordered relations by category", "有先后、分类别的关系"), ex: T("literature review: papers by year × topic", "文献综述：论文按年份 × 主题"),
      def: T("Items placed in order (years, versions) and by category, with typed relations between them (builds on, disputes, cites).", "按顺序（年份、版本）和类别排布的条目，彼此之间有带类型的关系（基于、反驳、引用）。"),
      roles: { req: ["events", "edges"], opt: ["lanes", "relations"] }, questions: ["relationship", "trend", "find"],
      json: { lanes: [{ id: "eval", label: "Evaluation" }], relations: [{ id: "extends", label: "extends" }], events: [{ id: "p1", lane: "eval", bin: 2021, title: "A benchmark" }, "…"], edges: [{ from: "p1", to: "p2", type: "extends" }, "…"] },
      views: [
        { v: "relTimeline", fit: () => yes(0.95, "Columns = order, lanes = category, curves = relations; replay shows how the field grew.", "列 = 顺序，泳道 = 类别，曲线 = 关系；回放能看出领域怎么发展。") },
        { v: "network", fit: (s) => s.nNodes > 150 ? no("Over 150 items.", "超过 150 个条目。") : yes(0.45, "Relations without the order: clusters show.", "去掉顺序只看关系：能看出聚类。") },
        { v: "edgeTable", fit: () => yes(0.3, "Every relation, sortable by type.", "每条关系，可按类型排序。") },
      ],
      avoid: [T("A plain reference list: the relations disappear.", "一份普通的参考文献列表：关系全没了。")] },

    { id: "events", name: T("Events over time", "时间上的事件"), ex: T("review sessions per reviewer", "每位评审的评审时段"),
      def: T("Things that happen at a time (or over a span), in lanes.", "在某个时间（或某段时间）发生的事，分泳道。"),
      roles: { req: ["start", "lane"], opt: ["end", "label"] }, questions: ["trend", "find"],
      json: { rows: [{ who: "Lena", start: "2026-12-01", end: "2026-12-03", what: "Batch 7" }, "…"], roles: { lane: "who", start: "start", end: "end", label: "what" } },
      views: [
        { v: "seq_rail", fit: (s) => { const r = s.seq && s.seq["rail"]; if (!r) return no("Needs templates/sequence/ (Dated events on a horizontal timeline.)", "需要 templates/sequence/（有日期的事件排在一条横向时间线上。）"); return r.ok ? yes(s.seqBest === "rail" ? (s.hasEnd ? 0.8 : 0.95) : 0.62, r.why.en || r.why, r.why.zh || r.why) : no(r.why.en || r.why, r.why.zh || r.why); } },
        { v: "seq_spine", fit: (s) => { const r = s.seq && s.seq["spine"]; if (!r) return no("Needs templates/sequence/ (A vertical timeline; best for long text.)", "需要 templates/sequence/（竖向时间线；最适合长文字。）"); return r.ok ? yes(s.seqBest === "spine" ? (s.hasEnd ? 0.8 : 0.95) : 0.5, r.why.en || r.why, r.why.zh || r.why) : no(r.why.en || r.why, r.why.zh || r.why); } },
        { v: "seq_snake", fit: (s) => { const r = s.seq && s.seq["snake"]; if (!r) return no("Needs templates/sequence/ (Ordered steps on a serpentine path.)", "需要 templates/sequence/（蛇形路径上的有序步骤。）"); return r.ok ? yes(s.seqBest === "snake" ? (s.hasEnd ? 0.8 : 0.95) : 0.42, r.why.en || r.why, r.why.zh || r.why) : no(r.why.en || r.why, r.why.zh || r.why); } },
        { v: "seq_metro", fit: (s) => { const r = s.seq && s.seq["metro"]; if (!r) return no("Needs templates/sequence/ (Tracks that fork and merge.)", "需要 templates/sequence/（会分叉、合并的线。）"); return r.ok ? yes(s.seqBest === "metro" ? (s.hasEnd ? 0.8 : 0.95) : 0.55, r.why.en || r.why, r.why.zh || r.why) : no(r.why.en || r.why, r.why.zh || r.why); } },
        { v: "seq_stem", fit: (s) => { const r = s.seq && s.seq["stem"]; if (!r) return no("Needs templates/sequence/ (A story with a few important moments.)", "需要 templates/sequence/（有几个重要节点的故事。）"); return r.ok ? yes(s.seqBest === "stem" ? (s.hasEnd ? 0.8 : 0.95) : 0.4, r.why.en || r.why, r.why.zh || r.why) : no(r.why.en || r.why, r.why.zh || r.why); } },
        { v: "seq_stepper", fit: (s) => { const r = s.seq && s.seq["stepper"]; if (!r) return no("Needs templates/sequence/ (Named stages with a status.)", "需要 templates/sequence/（有状态的命名阶段。）"); return r.ok ? yes(s.seqBest === "stepper" ? (s.hasEnd ? 0.8 : 0.95) : 0.45, r.why.en || r.why, r.why.zh || r.why) : no(r.why.en || r.why, r.why.zh || r.why); } },
        { v: "gantt", fit: (s) => yes(s.hasEnd ? 0.92 : 0.6, "Spans as bars on a time axis, one lane each.", "时间段画成时间轴上的条，每个泳道一行。") },
        { v: "relTimeline", fit: (s) => s.n > 150 ? no("Over 150 events.", "超过 150 个事件。") : yes(0.6, "Events in time columns × lanes, with their titles.", "事件放在时间列 × 泳道里，带标题。") },
        { v: "calendar", fit: (s) => s.days < 14 ? no("Under two weeks: a calendar is mostly empty.", "不到两周：日历大部分是空的。") : yes(0.5, "How many per day.", "每天有多少。") },
        { v: "table", fit: () => yes(0.25, "Every event.", "每个事件。") },
      ],
      avoid: [T("A line chart of events.", "把事件画成折线。")] },

    { id: "textRecords", name: T("Text-heavy records", "以文字为主的记录"), ex: T("findings with title, body, tags", "带标题、正文、标签的发现"),
      def: T("Records whose main content is text. How much text decides the layout.", "主要内容是文字的记录。文字多少决定版式。"),
      roles: { req: ["title", "text"], opt: ["item", "category"] }, questions: ["read", "find"],
      json: { rows: [{ id: "f-12", title: "Grader accepts an empty file", text: "checks.py only tests that the file exists…", area: "Grading", severity: "high" }, "…"], roles: { item: "id", title: "title", text: "text", category: "area" } },
      views: [
        { v: "cards", fit: (s) => s.nI > 300 ? no("Over 300 cards is a wall; use the list.", "超过 300 张卡片是一堵墙；改用列表。") : yes(s.text === "long" ? 0.7 : 0.92, s.text === "long" ? "Long text: cards show the first lines; open one to read it all." : "Short text: the whole record fits on a card.", s.text === "long" ? "长文字：卡片只显示前几行；点开读全文。" : "短文字：整条记录放得进卡片。") },
        { v: "list", fit: (s) => yes(s.text === "long" || s.nI > 100 ? 0.88 : 0.55, "A list scans fast; long cells cut off with the full text one click away.", "列表扫得快；长内容截断，点一下看全文。") },
        { v: "reading", fit: (s, c) => s.text === "short" ? no("Short records: reading one at a time is slow.", "短记录：一条一条读太慢。") : yes(0.6 + q(c, "read"), "One record at a time at reading width.", "一次一条，按阅读宽度排版。") },
      ],
      avoid: [T("Word clouds.", "词云。"), T("Cards for 1,000 long records.", "1,000 条长记录做成卡片。")] },

    { id: "citedDocs", name: T("Documents with citations", "带引用的文档"), ex: T("claims that cite file lines", "引用文件行的结论"),
      def: T("Statements that point at exact places in source documents.", "指向源文档中确切位置的陈述。"),
      roles: { req: ["docs", "claims"], opt: [] }, questions: ["read", "find"],
      json: { docs: [{ id: "grader/checks.py", text: "…" }], claims: [{ id: "c1", text: "Empty files pass", cites: [{ doc: "grader/checks.py", lines: "5-7" }] }] },
      views: [
        { v: "claimSource", fit: () => yes(0.95, "Claims on the left, the cited lines lit in the file on the right.", "左边是结论，右边文件里点亮被引用的行。") },
        { v: "claimTable", fit: () => yes(0.4, "Claims with their citations as chips.", "结论和它的引用（标签形式）。") },
      ],
      avoid: [T("Quotes without the source next to them.", "只有引文，旁边没有原文。")] },

    { id: "geo", name: T("Places", "地理"), ex: T("items per country", "每个国家的条目数"),
      def: T("A value per region. Only use a map when place matters to the question.", "每个地区一个值。只有地点对问题重要时才用地图。"),
      roles: { req: ["region", "value"], opt: [] }, questions: ["compare", "find"],
      json: { rows: [{ country: "DE", n: 31 }, "…"], roles: { region: "country", value: "n" } },
      views: [
        { v: "bar", fit: () => yes(0.85, "A bar chart compares regions exactly, offline, with no shapes to ship.", "排序条形能精确比较地区，离线可用，不需要地图文件。") },
        { v: "tileMap", fit: () => yes(0.6, "Equal squares placed roughly where the regions are (offline; positions from a small table).", "大小相同的方块大致放在各地区的位置（离线；位置来自一张小表）。") },
        { v: "table", fit: () => yes(0.2, "Exact values.", "精确数值。") },
      ],
      avoid: [T("A world map for 5 countries.", "只有 5 个国家却用世界地图。"), T("Choropleths of raw counts: big regions look important.", "用原始计数做分级填色地图：面积大的地区显得重要。")] },
  ];
  const BY = new Map(SHAPES.map((s) => [s.id, s]));
  BY.set("tree", BY.get("hierarchy"));
  SHAPES.forEach((s) => (s.glyph = GLYPH[s.id]));

  /* ------------------------------------------------------------------ field profiling */
  function profile(rows, field) {
    const vals = rows.map((d) => (d == null ? undefined : d[field]));
    const present = vals.filter((v) => !isEmpty(v));
    const missing = vals.length ? 1 - present.length / vals.length : 0;
    let type = "empty";
    if (present.length) {
      if (present.every((v) => Array.isArray(v))) type = "array";
      else if (present.every((v) => typeof v === "boolean")) type = "boolean";
      else if (present.every((v) => isNum(v))) type = "number";
      else if (present.every((v) => v instanceof Date || (typeof v === "string" && /^\d{4}-\d{2}(-\d{2})?([T ][\d:.]+Z?)?$/.test(v)))) type = "time";
      else type = "string";
    }
    const distinct = uniq(present.map((v) => (Array.isArray(v) ? v.join("|") : v instanceof Date ? +v : v))).length;
    const out = { field, type, missing, distinct, n: vals.length };
    if (type === "number") {
      const xs = present.slice().sort((a, b) => a - b);
      out.min = xs[0]; out.max = xs[xs.length - 1]; out.integer = xs.every((x) => Number.isInteger(x));
      const qn = (p) => xs[Math.min(xs.length - 1, Math.max(0, Math.round(p * (xs.length - 1))))];
      out.q1 = qn(0.25); out.q3 = qn(0.75);
    }
    if (type === "string") {
      const lens = present.map((v) => String(v).length);
      out.lenMax = Math.max(...lens); out.lenMean = lens.reduce((a, b) => a + b, 0) / lens.length;
      out.cjk = present.some((v) => CJK.test(String(v)));
      out.unique = distinct === present.length;
      out.kind = out.lenMean > 60 ? "text" : out.unique && distinct > 12 ? "id" : "category";
    }
    return out;
  }
  const NAMES = {
    source: /^(source|from|src)$/i, target: /^(target|to|dst|dest)$/i, parent: /^(parent|parent_?id)$/i, id: /^(id|key|node)$/i,
    start: /^(start|begin|from_?date|start_?date)$/i, end: /^(end|finish|until|end_?date)$/i, time: /^(date|time|day|week|month|year|ts|timestamp|t)$/i,
    before: /^(before|pre|old|baseline|v0?\.?2|a)$/i, after: /^(after|post|new|v0?\.?3|b)$/i, title: /^(title|name|heading)$/i, text: /^(text|body|note|summary|description|desc|content)$/i,
    region: /^(country|region|state|province|iso|geo)$/i,
  };
  const findName = (fields, re) => fields.find((f) => re.test(f));

  /* ------------------------------------------------------------------ infer shape and roles */
  function infer(data) {
    if (data.events && data.lanes) return { shape: (data.edges || []).length ? "orderedRelations" : "events", roles: { events: "events", edges: "edges" }, why: T("events placed in lanes and bins" + ((data.edges || []).length ? ", with relations" : ""), "事件分泳道和分列" + ((data.edges || []).length ? "，带关系" : "")) };
    if (data.docs && data.claims) return { shape: "citedDocs", roles: { docs: "docs", claims: "claims" }, why: T("documents and claims that cite them", "文档和引用它们的结论") };
    if (data.nodes && data.edges) {
      const valued = data.edges.some((e) => isNum(e.value));
      return { shape: valued && !data.edges.some((e) => e.type) ? "flow" : "network", roles: { nodes: "nodes", edges: "edges" }, why: T("nodes and edges", "节点和边") };
    }
    const rows = data.rows || [];
    if (!rows.length) return { shape: null, roles: {}, why: T("no rows", "没有数据行") };
    const fields = uniq(rows.slice(0, 200).flatMap((d) => (d && typeof d === "object" ? Object.keys(d) : [])));
    const P = Object.fromEntries(fields.map((f) => [f, profile(rows, f)]));
    const of = (t) => fields.filter((f) => P[f].type === t);
    const nums = of("number"), strs = of("string"), times = of("time"), arrays = of("array");
    const cats = strs.filter((f) => P[f].kind === "category"), ids = strs.filter((f) => P[f].kind === "id"), texts = strs.filter((f) => P[f].kind === "text");
    const R = {};
    const pick = (role, f) => { if (f) R[role] = f; return f; };
    // explicit structural names first
    const src = findName(fields, NAMES.source), tgt = findName(fields, NAMES.target), par = findName(fields, NAMES.parent);
    if (src && tgt) { pick("source", src); pick("target", tgt); pick("value", nums[0]); return { shape: nums.length ? "flow" : "network", roles: R, P, why: T(`"${src}" → "${tgt}" pairs`, `“${src}” → “${tgt}” 成对`) }; }
    if (par) { pick("parent", par); pick("id", findName(fields, NAMES.id) || ids[0] || strs.find((f) => f !== par)); pick("value", nums[0]); return { shape: "hierarchy", roles: R, P, why: T(`a "${par}" field links rows into a tree`, `“${par}” 字段把行连成一棵树`) }; }
    if (arrays.length) { pick("sets", arrays[0]); pick("item", ids[0] || strs[0]); return { shape: "sets", roles: R, P, why: T(`"${arrays[0]}" holds a list of sets per item`, `“${arrays[0]}” 是每个条目的集合列表`) }; }
    const st = findName(fields, NAMES.start);
    if (st && (cats.length || ids.length)) { pick("start", st); pick("end", findName(fields, NAMES.end)); pick("lane", cats[0] || ids[0]); pick("label", strs.find((f) => f !== R.lane)); return { shape: "events", roles: R, P, why: T("start times in lanes", "按泳道的开始时间") }; }
    // a string field unique per row is the item's id, not a dimension
    const itemF = strs.find((f) => P[f].distinct === rows.length && P[f].missing === 0 && rows.length > 1);
    const namedText = !texts.length && findName(strs, NAMES.text), namedTitle = findName(strs, NAMES.title);
    if (namedText && namedTitle) texts.push(namedText);
    const reg = findName(strs, NAMES.region);
    if (reg && nums.length) { pick("region", reg); pick("value", nums.find((f) => !/^(gx|gy|x|y|lat|lon|lng)$/i.test(f)) || nums[0]); return { shape: "geo", roles: R, P, why: T(`"${reg}" names places`, `“${reg}” 是地名`) }; }
    if (texts.length) { pick("text", texts[0]); pick("title", findName(fields, NAMES.title) || strs.find((f) => f !== texts[0] && P[f].kind !== "text")); pick("item", itemF && itemF !== R.title ? itemF : ids.find((f) => f !== R.title)); pick("category", cats.find((f) => f !== R.item && f !== R.title && f !== R.text)); return { shape: "textRecords", roles: R, P, why: T(`"${texts[0]}" holds long text`, `“${texts[0]}” 是长文字`) }; }
    if (times.length && nums.length) { pick("time", times[0]); pick("value", nums[0]); pick("series", cats[0]); return { shape: "timeSeries", roles: R, P, why: T(`"${times[0]}" is a time`, `“${times[0]}” 是时间`) }; }
    if (nums.length >= 5) { pick("item", ids[0] || strs[0]); R.fields = nums; pick("group", cats[0]); return { shape: "multivariate", roles: R, P, why: T(`${nums.length} numeric fields per item`, `每个条目有 ${nums.length} 个数值字段`) }; }
    const bf = findName(nums, NAMES.before), af = findName(nums, NAMES.after);
    if (nums.length === 2 && (bf && af || strs.length === 1)) { pick("item", strs[0]); pick("before", bf || nums[0]); pick("after", af || nums[1]); return { shape: "paired", roles: R, P, why: T("two values per item", "每个条目两个值") }; }
    const label = [...cats, ...ids].filter((f) => f !== itemF || [...cats, ...ids].length === 1);
    if (itemF && fields.length >= 5 && nums.length < 5 && label.length >= 1) { pick("item", itemF); pick("category", cats.find((f) => f !== itemF)); return { shape: "wide", roles: R, P, why: T(`one row per "${itemF}" with ${fields.length - 1} fields`, `每个“${itemF}”一行，${fields.length - 1} 个字段`) }; }
    if (label.length >= 3 && !nums.length) { pick("row", label[0]); pick("col", label[1]); pick("color", label[2]); pick("shape", label[3]); return { shape: "cube", roles: R, P, why: T("three or more categorical fields", "三个以上的类别字段") }; }
    if (label.length >= 2 && nums.length >= 1) {
      const [a, b] = label, va = uniq(rows.map((d) => d[a])), vb = uniq(rows.map((d) => d[b]));
      const sameSet = va.length === vb.length && va.every((x) => vb.includes(x));
      if (sameSet) { pick("row", a); pick("col", b); pick("value", nums[0]); return { shape: "pairwise", roles: R, P, why: T("both fields hold the same entities", "两个字段是同一组对象") }; }
      if (label.length >= 3) { pick("row", label[0]); pick("col", label[1]); pick("color", label[2]); pick("value", nums[0]); return { shape: "cube", roles: R, P, why: T("three categorical fields and a value", "三个类别字段加一个值") }; }
      if (P[nums[0]].integer && nums.length === 1 && P[nums[0]].min >= 0 && !/score|rate|pass/i.test(nums[0])) { pick("row", a); pick("col", b); pick("value", nums[0]); return { shape: "contingency", roles: R, P, why: T("whole-number counts for each pair of categories", "每对类别一个整数计数") }; }
      const [s, c] = va.length <= vb.length ? [a, b] : [b, a];
      pick("series", s); pick("category", c); pick("value", nums[0]);
      return { shape: "seriesByCategory", roles: R, P, why: T(`a value for each "${s}" × "${c}" pair`, `每个“${s}” × “${c}” 配对一个值`) };
    }
    if (label.length >= 2 && !nums.length) { pick("row", label[0]); pick("col", label[1]); return { shape: "contingency", roles: R, P, why: T("two categorical fields: count the pairs", "两个类别字段：数每种组合") }; }
    if (label.length === 1 && nums.length >= 1) {
      const f = label[0], uniqueish = P[f].distinct === rows.length;
      if (uniqueish && nums.length > 1 && fields.length > 3) { pick("item", f); return { shape: "wide", roles: R, P, why: T("several fields per item", "每个条目多个字段") }; }
      if (uniqueish) {
        const vs = rows.map((d) => d[nums[0]]), sortedDesc = vs.every((v, i) => !i || !isNum(v) || !isNum(vs[i - 1]) || v <= vs[i - 1]);
        if (P[f].kind === "id" && !sortedDesc && rows.length > 30) { pick("item", f); pick("value", nums[0]); return { shape: "values", roles: R, P, why: T("one number per item, no order", "每个条目一个数，没有顺序") }; }
        const ranked = sortedDesc && rows.length > 3;
        pick(ranked || P[f].kind === "id" ? "item" : "category", f); pick("value", nums[0]);
        return { shape: ranked ? "ranked" : P[f].kind === "id" ? "ranked" : "byCategory", roles: R, P, why: ranked ? T(`rows sorted by "${nums[0]}"`, `行已按“${nums[0]}”排序`) : T(`one value per "${f}"`, `每个“${f}”一个值`) };
      }
      pick("group", f); pick("value", nums[0]); pick("item", itemF); return { shape: "distribution", roles: R, P, why: T(`many values per "${f}"`, `每个“${f}”有很多值`) };
    }
    if (nums.length === 1) { pick("value", nums[0]); pick("item", ids[0]); return { shape: "values", roles: R, P, why: T("one number per row", "每行一个数") }; }
    pick("item", ids[0] || strs[0]); return { shape: "wide", roles: R, P, why: T("mixed fields", "字段类型混合") };
  }

  /* ------------------------------------------------------------------ stats */
  function levelsOf(data, role, rows, f) {
    const order = data.order && data.order[role];
    const seen = uniq(rows.map(acc(f)).filter((v) => !isEmpty(v)).map((v) => (Array.isArray(v) ? v : [v])).flat());
    return order ? order.filter((v) => seen.includes(v)).concat(seen.filter((v) => !order.includes(v))) : seen;
  }
  function stats(data, shape, roles) {
    const rows = data.rows || [], S = { shape, n: rows.length, ordered: {} };
    (data.ordered || []).forEach((k) => (S.ordered[k] = true));
    const L = (role) => (roles[role] ? levelsOf(data, role, rows, roles[role]) : []);
    const labelsOf = (arr) => arr.map((v) => String(v));
    const vf = roles.value ? acc(roles.value) : null;
    const vals = vf ? rows.map(vf) : [];
    const nums = vals.filter(isNum);
    S.missing = vals.length ? 1 - nums.length / vals.length : 0;
    if (nums.length) {
      const xs = nums.slice().sort((a, b) => a - b), qn = (p) => xs[Math.round(p * (xs.length - 1))];
      S.domain = [xs[0], xs[xs.length - 1]]; S.negatives = xs[0] < 0; S.zeros = xs.includes(0); S.allEqual = xs[0] === xs[xs.length - 1];
      const iqr = qn(0.75) - qn(0.25); S.outliers = iqr > 0 && (xs[xs.length - 1] > qn(0.75) + 3 * iqr || xs[0] < qn(0.25) - 3 * iqr);
      const pos = xs.filter((x) => x > 0); S.logNeeded = pos.length > 2 && pos[pos.length - 1] / pos[0] > 1000;
      S.total = nums.reduce((a, b) => a + b, 0);
      S.zeroFar = xs[0] > 0 && xs[0] > 0.4 * xs[xs.length - 1];
      const dist = uniq(nums).length; S.discrete = dist <= 6 && nums.every((x) => Number.isInteger(x * 2));
      const m = data.measure || {};
      S.valueType = m.type || (m.domain && m.domain[0] === 0 && m.domain[1] === 1 ? "share" : nums.every((x) => Number.isInteger(x) && x >= 0) && !/score|rate|pass|rating/i.test(String(roles.value)) ? "count" : "number");
    } else S.valueType = "none";
    S.sameScale = true;
    const cats = L("category"), series = L("series"), rowsL = L("row"), colsL = L("col"), groups = L("group"), items = L("item");
    S.nC = cats.length; S.nS = series.length; S.nR = rowsL.length; S.nCol = colsL.length; S.nG = groups.length;
    S.nI = roles.item ? items.length : shape === "values" ? nums.length : shape === "byCategory" || shape === "partWhole" ? cats.length : rows.length;
    if (shape === "seriesByCategory") { const cells = S.nS * S.nC; S.density = cells ? nums.length / cells : 0; }
    if (shape === "contingency" || shape === "pairwise" || shape === "cube") { const cells = S.nR * S.nCol; const filled = new Set(rows.filter((d) => !vf || isNum(vf(d))).map((d) => d[roles.row] + "\u0000" + d[roles.col])).size; S.density = cells ? filled / cells : 0; S.total = S.total || rows.length; }
    if (shape === "contingency" && !vf) S.total = rows.length;
    if (shape === "distribution") { const by = new Map(); rows.forEach((d) => { const g = roles.group ? d[roles.group] : "_"; by.set(g, (by.get(g) || 0) + (isNum(vf(d)) ? 1 : 0)); }); S.minGroup = Math.min(...by.values()); S.maxGroup = Math.max(...by.values()); S.nG = S.nG || 1; }
    if (shape === "multivariate") { S.nF = (roles.fields || []).length; S.nI = rows.length; }
    if (shape === "paired") { S.nI = rows.length; const b = rows.map(acc(roles.before)), a = rows.map(acc(roles.after)); S.missing = 1 - rows.filter((_, i) => isNum(b[i]) && isNum(a[i])).length / Math.max(1, rows.length); }
    if (shape === "cube") S.hasShape = !!roles.shape;
    if (shape === "timeSeries") S.nT = L("time").length;
    S.hasCI = !!(roles.lo && roles.hi); S.hasLabel = !!roles.label; S.confusion = shape === "pairwise" && data.kind === "confusion"; S.roles = roles;
    if (shape === "hierarchy" && W.Trees) { try { const env = Object.assign({}, data, { roles }); S.trees = Object.fromEntries(W.Trees.viewsFor(env).map((v) => [v.view, v])); } catch (e) { /* the outline fallback still fits */ } }
    if (shape === "events" && W.Sequence && W.Sequence.fromShape) { try { const sd = W.Sequence.fromShape(Object.assign({}, data, { roles })), st = W.Sequence.describe(sd);
      S.seq = Object.fromEntries(["rail", "spine", "snake", "metro", "stem", "stepper"].map((l) => [l, W.Sequence.fits(st, l)])); S.seqBest = W.Sequence.suggest(sd).layout; } catch (e) { /* fallback scores */ } }
    if (shape === "sets") { const all = rows.flatMap((d) => d[roles.sets] || []); S.nSets = uniq(all).length; S.nI = rows.length; }
    if (shape === "hierarchy") { const ids = new Map(rows.map((d) => [d[roles.id], d])); const depth = (d, k = 0) => (d && d[roles.parent] != null && ids.has(d[roles.parent]) && k < 20 ? depth(ids.get(d[roles.parent]), k + 1) : k);
      S.depth = Math.max(0, ...rows.map((d) => depth(d))) + 1; const parents = new Set(rows.map((d) => d[roles.parent])); const lv = rows.filter((d) => !parents.has(d[roles.id])); S.leaves = lv.length; S.hasValue = !!roles.value; S.nI = rows.length;
      if (vf) S.missing = 1 - lv.filter((d) => isNum(vf(d))).length / Math.max(1, lv.length); }
    if (shape === "flow") { const ns = uniq(rows.flatMap((d) => [d[roles.source], d[roles.target]])); S.nNodes = ns.length; S.nI = rows.length;
      // ribbon density: the source → target pairs present out of all possible (near 1: every source feeds every target)
      const nS = uniq(rows.map((d) => d[roles.source])).length, nT = uniq(rows.map((d) => d[roles.target])).length; S.nLinks = uniq(rows.map((d) => d[roles.source] + "\u2192" + d[roles.target])).length; S.linkFill = nS && nT ? S.nLinks / (nS * nT) : 0; }
    if (shape === "network" || shape === "orderedRelations") { const N = (data.nodes || data.events || []).length, E = (data.edges || []).length; S.nNodes = N; S.nEdges = E; S.edgeDensity = N > 1 ? E / (N * (N - 1) / 2) : 0; S.nI = N; S.n = N; S.nC = (data.lanes || []).length; S.nTypes = (data.relations || uniq((data.edges || []).map((e) => e.type))).length; }
    if (shape === "events") { const ts = (data.rows || data.events || []).map((d) => +new Date(d[roles.start] ?? d.date ?? d.bin)).filter(Number.isFinite); S.days = ts.length ? (Math.max(...ts) - Math.min(...ts)) / 864e5 : 0; S.hasEnd = !!roles.end; S.nI = (data.rows || data.events || []).length; S.n = S.nI; }
    if (shape === "citedDocs") { S.nI = (data.claims || []).length; S.nDocs = (data.docs || []).length; }
    // label lengths: the labels the views will have to place
    const labs = labelsOf([...cats, ...series, ...rowsL, ...colsL, ...groups, ...(shape === "ranked" ? items : [])]);
    S.labelMax = labs.length ? Math.max(...labs.map((x) => x.length)) : 0;
    S.labelMean = labs.length ? labs.reduce((a, x) => a + x.length, 0) / labs.length : 0;
    S.cjk = labs.some((x) => CJK.test(x));
    // text abundance
    const tf = roles.text ? acc(roles.text) : null;
    if (tf) { const lens = rows.map((d) => String(tf(d) ?? "").length); const mean = lens.reduce((a, b) => a + b, 0) / Math.max(1, lens.length); S.textMean = Math.round(mean); S.text = mean > 220 ? "long" : "short"; S.nI = rows.length; }
    else S.text = "none";
    return S;
  }

  /* ------------------------------------------------------------------ public */
  function describe(data) {
    const inf = infer(data || {});
    const shape = data.shape === "tree" ? "hierarchy" : data.shape || inf.shape;
    const roles = Object.assign({}, inf.shape === shape ? inf.roles : {}, data.roles || {});
    const fields = new Set((data.rows || []).slice(0, 50).flatMap((r) => (r && typeof r === "object" ? Object.keys(r) : [])));
    const named = (re) => [...fields].find((f) => re.test(f));
    if (!roles.lo && named(/^(lo|ci_?lo|lower|low)$/i) && named(/^(hi|ci_?hi|upper|high)$/i)) { roles.lo = named(/^(lo|ci_?lo|lower|low)$/i); roles.hi = named(/^(hi|ci_?hi|upper|high)$/i); }
    if (!roles.n && roles.lo && named(/^(n|count|runs)$/i)) roles.n = named(/^(n|count|runs)$/i);
    if (!roles.label && shape === "values" && named(/^(label|truth|correct|y_?true)$/i)) roles.label = named(/^(label|truth|correct|y_?true)$/i);
    return { shape, roles, stats: stats(data, shape, roles), why: data.shape ? T("given", "已指定") : inf.why, inferred: inf.shape };
  }
  function validate(data, want) {
    const errors = [], warnings = [];
    if (!data || typeof data !== "object") return { ok: false, shape: null, errors: [T("Data must be an object.", "数据必须是一个对象。")], warnings };
    const d = describe(data), shape = want || d.shape, def = BY.get(shape);
    if (!def) return { ok: false, shape, errors: [T(`Unknown shape "${shape}".`, `未知的数据形状“${shape}”。`)], warnings };
    const structural = { events: data.events, edges: data.edges, lanes: data.lanes, nodes: data.nodes, docs: data.docs, claims: data.claims };
    const rows = data.rows || [];
    const fieldsSeen = new Set(rows.slice(0, 200).flatMap((x) => (x && typeof x === "object" ? Object.keys(x) : [])));
    for (const role of def.roles.req) {
      if (role in structural || ["events", "edges", "nodes", "docs", "claims"].includes(role)) { if (!Array.isArray(data[role]) || !data[role].length) errors.push(T(`"${role}" is required and must be a non-empty list.`, `需要“${role}”，且必须是非空列表。`)); continue; }
      const f = d.roles[role];
      if (!f) { errors.push(T(`Role "${role}" is not set (roles.${role} = "<field>").`, `没有设置角色“${role}”（roles.${role} = "<字段名>"）。`)); continue; }
      const list = Array.isArray(f) ? f : [f];
      list.forEach((x) => { if (typeof x === "string" && !fieldsSeen.has(x)) errors.push(T(`Field "${x}" (role ${role}) is not in the rows.`, `行里没有字段“${x}”（角色 ${role}）。`)); });
    }
    if (d.roles.value && rows.length) {
      const bad = rows.filter((x) => !isEmpty(x[d.roles.value]) && !isNum(x[d.roles.value])).length;
      if (bad) errors.push(T(`${bad} value(s) in "${d.roles.value}" are not numbers.`, `“${d.roles.value}” 里有 ${bad} 个值不是数字。`));
      const miss = rows.filter((x) => isEmpty(x[d.roles.value])).length;
      if (miss) warnings.push(T(`${miss} missing value(s): views show them as missing, never as 0.`, `${miss} 个缺失值：视图显示为缺失，不会当成 0。`));
    }
    if (shape === "partWhole" && d.stats.negatives) errors.push(T("Parts of a whole can't be negative.", "整体的组成部分不能是负数。"));
    if (shape === "seriesByCategory" && rows.length) {
      const keys = rows.map((x) => x[d.roles.series] + "\u0000" + x[d.roles.category]); const dup = keys.length - new Set(keys).size;
      if (dup) warnings.push(T(`${dup} duplicate series × category pair(s); the last one wins.`, `有 ${dup} 个重复的系列 × 类别配对；以最后一个为准。`));
    }
    if (shape === "hierarchy") { const ids = new Set(rows.map((x) => x[d.roles.id])); const orphans = rows.filter((x) => x[d.roles.parent] != null && !ids.has(x[d.roles.parent])).length; if (orphans) warnings.push(T(`${orphans} row(s) point at a parent that isn't there.`, `${orphans} 行指向不存在的上级。`)); }
    if (shape === "orderedRelations" || shape === "network") { const ids = new Set((data.events || data.nodes || []).map((x) => x.id)); const dang = (data.edges || []).filter((e) => !ids.has(e.from ?? e.source) || !ids.has(e.to ?? e.target)).length; if (dang) warnings.push(T(`${dang} edge(s) point at an unknown id.`, `${dang} 条边指向未知的 id。`)); }
    if (want && d.inferred && d.inferred !== want && !data.shape) warnings.push(T(`The rows look more like "${d.inferred}".`, `这些行更像“${d.inferred}”。`));
    return { ok: !errors.length, shape, errors, warnings, stats: d.stats, roles: d.roles };
  }
  function recommend(data, ctx = {}) {
    const d = data && data.stats ? data : describe(data), def = BY.get(d.shape);
    if (!def) return [];
    const out = def.views.map((v, i) => { let f; try { f = v.fit(d.stats, ctx); } catch (e) { f = no("Could not check: " + e.message, "无法检查：" + e.message); } return { view: v.v, ok: f.ok, score: f.ok ? f.score - i * 0.001 : -1, why: f.why, rank0: i }; });
    const ranked = out.filter((x) => x.ok).sort((a, b) => b.score - a.score).concat(out.filter((x) => !x.ok));
    if (ranked[0] && ranked[0].ok) ranked[0].best = true;
    return ranked;
  }
  // levels of a role in the data's order (explicit order first, then first seen)
  function levels(data, role) { const d = describe(data); return d.roles[role] ? levelsOf(data, role, data.rows || [], d.roles[role]) : []; }

  global.DataShapes = { list: SHAPES, get: (id) => BY.get(id), describe, validate, recommend, levels, profile, glyph: (id) => GLYPH[id] || "", T };
})(typeof window !== "undefined" ? window : globalThis);
