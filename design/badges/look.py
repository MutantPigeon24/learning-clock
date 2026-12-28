"""A sheet of badges to judge by eye: big, at tile size, and as silhouettes.

    python3 look.py SHEET.png FOLDER name ...
"""
import subprocess
import sys
import tempfile
from pathlib import Path

from bake import CHROME

sheet, folder, names = Path(sys.argv[1]).resolve(), Path(sys.argv[2]).resolve(), sys.argv[3:]
col = max(1, min(4, len(names)))
big = "".join(f'<img src="{(folder / n).as_uri()}.svg" style="width:420px;height:420px">' for n in names)
small = "".join(f'<img src="{(folder / n).as_uri()}.webp" style="width:96px;height:96px">' for n in names)
dark = "".join(f'<i style="display:inline-block;width:130px;height:130px;background:#4b3f86;-webkit-mask:url({(folder / n).as_uri()}.webp) center/contain no-repeat"></i>' for n in names)
rows = -(-len(names) // col)
with tempfile.TemporaryDirectory() as tmp:
    page = Path(tmp) / "look.html"
    page.write_text(f'<!doctype html><meta charset="utf-8"><style>body{{margin:0;width:{col * 420}px;font-size:0}}div{{padding:4px 0}}</style>'
                    f'<div style="background:#cfe9f7">{big}</div><div style="background:#fff">{small}</div><div style="background:#d9d2f2">{dark}</div>', encoding="utf-8")
    subprocess.run([CHROME, "--headless", "--hide-scrollbars", "--allow-file-access-from-files", f"--window-size={max(500, col * 420)},{rows * 420 + 270}",
                    f"--screenshot={sheet}", page.as_uri()], check=True, capture_output=True)
