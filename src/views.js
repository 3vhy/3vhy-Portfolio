/* ============================================================
   DERIVED DATA + TEMPLATES (pure functions: no DOM access here,
   so the build can also render Simple View into <noscript>)
   ============================================================ */
const RANK = Object.fromEntries(CONTENT.ranks.map((r, i) => [r.id, { ...r, order: i }]));
const SERVERS = CONTENT.servers.map((s, i) => ({ ...s, i, r: RANK[s.rank] }));
const STAFF_TEAMS = SERVERS.filter(s => !s.owned).length;
const ACTIVE = SERVERS.filter(s => s.status === "current");
const OWNED = SERVERS.filter(s => s.owned);
const RANKS_HELD = new Set(SERVERS.map(s => s.rank)).size;
const LADDER = CONTENT.ranks.filter(r => !r.offLadder);
const TOP_RANK = [...CONTENT.ranks].reverse().find(r => SERVERS.some(s => s.rank === r.id)) || CONTENT.ranks[0];
const RANK_PATH = `${LADDER[0].name} → ${TOP_RANK.name}`;

const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const fill = s => String(s ?? "").replace(/\{teams\}/g, STAFF_TEAMS);
const md = s => esc(fill(s)).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>");
const plain = s => fill(s).replace(/\*\*/g, "");
const icon = (n, c = "") => `<svg class="i ${c}" aria-hidden="true"><use href="#i-${n}"/></svg>`;
const MONO = `<svg class="mono" viewBox="0 0 24 24" aria-hidden="true"><path d="M3.7 7.4C4.3 6.1 5.5 5.3 7 5.3c1.9 0 3.3 1.2 3.3 2.9 0 1.7-1.4 3-3.4 3 2.2 0 3.7 1.3 3.7 3.2 0 1.9-1.6 3.3-3.7 3.3-1.6 0-2.9-.8-3.5-2.1"/><path d="M13.7 10.4l3.2 7.2 3.2-7.2"/></svg>`;
const words = n => n.match(/[A-Z][a-z]+|[A-Z]+(?![a-z])|\d+/g) || [n];
const baseMono = n => words(n).slice(0, 2).map(w => w[0]).join("");
// two servers with the same initials (BonkMC / BerryMC) get their first two letters instead ("Bo" / "Be")
const MONO_OF = (() => { const seen = {}; CONTENT.servers.forEach(s => (seen[baseMono(s.name)] = (seen[baseMono(s.name)] || 0) + 1));
  return Object.fromEntries(CONTENT.servers.map(s => [s.name, s.mono || (seen[baseMono(s.name)] > 1 ? s.name.slice(0, 2) : baseMono(s.name))])); })();
const initials = n => MONO_OF[n] || baseMono(n);
const srv = (s, cls = "") => `<span class="srv ${cls}" style="--rk:${s.r.color}" aria-hidden="true"><span class="sq"></span><b>${esc(initials(s.name))}</b></span>`;
const statusText = s => s.note || (s.status === "current" ? "Current" : "Past");
const shortRole = s => s.role.length > 16 ? s.r.name : s.role;
const listJoin = a => a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1];
const byRank = id => SERVERS.filter(s => s.rank === id);
const plural = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;
const DISCORD_URL = `https://discord.com/users/${CONTENT.contact.discord.id}`;

// the pixel turtle from the original 3vhy sites
const TURTLE = [".......kkkkkkkk.......", ".....kkDdDdDdDdkk.....", "....kDdDdDdDdDdDdk....", "...kdDdDdDdDdDdDdDk.kk", "..kyyyyyyyyyyyyyyykLwk", "..kkkkkkkkkkkkkkkkkLLk", "...kLLk.......kLLk....", "...kLk.........kLk....", "...kk..........kk....."];
const TP = { k: "#1d2b22", D: "#3f6b34", d: "#6a9a45", y: "#f3eed7", L: "#9cc46b", w: "#ffffff" };
const TURTLE_SVG = (() => {
  let r = "";
  TURTLE.forEach((row, y) => { for (let x = 0; x < row.length;) { const ch = row[x]; if (ch === ".") { x++; continue; } let n = 1; while (row[x + n] === ch) n++; r += `<rect x="${x}" y="${y}" width="${n}" height="1" fill="${TP[ch]}"/>`; x += n; } });
  return `<svg class="turtle" viewBox="0 0 22 9" shape-rendering="crispEdges" aria-hidden="true">${r}</svg>`;
})();

const APPS = {
  about:    { name: "About 3vhy",      short: "About",      icon: null,        w: 640, h: 560 },
  servers:  { name: "Servers",         short: "Servers",    icon: "server",    w: 1000, h: 620, minW: 520, minH: 360 },
  exp:      { name: "Experience",      short: "Experience", icon: "route",     w: 640, h: 640 },
  skills:   { name: "Skills",          short: "Skills",     icon: "sparkles",  w: 760, h: 620 },
  contact:  { name: "Contact",         short: "Contact",    icon: "mail",      w: 620, h: 560 },
  settings: { name: "System Settings", short: "Settings",   icon: "settings",  w: 760, h: 560, minW: 560 },
  trash:    { name: "Trash",           short: "Trash",      icon: "trash-2",   w: 520, h: 330 },
  doc:      { name: CONTENT.trash.file, short: CONTENT.trash.file, icon: "file-text", w: 560, h: 460, dockAs: "trash" },
  sysinfo:  { name: "About This Portfolio", short: "About This Portfolio", icon: null, w: 380, h: 470, fixed: true, dockAs: null },
  help:     { name: "Keyboard Shortcuts", short: "Shortcuts", icon: "keyboard", w: 460, h: 480, dockAs: null }
};
const DOCK_APPS = ["servers", "about", "exp", "skills", "contact", "settings"];
const appIcon = (id, cls = "") => `<span class="app-icon ai-${id} ${cls}" aria-hidden="true"><span class="sq"></span>${id === "about" ? TURTLE_SVG : icon(APPS[id].icon)}</span>`;

const TL = (disabled = []) => `<div class="tl" role="group" aria-label="Window controls">
  <button class="tl-close" data-act="close" aria-label="Close" tabindex="-1"${disabled.includes("close") ? " disabled" : ""}><svg viewBox="0 0 8 8"><path d="M2 2l4 4M6 2L2 6"/></svg></button>
  <button class="tl-min" data-act="min" aria-label="Minimize" tabindex="-1"${disabled.includes("min") ? " disabled" : ""}><svg viewBox="0 0 8 8"><path d="M1.6 4h4.8"/></svg></button>
  <button class="tl-zoom" data-act="zoom" aria-label="Zoom" tabindex="-1"${disabled.includes("zoom") ? " disabled" : ""}><svg viewBox="0 0 8 8"><path d="M1.6 6.4V2.8l3.6 3.6zM6.4 1.6v3.6L2.8 1.6z"/></svg></button>
</div>`;

/* ---------- window shell ---------- */
function winShell(id, { sidebar = "", toolbar = "", body = "", tl = [] } = {}) {
  const a = APPS[id];
  const handles = a.fixed ? "" : ["n", "s", "e", "w", "ne", "nw", "se", "sw"].map(d => `<span class="rz rz-${d}" data-rz="${d}"></span>`).join("");
  return `<div class="win-clip">
    ${sidebar ? `<nav class="sidebar" aria-label="${esc(a.short)} sidebar"><div class="sb-top">${TL(tl)}</div><div class="sb-scroll" data-region="sidebar">${sidebar}</div></nav>` : ""}
    <div class="win-main">
      <div class="toolbar" data-region="toolbar">${sidebar ? "" : TL(tl)}${toolbar || `<div class="tb-title tb-center" id="wt-${id}">${esc(a.name)}</div>`}</div>
      <div class="win-row" data-region="body">${body}</div>
    </div></div>${handles}`;
}

/* ---------- About ---------- */
function aboutBody() {
  const tiles = [[STAFF_TEAMS, "staff teams"], [RANK_PATH, "rank path", "sm"], [RANKS_HELD, "ranks held"], [ACTIVE.length, `active now${ACTIVE.length ? " · " + ACTIVE.map(s => s.name).join(", ") : ""}`]];
  return `<div class="win-scroll" style="padding-top:0"><div class="about">
    <div class="about-hero"><div class="avatar" aria-hidden="true">${MONO}</div>
      <div><h1>${esc(CONTENT.handle)}</h1><p class="pitch">${esc(fill(CONTENT.tagline))}</p>
      <span class="pill"><span class="dot" style="--c:#30C75A"></span>${esc(CONTENT.availability)}</span></div></div>
    <div class="stats">${tiles.map(([n, l, c]) => `<div class="stat"><b class="num ${c || ""}">${esc(n)}</b><span>${esc(l)}</span></div>`).join("")}</div>
    ${CONTENT.about.map(p => `<p class="bio">${md(p)}</p>`).join("")}
    <div class="actions"><button class="btn btn--primary btn--lg" data-act="open" data-app="servers">${icon("server", "i--sm")}View Servers</button><button class="btn btn--lg" data-act="open" data-app="contact">${icon("mail", "i--sm")}Contact Me</button></div>
  </div></div>`;
}

/* ---------- Servers (Finder) ---------- */
const FILTERS = { all: "All Servers", active: "Currently Active", owned: "Owned" };
const filterName = f => FILTERS[f] || (RANK[f] ? RANK[f].name : "All Servers");
function serverList({ filter = "all", q = "", sort = "default" } = {}) {
  let L = SERVERS.filter(s => filter === "all" || (filter === "active" ? s.status === "current" : filter === "owned" ? s.owned : s.rank === filter));
  const t = q.trim().toLowerCase();
  if (t) L = L.filter(s => [s.name, s.role, s.r.name, statusText(s)].some(v => v.toLowerCase().includes(t)));
  if (sort === "name") L = [...L].sort((a, b) => a.name.localeCompare(b.name));
  if (sort === "rank") L = [...L].sort((a, b) => b.r.order - a.r.order || a.i - b.i);
  if (sort === "status") L = [...L].sort((a, b) => (a.status === "current" ? 0 : 1) - (b.status === "current" ? 0 : 1) || a.i - b.i);
  return L;
}
function serversSidebar(st) {
  const it = (k, ic, t, n, color) => `<button class="sb-item" data-act="filter" data-f="${k}" aria-current="${st.filter === k}">${color ? `<svg class="i rk" style="--rk:${color}" aria-hidden="true"><use href="#i-${ic}"/></svg>` : icon(ic)}${esc(t)}<span class="count num">${n}</span></button>`;
  return `<div class="sb-head">Favorites</div>
    ${it("all", "layout-grid", "All Servers", SERVERS.length)}${it("active", "circle-dot", "Currently Active", ACTIVE.length)}${it("owned", "crown", "Owned", OWNED.length)}
    <div class="sb-head">Ranks</div>
    ${[...CONTENT.ranks].reverse().filter(r => byRank(r.id).length).map(r => it(r.id, r.icon, r.name, byRank(r.id).length, r.color)).join("")}`;
}
function serversToolbar(st, n) {
  const sel = st.sel >= 0 ? " · 1 selected" : "";
  return `<div class="cap" role="group" aria-label="History"><button data-act="back" aria-label="Back"${st.hi > 0 ? "" : " disabled"}>${icon("chevron-left")}</button><span class="cap-sep"></span><button data-act="fwd" aria-label="Forward"${st.hi < st.hist.length - 1 ? "" : " disabled"}>${icon("chevron-right")}</button></div>
    <div class="tb-title" id="wt-servers">${esc(filterName(st.filter))}<small>${plural(n, "server")}${sel}</small></div>
    <div class="tb-actions">
      <div class="cap cap--seg" role="group" aria-label="View"><button data-act="view" data-v="icons" aria-pressed="${st.view === "icons"}" aria-label="View as icons">${icon("layout-grid", "i--sm")}</button><span class="cap-sep"></span><button data-act="view" data-v="list" aria-pressed="${st.view === "list"}" aria-label="View as list">${icon("list", "i--sm")}</button></div>
      <div class="cap" role="group" aria-label="Actions"><button data-act="sortmenu" aria-label="Sort by" aria-haspopup="menu">${icon("arrow-up-down", "i--sm")}</button><span class="cap-sep"></span><button data-act="info" aria-label="Rank summary" aria-pressed="${st.info}">${icon("info", "i--sm")}</button></div>
      <label class="search">${icon("search", "i--sm")}<input type="search" data-act="q" placeholder="Search" value="${esc(st.q)}" aria-label="Search servers" autocomplete="off" spellcheck="false"></label>
    </div>`;
}
function serversContent(st, L) {
  if (!L.length) return `<div class="win-scroll"><p class="empty">No servers match “${esc(st.q)}”.</p></div>`;
  const opt = s => `role="option" id="srv-${s.i}" data-i="${s.i}" aria-selected="${s.i === st.sel}" tabindex="${s.i === (st.sel >= 0 ? st.sel : L[0].i) ? 0 : -1}"`;
  if (st.view === "list") {
    const H = (k, t) => `<button data-act="sort" data-s="${k}"${st.sort === k ? ` aria-sort="ascending"` : ""}>${t} ${icon("chevron-down", "i--sm")}</button>`;
    return `<div class="win-scroll"><div class="list-head" style="background:var(--win-bg);z-index:1">${H("name", "Name")}${H("rank", "Role")}${H("status", "Status")}</div>
      <div role="listbox" aria-label="Servers" aria-multiselectable="false" data-nav="list" style="padding:4px 0 12px">${L.map(s => `<div class="list-row${s.i === st.sel ? " is-selected" : ""}" ${opt(s)}>
        <span class="name">${srv(s, "srv--sm")}${esc(s.name)}</span><span><span class="rk-chip" style="--rk:${s.r.color}">${esc(s.role)}</span></span><span class="secondary">${esc(statusText(s))}</span></div>`).join("")}</div></div>`;
  }
  const groups = st.sort === "default"
    ? [["Right now", L.filter(s => s.status === "current")], ["Previous servers", L.filter(s => s.status !== "current")]].filter(g => g[1].length)
    : [[st.sort === "name" ? "By name" : st.sort === "rank" ? "By rank" : "By status", L]];
  return `<div class="win-scroll" style="padding-bottom:12px">${groups.map(([g, rows]) => `<div class="group-head" style="margin:14px 24px 2px" id="gh-${g.replace(/\W/g, "")}">${g}</div>
    <div class="grid" role="listbox" aria-labelledby="gh-${g.replace(/\W/g, "")}" data-nav="grid">${rows.map(s =>
    `<div class="card${s.i === st.sel ? " is-selected" : ""}" ${opt(s)}>${srv(s)}<span class="lbl">${esc(s.name)}</span><span class="sub">${esc(shortRole(s))}</span></div>`).join("")}</div>`).join("")}</div>`;
}
function rankSummary() {
  const max = Math.max(1, ...CONTENT.ranks.map(r => byRank(r.id).length));
  return `<aside class="inspector" aria-label="Rank summary"><h2 style="font:var(--t-headline);margin:0 0 4px">Rank Summary</h2>
    <p class="secondary" style="margin:0 0 14px;font:var(--t-callout)">${plural(SERVERS.length, "role")} across ${plural(STAFF_TEAMS, "staff team")}${OWNED.length ? ` and ${plural(OWNED.length, "owned server")}` : ""}.</p>
    <div role="list">${[...CONTENT.ranks].reverse().map(r => { const n = byRank(r.id).length; return `<button role="listitem" class="bar-row" style="--rk:${r.color};width:100%" data-act="filter" data-f="${r.id}" aria-label="${esc(r.name)}: ${n}"${n ? "" : " disabled"}><span>${esc(r.name)}</span><span class="bar"><i style="width:${n / max * 100}%"></i></span><span class="num secondary" style="text-align:right">${n}</span></button>`; }).join("")}</div>
    ${ACTIVE.length ? `<div class="group-head">Currently active</div>${ACTIVE.map(s => `<div style="display:flex;gap:10px;align-items:center;margin-bottom:6px">${srv(s, "srv--sm")}<span><b style="font-weight:600">${esc(s.name)}</b> <span class="secondary">· ${esc(s.role)}</span></span></div>`).join("")}` : ""}
  </aside>`;
}
function ladder(s) {
  if (s.r.offLadder) return `<span class="rk-chip" style="--rk:${s.r.color}">${icon(s.r.icon, "i--sm")}${esc(s.r.name)} (alongside the ladder)</span>`;
  return `<div class="ladder" role="img" aria-label="Rank held: ${esc(s.r.name)}, on a ladder of ${esc(LADDER.map(r => r.name).join(", "))}">${LADDER.map(r => `<div class="step${r.id === s.rank ? " is-held" : ""}" style="--rk:${r.color}"><span class="node"></span>${esc(r.name)}</div>`).join("")}</div>`;
}
const serverFacts = s => [["Role", esc(s.role)],
  ["Status", `<span class="pill" style="height:20px"><span class="dot" style="--c:${s.status === "current" ? "#30C75A" : "var(--label-3)"}"></span>${esc(statusText(s))}</span>`],
  ["Kind", s.owned ? "Owned server" : "Staff team"],
  ...(s.ip ? [["IP", `<span class="selectable">${esc(s.ip)}</span>`]] : []),
  ...(s.players ? [["Players", esc(s.players)]] : []),
  ...(s.link ? [["Link", `<a href="${esc(s.link)}" target="_blank" rel="noopener">${esc(s.link.replace(/^https?:\/\//, ""))}</a>`]] : [])];
function quickLook(s, pos, total) {
  return `<div class="ql-head">${TL(["min", "zoom"])}<span class="tb-title" id="ql-t">${esc(s.name)}</span><span style="width:60px"></span></div>
    <div class="ql-body"><div class="ql-hero">${srv(s, "srv--xl")}<div><h3>${esc(s.name)}</h3><p><span class="rk-chip" style="--rk:${s.r.color}">${icon(s.r.icon, "i--sm")}${esc(s.role)}</span></p></div></div>
      <div><div class="group-head" style="margin-top:0">Rank held</div>${ladder(s)}</div>
      ${s.did && s.did.length ? `<div><div class="group-head" style="margin-top:0">What I did</div><ul style="margin:0;padding-left:18px">${s.did.map(d => `<li>${esc(d)}</li>`).join("")}</ul></div>` : ""}
      <div class="box">${serverFacts(s).map(([k, v]) => `<div class="box-row"><span class="secondary" style="width:72px">${k}</span><span>${v}</span></div>`).join("")}</div>
    </div><div class="ql-nav" aria-hidden="true">${pos + 1} of ${total} · ← → to browse · Space to close</div>`;
}

/* ---------- Experience / Skills ---------- */
function chapters() {
  const order = [...LADDER.map(r => r.id), ...CONTENT.ranks.filter(r => r.offLadder).map(r => r.id)];
  // keep Owner last: it's the top of the story
  const own = order.indexOf("owner"); if (own > -1) { order.splice(own, 1); order.push("owner"); }
  return order.map(id => ({ r: RANK[id], L: byRank(id) })).filter(c => c.L.length);
}
function experienceBody() {
  const C = chapters();
  return `<div class="win-scroll" tabindex="0" style="padding-top:0"><div class="tl-wrap"><div class="tl-intro"><h2>${esc(RANK_PATH)}</h2><p>${plural(STAFF_TEAMS, "staff team")}${OWNED.length ? ` and ${OWNED.length === 1 ? "one server" : OWNED.length + " servers"} of my own` : ""}.</p></div>
    <ol class="timeline">${C.map(({ r, L }, i) => `<li class="ms${i === C.length - 1 ? " is-top" : ""}"><span class="node"></span>
      <div class="kicker">Chapter ${i + 1}</div><h3>${esc(r.name)}</h3><p>${r.id === "owner" ? "Owned" : esc(r.name) + " on"} ${esc(listJoin(L.map(s => s.name)))}.</p>
      <div class="servers">${L.map(s => `<span class="chip">${srv(s, "srv--sm")}${esc(s.name)}${s.status === "current" ? ' <span class="tag" style="color:var(--now)">NOW</span>' : s.note ? ` <span class="tag">${esc(s.note)}</span>` : ""}</span>`).join("")}</div></li>`).join("")}</ol></div></div>`;
}
function skillsBody() {
  return `<div class="win-scroll" tabindex="0" style="padding-top:0"><div class="skills">${CONTENT.skills.map(g => `<article class="skill-card"><h3>${icon(g.icon)}${esc(g.group)}</h3>
    ${g.items.map(k => `<div class="skill"><b>${esc(k.name)}</b>${k.desc ? `<span>${esc(k.desc)}</span>` : ""}${k.tags ? `<div class="tags">${k.tags.map(t => `<span>${esc(t)}</span>`).join("")}</div>` : ""}</div>`).join("")}</article>`).join("")}</div></div>`;
}

/* ---------- Contact (Mail compose) ---------- */
const contactToolbar = () => `<div class="tb-title" id="wt-contact">New Message<small>To ${esc(CONTENT.handle)} on Discord</small></div>
  <div class="tb-actions"><div class="cap"><button class="txt" data-act="send">${icon("message-circle", "i--sm")}Send via Discord</button></div></div>`;
function contactBody() {
  const c = CONTENT.contact;
  return `<div class="win-scroll"><div class="compose-field"><label>To:</label><span class="token">${esc(CONTENT.handle)}</span></div>
    <div class="compose-field"><label for="c-subj">Subject:</label><input id="c-subj" value="Staff position" autocomplete="off"></div>
    <div class="compose-body"><p class="lead"><b>${esc(c.title)}</b> ${esc(c.text)}</p>
      <textarea class="compose-msg" id="c-msg" aria-label="Message" placeholder="Hey 3vhy, we're looking for staff on…"></textarea>
      <p class="secondary" style="margin:-6px 0 0;font:var(--t-callout)">Send via Discord copies your message and opens my profile so you can paste it.</p>
      <div class="box">
        <div class="box-row"><span class="set-icon" style="--c1:#7B83FF;--c2:#4E57E0">${icon("message-circle")}</span><div style="flex:1;min-width:0"><b style="font-weight:600">Discord</b><div class="secondary selectable">@${esc(c.discord.username)}</div></div>
          <button class="btn" data-act="copy" data-v="${esc(c.discord.username)}" data-what="Discord username">${icon("copy", "i--sm")}Copy</button><a class="btn btn--primary" href="${DISCORD_URL}" target="_blank" rel="noopener">Open profile</a></div>
        <div class="box-row"><span style="width:22px"></span><div style="flex:1"><span class="secondary">User ID</span> <span class="num selectable">${esc(c.discord.id)}</span></div><button class="btn btn--plain" data-act="copy" data-v="${esc(c.discord.id)}" data-what="User ID">Copy ID</button></div>
        ${c.github ? `<div class="box-row"><span class="set-icon" style="--c1:#4A4858;--c2:#22212B"><svg class="i" style="fill:#fff;stroke:none" aria-hidden="true"><use href="#i-github"/></svg></span><div style="flex:1"><b style="font-weight:600">GitHub</b><div class="secondary">${esc(c.github.replace(/^https?:\/\//, ""))}</div></div>
          <a class="btn" href="${esc(c.github)}" target="_blank" rel="noopener">${icon("external-link", "i--sm")}Open</a></div>` : ""}
        ${c.email ? `<div class="box-row"><span class="set-icon" style="--c1:#63C3FF;--c2:#1A6FE0">${icon("mail")}</span><div style="flex:1"><b style="font-weight:600">Email</b><div class="secondary">${esc(c.email)}</div></div><a class="btn" href="mailto:${esc(c.email)}">Write</a></div>` : ""}
      </div></div></div>`;
}

/* ---------- System Settings ---------- */
const ACCENTS = [["gold", "#D4A548"], ["blue", "#0772DE"], ["purple", "#9E4CD7"], ["pink", "#D4376B"], ["red", "#D93429"], ["orange", "#FF9F0A"], ["yellow", "#FFD60A"], ["green", "#2DBE55"], ["graphite", "#737377"]];
const PANES = [["appearance", "sun", "Appearance", "#5B5A6E", "#2A2938"], ["access", "eye", "Accessibility", "#2F7BEA", "#1857B8"], ["about", "info", "About", "#9A9AA2", "#62626B"], ["reset", "rotate-ccw", "Reset Desktop", "#F0A23A", "#C46F12"]];
const settingsSidebar = st => `<div class="sb-head" style="padding-top:4px">Settings</div>` + PANES.map(([k, ic, t, c1, c2]) => `<button class="sb-item" data-act="pane" data-p="${k}" aria-current="${st.pane === k}"><span class="set-icon" style="--c1:${c1};--c2:${c2}">${icon(ic)}</span>${t}</button>`).join("");
const thumb = (k, thumbs, style = "") => `<span class="thumb" data-wp="${k}" style="position:relative;${style}">${thumbs && thumbs[k] ? `<img src="${thumbs[k]}" alt="" style="width:100%;height:100%;object-fit:cover;display:block">` : `<span class="wp-css"></span>`}</span>`;
function settingsPane(st) {
  const row = (l, ctl, id) => `<div class="box-row" style="min-height:44px"><span style="flex:1"${id ? ` id="${id}"` : ""}>${l}</span>${ctl}</div>`;
  const sw = (k, on, l) => `<button class="switch" role="switch" data-act="toggle" data-k="${k}" aria-checked="${on}" aria-label="${l}"></button>`;
  if (st.pane === "access") return `<div class="set-pane" style="display:grid;gap:18px"><div><h2 class="sr-only">Accessibility</h2><p class="lede">These start from your system settings. Changing them here overrides that for this site.</p></div>
    <div class="box">${row("Reduce motion", sw("rm", st.rm, "Reduce motion"))}${row("Reduce transparency", sw("rt", st.rt, "Reduce transparency"))}</div>
    <div class="box">${row("Simple View: every section as one plain, scrollable page", `<button class="btn" data-act="simple">Open Simple View</button>`)}</div></div>`;
  if (st.pane === "about") return `<div class="set-pane" style="display:grid;gap:18px"><div><h2 class="sr-only">About</h2><p class="lede">One self-contained HTML file. No trackers, no cookies, no external requests.</p></div>
    <div class="box">${row("Version", `<span class="secondary">27.0 “Golden Gate”</span>`)}${row("Size", `<span class="secondary num" data-fill="size">…</span>`)}${row("Source", `<a href="https://github.com/3vhy" target="_blank" rel="noopener">github.com/3vhy</a>`)}</div>
    <div class="box" style="padding:12px 16px"><ul class="credits"><li>Wallpaper: “Gold Ribbons”, an original WebGL shader</li><li>Icons: Lucide (ISC) and Phosphor (MIT)</li><li>Font: Inter (SIL Open Font License)</li><li>${esc(CONTENT.footer)}</li></ul></div></div>`;
  if (st.pane === "reset") return `<div class="set-pane" style="display:grid;gap:18px"><div><h2 class="sr-only">Reset Desktop</h2><p class="lede">Puts every window back where it started. Your appearance settings stay.</p></div>
    <div><button class="btn btn--primary btn--lg" data-act="reset">${icon("rotate-ccw", "i--sm")}Reset Desktop</button></div></div>`;
  const th = (k, t) => `<button role="radio" data-act="theme" data-v="${k}" aria-checked="${st.theme === k}">${k === "auto"
    ? `<span class="thumb" style="position:relative">${thumb("sun", st.thumbs, "position:absolute;inset:0;width:auto;height:auto;box-shadow:none;border-radius:0")}<span style="position:absolute;inset:0 0 0 50%;overflow:hidden">${thumb("dusk", st.thumbs, "position:absolute;inset:0 0 0 -100%;width:auto;height:auto;box-shadow:none;border-radius:0")}</span></span>`
    : thumb(k === "light" ? "sun" : "dusk", st.thumbs)}${t}</button>`;
  return `<div class="set-pane" style="display:grid;gap:18px"><h2 class="sr-only">Appearance</h2>
    <div class="box" style="padding:14px 16px"><div class="theme-pick" role="radiogroup" aria-label="Appearance">${th("light", "Light")}${th("dark", "Dark")}${th("auto", "Auto")}</div></div>
    <div class="box">
      ${row("Accent color", `<div class="swatches" role="radiogroup" aria-labelledby="lbl-accent">${ACCENTS.map(([k, c]) => `<button class="swatch" role="radio" data-act="accent" data-v="${k}" aria-label="${k[0].toUpperCase() + k.slice(1)}" aria-checked="${st.accent === k}" style="--sw:${c}"></button>`).join("")}</div>`, "lbl-accent")}
    </div>
    <div class="box" style="padding:14px 16px"><div style="margin-bottom:10px" id="lbl-wp">Wallpaper</div><div class="theme-pick" role="radiogroup" aria-labelledby="lbl-wp">
      ${[["auto", "Match appearance"], ["dusk", "Gold Ribbons Dusk"], ["sun", "Gold Ribbons Sunlit"]].map(([k, t]) => `<button role="radio" data-act="wp" data-v="${k}" aria-checked="${st.wp === k}">${k === "auto"
        ? `<span class="thumb" style="width:120px;height:76px;position:relative">${thumb("sun", st.thumbs, "position:absolute;inset:0;width:auto;height:auto;box-shadow:none;border-radius:0")}<span style="position:absolute;inset:0 0 0 50%;overflow:hidden">${thumb("dusk", st.thumbs, "position:absolute;inset:0 0 0 -100%;width:auto;height:auto;box-shadow:none;border-radius:0")}</span></span>`
        : thumb(k, st.thumbs, "width:120px;height:76px")}${t}</button>`).join("")}</div></div>
  </div>`;
}
const settingsBody = st => `<div class="win-scroll"><div class="pane" data-region="pane">${settingsPane(st)}</div></div>`;

/* ---------- Trash, drama.txt, About This Portfolio, Shortcuts ---------- */
const trashBody = sel => `<div class="win-scroll" style="padding-top:0"><div class="files" role="listbox" aria-label="Trash">
  <div class="file" role="option" tabindex="0" aria-selected="${!!sel}" data-act="selfile" data-dbl="opendoc"><span class="doc-ico">${icon("file-text")}</span><span class="lbl">${esc(CONTENT.trash.file)}</span></div></div>
  <p class="secondary" style="margin:0 20px;font:var(--t-callout)">1 item · double-click or press Enter to open</p></div>`;
const docBody = () => `<div class="win-scroll" tabindex="0" style="padding-top:0"><div class="doc selectable">${esc(CONTENT.trash.text)}</div></div>`;
const sysinfoBody = () => `<div class="win-scroll" style="padding-top:0"><div class="sysinfo"><div class="avatar" aria-hidden="true">${MONO}</div>
  <h2>${esc(CONTENT.handle)}</h2><div class="secondary">Portfolio 27 “Golden Gate”</div>
  <dl><dt>Staff teams</dt><dd>${STAFF_TEAMS}</dd><dt>Highest rank</dt><dd>${esc(TOP_RANK.name)}</dd><dt>Active now</dt><dd>${esc(ACTIVE.map(s => s.name).join(", ") || "None")}</dd><dt>Built with</dt><dd>HTML, CSS, JavaScript</dd><dt>File size</dt><dd data-fill="size">…</dd></dl>
  <button class="btn" data-act="open" data-app="settings" data-pane="about">More Info…</button>
  <p class="secondary" style="margin:6px 0 0;font:var(--t-caption)">Interface inspired by macOS. Not affiliated with Apple.</p></div></div>`;
function helpBody(K) {
  const rows = [["Search (Spotlight)", `${K.mod}K`], ["Close window", `${K.mod}W · ${K.alt}W`], ["Minimize window", `${K.mod}M · ${K.alt}M`], ["Cycle through windows", `${K.mod}\` · ${K.alt}\``],
    ["Quick Look a server", "Space"], ["Move the selection", "Arrow keys"], ["Close menus, Spotlight, Quick Look", "Esc"], ["Move around the menu bar", `${K.ctrl}F2, then arrows`]];
  return `<div class="win-scroll" tabindex="0"><div class="pane"><p class="secondary" style="margin:0 0 12px">Some browsers keep ${K.mod}W, ${K.mod}M and ${K.mod}\` for themselves, so each also works with ${K.alt}.</p>
    <table class="keys"><tbody>${rows.map(([a, b]) => `<tr><td>${a}</td><td>${b.split(" · ").map(k => `<kbd>${esc(k)}</kbd>`).join(" or ")}</td></tr>`).join("")}</tbody></table></div></div>`;
}

/* ---------- Spotlight index ---------- */
function spotlightIndex() {
  const I = [];
  Object.entries(APPS).filter(([id]) => !["doc"].includes(id)).forEach(([id, a]) => I.push({ kind: "Applications", t: a.name, sub: "Application", app: id, act: "open", kw: a.short }));
  SERVERS.forEach(s => I.push({ kind: "Servers", t: s.name, sub: `${s.role} · ${statusText(s)}`, srv: s, act: "server", kw: `${s.role} ${s.r.name} ${statusText(s)}` }));
  CONTENT.ranks.forEach(r => { const n = byRank(r.id).length; if (n) I.push({ kind: "Ranks", t: r.name, sub: plural(n, "server"), ic: r.icon, act: "rank", rank: r.id, kw: "rank" }); });
  CONTENT.skills.forEach(g => g.items.forEach(k => I.push({ kind: "Skills", t: k.name, sub: g.group, ic: g.icon, act: "open", app: "skills", kw: `${g.group} ${k.desc || ""} ${(k.tags || []).join(" ")}` })));
  [["Toggle Dark Mode", "moon", "theme", "light dark appearance mode"], ["Copy Discord username", "copy", "copyDiscord", "contact discord message"], ["Open Discord profile", "message-circle", "discord", "contact message"],
   ["Open GitHub", "github", "github", "code source"], ["Simple View", "file-text", "simple", "plain text accessible read"], ["Reset Desktop", "rotate-ccw", "reset", "windows layout"], ["Keyboard Shortcuts", "keyboard", "help", "keys help"]]
    .forEach(([t, ic, act, kw]) => I.push({ kind: "Actions", t, sub: "Action", ic, act, kw }));
  return I;
}
function spotlightSearch(I, q) {
  const t = q.trim().toLowerCase(); if (!t) return [];
  const score = it => { const n = it.t.toLowerCase(); if (n.startsWith(t)) return 4; if (n.split(/[\s.&]+/).some(w => w.startsWith(t))) return 3; if (n.includes(t)) return 2; if (it.kw.toLowerCase().includes(t)) return 1; return 0; };
  return I.map(it => ({ it, s: score(it) })).filter(x => x.s).sort((a, b) => b.s - a.s).map(x => x.it);
}

/* ---------- Simple View ---------- */
function simpleView({ live = true } = {}) {
  const c = CONTENT.contact, C = chapters();
  return `<div class="simple">
  <header><div class="avatar" aria-hidden="true">${MONO}</div><div><h1>${esc(CONTENT.handle)}</h1><p class="lede">${esc(fill(CONTENT.tagline))}</p><p class="lede">${esc(CONTENT.availability)}.</p></div></header>
  ${live ? `<div class="simple-actions"><button class="btn btn--primary" data-act="desktop">${icon("monitor", "i--sm")}Open the desktop view</button><button class="btn" data-act="theme">${icon("moon", "i--sm")}Toggle dark mode</button></div>` : ""}
  <nav aria-label="Sections"><ul><li><a href="#s-about">About</a></li><li><a href="#s-servers">Servers</a></li><li><a href="#s-experience">Experience</a></li><li><a href="#s-skills">Skills</a></li><li><a href="#s-contact">Contact</a></li></ul></nav>
  <main>
  <section id="s-about" aria-labelledby="h-about"><h2 id="h-about">About</h2>${CONTENT.about.map(p => `<p>${md(p)}</p>`).join("")}
    <ul class="plain"><li>${plural(STAFF_TEAMS, "staff team")}</li><li>Rank path: ${esc(RANK_PATH)}</li><li>${plural(RANKS_HELD, "rank")} held</li><li>Active now: ${esc(ACTIVE.map(s => `${s.name} (${s.role})`).join(", ") || "none")}</li></ul></section>
  <section id="s-servers" aria-labelledby="h-servers"><h2 id="h-servers">Servers</h2>
    <table><caption class="sr-only">Servers I have been on staff for, newest first</caption><thead><tr><th scope="col">Server</th><th scope="col">Role</th><th scope="col">Status</th></tr></thead>
    <tbody>${SERVERS.map(s => `<tr><td>${esc(s.name)}</td><td>${esc(s.role)}</td><td>${esc(statusText(s))}${s.owned ? " · owned" : ""}</td></tr>`).join("")}</tbody></table></section>
  <section id="s-experience" aria-labelledby="h-exp"><h2 id="h-exp">Experience</h2>
    <ol>${C.map(({ r, L }) => `<li><strong>${esc(r.name)}</strong>: ${esc(listJoin(L.map(s => s.name)))}</li>`).join("")}</ol></section>
  <section id="s-skills" aria-labelledby="h-skills"><h2 id="h-skills">Skills</h2>
    ${CONTENT.skills.map(g => `<h3>${esc(g.group)}</h3><ul class="plain">${g.items.map(k => `<li><strong>${esc(k.name)}</strong>${k.desc ? `: ${esc(k.desc)}` : ""}${k.tags ? `: ${esc(k.tags.join(", "))}` : ""}</li>`).join("")}</ul>`).join("")}</section>
  <section id="s-contact" aria-labelledby="h-contact"><h2 id="h-contact">Contact</h2><p><strong>${esc(c.title)}</strong> ${esc(c.text)}</p>
    <ul class="plain"><li>Discord: <strong>@${esc(c.discord.username)}</strong> (<a href="${DISCORD_URL}" target="_blank" rel="noopener">open profile</a>, user ID ${esc(c.discord.id)})</li>
    ${c.github ? `<li>GitHub: <a href="${esc(c.github)}" target="_blank" rel="noopener">${esc(c.github.replace(/^https?:\/\//, ""))}</a></li>` : ""}${c.email ? `<li>Email: <a href="mailto:${esc(c.email)}">${esc(c.email)}</a></li>` : ""}</ul></section>
  </main>
  <footer><p>${esc(CONTENT.footer)}</p></footer></div>`;
}
