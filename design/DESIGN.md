# Design rationale: 3vhy Golden Gate portfolio

- **Figma file:** https://www.figma.com/design/up8MsgKMVF6b9rH7qul0Qo. It holds the 11 board frames as images. Your Starter/View seat can't support a fully componentized file.
- **Live board:** `design/board.html`. Open it in any browser; it's self-contained.
- **Screenshots:** `design/screens/`.

## The idea in one line

Booting a new Mac at golden hour: silk ribbons of gold light over deep dusk, calm glass, and your record as the brightest thing on screen.

## Decisions, one sentence each

**Wallpaper (Gold Ribbons, original):**
- **Shader-first.** Five silk strips whose tilt angle drifts slowly along their length, a light that slides across them over 60 s, atmospheric depth so back ribbons sink into bronze, film grain against banding, and a vignette. It's written straight as the real-time shader (`wallpaper.frag`), so design equals code.
- **Two palettes.** Dusk keeps your `#1B1A35` as the sky. Sunlit is champagne on warm cream. The accent adds only a whisper of tint, in the light.

**Materials:**
- **Opaque window bodies.** Translucent bodies let bright content ghost through (iteration 1 showed it clearly), so window bodies are opaque. Glass is reserved for the menu bar, dock, toolbar, sidebar, Spotlight, notifications and menus.
- **Sidebars are glass.** They blur whatever sits behind the window, like macOS vibrancy, at 82% tint so they stay calm. Unfocused windows drop to solid tints, which also cuts the number of live `backdrop-filter` layers.
- **Contrast was measured, not guessed.** I rendered every glass surface with its text removed, scanned for the worst pixel, and checked the label colors against it. Everything passes AA except one surface, which I fixed: the dark mobile widget went from 52% to 72% tint.

**Shape:**
- **Radii.** One 12 px window radius everywhere. Controls are 6 px, cards 10 px, menus and popovers 14–18 px, and the dock 22 px.
- **True superellipse icons** (n = 5) via `clip-path: url(#sq)`, not `border-radius`.

**Color:**
- **Accent fills tuned for AA.** Blue, purple, pink, red and graphite were deepened slightly so white text on them reaches ≥4.5:1. Each accent also gets a light-mode and dark-mode text variant at ≥4.8:1.
- **Gold buttons use dark ink.** Gold is the default accent, so primary buttons carry dusk ink (7.4:1); white on gold would fail.
- **Rank colors are kept from your live site.** Rank icons in the sidebar use rank colors, not the accent, because the color carries meaning there (Owner amber, Admin red…). Favorites icons follow the accent.
- **Light-mode secondary label is 62%,** not Apple's 50%, so small grey text passes AA.

**Content:**
- **Server logos** are monograms on rank-tinted squircles. Colliding initials resolve automatically: BonkMC/BerryMC become **Bo/Be**, SoulVanilla/StarVanilla become **So/St**.
- **Quick Look shows only the rank you held** on the ladder. No promotions are drawn, because none are recorded.
- **Experience is a career story in chapters,** Helper → Mod → Sr. Mod → Admin → Management → Owner, with no dates, as you asked. Each line is computed from the server list, so it can't drift.
- **About answers "who is this" in 5 seconds:** handle, one-line pitch, the "Open to new staff teams" pill, 4 tiles (13 staff teams · Helper → Owner · 6 ranks held · 1 active now), then the bio and the two actions.
- **Your pixel turtle** from the old sites is the About app icon, and in the notification.
- **The 3v monogram** is a custom stroked mark in the Lucide stroke style. It's the menu-bar logo, avatar, favicon and boot mark.

**Mobile:**
- **iOS home screen:** a greeting widget, Skills, Settings and Trash in the grid, a Rank Summary widget, and the four main apps in the dock.
- **Apps open as sheets.** Servers is an inset grouped list by rank, and tapping a server pushes a detail view.

## Critique log

**Iteration 1** found these problems:
- Window bodies let content ghost through.
- The "3" in the monogram read as "Ʒ".
- BonkMC and BerryMC were both a blue "BM".
- The Servers toolbar truncated its subtitle and didn't span the inspector.
- The "Helper → Owner" tile wrapped.
- Mobile status-bar text and icon labels painted under the wallpaper.
- The mobile dock duplicated the grid.
- The "Auto" thumbnail wasn't split.
- The Contact Discord row was cramped.

**Iteration 2** fixed all of the above, then found two more:
- Sidebars picked up busy colored blobs from windows behind (tint raised to 82%).
- Five accent fills failed AA with white text (fills retuned).

**Iteration 3** added the measured contrast pass and the mobile widget fix.

## Iteration 4: Apple's macOS UI kit, used as a measuring tape

The kit's own license (Apple Design Resources, sections 2A–2C) allows it only for mock-ups of Apple-platform apps. It forbids embedding it, or using it for website content. So nothing from it ships: no icons, symbols, wallpapers or artwork. Only numbers came across:
- 14 px traffic lights, 9 px apart, 19 px inset;
- a 52 px toolbar with 36 px glass capsules and 28 px buttons;
- a capsule search field;
- a 240 px sidebar with 24 px rows, radius 8, and 11 px bold section headers at 17/8;
- the kit's rim plus 18/54 window shadow;
- the "scroll edge" toolbar: a dense tint and a hairline in place of a drop shadow.

The window radius stays at 14 px (the kit has 16) because the brief asks for 12–14.

## Still honest gaps

- **Browsers:** only Chromium is available here. Safari and Firefox fallbacks will be tested by forcing features off in Chromium, plus your own spot-check.
- **The live wallpaper** isn't in these static frames: the static images are single shader frames. Motion, parallax and the accent tint show in the real build.
