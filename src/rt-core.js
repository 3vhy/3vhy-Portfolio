/* ============================================================
   PLATFORM, STORAGE, PREFERENCES
   ============================================================ */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const IS_MAC = /Mac|iPhone|iPad|iPod/.test(navigator.userAgentData?.platform || navigator.platform || navigator.userAgent);
const K = IS_MAC ? { mod: "⌘", alt: "⌥", ctrl: "⌃" } : { mod: "Ctrl+", alt: "Alt+", ctrl: "Ctrl+" };
const FILE_SIZE = "___ KB";   // filled in by tools/build.mjs
const store = {
  get(k, d) { try { const v = localStorage.getItem("3vhy:" + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem("3vhy:" + k, JSON.stringify(v)); } catch { /* private mode / file:// quota */ } },
  del(k) { try { localStorage.removeItem("3vhy:" + k); } catch { } }
};
const session = {
  get(k) { try { return sessionStorage.getItem("3vhy:" + k); } catch { return null; } },
  set(k, v) { try { sessionStorage.setItem("3vhy:" + k, v); } catch { } }
};
const mq = q => matchMedia(q);
const SYS_DARK = mq("(prefers-color-scheme: dark)"), SYS_RM = mq("(prefers-reduced-motion: reduce)"), SYS_RT = mq("(prefers-reduced-transparency: reduce)");
const HDR = mq("(dynamic-range: high)");

const P = { theme: store.get("theme", "auto"), accent: store.get("accent", "gold"), wp: store.get("wp", "auto"), rm: store.get("rm", null), rt: store.get("rt", null) };
const isDark = () => P.theme === "dark" || (P.theme === "auto" && SYS_DARK.matches);
const rmOn = () => P.rm ?? SYS_RM.matches;
const rtOn = () => P.rt ?? SYS_RT.matches;
const wpMode = () => P.wp === "auto" ? (isDark() ? "dusk" : "sun") : P.wp;
const RM = () => document.documentElement.classList.contains("reduce-motion");
const onPrefs = [];
function applyPrefs() {
  const h = document.documentElement;
  h.dataset.theme = isDark() ? "dark" : "light";
  if (P.accent === "gold") delete h.dataset.accent; else h.dataset.accent = P.accent;
  h.dataset.wp = wpMode();
  h.classList.toggle("reduce-motion", rmOn());
  h.classList.toggle("reduce-transparency", rtOn());
  onPrefs.forEach(f => f());
}
function setPref(k, v) { P[k] = v; store.set(k, v); applyPrefs(); }
function toggleTheme() { setPref("theme", isDark() ? "light" : "dark"); }
[SYS_DARK, SYS_RM, SYS_RT].forEach(m => m.addEventListener?.("change", applyPrefs));

/* live region for toasts and state changes */
function announce(msg) { const r = $("#live"); if (!r) return; r.textContent = ""; setTimeout(() => (r.textContent = msg), 30); }

/* ============================================================
   SPRING: one tiny damped-spring integrator drives every animation.
   Values only ever feed transform and opacity.
   ============================================================ */
function spring({ from = 0, to = 1, k = 210, c = 24, v = 0, eps = 0.001, onUpdate = () => { }, onDone } = {}) {
  let x = from, vel = v, target = to, raf = 0, last = 0, cb = onDone;
  const finish = () => { raf = 0; x = target; vel = 0; onUpdate(x); const f = cb; f && f(); };
  const step = now => {
    let dt = Math.min(0.05, (now - last) / 1000); last = now;
    while (dt > 1e-6) { const h = Math.min(dt, 1 / 240); vel += (-k * (x - target) - c * vel) * h; x += vel * h; dt -= h; }
    if (Math.abs(vel) < eps * 30 && Math.abs(x - target) < eps) return finish();
    onUpdate(x); raf = requestAnimationFrame(step);
  };
  const api = {
    to(t, v2, done) {
      target = t; if (v2 != null) vel = v2; if (done !== undefined) cb = done;
      if (RM()) { cancelAnimationFrame(raf); finish(); return api; }
      if (!raf) { last = performance.now(); raf = requestAnimationFrame(step); }
      return api;
    },
    stop() { cancelAnimationFrame(raf); raf = 0; return api; },
    set(val) { cancelAnimationFrame(raf); raf = 0; x = target = val; vel = 0; onUpdate(x); return api; },
    get value() { return x; }, get velocity() { return vel; }, get target() { return target; }
  };
  return api.to(to);
}

/* ============================================================
   SHADER: "Gold Ribbons", the original WebGL1 wallpaper
   Performance rules: render below native resolution (it's soft by design),
   cap at 30 fps, pause when the tab is hidden, drop resolution if frames
   run long, draw a single still frame under Reduce Motion, CSS fallback otherwise.
   ============================================================ */
const FRAG = `/*{{FRAG}}*/`;
const VERT = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";
const hexRGB = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
function glProgram(gl) {
  const sh = (t, src) => { const s = gl.createShader(t); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
  const p = gl.createProgram();
  gl.attachShader(p, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FRAG));
  gl.bindAttribLocation(p, 0, "p"); gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
  gl.useProgram(p);
  const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const U = {}; ["uRes", "uTime", "uMode", "uAccent", "uTint", "uShift", "uBoost"].forEach(n => (U[n] = gl.getUniformLocation(p, n)));
  return U;
}
const ACCENT_HEX = Object.fromEntries(ACCENTS);
function drawWall(gl, U, w, h, { time, mode, shift = [0, 0] }) {
  gl.uniform2f(U.uRes, w, h); gl.uniform1f(U.uTime, time); gl.uniform1f(U.uMode, mode);
  gl.uniform3fv(U.uAccent, hexRGB(ACCENT_HEX[P.accent] || "#D4A548")); gl.uniform1f(U.uTint, P.accent === "gold" ? 0 : 1);
  gl.uniform2f(U.uShift, shift[0], shift[1]); gl.uniform1f(U.uBoost, HDR.matches ? 1.08 : 1);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
}
const Wall = (() => {
  let gl, U, cv, raf = 0, last = 0, scale = 0.7, slow = 0, on = false, still = false;
  const t0 = performance.now();
  const shift = [0, 0], aim = [0, 0];
  const mode = { v: wpMode() === "sun" ? 1 : 0 };
  let modeS = null;
  const time = () => rmOn() || still ? 14 : 14 + (performance.now() - t0) / 1000;
  function size() {
    if (!gl) return;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    let w = innerWidth * dpr * scale, h = innerHeight * dpr * scale; const max = 1.4e6;
    if (w * h > max) { const f = Math.sqrt(max / (w * h)); w *= f; h *= f; }
    cv.width = Math.max(1, Math.round(w)); cv.height = Math.max(1, Math.round(h));
    gl.viewport(0, 0, cv.width, cv.height); draw();
  }
  function draw() { if (gl && !gl.isContextLost()) drawWall(gl, U, cv.width, cv.height, { time: time(), mode: mode.v, shift }); }
  function loop(now) {
    raf = requestAnimationFrame(loop);
    const dt = now - last; if (dt < 32) return;          // ~30 fps is plenty for a 60 s drift
    last = now;
    if (dt > 55 && dt < 500) { if (++slow > 40) { slow = 0; if (scale > 0.45) { scale = 0.45; size(); } else { still = true; stop(); return draw(); } } } else slow = Math.max(0, slow - 1);
    shift[0] += (aim[0] - shift[0]) * 0.06; shift[1] += (aim[1] - shift[1]) * 0.06;
    draw();
  }
  function start() { if (!gl || raf || still || document.hidden) return; if (rmOn()) return draw(); last = 0; raf = requestAnimationFrame(loop); }
  function stop() { cancelAnimationFrame(raf); raf = 0; }
  function init(c) {
    cv = c;
    try {
      gl = c.getContext("webgl", { antialias: false, depth: false, stencil: false, alpha: false, preserveDrawingBuffer: false, powerPreference: "low-power" });
      if (!gl) return false;
      U = glProgram(gl);
    } catch (e) { gl = null; return false; }
    c.addEventListener("webglcontextlost", e => { e.preventDefault(); stop(); c.classList.remove("is-on"); });
    c.addEventListener("webglcontextrestored", () => { try { U = glProgram(gl); size(); c.classList.add("is-on"); start(); } catch { } });
    addEventListener("resize", size);
    document.addEventListener("visibilitychange", () => (document.hidden ? stop() : start()));
    addEventListener("pointermove", e => { if (rmOn() || e.pointerType !== "mouse") return; aim[0] = (e.clientX / innerWidth - 0.5) * -0.035; aim[1] = (e.clientY / innerHeight - 0.5) * 0.02; }, { passive: true });
    // Software GL (no real GPU) or a slow GPU gets one still, low-resolution frame
    // (redrawn only when the theme or accent changes) instead of an animation.
    const ri = gl.getExtension("WEBGL_debug_renderer_info"), rn = ri ? String(gl.getParameter(ri.UNMASKED_RENDERER_WEBGL)) : "";
    if (/swiftshader|llvmpipe|software|basic render/i.test(rn)) { still = true; scale = 0.4; }
    if (/[?&]hq\b/.test(location.search)) { still = true; scale = 1; }   // ?hq: full-resolution still frame, used for screenshots
    let t = performance.now(); size(); gl.finish(); t = performance.now() - t;     // size() draws a frame
    if (!still && t > 14) { scale = 0.45; t = performance.now(); size(); gl.finish(); t = performance.now() - t; if (t > 14) still = true; }
    c.classList.add("is-on"); on = true; start();
    return true;
  }
  function prefs() {
    if (!on) return;
    const m = wpMode() === "sun" ? 1 : 0;
    if (m !== (modeS ? modeS.target : mode.v)) {
      modeS = modeS || spring({ from: mode.v, to: mode.v, k: 60, c: 15, onUpdate: v => { mode.v = Math.min(1, Math.max(0, v)); if (!raf) draw(); } });
      modeS.to(m);
    }
    rmOn() || still ? (stop(), draw()) : start();
  }
  let thumbCache = null;
  function thumbs() {
    if (thumbCache !== null) return thumbCache;
    try {
      const c = document.createElement("canvas"); c.width = 240; c.height = 150;
      const g = c.getContext("webgl", { preserveDrawingBuffer: true, antialias: false }); if (!g) return (thumbCache = false);
      const u = glProgram(g), out = {};
      [["dusk", 0], ["sun", 1]].forEach(([k, m]) => { drawWall(g, u, 240, 150, { time: 14, mode: m }); out[k] = c.toDataURL("image/jpeg", 0.85); });
      g.getExtension("WEBGL_lose_context")?.loseContext();
      return (thumbCache = out);
    } catch { return (thumbCache = false); }
  }
  return { init, prefs, thumbs, get on() { return on; } };
})();
