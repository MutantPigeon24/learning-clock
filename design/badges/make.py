"""Draw the badges and bake them into ../../badges.

    python3 make.py              every badge
    python3 make.py daisy lolly  just these
    OUT=/some/folder python3 make.py daisy     somewhere else, to try things
"""
import os
import sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import candy
import seaside
import unicorns
from bake import bake
from kit import page

DRAW = {**candy.DRAW, **unicorns.DRAW, **seaside.DRAW}
VIEW = {**candy.VIEW, **unicorns.VIEW, **seaside.VIEW}  # a bigger canvas for the ones that need the room

if __name__ == "__main__":
    out = Path(os.environ.get("OUT") or Path(__file__).resolve().parents[2] / "badges")
    out.mkdir(parents=True, exist_ok=True)
    names = sys.argv[1:] or list(DRAW)
    with ThreadPoolExecutor(5) as pool:
        list(pool.map(lambda n: bake(page(DRAW[n](), n, VIEW.get(n, "0 0 600 600")), n, out), names))
