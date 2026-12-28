"""Trims, shrinks and measures the drawn pictures, and writes what the app needs to know about them.

pack(raw, root) puts the WebPs in looks/ and writes src/look-pictures.js. Needs cwebp (brew install webp).
"""
import json
import struct
import subprocess
import zlib
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

SIZE = .85  # a character's canvas of 600 becomes 510 px: sharp at 225 px and up on a tablet


def alpha_box(png: Path):
    """The box round everything you can see in a picture: left, top, right, bottom. Reads 8-bit RGBA PNGs."""
    data, at, idat, w, h = png.read_bytes(), 8, b"", 0, 0
    while at < len(data):
        n, kind = struct.unpack(">I4s", data[at:at + 8])
        body = data[at + 8:at + 8 + n]
        if kind == b"IHDR":
            w, h, depth, colour = struct.unpack(">IIBB", body[:10])
            assert (depth, colour) == (8, 6), png
        elif kind == b"IDAT":
            idat += body
        at += n + 12
    raw, step, prev = zlib.decompress(idat), w * 4, bytearray(w * 4)
    box = [w, h, 0, 0]
    for y in range(h):
        f, row = raw[y * (step + 1)], bytearray(raw[y * (step + 1) + 1:(y + 1) * (step + 1)])
        for i in range(step) if f else ():
            a, b, c = row[i - 4] if i > 3 else 0, prev[i], prev[i - 4] if i > 3 else 0
            if f == 1: add = a
            elif f == 2: add = b
            elif f == 3: add = (a + b) >> 1
            else:
                q = a + b - c
                pa, pb, pc = abs(q - a), abs(q - b), abs(q - c)
                add = a if pa <= pb and pa <= pc else b if pb <= pc else c
            row[i] = (row[i] + add) & 255
        seen = [x for x, v in enumerate(row[3::4]) if v > 24]
        if seen:
            box = [min(box[0], seen[0]), min(box[1], y), max(box[2], seen[-1] + 1), max(box[3], y + 1)]
        prev = row
    return box


def webp(src: Path, out: Path, size=None, crop=None, q=80):
    out.parent.mkdir(parents=True, exist_ok=True)
    cmd = ["cwebp", "-quiet", "-q", str(q), "-alpha_q", "80", "-m", "6", "-sharp_yuv"]
    if crop: cmd += ["-crop", *map(str, crop)]
    if size: cmd += ["-resize", *map(str, size)]
    subprocess.run([*cmd, str(src), "-o", str(out)], check=True)


def character(job):
    raw, out, name = job
    awake, asleep = raw / f"{name}.png", raw / f"{name}-asleep.png"
    a = alpha_box(awake)
    both = a
    if asleep.exists():
        b = alpha_box(asleep)
        both = [min(a[0], b[0]), min(a[1], b[1]), max(a[2], b[2]), max(a[3], b[3])]
    x, y, w, h = both[0], both[1], both[2] - both[0], both[3] - both[1]
    for png in (awake, asleep):
        if png.exists():
            webp(png, out / f"{png.stem}.webp", (round(w * SIZE), 0), (x, y, w, h))
    # box: the character awake, which is what has to fit; art: the whole picture, from the box's corner (Zs stick out)
    return name, dict(box=[a[2] - a[0], a[3] - a[1]], art=[x - a[0], y - a[1], w, h])


def pack(raw: Path, root: Path, cast, looks, lights):
    out = root / "looks"
    with ProcessPoolExecutor(6) as ex:
        table = dict(ex.map(character, [(raw, out, n) for n in cast]))
        jobs = []
        for look in looks:
            jobs += [(raw / f"ground-{look}.png", out / f"ground-{look}.webp", (1600, 0), None, 74), (raw / f"ring-{look}.png", out / f"ring-{look}.webp", (960, 0), None, 76), (raw / f"card-{look}.png", out / f"card-{look}.webp", (602, 0), None, 82)]
        for name, size in dict(bands=960, cloud=360, sun=300, moon=300, smoke=960, lava=960, branch=1280).items():
            jobs.append((raw / f"{name}.png", out / f"{name}.webp", (size, 0), None, 80))
        jobs += [(raw / f"{n}.png", out / f"{n}.webp", (s, 0), None, 80) for n, s in (("cloud-pink", 360), ("sun-low", 300))]
        list(ex.map(webp, *zip(*jobs)))
    text = ("// Made by design/looks/make.py: don't edit by hand.\n// The size of each character's picture, in drawing units, and the lights that come on at night.\n\n"
            "/**\n * box: the character's width and height, awake. art: where its whole picture goes, from the box's\n * top left corner: [left, top, width, height] (a sleeper's Zs stick out of the box).\n */\n"
            "export const PICTURES = Object.freeze({\n" + "".join(f"  {json.dumps(n)}: {{ box: {json.dumps(v['box'])}, art: {json.dumps(v['art'])} }},\n" for n, v in sorted(table.items())) + "});\n\n"
            "/** Night lights on the ground, in its 1280 x 800 units, in groups that light up one after the other. */\n"
            "export const LIGHTS = Object.freeze({\n" + "".join(f"  {look}: [\n" + "".join(f"    '{g}',\n" for g in groups) + "  ],\n" for look, groups in lights.items()) + "});\n")
    (root / "src/look-pictures.js").write_text(text, encoding="utf-8")
