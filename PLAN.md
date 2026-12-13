# PLAN.md: 3vhy Golden Gate portfolio

Status: **built 2026-12-13.** Phases 1–7 are done; see REPORT.md for sizes, scores, screenshots, TODOs and deploy steps. Phase 1 ran as an in-browser design board (option b), then took measurements from Apple's macOS UI kit as reference only.

## 0. What I found

- **The live site** (`3vhy.live`) is a Cloudflare Pages deploy: `server: cloudflare`, and `/index.html` returns a 307 to `/`, which is how Pages handles pretty URLs. It's a single 93 KB `index.html` that already contains a macOS-27-style desktop with 14 servers in a `DATA` object. It also loads Inter from Google Fonts, which the new build drops.
- **Its source is in neither repo.** `3vhy/3vhy-Portfolio` holds the *older* Netlify "turtle beach" site (Netlify Functions + Blobs dashboard, `netlify.toml`, `public/`). `3vhy/3vhy` is your GitHub profile README. So the live site was most likely uploaded straight to Pages through the dashboard or `wrangler`, not from git. I saved a copy at `reference/live-2026-12-13.html`.
- **No `_headers`, `_redirects`, `wrangler.toml` or `og-image.png`** exist live or in either repo.
- **Where I'll work:** branch `golden-gate-redesign` in `3vhy/3vhy-Portfolio`, with the deliverable in `dist/` (`dist/index.html` plus an optional `dist/og-image.png`). The Netlify files stay untouched; I won't delete your dashboard.

## 1. Visual concept

You open a brand-new Mac at golden hour. Behind everything, slow ribbons of champagne, gold and amber light fold across a deep `#1B1A35` dusk, like silk catching the last sun. Over it sits a calm, even Liquid Glass: frosted and lightly tinted, with no rainbow edges, and always tinted enough for text to read. Chrome stays quiet so your record is the loudest thing on screen: one gold accent, consistent 12 px windows, crisp hairlines, a toolbar that floats with its own shadow, and sidebar icons tinted in the accent. Motion is spring-based and short, and depth comes from layered shadows rather than blur. Light mode is the same scene at noon: sunlit champagne ribbons with warm white glass. A recruiter who reads only the first window still gets "3vhy · 13 staff teams · Helper → Owner · message on Discord" within 5 seconds.

**Design decisions, one line each**

- **Window radius: 12 px, everywhere.** It's less round than Tahoe's ~26 px, and one value makes the system feel engineered.
- **Accent: gold `#D4A548`** by default, adjusted to `#9A6A12` on light surfaces so it hits 4.5:1 for text. Gold that fails contrast isn't gold, it's decoration.
- **Rank colors** stay from your live site (Owner amber, Admin red, Sr. Mod purple, Mod blue, Helper green, Management teal), so returning visitors recognize them.
- **Long-reading text never sits on thin glass.** Window bodies are ≥90% opaque tint, and only chrome (toolbar, sidebar, dock, menu bar) is truly translucent.
- **The pixel turtle** from your current sites becomes the About app icon, as a nod to your history. The avatar is a gold 3vhy monogram unless you send a real one.
- **No skill meters, no fake numbers.** Every stat is computed from CONTENT, so it can't drift from the truth.

## 2. Section map of `dist/index.html`

```
<head>
  meta / title / description / theme-color / canonical / OG + Twitter / JSON-LD Person
  favicon (SVG data URI, 3vhy monogram) · apple-touch-icon note
  <style>
    /* TOKENS */          colors (light/dark), type scale, radii, spacing, shadows, accent
    /* BASE */            reset, font stack, @font-face Inter subset (base64 woff2)
    /* GLASS */           .glass recipe, thick/thin, refraction (Chromium), reduced transparency
    /* SIMPLE VIEW */     one-column semantic page (default, no-JS layout)
    /* MENU BAR */  /* DOCK */  /* WINDOWS */  /* APPS */  (about, servers, quicklook,
                          experience, skills, contact, settings, trash, spotlight, notifications, boot)
    /* MOBILE */          home screen, sheets, grouped lists (<768px)
    /* A11Y */            focus rings, reduced motion/transparency, forced-colors, contrast:more
  </style>
<body>
  skip link → Simple View
  <svg> defs: glass refraction filter, icon <symbol> sprite (Lucide, ISC license comment)
  #wallpaper (static CSS gradient, first paint) + <canvas id="shader">
  <main id="simple">  ALL content as semantic HTML: h1, sections, lists, links  </main>
  <div id="desktop" hidden> menu bar, window layer, dock, spotlight, notification host </div>
  <script type="x-shader"> GLSL fragment shader </script>
  <script type="module">
    /* CONTENT DATA */    const CONTENT = { … }   ← the only place you edit
    /* UTIL + SPRING */   tiny spring solver, $ helpers, storage (try/catch)
    /* SHADER */          WebGL1 renderer, palettes, fallbacks
    /* WINDOW MANAGER */  open/close/focus/z-order/drag/resize/min/zoom/persist
    /* MENU BAR */ /* DOCK */ /* SPOTLIGHT */ /* APPS */ /* MOBILE */
    /* INIT */            boot → render simple + desktop → idle: shader, notification
  </script>
```

**Simple View and crawlers.** The semantic `<main id="simple">` ships *in the HTML*, so crawlers, screen readers and no-JS visitors get everything. On load, JS re-renders it from `CONTENT`, so your edits always show, then hides it behind the desktop. I'll include a tiny optional `tools/snapshot.mjs`, which is *not* a build step and not needed to deploy, that refreshes the static copy from `CONTENT` if you want non-JS crawlers to see edits too.

## 3. Windows and apps

| App | Window | Notes |
|---|---|---|
| **About** | 560×460, opens centered on first load | Monogram avatar with gold glow, "3vhy" Large Title, tagline, 4 stat tiles (13 staff teams · Helper → Owner · 1 active now · years active *TODO*), buttons "View Servers" and "Contact Me" |
| **Servers** (Finder) | 900×560, peeks behind About | Edge-to-edge sidebar: Favorites (All Servers 14, Currently Active 1, Owned 1) and Ranks (Owner, Admin, Sr. Mod, Mod, Management, Helper) with tinted icons and counts. Toolbar: back/forward, title, Icons/List segmented control, live search, sort (date, rank, name). Grid of monogram "folders" or a sortable list with zebra rows. Selecting or pressing Space opens **Quick Look**. A **Get Info**-style "Rank Summary" bar chart counts servers per rank. |
| **Quick Look** | Floating panel | Large monogram, role, rank ladder with the held rank lit (other steps shown only if you give real promotions), dates, bullets, link if public, "Current/Past/Discontinued" tag |
| **Experience** | 520×600 | Vertical timeline with accent nodes. Until dates exist, it's grouped by rank chapter (Helper → Mod → Sr. Mod → Admin → Management → Owner) with **no year markers**. Once you add `start`/`end`, it sorts by date and year markers appear automatically. |
| **Skills** | 640×520 | 4 grouped cards: Moderation, Community, Leadership, Technical (Technical hidden until you confirm content). Each card links to the servers that prove it. |
| **Contact** (Mail) | 560×440 | "To: 3vhy", a subject field that only pre-fills the copy, a Discord card with "Copy username" (macOS banner "Copied!"), "Open Discord profile", GitHub if approved. No fake send. |
| **System Settings** | 680×480 | Appearance (Light/Dark/Auto, 9 accent swatches, Reduce transparency, Reduce motion, wallpaper Dusk/Sunlit), About, Reset Desktop |
| **Trash** | 420×320 TextEdit-style | `drama.txt` with a kind joke, editable in `CONTENT.trash` |
| **About This Portfolio** | 300×340 mini | "Model: 3vhy · Servers: 13 · Highest Rank: Owner · Uptime: *TODO*" |
| **Keyboard Shortcuts** | Help sheet | Lists every shortcut |
| **Spotlight** | Centered panel, dims the desktop | Fuzzy search across apps, servers, ranks and actions; groups Top Hit / Apps / Servers / Actions |
| **Notification** | Top-right banner after 4 s | Once per visit, dismissible, opens Contact |
| **Boot** | First visit only, ≤1.4 s | Skippable, skipped under reduced motion, replayed by Restart… |

The menu bar, dock, keyboard shortcuts and window behaviors are built exactly as your brief describes (Phases 2–3).

## 4. Mobile (<768 px)

A separate layout, not a squashed desktop:

- **Home screen:** status bar with live time, a greeting widget ("3vhy · Minecraft Staff · 13 staff teams"), a 4-column squircle icon grid with labels, and a glass dock with About, Servers, Experience and Contact.
- **Sheets:** each app opens as a spring-driven full-height bottom sheet with a grabber. Velocity-based swipe-to-dismiss, and a large title that collapses into a compact nav bar on scroll.
- **Servers on mobile:** an iOS-style inset grouped list by rank. Tapping pushes a detail view with a back button.
- **Fit and touch:** `viewport-fit=cover` with `env(safe-area-inset-*)`, ≥44 px targets, no hover-only actions, and `overflow-x: clip` on the root.
- **Testing:** verified at 360, 390 and 430 px plus landscape.

## 5. Performance strategy

- **First paint uses only HTML and CSS:** the static gradient wallpaper, then the menu bar and About window right after the inline module runs. There are no network requests apart from the document itself.
- **Deferred work:** the shader, the other windows and Spotlight's search index start on `requestIdleCallback`, with a `setTimeout` fallback.
- **Shader cost:**
  - Rendered at 0.5× scale and upscaled with a DPR cap of 1.5, at a 30 fps cap since the motion is slow.
  - Paused on `visibilitychange` and frozen under reduced motion.
  - Falls back to the CSS wallpaper if WebGL is missing, `hardwareConcurrency ≤ 4`, or the first frame takes over 50 ms.
- **Glass budget:** real `backdrop-filter` only on the menu bar, the dock, and the *focused* window's toolbar and sidebar, plus Spotlight or notifications when open. That's ≤6 layers. Unfocused windows switch to the solid tint, which also reads as "inactive", like macOS.
- **Drag and magnify loops** read layout once per gesture and write transforms in `rAF`. `will-change` is added only during gestures.
- **Font:** Inter variable, subset to Latin, wght 400–700, as base64 woff2. Target ≤45 KB raw (~60 KB base64). Apple devices use SF and skip it.
- **Size target:** under 220 KB total, against your 350 KB budget.

## 6. Accessibility strategy

- **Contrast:** AA is checked by script. I'll render the wallpaper alone, find the brightest and darkest pixel under each glass surface, blend the tint over it, and compute contrast for every text style. If a surface fails, its tint opacity goes up.
- **Roles and focus:**
  - Windows are `role="dialog"` with `aria-modal="false"` and `aria-labelledby`.
  - The dock is `role="toolbar"`; menus use `menubar`/`menu`/`menuitem` with roving tabindex and arrow keys.
  - Focus moves into a window when it opens and back to its dock icon when it closes.
  - The accent-colored `:focus-visible` ring has a 2 px offset.
- **System preferences:**
  - `prefers-reduced-motion`: fades only.
  - `prefers-reduced-transparency` and the in-site toggle: solid surfaces.
  - `prefers-contrast: more`: stronger borders and text.
  - `forced-colors`: system colors, with no essential information carried by color alone.
- **Simple View:** a skip link and a monogram menu item lead to it; it's also the no-JS view.
- **Audits:** axe (via `@axe-core/playwright`) and Lighthouse run in CI-style scripts locally.

## 7. Risks and how I'll handle them

1. **Figma access is the big one.**
   - Your Figma account is on a **Starter team with a View seat**. Figma limits MCP tool calls for Starter plans and View/Collab seats to a very small monthly number (single digits).
   - The Figma phase as written (variables, ~20 component sets, 8 screens, screenshot-and-critique loops) needs **hundreds** of calls. View seats also can't edit files in team projects.
   - **Options:**
     - **(a)** Upgrade to a plan/seat with Dev or Full access, and I do Phase 1 in Figma exactly as briefed.
     - **(b) Recommended if you don't want to pay:** I do Phase 1 as an in-browser *design board*. That's a separate HTML page with the Foundations, Components and all 8 Screens built from the same tokens, screenshotted and critiqued with Playwright at each iteration. I'd send you the board and rationale for approval before building the site. With the remaining calls I'd create the Figma file and push the final screens into it as one-off captures, so you still get a Figma file to look at, just not a fully componentized one.
2. **Dates are missing**, so the timeline, "years active" and "Uptime" stay TODO. I won't guess.
3. **Cross-browser testing:** this container has only Chromium for Playwright, and I'm not allowed to install a second Playwright or browser.
   - For WebKit and Firefox, I'll test the fallback paths in Chromium by forcing features off: no `backdrop-filter: url()`, no WebGL, `@supports not`.
   - I'll then ask you to spot-check in real Safari and Firefox. I'll be explicit in the report about what was and wasn't actually run.
4. **Inter subsetting** needs the Inter variable font and `fonttools`, both downloadable from package registries / GitHub. If downloading is blocked, I'll fall back to `system-ui` and tell you.
5. **Lighthouse 90+ Performance on mobile with WebGL:** handled by deferring the shader until idle and keeping first paint CSS-only. If the score still dips, the shader gets disabled on mobile, since the static wallpaper looks nearly identical when small.
6. **Deploy target:**
   - The live Pages project appears to be direct-upload. I need its **project name** to give you the exact `npx wrangler pages deploy ./dist --project-name=…` command.
   - If it's actually git-connected to some repo, tell me which one and I'll give you the exact settings: empty build command, output `dist`.
7. **Apple IP:** no Apple logo, SF Symbols, Apple wallpapers or UI-kit assets ship. The kit is used only for proportions, and your footer disclaimer stays.
8. **13 vs 14:** see Q1.

## 8. Questions before I start

1. **13 vs 14 servers.** Your data has 14 entries; the site says "13" because it excludes SoulVanilla (owned). Keep "13 staff teams + 1 owned server", or should one entry be removed, or should it say 14?
2. **Dates:** start/end (month + year, or just year) for each server, and when you started overall.
3. **Figma:** option (a) upgrade the seat, or (b) the in-browser design board plus a lightweight Figma file?
4. **Technical skills and GitHub.** Can I add a Technical group using the languages from your GitHub profile, and link `github.com/3vhy`? Did you also do plugin config, Discord bots, ticket handling or events on any server?
5. ~~**Age.**~~ **Answered:** keep it and show 19 (16 on the live site was a typo).
6. **Notification:** is "Open to new staff teams · Message me on Discord" OK?
7. **Cloudflare Pages project name**, and is it direct-upload or git-connected?

Optional: per-server IPs, player counts and bullets. Quick Look stays clean without them.
