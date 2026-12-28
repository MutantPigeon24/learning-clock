"""The mock-up's characters, on 600 x 600 canvases. draw(asleep) -> parts, back to front."""
import math
import paper  # noqa: F401
from kit import Paper, ellipse, flip, group, limb, move, place, ribbon, smooth, spikes, turned
from parts import BLUSH, Pose, cloud, flower, heart, star, twinkles
import unicorns as U
from candyland import CANDY

def feet(p, colour, spots, rx=44, ry=26):
    return [p.piece(ellipse(x, y, rx, ry, t), colour, 1.0, 22) for x, y, t in spots]

# ---------- Sky: a bluebird pilot ----------
def bird(asleep=False):
    p = Paper(5); h = Pose(p, 300, 262)
    B, B2, PALE, OR = "#3f8fe6", "#2a6cc0", "#fff3dc", "#ff9a2e"
    o = [p.piece("M 418 452 C 470 440 520 452 560 430 C 566 452 548 466 530 470 C 548 474 552 490 536 496 C 500 510 450 512 412 500 Z", B2, .9, 30)]
    o += feet(p, OR, ((246, 556, -6), (354, 556, 6)), 40, 20)
    wing = "M 196 330 C 146 322 96 282 66 226 C 56 206 72 194 88 206 C 76 176 82 158 102 168 C 104 146 122 144 132 166 C 158 214 196 250 236 276 C 250 306 230 334 196 330 Z"
    if asleep:
        o.append(p.piece("M 176 330 C 128 372 110 430 122 486 C 140 500 176 470 200 430 Z", B2, 1.0, 26))
    else:
        o.append(move("wave", (214, 310), p.piece(wing, B2, 1.0, 26) + p.mark([(106, 214), (132, 246), (164, 272)], "#8fc4ff", 7) + p.mark([(128, 192), (150, 222), (176, 248)], "#8fc4ff", 7)))
    for line in ([(300, 150), (286, 110), (300, 70), (330, 62)], [(296, 150), (262, 118), (256, 82), (272, 62)], [(306, 150), (326, 120), (356, 106), (376, 112)]):
        o.append(p.piece(limb(line, 34, 12), B2, .8, 30))
    o.append(p.piece("M 300 122 C 396 120 446 192 448 280 C 452 370 478 432 450 494 C 420 560 180 560 150 494 C 122 432 148 370 152 280 C 154 192 204 120 300 122 Z", B, 1.2, 38))
    o.append(p.piece("M 300 366 C 372 366 404 410 398 462 C 390 526 346 538 300 538 C 254 538 210 526 202 462 C 196 410 228 366 300 366 Z", PALE, .4, 34))
    o += [p.mark([(x - 13, y), (x, y + 9), (x + 13, y)], "#efcf9c", 6) for x, y in ((270, 448), (330, 448), (300, 480), (258, 500), (342, 500))]
    o.append(p.piece("M 300 226 C 330 200 400 206 410 268 C 412 326 350 344 300 326 C 250 344 188 326 190 268 C 200 206 270 200 300 226 Z", PALE, .5, 30))
    o += h.cheeks(100, 46, 18)
    o.append(p.piece("M 300 276 C 326 274 340 290 334 302 C 324 318 312 330 300 334 C 288 330 276 318 266 302 C 260 290 274 274 300 276 Z", OR, 1.0, 22))
    o.append(p.mark([(272, 300), (300, 308), (328, 300)], "#d86f12", 5))
    # goggles pushed up on the forehead
    o.append(p.piece("M 164 212 C 210 176 390 176 436 212 L 440 184 C 392 146 208 146 160 184 Z", "#6b4a34", .8, 40))
    for x in (250, 350):
        o += [p.piece(ellipse(x, 176, 46, 38), "#f2b53c", 1.0, 24), p.piece(ellipse(x, 176, 33, 26), "#a8e4ff", .4, 20), p.flat(ellipse(x - 11, 168, 8, 12, 30), "#ffffff", .9)]
    # red scarf
    tail = p.piece("M 402 372 C 440 372 474 356 512 372 L 500 388 L 520 402 C 480 412 440 408 402 404 Z", "#d23b40", .9, 40)
    o.append(move("flutter", (404, 388), tail))
    o.append(p.piece("M 164 352 C 220 386 380 386 436 352 C 450 372 450 392 440 404 C 380 434 220 434 160 404 C 150 392 150 372 164 352 Z", "#f0565a", 1.1, 34))
    o.append(p.piece(ellipse(404, 386, 25, 23, 10), "#ff7f7c", 1.0, 18))
    o.append(p.piece("M 446 384 C 486 414 500 460 480 508 C 468 524 456 512 454 498 C 444 516 430 512 430 494 C 420 456 424 416 446 384 Z", B2, 1.1, 24))
    return o + p.eyes(asleep, (246, 262), (354, 262), r=1.2) + (p.zeds((440, 150, 1.1), (490, 84, 1.4)) if asleep else [])

def balloon(asleep=False):
    p = Paper(9); o = []
    o += [p.mark([(236, 330), (246, 390), (252, 440)], "#7a5236", 7), p.mark([(364, 330), (354, 390), (348, 440)], "#7a5236", 7)]
    o.append(p.piece("M 300 28 C 424 28 474 124 452 210 C 434 280 384 316 364 352 L 236 352 C 216 316 166 280 148 210 C 126 124 176 28 300 28 Z", "#ff6b6b", 1.2, 40))
    o.append(p.piece("M 300 30 C 392 40 422 130 408 210 C 396 280 356 318 340 351 L 260 351 C 244 318 204 280 192 210 C 178 130 208 40 300 30 Z", "#ffd43b", .7, 40))
    o.append(p.piece("M 300 32 C 340 44 356 130 350 210 C 345 280 324 318 316 350 L 284 350 C 276 318 255 280 250 210 C 244 130 260 44 300 32 Z", "#4dabf7", .7, 40))
    o.append(p.piece("M 232 344 C 270 352 330 352 368 344 L 364 366 C 330 374 270 374 236 366 Z", "#e2504f", .8, 30))
    o.append(p.flat(ellipse(208, 120, 14, 40, 22), "#ffffff", .5))
    c = "#c98a54"
    for x in (258, 342):
        o += [p.piece(ellipse(x, 414, 22, 22), c, .8, 16), p.piece(ellipse(x, 416, 11, 11), "#ffd9b0", .3, 12)]
    o.append(p.piece("M 300 398 C 352 398 374 430 372 464 C 370 510 340 524 300 524 C 260 524 230 510 228 464 C 226 430 248 398 300 398 Z", c, 1.0, 28))
    o.append(p.piece(ellipse(300, 480, 32, 22), "#ffe2c2", .4, 20))
    o += [p.piece(ellipse(300, 469, 12, 9), "#4b2b1f", .4, 10), p.mark([(286, 484), (300, 491), (314, 484)], "#4b2b1f", 5)]
    o.append(p.piece("M 222 506 C 270 514 330 514 378 506 L 366 578 C 330 586 270 586 234 578 Z", "#b5703a", 1.2, 40))
    o += [p.mark([(230, 530), (300, 537), (370, 530)], "#8a4f24", 6), p.mark([(234, 554), (300, 561), (366, 554)], "#8a4f24", 6)]
    o += [p.piece(ellipse(x, 510, 19, 15), c, .9, 14) for x in (250, 350)]
    return o + p.eyes(asleep, (268, 450), (332, 450), r=.75)

def sleepy_cloud(asleep=False):
    p = Paper(14)
    o = [p.piece(cloud(330, 560, 470, 230), "#8fbcf0", 1.0, 44), p.piece(cloud(270, 580, 480, 290), "#ffffff", 1.2, 44)]
    h = Pose(p, 262, 452, .9)
    o += h.cheeks(92, 34, 22) + h.smile(0, 34, 46)
    o.append(p.piece(cloud(430, 592, 260, 100), "#eef5ff", .9, 34))
    return o + p.eyes(asleep, (204, 440), (320, 440), r=1.1) + (p.zeds((430, 270, 1.3), (490, 190, 1.7)) if asleep else [])

# ---------- Blossom: a bunny with a tulip ----------
def tulip(p, x, y, height, colour, dark, s=1.0, lean=0, leaves=True):
    tx, ty = x + lean, y - height
    o = [p.piece(limb([(x, y), (x + lean * .3, y - height * .5), (tx, ty)], 13 * s, 10 * s), "#3f9148", .7, 30)]
    if leaves:
        for way in (1, -1):
            o.append(p.piece(place("M 0 0 C 26 -20 46 -60 44 -104 C 20 -84 0 -50 -6 -4 Z", x, y - 4, s * height / 150, way), "#58b05c" if way > 0 else "#4aa050", .8, 26))
    o.append(p.piece(place("M 0 14 C -36 14 -46 -20 -38 -66 C -26 -60 -18 -52 -14 -44 C -10 -60 -4 -70 0 -76 C 4 -70 10 -60 14 -44 C 18 -52 26 -60 38 -66 C 46 -20 36 14 0 14 Z", tx, ty, s), dark, .8, 24))
    o.append(p.piece(place("M 0 14 C -24 12 -24 -30 0 -62 C 24 -30 24 12 0 14 Z", tx, ty, s), colour, .7, 24))
    return o

def bunny(asleep=False):
    p = Paper(12); h = Pose(p, 292, 284, 1.0, -2)
    C, SH, IN = "#fff4e8", "#f1dcc8", "#ffb3c8"
    o = [p.piece(ellipse(424, 494, 40, 36), "#ffffff", .9, 14)]
    ear = "M -84 -86 C -122 -150 -128 -226 -98 -262 C -62 -262 -36 -180 -34 -106 Z"
    inn = "M -78 -108 C -102 -160 -106 -212 -92 -236 C -70 -226 -54 -170 -52 -118 Z"
    drop = turned(ear, 34, -100, 0)
    for way in (1, -1):
        e, i = place(ear, way=way), place(inn, way=way)
        if way < 0:  # one ear flops
            e = "M 34 -106 C 52 -186 92 -240 146 -232 C 184 -216 186 -170 168 -136 C 154 -136 146 -156 134 -166 C 112 -160 96 -120 84 -86 Z"
            i = "M 56 -118 C 72 -176 100 -214 134 -212 C 144 -200 140 -188 130 -184 C 104 -176 88 -146 76 -108 Z"
        o += [h.piece(e, C, 1.0, 34), h.piece(i, IN, .3, 28)]
    o += feet(p, C, ((222, 548, -8), (366, 548, 8)), 52, 28)
    o.append(p.piece("M 296 340 C 352 340 384 384 394 436 C 406 500 396 536 356 546 C 330 552 262 552 236 546 C 196 536 186 500 198 436 C 208 384 240 340 296 340 Z", C, 1.1, 34))
    o.append(p.piece(ellipse(296, 480, 58, 56), "#ffffff", .3, 26))
    o.append(p.piece(limb([(218, 396), (178, 430), (206, 470)], 46, 40), C, .9))
    # the tulip in her right paw
    o += tulip(p, 432, 540, 190, "#ff7fa5", "#e8436e", 1.05, 14)
    o.append(p.piece(limb([(366, 398), (402, 432), (434, 428)], 46, 40), C, 1.0))
    o.append(p.piece("M 0 -120 C 84 -120 128 -66 126 6 C 122 80 66 112 0 112 C -66 112 -122 80 -126 6 C -128 -66 -84 -120 0 -120 Z".replace("M 0", "M 0") and h.path("M 0 -120 C 84 -120 128 -66 126 6 C 122 80 66 112 0 112 C -66 112 -122 80 -126 6 C -128 -66 -84 -120 0 -120 Z"), C, 1.2, 34))
    o.append(h.piece("M 0 30 C 34 24 58 44 54 66 C 48 88 22 94 0 88 C -22 94 -48 88 -54 66 C -58 44 -34 24 0 30 Z", "#ffffff", .3, 26))
    o += h.cheeks(86, 42, 21) + [h.piece("M 0 52 C -10 46 -17 38 -12 33 C -6 28 6 28 12 33 C 17 38 10 46 0 52 Z", "#f0718f", .5, 12)]
    o += [h.mark([(0, 50), (0, 58), (0, 64)], "#8e2f45", 6), h.mark([(-20, 62), (-10, 70), (0, 64)], "#8e2f45", 6), h.mark([(20, 62), (10, 70), (0, 64)], "#8e2f45", 6)]
    for x, y, r, c in ((-88, -84, 26, "#ff9fb8"), (-40, -112, 30, "#ffffff"), (16, -118, 28, "#ff7fa5"), (64, -104, 26, "#ffe08a")):
        o += flower(p, *h.at(x, y), r, c, "#f5b02e" if c != "#ffe08a" else "#ff7fa5", 5)
    return o + h.eyes((-52, 0), (52, 0), r=1.2, asleep=asleep) + (p.zeds((470, 170, 1.1), (520, 100, 1.4)) if asleep else [])

def bee(asleep=False):
    p = Paper(17); o = []
    for x, t, s in ((232, -28, 1), (352, 24, 1)):
        o.append(move("flap" if x < 300 else "flapr", (292, 230), p.piece(ellipse(x, 160, 62, 104, t), "#e4f4ff", .8, 26) + p.mark([(x + (10 if x < 300 else -10), 230), (x, 180), (x - (14 if x < 300 else -14), 110)], "#b9dcf4", 7)))
    o.append(p.piece("M 474 330 L 530 344 L 478 366 Z", "#3c2b3f", .7, 30))
    o.append(p.piece("M 292 214 C 420 208 492 270 490 346 C 486 430 408 478 292 474 C 176 476 104 424 102 344 C 104 266 176 212 292 214 Z", "#ffc933", 1.2, 36))
    body = "M 292 214 C 420 208 492 270 490 346 C 486 430 408 478 292 474 C 176 476 104 424 102 344 C 104 266 176 212 292 214 Z"
    o += [p.only(p.piece(limb(l, 44, 44), "#4a3348", .4), body) for l in ([(338, 196), (366, 340), (340, 496)], [(430, 206), (452, 340), (428, 484)])]
    for a, b in (((190, 236), (150, 160)), ((246, 220), (236, 144))):
        o += [p.mark([a, ((a[0] + b[0]) / 2 - 10, (a[1] + b[1]) / 2), b], "#4a3348", 9), p.piece(ellipse(b[0], b[1], 14, 14), "#4a3348", .6, 10)]
    h = Pose(p, 220, 340)
    o += h.cheeks(78, 40, 18) + h.grin(0, 36, 44, 28)
    return o + p.eyes(asleep, (176, 326), (266, 326), r=1.05)

def tulips(asleep=False):
    p = Paper(19); o = []
    for x, y, ht, c, d, s, l in ((110, 590, 300, "#c79bf0", "#9a63d8", 1.25, -16), (290, 594, 400, "#ff8fb0", "#e8436e", 1.4, 8), (470, 590, 310, "#ffd65c", "#f0a51e", 1.25, 18), (200, 600, 190, "#ffffff", "#ffd0de", 1.1, -4), (390, 600, 200, "#ff7f6e", "#dd4b42", 1.1, 6)):
        o += tulip(p, x, y, ht, c, d, s, l)
    o += flower(p, 60, 540, 40, "#ffffff", "#f5b02e", 8) + flower(p, 540, 548, 42, "#ffffff", "#f5b02e", 8)
    # ladybird on a leaf
    o += [p.piece(ellipse(300, 486, 22, 18), "#33233a", .6, 12), p.piece(ellipse(312, 510, 34, 28), "#e8343f", .9, 16), p.mark([(312, 484), (312, 510), (312, 536)], "#33233a", 5)]
    o += [p.flat(ellipse(x, y, 6, 6), "#33233a") for x, y in ((298, 502), (326, 502), (296, 520), (328, 520))]
    return o

# ---------- Unicorn ----------
RAIN = ["#ff8fa3", "#ffb86b", "#ffe16b", "#8fe3a8", "#8ec5ff", "#c8a2ff"]
def unicorn(asleep=False):
    p = Paper(61); h = Pose(p, 292, 270, .94, -3); m = [RAIN[0], RAIN[4], RAIN[2], RAIN[5], RAIN[3]]
    o = [U.tail(p, [RAIN[5], RAIN[0], RAIN[4]])]
    o += U.locks(h, m, U.SIDE) + U.locks(h, m[::-1], [U.mirror(l) for l in U.SIDE])
    o += U.sitting(p, "#ffffff", "#e8def8", "#a985ea", "#f6efff")
    o += U.ears(h, "#ffffff", "#ffc2dd")
    f, e = U.face(h, "#ffffff", "#ffeaf4", "#c89ac0", iris="#7a55c8", mouth="smile" if asleep else "grin", asleep=asleep)
    o += f + U.locks(h, [RAIN[0], RAIN[4], RAIN[1]], U.FORELOCK, 48) + U.horn(h)
    o += flower(p, *h.at(70, -92), 30, "#ffe791", "#ff8fa3", 5)
    return o + e + (p.zeds((452, 130, 1.1), (508, 64, 1.3)) if asleep else [])

def castle(asleep=False):
    p = Paper(63); o = []
    if not asleep:
        for i, c in enumerate(RAIN):
            r = 285 - i * 24
            o.append(p.piece(f"M {300 - r} 560 C {300 - r} {560 - r * 1.32} {300 + r} {560 - r * 1.32} {300 + r} 560 Z", c, .5, 44))
        o.append(p.piece("M 160 560 C 160 374 440 374 440 560 Z", "#cfe0ff", .3, 40))
    def tower(x, w, top, col, roof, high):
        a = w / 2
        out = [p.piece(f"M {x - a} 580 L {x - a + 3} {top} L {x + a - 3} {top} L {x + a} 580 Z", col, 1.0, 60, .5)]
        fl = p.piece(f"M {x} {top - high - 44} L {x + 44} {top - high - 30} L {x} {top - high - 14} Z", "#ffd36e", .6, 30, .4)
        out += [p.mark([(x, top - high + 6), (x, top - high - 20), (x, top - high - 46)], "#8b5cf6", 7), move("flutter", (x, top - high - 30), fl)]
        out.append(p.piece(f"M {x - a - 14} {top + 8} C {x - a * .5} {top - high * .4} {x - 8} {top - high * .8} {x} {top - high} C {x + 8} {top - high * .8} {x + a * .5} {top - high * .4} {x + a + 14} {top + 8} C {x + a * .5} {top + 18} {x - a * .5} {top + 18} {x - a - 14} {top + 8} Z", roof, 1.1, 40))
        return out
    o += tower(300, 116, 250, "#f3eaff", "#a77bf0", 130)
    o += tower(168, 92, 356, "#ffffff", "#ff8fc0", 110) + tower(432, 92, 356, "#ffffff", "#ff8fc0", 110)
    wall = "M 200 580 L 200 418 L 226 418 L 226 440 L 252 440 L 252 418 L 280 418 L 280 440 L 320 440 L 320 418 L 348 418 L 348 440 L 374 440 L 374 418 L 400 418 L 400 580 Z"
    o.append(p.piece(wall, "#fff7ff", 1.1, 60, .4))
    o.append(p.piece("M 262 580 L 262 526 C 264 474 336 474 338 526 L 338 580 Z", "#8b5cf6", .6, 30))
    win = "#ffd84f" if asleep else "#c9b4f5"
    for x, y in ((300, 306), (168, 420), (432, 420)):
        if asleep: o.append(p.flat(ellipse(x, y, 44, 48), "#ffe58a", .28))
        o.append(p.piece(f"M {x - 16} {y + 26} L {x - 16} {y - 4} C {x - 14} {y - 30} {x + 14} {y - 30} {x + 16} {y - 4} L {x + 16} {y + 26} Z", win, .4, 24))
    o.append(p.piece(heart(300, 376, 22), "#ff8fc0", .5, 20))
    o += [p.piece(cloud(130, 598, 250, 74), "#ffffff", 1.0, 34), p.piece(cloud(470, 598, 250, 74), "#ffffff", 1.0, 34)]
    return o

def wishing_star(asleep=False):
    p = Paper(67)
    o = [p.piece(limb([(238, 400), (236, 490), (226, 560)], 34, 30), "#f3b52a", .9), p.piece(limb([(362, 400), (364, 490), (374, 560)], 34, 30), "#f3b52a", .9)]
    o += feet(p, "#a77bf0", ((214, 566, 0), (386, 566, 0)), 34, 20)
    pts = [(300 + r * math.cos(math.radians(-90 + 36 * k)), 300 + r * math.sin(math.radians(-90 + 36 * k))) for k in range(10) for r in [(238 if k % 2 == 0 else 142)]]
    o.append(p.piece(smooth([q for a, b in zip(pts, pts[1:] + pts[:1]) for q in (a, ((a[0] * .5 + b[0] * .5), (a[1] * .5 + b[1] * .5)))]), "#ffd84f", 1.3, 40))
    o.append(p.flat(ellipse(236, 190, 12, 30, 28), "#ffffff", .6))
    h = Pose(p, 300, 316)
    o += h.cheeks(92, 34, 22) + (h.smile(0, 34, 44) if asleep else h.grin(0, 28, 54, 36))
    return o + p.eyes(asleep, (246, 300), (354, 300), r=1.15)

# ---------- Hero: a super cat ----------
def hero_cat(asleep=False):
    p = Paper(71); h = Pose(p, 300, 252, .98, 3)
    F, F2, BL, RD, YL = "#f59a3e", "#d9742a", "#2b62e0", "#e0333c", "#ffc93c"
    o = [move("sway", (300, 360), p.piece("M 230 350 C 168 400 112 470 74 548 C 110 540 122 552 138 566 C 160 548 180 552 204 570 C 270 556 340 556 400 570 C 420 552 442 550 462 566 C 480 552 496 542 530 548 C 490 470 432 400 370 350 Z", RD, 1.1, 40))]
    o.append(p.piece(limb([(384, 500), (452, 512), (500, 470), (496, 410)], 34, 22), F, .9))
    if asleep:
        o.append(p.piece(limb([(224, 392), (180, 436), (212, 474)], 48, 42), BL, .9))
    else:
        o.append(move("wave", (222, 384), p.piece(limb([(244, 402), (150, 372), (110, 296)], 50, 44), BL, 1.0) + p.piece(ellipse(104, 272, 34, 32), YL, 1.0, 18) + p.mark([(88, 262), (90, 274), (88, 286)], "#d99a10", 6) + p.mark([(104, 260), (106, 273), (104, 286)], "#d99a10", 6)))
    o.append(p.piece(limb([(366, 396), (428, 420), (392, 478)], 48, 42), BL, .9))
    for x, t in ((250, -4), (350, 4)):
        o += [p.piece(limb([(x, 480), (x, 536)], 64, 58), BL, .9), p.piece(f"M {x - 34} 530 C {x - 12} 538 {x + 12} 538 {x + 34} 530 L {x + 36} 562 C {x + 30} 580 {x - 30} 580 {x - 36} 562 Z", RD, .9, 24)]
    o.append(p.piece("M 300 334 C 352 334 378 372 382 420 C 388 474 378 506 346 512 C 320 516 280 516 254 512 C 222 506 212 474 218 420 C 222 372 248 334 300 334 Z", BL, 1.1, 34))
    o.append(p.piece("M 216 468 C 260 482 340 482 384 468 L 384 494 C 340 508 260 508 217 494 Z", YL, .7, 34))
    o.append(p.piece(ellipse(300, 424, 40, 38), YL, .6, 20)); o.append(p.piece(star(300, 425, 28), RD, .5, cut=False))
    if not asleep: o.append(p.piece(ellipse(384, 478, 24, 20, 20), YL, .9, 16))
    for way in (1, -1):
        o += [h.piece(place("M -116 -30 C -132 -90 -132 -140 -118 -168 C -84 -156 -50 -128 -30 -98 Z", way=way), F, 1.0, 34), h.piece(place("M -102 -70 C -112 -106 -112 -128 -106 -142 C -86 -132 -68 -118 -56 -100 Z", way=way), "#ffc6b0", .3, 26)]
    o.append(h.piece("M 0 -118 C 84 -118 134 -70 134 0 C 134 72 78 108 0 108 C -78 108 -134 72 -134 0 C -134 -70 -84 -118 0 -118 Z", F, 1.2, 34))
    o += [h.piece(limb(l, 22, 8), F2, .3, 20) for l in ([(0, -112), (0, -90), (0, -66)], [(-34, -110), (-32, -92), (-28, -76)], [(34, -110), (32, -92), (28, -76)])]
    # mask
    o.append(h.piece("M 0 -36 C 36 -62 104 -58 136 -34 C 134 -4 126 34 96 40 C 62 46 34 34 0 14 C -34 34 -62 46 -96 40 C -126 34 -134 -4 -136 -34 C -104 -58 -36 -62 0 -36 Z", BL, .7, 34))
    o += [h.piece(ellipse(x, -8, 36, 38), "#ffffff", .3, 24) for x in (-60, 60)]
    o.append(h.piece("M 0 36 C 30 26 58 44 54 66 C 48 88 22 92 0 88 C -22 92 -48 88 -54 66 C -58 44 -30 26 0 36 Z", "#fff0dc", .5, 26))
    o += [h.piece("M 0 56 C -10 50 -16 42 -11 37 C -6 33 6 33 11 37 C 16 42 10 50 0 56 Z", "#e0566e", .5, 12)]
    o += h.smile(0, 66, 40)
    for way in (1, -1):
        o += [h.mark([(way * 62, y), (way * 96, y + d / 2), (way * 128, y + d)], "#fff0dc", 6) for y, d in ((58, -2), (72, 10))]
    return o + h.eyes((-58, -6), (58, -6), r=1.1, iris="#2f9e6f", asleep=asleep) + (p.zeds((470, 150, 1.1), (520, 84, 1.4)) if asleep else [])

def robot(asleep=False):
    p = Paper(73); G, D, YL = "#9fb4d8", "#6f86b3", "#ffc93c"
    o = [p.mark([(300, 150), (302, 110), (300, 76)], D, 13), p.piece(ellipse(300, 66, 24, 24), "#ff5d5d", .9, 14)]
    for x, way in ((250, -1), (350, 1)):
        o += [p.piece(limb([(x, 470), (x + 8 * way, 540)], 36, 32), D, .8), p.piece(ellipse(x + 14 * way, 566, 40, 22), "#e0333c", .9, 18)]
    o.append(p.piece(limb([(240, 396), (152, 434), (164, 500)], 34, 30), D, .8)); o.append(p.piece(ellipse(166, 508, 24, 22), YL, .8, 14))
    arm = p.piece(limb([(360, 404), (456, 396), (478, 330)], 34, 30), D, .8) + p.piece(ellipse(482, 316, 24, 22), YL, .8, 14)
    o.append(move("wave", (396, 410), arm) if not asleep else p.piece(limb([(360, 396), (448, 434), (436, 500)], 34, 30), D, .8) + p.piece(ellipse(434, 508, 24, 22), YL, .8, 14))
    o.append(p.piece("M 214 374 C 260 366 340 366 386 374 C 396 410 394 460 384 494 C 340 504 260 504 216 494 C 206 460 204 410 214 374 Z", G, 1.0, 40))
    o.append(p.piece("M 318 392 L 268 446 L 298 446 L 284 486 L 336 430 L 304 430 Z", YL, .6, 40, .3))
    for x in (150, 450): o.append(p.piece(ellipse(x, 266, 24, 38), "#e0333c", .8, 18))
    o.append(p.piece("M 172 160 C 240 146 360 146 428 160 C 446 176 450 340 432 364 C 360 380 240 380 168 364 C 150 340 154 176 172 160 Z", G, 1.2, 40))
    o.append(p.piece("M 194 190 C 250 180 350 180 406 190 C 418 206 420 318 408 334 C 350 344 250 344 192 334 C 180 318 182 206 194 190 Z", "#eaf3ff", .5, 40))
    h = Pose(p, 300, 270)
    o += h.cheeks(80, 36, 17) + (h.smile(0, 36, 40) if asleep else h.grin(0, 30, 46, 28))
    return o + p.eyes(asleep, (250, 256), (350, 256), r=1.1, iris="#2b62e0")

def pow_burst(asleep=False):
    p = Paper(79)
    def burst(R, r, n, rot):
        pts = [(300 + q * math.cos(math.radians(rot + 180 * k / n)), 310 + q * math.sin(math.radians(rot + 180 * k / n))) for k in range(2 * n) for q in [(R * (.88 + .12 * math.sin(k * 5.1)) if k % 2 == 0 else r)]]
        return "M " + " L ".join(f"{x:.1f} {y:.1f}" for x, y in pts) + " Z"
    o = [p.piece(burst(272, 196, 12, 4), "#1c2a52", 1.3, 60, .5), p.piece(burst(250, 180, 12, 4), "#ffc93c", .6, 60, .5), p.piece(burst(190, 132, 11, 12), "#e0333c", 1.0, 60, .5)]
    t = lambda c, dx, dy, f: f'<text x="{300 + dx}" y="{352 + dy}" text-anchor="middle" font-family="Bangers" font-size="132" letter-spacing="4" fill="{c}" transform="rotate(-8 300 310)" {f}>POW!</text>'
    o += [t("#150e26", 5, 8, 'opacity=".45" filter="url(#soft1)"'), t("#1c2a52", 0, 0, 'stroke="#1c2a52" stroke-width="18" stroke-linejoin="round"'), t("#ffffff", 0, 0, 'filter="url(#paper)"')]
    return o

# ---------- Dino: a baby T-rex ----------
def trex(asleep=False):
    p = Paper(83); h = Pose(p, 288, 240, 1.0, -3)
    G, G2, BY, SP = "#5cb85a", "#3f9446", "#fff0bf", "#ff9a3c"
    o = [p.piece(turned(place("M -22 26 C -14 -12 -4 -30 2 -40 C 10 -26 20 -8 24 26 Z", x, y, s), x, y, a), SP, .7, 20) for x, y, s, a in ((424, 474, 1, 4), (474, 484, .9, -8), (516, 458, .75, -34))]
    o.append(p.piece(limb([(352, 470), (440, 520), (508, 500), (552, 430)], 120, 18), G, 1.0, 34))
    o += [h.piece(turned(place("M -26 12 C -18 -20 -6 -42 0 -54 C 8 -40 20 -18 26 12 Z", 0, -118), 0, 0, a), SP, .8, 24) for a in (-34, -8, 18, 44, 70)]
    o += feet(p, G2, ((224, 552, -4), (362, 552, 4)), 54, 28)
    for cx in (224, 362): o += [p.piece(ellipse(cx + d, 566, 10, 11), "#fff7e0", .4, 10) for d in (-28, 0, 28)]
    o.append(p.piece("M 292 330 C 360 330 400 386 410 446 C 418 510 398 544 356 550 C 326 554 260 554 230 550 C 188 544 168 510 176 446 C 186 386 226 330 292 330 Z", G, 1.1, 36))
    o.append(p.piece("M 292 380 C 340 380 362 420 364 462 C 366 516 340 538 292 538 C 244 538 218 516 220 462 C 222 420 244 380 292 380 Z", BY, .4, 34))
    o += [p.mark([(236, y), (292, y + 9), (348, y)], "#e8cf8c", 6) for y in (440, 474, 506)]
    for way, x in ((1, 214), (-1, 372)):
        o.append(p.piece(limb([(x - 2 * way, 340), (x + 4 * way, 408), (x + 44 * way, 420)], 34, 26), G2, 1.0))
        o += [p.piece(ellipse(x + 60 * way, 414 + d, 7, 6), "#fff7e0", .4, 8) for d in (0, 13)]
    o.append(h.piece("M 0 -132 C 86 -132 138 -84 140 -14 C 142 30 158 52 150 84 C 134 122 60 130 0 130 C -60 130 -134 122 -150 84 C -158 52 -142 30 -140 -14 C -138 -84 -86 -132 0 -132 Z", G, 1.2, 36))
    o.append(h.piece("M 0 40 C 60 34 134 44 142 82 C 128 116 60 124 0 124 C -60 124 -128 116 -142 82 C -134 44 -60 34 0 40 Z", "#8ad47c", .5, 34))
    o += [h.mark([(x, 54), (x + 2, 60), (x, 66)], "#2c6b34", 9) for x in (-22, 22)]
    o += h.cheeks(108, 34, 21, "#ff9f8a")
    if asleep: o += h.smile(0, 86, 60)
    else:
        o += h.grin(0, 80, 110, 28)
        o += [h.piece(f"M {x - 9} 82 L {x + 9} 82 L {x} 98 Z", "#ffffff", .3, 14, cut=False) for x in (-34, 34)]
    o += [h.piece(ellipse(x, y, r, r * .8), G2, .3, 14) for x, y, r in ((-84, -76, 14), (-56, -100, 9), (92, -70, 12), (66, -98, 8))]
    o += [h.piece(ellipse(x, -18, 38, 42), "#c9f0b4", .3, 24) for x in (-60, 60)]
    return o + h.eyes((-58, -14), (58, -14), r=1.25, iris="#a35a1c", asleep=asleep) + (p.zeds((462, 140, 1.1), (516, 74, 1.4)) if asleep else [])

def fern(p, x, y, length, lean, colour, dark):
    line = [(x, y), (x + lean * .25, y - length * .4), (x + lean * .6, y - length * .75), (x + lean, y - length)]
    o = []
    for k in range(9):
        t = .12 + k * .095
        i = min(2, int(t * 3)); f = t * 3 - i
        a, b = line[i], line[i + 1]; cx, cy = a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f
        w = length * .3 * (1 - t * .72); tilt = math.degrees(math.atan2(b[0] - a[0], a[1] - b[1]))
        for way in (1, -1):
            leaf = turned(place("M 0 0 C 24 -26 70 -34 100 -16 C 74 0 36 12 0 0 Z", cx, cy, w / 100, way), cx, cy, tilt - 10 * way)
            o.append(p.piece(leaf, colour if (k + (way > 0)) % 2 else dark, .6, 22))
    return o + [p.piece(limb(line, 12, 5), dark, .6, 30)]

def egg(asleep=False):
    p = Paper(89); o = []
    o += fern(p, 130, 590, 400, -60, "#4fae55", "#2f7f3c") + fern(p, 470, 590, 440, 60, "#4fae55", "#2f7f3c") + fern(p, 300, 560, 470, 10, "#7cc865", "#4f9f48")
    C = "#8fa8ff"
    o.append(p.piece("M 300 296 C 366 296 402 340 400 392 C 398 452 356 476 300 476 C 244 476 202 452 200 392 C 198 340 234 296 300 296 Z", C, 1.1, 30))
    o += [p.piece(place("M -14 6 C -8 -12 -2 -24 2 -30 C 8 -20 12 -8 16 6 Z", x, y, 1.0), "#ffd36e", .6, 16) for x, y in ((268, 302), (300, 294), (332, 302))]
    h = Pose(p, 300, 392, .8)
    o += h.cheeks(82, 28, 20) + h.smile(0, 26, 40)
    o.append(p.piece("M 176 430 L 208 460 L 236 426 L 268 458 L 300 424 L 332 458 L 364 426 L 392 460 L 424 430 C 446 520 396 588 300 588 C 204 588 154 520 176 430 Z", "#fff3da", 1.2, 80, .4))
    o += [p.piece(ellipse(x, y, r, r * .85), c, .3, 16) for x, y, r, c in ((236, 510, 22, "#ffb27a"), (310, 540, 18, "#8fd6a0"), (368, 500, 24, "#ffb27a"), (300, 486, 11, "#8fd6a0"))]
    o.append(group([p.piece("M 236 294 L 256 272 L 278 294 L 300 270 L 322 294 L 344 272 L 366 292 C 366 226 340 196 300 196 C 262 196 236 228 236 294 Z", "#fff3da", 1.0, 80, .4), p.piece(ellipse(286, 238, 15, 13), "#ffb27a", .3, 14)], "rotate(10 300 260) translate(0 26)"))
    return o + p.eyes(asleep, (264, 382), (336, 382), r=.95)

def ptero(asleep=False):
    p = Paper(97); C, W, D = "#e8804f", "#ffb27a", "#b85a30"
    wing = "M 268 300 C 210 220 120 176 24 190 C 44 214 52 236 50 262 C 82 250 104 262 116 292 C 146 282 176 300 186 336 C 220 330 256 340 280 370 Z"
    o = [move("flap", (270, 320), p.piece(wing, W, 1.0, 30) + p.piece(limb([(270, 306), (180, 222), (28, 192)], 26, 12), C, .7)),
         move("flapr", (330, 320), p.piece(flip(wing), W, 1.0, 30) + p.piece(limb([(330, 306), (420, 222), (572, 192)], 26, 12), C, .7))]
    o += feet(p, D, ((262, 494, 10), (338, 494, -10)), 26, 18)
    o.append(p.piece("M 300 276 C 350 276 372 330 370 400 C 366 460 340 490 300 490 C 260 490 234 460 230 400 C 228 330 250 276 300 276 Z", C, 1.0, 30))
    o.append(p.piece(ellipse(300, 416, 42, 56), "#ffe2bd", .3, 26))
    o.append(p.piece(limb([(300, 200), (326, 130), (384, 84)], 74, 22), D, .9))
    o.append(p.piece("M 300 150 C 370 150 402 194 400 246 C 396 300 352 322 300 322 C 248 322 204 300 200 246 C 198 194 230 150 300 150 Z", C, 1.2, 30))
    o.append(p.piece("M 300 236 C 330 236 344 262 334 288 C 324 318 312 344 300 362 C 288 344 276 318 266 288 C 256 262 270 236 300 236 Z", "#ffd36e", 1.0, 26))
    h = Pose(p, 300, 240)
    o += h.cheeks(74, 34, 16) + h.smile(0, 34, 40, "#a35a1c", 6)
    return o + p.eyes(asleep, (248, 226), (352, 226), r=1.1)

# ---------- Space: an astronaut bear ----------
def astronaut(asleep=False):
    p = Paper(101); h = Pose(p, 300, 236)
    W, S2, O, B = "#f4f6ff", "#c9d2f0", "#ff8a3d", "#b9804c"
    o = [p.piece("M 200 340 C 250 328 350 328 400 340 C 420 380 420 450 404 484 L 196 484 C 180 450 180 380 200 340 Z", "#8b95c9", 1.0, 40)]
    if asleep: o.append(p.piece(limb([(222, 392), (166, 430), (178, 484)], 58, 52), W, .9) + p.piece(ellipse(180, 500, 32, 28), O, .9, 18))
    else: o.append(move("wave", (222, 388), p.piece(limb([(244, 404), (150, 392), (98, 324)], 58, 52), W, 1.0) + p.piece(limb([(128, 368), (116, 346)], 60, 60), "#6d63ff", .6) + p.piece(ellipse(84, 300, 34, 34), O, 1.0, 18) + p.piece(ellipse(114, 292, 14, 20, 30), O, .7, 12)))
    o.append(p.piece(limb([(376, 394), (436, 430), (424, 486)], 58, 52), W, .9)); o.append(p.piece(ellipse(420, 502, 32, 28), O, .9, 18))
    for x in (248, 352): o += [p.piece(limb([(x, 480), (x, 548)], 74, 70), W, .9), p.piece(ellipse(x, 562, 46, 24), O, .9, 20)]
    o.append(p.piece("M 300 340 C 358 340 386 380 390 428 C 396 484 384 514 350 520 C 322 524 278 524 250 520 C 216 514 204 484 210 428 C 214 380 242 340 300 340 Z", W, 1.1, 34))
    o.append(p.piece("M 252 420 C 280 414 320 414 348 420 C 354 440 354 462 348 480 C 320 486 280 486 252 480 C 246 462 246 440 252 420 Z", "#6d63ff", .6, 30))
    o += [p.piece(ellipse(272, 448, 10, 10), "#ff6b6b", .3, 9), p.piece(ellipse(300, 448, 10, 10), "#ffd43b", .3, 9), p.piece(ellipse(328, 448, 10, 10), "#6ee7a8", .3, 9)]
    # helmet: white shell, dark-blue glass, the bear inside
    for x in (134, 466): o.append(p.piece(ellipse(x, 236, 26, 40), O, .8, 18))
    o.append(p.piece(ellipse(300, 226, 168, 152), W, 1.3, 40))
    glass = ellipse(300, 232, 138, 122)
    o.append(p.piece(glass, "#2d3a86", .5, 34))
    bear = [p.piece(ellipse(x, 160, 32, 32), B, .8, 18) + p.piece(ellipse(x, 163, 17, 17), "#ffd2a8", .3, 14) for x in (214, 386)]
    bear.append(p.piece("M 300 134 C 376 134 416 182 416 244 C 414 316 360 344 300 344 C 240 344 186 316 184 244 C 184 182 224 134 300 134 Z", B, .9, 30))
    bear.append(p.piece(ellipse(300, 282, 48, 34), "#ffe6c8", .4, 22))
    bear += h.cheeks(88, 38, 18) + [p.piece(ellipse(300, 264, 17, 12), "#4b2b1f", .4, 10)] + h.smile(0, 50, 36, "#4b2b1f")
    o += [p.only(b, glass) for b in bear]
    eyes = p.eyes(asleep, (246, 230), (354, 230), r=1.15)
    shine = [p.flat("M 190 190 C 200 156 226 134 256 124 C 262 132 262 138 258 142 C 234 152 216 170 206 198 C 200 202 192 200 190 190 Z", "#ffffff", .75), p.flat(ellipse(196, 222, 7, 11, 10), "#ffffff", .7)]
    return o + eyes + shine + (p.zeds((470, 96, 1.1), (520, 34, 1.3)) if asleep else [])

def rocket(asleep=False):
    p = Paper(103); o = []
    R, W = "#ef4b55", "#f7f8ff"
    for way in (1, -1):
        o.append(p.piece(place("M -70 350 C -130 380 -160 440 -158 520 C -128 500 -96 486 -62 478 Z", 300, 40, way=way), R, 1.0, 34))
    o.append(p.piece("M 252 516 L 348 516 L 364 566 L 236 566 Z", "#8b95c9", .8, 40))
    o.append(p.piece("M 300 34 C 370 110 398 220 392 340 C 388 420 374 480 356 520 C 320 530 280 530 244 520 C 226 480 212 420 208 340 C 202 220 230 110 300 34 Z", W, 1.2, 44))
    o.append(p.piece("M 300 34 C 338 74 362 126 376 180 C 330 196 270 196 224 180 C 238 126 262 74 300 34 Z", R, .7, 40))
    o.append(p.piece("M 214 404 C 260 418 340 418 386 404 L 380 440 C 340 452 260 452 220 440 Z", R, .6, 40))
    o += [p.piece(ellipse(300, 292, 66, 66), "#6d63ff", .9, 26), p.piece(ellipse(300, 292, 47, 47), "#ffe58a" if asleep else "#a8e4ff", .4, 24), p.flat(ellipse(282, 274, 10, 17, 35), "#ffffff", .85)]
    o.append(p.piece("M 284 430 C 294 420 306 420 316 430 L 314 548 C 306 556 294 556 286 548 Z", R, 1.0, 34))
    o += [p.piece(star(300, 236 - 80, 17), "#ffd43b", .4, cut=False)]
    return o

def ufo(asleep=False):
    p = Paper(107); G = "#7ddc7a"
    o = [p.mark([(262, 170), (246, 130), (232, 104)], "#4fae55", 9), p.piece(ellipse(228, 96, 17, 17), "#ffd43b", .7, 12), p.mark([(338, 170), (354, 130), (368, 104)], "#4fae55", 9), p.piece(ellipse(372, 96, 17, 17), "#ffd43b", .7, 12)]
    o.append(p.piece("M 300 158 C 366 158 406 200 404 256 C 402 320 366 350 300 350 C 234 350 198 320 196 256 C 194 200 234 158 300 158 Z", G, 1.0, 30))
    h = Pose(p, 300, 256)
    o += h.cheeks(76, 30, 17) + (h.smile(0, 32, 38) if asleep else h.grin(0, 28, 44, 28))
    e = p.eyes(asleep, (254, 242), (346, 242), r=1.1, iris="#2f7f3c")
    dome = "M 164 342 C 150 200 210 118 300 118 C 390 118 450 200 436 342 Z"
    o2 = [p.flat(dome, "#bfeeff", .28), p.flat("M 196 226 C 204 188 226 160 254 148 C 262 156 258 164 252 168 C 232 180 220 200 212 230 C 206 236 198 234 196 226 Z", "#ffffff", .8)]
    o2.append(p.piece("M 300 318 C 430 318 540 352 544 386 C 540 428 430 456 300 456 C 170 456 60 428 56 386 C 60 352 170 318 300 318 Z", "#8b7cf6", 1.2, 44))
    o2.append(p.piece("M 300 318 C 400 318 480 340 484 362 C 470 382 390 392 300 392 C 210 392 130 382 116 362 C 120 340 200 318 300 318 Z", "#b3a8ff", .6, 40))
    o2 += [p.piece(ellipse(x, y, 17, 13), c, .5, 12) for x, y, c in ((122, 402, "#ffd43b"), (208, 422, "#ff8fa3"), (300, 428, "#ffd43b"), (392, 422, "#ff8fa3"), (478, 402, "#ffd43b"))]
    return o + e + o2

def planet(asleep=False):
    p = Paper(109); t = -16
    ringp = lambda: p.piece(turned(ellipse(300, 300, 270, 74) , 300, 300, t) + " " + turned(ellipse(300, 300, 214, 48), 300, 300, t), "#ffe0b2", .8, cut=False)
    r = ringp()
    o = [r, p.piece(ellipse(300, 300, 158, 158), "#ffab5c", 1.2, 36)]
    b = ellipse(300, 300, 158, 158)
    o += [p.only(p.piece(limb(l, w, w), "#e98240", .4), b) for l, w in (([(130, 236), (300, 262), (480, 206)], 28), ([(130, 372), (300, 400), (480, 352)], 36))]
    s, c = math.sin(math.radians(t)), math.cos(math.radians(t))
    region = "M " + " L ".join(f"{300 + x * c - y * s:.1f} {300 + x * s + y * c:.1f}" for x, y in ((-330, 0), (330, 0), (330, 200), (-330, 200))) + " Z"
    o.append(p.only(r, region))
    return o

CAST = dict(bird=bird, balloon=balloon, sleepy_cloud=sleepy_cloud, bunny=bunny, bee=bee, tulips=tulips, unicorn=unicorn, castle=castle, wishing_star=wishing_star,
            hero_cat=hero_cat, robot=robot, pow_burst=pow_burst, trex=trex, egg=egg, ptero=ptero, astronaut=astronaut, rocket=rocket, ufo=ufo, planet=planet, **CANDY)

# These never sleep: bee, ptero and sweet_fly are only out by day, the others are things.
SLEEPLESS = {"tulips", "pow_burst", "planet", "bee", "ptero", "sweet_fly"}
