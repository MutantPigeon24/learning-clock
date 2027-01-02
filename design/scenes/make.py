"""Draws the sticker scenes and packs them into scenes/.

python3 design/scenes/make.py RAW [names]   # RAW: a folder outside the repo for the big PNGs
Needs Google Chrome on a Mac and cwebp (brew install webp). Then run npm run stamp.
"""
import sys
from pathlib import Path

from scenes import H, SCENES, W
from pack import webp
from shoot import many

if __name__ == "__main__":
    raw, names = Path(sys.argv[1]), sys.argv[2:] or list(SCENES)
    raw.mkdir(parents=True, exist_ok=True)
    many([(n, SCENES[n](), raw / f"{n}.png", W, H, f"0 0 {W} {H}", 1.5) for n in names])
    for n in names:
        webp(raw / f"{n}.png", Path(__file__).resolve().parents[2] / "scenes" / f"{n}.webp", (1600, 0), None, 84)
