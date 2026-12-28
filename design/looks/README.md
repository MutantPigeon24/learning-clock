# The looks' pictures

Draws every look's land, clock ring, paper card and characters (awake and asleep), and the sun, moon and clouds. They share the paper kit of the badges in [`../badges/`](../badges/).

```bash
python3 design/looks/make.py RAW               # everything, into the folder RAW (about 18 MB: keep it outside the repo)
python3 design/looks/make.py RAW trex ring-sky # only these again, when RAW has the rest
npm run stamp
```

It needs Google Chrome on a Mac and `cwebp` (`brew install webp`). It writes `looks/*.webp` and `src/look-pictures.js`.

| File | What it holds |
|---|---|
| `cast.py`, `candyland.py` | One function per character, each taking `asleep` |
| `world.py` | Lands, rings, cards, sun, moon, clouds, smoke, lava, and where the night lights are |
| `make_cast.py`, `shoot.py` | Photograph the drawings with a clear background |
| `pack.py` | Trims and shrinks them to WebP, and measures them for the app |

**A new look** needs: colours in `src/colours.js`, a land, ring and card in `world.py`, three or four characters (the main one stands and sleeps), an entry in `CAST`, `LOOK_STYLES` and `MOTIFS` (`src/look-art.js`) and in `SKY`, `PAINT`, `LIGHT` and `LANDS` (`src/scene-art.js`), its files in `sw.js`, and rows in `features/10-looks.feature`. The tests name anything missing.
