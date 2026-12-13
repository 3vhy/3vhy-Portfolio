# CONTENT.md: every real piece of content, extracted

**Sources, newest first**

1. **Live site** `https://3vhy.live`, fetched 2026-12-13. This is a single-file Cloudflare Pages deploy whose source is **not in any of your repos**. I saved a byte-for-byte copy to `reference/live-2026-12-13.html` so it isn't lost.
2. **`3vhy/3vhy-Portfolio` repo**, `public/content.json`. This is the older Netlify "turtle beach" version, superseded by the live site.
3. **`3vhy/3vhy` repo**, your GitHub profile README. Its skills list is used only if you confirm it (see Q4).

Where the sources disagree, the live site wins and the older value is noted. Quoted text is kept word for word. Anything not found in any source is marked **TODO** and nothing was invented.

---

## Your decisions (2026-12-13)

1. **"13"**: the site says **13 staff teams**. SoulVanilla stays in the list as the server you *owned*, so there are 14 entries in total.
2. **Dates: "leave that alone"**: no dates and no "years active". The Experience timeline is ordered by rank, Helper → Owner, with no year markers. The `start`/`end` fields stay in CONTENT, empty, in case you ever want them.
3. **Figma: not upgrading.** Phase 1 is done as an in-browser design board instead.
4. **Technical skills + GitHub: yes.** The GitHub languages go in a Technical group, `github.com/3vhy` is linked, and plugin config, Discord bots, tickets and events are included as skills. *Delete any of these in CONTENT that aren't accurate.*
5. **Age: 19.**
6. **Deploy:** you upload the HTML file directly to Cloudflare Pages (no git connection).
7. **Notification text:** you didn't answer, so the default is your existing wording, "Open to new staff teams".

---

## Identity

| Field | Value | Source |
|---|---|---|
| Handle | `3vhy` | live |
| Age | `19` | **Confirmed by you (2026-12-13).** The live site says 16, which was a typo. Shown as "Minecraft staff · 19". |
| Tagline | "Minecraft staff on 13 servers so far, from Helper all the way to Owner." | live |
| Status | "Staffing on 1 server right now" | live (older repo said "Staffing on 3 servers right now") |
| Availability line | "Open to new staff teams" | live, About window |
| Meta description | "3vhy — Minecraft staff on 13 servers so far, from Helper all the way to Owner." | live `<meta name="description">` |
| Title | "3vhy — Minecraft Staff Portfolio" | live `<title>` |
| Theme color | `#1b1a35` | live |
| Avatar | **None.** The live site uses a pixel-art sea-turtle sprite as the "About" app icon, and the older site was turtle-themed. No photo or real avatar exists. | live |

### About text (live, exact, with your age correction 16 → 19)

> I'm **3vhy**, I'm 19 and I've been on staff teams across 13 Minecraft servers, starting out as a Helper and working my way up through Mod, Sr. Mod and Admin.
>
> Right now I moderate at **BreezeVanilla**. I've also owned **SoulVanilla** and helped out at **CrystalRoyale**.

Older repo version, superseded:

> I'm **3vhy**. I've been on staff teams across 14 Minecraft servers, starting out as a Helper and working my way up through Mod, Sr. Mod and Admin.
> Right now I own **SoulVanilla**, moderate at **BreezeVanilla** and help out at **CrystalRoyale**.

---

## Servers: 14 entries in the data (see Q1 about "13")

The live site lists **14 server entries**. It shows "13" because it counts *staff teams* and excludes **SoulVanilla**, which you owned: the code is `teams = SV.filter(s => !s.owned).length`. Order below is the live order.

| # | Server | Role (exact) | Status | Note | IP / link | Players | Dates | What I did |
|---|---|---|---|---|---|---|---|---|
| 1 | BreezeVanilla | Mod | **Current** | | TODO | TODO | TODO | TODO |
| 2 | SoulVanilla | Owner | Past · *owned server* | | TODO | TODO | TODO | TODO |
| 3 | CrystalRoyale | Helper | Past | | TODO | TODO | TODO | TODO |
| 4 | FrostSMP | Sr. Mod | Past | | TODO | TODO | TODO | TODO |
| 5 | BonkMC | Mod | Past | | TODO | TODO | TODO | TODO |
| 6 | VincentVanilla | Helper | Past | | TODO | TODO | TODO | TODO |
| 7 | McDiscover | Admin | Past | | TODO | TODO | TODO | TODO |
| 8 | BerryMC | Mod | Past | | TODO | TODO | TODO | TODO |
| 9 | NightVanilla | Mod | Past | | TODO | TODO | TODO | TODO |
| 10 | MonkeyVanilla | Media Manager & Staff Manager | Past | "Discontinued" | TODO | TODO | TODO | TODO |
| 11 | TurtleSMP | Sr. Mod | Past | | TODO | TODO | TODO | TODO |
| 12 | FrogDupe | Helper | Past | | TODO | TODO | TODO | TODO |
| 13 | StarVanilla | Admin | Past | | TODO | TODO | TODO | TODO |
| 14 | FruitVanilla | Admin | Past | | TODO | TODO | TODO | TODO |

**Promotions within a server:** none recorded. Each server has exactly one role, so I won't draw a per-server "Helper → Mod → Admin" stepper unless you give me the real steps (see TODO list).

**Server logos:** none exist. They'll be generated monograms.

### Rank tally, derived from the table above

| Rank | Count | Servers |
|---|---|---|
| Owner | 1 | SoulVanilla |
| Admin | 3 | McDiscover, StarVanilla, FruitVanilla |
| Sr. Mod | 2 | FrostSMP, TurtleSMP |
| Mod | 4 | BreezeVanilla, BonkMC, BerryMC, NightVanilla |
| Management | 1 | MonkeyVanilla (Media Manager & Staff Manager) |
| Helper | 3 | CrystalRoyale, VincentVanilla, FrogDupe |
| **Total** | **14 roles** | 13 staff teams + 1 owned server |

The live site uses this rank grouping and these rank colors: Owner `#f2a600`, Admin `#ff453a`, Sr. Mod `#bf5af2`, Mod `#0a84ff`, Helper `#30c75a`, Management `#00b3ab`.

### Rank progression (career story)

From the About text: **Helper → Mod → Sr. Mod → Admin**, plus **Owner** (SoulVanilla) and **Management** (MonkeyVanilla). No dates, by your choice: the timeline tells the story in rank order.

---

## Stats (all real, derived from the data)

- **13** staff teams
- **1** active now (BreezeVanilla)
- **14** roles held
- Highest rank: **Owner**
- **3** Admin roles
- Years active / "Uptime": *not shown, by your choice.* "About This Portfolio" shows "Status: Online · Mod at BreezeVanilla" instead.

---

## Skills (live, exact descriptions)

The live site shows "level x of 5" meters. They'll be dropped, as you asked.

| Skill | Description (exact) | Proposed group |
|---|---|---|
| Moderation | "Mod and Sr. Mod on six servers." | Moderation |
| Player support | "Helper on three servers." | Community |
| Administration | "Admin on McDiscover, StarVanilla and FruitVanilla." | Leadership |
| Running a server | "Owned SoulVanilla." | Leadership |
| Staff & media management | "MM & SM at MonkeyVanilla." | Leadership |

The older repo said "Mod and Sr. Mod on seven servers." The live "six" matches the data: 4 Mod + 2 Sr. Mod.

**Technical group:** nothing on the portfolio. Your GitHub profile lists "Python, Java, JavaScript, TypeScript, HTML and CSS, SQL, Git, Bash, C++". **Approved by you.** Plugin config, Discord bot setup, ticket handling and community events were also confirmed with a "yes", worded generically with no server attribution.

---

## Contact

| Method | Value | Source |
|---|---|---|
| Discord username | `3vhy` | live |
| Discord user ID | `629533115496529923` | live |
| Discord profile link | `https://discord.com/users/629533115496529923` | live |
| Contact title | "Want me on your staff team?" | live |
| Contact text | "Send me a message on Discord." | live |
| Older contact text | "Want me on your staff team? Send me a message on Discord." | repo |
| GitHub | `https://github.com/3vhy` (account exists, not linked on the portfolio) | repos. **Q4: link it?** |
| Email | **None found.** No `mailto:` will be added unless you give one. | |
| Other socials | **None found** | |

---

## Other copy worth keeping

- Footer (live, exact): "© 2026 3vhy · Not an official Minecraft product. Not approved by or associated with Mojang or Microsoft. Interface inspired by macOS 27 Golden Gate; not affiliated with Apple."
- Live site idea comment: "VOICE: playful but professional; a desktop you can actually use, not a page about one."
- Live notification and labels: "Message in a bottle" (contact notification title), "Right now" / "Previous servers" (server groups), "Trash is empty." (empty-trash notification).
- **Testimonials: none exist.**

---

## Remaining TODOs (all optional)

1. **Per-server details:** IP or link, player count, 1–3 bullets, and promotions within a server. Quick Look looks complete without them.
2. **Avatar:** the 3vhy monogram is the default. Send an image if you'd like a real one.
3. **Trash → drama.txt joke:** drafted by me and marked in CONTENT. Change it whenever you like.
4. **Check the generic skills** (plugin config, Discord bots, tickets, events) and delete any that aren't true.
