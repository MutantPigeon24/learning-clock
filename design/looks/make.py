"""Draws the looks' pictures into looks/ and writes src/look-pictures.js.

    python3 make.py RAW            draws everything into the folder RAW, then packs it
    python3 make.py RAW name ...   draws only these again (a character, ground-sky, ring-candy, sun ...)

Needs Google Chrome on a Mac and cwebp (brew install webp). Afterwards run npm run stamp.
"""
import subprocess
import sys
from pathlib import Path

from cast import CAST
from pack import pack
from world import LOOKS, lights

if __name__ == "__main__":
    here = Path(__file__).resolve().parent
    raw, names = Path(sys.argv[1]).resolve(), sys.argv[2:]
    raw.mkdir(parents=True, exist_ok=True)
    people, places = [n for n in names if n in CAST], [n for n in names if n not in CAST]
    if people or not names:
        subprocess.run([sys.executable, str(here / "make_cast.py"), str(raw), *people], check=True)
    if places or not names:
        subprocess.run([sys.executable, str(here / "world.py"), str(raw), *places], check=True)
    pack(raw, here.parent.parent, [*CAST, "signal"], LOOKS, lights())
