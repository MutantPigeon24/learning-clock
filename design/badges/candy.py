"""Candy Land: twelve sweets with faces, each cut from the same paper as the unicorns."""
import math

from kit import Paper, ellipse, limb, move, place
from parts import Pose, cloud, fluff, heart, swirl, twinkles, wedges

CHOC, CHOC_DARK, CREAM = "#8a5034", "#5f3323", "#fff4e2"


def shoe(p, x, y, way, colour, sole="#ffffff", s=1.0):
    q = Pose(p, x, y, s)
    d = "M -20 -26 C -4 -32 12 -30 18 -20 C 24 -12 50 -10 54 8 C 56 18 48 22 36 22 L -16 22 C -28 20 -28 -8 -20 -26 Z"
    return [q.piece(place(d, way=way), colour, 1.0, 26), q.piece(place("M -24 14 L 54 14 C 56 24 50 28 42 28 L -16 28 C -26 28 -28 22 -24 14 Z", way=way), sole, .4, 40)]


def bow(p, x, y, s, colour, knot, tilt=0, ends=True):
    q = Pose(p, x, y, s, tilt)
    o = []
    if ends:
        o += [q.piece("M -6 4 C -18 30 -34 50 -50 66 L -30 70 L -22 86 C -6 62 4 36 8 8 Z", knot, .8, 30), q.piece("M 6 4 C 18 30 34 50 50 66 L 30 70 L 22 86 C 6 62 -4 36 -8 8 Z", knot, .8, 30)]
    wing = "M 4 -4 C 24 -40 70 -48 82 -30 C 90 -10 90 14 80 32 C 66 46 24 32 4 8 Z"
    o += [q.piece(place(wing, way=w), colour, 1.0, 30) for w in (1, -1)]
    o += [q.mark([(w * 22, -4), (w * 42, -10), (w * 58, -8)], knot, 6) for w in (1, -1)]
    return o + [q.piece(ellipse(0, 2, 17, 20), colour, 1.1, 18)]


def sprinkles(q, spots, colours, w=22, t=9):
    return [q.piece(limb([(x - w / 2 * math.cos(a), y - w / 2 * math.sin(a)), (x, y), (x + w / 2 * math.cos(a), y + w / 2 * math.sin(a))], t, t), colours[k % len(colours)], .35, 14)
            for k, (x, y, a) in enumerate((x, y, math.radians(d)) for x, y, d in spots)]


SPRINKLE = ["#ffffff", "#ffd93d", "#5fc9f5", "#8be08a", "#c79bff"]


def lolly():
    p = Paper(103)
    q = Pose(p, 300, 224)
    # little arms and legs behind the stick
    o = [p.piece(limb([(306, 410), (376, 420), (420, 462)], 28, 26), "#ff9dc0", .9),
         move("wave", (282, 412), p.piece(limb([(292, 420), (210, 446), (140, 414)], 28, 26), "#ff9dc0", .9) + p.piece(ellipse(130, 408, 21, 20), "#ffffff", .8, 18)),
         p.piece(ellipse(426, 468, 21, 20), "#ffffff", .8, 18)]
    o.append(p.piece("M 282 350 C 290 346 310 346 318 350 L 320 548 C 312 558 288 558 280 548 Z", "#fffaf0", 1.0, 40))
    o += [p.mark([(286, y + 9), (300, y + 5), (315, y - 5)], "#ffc9da", 8) for y in range(446, 540, 28)]
    o.append(q.piece(ellipse(0, 0, 180, 180), "#ff5c93", 1.2, 34))
    o += [q.piece(w, "#ffd3e2", .3, 24) for w in wedges(0, 0, 70, 176, 16, 58, 8)]
    o.append(q.piece(ellipse(0, 4, 112, 108), "#ffe9f1", .8, 30))
    o += q.cheeks(70, 38, 18) + q.grin(0, 34, 60, 38)
    o += [q.shine(-118, -96, 15, 36, 42, .7), q.shine(-88, -132, 9, 14, 52, .7)]
    e = q.eyes((-42, 0), (42, 0), r=1.15, iris="#b0407a")
    o += bow(p, 300, 418, .86, "#3fc6d8", "#2497b0")
    return o + e


def gummy_bear():
    p = Paper(107)
    c, light, dark = "#4fce6e", "#9df0a6", "#2ea552"
    q = Pose(p, 300, 210)
    o = [p.piece(limb([(212, 366), (150, 348), (112, 296)], 78, 66), c, 1.0), p.piece(limb([(388, 366), (450, 348), (488, 296)], 78, 66), c, 1.0)]
    for x, way in ((214, -1), (386, 1)):
        o.append(p.piece(ellipse(x + way * 10, 506, 66, 54, 14 * way), c, 1.0, 30))
        o.append(p.piece(ellipse(x + way * 16, 514, 36, 30, 14 * way), light, .3, 20))
    o.append(p.piece("M 300 300 C 380 300 426 356 428 426 C 430 500 380 544 300 544 C 220 544 170 500 172 426 C 174 356 220 300 300 300 Z", c, 1.1, 36))
    o.append(p.piece("M 300 358 C 346 358 370 390 370 432 C 370 474 340 500 300 500 C 260 500 230 474 230 432 C 230 390 254 358 300 358 Z", light, .4, 30))
    for way in (-1, 1):
        o += [q.piece(ellipse(way * 104, -102, 50, 48), c, 1.0, 26), q.piece(ellipse(way * 104, -98, 27, 26), dark, .3, 20)]
    o.append(q.piece("M 0 -142 C 94 -142 148 -80 148 -2 C 148 78 92 128 0 128 C -92 128 -148 78 -148 -2 C -148 -80 -94 -142 0 -142 Z", c, 1.2, 36))
    o.append(q.piece(ellipse(0, 54, 62, 46), light, .5, 26))
    o += q.cheeks(98, 34, 21, "#ffb03d")
    o += q.grin(0, 60, 54, 32)
    o.append(q.piece("M -22 24 C -12 16 12 16 22 24 C 20 40 8 46 0 46 C -8 46 -20 40 -22 24 Z", dark, .5, 16))
    # the shine of a gummy sweet
    o += [q.shine(-88, -92, 15, 32, 48, .7), q.shine(-112, -52, 8, 13, 24, .7), p.flat(ellipse(212, 380, 11, 30, 24), "#ffffff", .6), p.flat(ellipse(124, 318, 9, 20, -36), "#ffffff", .6), p.flat(ellipse(462, 316, 9, 18, 36), "#ffffff", .5),
          p.flat(ellipse(176, 484, 9, 18, 50), "#ffffff", .55), p.flat(ellipse(396, 480, 9, 18, 60), "#ffffff", .45)]
    # boing!
    for way in (-1, 1):
        o += [p.mark([(300 + way * a, b) for a, b in pts], "#ffb03d", 13) for pts in ([(216, 226), (232, 212), (240, 192)], [(236, 262), (254, 252), (266, 236)])]
    return o + q.eyes((-56, -6), (56, -6), r=1.22, iris="#1f7d44")


def marshmallow():
    p = Paper(109)
    q = Pose(p, 300, 236, .94, -3)
    o = [p.piece(limb([(420, 352), (496, 350), (512, 420), (470, 478), (408, 478)], 34, 34), "#f0566e", 1.0)]
    # the marshmallow, sitting in the chocolate
    o.append(p.piece("M 150 346 C 150 328 220 320 300 320 C 380 320 450 328 450 346 C 450 368 380 378 300 378 C 220 378 150 368 150 346 Z", "#d63f5a", .4, 40))
    o.append(p.piece("M 166 348 C 168 336 230 330 300 330 C 370 330 432 336 434 348 C 430 364 370 370 300 370 C 230 370 170 364 166 348 Z", CHOC, .3, 40))
    o.append(q.piece("M -112 -108 C -96 -136 96 -138 112 -108 C 128 -60 128 70 114 128 C 60 150 -60 150 -114 128 C -128 70 -128 -60 -112 -108 Z", "#fff8f4", 1.2, 36))
    o.append(q.piece("M -104 -106 C -92 -128 92 -130 104 -106 C 92 -86 -92 -84 -104 -106 Z", "#ffffff", .5, 30))
    o += q.cheeks(76, 34, 20) + q.grin(0, 28, 62, 40)
    # a woolly hat
    o.append(q.piece("M -104 -96 C -108 -164 -56 -194 0 -194 C 56 -194 108 -164 104 -96 C 60 -112 -60 -112 -104 -96 Z", "#55b8f0", 1.1, 34))
    o += [q.mark([(x, -118), (x * .9, -146), (x * .6, -178)], "#2f8fd0", 8) for x in (-66, -24, 24, 66)]
    o.append(q.piece("M -116 -92 C -60 -122 60 -122 116 -92 C 122 -76 118 -64 110 -60 C 60 -88 -60 -88 -110 -60 C -118 -64 -122 -76 -116 -92 Z", "#ffffff", .9, 34))
    o.append(q.piece(fluff(0, -198, 24, 9, p.rnd), "#ffffff", 1.0, 20))
    mug = "M 146 346 C 200 372 400 372 454 346 C 460 420 452 494 424 536 C 380 556 220 556 176 536 C 148 494 140 420 146 346 Z"
    o.append(p.piece(mug, "#ff6f85", 1.2, 40))
    o.append(p.piece("M 144 342 C 200 368 400 368 456 342 L 456 366 C 400 392 200 392 144 366 Z", "#ffa3b1", .5, 40))
    o.append(p.piece(heart(300, 458, 48), "#ffffff", .6, 30))
    for x in (206, 394):
        o.append(p.piece(f"M {x - 23} 322 C {x - 20} 304 {x + 20} 304 {x + 23} 322 C {x + 28} 356 {x + 22} 382 {x} 382 C {x - 22} 382 {x - 28} 356 {x - 23} 322 Z", "#fff8f4", 1.1, 22))
    steam = lambda x, y, s: p.piece(limb([(x + 9 * s * math.sin(t / 2.1), y - 9 * s * t) for t in range(11)], 18, 8), "#c4e2fa", .5, cut=False)
    for k, (x, y, s) in enumerate(((158, 322, 1.05), (440, 322, 1.05), (478, 300, .7))):
        o.append(move("bob", (x, y), steam(x, y, s), delay=-1.2 * k))
    return o + q.eyes((-46, -8), (46, -8), r=1.15, iris="#8a5034")


def cupcake():
    p = Paper(113)
    q = Pose(p, 300, 408)
    o = [p.piece(limb([(170, 420), (112, 440), (88, 488)], 30, 26), "#c98a54", .9), move("wave", (430, 420), p.piece(limb([(396, 426), (440, 418), (492, 392), (512, 336)], 30, 26), "#c98a54", .9) + p.piece(ellipse(514, 326, 21, 20), "#ffffff", .8, 18)),
         p.piece(ellipse(84, 496, 21, 20), "#ffffff", .8, 18)]
    o += shoe(p, 246, 540, -1, "#ff5f8f", s=.8) + shoe(p, 354, 540, 1, "#ff5f8f", s=.8)
    # the case, with its pleats
    case = "M 158 322 L 442 322 L 406 526 C 380 538 220 538 194 526 Z"
    o.append(p.piece(case, "#5cc8e8", 1.1, 60))
    for k in range(7):
        a, b = 176 + 41.5 * k, 206 + 31 * k
        o.append(p.flat(f"M {a - 9} 330 L {a + 9} 330 L {b + 7} 528 L {b - 7} 528 Z", "#a6e6f7", .9))
    # the frosting, in three big dollops
    o.append(p.piece("M 126 330 C 104 288 140 244 184 246 C 240 226 360 226 416 246 C 460 244 496 288 474 330 C 466 360 430 362 412 342 C 396 372 352 372 338 346 C 322 374 278 374 262 346 C 248 372 204 372 188 342 C 170 362 134 360 126 330 Z", "#ff9fc9", 1.2, 40))
    o.append(p.piece("M 168 254 C 152 216 186 178 224 182 C 262 166 338 166 376 182 C 414 178 448 216 432 254 C 400 278 200 278 168 254 Z", "#ffb6d7", 1.0, 40))
    o.append(p.piece("M 214 190 C 204 156 238 126 268 120 C 288 106 316 104 332 118 C 364 126 396 156 386 190 C 350 210 250 210 214 190 Z", "#ffcde4", 1.0, 40))
    o += [p.mark([(196, 226), (246, 240), (300, 243)], "#ff86bb", 7), p.mark([(150, 304), (210, 318), (270, 321)], "#ff7db5", 7), p.mark([(238, 170), (270, 180), (304, 182)], "#ff9fcb", 6)]
    # a cherry on top
    o.append(p.mark([(300, 70), (306, 52), (326, 40)], "#4f9a4a", 9))
    o.append(p.piece("M 324 42 C 344 24 376 28 390 44 C 374 62 344 62 324 42 Z", "#6cc05c", .8, 24))
    o.append(p.piece("M 300 62 C 318 54 346 66 346 94 C 346 122 324 138 300 138 C 276 138 254 122 254 94 C 254 66 282 54 300 62 Z", "#ee2f4d", 1.1, 26))
    o.append(p.flat(ellipse(280, 86, 8, 13, 30), "#ffffff", .75))
    o += sprinkles(Pose(p, 0, 0), ((222, 212, 30), (380, 218, -40), (330, 206, 80), (166, 286, -30), (420, 276, 30), (438, 316, -50), (346, 294, 20), (238, 284, 70), (334, 152, 30), (262, 146, -40)), SPRINKLE)
    o += [q.piece(ellipse(0, 28, 104, 66), "#e6f9fe", .3, 30)]
    o += q.cheeks(74, 44, 17) + q.smile(0, 44, 46)
    return o + q.eyes((-42, 14), (42, 14), r=1.05, iris="#2f7fa8")


def donut():
    p = Paper(127)
    q = Pose(p, 300, 268, 1, 4)
    hole = ellipse(0, -46, 46, 44)
    o = [p.piece(limb([(150, 330), (96, 350), (70, 306)], 32, 28), "#dc9c58", .9), p.piece(limb([(450, 330), (504, 350), (530, 306)], 32, 28), "#dc9c58", .9),
         p.piece(ellipse(66, 298, 22, 21), "#ffffff", .8, 18), p.piece(ellipse(534, 298, 22, 21), "#ffffff", .8, 18)]
    for x, way in ((238, -1), (362, 1)):
        o.append(p.piece(limb([(x, 440), (x + 4 * way, 480), (x + 6 * way, 520)], 32, 30), "#dc9c58", .8))
        o += shoe(p, x + 4 * way, 534, way, "#7a6cf0")
    o.append(q.piece(ellipse(0, 6, 210, 204) + " " + hole, "#e8ad68", 1.2, 40, cut=False))
    icing = []
    for k in range(48):
        a = math.tau * k / 48
        r = 180 + 13 * math.sin(a * 9) + 5 * math.sin(a * 4 + 1)
        icing.append((r * math.cos(a), r * .97 * math.sin(a)))
    ring = "M " + " L ".join(f"{x:.1f} {y:.1f}" for x, y in icing) + " Z"
    o.append(q.piece(ring + " " + ellipse(0, -46, 62, 59), "#ff7fb8", 1.0, 20, cut=False))
    o += sprinkles(q, ((-132, -66, 40), (-98, -122, -20), (-38, -150, 70), (34, -152, 10), (96, -124, 50), (138, -66, -40), (-150, 4, 80), (152, 6, 100), (-136, 78, 20), (136, 80, -20), (-78, 142, 50), (78, 142, -50), (0, 160, 0), (-86, -66, 80), (88, -62, 100)), SPRINKLE, 28, 12)
    o += [q.shine(-146, -100, 11, 30, 42, .6)]
    o += q.cheeks(102, 78, 21, "#ff4f8f") + q.grin(0, 74, 66, 44)
    return o + q.eyes((-60, 42), (60, 42), r=1.3, iris="#7a3f9c")


def wrapped_sweet():
    p = Paper(131)
    q = Pose(p, 300, 270, 1, -6)
    mint, dark, pale = "#35c9a0", "#1f9d80", "#d6fbef"
    fan = "M 0 -24 C 40 -60 78 -92 118 -104 L 112 -66 L 140 -58 L 122 -28 L 150 -10 L 124 14 L 142 42 L 112 52 L 120 92 C 78 82 40 54 0 24 Z"
    o = []
    for way, how in ((-1, "flap"), (1, "flapr")):
        x, y = q.at(way * 142, 0)
        f = Pose(p, x, y, 1.0, -6)
        part = f.piece(place(fan, way=way), pale, 1.0, 60) + "".join(f.mark([(way * a, b) for a, b in pts], mint, 9) for pts in ([(14, -10), (60, -44), (104, -76)], [(16, 0), (70, -8), (120, -12)], [(14, 10), (60, 38), (102, 66)]))
        o.append(move(how, (x, y), part))
    for x, way, foot in ((258, -1, 500), (346, 1, 520)):
        o.append(p.piece(limb([(x, 400), (x - 10 * way, 450), (x + 6 * way, foot)], 30, 28), dark, .8))
        o += shoe(p, x + 4 * way, foot + 16, way, "#ff7a45")
    o.append(q.piece(ellipse(0, 0, 164, 160), "#ffffff", 1.2, 34))
    o += [q.piece(w, mint, .3, 24) for w in wedges(0, 0, 60, 161, 14, 64, 0)]
    for way in (-1, 1):
        o.append(q.piece(ellipse(way * 156, 0, 11, 26), mint, .7, 20))
    o.append(q.piece(ellipse(0, 4, 106, 100), "#f4fffb", .9, 30))
    o += q.cheeks(68, 36, 18) + q.grin(0, 30, 60, 38)
    o.append(q.shine(-104, -92, 13, 30, 44, .8))
    # crinkle, crinkle
    o += [p.mark(pts, "#ff7a45", 11) for pts in ([(110, 120), (92, 104), (86, 82)], [(146, 88), (136, 70), (138, 50)], [(490, 108), (508, 92), (514, 70)], [(456, 78), (464, 58), (460, 38)])]
    return o + q.eyes((-42, -4), (42, -4), r=1.15, iris="#1f8f78")


def gingerbread():
    p = Paper(137)
    c, ice = "#c9803f", "#fff8ee"
    h = Pose(p, 292, 184, 1, -4)
    o = []
    # a candy cane as tall as he is, one hand round it
    cane = [(462, 548), (462, 440), (462, 300), (462, 214), (498, 164), (542, 186), (548, 226)]
    o.append(p.piece(limb(cane, 38, 36), "#ffe3e8", 1.1, 50))
    for x, y, a in ((462, 512, -28), (462, 462, -28), (462, 412, -28), (462, 312, -28), (462, 262, -28), (470, 202, 14), (506, 170, 74), (541, 194, -24)):
        t = math.radians(a)
        o.append(p.piece(limb([(x - 17 * math.cos(t), y - 17 * math.sin(t)), (x, y), (x + 17 * math.cos(t), y + 17 * math.sin(t))], 17, 17), "#ee3550", .2, 20))
    o.append(move("wave", (212, 350), p.piece(limb([(250, 352), (166, 338), (110, 284)], 70, 60), c, 1.0) + p.mark([(104, 318), (118, 306), (124, 288), (142, 278)], ice, 9)))
    o.append(p.piece("M 292 290 C 348 290 372 326 372 380 C 374 420 380 452 396 504 C 402 540 382 556 352 554 C 324 552 316 530 306 496 L 292 470 L 276 496 C 262 530 252 552 224 554 C 194 556 180 538 188 504 C 204 452 208 420 210 380 C 212 326 236 290 292 290 Z", c, 1.1, 36))
    o += [p.mark([(196, 516), (212, 526), (226, 516), (244, 526), (258, 516)], ice, 10), p.mark([(328, 516), (342, 526), (358, 516), (372, 526), (388, 516)], ice, 10)]
    o.append(p.join(p.piece(limb([(322, 356), (404, 392), (474, 350)], 64, 58), c, .8), 318, 356, 44))
    o.append(p.mark([(428, 340), (434, 358), (424, 372), (430, 390)], ice, 9))
    o += [p.piece(ellipse(290, y, 15, 15), col, .8, 14) for y, col in ((392, "#ee3550"), (438, "#4fc06a"))]
    o.append(h.piece("M 0 -132 C 82 -132 132 -78 132 -2 C 132 72 80 118 0 118 C -80 118 -132 72 -132 -2 C -132 -78 -82 -132 0 -132 Z", c, 1.2, 36))
    # icing hair, a squiggle
    o.append(h.mark([(-88, -66), (-68, -92), (-50, -72), (-30, -104), (-8, -82), (14, -108), (36, -82), (56, -98), (76, -68), (92, -74)], ice, 14))
    o += h.cheeks(86, 32, 20, "#ff8a7a") + h.grin(0, 32, 64, 42)
    o += bow(p, 286, 318, .72, "#4fc06a", "#2f9a4c", -3, ends=False)
    return o + h.eyes((-50, -10), (50, -10), r=1.18, iris="#7a4526")


def ice_cream():
    p = Paper(139)
    q = Pose(p, 300, 292)
    o = []
    # the wafer and the cherry behind the top scoop
    wafer = "M 322 136 L 436 22 C 446 16 466 32 464 44 L 362 176 Z"
    o.append(p.piece(wafer, "#e8ad68", .9, 60))
    o.append(p.only("".join(p.mark([(x - 26, y - 20), (x, y), (x + 26, y + 20)], "#c9803f", 6) for x, y in ((432, 58), (410, 82), (388, 106), (366, 130))) + p.mark([(340, 160), (396, 96), (452, 30)], "#c9803f", 6), wafer))
    o.append(p.piece("M 196 366 L 404 366 L 318 562 C 312 574 288 574 282 562 Z", "#e8ad68", 1.1, 60))
    cone = "M 200 366 L 400 366 L 316 560 C 312 570 288 570 284 560 Z"
    lines = "".join(p.mark([(x - 60 * w, 350), (x, 460), (x + 60 * w, 570)], "#c9803f", 9) for w in (1, -1) for x in range(180, 430, 40))
    o.append(p.only(lines, cone))
    # mint on top, vanilla, then the big strawberry one with the face
    o.append(p.piece("M 300 60 C 356 60 392 98 390 146 C 392 172 368 178 354 168 C 340 184 318 182 304 170 C 288 184 262 184 250 168 C 232 178 208 170 210 146 C 208 98 244 60 300 60 Z", "#8fe3bf", 1.0, 34))
    o += [p.piece(ellipse(x, y, 8, 6, t), CHOC_DARK, .3, 12) for x, y, t in ((260, 110, 20), (300, 92, -10), (340, 116, 30), (286, 138, 0), (324, 146, -20))]
    o.append(p.piece("M 300 128 C 370 128 414 170 412 224 C 414 252 388 260 372 246 C 354 264 326 262 312 248 C 294 264 262 264 246 246 C 226 260 188 252 188 224 C 186 170 230 128 300 128 Z", "#ffeaa6", 1.0, 34))
    o.append(p.piece("M 300 196 C 392 196 444 250 442 318 C 444 356 414 368 396 348 C 382 384 344 388 328 360 C 318 402 272 404 262 364 C 246 390 210 384 200 350 C 184 368 154 354 158 318 C 156 250 208 196 300 196 Z", "#ff94b4", 1.2, 36))
    o.append(p.piece("M 300 14 C 316 6 340 18 338 42 C 338 64 320 76 300 76 C 280 76 262 64 262 42 C 260 18 284 6 300 14 Z", "#ee2f4d", 1.0, 24))
    o += [p.flat(ellipse(284, 34, 7, 11, 30), "#ffffff", .75), p.mark([(300, 16), (292, 4), (296, -6)], "#4f9a4a", 7)]
    o += [q.shine(-104, -42, 12, 28, 40, .55), p.flat(ellipse(222, 176, 9, 18, 46), "#ffffff", .6), p.flat(ellipse(240, 96, 8, 15, 46), "#ffffff", .6)]
    o += q.cheeks(88, 32, 20, "#ff5f8f") + q.grin(0, 26, 64, 42)
    o += twinkles(p, (118, 150, 22), (496, 220, 22), (110, 440, 16), (478, 430, 18), colour="#ffe27a")
    return o + q.eyes((-52, -8), (52, -8), r=1.2, iris="#a33a5a")


def snail():
    p = Paper(149)
    body, belly = "#b9a4f7", "#e6dcff"
    h = Pose(p, 168, 300, 1, -4)
    o = []
    # eye stalks behind the head
    o += [h.piece(limb([(-34, -60), (-46, -110), (-58, -150)], 24, 18), body, .9), h.piece(limb([(34, -60), (42, -112), (56, -150)], 24, 18), body, .9)]
    o += [h.piece(ellipse(-60, -162, 24, 23), "#ff8fc0", 1.0, 18), h.piece(ellipse(58, -162, 24, 23), "#ff8fc0", 1.0, 18)]
    # one soft foot from the chin to the tail
    o.append(p.piece("M 96 330 C 92 400 74 470 96 512 C 150 540 420 540 540 524 C 560 514 540 496 508 490 C 440 476 400 470 340 440 C 288 420 252 380 240 320 Z", body, 1.1, 38))
    o.append(p.piece("M 100 506 C 180 524 420 526 530 516 C 548 518 548 530 530 534 C 420 550 160 550 104 530 C 92 522 92 512 100 506 Z", belly, .6, 40))
    # the lollipop house, on its stick
    s = Pose(p, 374, 288)
    o.append(p.piece(limb([(470, 180), (520, 126), (546, 100)], 22, 20), "#9fd8f7", .9))
    o.append(s.piece(ellipse(0, 0, 184, 184), "#ff5f9e", 1.2, 34))
    o.append(s.piece(limb(swirl(0, 0, 10, 160, 2.6, 200), 34, 40), "#ffe27a", .6, 40))
    o.append(s.shine(-104, -108, 14, 36, 44, .7))
    door = Pose(p, 398, 414)
    o += [door.piece("M -34 50 L -34 -4 C -34 -42 34 -42 34 -4 L 34 50 Z", "#4fc6d8", .9, 40), door.piece(ellipse(16, 14, 6, 6), "#ffe27a", .4, 10), door.piece(heart(0, -12, 12), "#ffffff", .3, 14)]
    o.append(h.piece("M 0 -96 C 68 -96 106 -52 106 4 C 106 62 66 98 0 98 C -66 98 -106 62 -106 4 C -106 -52 -68 -96 0 -96 Z", body, 1.1, 34))
    o += h.cheeks(70, 38, 18) + h.grin(0, 34, 56, 36)
    o += twinkles(p, (276, 82, 22), (548, 300, 20), (66, 456, 14), (552, 430, 16), colour="#ffe27a")
    return o + h.eyes((-44, -2), (44, -2), r=1.2, iris="#6a4fc0")


def candyfloss_sheep():
    p = Paper(151)
    pink, blue, lilac, face = "#ffaed6", "#a5dcff", "#d6bcff", "#fff1e0"
    h = Pose(p, 206, 262, 1, -4)
    o = []
    for x, tone in ((222, "#d9b9a0"), (404, "#d9b9a0"), (274, "#ecd0b8"), (456, "#ecd0b8")):
        o.append(p.piece(limb([(x, 440), (x, 490), (x, 528)], 36, 34), tone, .9))
        o.append(p.piece(ellipse(x + 1, 540, 26, 16), "#8a6cc0", .7, 20))
    puffs = [(440, 316, 82, blue), (478, 384, 66, pink), (410, 420, 74, lilac), (322, 430, 76, blue), (244, 412, 72, pink), (300, 256, 78, lilac), (380, 262, 80, pink), (190, 356, 70, lilac), (344, 344, 104, "#ffc6e2")]
    for x, y, r, c in puffs:
        o.append(p.piece(fluff(x, y, r * .9, 10, p.rnd), c, .9, 20))
    for x, y, r in ((424, 304, 34), (332, 424, 34), (470, 384, 28), (366, 356, 44), (394, 256, 28)):
        o.append(p.piece(limb(swirl(x, y, 3, r * .8, 1.35, 40, 30), 6, 10), "#ffffff", .2, cut=False))
    o += [h.piece(place("M -76 -22 C -116 -46 -156 -34 -160 -10 C -152 16 -112 26 -80 14 Z", way=w), "#ecd0b8", 1.0, 26) for w in (1, -1)]
    o += [h.piece(place("M -92 -14 C -116 -26 -138 -20 -142 -8 C -134 4 -112 8 -94 4 Z", way=w), "#ffb0c4", .3, 20) for w in (1, -1)]
    o.append(h.piece("M 0 -98 C 64 -98 92 -54 90 -4 C 90 34 78 64 60 88 C 40 110 -40 110 -60 88 C -78 64 -90 34 -90 -4 C -92 -54 -64 -98 0 -98 Z", face, 1.2, 34))
    for x, y, r, c in ((-58, -88, 40, pink), (58, -88, 40, lilac), (0, -112, 48, blue), (-24, -80, 30, lilac), (28, -80, 30, pink)):
        o.append(h.piece(fluff(x, y, r * .86, 8, p.rnd), c, .8, 16))
    o += h.cheeks(62, 38, 17) + h.smile(0, 62, 42)
    o.append(h.piece("M -14 38 C -8 32 8 32 14 38 C 12 48 5 52 0 52 C -5 52 -12 48 -14 38 Z", "#ff8fb0", .5, 12))
    # sugar in the air
    o += twinkles(p, (84, 118, 28), (330, 110, 24), (516, 190, 28), (560, 300, 18), (74, 420, 20), colour="#ffe27a")
    return o + h.eyes((-40, 4), (40, 4), r=1.15, iris="#8a5fd0")


def chocolate_dragon():
    p = Paper(157)
    c, dark, cream, pink = "#9a5a38", "#6a3824", "#ffe3bd", "#ff86b6"
    h = Pose(p, 292, 212, 1, -3)
    o = []
    wingpath = "M 0 30 C 10 -50 60 -118 146 -146 C 168 -120 172 -92 160 -66 C 188 -52 196 -20 180 6 C 156 0 142 8 134 28 C 112 18 92 26 84 46 C 60 34 30 36 0 30 Z"
    for way, x in ((-1, 208), (1, 380)):
        part = p.piece(place(wingpath, x, 396, 1.0, way), pink, 1.0, 40)
        part += "".join(p.mark([(x + way * a, 396 + b) for a, b in pts], "#e0559a", 8) for pts in ([(16, 14), (70, -66), (136, -122)], [(22, 20), (88, -34), (150, -56)], [(26, 24), (90, 2), (160, 2)]))
        o.append(move("flap" if way < 0 else "flapr", (x, 396), part))
    t = p.piece(limb([(366, 508), (440, 536), (500, 510), (516, 450), (498, 408)], 62, 20), c, 1.0)
    t += p.piece(heart(494, 390, 36), "#ffd34d", .9, 30)
    o.append(move("sway", (380, 510), t))
    for x, way in ((204, -1), (388, 1)):
        o.append(p.piece(ellipse(x, 516, 54, 34, 8 * way), c, 1.0, 28))
        o += [p.piece(ellipse(x + way * d, 532 - abs(d - 20) * .15, 10, 13), cream, .5, 12) for d in (4, 24, 44)]
    o.append(p.piece("M 296 300 C 366 300 400 350 408 414 C 414 486 384 540 296 540 C 208 540 178 486 184 414 C 192 350 226 300 296 300 Z", c, 1.1, 36))
    o.append(p.piece("M 296 344 C 340 344 360 384 362 430 C 362 486 336 516 296 516 C 256 516 230 486 230 430 C 232 384 252 344 296 344 Z", cream, .5, 30))
    o += [p.mark([(296 - w, y), (296 - w / 2, y + 9), (296, y + 12), (296 + w / 2, y + 9), (296 + w, y)], "#e3a96e", 7) for y, w in ((394, 48), (430, 54), (466, 50))]
    for x, way in ((206, -1), (386, 1)):
        o.append(p.join(p.piece(limb([(x + 6 * -way, 372), (x + 4 * way, 410), (x - 24 * way, 444)], 44, 38), "#a96642", .9), x, 374, 40))
        o += [p.piece(ellipse(x - 24 * way + d, 459 - abs(d) * .3, 7, 10), cream, .5, 12) for d in (-13, 0, 13)]
    # curled horns of white chocolate, and fins for ears
    for way in (-1, 1):
        o.append(h.piece(place("M 40 -92 C 44 -140 74 -176 118 -174 C 146 -172 156 -150 146 -134 C 138 -146 124 -146 114 -136 C 98 -120 94 -98 92 -74 Z", way=way), cream, 1.0, 26))
        o += [h.mark([(way * u, v) for u, v in pts], "#e3a96e", 6) for pts in ([(48, -112), (68, -110), (92, -100)], [(60, -138), (80, -132), (102, -122)])]
        fin = "M 104 -36 C 134 -62 166 -84 206 -92 C 200 -74 192 -60 182 -50 C 198 -46 208 -36 212 -24 C 196 -22 184 -16 176 -6 C 184 4 184 16 180 26 C 150 24 126 18 108 14 Z"
        o.append(h.piece(place(fin, way=way), pink, .9, 60))
        o += [h.mark([(way * u, v) for u, v in pts], "#e0559a", 6) for pts in ([(122, -24), (154, -46), (184, -70)], [(124, -12), (156, -22), (190, -28)], [(124, 0), (146, 6), (166, 14)])]
    o.append(h.piece("M 0 -124 C 82 -124 134 -74 134 -8 C 134 34 116 58 104 82 C 88 122 48 134 0 134 C -48 134 -88 122 -104 82 C -116 58 -134 34 -134 -8 C -134 -74 -82 -124 0 -124 Z", c, 1.2, 36))
    o.append(h.piece("M -108 -68 C -76 -120 -40 -128 0 -128 C 40 -128 76 -120 108 -68 C 112 -44 90 -40 82 -58 C 74 -30 48 -30 42 -58 C 34 -22 4 -22 -2 -58 C -10 -34 -36 -34 -42 -60 C -52 -30 -80 -34 -84 -58 C -92 -40 -112 -46 -108 -68 Z", pink, .9, 34))
    o += sprinkles(h, ((-62, -92, 30), (-22, -106, -40), (22, -92, 20), (62, -96, 80), (88, -72, 30), (-88, -70, 90)), SPRINKLE, 18, 8)
    o.append(h.piece("M 0 52 C 42 48 70 64 70 86 C 68 112 38 122 0 122 C -38 122 -68 112 -70 86 C -70 64 -42 48 0 52 Z", cream, .5, 30))
    o += [h.mark([(w * 20, 64), (w * 18, 69), (w * 19, 74)], dark, 9) for w in (-1, 1)]
    o += [h.piece(ellipse(x, 2, 32, 37), "#ffe9d0", .3, 24) for x in (-58, 58)] + h.cheeks(104, 42, 18, "#ff8f9c") + h.grin(0, 84, 56, 30)
    o += [h.piece(place("M 13 85 L 25 84 L 20 97 Z", way=w), "#ffffff", .2, cut=False) for w in (-1, 1)]
    # warm sprinkles in the air
    for k, (x, y, turn) in enumerate(((78, 118, 30), (118, 62, -40), (44, 190, 70), (552, 232, 20), (486, 62, -30))):
        o.append(move("bob", (x, y), "".join(sprinkles(Pose(p, 0, 0), ((x, y, turn),), ["#ff6f9f", "#ffb52b", "#4fc6f0", "#7ad07a", "#a47bf5"][k:], 34, 15)), delay=-.7 * k))
    o += twinkles(p, (536, 150, 24), (66, 286, 18), colour="#ffe27a")
    return o + h.eyes((-58, 2), (58, 2), r=1.22, iris="#b0502f")


def candy_castle():
    p = Paper(163)
    pink, cream, mint, lilac = "#ff9ac4", "#fff3e0", "#8fe3c4", "#c9b0ff"
    q = Pose(p, 300, 420)
    o = [p.piece(cloud(300, 568, 520, 110), "#ffffff", 1.0, 44)]

    def flag(x, y, colour):
        return [p.piece(limb([(x, y + 40), (x, y)], 7, 7), "#c98a54", .5), move("flutter", (x, y + 14), p.piece(f"M {x} {y} L {x + 48} {y + 15} L {x} {y + 32} Z", colour, .7, 60, slip=.4))]

    def tower(x, top, bottom, w, wall, roof, dots, flagcolour, lift=1.0):
        a = w / 2
        t = flag(x, top - w * 1.22 - 34, flagcolour)
        t.append(p.piece(f"M {x - a} {top} L {x + a} {top} L {x + a + 3} {bottom} L {x - a - 3} {bottom} Z", wall, lift, 60))
        # an upside-down cone for a roof, icing dripping from it
        t.append(p.piece(f"M {x} {top - w * 1.25:.0f} C {x + 10} {top - w * 1.2:.0f} {x + a + 12} {top - 12} {x + a + 18} {top + 6} L {x - a - 18} {top + 6} C {x - a - 12} {top - 12} {x - 10} {top - w * 1.2:.0f} {x} {top - w * 1.25:.0f} Z", roof, 1.0, 60))
        e = a + 22
        t.append(p.piece(f"M {x - e} {top - 6} C {x - a} {top - 18} {x + a} {top - 18} {x + e} {top - 6} C {x + e + 4} {top + 20} {x + e * .66} {top + 24} {x + e * .6} {top + 8} C {x + e * .5} {top + 36} {x + e * .16} {top + 36} {x + e * .1} {top + 8} "
                         f"C {x} {top + 28} {x - e * .34} {top + 28} {x - e * .4} {top + 8} C {x - e * .5} {top + 32} {x - e} {top + 26} {x - e} {top - 6} Z", "#ffffff", .8, 24))
        t += [p.piece(ellipse(x + dx * a, top - dy * w, 7, 7), c, .4, 12) for dx, dy, c in dots]
        return t

    def window(x, y, r=17):
        return [p.piece(f"M {x - r} {y + r * 1.3} L {x - r} {y - r * .2} C {x - r} {y - r * 1.5} {x + r} {y - r * 1.5} {x + r} {y - r * .2} L {x + r} {y + r * 1.3} Z", "#a0609a", .3, 40),
                p.piece(f"M {x - r + 5} {y + r * 1.3 - 4} L {x - r + 5} {y - r * .1} C {x - r + 5} {y - r * 1.1} {x + r - 5} {y - r * 1.1} {x + r - 5} {y - r * .1} L {x + r - 5} {y + r * 1.3 - 4} Z", "#ffe27a", .2, 40)]

    dots = ((-.1, .3, "#ffffff"), (.4, .18, "#ffe27a"), (-.5, .16, "#8fe3ff"), (.05, .7, "#ffe27a"), (.1, .5, "#8fe3ff"))
    o += tower(300, 196, 420, 116, lilac, "#ff5f8f", dots, "#ffd93d")
    o += tower(142, 290, 520, 92, mint, "#a47bf5", dots, "#ff5f8f") + tower(458, 290, 520, 92, mint, "#a47bf5", dots, "#ff5f8f")
    o += window(300, 262, 21) + window(142, 356) + window(458, 356)
    # the wall, with the castle's own face
    o.append(p.piece("M 176 334 L 176 308 L 212 308 L 212 330 L 246 330 L 246 308 L 282 308 L 282 330 L 318 330 L 318 308 L 354 308 L 354 330 L 388 330 L 388 308 L 424 308 L 424 334 L 430 536 C 380 546 220 546 170 536 Z", pink, 1.2, 80, slip=.5))
    o += [p.piece(ellipse(x, 346, 9, 9), c, .5, 12) for x, c in ((200, "#ffe27a"), (240, "#ffffff"), (280, "#8fe3ff"), (320, "#ffffff"), (360, "#ffe27a"), (400, "#ffffff"))]
    o += q.cheeks(92, 24, 20, "#ff5f8f")
    # an open gate for a mouth, with a red carpet for a tongue
    o.append(p.piece("M 250 542 L 250 484 C 250 436 350 436 350 484 L 350 542 Z", cream, .9, 50))
    o.append(p.piece("M 262 544 L 262 488 C 262 450 338 450 338 488 L 338 544 Z", "#8e2f45", .3, 50))
    o.append(p.piece("M 280 544 L 284 512 C 290 502 310 502 316 512 L 320 544 C 326 556 330 562 334 570 L 266 570 C 270 562 274 556 280 544 Z", "#ff5f7f", .5, 40))
    # candy canes and lollipops at the gate
    for way in (-1, 1):
        x = 300 + way * 150
        o.append(p.piece(limb([(x, 556), (x, 500), (x, 462)], 12, 12), "#ffffff", .8))
        l = Pose(p, x, 436, 1)
        o.append(l.piece(ellipse(0, 0, 38, 38), "#ffb52b" if way < 0 else "#4fc6f0", 1.0, 18))
        o.append(l.piece(limb(swirl(0, 0, 3, 31, 2.1, 90, 40), 7, 9), "#ffffff", .3, 14))
    o.append(p.piece(cloud(98, 576, 170, 56), "#ffffff", .9, 34))
    o.append(p.piece(cloud(502, 576, 170, 56), "#ffffff", .9, 34))
    o += twinkles(p, (60, 170, 30), (540, 170, 30), (216, 96, 22), (392, 104, 20), (54, 420, 18), (548, 420, 18), colour="#ffe27a")
    return o + q.eyes((-54, -6), (54, -6), r=1.15, iris="#b0407a")


VIEW = {"chocolate-dragon": "-25 -25 650 650", "wrapped-sweet": "-30 -20 660 660", "ice-cream": "-20 -36 640 640", "cupcake": "-8 -8 620 620", "marshmallow": "-20 -36 640 640", "candy-castle": "-20 -28 640 640"}
DRAW = {"lolly": lolly, "gummy-bear": gummy_bear, "marshmallow": marshmallow, "cupcake": cupcake, "donut": donut, "wrapped-sweet": wrapped_sweet,
        "gingerbread": gingerbread, "ice-cream": ice_cream, "snail": snail, "candyfloss-sheep": candyfloss_sheep, "chocolate-dragon": chocolate_dragon,
        "candy-castle": candy_castle}
