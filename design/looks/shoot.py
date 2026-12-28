"""Draw svgs and photograph them, transparent, straight to PNG with Chrome."""
import subprocess, tempfile, sys, base64
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import paper  # noqa: F401
from bake import CHROME
from kit import page
FONT = Path(__file__).resolve().parent.parent.parent / "fonts"
def shoot(name, parts, out, w, h, view, scale=1, freeze=True):
    svg = page(parts, name, view)
    with tempfile.TemporaryDirectory() as t:
        f = Path(t) / "a.html"
        face = ""
        b = list(FONT.glob("bangers*.woff2"))
        if b: face = f"@font-face{{font-family:Bangers;src:url(data:font/woff2;base64,{base64.b64encode(b[0].read_bytes()).decode()})}}"
        f.write_text(f'<!doctype html><meta charset=utf-8><style>{face}body{{margin:0;background:transparent}}svg{{display:block;width:{w}px;height:{h}px}}*{{animation:none!important}}</style>{svg}', encoding="utf-8")
        subprocess.run([CHROME, "--headless", "--hide-scrollbars", f"--user-data-dir={t}/u", "--default-background-color=00000000", f"--force-device-scale-factor={scale}", f"--window-size={max(w,500)},{h}", "--virtual-time-budget=3000", f"--screenshot={out}", f.as_uri()], check=True, capture_output=True)
        if w < 500: raise SystemExit("too narrow")
def many(jobs):
    with ThreadPoolExecutor(6) as ex: list(ex.map(lambda j: shoot(*j), jobs))
