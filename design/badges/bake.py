"""Turn a drawing into a sticker: photograph its layers, and put a white die-cut edge under them.

Live paper textures are worked out again for every animated frame, so each run of still parts and each moving part
(kit.move) becomes one transparent WebP inside the SVG, cropped to what it shows. A moving part carries its own
piece of the white edge, so the edge follows it. Writes OUT/<name>.svg (moving) and OUT/<name>.webp (still).
"""
import base64
import json
import re
import subprocess
import sys
import tempfile
from pathlib import Path

CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
MOVING = re.compile(r'^<g class="mv ([a-z]+)[^>]*>')
SIZE = 640   # the moving picture's layers, sharp at 320 px on a 2x screen
STILL = 360  # the still picture
EDGE = 13    # the white edge, in drawing units (the canvas is 600)

PAGE = """<!doctype html><meta charset="utf-8"><body><script>
const layers = %s, S = %d, STILL = %d, R = %f * S / 600;
const canvas = (s = S) => { const c = document.createElement("canvas"); c.width = c.height = s; return c; };
// The solid parts only (no soft shadows), grown by R and painted white.
function edgeOf(images) {
  const c = canvas(), g = c.getContext("2d", { willReadFrequently: true });
  for (const i of images) g.drawImage(i, 0, 0);
  const d = g.getImageData(0, 0, S, S);
  for (let k = 3; k < d.data.length; k += 4) d.data[k] = Math.max(0, Math.min(255, (d.data[k] - 165) * 4));
  g.putImageData(d, 0, 0);
  const o = canvas(), h = o.getContext("2d");
  for (const r of [R, R * 0.55]) for (let a = 0; a < 64; a++) h.drawImage(c, r * Math.cos(a * Math.PI / 32), r * Math.sin(a * Math.PI / 32));
  h.drawImage(c, 0, 0);
  h.globalCompositeOperation = "source-in";
  h.fillStyle = "#fff";
  h.fillRect(0, 0, S, S);
  return o;
}
function shadowed(edge) {
  const o = canvas(), g = o.getContext("2d");
  g.shadowColor = "rgba(30,14,60,.42)"; g.shadowBlur = 9 * S / 600; g.shadowOffsetY = 4 * S / 600;
  g.drawImage(edge, 0, 0);
  return o;
}
function cropped(c, quality) {
  const d = c.getContext("2d").getImageData(0, 0, S, S).data;
  let x0 = S, y0 = S, x1 = -1, y1 = -1;
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (d[(y * S + x) * 4 + 3] > 2) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  if (x1 < 0) return null;
  const w = x1 - x0 + 1, h = y1 - y0 + 1, o = document.createElement("canvas");
  o.width = w; o.height = h;
  o.getContext("2d").drawImage(c, -x0, -y0);
  return { href: o.toDataURL("image/webp", quality), x: x0, y: y0, w, h, clipped: x0 < 2 || y0 < 2 || x1 > S - 3 || y1 > S - 3 };
}
(async () => {
  const shots = [];
  for (const { svg, how } of layers) {
    const i = new Image();
    i.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
    await i.decode();
    const c = canvas();
    c.getContext("2d", { willReadFrequently: true }).drawImage(i, 0, 0, S, S);
    shots.push({ how, c });
  }
  const still = edgeOf(shots.filter((s) => !s.how).map((s) => s.c));
  const edges = shots.map((s) => (s.how && s.how !== "blink" ? edgeOf([s.c]) : null));
  const all = canvas(), g = all.getContext("2d", { willReadFrequently: true });
  g.drawImage(still, 0, 0);
  for (const e of edges) if (e) g.drawImage(e, 0, 0);
  const whole = shadowed(all), w = whole.getContext("2d");
  for (const s of shots) w.drawImage(s.c, 0, 0);
  const small = canvas(STILL), k = small.getContext("2d");
  k.imageSmoothingQuality = "high";
  k.drawImage(whole, 0, 0, STILL, STILL);
  document.body.textContent = "BAKED" + JSON.stringify({
    base: cropped(shadowed(still), 0.6),
    edges: edges.map((e) => e && cropped(shadowed(e), 0.25)),
    layers: shots.map((s) => cropped(s.c, 0.7)),
    still: small.toDataURL("image/webp", 0.86),
  }) + "DONE";
})().catch((e) => { document.body.textContent = "FAILED " + e; });
</script>"""


def bake(svg: str, name: str, out: Path) -> None:
    head, style, body = re.match(r"(.*?)(<style>.*?</style>)\n(.*)\n</svg>", svg, re.S).groups()
    layers = []  # [opening tag of a moving part or "", its movement, its lines]
    for line in body.split("\n"):
        tag = MOVING.match(line)
        if tag or not layers or layers[-1][0]:
            layers.append([tag[0] if tag else "", tag[1] if tag else "", []])
        layers[-1][2].append(line)
    sized = head.replace("<svg ", f'<svg width="{SIZE}" height="{SIZE}" ', 1)
    data = json.dumps([{"svg": sized + "\n".join(lines) + "</svg>", "how": how} for _, how, lines in layers]).replace("</", "<\\/")
    with tempfile.TemporaryDirectory() as tmp:
        page = Path(tmp) / "layers.html"
        page.write_text(PAGE % (data, SIZE, STILL, EDGE), encoding="utf-8")
        dom = subprocess.run([CHROME, "--headless", "--virtual-time-budget=60000", "--dump-dom", page.as_uri()],
                             check=True, capture_output=True, text=True).stdout
    found = re.search(r"BAKED(\{.*?\})DONE", dom, re.S)
    if not found:
        sys.exit(f"{name}: Chrome returned no pictures. {re.findall('FAILED[^<]*', dom)}")
    shots = json.loads(found[1])
    if any(s and s["clipped"] for s in [shots["base"], *shots["edges"]]):
        print(f"  {name}: touches the edge of the canvas")
    left, top, wide, _ = map(float, re.search(r'viewBox="([^"]+)"', head)[1].split())
    k = wide / SIZE
    image = lambda s: f'<image x="{left + s["x"] * k:.2f}" y="{top + s["y"] * k:.2f}" width="{s["w"] * k:.2f}" height="{s["h"] * k:.2f}" href="{s["href"]}"/>'
    # Only the movements this drawing uses.
    used = {how for _, how, _ in layers if how}
    names = set()
    rules = []
    for line in style.splitlines():
        rule = re.match(r"\.(\w+) \{ animation: (\w+)", line)
        if rule and rule[1] in used:
            names.add(rule[2])
            rules.append(line)
    rules += [line for line in style.splitlines() if (m := re.match(r"@keyframes (\w+)", line)) and m[1] in names]
    rules.append("@media (prefers-reduced-motion: reduce) { * { animation: none !important; } }")
    parts = [re.sub(r"<defs>.*?</defs>", "", head, flags=re.S).strip(), "<style>" + "\n".join(rules) + "</style>", ]
    # The moving parts' edges first, so their shadows never fall on the still edge.
    parts += [tag + image(edge) + "</g>" for (tag, _, _), edge in zip(layers, shots["edges"]) if edge]
    parts.append(image(shots["base"]))
    parts += [tag + image(shot) + ("</g>" if tag else "") for (tag, _, _), shot in zip(layers, shots["layers"]) if shot]
    (out / f"{name}.svg").write_text("\n".join(parts) + "\n</svg>\n", encoding="utf-8")
    (out / f"{name}.webp").write_bytes(base64.b64decode(shots["still"].split(",")[1]))
    print(f"{name}: {len(layers)} layers, {(out / f'{name}.svg').stat().st_size // 1024} KB, still {(out / f'{name}.webp').stat().st_size // 1024} KB")
