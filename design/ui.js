/* ============================================================
   CONTENT DATA: the only place you need to edit
   ============================================================ */
const CONTENT = {
  handle: "3vhy",
  age: 19,
  tagline: "Minecraft staff on 13 servers so far, from Helper all the way to Owner.",
  availability: "Open to new staff teams",
  status: "Staffing on 1 server right now",
  about: [
    "I'm **3vhy**, I'm 19 and I've been on staff teams across 13 Minecraft servers, starting out as a Helper and working my way up through Mod, Sr. Mod and Admin.",
    "Right now I moderate at **BreezeVanilla**. I've also owned **SoulVanilla** and helped out at **CrystalRoyale**."
  ],
  // Rank order = career ladder, lowest first. "offLadder" ranks sit beside it.
  ranks: [
    { id: "helper", name: "Helper",     color: "#30C75A", icon: "heart-handshake" },
    { id: "mod",    name: "Mod",        color: "#0A84FF", icon: "shield" },
    { id: "srmod",  name: "Sr. Mod",    color: "#BF5AF2", icon: "shield-check" },
    { id: "admin",  name: "Admin",      color: "#FF453A", icon: "settings-2" },
    { id: "mgmt",   name: "Management", color: "#00B3AB", icon: "users", offLadder: true },
    { id: "owner",  name: "Owner",      color: "#F2A600", icon: "crown" }
  ],
  // status: "current" | "past". owned: true = your own server (not counted as a staff team).
  // Optional fields, leave "" or [] if unknown: ip, link, players, start, end, did[], promotions[]
  servers: [
    { name: "BreezeVanilla",  role: "Mod",     rank: "mod",    status: "current" },
    { name: "SoulVanilla",    role: "Owner",   rank: "owner",  status: "past", owned: true },
    { name: "CrystalRoyale",  role: "Helper",  rank: "helper", status: "past" },
    { name: "FrostSMP",       role: "Sr. Mod", rank: "srmod",  status: "past" },
    { name: "BonkMC",         role: "Mod",     rank: "mod",    status: "past" },
    { name: "VincentVanilla", role: "Helper",  rank: "helper", status: "past" },
    { name: "McDiscover",     role: "Admin",   rank: "admin",  status: "past" },
    { name: "BerryMC",        role: "Mod",     rank: "mod",    status: "past" },
    { name: "NightVanilla",   role: "Mod",     rank: "mod",    status: "past" },
    { name: "MonkeyVanilla",  role: "Media Manager & Staff Manager", rank: "mgmt", status: "past", note: "Discontinued" },
    { name: "TurtleSMP",      role: "Sr. Mod", rank: "srmod",  status: "past" },
    { name: "FrogDupe",       role: "Helper",  rank: "helper", status: "past" },
    { name: "StarVanilla",    role: "Admin",   rank: "admin",  status: "past" },
    { name: "FruitVanilla",   role: "Admin",   rank: "admin",  status: "past" }
  ],
  skills: [
    { group: "Moderation", icon: "shield", items: [
      { name: "Moderation", desc: "Mod and Sr. Mod on six servers.", ranks: ["mod", "srmod"] },
      { name: "Ticket handling", desc: "Working through player tickets and reports." } ] },
    { group: "Community", icon: "heart-handshake", items: [
      { name: "Player support", desc: "Helper on three servers.", ranks: ["helper"] },
      { name: "Community events", desc: "Running events for server communities." } ] },
    { group: "Leadership", icon: "crown", items: [
      { name: "Administration", desc: "Admin on McDiscover, StarVanilla and FruitVanilla.", ranks: ["admin"] },
      { name: "Running a server", desc: "Owned SoulVanilla.", ranks: ["owner"] },
      { name: "Staff & media management", desc: "MM & SM at MonkeyVanilla.", ranks: ["mgmt"] } ] },
    { group: "Technical", icon: "code", items: [
      { name: "Plugin configuration", desc: "Setting up and configuring server plugins." },
      { name: "Discord bot setup", desc: "Setting up bots for server Discords." },
      { name: "Languages & tools", tags: ["Python", "Java", "JavaScript", "TypeScript", "HTML and CSS", "SQL", "Git", "Bash", "C++"] } ] }
  ],
  contact: {
    title: "Want me on your staff team?",
    text: "Send me a message on Discord.",
    discord: { username: "3vhy", id: "629533115496529923" },
    github: "https://github.com/3vhy",
    email: ""
  },
  notification: { title: "3vhy", body: "Open to new staff teams. Message me on Discord." },
  // EDIT ME: the joke inside Trash → drama.txt
  trash: {
    file: "drama.txt",
    text: "STAFF CHAT, 2:14 AM\n\n" +
          "Mod 1: someone built a dirt hut at spawn\n" +
          "Mod 2: griefing?\n" +
          "Admin: it has a little flower pot\n" +
          "Mod 1: ...it does have a little flower pot\n\n" +
          "Outcome: hut declared a protected landmark.\n" +
          "Builder promoted to Head of Architecture.\n" +
          "Nobody was banned. Everyone got a cookie.\n\n" +
          "(This is the only drama I keep. The rest goes in the trash.)"
  },
  footer: "© 2026 3vhy · Not an official Minecraft product. Not approved by or associated with Mojang or Microsoft. Interface inspired by macOS 27 Golden Gate; not affiliated with Apple."
};

/* ============================================================
   DERIVED DATA + RENDER HELPERS
   ============================================================ */
const RANK = Object.fromEntries(CONTENT.ranks.map((r, i) => [r.id, { ...r, order: i }]));
const SERVERS = CONTENT.servers.map((s, i) => ({ ...s, i, r: RANK[s.rank] }));
const STAFF_TEAMS = SERVERS.filter(s => !s.owned).length;
const ACTIVE = SERVERS.filter(s => s.status === "current");
const RANKS_HELD = new Set(SERVERS.map(s => s.rank)).size;

const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const md = s => esc(s).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>");
const icon = (n, c = "") => `<svg class="i ${c}" aria-hidden="true"><use href="#i-${n}"/></svg>`;
const MONO = `<svg class="mono" viewBox="0 0 24 24" aria-hidden="true"><path d="M3.7 7.4C4.3 6.1 5.5 5.3 7 5.3c1.9 0 3.3 1.2 3.3 2.9 0 1.7-1.4 3-3.4 3 2.2 0 3.7 1.3 3.7 3.2 0 1.9-1.6 3.3-3.7 3.3-1.6 0-2.9-.8-3.5-2.1"/><path d="M13.7 10.4l3.2 7.2 3.2-7.2"/></svg>`;
const words = n => n.match(/[A-Z][a-z]+|[A-Z]+(?![a-z])|\d+/g) || [n];
const baseMono = n => words(n).slice(0, 2).map(w => w[0]).join("");
// two servers with the same initials (BonkMC / BerryMC) get their first two letters instead ("Bo" / "Be")
const MONO_OF = (() => { const seen = {}; CONTENT.servers.forEach(s => (seen[baseMono(s.name)] = (seen[baseMono(s.name)] || 0) + 1));
  return Object.fromEntries(CONTENT.servers.map(s => [s.name, s.mono || (seen[baseMono(s.name)] > 1 ? s.name.slice(0, 2) : baseMono(s.name))])); })();
const initials = n => MONO_OF[n] || baseMono(n);
const srv = (s, cls = "") => `<span class="srv ${cls}" style="--rk:${s.r.color}" aria-hidden="true"><span class="sq"></span><b>${initials(s.name)}</b></span>`;
const statusText = s => s.note || (s.status === "current" ? "Current" : "Past");

// the pixel turtle from the original 3vhy sites
const TURTLE = [".......kkkkkkkk.......", ".....kkDdDdDdDdkk.....", "....kDdDdDdDdDdDdk....", "...kdDdDdDdDdDdDdDk.kk", "..kyyyyyyyyyyyyyyykLwk", "..kkkkkkkkkkkkkkkkkLLk", "...kLLk.......kLLk....", "...kLk.........kLk....", "...kk..........kk....."];
const TP = { k: "#1d2b22", D: "#3f6b34", d: "#6a9a45", y: "#f3eed7", L: "#9cc46b", w: "#ffffff" };
const turtle = () => {
  let r = "";
  TURTLE.forEach((row, y) => { for (let x = 0; x < row.length;) { const ch = row[x]; if (ch === ".") { x++; continue; } let n = 1; while (row[x + n] === ch) n++; r += `<rect x="${x}" y="${y}" width="${n}" height="1" fill="${TP[ch]}"/>`; x += n; } });
  return `<svg class="turtle" viewBox="0 0 22 9" shape-rendering="crispEdges" aria-hidden="true">${r}</svg>`;
};

const APPS = {
  servers:  { name: "Servers",         icon: "server" },
  about:    { name: "About 3vhy",      icon: null },
  exp:      { name: "Experience",      icon: "route" },
  skills:   { name: "Skills",          icon: "sparkles" },
  contact:  { name: "Contact",         icon: "mail" },
  settings: { name: "System Settings", icon: "settings" },
  trash:    { name: "Trash",           icon: "trash-2" }
};
const appIcon = (id, cls = "") => `<span class="app-icon ai-${id} ${cls}" aria-hidden="true"><span class="sq"></span>${id === "about" ? turtle() : icon(APPS[id].icon)}</span>`;

const TL = (disabled = []) => `<div class="tl" role="group" aria-label="Window controls">
  <button class="tl-close" aria-label="Close"${disabled.includes("close") ? " disabled" : ""}><svg viewBox="0 0 8 8"><path d="M2 2l4 4M6 2L2 6"/></svg></button>
  <button class="tl-min" aria-label="Minimize"${disabled.includes("min") ? " disabled" : ""}><svg viewBox="0 0 8 8"><path d="M1.6 4h4.8"/></svg></button>
  <button class="tl-zoom" aria-label="Zoom"${disabled.includes("zoom") ? " disabled" : ""}><svg viewBox="0 0 8 8"><path d="M1.6 6.4V2.8l3.6 3.6zM6.4 1.6v3.6L2.8 1.6z"/></svg></button>
</div>`;

const listJoin = a => a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1];
const byRank = id => SERVERS.filter(s => s.rank === id);

/* ---------- chrome ---------- */
function win({ id, title, x, y, w, h, blur = false, z = 1, sidebar = "", toolbar = "", body = "", inspector = "", label }) {
  return `<section class="win${blur ? " is-blur" : ""}" id="w-${id}" role="dialog" aria-modal="false" aria-labelledby="t-${id}"
    style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;z-index:${z}">
    ${sidebar ? `<nav class="sidebar" aria-label="${esc(label || title)} sidebar"><div class="sb-top">${TL()}</div><div class="sb-scroll">${sidebar}</div></nav>` : ""}
    <div class="win-main">
      <header class="toolbar">${sidebar ? "" : TL()}${toolbar || `<div class="tb-title tb-center" id="t-${id}">${esc(title)}</div>`}</header>
      ${inspector ? `<div class="win-row">${body}${inspector}</div>` : body}
    </div>
  </section>`;
}
function menubar(app = "3vhy", { open = null, theme = "dark", clock = "Sun 13 Dec 10:58" } = {}) {
  const m = ["File", "View", "Window", "Help"];
  return `<header class="menubar glass glass--hero" role="menubar" aria-label="Menu bar">
    <button class="mb-item mb-logo" role="menuitem" aria-haspopup="true" aria-expanded="${open === "logo"}" aria-label="3vhy menu">${MONO}</button>
    <button class="mb-item mb-app" role="menuitem" aria-haspopup="true">${esc(app)}</button>
    ${m.map(x => `<button class="mb-item" role="menuitem" aria-haspopup="true" aria-expanded="${open === x}">${x}</button>`).join("")}
    <span class="mb-spacer"></span>
    <button class="mb-item" aria-label="Toggle dark mode">${icon(theme === "dark" ? "moon" : "sun", "i--sm")}</button>
    <button class="mb-item" aria-label="Spotlight search">${icon("search", "i--sm")}</button>
    <span class="mb-item mb-clock">${clock}</span>
  </header>`;
}
function menu(items, { x, y }) {
  return `<div class="menu glass" role="menu" style="left:${x}px;top:${y}px">${items.map(it => it === "-" ? `<div class="menu-sep" role="separator"></div>` :
    `<button class="menu-item${it.active ? " is-active" : ""}" role="${it.check != null ? "menuitemcheckbox" : "menuitem"}"${it.check != null ? ` aria-checked="${!!it.check}"` : ""}${it.disabled ? ' aria-disabled="true"' : ""}>${it.check != null ? icon("check", "i--sm check") : ""}${esc(it.t)}${it.k ? `<span class="kbd">${it.k}</span>` : ""}</button>`).join("")}</div>`;
}
const DOCK = ["servers", "about", "exp", "skills", "contact", "settings"];
function dock(open = [], { hover = null, scale = {} } = {}) {
  const b = id => `<button class="dock-btn${open.includes(id) ? " is-open" : ""}" aria-label="${APPS[id].name}" style="${scale[id] ? `transform:scale(${scale[id]});margin:0 ${(scale[id] - 1) * 25}px` : ""}">${appIcon(id)}<span class="dock-dot"></span>${hover === id ? `<span class="tooltip glass" style="bottom:${50 * (scale[id] || 1) + 14}px;left:50%;transform:translateX(-50%) scale(${1 / (scale[id] || 1)});transform-origin:50% 100%">${APPS[id].name}</span>` : ""}</button>`;
  return `<nav class="dock glass glass--hero" role="toolbar" aria-label="Dock">${DOCK.map(b).join("")}<span class="dock-sep"></span>${b("trash")}</nav>`;
}
const notif = ({ x, y }) => `<div class="notif glass" role="status" style="left:${x}px;top:${y}px">${appIcon("about")}<div><b>${esc(CONTENT.notification.title)}</b><p>${esc(CONTENT.notification.body)}</p></div><time>now</time></div>`;

/* ---------- apps ---------- */
function aboutBody() {
  const tiles = [[STAFF_TEAMS, "staff teams"], ["Helper → Owner", "rank path", "sm"], [RANKS_HELD, "ranks held"], [ACTIVE.length, `active now · ${ACTIVE.map(s => s.name).join(", ")}`]];
  return `<div class="win-scroll" style="padding-top:0"><div class="about">
    <div class="about-hero"><div class="avatar" aria-hidden="true">${MONO}</div>
      <div><h1 id="t-about">${esc(CONTENT.handle)}</h1><p class="pitch">${esc(CONTENT.tagline)}</p>
      <span class="pill"><span class="dot" style="--c:#30C75A"></span>${esc(CONTENT.availability)}</span></div></div>
    <div class="stats">${tiles.map(([n, l, c]) => `<div class="stat"><b class="num ${c || ""}">${esc(n)}</b><span>${esc(l)}</span></div>`).join("")}</div>
    ${CONTENT.about.map(p => `<p class="bio">${md(p)}</p>`).join("")}
    <div class="actions"><button class="btn btn--primary btn--lg">${icon("server", "i--sm")}View Servers</button><button class="btn btn--lg">${icon("mail", "i--sm")}Contact Me</button></div>
  </div></div>`;
}
function serversSidebar(sel = "all") {
  const it = (k, ic, t, n, rk) => `<button class="sb-item" aria-current="${sel === k}">${icon(ic, rk ? "rk" : "")}${t}<span class="count num">${n}</span></button>`;
  return `<div class="sb-head">Favorites</div>
    ${it("all", "layout-grid", "All Servers", SERVERS.length)}${it("active", "circle-dot", "Currently Active", ACTIVE.length)}${it("owned", "crown", "Owned", SERVERS.filter(s => s.owned).length)}
    <div class="sb-head">Ranks</div>
    ${[...CONTENT.ranks].reverse().map(r => `<button class="sb-item" aria-current="${sel === r.id}"><svg class="i rk" style="--rk:${r.color}" aria-hidden="true"><use href="#i-${r.icon}"/></svg>${r.name}<span class="count num">${byRank(r.id).length}</span></button>`).join("")}`;
}
function serversToolbar(view = "icons", title = "All Servers", sub = `${SERVERS.length} servers`, q = "") {
  return `<div class="tb-group"><button class="btn btn--icon" aria-label="Back">${icon("chevron-left")}</button><button class="btn btn--icon" aria-label="Forward" disabled>${icon("chevron-right")}</button></div>
    <div class="tb-title" id="t-servers">${esc(title)}<small>${esc(sub)}</small></div><span class="tb-spacer"></span>
    <div class="seg" role="group" aria-label="View"><button aria-pressed="${view === "icons"}" aria-label="as Icons">${icon("layout-grid", "i--sm")}</button><button aria-pressed="${view === "list"}" aria-label="as List">${icon("list", "i--sm")}</button></div>
    <button class="btn btn--icon" aria-label="Sort">${icon("arrow-up-down")}</button>
    <button class="btn btn--icon" aria-label="Get Info">${icon("info")}</button>
    <label class="search" style="width:150px">${icon("search", "i--sm")}<input placeholder="Search" value="${esc(q)}" aria-label="Search servers"></label>`;
}
function serversGrid(sel = -1, list = SERVERS) {
  const groups = [["Right now", list.filter(s => s.status === "current")], ["Previous servers", list.filter(s => s.status !== "current")]].filter(g => g[1].length);
  return `<div class="win-scroll">${groups.map(([g, rows]) => `<div class="group-head" style="margin:14px 24px 2px">${g}</div><div class="grid" role="listbox" aria-label="${g}">${rows.map(s =>
    `<button class="card${s.i === sel ? " is-selected" : ""}" role="option" aria-selected="${s.i === sel}">${srv(s)}<span class="lbl">${esc(s.name)}</span><span class="sub">${esc(s.role.length > 16 ? "Management" : s.role)}</span></button>`).join("")}</div>`).join("")}</div>`;
}
function serversList(sel = -1, list = SERVERS) {
  return `<div class="win-scroll"><div class="list-head" style="background:var(--win-bg);margin-top:0"><button>Name ${icon("chevron-down", "i--sm")}</button><button>Role</button><button>Status</button></div>
    <div role="listbox" aria-label="Servers" style="padding-top:4px">${list.map(s => `<div class="list-row${s.i === sel ? " is-selected" : ""}" role="option" aria-selected="${s.i === sel}">
      <span class="name">${srv(s, "srv--sm")}${esc(s.name)}</span><span><span class="rk-chip" style="--rk:${s.r.color}">${esc(s.role)}</span></span><span class="secondary">${esc(statusText(s))}</span></div>`).join("")}</div></div>`;
}
function rankSummary() {
  const max = Math.max(...CONTENT.ranks.map(r => byRank(r.id).length));
  return `<aside class="inspector" aria-label="Rank summary"><div style="font:var(--t-headline);margin-bottom:4px">Rank Summary</div>
    <p class="secondary" style="margin:0 0 14px;font:var(--t-callout)">${SERVERS.length} roles across ${STAFF_TEAMS} staff teams and 1 owned server.</p>
    ${[...CONTENT.ranks].reverse().map(r => `<div class="bar-row" style="--rk:${r.color}"><span>${r.name}</span><span class="bar"><i style="width:${byRank(r.id).length / max * 100}%"></i></span><span class="num secondary" style="text-align:right">${byRank(r.id).length}</span></div>`).join("")}
    <div class="group-head">Currently active</div>
    ${ACTIVE.map(s => `<div style="display:flex;gap:10px;align-items:center">${srv(s, "srv--sm")}<span><b style="font-weight:600">${esc(s.name)}</b> <span class="secondary">· ${esc(s.role)}</span></span></div>`).join("")}
  </aside>`;
}
function ladder(s) {
  const L = CONTENT.ranks.filter(r => !r.offLadder);
  if (s.r.offLadder) return `<span class="rk-chip" style="--rk:${s.r.color}">${icon(s.r.icon, "i--sm")}${esc(s.r.name)} (alongside the ladder)</span>`;
  return `<div class="ladder" role="img" aria-label="Rank held: ${esc(s.r.name)}">${L.map(r => `<div class="step${r.id === s.rank ? " is-held" : ""}" style="--rk:${r.color}"><span class="node"></span>${r.name}</div>`).join("")}</div>`;
}
function quickLook(s, { x, y }) {
  const rows = [["Role", esc(s.role)], ["Status", `<span class="pill" style="height:20px"><span class="dot" style="--c:${s.status === "current" ? "#30C75A" : "var(--label-3)"}"></span>${esc(statusText(s))}</span>`], ["Kind", s.owned ? "Owned server" : "Staff team"]];
  return `<div class="ql glass" role="dialog" aria-label="Quick Look: ${esc(s.name)}" style="left:${x}px;top:${y}px">
    <div class="ql-head">${TL(["min"])}<span class="tb-title">${esc(s.name)}</span><button class="btn btn--icon" aria-label="Open in Servers">${icon("external-link", "i--sm")}</button></div>
    <div class="ql-body"><div class="ql-hero">${srv(s, "srv--xl")}<div><h3>${esc(s.name)}</h3><p><span class="rk-chip" style="--rk:${s.r.color}">${icon(s.r.icon, "i--sm")}${esc(s.role)}</span></p></div></div>
      <div><div class="group-head" style="margin-top:0">Rank held</div>${ladder(s)}</div>
      <div class="box">${rows.map(([k, v]) => `<div class="box-row"><span class="secondary" style="width:72px">${k}</span><span>${v}</span></div>`).join("")}</div>
    </div></div>`;
}
function experienceBody() {
  const order = ["helper", "mod", "srmod", "admin", "mgmt", "owner"];
  return `<div class="win-scroll" style="padding-top:0"><div class="tl-wrap"><div class="tl-intro"><h2 id="t-exp">Helper → Owner</h2><p>${STAFF_TEAMS} staff teams and one server of my own.</p></div>
    <ol class="timeline">${order.map((id, i) => { const r = RANK[id], L = byRank(id); return `<li class="ms${id === "owner" ? " is-top" : ""}"><span class="node"></span>
      <div class="kicker">Chapter ${i + 1}</div><h3>${r.name}</h3><p>${r.name === "Owner" ? "Owned" : r.name + " on"} ${listJoin(L.map(s => s.name))}.</p>
      <div class="servers">${L.map(s => `<span class="chip">${srv(s, "srv--sm")}${esc(s.name)}${s.status === "current" ? ' <span class="tag" style="color:#30C75A">NOW</span>' : s.note ? ` <span class="tag">${esc(s.note)}</span>` : ""}</span>`).join("")}</div></li>`; }).join("")}</ol></div></div>`;
}
function skillsBody() {
  return `<div class="win-scroll" style="padding-top:0"><div class="skills">${CONTENT.skills.map(g => `<article class="skill-card"><h3>${icon(g.icon)}${esc(g.group)}</h3>
    ${g.items.map(k => `<div class="skill"><b>${esc(k.name)}</b>${k.desc ? `<span>${esc(k.desc)}</span>` : ""}${k.tags ? `<div class="tags">${k.tags.map(t => `<span>${esc(t)}</span>`).join("")}</div>` : ""}</div>`).join("")}</article>`).join("")}</div></div>`;
}
function contactBody() {
  const c = CONTENT.contact;
  return `<div class="win-scroll"><div class="compose-field"><label>To:</label><span class="token">${esc(CONTENT.handle)}</span></div>
    <div class="compose-field"><label for="subj">Subject:</label><input id="subj" value="Staff position"></div>
    <div class="compose-body"><p class="lead"><b>${esc(c.title)}</b> ${esc(c.text)}</p>
      <div class="box">
        <div class="box-row"><span class="set-icon" style="--c1:#7B83FF;--c2:#4E57E0">${icon("message-circle")}</span><div style="flex:1;min-width:0"><b style="font-weight:600">Discord</b><div class="secondary">@${esc(c.discord.username)}</div></div>
          <button class="btn">${icon("copy", "i--sm")}Copy</button><button class="btn btn--primary">Open profile</button></div>
        <div class="box-row"><span style="width:22px"></span><div style="flex:1"><span class="secondary">User ID</span> <span class="num">${esc(c.discord.id)}</span></div><button class="btn btn--plain">Copy ID</button></div>
        <div class="box-row"><span class="set-icon" style="--c1:#4A4858;--c2:#22212B"><svg class="i" style="fill:#fff;stroke:none"><use href="#i-github"/></svg></span><div style="flex:1"><b style="font-weight:600">GitHub</b><div class="secondary">github.com/3vhy</div></div>
          <button class="btn">${icon("external-link", "i--sm")}Open</button></div>
      </div></div></div>`;
}
const ACCENTS = [["gold", "#D4A548"], ["blue", "#0772DE"], ["purple", "#9E4CD7"], ["pink", "#D4376B"], ["red", "#D93429"], ["orange", "#FF9F0A"], ["yellow", "#FFD60A"], ["green", "#2DBE55"], ["graphite", "#737377"]];
function settingsSidebar(sel = "appearance") {
  const it = (k, ic, t, c1, c2) => `<button class="sb-item" aria-current="${sel === k}"><span class="set-icon" style="--c1:${c1};--c2:${c2}">${icon(ic)}</span>${t}</button>`;
  return `<div style="height:8px"></div>${it("appearance", "sun", "Appearance", "#5B5A6E", "#2A2938")}${it("about", "info", "About", "#9A9AA2", "#62626B")}${it("reset", "rotate-ccw", "Reset Desktop", "#F0A23A", "#C46F12")}`;
}
function settingsBody({ theme = "dark", accent = "gold", wp = theme === "light" ? "sun" : "dusk", WP = {} } = {}) {
  const row = (l, ctl) => `<div class="box-row" style="min-height:44px"><span style="flex:1">${l}</span>${ctl}</div>`;
  const th = (k, t, img) => `<button role="radio" aria-checked="${theme === k}"><span class="thumb" style="background-image:${img}"></span>${t}</button>`;
  return `<div class="win-scroll"><div class="pane" style="display:grid;gap:18px">
    <div class="box" style="padding:14px 16px"><div class="theme-pick" role="radiogroup" aria-label="Appearance">${th("light", "Light", `url(${WP.sun})`)}${th("dark", "Dark", `url(${WP.dusk})`)}<button role="radio" aria-checked="${theme === "auto"}"><span class="thumb split" style="background-image:url(${WP.sun})"><i style="background-image:url(${WP.dusk})"></i></span>Auto</button></div></div>
    <div class="box">
      ${row("Accent color", `<div class="swatches" role="radiogroup" aria-label="Accent color">${ACCENTS.map(([k, c]) => `<button class="swatch" role="radio" aria-label="${k}" aria-checked="${accent === k}" style="--sw:${c}"></button>`).join("")}</div>`)}
      ${row("Reduce transparency", `<button class="switch" role="switch" aria-checked="false" aria-label="Reduce transparency"></button>`)}
      ${row("Reduce motion", `<button class="switch" role="switch" aria-checked="false" aria-label="Reduce motion"></button>`)}
    </div>
    <div class="box" style="padding:14px 16px"><div style="margin-bottom:10px">Wallpaper</div><div class="theme-pick" role="radiogroup" aria-label="Wallpaper">
      <button role="radio" aria-checked="${wp === "dusk"}"><span class="thumb" style="width:120px;height:76px;background-image:url(${WP.dusk})"></span>Gold Ribbons Dusk</button>
      <button role="radio" aria-checked="${wp === "sun"}"><span class="thumb" style="width:120px;height:76px;background-image:url(${WP.sun})"></span>Gold Ribbons Sunlit</button></div></div>
  </div></div>`;
}
const trashBody = () => `<div class="win-scroll" style="padding-top:0"><div class="doc">${esc(CONTENT.trash.text)}</div></div>`;

function spotlight(q, rows) {
  return `<div class="scrim"></div><div class="spotlight glass glass--hero" role="dialog" aria-label="Spotlight">
    <div class="sp-input">${icon("search")}<input value="${esc(q)}" aria-label="Spotlight search"></div>
    <div class="sp-results" role="listbox">${rows}</div></div>`;
}
