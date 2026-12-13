/* ============================================================
   CONTENT DATA
   Everything the site says lives in this one object. Edit it, save, re-upload.
   Servers: add/remove rows in `servers`. Counts, charts, Spotlight, the timeline,
   Simple View and the mobile screens are all computed from it.
   ============================================================ */
const CONTENT = {
  handle: "3vhy",
  age: 19,
  tagline: "Minecraft staff on {teams} servers so far, from Helper all the way to Owner.",   // {teams} = number of staff teams, counted for you
  availability: "Open to new staff teams",
  about: [
    "I'm **3vhy**, I'm 19 and I've been on staff teams across {teams} Minecraft servers, starting out as a Helper and working my way up through Mod, Sr. Mod and Admin.",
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
