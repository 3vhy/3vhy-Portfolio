// Assemble src/ + design/ into ONE self-contained dist/index.html. Dev helper only:
// the output needs no build step and can be edited by hand (CONTENT sits at the top of its script).
import fs from "node:fs"; import vm from "node:vm"; import path from "node:path";
const R = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const rd = f => fs.readFileSync(path.join(R, f), "utf8");
const font = fs.readFileSync(path.join(R, "design/inter-latin-400-700.woff2")).toString("base64");

// icon sprite: unwrap Lucide's nested <svg>, collapse whitespace, add squircle clip + refraction filter
let sprite = rd("design/icons.svg")
  .replace(/<svg class="lucide[^>]*>/g, "").replace(/<svg xmlns="http:\/\/www.w3.org\/2000\/svg"[^>]*display:none[^>]*>/, "")
  .replace(/<\/svg>\s*$/, "").replace(/\s*\n\s*/g, "\n").replace(/> </g, "><").replace(/ \/>/g, "/>");
sprite = `<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">${sprite}
<clipPath id="sq" clipPathUnits="objectBoundingBox"><path d="${rd("design/squircle.txt").trim()}"/></clipPath>
<filter id="refract" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.012 0.018" numOctaves="2" seed="7" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="10" xChannelSelector="R" yChannelSelector="G"/></filter>
</svg>`;

const js = ["src/content.js", "src/views.js", "src/rt-core.js", "src/rt-desktop.js", "src/rt-mobile.js"].map(rd).join("\n")
  .replace("/*{{FRAG}}*/", rd("design/wallpaper.frag").trim());

// Simple View for <noscript>: render with the same template the live page uses
const ctx = {}; vm.createContext(ctx);
vm.runInContext(rd("src/content.js") + rd("src/views.js") + ";globalThis.__out = simpleView({ live: false });", ctx);

const MONO_D = ["M3.7 7.4C4.3 6.1 5.5 5.3 7 5.3c1.9 0 3.3 1.2 3.3 2.9 0 1.7-1.4 3-3.4 3 2.2 0 3.7 1.3 3.7 3.2 0 1.9-1.6 3.3-3.7 3.3-1.6 0-2.9-.8-3.5-2.1", "M13.7 10.4l3.2 7.2 3.2-7.2"];
const fav = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'><defs><linearGradient id='g' x2='0' y2='1'><stop offset='0' stop-color='#F6E7C1'/><stop offset='1' stop-color='#C99236'/></linearGradient></defs><rect width='24' height='24' rx='6.5' fill='url(#g)'/><g fill='none' stroke='#1B1A35' stroke-width='2.3' stroke-linecap='round' stroke-linejoin='round'>${MONO_D.map(d => `<path d='${d}'/>`).join("")}</g></svg>`;
const favicon = "data:image/svg+xml," + fav.replace(/#/g, "%23").replace(/</g, "%3C").replace(/>/g, "%3E");

const jsonld = JSON.stringify({ "@context": "https://schema.org", "@type": "Person", name: "3vhy", url: "https://3vhy.live/",
  description: "Minecraft server staff: Helper, Mod, Sr. Mod, Admin and Owner across 13 staff teams.",
  knowsAbout: ["Minecraft server moderation", "Community management", "Server administration"],
  sameAs: ["https://github.com/3vhy", "https://discord.com/users/629533115496529923"] });

let html = rd("src/index.src.html")
  .replace("/*{{FONT}}*/", `/* Inter (c) The Inter Project Authors, SIL Open Font License 1.1. Latin subset, weights 400–700. */\n@font-face{font-family:"Inter";font-style:normal;font-weight:400 700;font-display:swap;src:url(data:font/woff2;base64,${font}) format("woff2");}`)
  .replace("/*{{CSS}}*/", () => rd("design/system.css") + "\n" + rd("src/runtime.css"))
  .replace("<!--{{SPRITE}}-->", () => sprite)
  .replace("<!--{{NOSCRIPT}}-->", () => ctx.__out)
  .replace("{{FAVICON}}", favicon).replace("{{JSONLD}}", jsonld)
  .replace("/*{{JS}}*/", () => js);
const bytes = Buffer.byteLength(html);
html = html.replace('const FILE_SIZE = "___ KB"', `const FILE_SIZE = "${(Math.round(bytes / 1024) + " KB").padStart(6, "_")}"`);
fs.mkdirSync(path.join(R, "dist"), { recursive: true });
fs.writeFileSync(path.join(R, "dist/index.html"), html);
console.log("dist/index.html", bytes, "bytes", (bytes / 1024).toFixed(1), "KB");
