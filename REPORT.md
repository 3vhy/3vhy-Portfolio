# 3vhy.live, Golden Gate edition: final report

**Deliverable:** `dist/index.html` (one self-contained file) plus the optional `dist/og-image.png`.
**Branch:** `golden-gate-redesign`. The old Netlify site files in this repo are untouched.

## Numbers

| | |
|---|---|
| `index.html` size | **229.6 KB** uncompressed (budget 350 KB), about 81 KB gzipped |
| External requests | none (fonts, icons, wallpaper and favicon are all inline) |
| `og-image.png` | 1200×630, 567 KB, optional; the site works without it |

**Lighthouse 12** (local run, Chromium headless, served over plain HTTP with no compression; Cloudflare adds Brotli, so real numbers should be a little better):

| | Performance | Accessibility | Best Practices | SEO |
|---|---|---|---|---|
| Mobile | **95** | **100** | **100** | **100** |
| Desktop | **99** | **100** | **100** | **100** |

Mobile: FCP 1.8 s, LCP 1.9 s, TBT 220 ms, CLS 0. Desktop: FCP 0.4 s, LCP 0.4 s, TBT 10 ms, CLS 0. Mobile was 69 on the first run because the wallpaper animated on the software renderer. The fix is a rule, not a trick: a device with no GPU (or a slow one) now gets a still wallpaper frame.

**axe-core 4** (WCAG 2.0/2.1/2.2 A+AA plus best practices): **0 violations** in 7 states: desktop dark, desktop light, all apps open, Spotlight, mobile home, mobile sheet and Simple View.

**Functional test** (Playwright, 23 checks, all pass): drag, resize, minimize to the Dock and restore, ⌥W close, menu-bar app name, persistence across reload, full keyboard menu navigation, Reset Desktop, Spotlight → Quick Look, Quick Look arrow browsing, search, rank filters with Back, Copy → “Copied!” + clipboard, accent/theme persistence, Dock tooltips, Simple View in and out. No page errors.

**Also checked:** works from `file://`; no-JavaScript fallback (full content via `<noscript>`); `forced-colors`, `prefers-reduced-motion`, `prefers-contrast: more`, Reduce Transparency; phones at 360, 390, 430 and 844×390 landscape.

**Not tested:** Safari/WebKit and Firefox. Only Chromium is installed here. Everything risky is feature-detected: the refraction filter is Chromium-only, there's a CSS wallpaper if WebGL is missing, and storage is wrapped in try/catch. Please open the site once in Safari before you announce it.

## Screenshots

`screenshots/` (2×, 27 files): boot, first load (dark and light), notification, Servers icons and list, Quick Look, Spotlight, Window menu, Experience, Skills, Contact with “Copied!”, Trash → drama.txt, Dock magnification, Settings with purple accent, Simple View, no-JS, forced colors, and mobile home/servers/detail/contact/settings/experience at three widths plus landscape.

## What came from Apple's macOS kit (reference only)

These are measurements, not artwork. Nothing from the kit is in the file: no icons, no SF Symbols, no wallpaper, no Apple logo.
- **Traffic lights:** 14 px, 9 px apart, 19 px from the edge.
- **Toolbar:** 52 px, with **36 px glass capsules** (4 px padding, 28 px buttons, hairline separators).
- **Search:** a capsule field.
- **Sidebar:** 240 px wide; rows 24 px, radius 8; section headers 11 px bold with the kit's 17/8 spacing.
- **Window shadow:** `0 0 1px` rim plus `0 18px 54px` drop. The toolbar uses the kit's dense-tint “scroll edge” look with a hairline instead of a drop shadow.
- **Window radius:** **14 px**. The kit uses 16 px; your brief asked for 12–14 px, “less rounded than Tahoe”.

## How to update your servers list

1. Open `index.html` in any text editor and find `const CONTENT = {` near the top of the `<script>`.
2. Add, remove or edit lines in `servers:`, for example:
   ```js
   { name: "NewServer", role: "Mod", rank: "mod", status: "current" },
   ```
   - `rank` is one of `helper`, `mod`, `srmod`, `admin`, `mgmt` or `owner`.
   - `status` is `"current"` or `"past"`.
   - Optional extras appear in Quick Look and on mobile:
     - `note: "Discontinued"`
     - `ip: "play.example.net"`
     - `link: "https://…"`
     - `players: "2,000+"`
     - `did: ["Ran events", "Trained helpers"]`
   - Mark your own server with `owned: true`.
3. Save and re-upload.

Counts, the rank chart, Spotlight, the Experience timeline, Simple View and the mobile screens all update themselves. `{teams}` in the tagline and About text becomes the staff-team count.

Four things are plain text and need a manual edit if the numbers change:
- the skill blurbs (“Mod and Sr. Mod on six servers”, “Helper on three servers”);
- the `<meta>` description and OG/Twitter descriptions in `<head>` (“13 servers”);
- the JSON-LD (“13 staff teams”);
- the `<noscript>` copy, which only visitors without JavaScript see. Re-run `node tools/build.mjs` from `src/` if you use the source files, or leave it.

## Deploy to Cloudflare Pages (direct upload)

I haven't touched your domain, DNS or any Cloudflare setting.
- **Dashboard:** Workers & Pages → your existing 3vhy.live Pages project → **Create deployment** → drag in the `dist` folder (it holds `index.html` and `og-image.png`) → Save and deploy. Your custom domain keeps pointing at that project.
- **Or the CLI:** `npx wrangler pages deploy ./dist --project-name=<your-pages-project>`.
- **Build settings:** none. There is no build command, and the output folder is the upload itself.

## TODO (things I didn't invent)

- **Optional per-server details:** IP, player counts, links, “what I did” bullets and promotion history are empty. Add them in `CONTENT.servers` if you want them shown.
- **Avatar:** the site uses the gold “3v” monogram. Send an image if you want a real avatar. Keep it under 15 KB as WebP and it goes in base64.
- **`drama.txt`:** I wrote the dirt-hut joke and marked it `EDIT ME`. Replace it with your own or keep it.
- **Notification text:** you never confirmed it; it says “Open to new staff teams. Message me on Discord.”
- **Email:** none. Set `contact.email` to show an Email row.
- **Browser shortcuts:** ⌘W, ⌘M and ⌘\` are often kept by the browser itself, so each also works with ⌥ (listed in Help → Keyboard Shortcuts).

## Source layout (for future edits; nothing here is needed to deploy)

```
src/content.js      CONTENT (same object as in index.html)
src/views.js        templates: windows, apps, Spotlight index, Simple View
src/rt-core.js      storage, preferences, spring physics, WebGL wallpaper
src/rt-desktop.js   menu bar, Dock, window manager, apps, Spotlight, notification, boot
src/rt-mobile.js    iOS home screen, bottom sheets, Simple View switch, init
src/runtime.css     desktop/mobile layout on top of design/system.css (tokens + components)
tools/build.mjs     assembles everything into dist/index.html (node tools/build.mjs)
```
