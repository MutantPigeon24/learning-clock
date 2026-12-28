"""Finds the paper kit: the looks are cut from the same paper as the badges (../badges)."""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "badges"))
