"""Small SVG drawing kit: curves cut by hand, paper with a lifted edge, and bristly brush strokes."""
from __future__ import annotations

import math
import random
import re


def sample(d: str, step: float = 6.0) -> list[tuple[float, float]]:
    """Points along a path of absolute M, C and L commands."""
    tokens = re.findall(r"[MCLZ]|-?\d+(?:\.\d+)?", d)
    pts, i, cur, cmd = [], 0, (0.0, 0.0), ""
    while i < len(tokens):
        if tokens[i].isalpha():
            cmd = tokens[i]
            i += 1
            if cmd == "Z":  # cut the closing edge too, or the last corner overshoots into a drip
                steps = int(math.dist(cur, pts[0]) / step)
                pts += [(cur[0] + (pts[0][0] - cur[0]) * s / steps, cur[1] + (pts[0][1] - cur[1]) * s / steps) for s in range(1, steps + 1)]
                continue
        n = 6 if cmd == "C" else 2
        v = [float(t) for t in tokens[i:i + n]]
        i += n
        if cmd == "M":
            cur = (v[0], v[1])
            pts.append(cur)
            cmd = "L"
            continue
        p = [cur] + [(v[k], v[k + 1]) for k in range(0, n, 2)]
        if cmd == "L":
            p = [p[0], p[0], p[1], p[1]]
        length = sum(math.dist(p[k], p[k + 1]) for k in range(3))
        for s in range(1, max(2, int(length / step)) + 1):
            t = s / max(2, int(length / step))
            a, b, c, e = (1 - t) ** 3, 3 * t * (1 - t) ** 2, 3 * t * t * (1 - t), t ** 3
            pts.append((a * p[0][0] + b * p[1][0] + c * p[2][0] + e * p[3][0],
                        a * p[0][1] + b * p[1][1] + c * p[2][1] + e * p[3][1]))
        cur = p[3]
    return pts


def smooth(pts: list[tuple[float, float]], closed: bool = True) -> str:
    """A curve through the points (Catmull-Rom)."""
    n = len(pts)
    at = (lambda k: pts[k % n]) if closed else (lambda k: pts[max(0, min(n - 1, k))])
    out = [f"M{pts[0][0]:.1f} {pts[0][1]:.1f}"]
    for k in range(n if closed else n - 1):
        a, b, c, d = at(k - 1), at(k), at(k + 1), at(k + 2)
        out.append(f"C{b[0] + (c[0] - a[0]) / 6:.1f} {b[1] + (c[1] - a[1]) / 6:.1f} "
                   f"{c[0] - (d[0] - b[0]) / 6:.1f} {c[1] - (d[1] - b[1]) / 6:.1f} {c[0]:.1f} {c[1]:.1f}")
    return "".join(out) + ("Z" if closed else "")


def scissor(d: str, rnd: random.Random, bite: float = 30.0, slip: float = 1.0) -> str:
    """The same shape as scissors leave it: long runs, a small slip where the blades reopen."""
    pts = sample(d, 2.0)
    if math.dist(pts[0], pts[-1]) < 2:
        pts.pop()
    kept, gone, nxt = [pts[0]], 0.0, bite * rnd.uniform(0.5, 1.2)
    for k in range(1, len(pts)):
        gone += math.dist(pts[k - 1], pts[k])
        a, b, c = pts[max(0, k - 4)], pts[k], pts[min(len(pts) - 1, k + 4)]
        turn = abs(math.remainder(math.atan2(c[1] - b[1], c[0] - b[0]) - math.atan2(b[1] - a[1], b[0] - a[0]), math.tau))
        if gone > nxt or (turn > 0.35 and gone > 3):
            kept.append((b[0] + rnd.uniform(-slip, slip), b[1] + rnd.uniform(-slip, slip)))
            gone, nxt = 0.0, bite * rnd.uniform(0.5, 1.2)
    return smooth(kept)


def ellipse(cx, cy, rx, ry, turn=0.0) -> str:
    k, c, s = 0.5523, math.cos(math.radians(turn)), math.sin(math.radians(turn))
    raw = [(0, -1), (k, -1), (1, -k), (1, 0), (1, k), (k, 1), (0, 1), (-k, 1), (-1, k), (-1, 0), (-1, -k), (-k, -1), (0, -1)]
    p = [(cx + x * rx * c - y * ry * s, cy + x * rx * s + y * ry * c) for x, y in raw]
    return f"M {p[0][0]:.2f} {p[0][1]:.2f} " + " ".join(
        "C " + " ".join(f"{x:.2f} {y:.2f}" for x, y in p[k:k + 3]) for k in range(1, 13, 3))


def flip(d: str, about=600) -> str:
    """The same path in a mirror: draw the left wing, flip it for the right. about is twice the mirror line's x."""
    n = iter(range(10 ** 6))
    return " ".join(t if t.isalpha() else (f"{about - float(t):g}" if next(n) % 2 == 0 else t)
                    for t in re.findall(r"[MCLZ]|-?\d+(?:\.\d+)?", d))


def place(d: str, x=0.0, y=0.0, size=1.0, way=1) -> str:
    """A path drawn round 0 0, put at x y. way=-1 makes the other hand, with the light still from the same side."""
    n = iter(range(10 ** 6))
    return " ".join(t if t.isalpha() else f"{x + way * size * float(t):.1f}" if next(n) % 2 == 0 else f"{y + size * float(t):.1f}"
                    for t in re.findall(r"[MCLZ]|-?\d+(?:\.\d+)?", d))


def turned(d: str, cx, cy, angle) -> str:
    """A path turned round a joint: a raised wing is the folded one, turned. The light stays on the same side."""
    c, s = math.cos(math.radians(angle)), math.sin(math.radians(angle))
    n = [float(t) for t in re.findall(r"-?\d+(?:\.\d+)?", d)]
    spots = iter(f"{cx + (x - cx) * c - (y - cy) * s:.1f} {cy + (x - cx) * s + (y - cy) * c:.1f}" for x, y in zip(n[::2], n[1::2]))
    return re.sub(r"-?\d+(?:\.\d+)? -?\d+(?:\.\d+)?", lambda _: next(spots), d)


def ribbon(pts: list[tuple[float, float]], wide: float) -> str:
    """A thin strip, fat in the middle: smiles, steam, closed eyes, feather marks."""
    n = len(pts)
    left, right = [], []
    for k, (x, y) in enumerate(pts):
        a, b = pts[max(0, k - 1)], pts[min(n - 1, k + 1)]
        L = math.dist(a, b) or 1
        w = wide * (0.25 + 0.75 * (1 - abs(2 * k / (n - 1) - 1) ** 2)) / 2
        left.append((x - (b[1] - a[1]) / L * w, y + (b[0] - a[0]) / L * w))
        right.append((x + (b[1] - a[1]) / L * w, y - (b[0] - a[0]) / L * w))
    return smooth(left + right[::-1])


def reach(line: str) -> int:
    """How long a limb is, straightened out. The two of a pair should differ by less than a fifth."""
    pts = sample(line)
    return round(sum(math.dist(a, b) for a, b in zip(pts, pts[1:])))


def limb(line, wide: float, thin: float) -> str:
    """A tapering limb along a centre line (a path, or a list of points): tails, tentacles, trunks."""
    pts = sample(line if isinstance(line, str) else smooth(line, closed=False), 14)
    n, left, right = len(pts), [], []
    for k, (x, y) in enumerate(pts):
        a, b = pts[max(0, k - 1)], pts[min(n - 1, k + 1)]
        L = math.dist(a, b) or 1
        nx, ny, w = -(b[1] - a[1]) / L, (b[0] - a[0]) / L, (wide + (thin - wide) * k / (n - 1)) / 2
        left.append((x + nx * w, y + ny * w))
        right.append((x - nx * w, y - ny * w))
    (ax, ay), (bx, by) = pts[-2], pts[-1]
    L = math.dist(pts[-2], pts[-1]) or 1
    tip = (bx + (bx - ax) / L * thin / 2, by + (by - ay) / L * thin / 2)
    return smooth(left + [tip] + right[::-1])


def spikes(cx, cy, inner, outer, start, end, count, rnd, squash=1.0) -> str:
    """A fringe of points round an arc (degrees, 0 = right, -90 = up), each a little different."""
    at = lambda r, a: f"{cx + r * math.cos(math.radians(a)):.1f} {cy + r * squash * math.sin(math.radians(a)):.1f}"
    step = (end - start) / count
    out = [f"M {at(inner, start)}"]
    for k in range(count):
        a = start + k * step
        tip = a + step * rnd.uniform(0.42, 0.62)
        out.append(f"L {at(outer * rnd.uniform(0.95, 1.04), tip)} L {at(inner * rnd.uniform(0.98, 1.02), a + step)}")
    return " ".join(out) + f" L {at(inner * 0.3, end)} L {at(inner * 0.3, start)} Z"


class Paper:
    """Cuts and layers the pieces of one character."""

    INK = "#20213a"

    def __init__(self, seed: int):
        self.rnd = random.Random(seed)
        self.blink = -(seed * 0.7 % 5.2)  # so a page full of characters doesn't blink as one
        self.seed, self.joins = seed, 0

    def piece(self, d: str, colour: str, lift=1.0, bite=30.0, slip=0.9, cut=True) -> str:
        """One piece of paper. lift is how far it stands off the piece below (0.3 flat, 1.4 proud)."""
        shape = scissor(d, self.rnd, bite, slip) if cut else d
        nums = [float(n) for n in re.findall(r"-?\d+(?:\.\d+)?", shape)]
        mid, top = (min(nums[::2]) + max(nums[::2])) / 2, min(nums[1::2])
        # The shadow hangs from the top edge at a slight turn, so it is loose on one side, never an even band.
        return (f'<g><path d="{shape}" fill="#150e26" fill-rule="evenodd" opacity="{.5 if lift >= 1 else .36}" filter="url(#soft{2 if lift > 1 else 1})" '
                f'transform="translate({2.8 * lift:.1f} {5 * lift:.1f}) rotate({self.rnd.uniform(-1.1, 1.1):.2f} {mid:.0f} {top:.0f})"/>'
                f'<path d="{shape}" fill="{colour}" fill-rule="evenodd" filter="url(#paper)"/>'
                f'<path d="{shape}" fill="none" stroke="#fff" stroke-opacity=".38" stroke-width="1.5" transform="translate(.5 .8)" '
                'style="mix-blend-mode:soft-light"/></g>')

    def join(self, part: str, x, y, r) -> str:
        """Melt a limb's root into the body: its cut end, edge and shadow fade out round the shoulder (x, y).

        Only where the body underneath is the same colour. Over clothes, start the limb behind them instead.
        """
        self.joins += 1
        n = f"{self.seed}-{self.joins}"
        return (f'<g><radialGradient id="fade{n}"><stop offset=".5"/><stop offset="1" stop-opacity="0"/></radialGradient>'
                f'<mask id="join{n}" maskUnits="userSpaceOnUse" x="-300" y="-300" width="1200" height="1200">'
                f'<path d="M -300 -300 L 900 -300 L 900 900 L -300 900 Z" fill="#fff"/>'
                f'<circle cx="{x}" cy="{y}" r="{r}" fill="url(#fade{n})"/></mask><g mask="url(#join{n})">{part}</g></g>')

    def only(self, part: str, region: str) -> str:
        """Just the bit of a part inside region (a path), so one limb can go behind a thing and come round in front."""
        self.joins += 1
        n = f"{self.seed}-{self.joins}"
        return (f'<g><clipPath id="only{n}" clipPathUnits="userSpaceOnUse"><path d="{region}"/></clipPath>'
                f'<g clip-path="url(#only{n})">{part}</g></g>')

    def wrap(self, limb: str, y) -> tuple[str, str]:
        """A limb that goes round something: draw the first bit, then the thing, then the second (everything below y)."""
        # Below y the two overlap, and one shadow fades into the other: a plain cut leaves a line at the edge.
        halves = []
        for first, last, region in ((1, 0, f"M -300 -300 L 900 -300 L 900 {y + 16} L -300 {y + 16} Z"), (0, 1, f"M -300 {y} L 900 {y} L 900 900 L -300 900 Z")):
            self.joins += 1
            n = f"{self.seed}-{self.joins}"
            faded = re.sub(r'<path [^>]*url\(#soft\d\)[^>]*/>', lambda m: f'<g mask="url(#wrap{n})">{m[0]}</g>', limb)
            halves.append(f'<g><linearGradient id="half{n}" gradientUnits="userSpaceOnUse" x1="0" y1="{y}" x2="0" y2="{y + 16}">'
                          f'<stop stop-color="#fff" stop-opacity="{first}"/><stop offset="1" stop-color="#fff" stop-opacity="{last}"/></linearGradient>'
                          f'<mask id="wrap{n}" maskUnits="userSpaceOnUse" x="-300" y="-300" width="1200" height="1200">'
                          f'<path d="M -300 -300 L 900 -300 L 900 900 L -300 900 Z" fill="url(#half{n})"/></mask>{self.only(faded, region)}</g>')
        return halves[0], halves[1]

    def flat(self, d: str, colour: str, opacity=1.0, bite=20.0) -> str:
        """A scrap glued down flat: dots, folds, marks."""
        return f'<path d="{scissor(d, self.rnd, bite, .5)}" fill="{colour}" opacity="{opacity}"/>'

    def mark(self, pts, colour: str, wide=4.0) -> str:
        return f'<path d="{ribbon(pts, wide)}" fill="{colour}"/>'

    def eye(self, x, y, r=1.0, iris="#565a9c") -> str:
        return move("blink", (x, y + 4), f'<path d="{scissor(ellipse(x, y, 18 * r, 24 * r), self.rnd, 22, .5)}" fill="{self.INK}"/>'
                    f'<path d="{scissor(ellipse(x + 1, y + 10 * r, 11.5 * r, 10.5 * r), self.rnd, 14, .4)}" fill="{iris}"/>'
                    f'<path d="{ellipse(x - 5 * r, y - 9 * r, 6.5 * r, 8 * r, -15)}" fill="#fff"/>'
                    f'<path d="{ellipse(x + 6 * r, y + 9 * r, 3 * r, 3.6 * r)}" fill="#fff" opacity=".85"/>', delay=round(self.blink, 2))

    def shut_eye(self, x, y, r=1.0) -> str:
        arc = [(x - 21 * r, y), (x - 12 * r, y + 10 * r), (x, y + 13 * r), (x + 12 * r, y + 10 * r), (x + 21 * r, y)]
        return self.piece(ribbon(arc, 9 * r), self.INK, .3, cut=False)

    def eyes(self, asleep: bool, *spots, r=1.0, iris="#565a9c") -> list[str]:
        return [self.shut_eye(x, y + 2, r) if asleep else self.eye(x, y, r, iris) for x, y in spots]

    def zeds(self, *spots) -> list[str]:
        """Paper Zs drifting up: (x, y, size) each."""
        out = []
        for k, (x, y, s) in enumerate(spots):
            p = lambda a, b: f"{x + a * s:.1f} {y + b * s:.1f}"
            z = (f"M {p(0, 0)} L {p(30, -3)} L {p(31, 5)} L {p(13, 25)} L {p(32, 23)} L {p(33, 32)} L {p(-1, 34)} "
                 f"L {p(-2, 27)} L {p(16, 7)} L {p(1, 9)} Z")
            out.append(move("drift", (x, y), self.piece(z, "#8fa4f0", .7, 60, .4), delay=-k * 1.1))
        return out


def group(parts: list[str], how: str) -> str:
    """Still parts shifted or tilted together, e.g. group(head, "translate(-60 140) rotate(-8 300 300)")."""
    inside = "".join(parts)
    if 'class="mv ' in inside:
        raise ValueError("A moving part inside a group would stop moving. Keep it outside, at its final place.")
    return f'<g transform="{how}">{inside}</g>'


def move(how: str, pivot: tuple[float, float], drawing: str, delay=0.0) -> str:
    """Mark a part as moving (a name from MOVES), turning about pivot. One line per part: bake.py relies on it."""
    late = f";animation-delay:{delay}s" if delay else ""
    return f'<g class="mv {how}" style="transform-origin:{pivot[0]}px {pivot[1]}px{late}">{drawing}</g>'


MOVES = """
.blink { animation: blink 5.2s infinite; }
.drift { animation: drift 3.4s ease-in-out infinite; }
.wave { animation: wave 1.1s ease-in-out infinite; }
.sway { animation: sway 4s ease-in-out infinite; }
.curl { animation: curl 3s ease-in-out infinite; }
.tick { animation: tick 12s steps(12) infinite; }
.tock { animation: tick 12s steps(12) infinite reverse; }
.twinkle { animation: twinkle 2.6s ease-in-out infinite; }
.bob { animation: bob 3.6s ease-in-out infinite; }
.flap { animation: flap 1.5s ease-in-out infinite; }
.flapr { animation: flapr 1.5s ease-in-out infinite; }
.flicker { animation: flicker 1.7s ease-in-out infinite; }
.flutter { animation: flutter 1.6s ease-in-out infinite; }
@keyframes twinkle { 0%, 100% { transform: scale(1); } 50% { transform: scale(.55) rotate(18deg); } }
@keyframes bob { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-9px); } }
@keyframes flap { 0%, 100% { transform: rotate(0deg); } 50% { transform: rotate(9deg); } }
@keyframes flapr { 0%, 100% { transform: rotate(0deg); } 50% { transform: rotate(-9deg); } }
@keyframes flicker { 0%, 100% { transform: scaleY(1) skewX(0deg); } 35% { transform: scaleY(1.05) skewX(2deg); } 70% { transform: scaleY(.96) skewX(-2deg); } }
@keyframes flutter { 0%, 100% { transform: skewY(-4deg); } 50% { transform: skewY(6deg); } }
@keyframes blink { 0%, 94%, 100% { transform: scaleY(1); } 97% { transform: scaleY(.08); } }
@keyframes drift { 0%, 100% { transform: skewX(-3deg); } 50% { transform: translateY(-5px) skewX(5deg); } }
@keyframes wave { 0%, 100% { transform: rotate(-7deg); } 50% { transform: rotate(9deg); } }
@keyframes sway { 0%, 100% { transform: rotate(-1.5deg); } 50% { transform: rotate(2deg); } }
@keyframes curl { 0%, 100% { transform: rotate(-6deg); } 50% { transform: rotate(8deg); } }
@keyframes tick { to { transform: rotate(360deg); } }
@media (prefers-reduced-motion: reduce) { * { animation: none !important; } }
"""

FILTERS = """<filter id="paper" x="-5%" y="-5%" width="110%" height="110%">
<feTurbulence type="fractalNoise" baseFrequency=".035 .05" numOctaves="4" seed="4" result="n"/>
<feDiffuseLighting in="n" surfaceScale="1.5" lighting-color="#fff" result="l"><feDistantLight azimuth="235" elevation="62"/></feDiffuseLighting>
<feComposite in="SourceGraphic" in2="l" operator="arithmetic" k1="1.12" k2="0" k3="0" k4="0" result="t"/>
<feComposite in="t" in2="SourceGraphic" operator="in"/></filter>
<filter id="soft1" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="2.2"/></filter>
<filter id="soft2" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="4"/></filter>"""


def page(parts: list[str], label: str, view="0 0 600 600") -> str:
    """The finished drawing. Textures are live filters here: bake it before putting it on a page."""
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{view}" role="img" aria-label="{label}">\n'
            f"<defs>{FILTERS}</defs>\n<style>{MOVES}</style>\n" + "\n".join(parts) + "\n</svg>\n")
