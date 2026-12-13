"""Inline design/board.src.html → design/board.html (self-contained). Dev helper, not a deploy step."""
import base64, pathlib, io
from PIL import Image
D = pathlib.Path(__file__).resolve().parent.parent / "design"
def webp(png, q=82):
    b = io.BytesIO(); Image.open(png).convert("RGB").save(b, "WEBP", quality=q, method=6)
    return "data:image/webp;base64," + base64.b64encode(b.getvalue()).decode()
font = base64.b64encode((D / "inter-latin-400-700.woff2").read_bytes()).decode()
src = (D / "board.src.html").read_text()
src = (src.replace("/*{{FONT}}*/", '@font-face{font-family:"Inter";font-style:normal;font-weight:400 700;font-display:swap;src:url(data:font/woff2;base64,' + font + ') format("woff2");}')
          .replace("/*{{CSS}}*/", (D / "system.css").read_text())
          .replace("<!--{{ICONS}}-->", (D / "icons.svg").read_text())
          .replace("{{SQUIRCLE}}", (D / "squircle.txt").read_text())
          .replace("/*{{UI}}*/", (D / "ui.js").read_text())
          .replace("{{WP_DUSK}}", webp(D / "wp-dusk.jpg"))
          .replace("{{WP_SUN}}", webp(D / "wp-sun.jpg")))
(D / "board.html").write_text(src)
print("board.html", len(src) // 1024, "KB")
