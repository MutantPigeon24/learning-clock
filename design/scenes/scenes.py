"""The six scenes for the sticker pictures (1200 x 900): one function each, parts from back to front.

They are cut from the same paper as the badges and the looks. Stickers go on top, so each scene keeps
calm, open places: sky or water above, ground below, and the busy things at the sides.
"""
import math
import random
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "looks"))
import paper  # noqa: F401,E402
from kit import Paper, ellipse, limb, place, smooth, turned  # noqa: E402
from parts import cloud, flower, fluff, heart, star, swirl  # noqa: E402
from world import rr  # noqa: E402

W, H = 1200, 900
WHITE = "#fffdf8"


def sky(top, bottom, p, sheets=(), tint="#ffffff"):
    """A sky that fades from top to bottom, with a few pale torn sheets across it."""
    o = [f'<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset=".02" stop-color="{top}"/><stop offset=".8" stop-color="{bottom}"/></linearGradient></defs>'
         f'<rect width="{W}" height="{H}" fill="url(#sky)"/>']
    return o + [f'<g opacity="{.16 + .02 * k}">{p.piece(land(ys), tint, 1.2, 90)}</g>' for k, ys in enumerate(sheets)]


def land(ys, x0=-60, x1=1260):
    """Everything below a hand-cut line through these heights, left to right."""
    pts = [(x0 + (x1 - x0) * k / (len(ys) - 1), y) for k, y in enumerate(ys)]
    return smooth(pts, closed=False).replace("C", " C ").replace("M", "M ") + f" L {x1} 980 L {x0} 980 Z"


def poly(*pts):
    return "M " + " L ".join(f"{x:.1f} {y:.1f}" for x, y in pts) + " Z"


def sun(p, x, y, r, colour="#ffd43b", ray="#ffb52e"):
    pts = [(x + r * (1.42 if k % 2 == 0 else 1.1) * math.cos(math.pi * k / 11), y + r * (1.42 if k % 2 == 0 else 1.1) * math.sin(math.pi * k / 11)) for k in range(22)]
    return [p.piece(smooth(pts), ray, 1.0, 40), p.piece(ellipse(x, y, r, r), colour, 1.1, 40)]


def clouds(p, *spots, colour="#ffffff"):
    return [p.piece(cloud(x, y, w, w * .42), colour, 1.0, 26) for x, y, w in spots]


def lamp(x, y, r):
    """The soft light round a lit window."""
    n = f"lamp{x:.0f}-{y:.0f}"
    return (f'<radialGradient id="{n}"><stop offset=".2" stop-color="#ffdf7a" stop-opacity=".75"/><stop offset="1" stop-color="#ffdf7a" stop-opacity="0"/></radialGradient>'
            f'<circle cx="{x:.0f}" cy="{y:.0f}" r="{r}" fill="url(#{n})"/>')


def grass(p, x, y, colour, s=1.0):
    return [p.piece(f"M {x - 16 * s} {y} C {x - 18 * s} {y - 14 * s} {x - 22 * s} {y - 22 * s} {x - 28 * s} {y - 30 * s} C {x - 14 * s} {y - 24 * s} {x - 8 * s} {y - 18 * s} {x - 5 * s} {y - 12 * s} "
                    f"C {x - 4 * s} {y - 24 * s} {x} {y - 36 * s} {x + 4 * s} {y - 44 * s} C {x + 8 * s} {y - 30 * s} {x + 8 * s} {y - 20 * s} {x + 8 * s} {y - 12 * s} "
                    f"C {x + 14 * s} {y - 20 * s} {x + 20 * s} {y - 26 * s} {x + 30 * s} {y - 28 * s} C {x + 22 * s} {y - 18 * s} {x + 20 * s} {y - 8 * s} {x + 18 * s} {y} Z", colour, .6, 14)]


# ---------- Beach ----------

def palm(p, foot, top, s=1.0):
    (x0, y0), (x1, y1) = foot, top
    mid = ((x0 + x1) / 2 + 26 * s, (y0 + y1) / 2)
    o = [p.piece(limb([foot, mid, top], 46 * s, 26 * s), "#b07a4c", 1.1)]
    for k in range(1, 9):  # rings round the trunk
        t = k / 9
        x = (1 - t) ** 2 * x0 + 2 * t * (1 - t) * (2 * mid[0] - (x0 + x1) / 2) + t * t * x1
        y = y0 + (y1 - y0) * t
        w = (20 - 8 * t) * s
        o.append(p.mark([(x - w, y - 3), (x, y + 5), (x + w, y - 2)], "#8a5a34", 5 * s))
    leaf = "M 0 0 C 30 -52 110 -70 178 -18 C 184 -12 186 2 180 12 C 160 -4 150 -8 142 -8 L 132 10 L 118 -14 L 100 10 L 88 -18 L 68 6 L 56 -16 L 36 8 Z"
    for a, c, size in ((-158, "#2f8f4e", .95), (-22, "#2f8f4e", 1.0), (172, "#3da45b", .9), (18, "#3da45b", .95), (-118, "#57bb68", .9), (-62, "#57bb68", .92), (-90, "#6fcb78", .7)):
        way = -1 if abs(a) > 90 else 1
        d = place(leaf, x1, y1, size * s, way)
        o.append(p.piece(turned(d, x1, y1, a - 180 if a > 90 else a + 180 if a < -90 else a), c, 1.0, 26))
    o += [p.piece(ellipse(x1 + dx * s, y1 + dy * s, 17 * s, 18 * s), "#7a4b2c", .9, 14) for dx, dy in ((-16, 18), (18, 16), (2, 32))]
    return o


def umbrella(p, x, y, s=1.0):
    """A striped beach umbrella: x y is the middle of its bottom edge."""
    o = [p.piece(limb([(x + 2, y + 210 * s), (x, y), (x - 2, y - 160 * s)], 13 * s, 11 * s), WHITE, .8)]
    edge = [-170, -102, -34, 34, 102, 170]
    for k in range(5):
        a, b = edge[k] * s, edge[k + 1] * s
        o.append(p.piece(f"M {x} {y - 172 * s} C {x + a * .62:.1f} {y - 160 * s:.1f} {x + a * .98:.1f} {y - 84 * s:.1f} {x + a:.1f} {y} "
                         f"C {x + a + (b - a) * .3:.1f} {y - 20 * s:.1f} {x + a + (b - a) * .7:.1f} {y - 20 * s:.1f} {x + b:.1f} {y} "
                         f"C {x + b * .98:.1f} {y - 84 * s:.1f} {x + b * .62:.1f} {y - 160 * s:.1f} {x} {y - 172 * s} Z", "#ff6f61" if k % 2 == 0 else WHITE, .8, 40))
    return o + [p.piece(ellipse(x, y - 174 * s, 11 * s, 11 * s), "#ffd23f", .7, 10)]


def shell(p, x, y, r, colour, turn=0):
    d = "M 0 20 C -10 20 -12 14 -12 8 C -30 2 -30 -22 -16 -26 C -12 -36 12 -36 16 -26 C 30 -22 30 2 12 8 C 12 14 10 20 0 20 Z"
    o = [p.piece(turned(place(d, x, y, r / 28), x, y, turn), colour, .7, 14)]
    t = math.radians(turn)
    for dx in (-10, 0, 10):
        ends = [(dx * .4, 10), (dx, -4), (dx * 1.3, -20)]
        o.append(p.mark([(x + (a * math.cos(t) - b * math.sin(t)) * r / 28, y + (a * math.sin(t) + b * math.cos(t)) * r / 28) for a, b in ends], "#ffffff", 2.6))
    return o


def beach():
    p = Paper(101)
    o = sky("#5bbcf5", "#dff5ff", p, ([150, 110, 150, 100, 140, 90], [290, 250, 300, 240, 280, 250]))
    o += sun(p, 170, 150, 74) + clouds(p, (470, 150, 210), (800, 236, 170))
    o.append(p.piece(land([418, 416, 419, 417, 418, 416]), "#2e9ccc", 1.0, 120))
    # a far island
    o += [p.piece("M 300 424 C 330 372 380 352 430 366 C 470 346 540 372 566 424 Z", "#5fb56a", .9, 40), p.piece("M 286 428 C 340 410 520 410 582 428 C 540 438 330 438 286 428 Z", "#ffe3a3", .5, 40)]
    # a little boat
    o += [p.piece("M 676 424 C 712 434 782 434 820 422 C 812 452 796 464 778 466 L 716 466 C 696 462 682 446 676 424 Z", "#ff6f61", 1.0, 30), p.piece(limb([(746, 426), (746, 366), (746, 304)], 8, 6), "#8a5a34", .7),
          p.piece("M 754 308 C 790 340 812 376 818 410 L 754 412 Z", WHITE, .9, 30), p.piece("M 738 326 C 716 356 702 382 696 408 L 738 411 Z", "#ffd23f", .9, 30)]
    o.append(p.piece(land([462, 454, 466, 456, 468, 458, 464]), "#3fb4dc", 1.0, 50))
    o.append(p.piece(land([520, 508, 524, 510, 526, 512, 522]), "#68cde6", 1.0, 50))
    o.append(p.piece(land([576, 590, 568, 592, 574, 596, 580]), "#a8e6ef", .9, 50))
    o.append(p.piece(land([606, 626, 600, 628, 608, 634, 612]), "#ffffff", .8, 40))
    o.append(p.piece(land([628, 646, 622, 650, 630, 654, 634]), "#ffe6ae", 1.0, 60))
    o.append(p.piece(land([760, 742, 770, 800, 790, 772, 782]), "#f9d48d", 1.0, 60))
    for k in range(40):  # speckled sand
        x, y = p.rnd.uniform(20, 1180), p.rnd.uniform(690, 880)
        o.append(p.flat(ellipse(x, y, 4, 2.6), "#e0b56c", .6))
    # towel under the umbrella
    o += [p.piece(poly((96, 800), (300, 772), (372, 838), (150, 870)), "#4fb3e8", .8, 60)]
    o += [p.piece(poly((96 + 54 * k + 4 * k, 800 - 7.4 * k), (120 + 58 * k, 796.6 - 7.4 * k), (176 + 62 * k, 866 - 9 * k), (150 + 62 * k, 870 - 9 * k)), WHITE, .3, 60) for k in (1, 2)]
    o += umbrella(p, 190, 620, .95)
    o += palm(p, (1106, 850), (1014, 372), 1.15)
    o += shell(p, 560, 800, 24, "#ff9fb4", -16) + shell(p, 852, 846, 20, "#c9a2f2", 20)
    o += [p.piece(turned(star(700, 720, 26, 5, .5), 700, 720, 14), "#ff9d4d", .8, 18)]
    o += grass(p, 1172, 812, "#57bb68", 1.1)
    return o


# ---------- Under the sea ----------

def coral(p, x, y, s, colour, lean=0):
    o = []
    for pts, w in (([(0, 0), (-8, -60), (-52, -104), (-64, -160)], 26), ([(4, -10), (14, -80), (50, -116), (60, -178)], 26), ([(0, 0), (2, -90), (-4, -150), (4, -214)], 30),
                   ([(-34, -84), (-82, -98), (-100, -136)], 18), ([(36, -100), (84, -112), (98, -150)], 18), ([(0, -130), (30, -160), (28, -196)], 16)):
        o.append(p.piece(limb([(x + (a + lean * -b / 200) * s, y + b * s) for a, b in pts], w * s, w * .78 * s), colour, .8, 22))
    return o


def weed(p, x, y, tall, colour, wide=26, way=1):
    pts = [(x + way * 20 * math.sin(k * 1.25), y - tall * k / 6) for k in range(7)]
    o = [p.piece(limb(pts, wide, 8), colour, .9, 24)]
    for k in range(1, 6):
        lx, ly = pts[k]
        side = way if k % 2 else -way
        o.append(p.piece(turned(place("M 0 0 C 10 -18 36 -24 54 -14 C 42 4 18 12 0 0 Z", lx, ly, 1.0 - k * .08, side), lx, ly, -22 * side), colour, .6, 16))
    return o


def bubble(x, y, r):
    return [f'<circle cx="{x}" cy="{y}" r="{r}" fill="#ffffff" opacity=".2"/><circle cx="{x}" cy="{y}" r="{r}" fill="none" stroke="#ffffff" stroke-width="{max(2, r * .12):.1f}" opacity=".7"/>'
            f'<ellipse cx="{x - r * .36:.1f}" cy="{y - r * .4:.1f}" rx="{r * .24:.1f}" ry="{r * .15:.1f}" fill="#ffffff" opacity=".9" transform="rotate(-35 {x - r * .36:.1f} {y - r * .4:.1f})"/>']


def chest(p, x, y, s=1.0):
    """An open treasure chest: x y is the middle of its bottom edge."""
    q = lambda a, b: (x + a * s, y + b * s)
    wood, dark, gold = "#a8683a", "#7a4526", "#ffcf3f"
    o = [p.piece(poly(q(-104, -96), q(-92, -176), q(96, -176), q(108, -96)), dark, 1.0, 50)]
    o.append(p.piece(f"M {q(-92, -172)[0]} {q(-92, -172)[1]} C {q(-90, -226)[0]} {q(-90, -226)[1]} {q(94, -226)[0]} {q(94, -226)[1]} {q(96, -172)[0]} {q(96, -172)[1]} L {q(84, -164)[0]} {q(84, -164)[1]} C {q(70, -196)[0]} {q(70, -196)[1]} {q(-66, -196)[0]} {q(-66, -196)[1]} {q(-80, -164)[0]} {q(-80, -164)[1]} Z", wood, .9, 40))
    o.append(p.piece(f"M {q(-90, -84)[0]} {q(-90, -84)[1]} C {q(-60, -130)[0]} {q(-60, -130)[1]} {q(-20, -124)[0]} {q(-20, -124)[1]} {q(0, -140)[0]} {q(0, -140)[1]} C {q(30, -128)[0]} {q(30, -128)[1]} {q(66, -124)[0]} {q(66, -124)[1]} {q(92, -84)[0]} {q(92, -84)[1]} Z", "#f0b429", .8, 24))
    for a, b in ((-58, -104), (-30, -116), (-4, -128), (26, -116), (54, -106), (-42, -94), (-12, -104), (14, -100), (40, -94), (70, -94), (-70, -92)):
        o.append(p.piece(ellipse(*q(a, b), 15 * s, 13 * s, 10), gold, .5, 12))
    o += [p.piece(ellipse(*q(6, -134), 12 * s, 12 * s), "#ff6f8e", .6, 10), p.piece(ellipse(*q(-36, -126), 9 * s, 9 * s), "#7fe0d0", .6, 10)]
    o.append(p.piece(rr(x - 108 * s, y - 92 * s, 216 * s, 92 * s, 12 * s), wood, 1.1, 60))
    o += [p.mark([q(-100, b), q(0, b + 2), q(100, b)], dark, 4 * s) for b in (-62, -32)]
    for a in (-82, 62):
        o.append(p.piece(rr(x + a * s, y - 96 * s, 22 * s, 98 * s, 5 * s), gold, .6, 50))
    return o + [p.piece(rr(x - 18 * s, y - 84 * s, 36 * s, 40 * s, 9 * s), gold, .8, 30), p.flat(ellipse(*q(0, -68), 6 * s, 6 * s), dark), p.flat(poly(q(-3, -66), q(3, -66), q(5, -52), q(-5, -52)), dark)]


def fish(p, x, y, s, colour, way=1):
    return [p.piece(place("M -34 0 C -22 -22 14 -24 32 -2 C 14 20 -22 20 -34 0 Z M -28 0 L -56 -18 C -50 -6 -50 6 -56 18 Z", x, y, s, way).replace("Z M", "Z M"), colour, .6, 18, cut=False)]


def under_the_sea():
    p = Paper(103)
    o = sky("#7ad9ea", "#115a98", p)
    for k, (ys, c) in enumerate((([96, 74, 100, 70, 98, 72, 94], "#a9ecf3"), ([236, 210, 244, 206, 240, 212, 236], "#57c3e0"), ([390, 366, 400, 362, 396, 370, 388], "#36a5d2"), ([556, 530, 566, 524, 560, 534, 552], "#2386bd"))):
        o.append(f'<g opacity="{(.5, .6, .62, .62)[k]}">{p.piece(land(ys), c, 1.0, 70)}</g>')
    o.append("".join(f'<path d="{poly((a, -10), (b, -10), (d, 760), (c, 760))}" fill="#ffffff" opacity="{op}"/>' for a, b, c, d, op in ((250, 330, 60, 250, .1), (430, 480, 330, 450, .09), (640, 740, 640, 860, .1), (860, 900, 960, 1080, .08))))
    for x, y, s, way in ((520, 300, .5, 1), (580, 326, .42, 1), (548, 352, .46, 1), (620, 290, .4, 1)):
        o += fish(p, x, y, s, "#2f8fc2", way)
    # rocks: a far ridge, then an arch on the left
    o.append(p.piece(land([700, 640, 690, 720, 700, 600, 560]), "#1d6ca6", 1.0, 60))
    o.append(p.piece("M -60 980 L -60 420 C 0 380 70 384 120 420 C 190 410 262 452 280 520 C 320 570 330 660 332 800 L 220 800 C 224 700 214 620 176 580 C 140 556 104 590 92 650 C 82 710 84 760 86 820 L 86 980 Z", "#2a5f96", 1.3, 60))
    o += [p.mark([(20, 470), (54, 456), (92, 462)], "#1f4b7c", 7), p.mark([(212, 500), (240, 522), (254, 556)], "#1f4b7c", 7), p.mark([(274, 640), (290, 690), (292, 730)], "#1f4b7c", 7)]
    o.append(p.piece("M 940 980 C 944 800 980 690 1050 660 C 1110 610 1200 620 1260 590 L 1260 980 Z", "#2a5f96", 1.3, 60))
    o += [p.mark([(1060, 712), (1100, 690), (1144, 690)], "#1f4b7c", 7)]
    o += coral(p, 1090, 800, 1.1, "#ff7f9f", -6)
    o.append(p.piece(land([770, 744, 764, 790, 776, 750, 764]), "#f2d9a0", 1.1, 60))
    o += weed(p, 60, 850, 300, "#2fa36b", 28) + weed(p, 128, 872, 220, "#4fc487", 24, -1)
    o += weed(p, 700, 800, 150, "#2fa36b", 20, -1)
    o += coral(p, 330, 838, .78, "#ff9d4d", 10)
    o += chest(p, 900, 856, .95)
    o += weed(p, 1160, 884, 250, "#4fc487", 26)
    o.append(p.piece(land([858, 846, 866, 872, 862, 872, 862]), "#e4c482", .9, 60))
    o += shell(p, 540, 832, 22, "#ffb3c7", 12) + [p.piece(turned(star(640, 866, 22, 5, .5), 640, 866, -10), "#ff8f6b", .7, 16)]
    o += [p.piece(ellipse(x, y, r, r * .7), c, .6, 16) for x, y, r, c in ((226, 866, 24, "#9fb4c8"), (262, 878, 16, "#c1d0dd"), (770, 872, 16, "#9fb4c8"))]
    for x, y, r in ((420, 190, 22), (452, 142, 12), (396, 130, 9), (1010, 250, 26), (1048, 190, 14), (1022, 148, 9), (790, 470, 12), (812, 430, 8), (210, 330, 15), (236, 286, 9)):
        o += bubble(x, y, r)
    return o


# ---------- Sweet town ----------

CHOC, ICING = "#7a4426", "#fff8ef"


def lolly(p, x, y, r, colour, tall=120):
    o = [p.piece(limb([(x, y), (x, y - tall)], 15, 13), ICING, .9), p.piece(ellipse(x, y - tall - r * .7, r, r), colour, 1.1, 24)]
    return o + [p.mark(swirl(x, y - tall - r * .7, r * .1, r * .78, 2.2), ICING, r * .17)]


def drips(x0, x1, y, deep, n, rnd):
    """Icing along an edge: flat on top at y - 26, with round drips below."""
    w = (x1 - x0) / n
    d = f"M {x0} {y - 26} L {x1} {y - 26} L {x1} {y}"
    for k in range(n):
        a = x1 - w * k
        h = deep * rnd.uniform(.5, 1.0)
        d += f" C {a - w * .06:.1f} {y + h * 1.3:.1f} {a - w * .72:.1f} {y + h * 1.3:.1f} {a - w * .76:.1f} {y + 2:.1f} C {a - w * .82:.1f} {y - 6:.1f} {a - w * .94:.1f} {y - 6:.1f} {a - w:.1f} {y:.1f}"
    return d + " Z"


def window(p, x, y, w, h, colour="#8fdcf0"):
    return [p.piece(rr(x - w / 2 - 7, y - h / 2 - 7, w + 14, h + 14, 12), ICING, .6, 30), p.piece(rr(x - w / 2, y - h / 2, w, h, 8), colour, .3, 30),
            p.mark([(x - w / 2, y), (x, y + 1), (x + w / 2, y)], ICING, 6), p.mark([(x, y - h / 2), (x + 1, y), (x, y + h / 2)], ICING, 6)]


def door(p, x, y, w, h, colour):
    return [p.piece(f"M {x - w / 2 - 8} {y} L {x - w / 2 - 8} {y - h * .6} C {x - w / 2 - 8} {y - h - 14} {x + w / 2 + 8} {y - h - 14} {x + w / 2 + 8} {y - h * .6} L {x + w / 2 + 8} {y} Z", ICING, .6, 40),
            p.piece(f"M {x - w / 2} {y} L {x - w / 2} {y - h * .58} C {x - w / 2} {y - h - 3} {x + w / 2} {y - h - 3} {x + w / 2} {y - h * .58} L {x + w / 2} {y} Z", colour, .5, 40),
            p.piece(ellipse(x + w * .26, y - h * .42, 6, 6), "#ffd23f", .5, 8)]


def sweet_town():
    p = Paper(105)
    o = sky("#8fd8f0", "#ffe3ef", p, ([150, 110, 150, 104, 140, 100], [300, 260, 306, 250, 290, 260]))
    o += clouds(p, (300, 130, 220), (690, 190, 180), (1040, 120, 200), colour="#ffe9f3")
    # ice-cream hills with sauce
    for x, top, w, col, sauce in ((560, 330, 190, "#c9efe0", CHOC), (830, 300, 210, "#fff0cf", "#ff7db1"), (330, 372, 170, "#ffc4da", CHOC)):
        o.append(p.piece(f"M {x - w} 720 C {x - w * .86:.0f} 590 {x - w * .5:.0f} {top + 24} {x - 20} {top} C {x} {top - 14} {x + 18} {top - 12} {x + 28} {top + 5} C {x + w * .56:.0f} {top + 34} {x + w * .9:.0f} 590 {x + w} 720 Z", col, 1.1, 50))
        k = w / 130
        o.append(p.piece(place("M -15 3 C 0 -10 12 -9 21 4 C 44 22 60 52 70 88 C 68 104 54 98 50 80 C 42 66 34 84 32 112 C 28 128 14 124 12 104 C 8 76 -4 72 -10 90 C -16 106 -28 102 -30 86 C -36 66 -46 82 -54 92 C -66 92 -64 72 -56 54 C -46 28 -32 12 -15 3 Z", x, top, k), sauce, .6, 26))
        o += [p.mark([(x + 4, top - 30), (x + 10, top - 50), (x + 24, top - 60)], "#4f9a4a", 6), p.piece(ellipse(x + 3, top - 18, 21, 20), "#ee3550", .9, 14)]
    o.append(p.piece(land([640, 610, 622, 640, 612, 600, 616]), "#a6e3c4", 1.1, 60))
    o += lolly(p, 452, 690, 40, "#ffd23f", 86) + lolly(p, 742, 690, 44, "#b98bff", 96)
    # left: a gingerbread house
    o.append(p.piece(poly((70, 470), (312, 466), (316, 742), (66, 742)), "#c98346", 1.2, 80))
    o += window(p, 140, 566, 60, 64) + door(p, 242, 742, 78, 134, "#ff7db1")
    o.append(p.piece(poly((26, 490), (188, 300), (354, 484), (322, 512), (188, 366), (58, 516)), ICING, 1.2, 60))
    o.append(p.piece(poly((74, 480), (188, 352), (306, 476)), "#c98346", .4, 60))
    o += [p.piece(heart(190, 430, 24), "#ee3550", .6, 12)]
    for k, c in enumerate(("#ff7db1", "#5fd0b4", "#ffd23f", "#7ab8ff", "#ff7db1", "#5fd0b4", "#ffd23f")):
        t = abs(k - 3) / 3
        o.append(p.piece(ellipse(188 + (k - 3) * 49, 330 + t * 164, 15, 15), c, .7, 12))
    # right: a cupcake house
    o.append(p.piece(poly((900, 548), (1150, 548), (1122, 752), (930, 752)), "#ff9cc4", 1.2, 80))
    o += [p.piece(poly((916 + 52 * k, 548), (938 + 52 * k, 548), (942 + 41 * k, 752), (926 + 41 * k, 752)), "#ff7db1", .3, 60) for k in range(5)]
    o.append(p.piece("M 872 566 C 850 500 900 470 930 476 C 926 420 980 396 1008 408 C 1016 350 1078 350 1082 410 C 1122 400 1160 440 1140 482 C 1186 486 1200 540 1172 568 C 1130 590 920 592 872 566 Z", ICING, 1.3, 40))
    o += [p.mark([(916, 492), (990, 510), (1120, 488)], "#f1d9e4", 9), p.mark([(976, 424), (1030, 438), (1090, 420)], "#f1d9e4", 8)]
    o += [p.piece(ellipse(1044, 352, 30, 29), "#ee3550", 1.0, 16), p.flat(ellipse(1034, 342, 8, 6, -30), "#ffffff", .7), p.mark([(1046, 326), (1054, 300), (1074, 288)], "#4f9a4a", 7)]
    for x, y, a, c in ((916, 530, 20, "#7ab8ff"), (972, 540, -40, "#ffd23f"), (1030, 522, 60, "#5fd0b4"), (1088, 540, 10, "#b98bff"), (1140, 522, -30, "#ff9a4d"), (958, 458, 50, "#ff7db1"), (1020, 466, -10, "#7ab8ff"), (1086, 454, 40, "#5fd0b4")):
        t = math.radians(a)
        o.append(p.piece(limb([(x - 11 * math.cos(t), y - 11 * math.sin(t)), (x, y), (x + 11 * math.cos(t), y + 11 * math.sin(t))], 9, 9), c, .4, 12))
    o += door(p, 1024, 752, 74, 126, CHOC)
    # the ground, with a biscuit path
    o.append(p.piece(land([736, 728, 742, 752, 742, 736, 744]), "#ffd0e2", 1.1, 60))
    o += [p.piece(ellipse(x, y, r, r * .48, t), "#e0a25c", .8, 22) for x, y, r, t in ((300, 778, 40, 4), (400, 806, 46, -3), (516, 826, 50, 3), (644, 830, 50, -4), (770, 818, 48, 2), (884, 796, 44, -3), (980, 776, 36, 2))]
    o += [p.flat(ellipse(x + dx, y + dy, 5, 3.4), CHOC, .8) for x, y in ((300, 778), (400, 806), (516, 826), (644, 830), (770, 818), (884, 796)) for dx, dy in ((-16, -3), (4, 6), (16, -6))]
    for k in range(34):
        x, y, t = 24 + k * 35, 872 + 13 * math.sin(k * 2.3), k * 1.9
        o.append(p.piece(limb([(x - 9 * math.cos(t), y - 9 * math.sin(t)), (x, y), (x + 9 * math.cos(t), y + 9 * math.sin(t))], 7, 7), ("#ff7db1", "#5fd0b4", "#ffb020", "#7ab8ff", "#b98bff")[k % 5], .3, 10))
    return o + lolly(p, 1150, 860, 46, "#5fd0b4", 110) + lolly(p, 46, 866, 40, "#7ab8ff", 100)


# ---------- Unicorn meadow ----------

RAINBOW = ("#ff8fb0", "#ffb37a", "#ffe07a", "#9fe3a6", "#8ecbff", "#c3a6ff")


def castle(p, x, y, s=1.0):
    wall, roof = "#fdf1ff", "#b48cf2"
    o = []
    for dx, w, h in ((-74, 46, 120), (74, 46, 120), (-34, 50, 160), (36, 50, 150)):
        o.append(p.piece(poly((x + (dx - w / 2) * s, y), (x + (dx - w / 2) * s, y - h * s), (x + (dx + w / 2) * s, y - h * s), (x + (dx + w / 2) * s, y)), wall, .9, 50))
        o.append(p.piece(poly((x + (dx - w / 2 - 9) * s, y - (h - 2) * s), (x + dx * s, y - (h + 66) * s), (x + (dx + w / 2 + 9) * s, y - (h - 2) * s)), roof, .9, 50))
        o.append(p.flat(ellipse(x + dx * s, y - (h - 32) * s, 7 * s, 11 * s), "#8f6fd6"))
    o.append(p.piece(poly((x - 58 * s, y), (x - 58 * s, y - 84 * s), (x + 58 * s, y - 84 * s), (x + 58 * s, y)), "#f6e3ff", .9, 50))
    o.append(p.piece(f"M {x - 20 * s} {y} L {x - 20 * s} {y - 32 * s} C {x - 20 * s} {y - 60 * s} {x + 20 * s} {y - 60 * s} {x + 20 * s} {y - 32 * s} L {x + 20 * s} {y} Z", "#ff9fc4", .5, 30))
    for dx, h in ((-34, 226), (36, 216)):
        o.append(p.piece(poly((x + dx * s, y - (h + 24) * s), (x + (dx + 30) * s, y - (h + 14) * s), (x + dx * s, y - (h + 2) * s)), "#ff8fb0", .5, 30))
        o.append(p.mark([(x + dx * s, y - (h - 2) * s), (x + dx * s, y - (h + 12) * s), (x + dx * s, y - (h + 26) * s)], "#8f6fd6", 4))
    return o


def unicorn_meadow():
    p = Paper(107)
    o = sky("#a9c6ff", "#ffe2f3", p, ([150, 110, 154, 104, 140, 100], [300, 258, 306, 250, 292, 258]))
    for k, c in enumerate(RAINBOW):
        r = 430 - 30 * k
        o.append(p.piece(f"M {600 - r} 660 C {600 - r} {660 - r * 1.33:.0f} {600 + r} {660 - r * 1.33:.0f} {600 + r} 660 L {600 + r - 32} 660 C {600 + r - 32} {660 - (r - 32) * 1.33:.0f} {600 - r + 32} {660 - (r - 32) * 1.33:.0f} {600 - r + 32} 660 Z", c, .6, 90))
    o += clouds(p, (120, 180, 190), (1080, 160, 200))
    o.append(p.piece(land([610, 560, 590, 640, 600, 540, 560]), "#c9f0d4", 1.0, 60))
    o += castle(p, 1030, 572, .95)
    o += clouds(p, (236, 606, 260), (930, 622, 210))
    o.append(p.piece(land([664, 640, 656, 690, 668, 640, 650]), "#a5e0ae", 1.1, 60))
    # a blossom tree on the left
    o += [p.piece(limb([(128, 800), (120, 690), (134, 560)], 52, 32), "#a8744e", 1.0), p.piece(limb([(128, 660), (178, 610), (206, 560)], 24, 14), "#a8744e", .8)]
    for dx, dy, r, c in ((-76, -270, 76, "#ffb0d2"), (92, -274, 80, "#ff9ac4"), (4, -338, 92, "#ffc8e0"), (8, -250, 74, "#ffb0d2")):
        o.append(p.piece(fluff(124 + dx, 800 + dy, r, 9, p.rnd, .26), c, 1.1, 30))
    for k in range(10):
        a, r = k * 2.4, 26 + 11 * k
        o += flower(p, 130 + r * math.cos(a), 506 + r * .68 * math.sin(a), 17, "#ffffff" if k % 2 else "#ff7fb0", "#ffc23f", 5)
    # a pond
    o += [p.piece("M 660 742 C 720 704 900 700 986 734 C 1030 764 980 800 880 806 C 760 814 630 794 660 742 Z", "#f4fbff", .7, 50), p.piece("M 682 744 C 740 714 890 712 964 740 C 996 764 952 790 872 794 C 764 800 656 784 682 744 Z", "#8fd3f5", .5, 50)]
    o += [p.mark([(740, 744), (790, 750), (840, 744)], "#ffffff", 5), p.mark([(850, 768), (890, 773), (930, 767)], "#ffffff", 5)]
    o.append(p.piece(land([820, 796, 806, 836, 838, 826, 812]), "#7fce8e", 1.1, 60))
    for x, y, r, c in ((60, 846, 24, "#ffffff"), (236, 850, 26, "#ffd0e6"), (330, 872, 20, "#fff2a8"), (470, 868, 22, "#ffffff"), (1000, 862, 24, "#ffd0e6"), (1080, 846, 26, "#ffffff"), (1160, 868, 22, "#fff2a8"), (860, 880, 18, "#d9c4ff"), (150, 878, 18, "#d9c4ff")):
        o += grass(p, x + 26, y + 16, "#5fb673", .7) + flower(p, x, y, r, c, "#ffb52e", 6)
    for x, y, r, c in ((400, 130, 15, "#fff3b8"), (600, 90, 20, "#fff3b8"), (800, 126, 14, "#fff3b8"), (290, 300, 12, "#ffffff"), (920, 300, 12, "#ffffff")):
        o.append(p.piece(star(x, y, r, 4, .4), c, .5, cut=False))
    return o


# ---------- Night sky ----------

def night_sky():
    p = Paper(109)
    o = sky("#0c1140", "#4a4aa8", p, ([190, 150, 196, 140, 184, 144], [360, 318, 370, 310, 354, 316], [520, 486, 530, 480, 520, 488]), "#8f9bff")
    rnd = random.Random(12)
    for k in range(46):
        x, y = (k * 173) % 1180 + 12, 24 + rnd.uniform(0, 560)
        if math.hypot(x - 230, y - 200) < 170 or math.hypot(x - 940, y - 220) < 130:
            continue
        r = rnd.uniform(5, 13)
        o.append(p.piece(star(x, y, r, 5 if r > 9 else 4, .44, rnd.uniform(-110, -70)), "#fff3b8", .5, cut=False))
    # the moon, whole and round, with its own glow
    o.append('<radialGradient id="glow"><stop offset=".45" stop-color="#a99cff" stop-opacity=".6"/><stop offset="1" stop-color="#a99cff" stop-opacity="0"/></radialGradient><circle cx="230" cy="200" r="230" fill="url(#glow)"/>')
    o.append(p.piece(ellipse(230, 200, 118, 118), "#fff1c4", 1.2, 50))
    o += [p.flat(ellipse(x, y, r, r * .86), "#e6d08c", .75) for x, y, r in ((190, 168, 24), (262, 226, 30), (200, 250, 15), (274, 152, 13), (238, 190, 9))]
    # a planet with a ring, the ring behind and then in front
    ring = lambda a, b: f"M {940 - a} 220 C {940 - a} {220 - b * 1.33:.0f} {940 + a} {220 - b * 1.33:.0f} {940 + a} 220 C {940 + a} {220 + b * 1.33:.0f} {940 - a} {220 + b * 1.33:.0f} {940 - a} 220 Z"
    hoop = turned(ring(136, 34) + " " + ring(106, 20), 940, 220, -16)
    o.append(p.piece(hoop, "#ffc86b", .8, cut=False))
    o.append(p.piece(ellipse(940, 220, 74, 74), "#ff8fb0", 1.1, 40))
    o += [p.only(p.mark([(868, 232), (940, 224), (1012, 196)], "#ffb3c9", 16) + p.mark([(874, 262), (946, 256), (1012, 228)], "#e86f97", 12), ellipse(940, 220, 72, 72))]
    o.append(p.only(p.piece(hoop, "#ffc86b", .8, cut=False), turned("M 780 220 L 1100 220 L 1100 330 L 780 330 Z", 940, 220, -16)))
    # a shooting star
    o += ['<path d="M 470 236 L 636 158 L 646 176 L 476 244 Z" fill="#a9a4f5" opacity=".75"/>', p.piece(star(648, 164, 26, 5, .48), "#fff3b8", .8, cut=False)]
    o += clouds(p, (560, 470, 300), (1090, 440, 240), (90, 520, 260), colour="#7f86d8")
    o.append(p.piece(land([700, 640, 660, 700, 650, 610, 640]), "#3a3f8c", 1.1, 60))
    o.append(p.piece(land([742, 720, 700, 730, 752, 716, 690]), "#2c3174", 1.1, 60))
    # a sleepy village
    for x, y, w, h, wall, roof in ((700, 760, 92, 74, "#6a6fc0", "#ff8f7a"), (812, 766, 78, 94, "#7d83d4", "#4fb3c8"), (914, 758, 100, 70, "#6a6fc0", "#c58cf0"), (596, 752, 76, 64, "#7d83d4", "#c58cf0")):
        o += [p.piece(poly((x - w / 2, y + 80), (x - w / 2, y - h), (x + w / 2, y - h), (x + w / 2, y + 80)), wall, 1.0, 60), p.piece(poly((x - w / 2 - 16, y - h + 4), (x, y - h - 56), (x + w / 2 + 16, y - h + 4)), roof, 1.0, 50)]
        for dx in (-w * .22, w * .22):
            o.append(lamp(x + dx, y - h * .56, 34))
            o.append(p.piece(rr(x + dx - 10, y - h * .56 - 12, 20, 24, 5), "#ffe58a", .3, 30))
    for x, y, s in ((120, 800, 1.2), (210, 812, .9), (1096, 790, 1.15), (1176, 800, .9)):  # fir trees
        o.append(p.piece(limb([(x, y + 20), (x, y - 20)], 18 * s, 16 * s), "#4a3a6a", .7))
        o += [p.piece(f"M {x - w * s} {y - b * s} C {x - w * .4 * s} {y - (b + 20) * s} {x - 10 * s} {y - (b + 50) * s} {x} {y - (b + 84) * s} C {x + 10 * s} {y - (b + 50) * s} {x + w * .4 * s} {y - (b + 20) * s} {x + w * s} {y - b * s} C {x + w * .4 * s} {y - (b - 12) * s} {x - w * .4 * s} {y - (b - 12) * s} {x - w * s} {y - b * s} Z", c, .9, 40) for w, b, c in ((62, 0, "#2c6a78"), (50, 44, "#357d8a"), (36, 90, "#3f909c"))]
    o.append(p.piece(land([806, 790, 800, 812, 804, 792, 802]), "#454ba0", 1.1, 60))
    o += grass(p, 330, 838, "#6a72cc") + grass(p, 540, 862, "#6a72cc", .8) + grass(p, 900, 850, "#6a72cc")
    for x, y, r, c in ((420, 850, 15, "#b9a6ff"), (660, 858, 17, "#ffb3d2"), (1010, 860, 15, "#b9a6ff"), (80, 862, 16, "#ffb3d2")):
        o += flower(p, x, y, r, c, "#fff3b8", 5)
    return o


# ---------- Snowy hills ----------

def fir(p, x, y, s, green="#3f8f78"):
    o = [p.piece(limb([(x, y + 14 * s), (x, y - 30 * s)], 24 * s, 20 * s), "#8a5a3c", .8)]
    for w, b in ((84, 10), (68, 72), (50, 132)):
        d = lambda q, k: (f"M {x - w * q * s:.1f} {y - b * s:.1f} C {x - w * .4 * s:.1f} {y - (b + 26) * s:.1f} {x - 14 * s:.1f} {y - (b + 66) * s:.1f} {x} {y - (b + 108) * s:.1f} "
                          f"C {x + 14 * s:.1f} {y - (b + 66) * s:.1f} {x + w * .4 * s:.1f} {y - (b + 26) * s:.1f} {x + w * q * s:.1f} {y - b * s:.1f} {k} Z")
        o.append(p.piece(d(1, f"C {x + w * .4 * s:.1f} {y - (b - 16) * s:.1f} {x - w * .4 * s:.1f} {y - (b - 16) * s:.1f} {x - w * s:.1f} {y - b * s:.1f}"), green, 1.0, 40))
        # snow on the branches
        o.append(p.piece(f"M {x - w * .62 * s:.1f} {y - (b + 20) * s:.1f} C {x - w * .34 * s:.1f} {y - (b + 36) * s:.1f} {x - 12 * s:.1f} {y - (b + 72) * s:.1f} {x} {y - (b + 110) * s:.1f} C {x + 12 * s:.1f} {y - (b + 72) * s:.1f} {x + w * .34 * s:.1f} {y - (b + 36) * s:.1f} {x + w * .62 * s:.1f} {y - (b + 20) * s:.1f} "
                         f"C {x + w * .44 * s:.1f} {y - (b + 14) * s:.1f} {x + w * .34 * s:.1f} {y - (b + 34) * s:.1f} {x + w * .2 * s:.1f} {y - (b + 30) * s:.1f} C {x + w * .08 * s:.1f} {y - (b + 12) * s:.1f} {x - w * .12 * s:.1f} {y - (b + 14) * s:.1f} {x - w * .2 * s:.1f} {y - (b + 32) * s:.1f} C {x - w * .34 * s:.1f} {y - (b + 34) * s:.1f} {x - w * .46 * s:.1f} {y - (b + 14) * s:.1f} {x - w * .62 * s:.1f} {y - (b + 20) * s:.1f} Z", "#ffffff", .6, 20))
    return o


def peak(p, x, top, w, colour):
    base = 660
    at = lambda t, side: (x + side * w * t, top + (base - top) * t)
    L, R = at(.34, -1), at(.34, 1)
    return [p.piece(f"M {x - w} {base} L {x - 16} {top + 12} C {x - 6} {top - 4} {x + 6} {top - 4} {x + 16} {top + 12} L {x + w} {base} Z", colour, 1.2, 70),
            p.piece(f"M {L[0]:.0f} {L[1]:.0f} L {x - 16} {top + 12} C {x - 6} {top - 4} {x + 6} {top - 4} {x + 16} {top + 12} L {R[0]:.0f} {R[1]:.0f} L {x + w * .2:.0f} {R[1] - 26:.0f} L {x + w * .1:.0f} {R[1] + 22:.0f} L {x - w * .02:.0f} {R[1] - 18:.0f} L {x - w * .14:.0f} {R[1] + 26:.0f} L {x - w * .22:.0f} {R[1] - 20:.0f} Z", "#ffffff", .6, 40)]


def snowy_hills():
    p = Paper(111)
    o = sky("#8cc4f0", "#fbeef2", p, ([150, 110, 154, 104, 140, 100], [300, 258, 306, 250, 292, 258]))
    o += sun(p, 1010, 140, 56, "#ffe28a", "#ffd0a0") + clouds(p, (250, 150, 220), (700, 120, 180))
    o += peak(p, 250, 300, 290, "#8fb2e0") + peak(p, 860, 290, 320, "#8fb2e0") + peak(p, 560, 220, 330, "#739bd2")
    o.append(p.piece(land([620, 580, 600, 630, 590, 560, 590]), "#dcebfb", 1.1, 60))
    for x, y, s in ((60, 640, .5), (122, 626, .6), (408, 640, .5), (1120, 612, .56), (1176, 620, .46)):
        o += fir(p, x, y, s, "#5aa08c")
    o.append(p.piece(land([690, 660, 650, 680, 700, 670, 640]), "#eef6ff", 1.1, 60))
    # a log cabin with its lights on
    x, y = 900, 716
    o.append(p.piece(rr(968, 492, 40, 90, 6), "#b0705a", 1.0, 40)); o.append(p.piece(rr(960, 482, 56, 22, 10), "#ffffff", .7, 30))
    o += [p.piece(fluff(a, b, r, 8, p.rnd, .25), "#ffffff", .8, 20) for a, b, r in ((1000, 446, 20), (1028, 404, 26), (1070, 356, 32))]
    o.append(p.piece(poly((796, 590), (1008, 590), (1008, 740), (796, 740)), "#b8794a", 1.2, 80))
    o += [p.mark([(806, b), (900, b + 2), (998, b)], "#8f5a34", 5) for b in (620, 650, 680, 710)]
    for wx in (846, 958):
        o.append(lamp(wx, 650, 58))
        o += window(p, wx, 650, 42, 42, "#ffe07a")
    o += door(p, 902, 740, 46, 96, "#d8504f")
    o.append(p.piece("M 764 606 C 800 560 850 500 890 476 C 900 470 910 470 920 478 C 960 506 1010 560 1042 604 C 1040 624 1022 626 1012 610 C 1000 630 980 630 970 612 C 956 630 936 630 926 612 C 912 632 890 632 880 612 C 868 630 846 630 836 612 C 824 628 806 628 796 610 C 786 628 764 626 764 606 Z", "#ffffff", 1.2, 30))
    # a frozen pond
    o += [p.piece("M 420 760 C 480 724 640 720 716 752 C 750 782 700 812 610 818 C 510 824 390 806 420 760 Z", "#ffffff", .7, 50), p.piece("M 444 762 C 500 734 634 732 694 756 C 718 780 676 800 604 804 C 514 810 418 796 444 762 Z", "#a8dcf5", .5, 50)]
    o += [p.mark([(500, 768), (540, 758), (580, 760)], "#ffffff", 5), p.mark([(590, 784), (630, 778), (660, 768)], "#ffffff", 5)]
    o.append(p.piece(land([780, 770, 800, 838, 840, 812, 780]), "#ffffff", 1.1, 60))
    o += fir(p, 112, 826, 1.25) + fir(p, 236, 846, .85, "#4f9f88") + fir(p, 1120, 838, 1.05)
    o.append(p.piece(land([868, 852, 862, 880, 872, 858, 850]), "#e3effc", .9, 60))
    rnd = random.Random(5)
    for k in range(44):  # falling snow
        x, y, r = (k * 197) % 1190 + 5, rnd.uniform(20, 700), rnd.uniform(4, 9)
        o.append(p.piece(ellipse(x, y, r, r), "#ffffff", .4, 10, cut=False))
    return o


SCENES = {"beach": beach, "under-the-sea": under_the_sea, "sweet-town": sweet_town, "unicorn-meadow": unicorn_meadow, "night-sky": night_sky, "snowy-hills": snowy_hills}
