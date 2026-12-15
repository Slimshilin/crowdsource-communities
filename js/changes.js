/* What changed: every change since 8 Dec 2026, grouped by area, each with a link to where it can be tried.
   Numbers that can be counted from the data are counted live, so the page stays true after later edits. */
(function () {
  const { $, $$, esc, T, toast } = S;

  const AREAS = [
    { k: "swd", t: ["15 Dec: the latest Slim Web Design", "12 月 15 日：最新的 Slim Web Design"] },
    { k: "pass9", t: ["9 Dec: easier to use", "12 月 9 日：更易用"] },
    { k: "sort", t: ["Sorted by how you take part", "按参与方式分类"] },
    { k: "opps", t: ["Opportunities page", "参与机会页"] },
    { k: "home", t: ["Home", "首页"] },
    { k: "data", t: ["Data refresh", "数据更新"] },
    { k: "detail", t: ["Matching and details", "匹配与详情"] },
    { k: "limit", t: ["Still limited", "仍有局限"] },
  ];

  /* go: a hash to open; act: a named action instead of a link */
  function items(S) {
    return [
      { a: "swd", t: ["A website, laid out like the design's live demo", "按设计语言的在线示例改成网站布局"], go: "#home",
        d: ["The rail now carries the brand and search at the top and the Guide, colour, language and theme switches at its foot. Every section opens with a title and one sentence on what it is for, and ends with a site footer. Home is a front page: a headline and search, one call worth a look, where to start, the next deadlines and how it works. Blocks no longer resize or maximise. Add ?layout=top to the address to see the same site under one top bar.",
            "左侧导航顶部是站名和搜索，底部是导览、配色、语言和主题切换。每个分区开头有标题和一句说明，结尾有网站页脚。首页改为门户：大标题和搜索、一条值得一看的征集、从哪里开始、最近的截止日期和使用方法。区块不再可调整大小或放大。在地址后加 ?layout=top 可看到顶部导航栏版本。"] },
      { a: "swd", t: ["Communities: overview, answer, list", "社区页：总览、简要、列表"], go: "#directory", sel: '[data-pid="brief"]',
        d: ["One square per community with the selected one answered beside it, opening on the most useful entry; below, every community as cards or a list (one component, two views) with search and counted filters.",
            "每个社区一个方块，选中的社区在旁边给出简要信息，打开时已选好最值得看的条目；下方以卡片或列表显示全部社区（同一组件的两种视图），带搜索和计数筛选。"] },
      { a: "swd", t: ["Timeline as a gantt chart", "时间线改为甘特图"], go: "#timeline", sel: '[data-pid="tl"]',
        d: ["The next 12 weeks and each community's history now use the design's gantt chart: names inside or beside bars, never cut, hover cards, drag to zoom, open or later in their own tones.",
            "未来 12 周和每个社区的历史改用设计语言的甘特图：名称放在条内或旁边、不被截断，有悬停卡片，可拖动放大，正在开放和稍后开放用不同色调。"] },
      { a: "swd", t: ["Details in a side drawer", "详情在侧边抽屉中"], go: "#table",
        d: ["A community's whole entry opens in the design's drawer beside any section; drag its edge to resize, Esc folds it, and the address keeps it so a link reopens it.",
            "社区的完整条目在任意分区旁边的抽屉中打开；拖动边缘可调整宽度，按 Esc 收起，地址会记住它，链接可直接重新打开。"] },
      { a: "swd", t: ["Charts and diagrams from the design", "图表和示意图来自设计语言"], go: "#about", sel: '[data-pid="flow"]',
        d: ["What each format gives back is a sankey chart, how the list is made and how a match is scored are flow diagrams, and the counts are KPI tiles that open their lists.",
            "每种方式的回报改为桑基图，列表如何整理和匹配如何计分改为流程图，数字改为可以打开对应列表的 KPI 卡片。"] },
      { a: "swd", t: ["Opens from disk", "可直接从磁盘打开"], act: "none",
        d: ["The data also ships as data/data.js, written from the JSON files by scripts/build_data_js.py, so the site works without a server.",
            "数据同时以 data/data.js 发布（由 scripts/build_data_js.py 从 JSON 文件生成），网站无需服务器也能运行。"] },
      { a: "pass9", t: ["Home fits one screen", "首页一屏看完"], go: "#/home", sel: ".hpaths",
        d: ["The headline, search, four counts and one call worth a look, then where to start for who you are, then what closes soon. The formats-to-credit chart moved to About, the weekly deadline chart gave way to the timeline's next 12 weeks, and company hackathons are linked from the footer and listed at the end of Opportunities.",
            "标题、搜索、四个数字和一个值得一看的征集，接着是按身份出发的入口，然后是即将截止。参与方式与回报的流向图移到“关于”页，每周截止柱状图由时间线的“未来 12 周”取代，公司黑客松在页脚有链接，并列在参与机会页末尾。"] },
      { a: "pass9", t: ["The timeline opens on the next 12 weeks", "时间线默认显示未来 12 周"], go: "#/timeline", sel: "#tl",
        d: ["One row per dated call, soonest deadline first, each bar from when the call opens to when it closes. Each community's whole history is one click away (since 2023, since 2020, all years).",
            "每个限期征集一行，最早截止的在前，条从征集开放画到截止。每个社区的完整历史一键可看（2023 年起、2020 年起、全部年份）。"] },
      { a: "pass9", t: ["Matching keeps your wishes", "匹配尊重你的要求"], go: "#/match",
        d: [`What you want back and how you want to take part now come first: a community that misses one ranks below every community that meets them, under a divider that says what it misses. Specific words from your description, such as “chemistry”, are worth ${Match.WEIGHTS.words} points instead of 15.`,
            `你希望的回报和参与方式现在优先：缺少其中一项的社区排在所有满足要求的社区之后，分隔线会注明缺少什么。描述中的具体词（如 chemistry）现在占 ${Match.WEIGHTS.words} 分，原来是 15 分。`] },
      { a: "pass9", t: ["Search puts the original first", "搜索把原版放在最前"], act: "palette",
        d: ["Typing a name, short name or alias puts that entry first. When several names match equally, the one other entries mention more and the longest-running one comes first, so “last exam” starts with Humanity's Last Exam.",
            "输入名称、简称或别名会把该条目排在最前。多个名称同样匹配时，被其他条目提到更多、运行时间更长的排在前面，所以搜 “last exam” 会先出现 Humanity's Last Exam。"] },
      { a: "pass9", t: ["A filter column on Communities", "社区页的筛选栏"], go: "#/directory", sel: "#facets",
        d: ["Status, how you take part, what you get and experience sit beside the overview with a count on every choice; the rest fold under More filters. On phones the column folds behind one button.",
            "状态、参与方式、回报和经验要求放在总览旁边，每个选项都有数字；其余的折叠在“更多筛选”里。手机上整栏收在一个按钮后面。"] },
      { a: "pass9", t: [`Calls that are not confirmed (${S.unconf})`, `未确认的征集（${S.unconf} 个）`], go: "#/opps?w=check",
        d: ["A call that rests on a secondary source or a page that could not be read is listed as not confirmed and left out of every open count. Humanity's Last Exam is “Status unclear” again: its question submissions could not be confirmed.",
            "依据二手来源或无法读取页面的征集标为“未确认”，不计入任何开放数量。Humanity's Last Exam 重新标为“状态待确认”：无法确认它是否仍接受新题。"] },
      { a: "pass9", t: ["A shorter menu, clearer table", "更短的菜单，更清楚的表格"], go: "#/table",
        d: ["Candidates (the review queue) and the account preview left the menu; both are linked from About. The table shows dates as “9 Dec” like the rest of the site and gives names room. On phones the guide sits in the top bar instead of floating over the page.",
            "待核实候选（审核队列）和账号预览移出菜单，在“关于”页有链接。表格日期改为与全站一致的“12月9日”格式，并给名称留出空间。手机上导览按钮放在顶栏，不再浮在页面上。"] },
      { a: "sort", t: ["Eleven formats in four groups", "四组共十一种参与方式"], go: "#/about?s=formats",
        d: ["The old “kind” mixed what a project makes with how you join it. Now every entry and every call has a format: tasks and questions, open source, quick crowd tasks, competitions, hackathons, bounties, grants, fellowships, research groups, volunteer projects, and courses and clubs.",
            "原来的“类型”把项目做什么和怎么参与混在一起。现在每个条目和每个征集都有参与方式：出题与任务、开源贡献、轻量众包、竞赛、黑客松、悬赏、资助、fellowship、研究社区、志愿项目，以及课程与社团。"] },
      { a: "sort", t: ["What the work becomes, as a second axis", "“成果是什么”成为第二个维度"], go: "#/directory?bd=environment",
        d: ["Benchmark, dataset, RL environment, software, model, research, apps, or your own skills. A competition that builds a benchmark and a task call for one are now told apart.",
            "Benchmark、数据集、RL environment、软件、模型、研究、应用，或个人技能。为 benchmark 办的竞赛和为它征集任务现在可以区分开。"] },
      { a: "sort", t: ["How the formats differ, side by side", "各种方式的并排比较"], go: "#/about?s=formats", sel: "#formats",
        d: ["One table: who can take part, the time it takes, team size and the usual reward, with counts that open the matching rows. Hovering any format tag shows the same summary.",
            "一张表：谁能参加、需要多久、团队规模和常见回报，数字可打开对应的行。悬停任何参与方式标签也会显示同样的摘要。"] },
      { a: "opps", t: [`${S.opps} opportunities in one list`, `${S.opps} 个机会集中在一张列表`], go: "#/opps",
        d: ["Every call plus every community you can join without a call, one row each, replacing the old Open calls page. Old links still work.",
            "所有征集，加上无需征集即可加入的社区，每个一行，取代原来的征集页。旧链接仍然有效。"] },
      { a: "opps", t: ["A simpler filter bar", "更简洁的筛选栏"], go: "#/opps",
        d: ["One filter bar on top (a pill per question, picked choices as removable chips), rows grouped by when you can start, and the selected one on the right with its deadline, reward and call page. Arrow keys move through rows. On smaller screens the details open in the side panel.",
            "顶部一条筛选栏（每个问题一个按钮，已选项显示为可删除的标签），列表按什么时候能开始分组，右边显示选中的机会：截止日期、回报和征集页面。方向键可上下移动。小屏幕上详情会在侧边面板打开。"] },
      { a: "opps", t: ["Quick picks", "快速筛选"], go: "#/opps?cr=coauthor",
        d: ["One click for closing in 14 days, co-authorship, paid or prizes, beginner-friendly, and no application needed.",
            "一键筛选：14 天内截止、论文署名、有报酬或奖金、新手友好、无需申请。"] },
      { a: "opps", t: ["Rewards on every row", "每行都写明回报"], go: "#/opps?g=format",
        d: [`${S.rewards} calls now state their reward in plain words, such as “$2,000 per task and co-authorship” or “£15,000 stipend”, in English and Chinese.`,
            `${S.rewards} 个征集现在用直白的话写明回报，例如“每个任务 2,000 美元并署名”或“1.5 万英镑津贴”，中英文都有。`] },
      { a: "home", t: ["One type scale and shipped fonts", "统一字号并内置字体"], go: "#/home",
        d: ["Inter and JetBrains Mono ship with the site; text uses nine sizes and three weights, every caps label one style, and corners follow the height of each shape.",
            "网站内置 Inter 和 JetBrains Mono 字体；文字只用九种字号和三种字重，所有大写小标签同一种样式，圆角大小随形状高度变化。"] },
      { a: "home", t: ["A front page for the public", "面向公众的首页"], go: "#/home", sel: ".hstats",
        d: ["One headline, one search, four numbers that open filtered lists, and a card to page through calls worth a look.",
            "一个标题、一个搜索框、四个可以点开筛选列表的数字，以及一张可以翻看值得关注的征集的卡片。"] },
      { a: "home", t: ["Four ways in", "四种参与方式"], go: "#/about?s=formats", sel: "#formats",
        d: ["The eleven formats in four groups, each with today's open count. Since 9 Dec the same counts are in the formats table on About, linked from Home.",
            "四组共十一种参与方式，每种显示今天开放的数量。自 12 月 9 日起，同样的数字放在“关于”页的参与方式表中，首页有链接。"] },
      { a: "home", t: ["Two charts", "两张图表"], go: "#/about?s=flow", sel: "#flow",
        d: ["What each format gives back (a flow from formats to credit kinds; click a band to open those rows) is on About since 9 Dec. Deadlines per week gave way to the timeline's next 12 weeks.",
            "每种方式的回报（从参与方式流向回报类型，点击一条线打开对应的行）自 12 月 9 日起放在“关于”页。每周截止柱状图由时间线的“未来 12 周”取代。"] },
      { a: "home", t: ["Company hackathons in their own block", "公司黑客松单独成块"], go: "#/opps?h=company",
        d: ["Events run by companies (Kaggle, Devpost, Starfield Labs, Mistral, Hartford) are marked host: company, kept out of the main counts and listed together at the end of Opportunities; Home links to them.",
            "公司举办的活动（Kaggle、Devpost、Starfield Labs、Mistral、Hartford）标为 host: company，不计入主要数字，集中列在参与机会页末尾，首页有链接。"] },
      { a: "detail", t: ["Accounts (preview)", "账号（预览版）"], go: "#/account",
        d: ["Sign up as a contributor or organizer, follow formats, topics and communities, choose alerts, see what your alerts would include, and save events you list. In this preview it all stays in the browser; a sign-in service plugs into js/auth.js later.",
            "可以以贡献者或组织者身份注册，关注参与方式、领域和社区，选择提醒方式，查看提醒会包含什么，并保存你提交的活动。预览版的数据都留在浏览器中；之后可以在 js/auth.js 接入登录服务。"] },
      { a: "data", t: ["Deadlines count from today", "截止日期按今天计算"], go: "#/about?s=formats",
        d: ["Before, the site counted days from the date the data was last edited, so a call that closed on 6 Dec still read “closes today” two days later. Now it uses the reader's date, and statuses follow the call dates by fixed rules, shown as a ladder on the About page.",
            "以前网站按数据最后编辑的日期计算天数，所以 12 月 6 日截止的征集两天后仍显示“今天截止”。现在按读者当天的日期计算，状态按固定规则跟随征集日期变化，规则以阶梯图显示在“关于”页。"] },
      { a: "data", t: [`New status: between rounds (${S.between})`, `新状态：两轮之间（${S.between} 个）`], go: "#/directory?st=between",
        d: ["Programs and competitions that run every year are no longer “closed” after a round ends. They show as between rounds until the next one is announced.",
            "每年举办的项目和竞赛在一轮结束后不再显示为“已结束”，而是显示为两轮之间，直到下一轮公布。"] },
      { a: "data", t: [`${S.n - 237} communities and ${S.calls - 74} calls added`, `新增 ${S.n - 237} 个社区和 ${S.calls - 74} 个征集`], go: "#/opps?w=soon,open",
        d: ["Science's Last Exam, FrontierPhysics, AutoRLBench, ARGUS, Kaggle competitions, tinygrad bounties, three grant programs, the Build on SGLang hackathon, Apart's next sprint, the AMD physical-AI challenge on Zindi, the MLH spring batch, and more.",
            "新增 Science's Last Exam、FrontierPhysics、AutoRLBench、ARGUS、Kaggle 竞赛、tinygrad 悬赏、三个资助项目、Build on SGLang 黑客松、Apart 的下一场 sprint、Zindi 上的 AMD 物理 AI 挑战赛、MLH 春季批次等。"] },
      { a: "data", t: [`${S.today} entries re-checked on 8 Dec`, `${S.today} 个条目于 12 月 8 日复核`], go: "#/directory?vf=checked",
        d: ["Harbor-Index v2.0 takes adapters for co-authorship; ARC Prize 2026 has ended; GSoC 2027 dates are published; Prime Intellect's bounty sheet is closed; First Proof Batch 4 takes entries until 9 Dec; MATS and SPAR dates are confirmed; OSPP now takes applications all year.",
            "Harbor-Index v2.0 接收 adapter 并给署名；ARC Prize 2026 已结束；GSoC 2027 日程已公布；Prime Intellect 的悬赏表已关闭；First Proof 第 4 批报名截至 12 月 9 日；MATS 和 SPAR 日期已确认；开源之夏现在全年接受申请。"] },
      { a: "detail", t: ["Compare side by side", "并排比较"], go: "#/opps?o=mats~0", sel: "#odet .js-cmp",
        d: ["Press + Compare on up to four opportunities; a tray at the bottom collects them and opens one table with format, dates, reward, who can join, experience, time, team and the first step.",
            "在最多四个机会上点“+ 比较”；底部的托盘会收集它们，并打开一张表，列出参与方式、日期、回报、谁能参加、经验、时间、团队和第一步。"] },
      { a: "detail", t: ["Chinese for every call", "每个征集都有中文"], act: "lang",
        d: ["Call notes and rewards now have Chinese text too, so a call reads fully in 中文 mode. Call titles stay as the organisers wrote them.", "征集说明和回报现在也有中文，在中文模式下可以完整阅读。征集标题保留主办方的原文。"] },
      { a: "detail", t: ["Match by how you want to take part", "按你想要的参与方式匹配"], go: "#/match",
        d: ["Pick formats such as competitions or fellowships, or write “hackathon” or “internship” in your description. The format is worth 15 points.",
            "可以选择竞赛、fellowship 等参与方式，或在描述里写“黑客松”“实习”。参与方式占 15 分。"] },
      { a: "detail", t: ["The call comes first", "征集放在最前面"], go: "#/opps?o=frontierphysics~0",
        d: ["When you open an opportunity, its call sits at the top with days left, the reward and the call page; the community's other calls and details follow.",
            "打开一个机会时，征集放在最上方，显示剩余天数、回报和征集页面，后面是该社区的其他征集和详情。"] },
      ...(S.unclear ? [{ a: "limit", t: [`${S.unclear} entries still “Status unclear”`, `仍有 ${S.unclear} 个“状态待确认”`], go: "#/directory?st=check",
        d: ["Their pages give no current date or call.", "它们的页面没有当前日期或征集信息。"] }] : []),
      { a: "limit", t: [`${S.n - S.checked} entries not confirmed on an official page`, `${S.n - S.checked} 个条目未在官方页面确认`], go: "#/directory?vf=secondary,unchecked",
        d: ["They come from news, aggregators or papers; each says so in its details. Most are past efforts kept for their history.", "它们来自新闻、汇总网站或论文，详情中都有说明。大多是保留历史记录的已结束项目。"] },
      { a: "limit", t: ["Some summaries mention past dates", "部分简介提到过去的日期"], act: "none",
        d: ["Statuses and deadlines update themselves, but summary text is written by hand and can mention a round that has passed.", "状态和截止日期会自动更新，但简介是手写的，可能提到已经过去的轮次。"] },
      { a: "limit", t: ["Thin formats", "部分方式条目较少"], go: "#/about?s=formats",
        d: ["Volunteer projects, bounties and grants still have only a few open entries.", "志愿项目、悬赏和资助的开放条目仍然较少。"] },
      { a: "limit", t: ["Not deployed", "尚未部署"], act: "none",
        d: ["The code is in a public GitHub repository; the site itself is not confirmed as deployed.", "代码在公开的 GitHub 仓库中；网站本身尚未确认部署。"] },
    ];
  }

  /* old links (#/directory?st=between) and old block selectors, mapped onto this layout */
  const goOf = (g) => { const h = g.replace(/^#\//, "#"), m = h.match(/^#directory\?(st|vf)=(.+)$/);
    return m ? `#directory?dir.f=${m[1] === "st" ? "status" : "verify"}:${m[2].split(",").join("|")}` : h.replace(/^#directory\?bd=/, "#opps?bd=").replace(/^#account$/, "#about"); };
  const SEL = { ".hpaths": '[data-pid="paths"]', "#tl": '[data-pid="tl"]', "#facets": '[data-pid="coll"]', "#formats": '[data-pid="formats"]', ".hstats": "#hkpi", "#flow": '[data-pid="flow"]', "#odet .js-cmp": ".js-cmp" };
  const selOf = (s) => SEL[s] || s;
  let area = "";
  S.tabs.changes = (el) => {
    const all = Store.all, n = all.length, live = Store.opps.filter(S.live);
    const ST = { n, opps: Store.opps.length, live: live.length, calls: all.reduce((s, c) => s + c.calls.length, 0), rewards: all.reduce((s, c) => s + c.calls.filter((k) => k.reward).length, 0),
      between: all.filter((c) => c.status === "between").length, today: all.filter((c) => c.checked === "2026-12-08").length,
      checked: all.filter((c) => c.verify === "checked").length, unclear: all.filter((c) => c.status === "check").length, unconf: Store.opps.filter((o) => o.state === "check").length };
    const L = items(ST), cnt = (k) => L.filter((x) => x.a === k).length, board = Page.board(el);
    const p0 = Page.panel(board, 12, T("Before and after", "前后对比"), { id: "chk", lede: T("The 6 Dec round is in CHANGELOG.md.", "12 月 6 日那一轮见 CHANGELOG.md。") });
    const kp = [{ label: ["Ways to take part", "参与方式"], value: Object.keys(Store.vocab.format).length, kind: "count", prev: { value: 9, label: ["kinds, 6 Dec", "种类型，12 月 6 日"] }, href: "about" },
      { label: ["Communities", "社区"], value: n, kind: "count", prev: { value: 237, label: ["6 Dec", "12 月 6 日"] }, href: "directory" },
      { label: ["Calls", "征集"], value: ST.calls, kind: "count", prev: { value: 74, label: ["6 Dec", "12 月 6 日"] }, href: "opps" },
      { label: ["Open today", "今天开放"], value: ST.live, kind: "count", base: { n: ST.live, of: ST.opps }, href: "opps" },
      { label: ["Between rounds", "两轮之间"], value: ST.between, kind: "count", note: ["new status", "新状态"], href: "directory?dir.f=status:between" }];
    const kh = document.createElement("div"); p0.appendChild(kh); KPI.strip(kh, { items: kp, quiet: true, t: Page.t });
    kh.classList.add("kp-links"); kh.onclick = (e) => { const nn = e.target.closest(".kp-si"); if (nn) location.hash = kp[+nn.dataset.i].href; };
    const sw = document.createElement("div"); sw.className = "charea"; p0.appendChild(sw);
    Controls.seg(sw, [{ v: "", label: T("All", "全部"), n: L.length }, ...AREAS.map((a) => ({ v: a.k, label: T(...a.t), n: cnt(a.k) }))], area, (v) => { area = v; Page.redraw(); }, { size: "sm" });
    AREAS.filter((a) => !area || a.k === area).forEach((a) => {
      const p = Page.panel(board, 12, T(...a.t), { id: "ch-" + a.k, n: cnt(a.k) });
      p.innerHTML = `<div class="chgrid">${L.filter((x) => x.a === a.k).map((x) => {
        const link = x.act === "lang" ? `<button type="button" class="btn sm quiet" data-act="lang">${T("Switch to 中文 →", "切换到 English →")}</button>`
          : x.act === "palette" ? `<button type="button" class="btn sm quiet" data-act="palette">${T("Open quick search →", "打开快速搜索 →")}</button>`
          : x.go ? `<a class="chgo" href="${esc(goOf(x.go))}"${x.sel ? ` data-sel="${esc(selOf(x.sel))}"` : ""}>${T("See it →", "去看看 →")}</a>` : "";
        return `<div class="chc${a.k === "limit" ? " lim" : ""}"><b>${esc(T(...x.t))}</b><p>${esc(T(...x.d))}</p>${link}</div>`; }).join("")}</div>`;
    });
    el.onclick = (e) => { const b = e.target.closest("[data-act]");
      if (b && b.dataset.act === "lang") Page.setLang(S.lang() === "zh" ? "en" : "zh");
      if (b && b.dataset.act === "palette") window.Palette && Palette.open();
      const a = e.target.closest("a[data-sel]"); if (a) { const sel = a.dataset.sel; setTimeout(() => { const t = document.querySelector(sel); if (t) { t.scrollIntoView({ behavior: "smooth", block: "center" }); t.classList.remove("flash"); void t.offsetWidth; t.classList.add("flash"); } }, 900); } };
  };
  S.tours.changes = () => [{ sel: '[data-pid="chk"]', title: ["Before and after", "前后对比"], body: ["The main numbers, counted from the data, and a switch to show one area at a time.", "主要数字，直接从数据统计；可以切换只看一个方面。"] },
    { sel: ".chc", title: ["Each change", "每项改动"], body: ["What changed in one or two sentences, and a link to where you can try it.", "用一两句话说明改了什么，并链接到可以试用的位置。"] }];
})();
