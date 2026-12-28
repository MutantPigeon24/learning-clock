"""What the badge characters share: a pose (a drawing moved, sized and tilted, eyes and all), faces, arms and sparkles."""
from __future__ import annotations

import math

from kit import Paper, ellipse, limb, move, place, ribbon, smooth, turned

BLUSH, MOUTH, TONGUE = "#ff8fa6", "#8e2f45", "#ff8f9c"


class Pose:
    """Draws round 0 0; puts it at x y, at a size, tilted. Moving parts come out at their final place."""

    def __init__(self, p: Paper, x=300.0, y=300.0, size=1.0, tilt=0.0):
        self.p, self.x, self.y, self.size, self.tilt = p, x, y, size, tilt

    def at(self, x, y) -> tuple[float, float]:
        a = math.radians(self.tilt)
        x, y = x * self.size, y * self.size
        return self.x + x * math.cos(a) - y * math.sin(a), self.y + x * math.sin(a) + y * math.cos(a)

    def path(self, d: str) -> str:
        return turned(place(d, self.x, self.y, self.size), self.x, self.y, self.tilt)

    def piece(self, d, colour, lift=1.0, bite=30.0, **more):
        return self.p.piece(self.path(d), colour, lift, max(8, bite * self.size), **more)

    def flat(self, d, colour, opacity=1.0):
        return self.p.flat(self.path(d), colour, opacity)

    def mark(self, pts, colour, wide=5.0):
        return self.p.mark([self.at(*q) for q in pts], colour, wide * self.size)

    def eyes(self, *spots, r=1.0, iris="#565a9c", asleep=False):
        return self.p.eyes(asleep, *[self.at(*s) for s in spots], r=r * self.size, iris=iris)

    def cheeks(self, dx, y, r=20, colour=BLUSH, x=0):
        return [self.piece(ellipse(x - dx, y, r, r * .66, 8), colour, .3, 18), self.piece(ellipse(x + dx, y, r, r * .66, -8), colour, .3, 18)]

    def smile(self, x, y, w=44, colour=MOUTH, wide=8):
        return [self.mark([(x - w / 2, y), (x - w / 4, y + w * .22), (x, y + w * .3), (x + w / 4, y + w * .22), (x + w / 2, y)], colour, wide)]

    def grin(self, x, y, w=60, h=40):
        a = w / 2
        return [self.piece(f"M {x - a} {y} C {x - a / 2} {y + 7} {x + a / 2} {y + 7} {x + a} {y} C {x + a} {y + h * 1.25} {x - a} {y + h * 1.25} {x - a} {y} Z", MOUTH, .3, 16),
                self.flat(ellipse(x, y + h * .7, w * .25, h * .2), TONGUE)]

    def arm(self, pts, colour, wide=30, thin=26, lift=.9):
        """An arm or a leg along points, shoulder first, with a rounded end."""
        return self.piece(limb(pts, wide, thin), colour, lift)

    def stripes(self, pts_list, colour, wide=6):
        return [self.mark(pts, colour, wide) for pts in pts_list]

    def shine(self, x, y, rx, ry, turn=-30, op=.55):
        return self.flat(ellipse(x, y, rx, ry, turn), "#ffffff", op)


def star(x, y, r, points=5, inner=.48, turn=-90) -> str:
    at = lambda k: (x + (r if k % 2 == 0 else r * inner) * math.cos(math.radians(turn + 180 * k / points)),
                    y + (r if k % 2 == 0 else r * inner) * math.sin(math.radians(turn + 180 * k / points)))
    pts = [at(k) for k in range(points * 2)]
    return "M " + " L ".join(f"{a:.1f} {b:.1f}" for a, b in pts) + " Z"


def heart(x, y, r) -> str:
    return place("M 0 -5 C -4 -13 -14 -13 -15 -3 C -16 6 -6 12 0 18 C 6 12 16 6 15 -3 C 14 -13 4 -13 0 -5 Z", x, y, r / 15)


def twinkles(p: Paper, *spots, colour="#fff3b0", points=4, inner=.36) -> list[str]:
    """Stars that shrink and grow, each in its own time: (x, y, r) each."""
    return [move("twinkle", (x, y), p.piece(star(x, y, r, points, inner), colour, .5, cut=False), delay=round(-.63 * k, 2)) for k, (x, y, r) in enumerate(spots)]


def flower(p: Paper, x, y, r, petal, middle, n=5, turn=10) -> list[str]:
    o = []
    for k in range(n):
        a = math.radians(360 / n * k + turn)
        o.append(p.piece(ellipse(x + r * .58 * math.cos(a), y + r * .58 * math.sin(a), r * .46, r * .34, 360 / n * k + turn), petal, .35, 16))
    return o + [p.piece(ellipse(x, y, r * .3, r * .3), middle, .4, 12)]


def cloud(x, y, w, h) -> str:
    """A flat-bottomed cloud, w wide and h tall, its middle at x and its bottom at y."""
    a, b = w / 2, h
    return (f"M {x - a * .8} {y} C {x - a * 1.06} {y} {x - a * 1.06} {y - b * .52} {x - a * .74} {y - b * .5} "
            f"C {x - a * .74} {y - b * .86} {x - a * .36} {y - b * .96} {x - a * .24} {y - b * .7} "
            f"C {x - a * .16} {y - b * 1.08} {x + a * .24} {y - b * 1.1} {x + a * .3} {y - b * .72} "
            f"C {x + a * .46} {y - b * .96} {x + a * .8} {y - b * .8} {x + a * .74} {y - b * .46} "
            f"C {x + a * 1.06} {y - b * .5} {x + a * 1.06} {y} {x + a * .8} {y} Z")


def swirl(x, y, r0, r1, turns, start=0, n=60) -> list[tuple[float, float]]:
    """Points on a spiral, from r0 out to r1."""
    return [(x + (r0 + (r1 - r0) * k / n) * math.cos(math.radians(start) + math.tau * turns * k / n),
             y + (r0 + (r1 - r0) * k / n) * math.sin(math.radians(start) + math.tau * turns * k / n)) for k in range(n + 1)]


def wedges(x, y, r0, r1, count, twist=50, turn=0) -> list[str]:
    """Every other slice of a swirled sweet: curved wedges between two circles."""
    out = []
    at = lambda r, a: (x + r * math.cos(math.radians(a)), y + r * math.sin(math.radians(a)))
    step = 360 / count
    for k in range(count // 2):
        a = turn + 2 * k * step
        side = lambda b: [at(r0 + (r1 - r0) * t / 8, b + twist * (t / 8) ** 1.2) for t in range(9)]
        rim = [at(r1, a + twist + step * t / 6) for t in range(1, 6)]
        out.append("M " + " L ".join(f"{px:.1f} {py:.1f}" for px, py in side(a) + rim + side(a + step)[::-1]) + " Z")
    return out


def fluff(x, y, r, bumps, rnd, puff=.3) -> str:
    """A woolly ball: a ring of round bumps, each a little different."""
    spots = []
    for k in range(bumps):
        a = math.tau * (k + rnd.uniform(-.12, .12)) / bumps
        spots.append((x + r * math.cos(a), y + r * math.sin(a), a))
    out = f"M {spots[0][0]:.1f} {spots[0][1]:.1f}"
    for k in range(bumps):
        (ax, ay, a), (bx, by, b) = spots[k], spots[(k + 1) % bumps]
        high = r * (1 + puff * rnd.uniform(.85, 1.15))
        out += (f" C {x + high * math.cos(a + .06):.1f} {y + high * math.sin(a + .06):.1f} {x + high * math.cos(b - .06):.1f} {y + high * math.sin(b - .06):.1f} {bx:.1f} {by:.1f}")
    return out + " Z"
