"""The wrapped present (a box and a lid, two pictures that fit together) and the glitter for rare badges."""
import base64
import json
import re
import subprocess
import tempfile
from pathlib import Path

from bake import CHROME
from kit import Paper, limb, page
from parts import Pose, star

RED, RED_DARK, GOLD, GOLD_DARK, CREAM = "#a35cf0", "#7f3fd0", "#ffd23d", "#efa21f", "#fff6d6"


def box():
    p = Paper(211)
    o = [p.piece("M 116 300 L 484 300 L 470 548 C 380 560 220 560 130 548 Z", RED, 1.2, 70)]
    for x, y, r in ((172, 372, 21), (196, 480, 17), (424, 372, 19), (404, 474, 21), (160, 430, 12), (440, 430, 12)):
        o.append(p.piece(star(x, y, r, 5, .5), CREAM, .3, cut=False))
    o.append(p.piece("M 262 300 L 338 300 L 334 556 L 266 556 Z", GOLD, .7, 70))
    o += [p.mark([(276, 310), (277, 430), (279, 548)], CREAM, 7), p.mark([(326, 310), (324, 430), (322, 548)], GOLD_DARK, 6)]
    o.append(p.flat("M 122 302 L 478 302 L 476 330 C 380 340 220 340 124 330 Z", "#4b2090", .35))
    return o


def lid():
    p = Paper(223)
    o = [p.piece("M 92 224 C 200 212 400 212 508 224 L 502 308 C 400 318 200 318 98 308 Z", "#b574fa", 1.3, 70)]
    o += [p.piece(star(x, y, r, 5, .5), CREAM, .3, cut=False) for x, y, r in ((146, 266, 15), (212, 262, 12), (390, 264, 13), (456, 266, 15))]
    o.append(p.piece("M 260 217 L 340 217 L 338 314 L 262 314 Z", GOLD, .6, 70))
    o.append(p.mark([(275, 224), (276, 266), (277, 308)], CREAM, 7))
    q = Pose(p, 300, 206)
    for way in (-1, 1):
        tail = [(way * a, b) for a, b in ((6, 0), (54, 26), (104, 22), (146, 44))]
        o.append(q.piece(limb(tail, 40, 34), GOLD_DARK, .9))
    from kit import place
    loop = "M 4 2 C 14 -52 66 -118 118 -120 C 158 -118 162 -70 134 -36 C 106 -8 50 10 4 12 Z"
    hole = "M 34 -20 C 50 -56 82 -88 110 -90 C 128 -86 126 -64 110 -46 C 90 -26 60 -18 34 -20 Z"
    for way in (-1, 1):
        o.append(q.piece(place(loop, way=way), GOLD, 1.2, 34))
        o.append(q.piece(place(hole, way=way), GOLD_DARK, .3, 30))
    o.append(q.piece("M -30 -28 C -12 -38 12 -38 30 -28 C 38 -10 36 14 26 24 C 10 32 -10 32 -26 24 C -36 14 -38 -10 -30 -28 Z", "#ffe27a", 1.3, 24))
    return o


SHOTS = """<!doctype html><meta charset="utf-8"><body><script>
const drawings = %s;
(async () => {
  const out = [];
  for (const svg of drawings) {
    const i = new Image();
    i.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
    await i.decode();
    const c = document.createElement("canvas");
    c.width = c.height = 640;
    c.getContext("2d").drawImage(i, 0, 0, 640, 640);
    out.push(c.toDataURL("image/webp", 0.86));
  }
  // Glitter: a tile of tiny stars and dots that repeats without a seam. The same every time.
  let a = 7;
  const random = () => { a = (a * 16807) %% 2147483647; return a / 2147483647; };
  const c = document.createElement("canvas"), g = c.getContext("2d");
  c.width = c.height = 300;
  const colours = ["#ffffff", "#fff3b0", "#ffd9f2", "#d6f1ff"];
  for (let k = 0; k < 95; k++) {
    const x = 14 + random() * 272, y = 14 + random() * 272, r = k %% 5 === 0 ? 6 + random() * 7 : 1.4 + random() * 2.2;
    g.fillStyle = colours[Math.floor(random() * 4)];
    g.globalAlpha = 0.6 + random() * 0.4;
    g.beginPath();
    if (r < 5) g.arc(x, y, r, 0, 7);
    else for (let i = 0; i < 8; i++) { const q = i %% 2 ? r * 0.2 : r, t = i * Math.PI / 4; g.lineTo(x + q * Math.cos(t), y + q * Math.sin(t)); }
    g.fill();
  }
  out.push(c.toDataURL("image/webp", 0.9));
  document.body.textContent = "BAKED" + JSON.stringify(out) + "DONE";
})();
</script>"""

if __name__ == "__main__":
    out = Path(__file__).resolve().parents[2] / "badges"
    drawings = [page(d(), "").replace("<svg ", '<svg width="640" height="640" ', 1) for d in (box, lid)]
    with tempfile.TemporaryDirectory() as tmp:
        f = Path(tmp) / "p.html"
        f.write_text(SHOTS % json.dumps(drawings).replace("</", "<\\/"), encoding="utf-8")
        dom = subprocess.run([CHROME, "--headless", "--virtual-time-budget=60000", "--dump-dom", f.as_uri()], check=True, capture_output=True, text=True).stdout
    shots = json.loads(re.search(r"BAKED(\[.*?\])DONE", dom, re.S)[1])
    for name, shot in zip(("present-box", "present-lid", "glitter"), shots):
        (out / f"{name}.webp").write_bytes(base64.b64decode(shot.split(",")[1]))
        print(name, (out / f"{name}.webp").stat().st_size // 1024, "KB")
