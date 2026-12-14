/* The features every template registers for the block walkthrough (block-tour.js), one group per template. Each
   entry: id, order (smaller first), find(root) → the control(s) in that block, title and text [EN, 中]. Only
   features present and visible in a block become steps, so registering is free for blocks that lack them.
   A template may instead register from its own file: (window.BlockTourFeatures ||= []).push({ … }). */
(function (global) {
  const F = global.BlockTourFeatures = global.BlockTourFeatures || [];
  const add = (f) => { const i = F.findIndex((x) => x.id === f.id); if (i >= 0) F[i] = f; else F.push(f); };
  const q = (sel) => (root) => root.querySelectorAll(sel);
  const head = (sel) => (root) => root.querySelectorAll(`:scope > .ph-head ${sel}`);
  // the choices of a switch, "A · B · C" (at most five), and the label written just before it
  const opts = (b) => { const t = [...b.querySelectorAll("button")].map((x) => x.textContent.trim()).filter(Boolean); return t.slice(0, 5).join(" · ") + (t.length > 5 ? " …" : ""); };
  const label = (b) => { const p = b.previousElementSibling, t = p && !p.matches("button, .seg, .tabs") ? p.textContent.trim() : ""; return t && t.length <= 24 ? t : b.getAttribute("aria-label") || ""; };
  const body = (sel) => (root) => { const b = root.querySelector(":scope > .ph-body") || root; return b.querySelectorAll(sel); };

  /* ---- gallery shell (templates/gallery): the panel header and its edges ---- */
  add({ id: "block-move", order: 102, find: head(".ttl"),
    title: ["Move it", "移动"], text: ["Drag the header to move the block to another place on the board; double-click the header to maximize it.", "拖动标题栏把这一块移到别处；双击标题栏放大。"] });
  // the rules chip and </> sit side by side: one step lights both (either may be missing, e.g. in site mode)
  add({ id: "block-source", order: 104, find: head(".js-rules, .rv-codebtn:not(.none)"), with: (el) => el.parentElement.querySelectorAll(".rv-codebtn:not(.none)"),
    title: ["Rules and code", "规则与代码"], text: (el) => { const h = el.parentElement, r = h.querySelector(".js-rules"), c = h.querySelector(".rv-codebtn:not(.none)"), n = r ? r.textContent.trim() : "";
      return [[r && `☰ ${n}: the skill rules this block demonstrates, each with its SKILL.md section.`, c && "</> opens the files and functions that draw it, at their own lines."].filter(Boolean).join(" "),
        [r && `☰ ${n}：这一块演示的 skill 规则，各自标着 SKILL.md 的章节。`, c && "</> 打开画这一块的文件和函数，直接定位到对应的行。"].filter(Boolean).join("")]; } });
  add({ id: "block-zoomed", order: 107, find: head(".phz .zp"),
    title: ["Zoomed", "已缩放"], text: ["This block's content is zoomed; click the percentage to go back to 100%.", "这一块的内容缩放过；点百分比回到 100%。"] });
  add({ id: "block-window", order: 108, find: head(".js-max"), with: (el) => el.parentElement.querySelectorAll(".js-hide"),
    title: ["Maximize or hide", "放大或隐藏"], text: ["⤢ fills the window with this block; {Esc} restores it. ✕ hides it; the Panels menu at the top of the page brings it back.", "⤢ 让这一块占满窗口，按 {Esc} 还原。✕ 隐藏它，页面顶部的“面板”菜单可以找回来。"] });
  add({ id: "block-more", order: 110, find: head(".js-more"),
    title: ["Zoom and more", "缩放和更多"], text: (b) => {
      const folded = [...b.parentElement.querySelectorAll(".js-max, .js-hide, .rv-codebtn")].some((x) => !x.offsetWidth);
      return [`⋯ zooms the block's content from 70% to 150% (a sheet shows more rows, a small chart reads larger)${folded ? "; in a narrow block it also holds the header tools that don't fit" : ""}.`,
        `⋯ 把这一块的内容缩放到 70%–150%（表格能看到更多行，小图看得更清楚）${folded ? "；块窄时，放不下的标题栏工具也收在这里" : ""}。`]; } });
  add({ id: "block-resize", order: 112, find: (root) => root.querySelectorAll(":scope > .rz.se"),
    title: ["Resize", "调整大小"], text: ["Drag this corner, or the right or bottom edge: the content refits while you drag. Double-click the bottom edge to give the height back.", "拖动这个角，或右边、下边：内容边拖边重新排布。双击下边缘恢复原来的高度。"] });

  /* ---- controls (templates/controls): cases, segmented switches, folds, search ---- */
  add({ id: "cases", order: 20, find: body(".chx-cases, .c2x-cases, .fit-cases, .cmp-cases, .kpg-tools"),
    title: ["Cases", "情形"], text: (b) => { const o = opts(b);
      return [`The same block with other data${o ? ` (${o})` : ""}: check that it still reads well.`, `同一块换上别的数据${o ? `（${o}）` : ""}，看它是否依然好读。`]; } });
  add({ id: "view-switch", order: 22, find: body(".dv-cards, .trg-bar .seg, .js-form"),
    title: ["Views", "视图"], text: ["Switch how the same data is drawn; the marks glide to their new places, your selection stays.", "换一种画法显示同一份数据；标记平滑移到新位置，选中的内容保留。"] });
  add({ id: "seg", order: 24, find: body(".seg, .tabs"),
    title: (b) => label(b) || ["Options", "选项"], text: (b) => { const o = opts(b);
      return [`${o ? o + ": " : ""}one choice at a time; the block redraws in place.`, `${o ? o + "：" : ""}一次选一项，这一块原地重画。`]; } });
  add({ id: "search", order: 26, find: body("input[type=search], .k-search input, .trg-bar input"),
    title: ["Search", "搜索"], text: ["Type to find: matches light up and the view opens the way to them; {Esc} clears.", "输入关键词：匹配的会点亮，视图会展开到它们；按 {Esc} 清空。"] });
  add({ id: "fold", order: 70, find: body(".k-fold, .rt-fold, .sc-more, .sc-fold, .co-fold, .sq-more-btn, .dt-more:not(:empty), .sc-dmore, .tr-cb, .lb-rg-more"),
    title: ["More, folded", "折叠的其余部分"], text: (b) => { const n = (b.textContent.match(/\+\s?\d+|\d+/) || [""])[0];
      return [`The quiet rest is folded${n ? ` (${n.replace(/^\+?/, "+")})` : ""}: click to open it, again to fold it back. The important part stays open.`, `次要的部分折叠起来了${n ? `（${n.replace(/^\+?/, "+")}）` : ""}：点一下展开，再点收起。重要的部分始终展开。`]; } });

  /* ---- charts (templates/charts): legend, hover card and pin, restyle, download ---- */
  add({ id: "chart-hover", order: 30, find: body(".chx-host svg.ch-svg, .chx-host svg, .ch svg, .c2x-body svg, .kpg-chart svg, .lbp-fill svg"),
    title: ["Hover, click to pin", "悬停，点击固定"], text: ["Hover a mark for its card. Click to pin the card: the chart holds still and you can copy from it. {Esc} or an empty click lets go.", "悬停在标记上看卡片。点击固定卡片：图表不动，可以复制里面的内容。按 {Esc} 或点空白处取消。"] });
  add({ id: "chart-legend", order: 32, find: body(".ch-legend, .nm-legend, .sq-legend, .ll-legend, .sc-legend, .trg-legend"),
    title: ["Legend", "图例"], text: ["Hover an entry to light its marks; click to pin it or to show and hide it.", "悬停在图例上点亮对应的标记；点击固定，或显示 / 隐藏它。"] });
  add({ id: "chart-restyle", order: 33, find: body(".c2-legend, .c2-li"),
    title: ["Restyle a group", "改样式"], text: ["Click a group in the key: pick its colour and marker (logo or shape). Every chart of these groups follows, and it is remembered.", "点图例里的一组：选它的颜色和标记（logo 或形状）。本页显示这些组的图表一起变，并会记住。"] });
  add({ id: "chart-download", order: 80, find: body(".ch-dl, .nm-dl"),
    title: ["Download", "下载"], text: ["⤓ saves this chart as SVG or PNG, at the size you see.", "⤓ 把这张图按当前大小保存为 SVG 或 PNG。"] });

  /* ---- sheets (templates/table): rows that fit, sort, columns, frozen labels ---- */
  add({ id: "sheet-rows", order: 40, find: body(".js-per"),
    title: ["Rows that fit", "按区块显示行数"], text: ["Fit shows as many rows as the block holds (resize it for more); 10 / 25 / 50 / All page through instead.", "“适应”按区块大小显示行数（拉大区块看更多）；10 / 25 / 50 / 全部则分页显示。"] });
  add({ id: "sheet-sort", order: 41, find: body(".js-sortm"),
    title: ["Sort", "排序"], text: ["Click a column header to sort (again: descending, a third time: off); shift-click adds a key. This menu reorders or removes keys, and can undo.", "点列标题排序（再点降序，第三次取消）；Shift 点击再加一个条件。这个菜单可以调整、删除排序条件，也能撤销。"] });
  add({ id: "sheet-columns", order: 42, find: body(".js-colm"),
    title: ["Columns", "列"], text: ["Show, hide and reorder columns. Drag a header's edge to resize a column, or drag the header to move it.", "显示、隐藏或调整列的顺序。拖表头边缘改列宽，拖表头移动列。"] });
  add({ id: "sheet-frozen", order: 43, find: body("th.dt-first, .nm-corner, th.dt-corner"),
    title: ["Frozen labels", "冻结的标签"], text: ["The header row and the first column stay put while you scroll either way, so every cell keeps its name.", "横向、纵向滚动时，表头和第一列都不动，每个单元格都知道自己是哪一行哪一列。"] });
  add({ id: "sheet-cellview", order: 44, find: body(".js-cmenu"),
    title: ["Cell view", "单元格视图"], text: ["Switch how this column shows its cells: number, bracket, box plot or list.", "切换这一列的显示方式：数字、区间、箱线图或列表。"] });
  add({ id: "sheet-pager", order: 45, find: body(".js-pg"),
    title: ["Pages", "翻页"], text: ["Step through the rows a page at a time; the count says where you are.", "一页一页地翻看；数字告诉你看到了哪里。"] });

  /* ---- many items (templates/item-matrix, templates/nebula) ---- */
  add({ id: "matrix-cells", order: 30, find: body(".imx-grid"),
    title: ["One cell per item", "一格一个条目"], text: ["Hover a cell for the item's card; click to keep it and open the item. {Esc} returns.", "悬停在格子上看条目卡片；点击固定并打开条目。按 {Esc} 返回。"] });
  add({ id: "matrix-reorder", order: 35, find: body(".js-ord, .js-gf"),
    title: ["Order", "顺序"], text: ["Original order, highest first, or A to Z: each row re-sorts and the cells glide (O).", "原始顺序、从高到低或按名称：每一行重新排序，格子滑到新位置（O）。"] });
  add({ id: "nebula", order: 30, find: body(".nb canvas, .nbg-host canvas, .nbl-host canvas"),
    title: ["The cloud", "星云"], text: ["Every item is one star. Move over it: a small lens magnifies; hover a star for its card, click to keep it while the rest keeps drifting; {Esc} returns.", "每个条目是一颗星。移动指针：一个小透镜轻微放大；悬停看卡片，点击固定，其余继续漂动；按 {Esc} 返回。"] });
  add({ id: "nebula-legend", order: 32, find: body(".nb-legend"),
    title: ["Groups", "分组"], text: ["Hover a group to light its stars; click to keep only it.", "悬停在分组上点亮它的星；点击只看这一组。"] });
  add({ id: "nebula-list", order: 36, find: body(".nb-listbtn"),
    title: ["As a list", "列表"], text: ["The same items as a readable list, for screen readers and copying.", "同样的条目以列表显示，便于读屏和复制。"] });

  /* ---- trees (templates/trees): fold, expand, zoom and pan ---- */
  add({ id: "tree-expand", order: 50, find: body(".js-ex, .js-fo"),
    title: ["Open and fold", "展开与折叠"], text: ["Open every branch, or fold back to the first view. A small triangle opens one branch.", "全部展开，或折回初始视图。小三角只开一个分支。"] });
  add({ id: "tree-canvas", order: 52, find: body(".trg-body svg, .tg-svg, .bt-canvas"),
    title: ["Zoom and pan", "缩放与平移"], text: ["Scroll or pinch to zoom, drag to pan; hover a node for its card, click to pin it; {Esc} returns.", "滚动或双指缩放，拖动平移；悬停看节点卡片，点击固定；按 {Esc} 返回。"] });

  /* ---- timelines and sequences (templates/relation-timeline, templates/sequence) ---- */
  add({ id: "timeline-zoom", order: 50, find: body(".js-fit, .js-sqzf, .js-zoom, .js-sqzi"),
    title: ["Zoom the time axis", "缩放时间轴"], text: ["Zoom in on a stretch of time, or Fit to see it all; drag the track to pan.", "放大一段时间，或“适应”看全部；拖动轨道平移。"] });
  add({ id: "timeline-focus", order: 52, find: body(".js-focus, .js-view"),
    title: ["Focus", "聚焦"], text: ["Focus one thread: everything else fades but stays in place for context.", "聚焦一条线索：其余的淡出，但留在原处作为背景。"] });
  add({ id: "play", order: 55, find: body(".js-play, .rt-play, .ll-play, .js-mplay"),
    title: ["Play", "播放"], text: ["Play steps through in order, one block at a time; drag the scrubber to jump, {←} {→} step.", "播放按顺序逐步展示；拖动进度条跳转，{←} {→} 单步。"] });

  /* ---- schedules, comparisons, KPIs ---- */
  add({ id: "calendar-nav", order: 50, find: body(".js-today, .js-prev"),
    title: ["Move in time", "前后翻"], text: ["Previous, next and Today move the calendar; events keep their colours.", "上一段、下一段和“今天”切换日历；事件颜色不变。"] });
  add({ id: "compare-slider", order: 50, find: body(".cmp-slider"),
    title: ["Drag to compare", "拖动对比"], text: ["Drag the divider to wipe between before and after; Blink flips between them in place.", "拖动分隔线在前后之间切换；“闪烁”原地交替显示。"] });
  add({ id: "kpi-tiles", order: 30, find: body(".kp-strip, .chx-kpis, .kpg-cases"),
    title: ["Numbers with their base", "带基数的数字"], text: ["Each tile is one number with what it counts and its change; hover a tile for how it was computed.", "每个数字块是一个数及其基数和变化；悬停看它是怎么算的。"] });
  add({ id: "story-steps", order: 54, find: body(".an-btn.pri, .kpg-steps"),
    title: ["Step through the story", "逐步讲述"], text: ["Next and Back move one finding at a time; the chart marks what each step says.", "“下一步”“上一步”一次讲一个发现；图上标出这一步说的内容。"] });

  /* ---- owner decisions (templates/decisions) ---- */
  add({ id: "decisions-filter", order: 30, find: body(".od-filters"),
    title: ["Where the answers stand", "答到哪儿了"], text: ["The bar and the counts say how many are answered, deferred and waiting; a pill shows only those questions.", "进度条和数字说明已回答、已推迟和待决定各有几个；点一个标签只看那些问题。"] });
  add({ id: "decisions-pick", order: 40, find: (root) => { const o = body(".od-q:not(.od-fold) .od-opts")(root); return o.length ? [o[0]] : []; },
    title: ["Preview, then pick", "先预览，再选择"], text: ["Hover an option: the line above says what it means. Click picks it (again: takes it back); the question folds when you leave it. {←} {→} move between options.", "把鼠标移到方案上，上面那行会说明它意味着什么。点击即选（再点取消）；离开后问题折叠。{←} {→} 在方案间移动。"] });
  add({ id: "decisions-change", order: 42, find: (root) => { const r = body(".od-fold .od-row")(root); return r.length ? [r[0]] : []; },
    title: ["Change an answer", "修改答案"], text: ["A folded line is an answer: click it (or Change) to open it again; {Esc} or a click on nothing folds it back.", "折叠的一行就是一个答案：点它（或“修改”）重新打开；按 {Esc} 或点空白处折回去。"] });
  add({ id: "decisions-defer", order: 44, find: (root) => { const d = body('.od-q [data-act="defer"]')(root); return d.length ? [d[0]] : []; },
    title: ["Not now", "先不决定"], text: ["Defer folds a question for later; the recommended option stands meanwhile, and a click reopens it.", "“推迟”把问题折起来以后再定；在此之前按推荐方案，点一下可重新打开。"] });
  add({ id: "decisions-copy", order: 70, find: body('.od-tools [data-act="copy"]'),
    title: ["Take the answers with you", "把答案带走"], text: ["Copy answers puts one line per question on the clipboard, for whoever acts on them; picks are saved in this browser and, on a served site, sent.", "“复制答案”把每个问题一行放到剪贴板，交给执行的人；选择保存在这个浏览器里，有服务器时也会发送。"] });
})(window);
