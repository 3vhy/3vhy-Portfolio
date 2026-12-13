/* ============================================================
   MOBILE: iOS-style home screen, spring bottom sheets with drag-to-dismiss
   ============================================================ */
const MOBILE_Q = mq("(max-width: 767.98px), (pointer: coarse) and (max-height: 520px)");
let MODE = null;
const mApp = id => `<button class="m-app" data-mapp="${id}">${appIcon(id)}<span>${esc(APPS[id].short)}</span></button>`;
function phoneHTML() {
  const max = Math.max(1, ...CONTENT.ranks.map(r => byRank(r.id).length));
  return `<main class="m-home" id="m-home">
    <div class="m-top"><span aria-hidden="true">${MONO}</span><span id="m-date"></span></div>
    <section class="m-widget glass" aria-labelledby="m-h"><div class="who"><div class="avatar" aria-hidden="true">${MONO}</div><div><h1 id="m-h" style="margin:0;font:var(--t-title2);letter-spacing:var(--tr-title2)">${esc(CONTENT.handle)}</h1><p>Minecraft staff · ${plural(STAFF_TEAMS, "staff team")}</p></div></div>
      <div class="row">${[[STAFF_TEAMS, "staff teams"], [TOP_RANK.name, "highest rank"], [ACTIVE.length, "active now"]].map(([b, s]) => `<div><b>${esc(b)}</b><span>${esc(s)}</span></div>`).join("")}</div>
      <span class="pill" style="justify-self:start"><span class="dot" style="--c:#30C75A"></span>${esc(CONTENT.availability)}</span></section>
    <nav class="m-grid" aria-label="Apps">${["skills", "settings", "trash"].map(mApp).join("")}<button class="m-app" data-act="simple">${appIcon("doc")}<span>Simple View</span></button></nav>
    <section class="m-widget glass small" aria-label="Rank summary" style="margin-top:24px"><div style="display:flex;justify-content:space-between;font:600 13px/1 var(--font)"><span>Rank Summary</span><span class="secondary" style="font-weight:400">${plural(SERVERS.length, "role")}</span></div>
      ${[...CONTENT.ranks].reverse().map(r => `<div class="bar-row" style="--rk:${r.color}"><span>${esc(r.name)}</span><span class="bar"><i style="width:${byRank(r.id).length / max * 100}%"></i></span><span class="num secondary" style="text-align:right">${byRank(r.id).length}</span></div>`).join("")}</section>
  </main>
  <nav class="m-dock glass" aria-label="Dock">${["about", "servers", "exp", "contact"].map(id => `<button data-mapp="${id}" aria-label="${esc(APPS[id].name)}">${appIcon(id)}</button>`).join("")}</nav>`;
}
const ios = (head, rows, foot = "") => `${head ? `<div class="ios-head">${esc(head)}</div>` : ""}<div class="ios-group">${rows.join("")}</div>${foot ? `<p class="ios-foot">${foot}</p>` : ""}`;
const mSrvRow = s => `<button class="ios-row" data-msrv="${s.i}">${srv(s)}<span class="grow">${esc(s.name)}<small>${esc(s.role)}</small></span><span class="meta">${esc(s.note || (s.status === "current" ? "Now" : ""))}${icon("chevron-right", "i--sm")}</span></button>`;
function mServers(q = "") {
  const L = serverList({ q }), cur = L.filter(s => s.status === "current");
  const byR = [...CONTENT.ranks].reverse().map(r => [r.name, L.filter(s => s.rank === r.id && s.status !== "current")]).filter(x => x[1].length);
  return (L.length ? (cur.length ? ios("Right now", cur.map(mSrvRow)) : "") + byR.map(([n, R]) => ios(n, R.map(mSrvRow))).join("") : `<p class="empty">No servers match “${esc(q)}”.</p>`);
}
const SHEETS = {
  about: () => `<div class="about" style="padding-top:0">${aboutBody().replace(/^.*?<div class="about">/s, "").replace(/<\/div><\/div>$/s, "")}</div>`,
  servers: () => `<label class="m-search">${icon("search")}<input type="search" id="m-q" placeholder="Search" aria-label="Search servers" autocomplete="off"></label><div id="m-list">${mServers()}</div>`,
  exp: () => experienceBody().replace('class="win-scroll" style="padding-top:0"', 'class=""'),
  skills: () => skillsBody().replace('class="win-scroll" style="padding-top:0"', 'class=""'),
  contact: () => { const c = CONTENT.contact; return `<p class="pad" style="margin:0 0 4px;font:var(--t-read)"><b>${esc(c.title)}</b> ${esc(c.text)}</p>` +
    ios("Discord", [`<div class="ios-row"><span class="set-icon" style="--c1:#7B83FF;--c2:#4E57E0">${icon("message-circle")}</span><span class="grow">@${esc(c.discord.username)}<small>Username</small></span><button class="btn" data-act="copy" data-v="${esc(c.discord.username)}">${icon("copy", "i--sm")}Copy</button></div>`,
      `<div class="ios-row"><span style="width:22px"></span><span class="grow num">${esc(c.discord.id)}<small>User ID</small></span><button class="btn btn--plain" data-act="copy" data-v="${esc(c.discord.id)}">Copy</button></div>`,
      `<a class="ios-row" href="${DISCORD_URL}" target="_blank" rel="noopener" style="color:var(--accent-text)"><span style="width:22px"></span><span class="grow">Open Discord profile</span>${icon("external-link", "i--sm")}</a>`]) +
    (c.github ? ios("Code", [`<a class="ios-row" href="${esc(c.github)}" target="_blank" rel="noopener" style="color:var(--label)"><span class="set-icon" style="--c1:#4A4858;--c2:#22212B"><svg class="i" style="fill:#fff;stroke:none" aria-hidden="true"><use href="#i-github"/></svg></span><span class="grow">GitHub<small>${esc(c.github.replace(/^https?:\/\//, ""))}</small></span>${icon("external-link", "i--sm")}</a>`]) : ""); },
  settings: () => {
    const seg = (k, v, opts, label) => `<div class="m-seg" role="radiogroup" aria-label="${label}">${opts.map(([o, t]) => `<button role="radio" data-mset="${k}" data-v="${o}" aria-checked="${v === o}">${t}</button>`).join("")}</div>`;
    const sw = (k, on, l) => `<div class="ios-row"><span class="grow">${l}</span><button class="switch" role="switch" data-act="toggle" data-k="${k}" aria-checked="${on}" aria-label="${l}"></button></div>`;
    return ios("Appearance", [`<div class="ios-row" style="padding:10px 14px">${seg("theme", P.theme, [["light", "Light"], ["dark", "Dark"], ["auto", "Auto"]], "Appearance")}</div>`,
        `<div class="ios-row" style="padding:12px 14px;flex-wrap:wrap"><span class="grow" id="m-acc">Accent color</span><div class="swatches" role="radiogroup" aria-labelledby="m-acc">${ACCENTS.map(([k, c]) => `<button class="swatch" role="radio" data-act="accent" data-v="${k}" aria-label="${k[0].toUpperCase() + k.slice(1)}" aria-checked="${P.accent === k}" style="--sw:${c}"></button>`).join("")}</div></div>`]) +
      ios("Wallpaper", [`<div class="ios-row" style="padding:10px 14px">${seg("wp", P.wp, [["auto", "Match"], ["dusk", "Dusk"], ["sun", "Sunlit"]], "Wallpaper")}</div>`]) +
      ios("Accessibility", [sw("rm", rmOn(), "Reduce motion"), sw("rt", rtOn(), "Reduce transparency"), `<button class="ios-row" data-act="simple"><span class="grow">Simple View</span>${icon("chevron-right", "i--sm")}</button>`]) +
      ios("About", [`<div class="ios-row"><span class="grow">Version</span><span class="meta">27.0 “Golden Gate”</span></div>`, `<div class="ios-row"><span class="grow">Size</span><span class="meta" data-fill="size">…</span></div>`],
        "Wallpaper “Gold Ribbons” is an original WebGL shader. Icons: Lucide (ISC), Phosphor (MIT). Font: Inter (OFL). " + esc(CONTENT.footer));
  },
  trash: () => ios("", [`<button class="ios-row" data-mdoc="1"><span class="set-icon" style="--c1:#fff;--c2:#E4E0D6">${icon("file-text")}</span><span class="grow">${esc(CONTENT.trash.file)}<small>1 item</small></span>${icon("chevron-right", "i--sm")}</button>`]),
  doc: () => docBody().replace('class="win-scroll" style="padding-top:0"', 'class=""'),
  help: () => helpBody(K).replace('class="win-scroll"', 'class=""')
};
function mDetail(s) {
  return `<div class="m-detail">${srv(s, "srv--xl")}<div style="text-align:center"><h2>${esc(s.name)}</h2><p style="margin:8px 0 0"><span class="rk-chip" style="--rk:${s.r.color}">${icon(s.r.icon, "i--sm")}${esc(s.role)}</span></p></div>
    <div><div class="group-head">Rank held</div>${ladder(s)}</div>
    <div class="ios-group">${serverFacts(s).map(([k, v]) => `<div class="ios-row"><span>${k}</span><span class="meta">${v}</span></div>`).join("")}</div></div>`;
}
const Sheet = (() => {
  let el, scrim, sp, stack = [], prevFocus;
  const H = () => innerHeight;
  function frame(title, body, back) {
    return `<div class="grabber" aria-hidden="true"></div><div class="sheet-nav">${back ? `<button class="back" data-sh="back">${icon("chevron-left", "i--lg")}${esc(back)}</button>` : "<span></span>"}<button class="btn btn--plain" data-sh="done">Done</button></div>
      <div class="sheet-scroll"><h2 class="sheet-title" id="sh-t">${esc(title)}</h2>${body}</div>`;
  }
  function paint(dir = 0) {
    const top = stack[stack.length - 1], back = stack.length > 1 ? stack[stack.length - 2].title : "";
    el.innerHTML = frame(top.title, top.body(), back);
    fillSize(el);
    if (top.id === "servers") wireServers();
    if (dir && !RM()) { const sc = $(".sheet-scroll", el); spring({ from: 1, to: 0, k: 380, c: 34, onUpdate: p => { sc.style.transform = `translateX(${(p * 36 * dir).toFixed(1)}px)`; sc.style.opacity = 1 - 0.6 * Math.abs(p); } }); }
    (dir ? $(".sheet-nav button", el) : $("#sh-t", el))?.focus({ preventScroll: true });
  }
  function wireServers() {
    const q = $("#m-q", el); if (!q) return;
    q.addEventListener("input", () => ($("#m-list", el).innerHTML = mServers(q.value)));
  }
  function place(p) { el.style.transform = `translate3d(0, ${(p * H()).toFixed(1)}px, 0)`; scrim.style.opacity = Math.max(0, Math.min(1, 1 - p)); }
  function open(id, { server } = {}) {
    if (!SHEETS[id]) return;
    if (el) { stack = [{ id, title: APPS[id].name, body: SHEETS[id] }]; paint(); if (server != null) push(SERVERS[server]); return; }
    prevFocus = document.activeElement;
    scrim = document.createElement("div"); scrim.className = "sheet-scrim";
    el = document.createElement("section"); el.className = "sheet"; el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true"); el.setAttribute("aria-labelledby", "sh-t");
    $("#phone").append(scrim, el);
    $("#m-home").setAttribute("aria-hidden", "true"); $(".m-dock").setAttribute("aria-hidden", "true"); $("#m-home").inert = true; $(".m-dock").inert = true;
    stack = [{ id, title: APPS[id].name, body: SHEETS[id] }]; paint();
    if (server != null) push(SERVERS[server]);
    sp = spring({ from: 1, to: 0, k: 260, c: 30, onUpdate: place });
    scrim.addEventListener("click", close);
    el.addEventListener("click", e => {
      const b = e.target.closest("[data-sh], [data-msrv], [data-mdoc], [data-mset], [data-mapp]"); if (!b) return;
      if (b.dataset.sh === "done") close(); else if (b.dataset.sh === "back") pop();
      else if (b.dataset.msrv) push(SERVERS[+b.dataset.msrv]);
      else if (b.dataset.mdoc) stack.push({ id: "doc", title: CONTENT.trash.file, body: SHEETS.doc }), paint(1);
      else if (b.dataset.mset) setPref(b.dataset.mset, b.dataset.v);
    });
    el.addEventListener("keydown", e => {
      if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); stack.length > 1 ? pop() : close(); }
      if (e.key === "Tab") { const f = $$("button, a, input, [tabindex]:not([tabindex='-1'])", el).filter(x => !x.disabled && x.offsetParent); if (!f.length) return; const i = f.indexOf(document.activeElement);
        if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); } }
    });
    // drag the grabber / nav bar down to dismiss; velocity decides
    el.addEventListener("pointerdown", e => {
      const sc = $(".sheet-scroll", el);
      const onBar = e.target.closest(".grabber, .sheet-nav") && !e.target.closest("button");
      const onTop = sc && sc.contains(e.target) && sc.scrollTop <= 0 && !e.target.closest("button, a, input, label");
      if (!onBar && !onTop) return;
      const y0 = e.clientY; let last = y0, lt = performance.now(), v = 0, dragging = false;
      const mv = ev => {
        const dy = ev.clientY - y0;
        if (!dragging) { if (dy < 6) return; dragging = true; el.setPointerCapture(e.pointerId); sp.stop(); }
        const now = performance.now(); v = (ev.clientY - last) / Math.max(1, now - lt) * 1000; last = ev.clientY; lt = now;
        place(Math.max(0, dy) / H());
      };
      const up = ev => {
        el.removeEventListener("pointermove", mv); el.removeEventListener("pointerup", up); el.removeEventListener("pointercancel", up);
        if (!dragging) return;
        const p = Math.max(0, ev.clientY - y0) / H();
        if (p > 0.25 || v > 700) close(v / H()); else sp.set(p).to(0, v / H());
      };
      el.addEventListener("pointermove", mv); el.addEventListener("pointerup", up); el.addEventListener("pointercancel", up);
    });
  }
  function push(s) { stack.push({ id: "srv", title: s.name, body: () => mDetail(s) }); paint(1); }
  function pop() { if (stack.length < 2) return; stack.pop(); paint(-1); }
  function close(v = 0) {
    if (!el) return;
    const e1 = el, s1 = scrim; el = scrim = null;
    const s = sp; sp = null;
    spring({ from: s ? s.value : 0, to: 1, v: typeof v === "number" ? v : 0, k: 300, c: 34, onUpdate: p => { e1.style.transform = `translate3d(0, ${(Math.min(1, p) * H()).toFixed(1)}px, 0)`; s1.style.opacity = Math.max(0, 1 - p); }, onDone: () => { e1.remove(); s1.remove(); } });
    s?.stop();
    const home = $("#m-home"), dock = $(".m-dock"); if (home) { home.inert = false; home.removeAttribute("aria-hidden"); } if (dock) { dock.inert = false; dock.removeAttribute("aria-hidden"); }
    if (prevFocus && prevFocus.isConnected) prevFocus.focus({ preventScroll: true });
  }
  function refresh() { if (!el) return; const top = stack[stack.length - 1]; if (top.id === "settings") { const a = document.activeElement; const sel = a?.dataset?.mset ? `[data-mset="${a.dataset.mset}"][data-v="${a.dataset.v}"]` : a?.dataset?.k ? `[data-k="${a.dataset.k}"]` : a?.dataset?.act === "accent" ? `[data-act="accent"][data-v="${a.dataset.v}"]` : null; const st = $(".sheet-scroll", el).scrollTop; paint(); $(".sheet-scroll", el).scrollTop = st; if (sel) $(sel, el)?.focus({ preventScroll: true }); } }
  return { open, close, refresh, get isOpen() { return !!el; } };
})();
function mountPhone() {
  const ph = $("#phone"); ph.innerHTML = phoneHTML();
  const d = $("#m-date"); if (d) d.textContent = new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long" }).format(new Date());
  ph.addEventListener("click", e => { const b = e.target.closest("[data-mapp]"); if (b && !b.closest(".sheet")) Sheet.open(b.dataset.mapp); });
}

/* ============================================================
   SIMPLE VIEW
   ============================================================ */
function enterSimple() {
  closeMenu(); Spot.close(false); Sheet.close(); QL.close(false);
  store.set("simple", true); setMode();
}
function exitSimple() { store.set("simple", false); setMode(); }

/* ============================================================
   INIT
   ============================================================ */
function setMode() {
  const want = store.get("simple", false) ? "simple" : MOBILE_Q.matches ? "mobile" : "desktop";
  if (want === MODE) return;
  const prev = MODE; MODE = want;
  const desk = $("#desk"), phone = $("#phone"), simple = $("#simple"), wall = $("#wall");
  document.body.classList.toggle("is-simple", want === "simple");
  desk.hidden = want !== "desktop"; phone.hidden = want !== "mobile"; simple.hidden = want !== "simple"; wall.hidden = want === "simple";
  if (want === "simple") {
    simple.innerHTML = simpleView(); document.title = `${CONTENT.handle} — Minecraft Staff Portfolio`;
    if (prev) $("h1", simple).setAttribute("tabindex", "-1"), $("h1", simple).focus();
    return;
  }
  simple.innerHTML = "";
  if (want === "desktop" && !desk.dataset.ready) mountDesktop();
  if (want === "mobile" && !phone.dataset.ready) { mountPhone(); phone.dataset.ready = 1; }
  if (want === "desktop" && prev) WM.focused && WM.focus(WM.focused, true);
}
function mountDesktop() {
  const desk = $("#desk"); desk.dataset.ready = 1;
  desk.innerHTML = `<header class="menubar glass glass--hero" aria-label="Menu bar">${menubarHTML()}</header><main id="wins" aria-label="Windows"></main><nav class="dock" aria-label="Dock"></nav>`;
  wireMenubar($(".menubar", desk)); tickClock(); syncMenubar();
  Dock.mount($(".dock", desk));
  WM.init($("#wins", desk));
}
function globalKeys(e) {
  const mod = e.metaKey || e.ctrlKey, typing = e.target.closest?.("input, textarea, [contenteditable]");
  const k = e.key.toLowerCase();
  if ((mod && k === "k") || ((e.ctrlKey || e.metaKey) && e.code === "Space")) { if (MODE === "simple") return; e.preventDefault(); return Spot.toggle(); }
  if (e.key === "Escape") { if (MENU) return closeMenu(true); if (Spot.isOpen) return Spot.close(); if (QL.open) return QL.close(); if (Sheet.isOpen) return Sheet.close(); }
  if (MODE !== "desktop") return;
  const f = WM.focused, altOnly = e.altKey && !mod;
  if (altOnly && typing) return;
  if ((mod || e.altKey) && e.code === "KeyW") { if (f) { e.preventDefault(); WM.close(f); } return; }
  if ((mod || e.altKey) && e.code === "KeyM") { if (f) { e.preventDefault(); WM.minimize(f); } return; }
  if ((mod || e.altKey) && e.code === "Backquote") { e.preventDefault(); return WM.cycle(); }
  if (e.ctrlKey && e.key === "F2") { e.preventDefault(); const a = $(".mb-logo"); rove(a); }
}
function init() {
  applyPrefs();
  if (CSS.supports("backdrop-filter", "url(#refract) blur(1px)") && !/Firefox/.test(navigator.userAgent)) document.documentElement.classList.add("has-refract");
  onPrefs.push(() => { syncMenubar(); Wall.prefs(); const s = WM.get?.("settings"); if (s) Settings.refresh(s); Sheet.refresh(); });
  setMode();
  MOBILE_Q.addEventListener?.("change", setMode);
  document.addEventListener("keydown", globalKeys);
  $("#skip").addEventListener("click", e => { e.preventDefault(); enterSimple(); });
  const start = () => {
    // the wallpaper waits until the page is up, so it never delays first paint
    setTimeout(() => { if (!Wall.init($("#wp"))) $("#wp").remove(); }, 60);
    if (MODE === "simple") return;
    setTimeout(notify, 4000);
  };
  if (MODE === "desktop") boot(() => (document.readyState === "complete" ? start() : addEventListener("load", start, { once: true })));
  else document.readyState === "complete" ? start() : addEventListener("load", start, { once: true });
}
init();
