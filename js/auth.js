/* Accounts & identity. Pages talk only to window.Auth, so a real sign-in service can replace the preview later
   by setting meta.auth = { "provider": "api", "base": "/v1" } in data/communities.json (endpoints in api/openapi.yaml).

   Preview provider ("local", the default): the account, avatar, follows, alert choices and organizer drafts stay in
   this browser. No password, no email is sent, nothing leaves the device. Pages say so wherever they show it. */
(function () {
  const KEY = "account";
  const todayIso = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
  /* 16 bright pastel identity colours (12 single hues + 4 soft two-hue blends), for people only */
  const ID_COLORS = [
    { k: "sky", bg: "#bce0fa", ink: "#22649e", glow: "rgba(92,168,236,.5)" },
    { k: "lagoon", bg: "#a9e4ea", ink: "#1b6f7c", glow: "rgba(62,186,204,.5)" },
    { k: "mint", bg: "#b3ead2", ink: "#1e7a5a", glow: "rgba(78,200,148,.5)" },
    { k: "lime", bg: "#d6ee9e", ink: "#4f7816", glow: "rgba(154,204,68,.5)" },
    { k: "lemon", bg: "#fae89e", ink: "#8f6a10", glow: "rgba(232,196,64,.5)" },
    { k: "apricot", bg: "#fbd4ac", ink: "#9c5316", glow: "rgba(240,164,96,.5)" },
    { k: "coral", bg: "#f9beb4", ink: "#a63d32", glow: "rgba(236,124,108,.5)" },
    { k: "sakura", bg: "#f8c6db", ink: "#a13568", glow: "rgba(236,120,168,.5)" },
    { k: "orchid", bg: "#e3c0f8", ink: "#7736a3", glow: "rgba(192,118,238,.5)" },
    { k: "lavender", bg: "#d2c5fa", ink: "#5842ad", glow: "rgba(156,132,240,.5)" },
    { k: "periwinkle", bg: "#c3cffc", ink: "#384eab", glow: "rgba(112,132,242,.5)" },
    { k: "turquoise", bg: "#a8ece4", ink: "#18756e", glow: "rgba(64,202,190,.5)" },
    { k: "dawn", bg: "linear-gradient(135deg,#fbd4ac,#f8c6db)", ink: "#9c4356", glow: "rgba(240,142,148,.5)" },
    { k: "breeze", bg: "linear-gradient(135deg,#bce0fa,#b3ead2)", ink: "#1e6f78", glow: "rgba(86,184,196,.5)" },
    { k: "iris", bg: "linear-gradient(135deg,#c3cffc,#e3c0f8)", ink: "#5a42a8", glow: "rgba(152,126,240,.5)" },
    { k: "meadow", bg: "linear-gradient(135deg,#b3ead2,#fae89e)", ink: "#3f7836", glow: "rgba(148,202,112,.5)" },
  ];
  /* 24 crisp line icons in an 8 × 3 grid */
  const ID_ICONS = {
    leaf: '<path d="M13 3C7.5 3 3.5 6.8 3.5 12.5 9.2 12.5 13 8.5 13 3zM3.5 12.5l5-5"/>',
    flower: '<circle cx="8" cy="8" r="1.7"/><path d="M8 3.2a2 2 0 1 1 2 2M12.8 8a2 2 0 1 1-2 2M8 12.8a2 2 0 1 1-2-2M3.2 8a2 2 0 1 1 2-2"/>',
    sprout: '<path d="M8 13.5V8M8 8C8 5.2 6.2 3.8 3.4 3.8c0 2.8 1.8 4.2 4.6 4.2zM8 9.4c0-2.2 1.5-3.6 4.2-3.6 0 2.5-1.6 3.6-4.2 3.6z"/>',
    star: '<path d="M8 2.2l1.7 3.6 3.9.5-2.9 2.7.7 3.9L8 11l-3.4 1.9.7-3.9-2.9-2.7 3.9-.5z"/>',
    sparkle: '<path d="M8 2l1.4 4.6L14 8l-4.6 1.4L8 14l-1.4-4.6L2 8l4.6-1.4z"/>',
    moon: '<path d="M11.8 9.8A4.8 4.8 0 0 1 6.2 4.2a5.2 5.2 0 1 0 5.6 5.6z"/>',
    sun: '<circle cx="8" cy="8" r="2.7"/><path d="M8 2v1.6M8 12.4V14M2 8h1.6M12.4 8H14M3.8 3.8l1.1 1.1M11.1 11.1l1.1 1.1M12.2 3.8l-1.1 1.1M4.9 11.1l-1.1 1.1"/>',
    cloud: '<path d="M4.5 12h7.2a2.6 2.6 0 0 0 .4-5.1A3.6 3.6 0 0 0 5.3 6a2.8 2.8 0 0 0-.8 6z"/>',
    wave: '<path d="M2 6.8c1.5-1.5 3-1.5 4.5 0s3 1.5 4.5 0 3-1.5 3 0M2 10.6c1.5-1.5 3-1.5 4.5 0s3 1.5 4.5 0 3-1.5 3 0"/>',
    mountain: '<path d="M2 12.5 6.4 5l2.8 4.6 1.8-2.6L14 12.5z"/>',
    heart: '<path d="M8 13S2.6 9.8 2.6 6.1A2.8 2.8 0 0 1 8 4.8a2.8 2.8 0 0 1 5.4 1.3C13.4 9.8 8 13 8 13z"/>',
    cat: '<path d="M4 6.5V3l2.4 2h3.2L12 3v3.5a4 4 0 0 1-8 0zM6.5 8.5h.1M9.5 8.5h.1M7.3 10.4c.4.3 1 .3 1.4 0"/>',
    paw: '<circle cx="5.2" cy="5.5" r="1"/><circle cx="8" cy="4.4" r="1"/><circle cx="10.8" cy="5.5" r="1"/><path d="M5.2 11.4c0-1.6 1.2-3 2.8-3s2.8 1.4 2.8 3c0 1-1.2 1.4-2.8 1.4s-2.8-.4-2.8-1.4z"/>',
    fish: '<path d="M3 8c2-2.6 5.2-3 7.8-.8L13.5 5v6l-2.7-2.2C8.2 11 5 10.6 3 8zM5.6 7.8h.1"/>',
    bird: '<path d="M3 11.5c2.5.4 5.5-.4 7.4-2.8 1-1.3 1.2-3.2 2.6-3.7-1.2-.8-2.8-.6-3.8.4-1.6 1.6-3.5.8-5.2 2.2 1.2.4 1.8 1.3 1.2 2.4L3 11.5z"/>',
    feather: '<path d="M13 3C9.2 3.2 6.2 5.4 4.2 9.2L3 13l3.8-1.2c3.8-2 6-5 6.2-8.8zM3 13l6.5-6.5"/>',
    music: '<path d="M6.5 11.8V4.2l6-1.2v7.6"/><circle cx="5" cy="12" r="1.6"/><circle cx="11" cy="10.8" r="1.6"/>',
    coffee: '<path d="M3.2 6h7.6v4.2a3.2 3.2 0 0 1-3.2 3.2H6.4a3.2 3.2 0 0 1-3.2-3.2zM10.8 7h1.4a1.6 1.6 0 0 1 0 3.2h-1.4M5.5 3.6v1M8.5 3.6v1"/>',
    book: '<path d="M2.6 4c1.9-.6 3.7-.3 5.4.9 1.7-1.2 3.5-1.5 5.4-.9v8.6c-1.9-.6-3.7-.3-5.4.9-1.7-1.2-3.5-1.5-5.4-.9zM8 4.9v8.6"/>',
    rocket: '<path d="M9.6 3.4c1.6-.6 2.9-.5 3.4 0 .5.5.6 1.8 0 3.4-.8 2-2.8 4-5.2 4.8L5.4 9.2c.8-2.4 2.8-4.4 4.2-5.8zM5.4 9.2 3.5 12.5l3.3-1.9M9.8 6.2h.1"/>',
    bolt: '<path d="M9 2 3.8 8.8h3.7L6.7 14l5.5-7H8.5z"/>',
    gem: '<path d="M4.6 3.5h6.8L13.5 7 8 13.2 2.5 7zM2.5 7h11M6.2 3.5 5.5 7 8 13.2 10.5 7 9.8 3.5"/>',
    planet: '<circle cx="8" cy="8" r="3.4"/><path d="M2.2 10.4c1.8 1 5.6.2 9-1.6 2.2-1.1 3.4-2.3 2.8-3.1-.5-.6-1.8-.6-3.6-.1"/>',
    umbrella: '<path d="M2.5 8.5a5.5 5.5 0 0 1 11 0zM8 8.5v4a1.3 1.3 0 0 1-2.6 0"/>',
  };
  const ICON_KEYS = Object.keys(ID_ICONS);
  const colorOf = (k) => ID_COLORS.find((c) => c.k === k) || ID_COLORS[0];
  const avatarHtml = (u, size = 28) => {
    const c = colorOf(u && u.color), ic = ID_ICONS[(u && u.icon) || "sparkle"] || ID_ICONS.sparkle;
    const is = Math.round(size * .58);
    return `<span class="uav" style="width:${size}px;height:${size}px;background:${c.bg};color:${c.ink}"><svg viewBox="0 0 16 16" width="${is}" height="${is}" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ic}</svg></span>`;
  };

  const read = () => { try { return JSON.parse(localStorage.getItem(KEY) || "null"); } catch { return null; } };
  const write = (u) => { u ? localStorage.setItem(KEY, JSON.stringify(u)) : localStorage.removeItem(KEY); };
  const emit = () => document.dispatchEvent(new Event("auth-change"));
  const blank = ({ name, email, role, color, icon }) => ({ name, email, role: role || "contributor", color: color || "sky", icon: icon || "sparkle", created: todayIso(),
    follows: { formats: [], domains: [], communities: [] }, notify: { deadlines: true, newCalls: true, digest: "weekly" }, events: [] });

  const local = {
    kind: "local",
    async signUp(x) { const u = blank(x); write(u); return u; },
    async signIn({ email }) { const u = read(); if (u && u.email === email) return u; throw new Error("no-account"); },
    async signOut() { write(null); },
    async save(u) { write(u); return u; },
  };
  /* the server version: same calls, same shapes; used once meta.auth.provider is "api" */
  const api = (base) => {
    const call = async (path, method, body) => { const r = await fetch(base + path, { method, credentials: "include", headers: { "Content-Type": "application/json" }, body: body ? JSON.stringify(body) : undefined });
      if (!r.ok) throw new Error(`${r.status}`); return r.status === 204 ? null : r.json(); };
    return { kind: "api", signUp: (x) => call("/auth/sign-up", "POST", x), signIn: (x) => call("/auth/sign-in", "POST", x), signOut: () => call("/auth/sign-out", "POST"),
      save: (u) => call("/me", "PUT", u), me: () => call("/me", "GET") };
  };

  const Auth = {
    provider: local, user: read(), ID_COLORS, ID_ICONS, ICON_KEYS, colorOf, avatarHtml,
    init(meta) { const cfg = (meta && meta.auth) || {}; if (cfg.provider === "api") { this.provider = api(cfg.base || "/v1"); this.provider.me().then((u) => { this.user = u; emit(); }).catch(() => {}); } },
    get preview() { return this.provider.kind === "local"; },
    async signUp(x) { this.user = await this.provider.signUp(x); emit(); return this.user; },
    async signIn(x) { this.user = await this.provider.signIn(x); emit(); return this.user; },
    async signOut() { await this.provider.signOut(); this.user = null; emit(); },
    async update(fn) { if (!this.user) return; fn(this.user); this.user = await this.provider.save(this.user); emit(); return this.user; },
    follows(kind, key) { return !!(this.user && this.user.follows[kind].includes(key)); },
    async toggleFollow(kind, key) { return this.update((u) => { const a = u.follows[kind], i = a.indexOf(key); i >= 0 ? a.splice(i, 1) : a.push(key); }); },
  };
  addEventListener("storage", (e) => { if (e.key === KEY) { Auth.user = read(); emit(); } });
  window.Auth = Auth;
})();

/* The Account page + floating top-right user chip (§15). */
(function () {
  const A = window.App, { $, $$, esc, T, L, ico } = A;
  const live = (o) => o.state === "open" || o.state === "rolling" || o.state === "anytime" || o.state === "upcoming";

  /* floating user chip at top right when signed in (§15) */
  const chip = document.createElement("div"); chip.className = "uchip-wrap"; document.body.appendChild(chip);
  function drawChip(popIn) {
    const u = Auth.user;
    if (!u) { chip.innerHTML = ""; return; }
    chip.innerHTML = `<button type="button" class="uchip${popIn ? " popin" : ""}" id="uChip" aria-haspopup="menu">${Auth.avatarHtml(u, 26)}<span>${esc(u.name)}</span></button>`;
    $("#uChip", chip).onclick = (e) => {
      e.stopPropagation();
      const old = $(".u-menu"); if (old) return old.remove();
      const m = document.createElement("div"); m.className = "pop u-menu"; m.setAttribute("role", "menu");
      m.innerHTML = `<div class="um-hd">${Auth.avatarHtml(u, 36)}<div><b>${esc(u.name)}</b><small>${esc(u.email)}</small></div></div>
        <button type="button" data-a="go">${ico("user", 14)} ${T("Account and alerts", "账号与提醒")}</button>
        <button type="button" data-a="out">${ico("x", 14)} ${T("Sign out", "退出登录")}</button>`;
      document.body.appendChild(m);
      const r = e.currentTarget.getBoundingClientRect();
      m.style.right = Math.max(12, innerWidth - r.right) + "px"; m.style.top = r.bottom + 8 + "px";
      m.onclick = async (ev) => { const b = ev.target.closest("[data-a]"); if (!b) return; m.remove();
        if (b.dataset.a === "go") location.hash = "#/account";
        if (b.dataset.a === "out") { await Auth.signOut(); if (A.current === "account") A.pages.account.render($('.page[data-page="account"]')); } };
      setTimeout(() => document.addEventListener("click", function off(ev) { if (!m.contains(ev.target)) { m.remove(); document.removeEventListener("click", off); } }), 0);
    };
  }
  document.addEventListener("auth-change", () => drawChip(true));
  document.addEventListener("app-ready", () => drawChip(false));

  /* live avatar picker: 52px preview, 16 bright pastel colours, 24 line icons in an 8-column grid, Surprise me */
  function wirePicker(host, state, onChange) {
    const draw = (spring) => {
      const c = Auth.colorOf(state.color);
      host.innerHTML = `<div class="av-top"><div class="av-prev${spring ? " sp" : ""}" id="avPrev">${Auth.avatarHtml(state, 52)}</div>
          <div class="av-meta"><b>${T("Pick a colour and icon", "选一个颜色和图标")}</b><button type="button" class="linkbtn" id="avRand">${T("Surprise me", "随机一个")}</button></div></div>
        <div class="av-cols">${Auth.ID_COLORS.map((x) => `<button type="button" class="av-sw${x.k === state.color ? " on" : ""}" data-c="${x.k}" title="${x.k}" aria-label="${x.k}" style="background:${x.bg};--sw-g:${x.glow}"></button>`).join("")}</div>
        <div class="av-icos">${Auth.ICON_KEYS.map((k) => { const on = k === state.icon;
          return `<button type="button" class="av-ic${on ? " on" : ""}" data-ic="${k}" title="${k}" aria-label="${k}" style="${on ? `background:${c.bg};color:${c.ink}` : ""}"><svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round">${Auth.ID_ICONS[k]}</svg></button>`; }).join("")}</div>`;
      host.onclick = (e) => {
        const sw = e.target.closest("[data-c]"), ic = e.target.closest("[data-ic]");
        if (sw) { state.color = sw.dataset.c; draw(true); onChange && onChange(); }
        else if (ic) { state.icon = ic.dataset.ic; draw(true); onChange && onChange(); }
        else if (e.target.id === "avRand") {
          let steps = 5; const tick = () => { state.color = Auth.ID_COLORS[Math.floor(Math.random() * Auth.ID_COLORS.length)].k;
            state.icon = Auth.ICON_KEYS[Math.floor(Math.random() * Auth.ICON_KEYS.length)]; draw(true);
            if (--steps > 0) setTimeout(tick, 90); else onChange && onChange(); }; tick();
        }
      };
    };
    draw(false);
  }

  function digest(u) {
    const f = u.follows, any = f.formats.length || f.domains.length || f.communities.length;
    if (!any) return [];
    const hit = (o) => f.communities.includes(o.c.id) || f.formats.includes(o.format) || o.c.domains.some((d) => f.domains.includes(d));
    return Store.opps.filter((o) => live(o) && o.k && hit(o)).sort((a, b) => (a.closes || "9999").localeCompare(b.closes || "9999")).slice(0, 12);
  }

  A.pages.account = {
    render(el) {
      const u = Auth.user;
      const note = Auth.preview ? `<p class="pnote">${ico("info", 14)} ${T("Preview: accounts are kept in this browser only. There is no password, no email is sent and nothing leaves this device. A sign-in service plugs in later without changing this page.", "预览版：账号只保存在本浏览器中，没有密码，不会发送邮件，数据不会离开本设备。之后接入登录服务时，这个页面不需要改动。")}</p>` : "";
      if (!u) {
        const pick = { color: "sky", icon: "sparkle" };
        el.innerHTML = `<div class="crumbs">${T("Start", "开始")} / ${T("Account", "账号")}</div><h1>${T("Your account", "你的账号")}</h1>
          <p class="lede">${T("Sign up to follow formats, topics and communities, get told when matching calls open or are about to close, and, if you run a community, keep your events in one place.", "注册后可以关注参与方式、领域和社区，在匹配的征集开放或快截止时收到提醒；如果你在组织社区，还可以集中管理你的活动。")}</p>${note}
          <div class="acc2">
            <form class="panel accf" id="aup"><header>${ico("plus", 15)}<h3>${T("Create an account", "创建账号")}</h3></header><div class="body">
              <div id="avPick"></div>
              <div class="field"><label>${T("Name", "名字")}</label><input name="name" required autocomplete="name"></div>
              <div class="field"><label>${T("Email", "邮箱")}</label><input name="email" type="email" required autocomplete="email"></div>
              <div class="field"><label>${T("I am mainly", "我主要是")}</label><div class="seg" id="arole"><span class="thumb"></span><button type="button" data-r="contributor">${T("A contributor", "贡献者")}</button><button type="button" data-r="organizer">${T("An organizer", "组织者")}</button></div></div>
              <div class="btns"><button class="btn primary" type="submit">${T("Create account", "创建账号")}</button></div></div></form>
            <form class="panel accf" id="ain"><header>${ico("link", 15)}<h3>${T("Sign in", "登录")}</h3></header><div class="body">
              <div class="field"><label>${T("Email", "邮箱")}</label><input name="email" type="email" required autocomplete="email"></div>
              <div class="btns"><button class="btn" type="submit">${T("Sign in", "登录")}</button></div><p class="muted" id="ainmsg" style="font-size:13.5px"></p></div></form>
          </div>`;
        wirePicker($("#avPick", el), pick);
        let role = "contributor"; const seg = $("#arole", el); requestAnimationFrame(() => A.segThumb(seg, role));
        seg.onclick = (e) => { const b = e.target.closest("button"); if (b) { role = b.dataset.r; A.segThumb(seg, role); } };
        $("#aup", el).onsubmit = async (e) => { e.preventDefault(); const f = e.target; await Auth.signUp({ name: f.name.value.trim(), email: f.email.value.trim().toLowerCase(), role, color: pick.color, icon: pick.icon }); A.toast(T("Account created", "账号已创建")); this.render(el); };
        $("#ain", el).onsubmit = async (e) => { e.preventDefault(); try { await Auth.signIn({ email: e.target.email.value.trim().toLowerCase() }); this.render(el); }
          catch { $("#ainmsg").textContent = T("No account with this email in this browser. Create one on the left.", "本浏览器中没有这个邮箱的账号，请在左侧创建。"); } };
        return;
      }
      const V = Store.vocab, d = digest(u);
      const chips = (kind, keys, lab, term) => `<div class="chips" data-fk="${kind}">${keys.map((k) => `<button type="button" class="chip${u.follows[kind].includes(k) ? " on" : ""}" data-k="${esc(k)}"${term ? ` data-term="${term}:${esc(k)}"` : ""}>${kind === "formats" ? ico("f_" + k, 12) : ""}${esc(lab(k))}</button>`).join("")}</div>`;
      const fc = u.follows.communities.map((id) => Store.byId.get(id)).filter(Boolean);
      el.innerHTML = `<div class="crumbs">${T("Start", "开始")} / ${T("Account", "账号")}</div>
        <div class="acc-hd">${Auth.avatarHtml(u, 48)}<div><h1>${T(`Hello, ${esc(u.name)}`, `你好，${esc(u.name)}`)}</h1>
        <div class="fresh" style="margin:4px 0 0"><span>${esc(u.email)}</span><span>${u.role === "organizer" ? T("Organizer", "组织者") : T("Contributor", "贡献者")}</span><span>${T("Since", "注册于")} ${esc(A.fmtDate(u.created))}</span><span><button class="linkbtn" id="aedit">${T("Change colour or icon", "更换颜色或图标")}</button></span><span><button class="linkbtn" id="aout">${T("Sign out", "退出登录")}</button></span></div></div></div>${note}
        <div class="panel av-edit" id="avEdit" style="display:none;margin-bottom:16px;padding:18px 22px"></div>
        <div class="acc2">
          <div class="stack">
            ${A.panel("a-follow", "star", T("What you follow", "你关注的"), T("used for your alerts", "用于提醒"), `
              <div class="fg" data-g="format"><div class="fg-h"><span>${T("Ways to take part", "参与方式")}</span></div>${chips("formats", Object.keys(V.format), (k) => L("format", k), "format")}</div>
              <div class="fg" data-g="domains"><div class="fg-h"><span>${T("Topics", "领域")}</span></div>${chips("domains", V.domains, (k) => L("domains", k))}</div>
              <div class="fg"><div class="fg-h"><span>${T("Communities", "社区")} · ${fc.length}</span></div>${fc.length ? `<div class="flw">${fc.map((c) => `<span class="achip">${esc(c.name)}<button class="linkbtn js-unf" data-id="${c.id}" aria-label="${T("Stop following", "取消关注")}">×</button></span>`).join("")}</div>` : `<p class="muted" style="font-size:13.5px;margin:0">${T("Press Follow on any community's details to add it.", "在任一社区详情中点“关注”即可添加。")}</p>`}</div>`, { max: false })}
            ${A.panel("a-notify", "bell", T("Alerts", "提醒"), Auth.preview ? T("preview, not sent", "预览，不会发送") : "", `
              <label class="toggle"><input type="checkbox" id="nDead" ${u.notify.deadlines ? "checked" : ""}>${T("Remind me 7 days and 1 day before a deadline I follow", "关注的截止日期前 7 天和前 1 天提醒我")}</label>
              <label class="toggle"><input type="checkbox" id="nNew" ${u.notify.newCalls ? "checked" : ""}>${T("Tell me when a new call matches what I follow", "有新征集匹配我关注的内容时通知我")}</label>
              <div class="field"><label>${T("Summary email", "汇总邮件")}</label><div class="seg" id="nDig"><span class="thumb"></span>${["weekly", "daily", "off"].map((k) => `<button type="button" data-r="${k}">${{ weekly: T("Weekly", "每周"), daily: T("Daily", "每天"), off: T("Off", "关闭") }[k]}</button>`).join("")}</div></div>`, { max: false })}
          </div>
          <div class="stack">
            ${A.panel("a-digest", "list", T("What you would hear about now", "现在会收到的内容"), T(`${d.length} calls`, `${d.length} 个征集`), d.length ? `<div class="wlist">${d.map((o) => `<a class="wli" href="#/opps?o=${encodeURIComponent(o.id)}">${ico("f_" + o.format, 13)}<span>${esc(o.k.title)}</span><small>${esc(o.c.name)}</small><b class="tnum">${o.closes ? esc(A.shortDate(o.closes)) : T("no deadline", "无截止")}</b></a>`).join("")}</div>`
              : `<p class="muted" style="font-size:13.5px;margin:0">${T("Follow a format, a topic or a community and the matching calls appear here, as they would in your summary email.", "关注一种参与方式、一个领域或一个社区，匹配的征集就会出现在这里，和汇总邮件里的一样。")}</p>`, { max: false })}
            ${u.role === "organizer" ? A.panel("a-events", "plus", T("Your events", "你的活动"), T(`${u.events.length} saved`, `已保存 ${u.events.length} 个`), `${u.events.length ? `<div class="wlist">${u.events.map((ev, i) => `<div class="evr"><span><b>${esc(ev.name)}</b><small>${esc([(ev.formats || []).map((f) => L("format", f)).join(", "), (ev.calls[0] || {}).title].filter(Boolean).join(" · "))}</small></span><span class="muted tnum">${esc(A.fmtDate(ev.saved || ""))}</span><button class="linkbtn js-evdl" data-i="${i}">${T("Download", "下载")}</button><button class="linkbtn js-evrm" data-i="${i}">${T("Remove", "删除")}</button></div>`).join("")}</div>` : `<p class="muted" style="font-size:13.5px;margin:0 0 10px">${T("Fill in the listing form and press Save to my events. Saved events can be sent to the maintainers once submissions are connected.", "填写提交表单后点“保存到我的活动”。接入提交服务后，保存的活动可以直接发给维护者。")}</p>`}
              <div class="btns"><a class="btn primary" href="#/organizers">${T("Add an event", "添加活动")}</a></div>`, { max: false })
              : `<p class="muted" style="font-size:13.5px">${T("Run a community? ", "在组织社区？")}<button class="linkbtn" id="aorg">${T("Switch this account to organizer", "把账号切换为组织者")}</button></p>`}
          </div>
        </div>`;
      $("#aout", el).onclick = async () => { await Auth.signOut(); this.render(el); };
      $("#aedit", el).onclick = () => { const box = $("#avEdit", el), open = box.style.display === "none"; box.style.display = open ? "block" : "none";
        if (open) { const st = { color: u.color || "sky", icon: u.icon || "sparkle" }; wirePicker(box, st, async () => { await Auth.update((x) => { x.color = st.color; x.icon = st.icon; }); const h = $(".acc-hd .uav", el); if (h) h.outerHTML = Auth.avatarHtml(Auth.user, 48); }); } };
      $$("[data-fk]", el).forEach((g) => (g.onclick = async (e) => { const b = e.target.closest(".chip"); if (!b) return; await Auth.toggleFollow(g.dataset.fk, b.dataset.k); this.render(el); }));
      $$(".js-unf", el).forEach((b) => (b.onclick = async () => { await Auth.toggleFollow("communities", b.dataset.id); this.render(el); }));
      $("#nDead", el).onchange = (e) => Auth.update((x) => (x.notify.deadlines = e.target.checked));
      $("#nNew", el).onchange = (e) => Auth.update((x) => (x.notify.newCalls = e.target.checked));
      const dg = $("#nDig", el); requestAnimationFrame(() => A.segThumb(dg, u.notify.digest));
      dg.onclick = (e) => { const b = e.target.closest("button"); if (!b) return; A.segThumb(dg, b.dataset.r); Auth.update((x) => (x.notify.digest = b.dataset.r)); };
      if ($("#aorg", el)) $("#aorg", el).onclick = async () => { await Auth.update((x) => (x.role = "organizer")); this.render(el); };
      $$(".js-evdl", el).forEach((b) => (b.onclick = () => { const ev = u.events[+b.dataset.i]; A.download(`${ev.id || "event"}.json`, JSON.stringify(ev, null, 2)); }));
      $$(".js-evrm", el).forEach((b) => (b.onclick = async () => { await Auth.update((x) => x.events.splice(+b.dataset.i, 1)); this.render(el); }));
    },
  };

  /* a Follow button for any community's details; signed-out readers are sent to the Account page */
  A.followBtn = (id) => { const on = Auth.follows("communities", id);
    return `<button class="btn js-follow${on ? " on" : ""}" data-id="${esc(id)}">${on ? T("✓ Following", "✓ 已关注") : T("Follow", "关注")}</button>`; };
  document.addEventListener("click", async (e) => {
    const b = e.target.closest(".js-follow"); if (!b) return;
    if (!Auth.user) { A.toast(T("Create an account to follow communities", "创建账号后即可关注社区")); location.hash = "#/account"; return; }
    await Auth.toggleFollow("communities", b.dataset.id);
    $$(`.js-follow[data-id="${b.dataset.id}"]`).forEach((x) => { const on = Auth.follows("communities", x.dataset.id); x.classList.toggle("on", on); x.textContent = on ? T("✓ Following", "✓ 已关注") : T("Follow", "关注"); });
    A.toast(Auth.follows("communities", b.dataset.id) ? T("Following. You will see its calls under Account.", "已关注，可在“账号”中查看它的征集。") : T("Stopped following", "已取消关注"));
  });

  A.TOURS.account = () => Auth.user ? [
    { sel: "#a-follow", title: T("What you follow", "你关注的"), body: T("Pick formats and topics, or follow communities from their details. Alerts use these.", "选择参与方式和领域，或在社区详情中关注社区。提醒会基于这些内容。") },
    { sel: "#a-notify", title: T("Alerts", "提醒"), body: T("Deadline reminders, new matching calls and a summary email. In the preview nothing is sent.", "截止提醒、新的匹配征集和汇总邮件。预览版不会发送。") },
    { sel: "#a-digest", title: T("What you would hear about", "会收到的内容"), body: T("The calls your alerts would include right now.", "提醒现在会包含的征集。") },
  ] : [{ sel: "#aup", title: T("Create an account", "创建账号"), body: T("Pick an avatar colour and icon, add your name and email, and choose contributor or organizer. In the preview it stays in this browser.", "选一个头像颜色和图标，填名字和邮箱，并选择贡献者或组织者。预览版只保存在本浏览器中。") }];
})();
