/* ============================================================
   MENU BAR
   ============================================================ */
const MB_H = 28, DOCK_H = 84;
const appLabel = id => !id ? "3vhy" : id === "settings" ? "System Settings" : id === "doc" ? "Trash" : APPS[id].dockAs === null ? "3vhy" : APPS[id].short;
function menubarHTML() {
  const m = [["app", appLabel(WM.focused)], ["file", "File"], ["view", "View"], ["window", "Window"], ["help", "Help"]];
  return `<div class="mb-menus" role="menubar" aria-label="Menus">
    <button class="mb-item mb-logo" role="menuitem" aria-haspopup="menu" aria-expanded="false" data-menu="logo" aria-label="3vhy menu" tabindex="0">${MONO}</button>
    ${m.map(([k, t]) => `<button class="mb-item${k === "app" ? " mb-app" : ""}" role="menuitem" aria-haspopup="menu" aria-expanded="false" data-menu="${k}" tabindex="-1">${esc(t)}</button>`).join("")}
  </div>
  <div class="mb-status">
    <button class="mb-item" data-act="theme" id="mb-theme">${icon(isDark() ? "moon" : "sun", "i--sm")}</button>
    <button class="mb-item" data-act="spot" aria-label="Spotlight search (${K.mod}K)">${icon("search", "i--sm")}</button>
    <time class="mb-clock" id="clock"></time>
  </div>`;
}
function syncMenubar() {
  const a = $(".mb-app"); if (a) a.textContent = appLabel(WM.focused);
  const t = $("#mb-theme"); if (t) { t.innerHTML = icon(isDark() ? "moon" : "sun", "i--sm"); t.setAttribute("aria-label", `Switch to ${isDark() ? "light" : "dark"} mode`); }
}
function tickClock() {
  const el = $("#clock"); if (!el) return;
  const d = new Date(), p = Object.fromEntries(new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", hour12: false }).formatToParts(d).map(x => [x.type, x.value]));
  el.textContent = `${p.weekday} ${p.day} ${p.month} ${p.hour}:${p.minute}`;
  el.dateTime = d.toISOString();
  clearTimeout(tickClock.t); tickClock.t = setTimeout(tickClock, 60000 - (d.getSeconds() * 1000 + d.getMilliseconds()) + 20);
}

const MENUS = {
  logo: () => [{ t: "About This Portfolio", act: () => WM.open("sysinfo") }, "-", { t: "System Settings…", act: () => WM.open("settings") }, "-",
    { t: "Simple View", act: enterSimple }, "-", { t: "Restart…", act: restart }],
  app: () => { const f = WM.focused; return [{ t: "About This Portfolio", act: () => WM.open("sysinfo") }, "-", { t: "Settings…", act: () => WM.open("settings") }, "-",
    { t: f ? `Quit ${appLabel(f)}` : "Quit", disabled: !f, act: () => WM.close(f) }]; },
  file: () => { const f = WM.focused; return [...DOCK_APPS.map(id => ({ t: `Open ${APPS[id].name}`, act: () => WM.open(id) })), "-",
    { t: `Open ${CONTENT.trash.file}`, act: () => WM.open("doc") }, "-", { t: "Close Window", k: `${K.mod}W`, disabled: !f, act: () => WM.close(f) }]; },
  view: () => { const s = WM.get("servers"), on = WM.focused === "servers" && s;
    return [{ t: "as Icons", check: !!s && s.st.view === "icons", disabled: !on, act: () => Servers.set(s, { view: "icons" }) },
      { t: "as List", check: !!s && s.st.view === "list", disabled: !on, act: () => Servers.set(s, { view: "list" }) },
      { t: "Show Rank Summary", check: !!s && s.st.info, disabled: !on, act: () => Servers.set(s, { info: !s.st.info }) }, "-",
      { t: "Dark Mode", check: isDark(), act: toggleTheme }, { t: "Reduce Motion", check: rmOn(), act: () => setPref("rm", !rmOn()) },
      { t: "Reduce Transparency", check: rtOn(), act: () => setPref("rt", !rtOn()) }, "-", { t: "Simple View", act: enterSimple }]; },
  window: () => { const f = WM.focused, w = f && WM.get(f), all = WM.order.map(id => WM.get(id));
    return [{ t: "Minimize", k: `${K.mod}M`, disabled: !w || APPS[f].fixed, act: () => WM.minimize(f) },
      { t: "Zoom", disabled: !w || APPS[f].fixed, act: () => WM.zoom(f) },
      { t: "Cycle Through Windows", k: `${K.mod}\``, disabled: all.filter(x => !x.min).length < 2, act: () => WM.cycle() }, "-",
      { t: "Bring All to Front", disabled: !all.length, act: () => all.forEach(x => x.min ? WM.restore(x.id) : WM.focus(x.id)) },
      ...(all.length ? ["-", ...all.map(x => ({ t: APPS[x.id].name + (x.min ? " (minimized)" : ""), check: x.id === f, act: () => x.min ? WM.restore(x.id) : WM.focus(x.id, true) }))] : []),
      "-", { t: "Reset Desktop", act: () => WM.reset() }]; },
  help: () => [{ t: "Search", k: `${K.mod}K`, act: () => Spot.open() }, { t: "Keyboard Shortcuts", act: () => WM.open("help") }, "-",
    { t: "3vhy on GitHub", act: () => window.open(CONTENT.contact.github, "_blank", "noopener") },
    { t: "Message 3vhy on Discord", act: () => window.open(DISCORD_URL, "_blank", "noopener") }]
};
const MB_ORDER = ["logo", "app", "file", "view", "window", "help"];
let MENU = null;
function openMenu(key, anchor, { items, focus = "none", ctx = false } = {}) {
  closeMenu();
  items = items || MENUS[key]();
  const hasCheck = items.some(it => it !== "-" && it.check != null);
  const el = document.createElement("div");
  el.className = "menu glass"; el.setAttribute("role", "menu");
  if (anchor.id || anchor.dataset.menu) el.setAttribute("aria-label", anchor.getAttribute("aria-label") || anchor.textContent.trim());
  el.innerHTML = items.map((it, i) => it === "-" ? `<div class="menu-sep" role="separator"></div>` :
    `<button class="menu-item" role="${it.check != null ? "menuitemcheckbox" : "menuitem"}" tabindex="-1" data-mi="${i}"${it.check != null ? ` aria-checked="${!!it.check}"` : ""}${it.disabled ? ' aria-disabled="true"' : ""}>${hasCheck ? icon("check", "i--sm check") : ""}${esc(it.t)}${it.k ? `<span class="kbd" aria-hidden="true">${esc(it.k)}</span>` : ""}</button>`).join("");
  $("#desk").appendChild(el);
  const r = anchor.getBoundingClientRect(), mw = el.offsetWidth;
  const x = Math.max(6, Math.min(innerWidth - mw - 6, ctx ? r.left : r.left));
  el.style.left = x + "px"; el.style.top = (ctx ? r.bottom + 6 : MB_H + 2) + "px";
  anchor.setAttribute("aria-expanded", "true");
  el.addEventListener("click", e => {
    const b = e.target.closest(".menu-item"); if (!b || b.getAttribute("aria-disabled")) return;
    const it = items[+b.dataset.mi]; closeMenu(!ctx); it.act();
  });
  el.addEventListener("pointermove", e => { const b = e.target.closest(".menu-item"); if (b && document.activeElement !== b && !b.getAttribute("aria-disabled")) b.focus({ preventScroll: true }); });
  el.addEventListener("keydown", menuKeys);
  MENU = { key, el, anchor, ctx };
  const its = menuButtons();
  if (focus === "first") its[0]?.focus(); else if (focus === "last") its[its.length - 1]?.focus(); else el.tabIndex = -1;
  if (focus === "none") el.focus({ preventScroll: true });
}
const menuButtons = () => MENU ? $$(".menu-item:not([aria-disabled])", MENU.el) : [];
function closeMenu(refocus = false) {
  if (!MENU) return;
  const m = MENU; MENU = null; m.el.remove(); m.anchor.setAttribute("aria-expanded", "false");
  if (refocus) m.anchor.focus({ preventScroll: true });
}
function menuKeys(e) {
  const its = menuButtons(), i = its.indexOf(document.activeElement);
  const go = n => { e.preventDefault(); its[(n + its.length) % its.length]?.focus(); };
  if (e.key === "ArrowDown") go(i + 1); else if (e.key === "ArrowUp") go(i < 0 ? its.length - 1 : i - 1);
  else if (e.key === "Home") go(0); else if (e.key === "End") go(its.length - 1);
  else if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); closeMenu(true); }
  else if (e.key === "Tab") closeMenu();
  else if ((e.key === "ArrowRight" || e.key === "ArrowLeft") && !MENU.ctx) {
    e.preventDefault(); const k = MB_ORDER[(MB_ORDER.indexOf(MENU.key) + (e.key === "ArrowRight" ? 1 : -1) + MB_ORDER.length) % MB_ORDER.length];
    const a = $(`.mb-item[data-menu="${k}"]`); rove(a); openMenu(k, a, { focus: "first" });
  } else if (e.key === " " || e.key === "Enter") { if (i > -1) { e.preventDefault(); its[i].click(); } }
}
function rove(a) { $$(".mb-menus .mb-item").forEach(b => (b.tabIndex = b === a ? 0 : -1)); a.focus(); }
function wireMenubar(mb) {
  mb.addEventListener("pointerdown", e => {
    const a = e.target.closest(".mb-item[data-menu]"); if (!a) return;
    e.preventDefault();
    if (MENU && MENU.key === a.dataset.menu) closeMenu(); else openMenu(a.dataset.menu, a);
  });
  mb.addEventListener("pointerover", e => { const a = e.target.closest(".mb-item[data-menu]"); if (a && MENU && !MENU.ctx && MENU.key !== a.dataset.menu) openMenu(a.dataset.menu, a); });
  mb.addEventListener("click", e => { const a = e.target.closest(".mb-item[data-menu]"); if (a && e.detail === 0) openMenu(a.dataset.menu, a, { focus: "first" }); }); // keyboard "click"
  $(".mb-menus", mb).addEventListener("keydown", e => {
    const a = e.target.closest(".mb-item"); if (!a) return;
    const all = $$(".mb-menus .mb-item"), i = all.indexOf(a);
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); rove(all[(i + (e.key === "ArrowRight" ? 1 : -1) + all.length) % all.length]); }
    else if (e.key === "ArrowDown" || e.key === "Enter" || e.key === " ") { e.preventDefault(); openMenu(a.dataset.menu, a, { focus: "first" }); }
    else if (e.key === "ArrowUp") { e.preventDefault(); openMenu(a.dataset.menu, a, { focus: "last" }); }
  });
}
document.addEventListener("pointerdown", e => { if (MENU && !e.target.closest(".menu") && !e.target.closest(".mb-menus") && e.target !== MENU.anchor && !MENU.anchor.contains(e.target)) closeMenu(); }, true);

/* ============================================================
   DOCK: cosine-falloff magnification, tooltips, running dots, launch bounce
   ============================================================ */
const Dock = (() => {
  const MAX = 1.6, R = 120, SIZE = 50;
  let el, bg, tip, btns = [], mx = -1e4, centers = [], amt, bounceY = {}, hoverI = -1, focusI = -1;
  const ids = [...DOCK_APPS, "trash"];
  function html() {
    return `<div class="dock-bg glass glass--hero"></div>${DOCK_APPS.map(b).join("")}<span class="dock-sep" aria-hidden="true"></span>${b("trash")}<span class="tooltip glass" aria-hidden="true"></span>`;
  }
  const b = id => `<button class="dock-btn" data-dock="${id}" aria-label="${esc(APPS[id].name)}" tabindex="${id === DOCK_APPS[0] ? 0 : -1}">${appIcon(id)}<span class="dock-dot" aria-hidden="true"></span></button>`;
  function measure() { const r = el.getBoundingClientRect(); centers = btns.map(x => r.left + x.offsetLeft + x.offsetWidth / 2); }
  function render() {
    const a = amt ? amt.value : 0;
    const s = btns.map((x, i) => { const d = Math.abs(mx - centers[i]); return 1 + (MAX - 1) * a * (d < R ? (1 + Math.cos(Math.PI * d / R)) / 2 : 0); });
    const ex = s.map(v => SIZE * (v - 1)), E = ex.reduce((p, v) => p + v, 0);
    let acc = 0;
    btns.forEach((x, i) => {
      const off = acc + ex[i] / 2 - E / 2; acc += ex[i];
      x.style.transform = `translate3d(${off.toFixed(2)}px, ${(bounceY[i] || 0).toFixed(2)}px, 0) scale(${s[i].toFixed(4)})`;
    });
    bg.style.left = (-E / 2) + "px"; bg.style.right = (-E / 2) + "px";
    const ti = hoverI > -1 && el.matches(":hover") ? hoverI : focusI > -1 && el.contains(document.activeElement) ? focusI : -1;
    if (ti > -1) {
      const r = btns[ti].getBoundingClientRect();
      tip.textContent = APPS[ids[ti]].name; tip.classList.add("is-on");
      tip.style.transform = `translate(${Math.round(r.left + r.width / 2 - tip.offsetWidth / 2)}px, ${Math.round(r.top - tip.offsetHeight - 10)}px)`;
    } else tip.classList.remove("is-on");
  }
  function mount(root) {
    el = root; el.innerHTML = html(); bg = $(".dock-bg", el); tip = $(".tooltip", el); btns = $$(".dock-btn", el);
    el.parentNode.appendChild(tip);   // the dock is transformed, so a fixed tooltip must live outside it
    amt = spring({ from: 0, to: 0, k: 260, c: 30, onUpdate: render });
    measure(); render();
    addEventListener("resize", () => { measure(); render(); });
    el.addEventListener("pointermove", e => {
      if (e.pointerType !== "mouse") return;
      mx = e.clientX; const t = e.target.closest(".dock-btn"); hoverI = t ? btns.indexOf(t) : -1;
      if (amt.target !== 1) { measure(); amt.to(1); }
      if (RM()) amt.set(0); render();
    });
    el.addEventListener("pointerleave", () => { hoverI = -1; tip.classList.remove("is-on"); amt.to(0); render(); });
    document.addEventListener("pointermove", e => { if (hoverI > -1 && !el.contains(e.target)) { hoverI = -1; amt.to(0); render(); } }, { passive: true });
    el.addEventListener("click", e => { const t = e.target.closest(".dock-btn"); if (t) launch(t.dataset.dock); });
    el.addEventListener("focusin", e => { const t = e.target.closest(".dock-btn"); focusI = t && t.matches(":focus-visible") ? btns.indexOf(t) : -1; render(); });
    el.addEventListener("focusout", () => { focusI = -1; render(); });
    el.addEventListener("keydown", e => {
      const i = btns.indexOf(document.activeElement); if (i < 0) return;
      const n = e.key === "ArrowRight" ? i + 1 : e.key === "ArrowLeft" ? i - 1 : e.key === "Home" ? 0 : e.key === "End" ? btns.length - 1 : null;
      if (n == null) return; e.preventDefault();
      const j = (n + btns.length) % btns.length; btns.forEach((x, k) => (x.tabIndex = k === j ? 0 : -1)); btns[j].focus();
    });
  }
  function launch(id) {
    const w = WM.get(id);
    if (w) return w.min ? WM.restore(id) : WM.focus(id, true);
    bounce(id); WM.open(id);
  }
  function bounce(id) {
    const i = ids.indexOf(id); if (i < 0 || RM()) return;
    // an underdamped spring, clamped at the dock: reads as two soft bounces
    spring({ from: -26, to: 0, k: 420, c: 7, eps: 0.05, onUpdate: v => { bounceY[i] = Math.min(0, v); render(); }, onDone: () => { bounceY[i] = 0; render(); } });
  }
  function dots() { btns.forEach((x, i) => { const on = WM.running(ids[i]); x.classList.toggle("is-open", on); x.setAttribute("aria-label", APPS[ids[i]].name + (on ? ", open" : "")); }); }
  function target(id) {
    const i = ids.indexOf(APPS[id]?.dockAs !== undefined ? APPS[id].dockAs : id);
    const r = (i > -1 ? btns[i] : $(".dock-sep", el)).getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }
  return { mount, dots, target, bounce, launch };
})();

/* ============================================================
   WINDOW MANAGER
   Pointer-Events drag + resize, traffic lights, focus order, minimize to Dock,
   zoom, keyboard shortcuts, first-load layout, persistence, Reset Desktop.
   Windows move by transform only.
   ============================================================ */
const WM = (() => {
  const wins = new Map(); let order = [], focused = null, layer, saveT;
  const area = () => ({ x: 0, y: MB_H, w: innerWidth, h: innerHeight - MB_H - DOCK_H });
  const min = id => ({ w: APPS[id].minW || 360, h: APPS[id].minH || 260 });
  function defaultRect(id, i = order.length) {
    const A = area(), a = APPS[id];
    const w = Math.min(a.w, A.w - 24), h = Math.min(a.h, A.h - 16);
    const off = (i % 6) * 26;
    return { x: Math.round((A.w - w) / 2 + off - 40), y: Math.round(A.y + Math.max(8, (A.h - h) / 2.4) + off), w, h };
  }
  function firstLayout() {
    const A = area(), ab = APPS.about, sv = APPS.servers;
    const aw = Math.min(ab.w, A.w - 40), ah = Math.min(ab.h, A.h - 24);
    const ax = Math.round((A.w - aw) / 2), ay = Math.round(A.y + Math.max(10, (A.h - ah) / 2.6));
    const sw = Math.min(sv.w, A.w - 60), sh = Math.min(sv.h, A.h - 60);
    // Servers sits behind About, peeking out to the right so there's an obvious "next"
    const sx = Math.min(A.w - sw * 0.55, ax + aw * 0.42), sy = Math.min(A.y + A.h - sh, ay + 44);
    return [["servers", { x: Math.round(sx), y: Math.round(sy), w: sw, h: sh }], ["about", { x: ax, y: ay, w: aw, h: ah }]];
  }
  function clamp(w) {
    const W = innerWidth, H = innerHeight;
    w.w = Math.min(w.w, W - 8); w.h = Math.min(w.h, H - MB_H - 8);
    w.x = Math.max(80 - w.w, Math.min(W - 80, w.x)); w.y = Math.max(MB_H, Math.min(H - 44, w.y));
  }
  function apply(w) {
    const a = w.a;
    w.el.style.transform = `translate3d(${(w.x + a.tx).toFixed(1)}px, ${(w.y + a.ty).toFixed(1)}px, 0) scale(${a.s.toFixed(4)})`;
    w.el.style.opacity = a.o < 0.999 ? Math.max(0, a.o).toFixed(3) : "";
  }
  function size(w) { w.el.style.width = w.w + "px"; w.el.style.height = w.h + "px"; }
  function zs() { order.forEach((id, i) => (wins.get(id).el.style.zIndex = 10 + i)); }
  function save() {
    clearTimeout(saveT);
    saveT = setTimeout(() => store.set("wins", { order, focused, w: Object.fromEntries([...wins].map(([id, w]) => [id, { x: w.x, y: w.y, w: w.w, h: w.h, min: w.min, zoom: w.zoom, st: Apps[id]?.persist?.(w) }])) }), 120);
  }
  function create(id, rect, st) {
    const el = document.createElement("section");
    el.className = "win"; el.id = "w-" + id; el.dataset.app = id;
    el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "false"); el.setAttribute("aria-labelledby", "wt-" + id); el.tabIndex = -1;
    const w = { id, el, ...rect, min: false, zoom: null, a: { s: 1, o: 1, tx: 0, ty: 0 }, st: Apps[id]?.state ? Apps[id].state(st) : {} };
    el.innerHTML = Apps[id].render(w);
    if (w.zoom) el.classList.add("is-zoomed");
    wins.set(id, w); layer.appendChild(el); size(w); clamp(w); apply(w);
    Apps[id].mount?.(w);
    wire(w);
    return w;
  }
  function open(id, { focus = true, anim = true, pane } = {}) {
    if (!Apps[id]) return;
    closeMenu();
    let w = wins.get(id);
    if (w) { if (pane && Apps[id].pane) Apps[id].pane(w, pane); if (w.min) restore(id); else focusWin(id, focus); return w; }
    w = create(id, defaultRect(id), pane ? { pane } : undefined);
    order.push(id); zs();
    if (anim) {
      w.el.classList.add("is-anim");
      spring({ from: 0, to: 1, k: 320, c: 27, onUpdate: p => { w.a.s = 0.94 + 0.06 * p; w.a.o = Math.min(1, p * 1.6); apply(w); }, onDone: () => w.el.classList.remove("is-anim") });
    }
    focusWin(id, focus); Dock.dots(); save();
    return w;
  }
  function close(id) {
    const w = wins.get(id); if (!w) return;
    wins.delete(id); order = order.filter(x => x !== id);
    if (id === "servers") QL.close(false);
    const done = () => w.el.remove();
    w.el.classList.add("is-anim"); w.el.style.pointerEvents = "none";
    spring({ from: 1, to: 0, k: 520, c: 46, onUpdate: p => { w.a.s = 0.96 + 0.04 * p; w.a.o = p; apply(w); }, onDone: done });
    if (focused === id) { focused = null; const next = [...order].reverse().find(x => !wins.get(x).min); next ? focusWin(next, true) : (syncMenubar(), blurAll()); }
    Dock.dots(); save();
  }
  function minimize(id) {
    const w = wins.get(id); if (!w || w.min || APPS[id].fixed) return;
    if (id === "servers") QL.close(false);
    const t = Dock.target(id), cx = w.x + w.w / 2, cy = w.y + w.h / 2;
    w.min = true; w.el.classList.add("is-anim");
    spring({ from: 0, to: 1, k: 200, c: 26, onUpdate: p => { const q = Math.min(1, Math.max(0, p)); w.a.tx = (t.x - cx) * q; w.a.ty = (t.y - cy) * q; w.a.s = 1 - 0.93 * q; w.a.o = 1 - 0.85 * q; apply(w); },
      onDone: () => { w.el.hidden = true; w.el.classList.remove("is-anim"); } });
    if (focused === id) { focused = null; const next = [...order].reverse().find(x => !wins.get(x).min); next ? focusWin(next, true) : (syncMenubar(), blurAll(), $(`.dock-btn[data-dock="${APPS[id].dockAs || id}"]`)?.focus()); }
    announce(`${APPS[id].name} minimized`); save();
  }
  function restore(id) {
    const w = wins.get(id); if (!w || !w.min) return;
    const t = Dock.target(id), cx = w.x + w.w / 2, cy = w.y + w.h / 2;
    w.min = false; w.el.hidden = false; w.el.classList.add("is-anim");
    spring({ from: 1, to: 0, k: 240, c: 28, onUpdate: p => { const q = Math.min(1, Math.max(0, p)); w.a.tx = (t.x - cx) * q; w.a.ty = (t.y - cy) * q; w.a.s = 1 - 0.93 * q; w.a.o = 1 - 0.85 * q; apply(w); },
      onDone: () => w.el.classList.remove("is-anim") });
    focusWin(id, true); save();
  }
  function zoom(id) {
    const w = wins.get(id); if (!w || APPS[id].fixed) return;
    const from = { x: w.x, y: w.y };
    if (w.zoom) { Object.assign(w, w.zoom); w.zoom = null; }
    else { w.zoom = { x: w.x, y: w.y, w: w.w, h: w.h }; Object.assign(w, { x: 6, y: MB_H + 6, w: innerWidth - 12, h: innerHeight - MB_H - DOCK_H - 6 }); }
    w.el.classList.toggle("is-zoomed", !!w.zoom);
    size(w);
    const to = { x: w.x, y: w.y };
    spring({ from: 1, to: 0, k: 300, c: 32, onUpdate: p => { w.a.tx = (from.x - to.x) * p; w.a.ty = (from.y - to.y) * p; apply(w); } });
    save();
  }
  function blurAll() { wins.forEach(w => w.el.classList.add("is-blur")); }
  function focusWin(id, moveFocus = false) {
    const w = wins.get(id); if (!w) return;
    if (order[order.length - 1] !== id) { order = order.filter(x => x !== id).concat(id); zs(); }
    if (focused !== id) { focused = id; wins.forEach((x, k) => x.el.classList.toggle("is-blur", k !== id)); syncMenubar(); save(); }
    if (moveFocus) {
      // a window activated on purpose that sits mostly off-screen (like the peeking Servers window) slides into view
      const nx = Math.max(8, Math.min(w.x, innerWidth - w.w - 8)), ny = Math.max(MB_H + 6, Math.min(w.y, innerHeight - DOCK_H - w.h));
      if (!w.zoom && (Math.abs(nx - w.x) > 40 || Math.abs(ny - w.y) > 40)) {
        const fx = w.x, fy = w.y; w.x = nx; w.y = ny;
        spring({ from: 1, to: 0, k: 260, c: 30, onUpdate: p => { w.a.tx = (fx - nx) * p; w.a.ty = (fy - ny) * p; apply(w); } }); save();
      }
      if (!w.el.contains(document.activeElement)) (Apps[id].focusTarget?.(w) || w.el).focus({ preventScroll: true });
    }
  }
  function cycle() {
    const vis = order.filter(id => !wins.get(id).min); if (vis.length < 2) return;
    focusWin(vis[0], true);
  }
  function reset() {
    [...wins.keys()].forEach(id => { wins.get(id).el.remove(); wins.delete(id); });
    order = []; focused = null; QL.close(false); store.del("wins");
    firstLayout().forEach(([id, r]) => { create(id, r); order.push(id); });
    zs(); focusWin("about", true); Dock.dots(); save(); toast("Desktop reset");
  }
  function restoreSaved() {
    const S = store.get("wins", null);
    if (!S || !S.order) return false;
    S.order.filter(id => Apps[id] && S.w[id]).forEach(id => { const r = S.w[id]; const w = create(id, { x: r.x, y: r.y, w: r.w, h: r.h }, r.st); w.zoom = r.zoom || null; w.el.classList.toggle("is-zoomed", !!w.zoom); if (r.min) { w.min = true; w.el.hidden = true; } order.push(id); });
    zs();
    const f = S.focused && wins.has(S.focused) && !wins.get(S.focused).min ? S.focused : [...order].reverse().find(id => !wins.get(id).min);
    if (f) focusWin(f); else blurAll();
    return true;
  }
  function init(root) {
    layer = root;
    if (!restoreSaved()) { firstLayout().forEach(([id, r]) => { create(id, r); order.push(id); }); zs(); focusWin("about"); }
    Dock.dots();
    addEventListener("resize", () => wins.forEach(w => { if (w.zoom) Object.assign(w, { w: innerWidth - 12, h: innerHeight - MB_H - DOCK_H - 6 }); clamp(w); size(w); apply(w); }));
  }

  /* drag, resize, focus */
  const interactive = t => t.closest("button, a, input, textarea, select, label, [role=option], .rz");
  function wire(w) {
    const el = w.el;
    el.addEventListener("pointerdown", () => focusWin(w.id), true);
    el.addEventListener("focusin", () => focusWin(w.id));
    el.addEventListener("pointerdown", e => {
      if (e.button !== 0) return;
      const rz = e.target.closest(".rz");
      if (rz && el.contains(rz)) return resizeStart(w, e, rz.dataset.rz);
      const bar = e.target.closest(".toolbar, .sb-top, .ql-head");
      if (!bar || interactive(e.target)) return;
      dragStart(w, e);
    });
    el.addEventListener("dblclick", e => { if (e.target.closest(".toolbar, .sb-top") && !interactive(e.target)) zoom(w.id); });
  }
  function dragStart(w, e) {
    const sx = e.clientX, sy = e.clientY; let ox = w.x, oy = w.y, moved = false;
    const el = w.el; el.setPointerCapture(e.pointerId);
    const move = ev => {
      if (!moved && Math.hypot(ev.clientX - sx, ev.clientY - sy) < 3) return;
      if (!moved) { moved = true; el.classList.add("is-anim"); if (w.zoom) { const fx = (sx - w.x) / w.w; Object.assign(w, { w: w.zoom.w, h: w.zoom.h }); w.zoom = null; el.classList.remove("is-zoomed"); size(w); ox = sx - fx * w.w; oy = w.y; } }
      w.x = ox + ev.clientX - sx; w.y = Math.max(MB_H, Math.min(innerHeight - 44, oy + ev.clientY - sy)); apply(w);
    };
    const up = () => { el.removeEventListener("pointermove", move); el.removeEventListener("pointerup", up); el.removeEventListener("pointercancel", up); el.classList.remove("is-anim"); if (moved) { clamp(w); apply(w); save(); } };
    el.addEventListener("pointermove", move); el.addEventListener("pointerup", up); el.addEventListener("pointercancel", up);
  }
  function resizeStart(w, e, d) {
    e.preventDefault(); e.stopPropagation();
    const sx = e.clientX, sy = e.clientY, r0 = { x: w.x, y: w.y, w: w.w, h: w.h }, m = min(w.id), el = w.el;
    el.setPointerCapture(e.pointerId); w.zoom = null; el.classList.remove("is-zoomed");
    const move = ev => {
      const dx = ev.clientX - sx, dy = ev.clientY - sy; const r = { ...r0 };
      if (d.includes("e")) r.w = Math.max(m.w, r0.w + dx);
      if (d.includes("s")) r.h = Math.max(m.h, Math.min(innerHeight - r0.y - 4, r0.h + dy));
      if (d.includes("w")) { r.w = Math.max(m.w, r0.w - dx); r.x = r0.x + r0.w - r.w; }
      if (d.includes("n")) { const ny = Math.max(MB_H, r0.y + dy); r.h = Math.max(m.h, r0.h - (ny - r0.y)); r.y = r0.y + r0.h - r.h; }
      Object.assign(w, r); size(w); apply(w);
    };
    const up = () => { el.removeEventListener("pointermove", move); el.removeEventListener("pointerup", up); el.removeEventListener("pointercancel", up); save(); };
    el.addEventListener("pointermove", move); el.addEventListener("pointerup", up); el.addEventListener("pointercancel", up);
  }
  return {
    init, open, close, minimize, restore, zoom, cycle, reset, save, focus: focusWin,
    get: id => wins.get(id), get focused() { return focused; }, get order() { return order; },
    running: id => [...wins.values()].some(w => w.id === id || APPS[w.id].dockAs === id),
    all: () => [...wins.values()]
  };
})();
const winOf = el => { const s = el.closest(".win"); return s && WM.get(s.dataset.app); };

/* ============================================================
   APPS
   ============================================================ */
const Servers = {
  state: st => ({ filter: "all", view: "icons", sort: "default", q: "", sel: -1, info: true, hist: ["all"], hi: 0, ...(st || {}) }),
  persist: w => ({ view: w.st.view, info: w.st.info, sort: w.st.sort }),
  render: w => winShell("servers", { sidebar: serversSidebar(w.st), toolbar: serversToolbar(w.st, serverList(w.st).length), body: Servers.body(w) }),
  body: w => serversContent(w.st, serverList(w.st)) + (w.st.info ? rankSummary() : ""),
  focusTarget: w => $('[role=option][tabindex="0"]', w.el),
  set(w, patch, { push = false } = {}) {
    const st = w.st, prev = st.filter;
    Object.assign(st, patch);
    if ("filter" in patch && push && patch.filter !== prev) { st.hist = st.hist.slice(0, st.hi + 1).concat(patch.filter); st.hi = st.hist.length - 1; }
    if ("filter" in patch || "q" in patch) { const L = serverList(st); if (!L.some(s => s.i === st.sel)) st.sel = -1; }
    const inp = $('[data-act="q"]', w.el); if (inp && inp.value !== st.q) inp.value = st.q;
    const keep = document.activeElement, sel = keep?.dataset?.f || keep?.dataset?.v;
    $("[data-region=sidebar]", w.el).innerHTML = serversSidebar(st);
    $("[data-region=body]", w.el).innerHTML = Servers.body(w);
    Servers.sync(w);
    if (keep && !keep.isConnected && sel) $(`[data-f="${sel}"], [data-v="${sel}"]`, w.el)?.focus();
    WM.save();
  },
  sync(w) {
    const st = w.st, tb = $("[data-region=toolbar]", w.el), n = serverList(st).length;
    $(".tb-title", tb).innerHTML = `${esc(filterName(st.filter))}<small>${plural(n, "server")}${st.sel >= 0 ? " · 1 selected" : ""}</small>`;
    $('[data-act="back"]', tb).disabled = st.hi <= 0; $('[data-act="fwd"]', tb).disabled = st.hi >= st.hist.length - 1;
    $$('[data-act="view"]', tb).forEach(b => b.setAttribute("aria-pressed", b.dataset.v === st.view));
    $('[data-act="info"]', tb).setAttribute("aria-pressed", st.info);
  },
  select(w, i, { focus = true } = {}) {
    w.st.sel = i;
    $$("[role=option][data-i]", w.el).forEach(o => { const on = +o.dataset.i === i; o.setAttribute("aria-selected", on); o.classList.toggle("is-selected", on); o.tabIndex = on ? 0 : -1; if (on && focus) { o.focus({ preventScroll: true }); o.scrollIntoView({ block: "nearest" }); } });
    Servers.sync(w);
    if (QL.open && QL.s.i !== i && i >= 0) QL.show(w, i);
  },
  mount(w) {
    w.el.addEventListener("input", e => { if (e.target.dataset.act === "q") Servers.set(w, { q: e.target.value }); });
    w.el.addEventListener("click", e => { const o = e.target.closest("[role=option][data-i]"); if (o) Servers.select(w, +o.dataset.i); else if (e.target.closest(".win-scroll") && !e.target.closest("button")) Servers.select(w, -1, { focus: false }); });
    w.el.addEventListener("dblclick", e => { const o = e.target.closest("[role=option][data-i]"); if (o) QL.show(w, +o.dataset.i); });
    w.el.addEventListener("keydown", e => {
      const o = e.target.closest("[role=option][data-i]"); if (!o) return;
      const opts = $$("[role=option][data-i]", w.el), i = opts.indexOf(o), grid = !!o.closest("[data-nav=grid]");
      let j = null;
      if (e.key === "ArrowRight" && grid) j = i + 1; else if (e.key === "ArrowLeft" && grid) j = i - 1;
      else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        if (!grid) j = i + (e.key === "ArrowDown" ? 1 : -1);
        else { const r = o.getBoundingClientRect(), dn = e.key === "ArrowDown";
          const cand = opts.filter(x => { const q = x.getBoundingClientRect(); return dn ? q.top > r.top + 4 : q.top < r.top - 4; });
          if (cand.length) { const rowTop = dn ? Math.min(...cand.map(x => x.getBoundingClientRect().top)) : Math.max(...cand.map(x => x.getBoundingClientRect().top));
            const row = cand.filter(x => Math.abs(x.getBoundingClientRect().top - rowTop) < 4);
            j = opts.indexOf(row.reduce((a, b) => Math.abs(b.getBoundingClientRect().left - r.left) < Math.abs(a.getBoundingClientRect().left - r.left) ? b : a)); } }
      } else if (e.key === "Home") j = 0; else if (e.key === "End") j = opts.length - 1;
      else if (e.key === " " || e.key === "Enter") { e.preventDefault(); Servers.select(w, +o.dataset.i); return QL.open && e.key === " " ? QL.close() : QL.show(w, +o.dataset.i); }
      if (j != null) { e.preventDefault(); const t = opts[Math.max(0, Math.min(opts.length - 1, j))]; Servers.select(w, +t.dataset.i); }
    });
  }
};
/* Quick Look: floating preview of the selected server */
const QL = {
  open: false, el: null, s: null, w: null, sp: null,
  show(w, i) {
    const L = serverList(w.st), pos = L.findIndex(s => s.i === i); if (pos < 0) return;
    this.s = SERVERS[i]; this.w = w;
    let fresh = false;
    if (!this.el) {
      fresh = true;
      const el = document.createElement("div"); el.className = "ql glass"; el.setAttribute("role", "dialog"); el.setAttribute("aria-labelledby", "ql-t"); el.tabIndex = -1;
      $("#desk").appendChild(el); this.el = el;
      el.addEventListener("click", e => { if (e.target.closest("[data-act=close]")) { e.stopPropagation(); this.close(); } });
      el.addEventListener("keydown", e => {
        if (e.key === "Escape" || e.key === " ") { e.preventDefault(); e.stopPropagation(); this.close(); }
        else if (e.key === "ArrowRight" || e.key === "ArrowLeft" || e.key === "ArrowDown" || e.key === "ArrowUp") {
          e.preventDefault(); const L2 = serverList(this.w.st), p = L2.findIndex(s => s.i === this.s.i), n = L2[(p + (e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : -1) + L2.length) % L2.length];
          Servers.select(this.w, n.i, { focus: false }); this.show(this.w, n.i);
        }
      });
      this.el.addEventListener("pointerdown", e => { if (e.target.closest(".ql-head") && !e.target.closest("button")) this.drag(e); });
    }
    this.el.innerHTML = quickLook(this.s, pos, L.length);
    if (fresh) {
      const r = w.el.getBoundingClientRect(), qw = this.el.offsetWidth, qh = this.el.offsetHeight;
      this.x = Math.round(Math.max(8, Math.min(innerWidth - qw - 8, r.left + (r.width - qw) / 2)));
      this.y = Math.round(Math.max(MB_H + 8, Math.min(innerHeight - qh - 8, r.top + (r.height - qh) / 2)));
      this.sp = spring({ from: 0, to: 1, k: 360, c: 28, onUpdate: p => this.place(p) });
    }
    this.open = true; this.el.focus({ preventScroll: true });
  },
  place(p) { if (!this.el) return; this.el.style.transform = `translate3d(${this.x}px, ${this.y}px, 0) scale(${(0.9 + 0.1 * p).toFixed(4)})`; this.el.style.opacity = Math.min(1, p * 1.5).toFixed(3); },
  drag(e) { const sx = e.clientX - this.x, sy = e.clientY - this.y, el = this.el; el.setPointerCapture(e.pointerId);
    const mv = ev => { this.x = ev.clientX - sx; this.y = Math.max(MB_H, ev.clientY - sy); this.place(1); };
    const up = () => { el.removeEventListener("pointermove", mv); el.removeEventListener("pointerup", up); };
    el.addEventListener("pointermove", mv); el.addEventListener("pointerup", up); },
  close(refocus = true) {
    if (!this.el) return;
    const el = this.el, w = this.w; this.el = null; this.open = false;
    spring({ from: 1, to: 0, k: 500, c: 44, onUpdate: p => { el.style.opacity = p; el.style.transform = `translate3d(${this.x}px, ${this.y}px, 0) scale(${0.94 + 0.06 * p})`; }, onDone: () => el.remove() });
    if (refocus && w) $(`[role=option][data-i="${this.s.i}"]`, w.el)?.focus({ preventScroll: true });
  }
};
const Settings = {
  state: st => ({ pane: "appearance", ...(st || {}) }),
  persist: w => ({ pane: w.st.pane }),
  view: w => ({ ...w.st, theme: P.theme, accent: P.accent, wp: P.wp, rm: rmOn(), rt: rtOn(), thumbs: Wall.thumbs() }),
  render: w => winShell("settings", { sidebar: settingsSidebar(w.st), toolbar: `<div class="tb-title" id="wt-settings">${esc(PANES.find(p => p[0] === w.st.pane)[2])}</div>`, body: settingsBody(Settings.view(w)) }),
  pane(w, p) { w.st.pane = p; Settings.refresh(w); WM.save(); },
  refresh(w) {
    const a = document.activeElement, sel = a && a.dataset && (a.dataset.act ? `[data-act="${a.dataset.act}"]${a.dataset.v ? `[data-v="${a.dataset.v}"]` : ""}${a.dataset.k ? `[data-k="${a.dataset.k}"]` : ""}${a.dataset.p ? `[data-p="${a.dataset.p}"]` : ""}` : null);
    const had = a && w.el.contains(a);
    $("[data-region=sidebar]", w.el).innerHTML = settingsSidebar(w.st);
    $("[data-region=pane]", w.el).innerHTML = settingsPane(Settings.view(w));
    $(".tb-title", w.el).textContent = PANES.find(p => p[0] === w.st.pane)[2];
    fillSize(w.el);
    if (had && sel) $(sel, w.el)?.focus({ preventScroll: true });
  },
  mount: w => fillSize(w.el)
};
const fillSize = root => $$("[data-fill=size]", root).forEach(x => (x.textContent = FILE_SIZE.replace(/^_+/, "").trim() || "under 350 KB"));
const Apps = {
  about: { render: () => winShell("about", { body: aboutBody() }), focusTarget: w => $(".btn--primary", w.el) },
  servers: Servers,
  exp: { render: () => winShell("exp", { body: experienceBody() }) },
  skills: { render: () => winShell("skills", { body: skillsBody() }) },
  contact: { render: () => winShell("contact", { toolbar: contactToolbar(), body: contactBody() }), focusTarget: w => $("#c-msg", w.el) },
  settings: Settings,
  trash: { state: () => ({ sel: false }), render: w => winShell("trash", { body: trashBody(w.st.sel) }), focusTarget: w => $(".file", w.el),
    mount: w => {
      w.el.addEventListener("dblclick", e => { if (e.target.closest(".file")) WM.open("doc"); });
      w.el.addEventListener("keydown", e => { if (e.target.closest(".file") && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); WM.open("doc"); } });
    } },
  doc: { render: () => winShell("doc", { body: docBody() }) },
  sysinfo: { render: () => winShell("sysinfo", { body: sysinfoBody(), tl: ["min", "zoom"] }), mount: w => fillSize(w.el) },
  help: { render: () => winShell("help", { body: helpBody(K) }) }
};

/* ---------- delegated actions ---------- */
async function copyText(t) {
  try { await navigator.clipboard.writeText(t); return true; }
  catch { const a = document.createElement("textarea"); a.value = t; a.style.cssText = "position:fixed;opacity:0"; document.body.appendChild(a); a.select(); let ok = false; try { ok = document.execCommand("copy"); } catch { } a.remove(); return ok; }
}
const ACT = {
  open: t => openApp(t.dataset.app, { pane: t.dataset.pane }),
  close: (t, w) => w ? WM.close(w.id) : null,
  min: (t, w) => w && WM.minimize(w.id),
  zoom: (t, w) => w && WM.zoom(w.id),
  theme: () => toggleTheme(),
  spot: () => Spot.toggle(),
  filter: (t, w) => Servers.set(w || WM.get("servers"), { filter: t.dataset.f, sel: -1 }, { push: true }),
  back: (t, w) => { if (w.st.hi > 0) { w.st.hi--; Servers.set(w, { filter: w.st.hist[w.st.hi] }); } },
  fwd: (t, w) => { if (w.st.hi < w.st.hist.length - 1) { w.st.hi++; Servers.set(w, { filter: w.st.hist[w.st.hi] }); } },
  view: (t, w) => Servers.set(w, { view: t.dataset.v }),
  info: (t, w) => Servers.set(w, { info: !w.st.info }),
  sort: (t, w) => Servers.set(w, { sort: w.st.sort === t.dataset.s ? "default" : t.dataset.s }),
  sortmenu: (t, w) => openMenu("sort", t, { ctx: true, focus: t.matches(":focus-visible") ? "first" : "none", items: [["default", "Career order"], ["name", "Name"], ["rank", "Rank"], ["status", "Status"]].map(([k, l]) => ({ t: l, check: w.st.sort === k, act: () => Servers.set(w, { sort: k }) })) }),
  copy: async t => { const ok = await copyText(t.dataset.v); toast(ok ? "Copied!" : "Couldn't copy. Select the text instead.", ok); },
  send: async (t, w) => {
    const msg = $("#c-msg", w.el).value.trim(), subj = $("#c-subj", w.el).value.trim();
    if (!msg) { $("#c-msg", w.el).focus(); return toast("Write your message first", false); }
    const ok = await copyText((subj ? subj + "\n\n" : "") + msg);
    toast(ok ? "Message copied. Paste it in Discord." : "Couldn't copy. Opening Discord.", ok);
    window.open(DISCORD_URL, "_blank", "noopener");
  },
  pane: (t, w) => Settings.pane(w, t.dataset.p),
  theme_set: v => setPref("theme", v),
  accent: t => setPref("accent", t.dataset.v),
  wp: t => setPref("wp", t.dataset.v),
  toggle: t => setPref(t.dataset.k, t.getAttribute("aria-checked") !== "true"),
  simple: () => enterSimple(),
  desktop: () => exitSimple(),
  reset: () => WM.reset(),
  selfile: (t, w) => { w.st.sel = true; t.setAttribute("aria-selected", "true"); }
};
document.addEventListener("click", e => {
  const t = e.target.closest("[data-act]"); if (!t || t.closest(".menu") || t.disabled) return;
  if (t.closest("[role=radiogroup]") && t.dataset.act === "theme") return setPref("theme", t.dataset.v);
  const w = winOf(t);
  ACT[t.dataset.act]?.(t, w, e);
});
function openApp(id, opts) { if (MODE === "mobile") return Sheet.open(id); WM.open(id, opts); }

/* ============================================================
   SPOTLIGHT
   ============================================================ */
const Spot = (() => {
  let el, scrim, input, list, res = [], act = 0, sp, prevFocus, IDX;
  const iconFor = it => it.srv ? srv(it.srv) : it.kind === "Applications" ? appIcon(it.app === "sysinfo" ? "about" : it.app)
    : it.ic === "github" ? `<svg class="i" style="fill:currentColor;stroke:none" aria-hidden="true"><use href="#i-github"/></svg>` : icon(it.ic);
  function render() {
    res = spotlightSearch(IDX, input.value).slice(0, 40);
    if (!input.value.trim()) { list.innerHTML = ""; list.hidden = true; input.setAttribute("aria-expanded", "false"); input.removeAttribute("aria-activedescendant"); return; }
    list.hidden = false; input.setAttribute("aria-expanded", "true");
    if (!res.length) { list.innerHTML = `<div class="sp-empty" role="presentation">No results for “${esc(input.value)}”</div>`; return; }
    const top = res[0], groups = {};
    res.slice(1).forEach(r => (groups[r.kind] = groups[r.kind] || []).push(r));
    const row = (r, i, cls = "") => `<div class="sp-row ${cls}${i === act ? " is-active" : ""}" role="option" id="sp-${i}" aria-selected="${i === act}" data-n="${i}">${iconFor(r)}<div><b style="font-weight:${cls ? 600 : 500}">${esc(r.t)}</b>${cls ? `<div class="sub">${esc(r.sub)}</div>` : ""}</div><span class="hint">${i === act ? "Open ↩" : esc(cls ? "" : r.sub)}</span></div>`;
    let n = 1, h = `<div class="sp-head" role="presentation">Top Hit</div>${row(top, 0, "sp-top")}`;
    ["Applications", "Servers", "Ranks", "Skills", "Actions"].forEach(k => { if (groups[k]) h += `<div class="sp-head" role="presentation">${k}</div>` + groups[k].slice(0, 6).map(r => { const i = res.indexOf(r); return row(r, i); }).join(""); });
    list.innerHTML = h; void n;
    input.setAttribute("aria-activedescendant", "sp-" + act);
    $(`#sp-${act}`, list)?.scrollIntoView({ block: "nearest" });
  }
  function visibleOrder() { return $$(".sp-row", list).map(x => +x.dataset.n); }
  function run(it) {
    close(false);
    if (!it) return;
    if (it.act === "open") return openApp(it.app);
    if (it.act === "server") { if (MODE === "mobile") return Sheet.open("servers", { server: it.srv.i }); const w = WM.open("servers"); Servers.set(w, { filter: "all", q: "" }, { push: true }); Servers.select(w, it.srv.i); return QL.show(w, it.srv.i); }
    if (it.act === "rank") { if (MODE === "mobile") return Sheet.open("servers"); const w = WM.open("servers"); return Servers.set(w, { filter: it.rank, q: "" }, { push: true }); }
    ({ theme: toggleTheme, copyDiscord: async () => toast((await copyText(CONTENT.contact.discord.username)) ? "Copied!" : "Couldn't copy", true), discord: () => window.open(DISCORD_URL, "_blank", "noopener"),
       github: () => window.open(CONTENT.contact.github, "_blank", "noopener"), simple: enterSimple, reset: () => WM.reset(), help: () => openApp("help") })[it.act]?.();
  }
  function open() {
    if (el) return input.focus();
    closeMenu(); IDX = IDX || spotlightIndex(); prevFocus = document.activeElement;
    scrim = document.createElement("div"); scrim.className = "scrim";
    el = document.createElement("div"); el.className = "spotlight glass glass--hero"; el.setAttribute("role", "dialog"); el.setAttribute("aria-label", "Spotlight search"); el.setAttribute("aria-modal", "true");
    el.innerHTML = `<div class="sp-input">${icon("search")}<input type="text" role="combobox" aria-expanded="false" aria-controls="sp-list" aria-autocomplete="list" aria-label="Search servers, apps, skills and actions" placeholder="Spotlight Search" autocomplete="off" spellcheck="false"></div><div class="sp-results" id="sp-list" role="listbox" aria-label="Results" hidden></div>`;
    const host = MODE === "mobile" ? $("#phone") : $("#desk"); host.append(scrim, el);
    input = $("input", el); list = $("#sp-list", el);
    input.addEventListener("input", () => { act = 0; render(); });
    input.addEventListener("keydown", e => {
      const ord = visibleOrder(), p = ord.indexOf(act);
      if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); if (!ord.length) return; act = ord[(p + (e.key === "ArrowDown" ? 1 : -1) + ord.length) % ord.length]; render(); }
      else if (e.key === "Enter") { e.preventDefault(); run(res[act]); }
      else if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); input.value ? (input.value = "", render()) : close(); }
      else if (e.key === "Tab") { e.preventDefault(); }
    });
    list.addEventListener("pointermove", e => { const r = e.target.closest(".sp-row"); if (r && +r.dataset.n !== act) { act = +r.dataset.n; $$(".sp-row", list).forEach(x => { const on = +x.dataset.n === act; x.classList.toggle("is-active", on); x.setAttribute("aria-selected", on); $(".hint", x).textContent = on ? "Open ↩" : (x.classList.contains("sp-top") ? "" : res[+x.dataset.n].sub); }); input.setAttribute("aria-activedescendant", "sp-" + act); } });
    list.addEventListener("click", e => { const r = e.target.closest(".sp-row"); if (r) run(res[+r.dataset.n]); });
    scrim.addEventListener("pointerdown", () => close());
    sp = spring({ from: 0, to: 1, k: 420, c: 32, onUpdate: p => { el.style.opacity = Math.min(1, p * 1.4); el.style.transform = `translateX(-50%) scale(${0.96 + 0.04 * p})`; scrim.style.opacity = Math.min(1, p); } });
    input.focus();
  }
  function close(refocus = true) {
    if (!el) return;
    const e1 = el, s1 = scrim; el = scrim = null;
    spring({ from: 1, to: 0, k: 600, c: 50, onUpdate: p => { e1.style.opacity = p; s1.style.opacity = p; }, onDone: () => { e1.remove(); s1.remove(); } });
    if (refocus && prevFocus && prevFocus.isConnected) prevFocus.focus({ preventScroll: true });
  }
  return { open, close, toggle: () => (el ? close() : open()), get isOpen() { return !!el; } };
})();

/* ============================================================
   NOTIFICATION + TOAST + BOOT
   ============================================================ */
function notify() {
  if (session.get("notified")) return; session.set("notified", "1");
  const n = document.createElement("div"); n.className = "notif glass"; n.setAttribute("role", "status");
  n.innerHTML = `<button class="notif-b" data-n="open" aria-label="${esc(CONTENT.notification.title)}: ${esc(CONTENT.notification.body)}. Open Contact.">${appIcon("about")}<div><b>${esc(CONTENT.notification.title)}</b><p>${esc(CONTENT.notification.body)}</p></div><time>now</time></button><button class="x glass" data-n="x" aria-label="Dismiss notification">${icon("x")}</button>`;
  (MODE === "mobile" ? $("#phone") : $("#desk")).appendChild(n);
  const sp = spring({ from: 1, to: 0, k: 230, c: 24, onUpdate: p => { n.style.transform = `translateX(${(p * 390).toFixed(1)}px)`; } });
  let t; const out = () => { clearTimeout(t); sp.to(1, null, () => n.remove()); };
  const arm = () => { clearTimeout(t); t = setTimeout(out, 8000); };
  n.addEventListener("click", e => { const b = e.target.closest("[data-n]"); if (!b) return; out(); if (b.dataset.n === "open") openApp("contact"); });
  n.addEventListener("pointerenter", () => clearTimeout(t)); n.addEventListener("pointerleave", arm);
  n.addEventListener("focusin", () => clearTimeout(t)); n.addEventListener("focusout", arm);
  arm();
}
let toastEl = null, toastT;
function toast(msg, ok = true) {
  announce(msg);
  if (toastEl) toastEl.remove();
  const el = toastEl = document.createElement("div"); el.className = "toast glass"; el.setAttribute("aria-hidden", "true");
  el.innerHTML = `${ok ? icon("check") : icon("info")}${esc(msg)}`;
  document.body.appendChild(el);
  const sp = spring({ from: 0, to: 1, k: 380, c: 26, onUpdate: p => { el.style.opacity = Math.min(1, p); el.style.transform = `translate(-50%, ${((1 - p) * 14).toFixed(1)}px) scale(${0.96 + 0.04 * p})`; } });
  clearTimeout(toastT); toastT = setTimeout(() => sp.to(0, null, () => { el.remove(); if (toastEl === el) toastEl = null; }), 1800);
}
function boot(done) {
  if (store.get("booted", false) || rmOn()) return done();
  const b = document.createElement("div"); b.className = "boot"; b.setAttribute("role", "img"); b.setAttribute("aria-label", "Starting up");
  b.innerHTML = `<div class="boot-inner">${MONO}<div class="boot-bar"><i></i></div></div><div class="boot-skip">Click or press any key to skip</div>`;
  document.body.appendChild(b);
  let gone = false;
  const end = () => { if (gone) return; gone = true; store.set("booted", true); removeEventListener("keydown", end, true); done();
    spring({ from: 1, to: 0, k: 170, c: 26, onUpdate: p => (b.style.opacity = Math.max(0, p)), onDone: () => b.remove() }); };
  b.addEventListener("pointerdown", end); addEventListener("keydown", end, true);
  setTimeout(end, 1350);
}
function restart() { store.del("booted"); try { sessionStorage.removeItem("3vhy:notified"); } catch { } location.reload(); }
