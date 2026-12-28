"""Landscapes (1280 x 800), rings (700 x 700, centre 350, 2.5 per clock unit), cards, suns and moons."""
import math, random, sys
from pathlib import Path
import paper  # noqa: F401
from kit import Paper, ellipse, limb, place, smooth, turned
from parts import cloud, flower, fluff, heart, star
from cast import tulip, fern, RAIN
from shoot import many

def hill(ys, x0=-60, x1=1340):
    n = len(ys); pts = [(x0 + (x1 - x0) * k / (n - 1), y) for k, y in enumerate(ys)]
    return smooth(pts, closed=False).replace("C", " C ").replace("M", "M ") + f" L {x1} 880 L {x0} 880 Z"
def poly(*pts): return "M " + " L ".join(f"{x} {y}" for x, y in pts) + " Z"

def sky_bands():
    p = Paper(3); o = []
    for k, ys in enumerate(([150, 90, 140, 80, 120, 60, 110], [290, 250, 300, 230, 270, 220, 260], [430, 400, 440, 380, 420, 370, 410], [560, 530, 570, 510, 550, 500, 540])):
        o.append(f'<g opacity="{.17 + .02 * k}">' + p.piece(hill(ys), "#ffffff", 1.3, 90) + "</g>")
    return o

def g_sky():
    p = Paper(21); o = []
    def bank(y, r, col, seed, lift):
        rnd = random.Random(seed); pts = f"M -60 880 L -60 {y}"; x = -60
        while x < 1340:
            w = r * rnd.uniform(1.2, 1.9); hh = r * rnd.uniform(.75, 1.15)
            pts += f" C {x + w * .04:.0f} {y - hh:.0f} {x + w * .96:.0f} {y - hh:.0f} {x + w:.0f} {y + rnd.uniform(-6, 6):.0f}"; x += w
        return p.piece(pts + f" L {x:.0f} 880 Z", col, lift, cut=False)
    return [bank(620, 90, "#9cc6f5", 1, 1.0), bank(690, 80, "#b9d7f9", 2, 1.1), bank(770, 70, "#d3e6fd", 3, 1.2)]

def tree(p, x, y, s):
    o = [p.piece(limb([(x, y), (x - 4 * s, y - 60 * s), (x + 4 * s, y - 120 * s)], 26 * s, 16 * s), "#8a5a3c", .9), p.piece(limb([(x, y - 60 * s), (x + 34 * s, y - 100 * s), (x + 50 * s, y - 130 * s)], 13 * s, 8 * s), "#8a5a3c", .8)]
    for dx, dy, r, c in ((-52, -140, 46, "#ffb0cd"), (54, -140, 48, "#ff9ac0"), (0, -176, 56, "#ffc6dc"), (4, -124, 44, "#ffb0cd")):
        o.append(p.piece(fluff(x + dx * s, y + dy * s, r * s, 8, p.rnd, .28), c, 1.0, 22))
    for k in range(9):
        a = k * 2.4; r = 20 + 9 * k
        o += flower(p, x + r * math.cos(a) * s, y - 145 * s + r * .6 * math.sin(a) * s, 11 * s, "#ffffff" if k % 2 else "#ff7fa5", "#f5b02e", 5)
    return o

def g_blossom():
    p = Paper(23)
    o = [p.piece(hill([640, 590, 610, 640, 590, 570, 600]), "#c5e8a0", 1.0, 60)]
    o.append(p.piece(hill([690, 650, 680, 700, 650, 640, 660]), "#98d67c", 1.1, 60))
    for x, y in ((760, 650), (842, 664), (930, 642), (1010, 658), (1096, 640), (1180, 652), (1254, 634)):
        o += flower(p, x, y, 15, "#ffffff" if x % 4 else "#ffd0e0", "#f5b02e", 6)
    o.append(p.piece(hill([740, 720, 750, 764, 740, 720, 730]), "#6fbb62", 1.1, 60))
    return o

def branch():
    p = Paper(24); o = []
    # the blossom branch, coming in under the lock and clear of it
    o.append(p.piece(limb([(1310, 116), (1220, 136), (1140, 128), (1064, 156)], 26, 9), "#8a5a3c", 1.0))
    o.append(p.piece(limb([(1214, 134), (1180, 156), (1150, 176)], 13, 7), "#8a5a3c", .9)); o.append(p.piece(limb([(1146, 128), (1124, 96), (1110, 66)], 13, 7), "#8a5a3c", .9))
    for x, y, t in ((1190, 118, -30), (1096, 160, 20), (1250, 146, 10)): o.append(p.piece(turned(place("M -22 0 C -10 -14 12 -14 24 0 C 12 12 -10 12 -22 0 Z", x, y), x, y, t), "#6dbb63", .7, 14))
    for x, y, r, c in ((1064, 154, 29, "#ff9ac0"), (1110, 64, 27, "#ffc6dc"), (1150, 174, 23, "#ffffff"), (1146, 122, 28, "#ffb0cd"), (1222, 134, 26, "#ff9ac0"), (1104, 108, 15, "#ffffff")): o += flower(p, x, y, r, c, "#f5b02e", 5)
    return o

def g_unicorn():
    p = Paper(25)
    o = [p.piece(hill([600, 580, 620, 640, 580, 560, 590]), "#bfeedb", 1.0, 60), p.piece(hill([690, 660, 670, 690, 650, 640, 660]), "#ffcfe4", 1.1, 60), p.piece(hill([760, 750, 752, 764, 740, 726, 740]), "#dccbff", 1.1, 60)]
    # lollipop trees in the gap between the cards and the buttons
    for x, y, r, c in ((764, 676, 23, "#ff9fc4"), (1160, 672, 24, "#8ec5ff"), (1222, 676, 19, "#ffe16b"), (700, 676, 17, "#8fe3a8")):
        o += [p.piece(limb([(x, y + 24), (x, y - 30)], 9, 8), "#ffffff", .7), p.piece(ellipse(x, y - 44, r, r), c, 1.0, 14), p.mark([(x + (r * .15 + r * .6 * k / 22) * math.cos(k * .5), y - 44 + (r * .15 + r * .6 * k / 22) * math.sin(k * .5)) for k in range(23)], "#ffffff", 5)]
    return o

def city(p, base, col, blds, lit):
    out, win = [], []
    for x, w, h in blds:
        t = p.rnd.uniform(-4, 4)
        out.append(p.piece(poly((x, 880), (x + 1, base - h + t), (x + w - 2, base - h - t), (x + w, 880)), col, 1.0, cut=False))
        for r in range(int((h + 60) / 28)):
            for c in range(max(1, int((w - 14) / 22))):
                d = poly((x + 11 + c * 22, base - h + 14 + r * 28), (x + 22 + c * 22, base - h + 14 + r * 28), (x + 22 + c * 22, base - h + 29 + r * 28), (x + 11 + c * 22, base - h + 29 + r * 28))
                out.append(p.flat(d, lit)); win.append((d, p.rnd.random()))
    return out, win
WINS = []
def g_hero():
    p = Paper(27)
    a, wa = city(p, 700, "#8fa6dc", [(-10, 100, 170), (110, 80, 120), (560, 90, 150), (655, 78, 250), (738, 100, 60), (842, 90, 90), (936, 110, 40), (1050, 84, 84), (1138, 80, 56), (1222, 90, 100)], "#c4d2f4")
    b, wb = city(p, 770, "#4c64a8", [(-20, 84, 170), (70, 90, 110), (170, 110, 60), (520, 100, 60), (690, 74, 120), (770, 96, 78), (872, 82, 128), (960, 104, 90), (1070, 80, 132), (1156, 70, 86), (1230, 90, 124)], "#7d93cf")
    WINS[:] = [d for d, r in wa if r > .6] + [d for d, r in wb if r > .5]
    return a + b + [p.piece(hill([766, 762, 764, 768, 764, 762, 766]), "#2b3a6b", 1.1, 90)] + [p.piece(poly((x, 780), (x + 60, 779), (x + 60, 786), (x, 787)), "#ffd34d", .3, 60, .3) for x in range(10, 1280, 110)]

def g_dino():
    p = Paper(29)
    o = [p.piece("M 690 700 C 820 560 930 380 1012 146 C 1020 126 1040 120 1078 122 C 1116 120 1134 126 1142 146 C 1192 330 1250 470 1330 600 L 1330 880 L 690 880 Z", "#9a7663", 1.1, 60), p.piece(ellipse(1077, 142, 66, 17), "#5e4336", .5, 20), p.piece(LAVA, "#ff7a3c", .8, 18)]
    o += [p.piece(limb(l, 16, 8), "#7f5d4c", .5) for l in ([(900, 440), (930, 400), (950, 350)], [(1190, 440), (1170, 400), (1164, 360)], [(1040, 440), (1046, 390), (1040, 350)])]
    o.append(p.piece(hill([600, 580, 620, 650, 610, 600, 590]), "#bfe08a", 1.1, 60))
    for x, y, s in ((760, 668, .8), (1200, 652, 1.0)):  # palms
        o.append(p.piece(limb([(x, y + 10), (x + 6, y - 40 * s), (x + 2, y - 84 * s)], 18 * s, 11 * s), "#a4754f", .8))
        o += [p.piece(turned(place("M 0 0 C 20 -22 56 -22 78 8 C 52 0 24 6 0 0 Z", x + 2, y - 84 * s, s), x + 2, y - 84 * s, a), c, .8, 20) for a, c in ((-150, "#3f9446"), (-30, "#4fae55"), (-100, "#5cb85a"), (170, "#4fae55"), (20, "#3f9446"), (-65, "#5cb85a"))]
    o += [p.piece(hill([700, 670, 690, 710, 670, 650, 660]), "#93cc6a", 1.1, 60), p.piece(hill([756, 744, 752, 764, 742, 730, 736]), "#6bb052", 1.1, 60)]
    return o
LAVA = "M 1024 142 C 1036 132 1056 129 1078 130 C 1102 129 1120 133 1130 143 C 1136 156 1136 168 1130 176 C 1122 184 1116 172 1112 160 C 1106 158 1102 166 1102 184 C 1100 200 1086 200 1084 184 C 1082 168 1076 158 1070 160 C 1064 162 1064 172 1058 180 C 1048 186 1042 172 1040 158 C 1032 156 1022 152 1024 142 Z"
def smoke():
    p = Paper(30); return [p.piece(fluff(x, y, r, 8, p.rnd, .25), c, .9, 20) for x, y, r, c in ((1140, 26, 22, "#e6ddd6"), (1108, 52, 24, "#f3ece6"), (1080, 88, 21, "#ffffff"))]
def lava():
    return ['<radialGradient id="lg"><stop offset="0" stop-color="#ffb347" stop-opacity=".7"/><stop offset="1" stop-color="#ff7a3c" stop-opacity="0"/></radialGradient><circle cx="1077" cy="140" r="130" fill="url(#lg)"/>', Paper(31).piece(LAVA, "#ffc14d", .6, 18)]

def g_space():
    p = Paper(33); o = [p.piece(hill([600, 590, 600, 640, 600, 580, 590]), "#a3add8", 1.0, 60)]
    # moon base in the gap
    for x, r in ((790, 34), (1190, 44)):
        o += [p.piece(f"M {x - r} 660 C {x - r} {660 - r * 1.35:.0f} {x + r} {660 - r * 1.35:.0f} {x + r} 660 Z", "#eef1ff", 1.0, 30), p.piece(ellipse(x, 660 - r * .42, r * .3, r * .3), "#6d63ff", .6, 12)]
    o += [p.piece(hill([690, 660, 690, 710, 664, 650, 660]), "#8490c6", 1.1, 60), p.piece(hill([752, 740, 752, 766, 746, 730, 738]), "#6672ab", 1.1, 60)]
    for x, y, r in ((690, 706, 26), (880, 690, 30), (1040, 676, 22), (1130, 694, 26), (1262, 690, 24), (230, 776, 30), (440, 786, 26)):
        o += [p.piece(ellipse(x, y, r, r * .34), "#59649c", .3, 16), p.flat(ellipse(x + 2, y + 3, r * .8, r * .22), "#4b558a")]
    return o

def g_candy():
    p = Paper(35); o = []
    CH, IC = "#7a4426", "#fffaf2"
    # ice-cream mountains, each with sauce running down
    for x, top, w, col, sauce in ((610, 410, 120, "#c9efe0", CH), (1196, 366, 150, "#c9efe0", CH), (812, 372, 140, "#ffc4da", CH), (1006, 346, 160, "#fff0cf", "#ff7db1"), (380, 440, 130, "#fff0cf", "#ff7db1"), (150, 420, 130, "#ffc4da", CH)):
        o.append(p.piece(f"M {x - w} 700 C {x - w * .86:.0f} 590 {x - w * .5:.0f} {top + 20} {x - 16} {top} C {x} {top - 12} {x + 14} {top - 10} {x + 22} {top + 4} C {x + w * .56:.0f} {top + 30} {x + w * .9:.0f} 590 {x + w} 700 Z", col, 1.1, 40))
        y = top; k = w / 140
        o.append(p.piece(f"M {x - 15 * k:.0f} {y + 3} C {x} {y - 10} {x + 12 * k:.0f} {y - 9} {x + 21 * k:.0f} {y + 4} C {x + 44 * k:.0f} {y + 22} {x + 60 * k:.0f} {y + 52} {x + 70 * k:.0f} {y + 88} C {x + 68 * k:.0f} {y + 104} {x + 54 * k:.0f} {y + 98} {x + 50 * k:.0f} {y + 80} C {x + 42 * k:.0f} {y + 66} {x + 34 * k:.0f} {y + 84} {x + 32 * k:.0f} {y + 112} C {x + 28 * k:.0f} {y + 128} {x + 14 * k:.0f} {y + 124} {x + 12 * k:.0f} {y + 104} C {x + 8 * k:.0f} {y + 76} {x - 4 * k:.0f} {y + 72} {x - 10 * k:.0f} {y + 90} C {x - 16 * k:.0f} {y + 106} {x - 28 * k:.0f} {y + 102} {x - 30 * k:.0f} {y + 86} C {x - 36 * k:.0f} {y + 66} {x - 46 * k:.0f} {y + 82} {x - 54 * k:.0f} {y + 92} C {x - 66 * k:.0f} {y + 92} {x - 64 * k:.0f} {y + 72} {x - 56 * k:.0f} {y + 54} C {x - 46 * k:.0f} {y + 28} {x - 32 * k:.0f} {y + 12} {x - 15 * k:.0f} {y + 3} Z", sauce, .6, 24))
        o += [p.piece(ellipse(x + 3, y - 14, 15, 15), "#ee3550", .9, 10), p.mark([(x + 4, y - 26), (x + 8, y - 38), (x + 18, y - 44)], "#4f9a4a", 4)]
    o.append(p.piece(hill([620, 600, 610, 640, 600, 592, 606]), "#ff9cc4", 1.1, 60))
    # lolly trees and candy canes in the gap between the cards and the buttons
    for x, y, r, c in ((742, 690, 24, "#5fd0b4"), (900, 684, 20, "#ffd23f"), (1080, 676, 25, "#b98bff"), (1254, 676, 22, "#7ab8ff"), (560, 690, 24, "#ffd23f"), (300, 690, 24, "#7ab8ff")):
        o += [p.piece(limb([(x, y + 30), (x, y - 34)], 9, 8), IC, .7), p.piece(ellipse(x, y - 48, r, r), c, 1.0, 14), p.mark([(x + (r * .12 + r * .62 * k / 22) * math.cos(k * .5), y - 48 + (r * .12 + r * .62 * k / 22) * math.sin(k * .5)) for k in range(23)], IC, 5)]
    for x, y, way in ((830, 700, 1), (1168, 688, -1), (460, 700, 1)):
        line = [(x, y), (x, y - 34), (x, y - 66), (x + 8 * way, y - 82), (x + 24 * way, y - 84), (x + 32 * way, y - 70), (x + 32 * way, y - 60)]
        o.append(p.piece(limb(line, 15, 14), IC, .9, 30))
        for cx, cy, a in ((x, y - 22, -28), (x, y - 40, -28), (x, y - 58, -28), (x + 7 * way, y - 79, 40 * way), (x + 25 * way, y - 82, 100)):
            t = math.radians(a); o.append(p.mark([(cx - 8 * math.cos(t), cy - 8 * math.sin(t)), (cx, cy), (cx + 8 * math.cos(t), cy + 8 * math.sin(t))], "#ee3550", 7))
    # the string of lights, dark by day
    o.append(p.mark(LIGHTS, CH, 4)); o += [p.piece(ellipse(x, y + 9, 8, 10), c, .6, 8) for (x, y), c in zip(LIGHTS[1::2], BULBS)]
    o.append(p.piece(hill([700, 690, 704, 712, 690, 684, 694]), "#fff0cf", 1.1, 60))
    for k in range(46):
        x, y = 20 + k * 27.4, 722 + 22 * math.sin(k * 2.3); t = k * 1.9
        o.append(p.piece(limb([(x - 7 * math.cos(t), y - 7 * math.sin(t)), (x, y), (x + 7 * math.cos(t), y + 7 * math.sin(t))], 6, 6), ("#ff7db1", "#5fd0b4", "#ffd23f", "#7ab8ff", "#b98bff")[k % 5], .3, 10))
    drip = "M -60 880 L -60 764"; x = -60
    while x < 1340:
        w = p.rnd.uniform(52, 84); d = p.rnd.uniform(12, 26)
        drip += f" C {x + w * .2:.0f} {764 - d:.0f} {x + w * .8:.0f} {764 - d:.0f} {x + w:.0f} 764"; x += w
    return o + [p.piece(drip + f" L {x:.0f} 880 Z", CH, 1.1, cut=False)]
BULBS = ["#ffd23f", "#ff7db1", "#5fd0b4", "#7ab8ff", "#ff9a4d", "#b98bff"] * 4
LIGHTS = [(x, 604 + 16 * math.sin(k * math.pi / 3 + 1)) for k, x in enumerate(range(262, 1300, 32))]
def bulbs(): return [(x, y + 9, c) for (x, y), c in zip(LIGHTS[1::2], BULBS)]

def clouds(seed, spots, col="#ffffff"):
    p = Paper(seed); return [p.piece(cloud(x, y, w, h), col, 1.0, 26) for x, y, w, h in spots]
def stars(seed=7):
    p = Paper(seed); rnd = random.Random(4); o = []
    for x, y, r in ((40, 60, 11), (96, 150, 7), (30, 250, 6), (640, 40, 8), (700, 150, 6), (900, 160, 8), (1060, 34, 7), (1150, 24, 10), (1264, 150, 8), (712, 300, 7), (704, 470, 6), (850, 392, 9), (990, 408, 6), (1130, 384, 8), (1240, 412, 6), (16, 440, 7), (920, 22, 6), (986, 560, 0)):
        if r: o.append(p.piece(star(x, y, r, 5 if r > 7 else 4, .46), "#fff3b8", .5, cut=False))
    return o
FLIES = ((720, 610), (820, 640), (940, 610), (1060, 650), (1180, 616), (560, 700), (210, 660), (60, 640), (1250, 660), (880, 672), (712, 560), (400, 690))
def signal():
    return ['<radialGradient id="bm"><stop offset=".78" stop-color="#fff3b8" stop-opacity=".96"/><stop offset="1" stop-color="#fff3b8" stop-opacity="0"/></radialGradient><circle cx="300" cy="300" r="270" fill="url(#bm)"/>', Paper(2).piece(star(300, 308, 150), "#2b3a6b", .5, cut=False)]
def lights():
    """What lights up at night, in the ground's own 1280 x 800 units: a list of groups for each look, lit one after the other."""
    g_hero()
    n = lambda v: f"{v:.0f}"
    glow = lambda x, y, r, c: f'<circle cx="{n(x)}" cy="{n(y)}" r="{r * 3}" fill="{c}" opacity=".22"/><circle cx="{n(x)}" cy="{n(y)}" r="{r * 1.8:.1f}" fill="{c}" opacity=".35"/><circle cx="{n(x)}" cy="{n(y)}" r="{r}" fill="{c}"/>'
    wins = [[] for _ in range(9)]
    for k, d in enumerate(WINS):
        q = [float(v) for v in d.replace("M", "").replace("L", "").replace("Z", "").split()]
        wins[k * 5 % 9].append(f"M{n(q[0])} {n(q[1])}h11v15h-11z")
    return dict(
        blossom=[glow(x, y, 5, "#fff3a0") for x, y in FLIES],
        hero=[f'<path d="{"".join(w)}" fill="#ffd84f"/>' for w in wins],
        space=[glow(x, 660 - r * .42, r * .3, "#ffe58a") for x, r in ((790, 34), (1190, 44))],
        candy=[glow(x, y, 7, c) for x, y, c in bulbs()])

# ---------- rings ----------
K = 2.5; C = 350
at = lambda d, r: (C + r * K * math.sin(math.radians(d)), C - r * K * math.cos(math.radians(d)))
def disc(p, r, col, lift=1.0): return p.piece(ellipse(C, C, r * K, r * K), col, lift, 60, .8)
def r_sky():
    p = Paper(41); return [p.piece(fluff(C, C, 124 * K, 15, p.rnd, .13), "#a9cdf8", 1.2, 40), p.piece(fluff(C, C, 118 * K, 15, p.rnd, .12), "#DCEBFF", 1.0, 40)]
def r_blossom():
    p = Paper(43); o = []
    for k in range(12):
        x, y = at(k * 30 + 15, 112); o.append(p.piece(ellipse(x, y, 44, 58, k * 30 + 15), "#ff8fb8", .8, 26))
    for k in range(12):
        x, y = at(k * 30, 106); o.append(p.piece(ellipse(x, y, 56, 62, k * 30), "#FFE1EE", 1.0, 30))
    return o + [disc(p, 98, "#FFE1EE", .5)]
def r_unicorn():
    p = Paper(47); o = [disc(p, 133 - i * 2.9, c, .9 if i == 0 else .6) for i, c in enumerate(RAIN)] + [disc(p, 116.5, "#EFE5FF", .8)]
    for d in (45, 135, 225, 315): o.append(p.piece(star(*at(d, 125), 30, 5, .5), "#fff3b8", .9, cut=False))
    return o
def spiky(ro, ri, n, rot=0): return "M " + " L ".join(f"{x:.1f} {y:.1f}" for x, y in (at(rot + 180 * k / n, ro if k % 2 == 0 else ri) for k in range(2 * n))) + " Z"
def r_hero():
    p = Paper(53); return [p.piece(spiky(134, 118, 20, 9), "#1c2a52", 1.3, cut=False), p.piece(spiky(129, 115, 20, 9), "#ffc21a", .6, cut=False), disc(p, 118.5, "#1c2a52", .5), disc(p, 116.5, "#FFF0C2", .4)]
def r_dino():
    p = Paper(59); o = []
    for k in range(12):
        d = k * 30 + 15; a, b, c = at(d - 9, 112), at(d, 135), at(d + 9, 112); m = lambda u, v, dd, r: at(dd, r)
        l, r = at(d - 6.4, 126), at(d + 6.4, 126)
        o.append(p.piece(f"M {a[0]:.0f} {a[1]:.0f} C {l[0]:.0f} {l[1]:.0f} {b[0]:.0f} {b[1]:.0f} {b[0]:.0f} {b[1]:.0f} C {b[0]:.0f} {b[1]:.0f} {r[0]:.0f} {r[1]:.0f} {c[0]:.0f} {c[1]:.0f} Z", "#ff9a3c" if k % 2 else "#ffc25c", 1.0, 40))
    return o + [disc(p, 120, "#5cb85a", 1.0), disc(p, 116.5, "#E2F3D5", .5)]
def r_space():
    p = Paper(67); o = [disc(p, 128, "#8b7cf6", 1.2), disc(p, 123, "#4a45a6", .6), disc(p, 118, "#312E81", .6)]
    for d in (15, 75, 105, 165, 195, 255, 285, 345): o.append(p.piece(star(*at(d, 118), 13, 4, .4), "#ffe27a", .5, cut=False))
    x, y = at(238, 128); o += [p.piece(ellipse(x, y, 22, 22), "#d8def8", 1.1, 14), p.flat(ellipse(x - 6, y - 4, 5, 5), "#aab4e0"), p.flat(ellipse(x + 7, y + 6, 4, 4), "#aab4e0")]
    return o

def r_candy():
    p = Paper(71); o = [disc(p, 134, "#fffaf2", 1.2)]
    for k in range(20):
        d = k * 18; q = [at(d + a, r) for a, r in ((0, 133.4), (9, 133.4), (14, 117), (5, 117))]
        o.append(p.piece("M " + " L ".join(f"{x:.1f} {y:.1f}" for x, y in q) + " Z", "#ee3550", .3, cut=False))
    return o + [disc(p, 119, "#fffaf2", .5), disc(p, 116.5, "#D8F5EC", .5)]

# ---------- cards: a sheet on a coloured sheet, cut to stretch from its middle (9-slice) ----------
def rr(x, y, w, h, r, b=0):
    k = r * .45
    return (f"M {x + r} {y} C {x + w / 3:.0f} {y - b} {x + w * 2 / 3:.0f} {y - b} {x + w - r} {y} C {x + w - k:.0f} {y} {x + w} {y + k:.0f} {x + w} {y + r} C {x + w + b} {y + h / 3:.0f} {x + w + b} {y + h * 2 / 3:.0f} {x + w} {y + h - r} "
            f"C {x + w} {y + h - k:.0f} {x + w - k:.0f} {y + h} {x + w - r} {y + h} C {x + w * 2 / 3:.0f} {y + h + b} {x + w / 3:.0f} {y + h + b} {x + r} {y + h} C {x + k:.0f} {y + h} {x} {y + h - k:.0f} {x} {y + h - r} C {x - b} {y + h * 2 / 3:.0f} {x - b} {y + h / 3:.0f} {x} {y + r} C {x} {y + k:.0f} {x + k:.0f} {y} {x + r} {y} Z")
def card(seed, back, front):
    p = Paper(seed); return [p.piece(rr(17, 14, 568, 268, 54, 2), back, 1.2, cut=False), p.piece(rr(27, 23, 548, 248, 46, 1), front, .5, cut=False)]

def sun(seed, col, ray):
    p = Paper(seed); pts = []
    for k in range(24): r = 280 if k % 2 == 0 else 212; pts.append((300 + r * math.cos(math.pi * k / 12), 300 + r * math.sin(math.pi * k / 12)))
    return [p.piece(smooth(pts), ray, 1.0, 40), p.piece(ellipse(300, 300, 196, 196), col, 1.1, 40)]
def moon(seed, col):
    p = Paper(seed); return [p.piece("M 380 60 C 250 70 130 180 130 310 C 130 450 250 550 390 540 C 470 534 530 490 560 430 C 440 460 330 400 310 290 C 296 190 330 110 380 60 Z", col, 1.2, 40)] + [p.flat(ellipse(x, y, r, r * .85), "#e3cf8f", .6) for x, y, r in ((214, 330, 26), (276, 446, 18), (236, 220, 14))]

W = (1280, 800, "0 0 1280 800", 1.5); R = (700, 700, "0 0 700 700", 1.6); CD = (602, 302, "0 0 602 302", 2); SQ = (600, 600, "0 0 600 600", 1)
CARD = dict(sky=("#9cc6f7", "#fff"), blossom=("#ff9ac0", "#fff"), unicorn=("#c4a8f8", "#fff"), hero=("#1c2a52", "#fff"), dino=("#8ccf6e", "#FFFDF5"), space=("#6d63ff", "#1E1B4B"), candy=("#dc9a58", "#FFFDF8"))
LOOKS = tuple(CARD)

if __name__ == "__main__":
    raw, want, g, jobs = Path(sys.argv[1]), set(sys.argv[2:]), globals(), []
    def add(n, parts, spec):
        if not want or n in want or n.split("-")[0] in want: jobs.append((n, parts(), raw / f"{n}.png", *spec))
    add("bands", sky_bands, W)
    add("cloud", lambda: clouds(53, [(300, 330, 440, 176)]), SQ); add("cloud-pink", lambda: clouds(57, [(300, 330, 440, 176)], "#ffd3e6"), SQ)
    for L in LOOKS:
        add(f"ground-{L}", g[f"g_{L}"], W); add(f"ring-{L}", g[f"r_{L}"], R); add(f"card-{L}", lambda L=L: card(len(L) * 7, *CARD[L]), CD)
    add("smoke", smoke, W); add("lava", lava, W); add("branch", branch, W); add("signal", signal, SQ)
    add("sun", lambda: sun(5, "#ffd43b", "#ffb52e"), SQ); add("sun-low", lambda: sun(5, "#ff9f4d", "#ff7a3c"), SQ); add("moon", lambda: moon(6, "#fff1c4"), SQ)
    many(jobs)
