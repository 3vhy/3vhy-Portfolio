"""Build the inline SVG <symbol> sprite used by index.html from lucide-static + Phosphor.
Usage: python3 tools/build-icons.py <lucide-static/icons dir> <phosphor assets/regular dir> > design/icons.svg
Not a build step for deploying: run it only if you want to change the icon set."""
import re, sys
LUCIDE = sys.argv[1]; PH = sys.argv[2]
names = ("server user-round route sparkles mail settings trash-2 search chevron-left chevron-right "
         "layout-grid list arrow-up-down crown shield shield-check settings-2 heart-handshake users "
         "star circle-dot folder copy external-link message-circle sun moon monitor command file-text "
         "info rotate-ccw keyboard bell check ticket puzzle bot calendar-heart code eye "
         "sliders-horizontal milestone x minus plus chevron-down chevron-up arrow-left sidebar "
         "maximize-2 power wifi battery-full").split()
out = ['<svg xmlns="http://www.w3.org/2000/svg" style="display:none" aria-hidden="true">',
       '<!-- Icons: Lucide (ISC License, (c) Lucide Icons and Contributors, lucide.dev) -->',
       '<!-- github: Phosphor Icons (MIT License, (c) 2023 Phosphor Icons) -->']
for n in names:
    s = open(f"{LUCIDE}/{n}.svg").read()
    inner = re.search(r'>\s*(.*)\s*</svg>', s, re.S).group(1)
    inner = re.sub(r'\s*/>', '/>', re.sub(r'\s+', ' ', inner)).strip()
    out.append(f'<symbol id="i-{n}" viewBox="0 0 24 24">{inner}</symbol>')
s = open(f"{PH}/github-logo.svg").read()
d = re.search(r'd="([^"]+)"', s).group(1)
out.append(f'<symbol id="i-github" viewBox="0 0 256 256"><path fill="currentColor" stroke="none" d="{d}"/></symbol>')
out.append('</svg>')
print("\n".join(out))
