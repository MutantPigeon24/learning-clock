"""Draws the characters, awake and asleep: python3 make_cast.py RAW [names]"""
import sys
from pathlib import Path

from cast import CAST, SLEEPLESS
from shoot import many

if __name__ == "__main__":
    raw, names = Path(sys.argv[1]), sys.argv[2:] or list(CAST)
    many([(n, CAST[n](a), raw / f"{n}{'-asleep' if a else ''}.png", 600, 600, "0 0 600 600") for n in names for a in ((False,) if n in SLEEPLESS else (False, True))])
