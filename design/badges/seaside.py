"""Seaside: twelve friends from the beach and the sea, cut from the same paper as the sweets and the unicorns."""
import math

from candy import bow
from kit import Paper, ellipse, flip, limb, move, place, smooth
from parts import MOUTH, Pose, cloud, flower, heart, star, twinkles

FOAM, SAND, SAND_DARK = "#f4fdff", "#f6d58e", "#dfae5c"


def bubbles(p, *spots, colour="#8fdcf7"):
    """Bubbles that bob, each in its own time: (x, y, r) each."""
    return [move("bob", (x, y), p.piece(ellipse(x, y, r, r), colour, .5, 14) + p.flat(ellipse(x - r * .32, y - r * .36, r * .3, r * .2, -32), "#ffffff"), delay=round(-.8 * k, 2))
            for k, (x, y, r) in enumerate(spots)]


def discs(q, *spots, rx=34, ry=40, colour="#ffffff"):
    """Pale discs behind the eyes, so they show on a dark or busy face."""
    return [q.piece(ellipse(x, y, rx, ry), colour, .35, 24) for x, y in spots]


def dashes(p, colour, *lines, wide=11):
    """Little lines in the air that say something moved."""
    return [p.mark(pts, colour, wide) for pts in lines]


def crab():
    p = Paper(211)
    c, dark, light = "#f4503f", "#c9332f", "#ffb59a"
    q = Pose(p, 300, 372)
    o = []
    # three legs on each side, tiptoeing sideways
    for way in (-1, 1):
        for dx, dy, kx, ky, fx, fy in ((120, 20, 196, 14, 226, 92), (112, 50, 178, 62, 192, 136), (92, 76, 138, 104, 140, 164)):
            o.append(q.piece(limb([(way * dx, dy), (way * (dx + kx) / 2, (dy + ky) / 2 - 8), (way * kx, ky), (way * (kx + 12), (ky + fy) / 2), (way * fx, fy)], 30, 13), dark, .8, 26))
    # the claws, held up high: click, clack!
    claw = "M -14 62 C -66 52 -92 4 -76 -46 C -66 -78 -42 -96 -22 -98 C -34 -66 -26 -38 -4 -20 C 6 -48 28 -70 60 -72 C 86 -28 66 46 14 62 Z"
    for way, x, y, tilt in ((-1, 92, 190, -8), (1, 508, 190, 8)):
        arm = p.piece(limb([(300 + way * 130, 380), (300 + way * 206, 350), (300 + way * 209, 250)], 44, 36), dark, .9)
        k = Pose(p, x, y, 1.04, tilt)
        arm += k.piece(place(claw, way=-way), c, 1.2, 34)
        arm += "".join(k.flat(ellipse(way * a, b, r, r), light, .9) for a, b, r in ((26, 20, 9), (46, -4, 7), (4, 36, 6)))
        o.append(move("flap", (300 + way * 150, 372), arm) if way > 0 else arm)
    # eyes on stalks, as crabs have them
    o += [q.piece(limb([(way * 50, -60), (way * 54, -110), (way * 58, -150)], 32, 30), dark, .8) for way in (-1, 1)]
    o.append(q.piece("M 0 -98 C 92 -100 168 -58 174 8 C 176 72 104 112 0 112 C -104 112 -176 72 -174 8 C -168 -58 -92 -100 0 -98 Z", c, 1.3, 40))
    o.append(q.piece("M -128 50 C -84 22 84 22 128 50 C 104 92 54 104 0 104 C -54 104 -104 92 -128 50 Z", light, .5, 34))
    o += [q.flat(ellipse(x, y, r, r * .85), "#ff8a70") for x, y, r in ((-126, -22, 13), (-102, -50, 9), (126, -22, 13), (102, -50, 9), (-142, 6, 7), (142, 6, 7))]
    o += [q.piece(ellipse(way * 60, -158, 54, 56), c, 1.1, 26) for way in (-1, 1)]
    o += discs(q, (-60, -158), (60, -158), rx=42, ry=45)
    o += q.cheeks(100, 10, 22, "#ff9d8c") + q.grin(0, -18, 92, 54)
    o += dashes(p, "#ffb52b", [(28, 86), (16, 70), (10, 50)], [(80, 56), (78, 38), (82, 20)], [(572, 86), (584, 70), (590, 50)], [(520, 56), (522, 38), (518, 20)])
    return o + q.eyes((-56, -154), (56, -154), r=1.3, iris="#b5452f")


def starfish():
    p = Paper(223)
    c, light, dark = "#ffb92e", "#ffdc7a", "#ef8d1f"
    q = Pose(p, 296, 318, 1, -7)

    def body(r0, r1, sharp=1.25):
        pts = []
        for k in range(60):
            a = math.tau * k / 60
            r = r0 + r1 * ((1 + math.cos(5 * a)) / 2) ** sharp
            pts.append((r * math.sin(a), -r * math.cos(a)))
        return smooth(pts)

    o = [q.piece(body(142, 122), c, 1.3, 30), q.piece(body(104, 104, 1.5), light, .5, 30)]
    # bumps down every arm
    for k in range(5):
        a = math.radians(72 * k)
        for r, side, size in ((232, 0, 10), (200, 15, 7), (200, -15, 7), (168, 0, 8)):
            if k == 0 and r == 168:
                continue
            o.append(q.piece(ellipse(r * math.sin(a) + side * math.cos(a), -r * math.cos(a) + side * math.sin(a), size, size), dark, .25, 10))
    o += q.cheeks(82, 34, 22) + q.grin(0, 30, 74, 50)
    # a flower behind her ear, if she had one
    o += flower(p, *q.at(64, -92), 50, "#ff6fa5", "#fff0a8", 5, 20)
    # five high fives at once
    for k in range(5):
        a = 72 * k - 7
        for turn in (-13, 13):
            s, t = math.sin(math.radians(a + turn)), -math.cos(math.radians(a + turn))
            o.append(p.mark([(296 + s * 276, 318 + t * 276), (296 + s * 288 + t * 1.5, 318 + t * 288), (296 + s * 302, 318 + t * 302)], "#ff6fa5", 12))
    return o + q.eyes((-46, -14), (46, -14), r=1.3, iris="#b0602a")


def bucket():
    p = Paper(227)
    c, dark, light = "#27b7c9", "#178a9f", "#8fe6ee"
    q = Pose(p, 290, 428)
    o = []
    # the handle, hanging down behind, and a spade to dig with
    o.append(p.piece(limb([(488, 560), (496, 440), (504, 300)], 20, 20), "#ffcf4a", 1.0))
    o.append(p.piece("M 462 306 C 450 250 462 196 508 178 C 548 204 554 260 534 314 C 512 322 482 318 462 306 Z", "#ff5f7f", 1.1, 34))
    o.append(p.mark([(502, 208), (500, 244), (494, 284)], "#d63f63", 9))
    o.append(p.piece(limb([(456, 560), (488, 563), (520, 566)], 24, 24), "#ffcf4a", .9))
    o.append(move("wave", (140, 430), p.piece(limb([(166, 440), (104, 436), (76, 376)], 30, 27), dark, .9) + p.piece(ellipse(72, 364, 24, 23), "#ffffff", .8, 18)))
    o.append(p.piece(limb([(420, 448), (474, 452), (500, 392)], 30, 27), dark, .9) + p.piece(ellipse(502, 380, 25, 23), "#ffffff", .9, 18) + p.mark([(486, 376), (502, 380), (518, 376)], "#c9dbe6", 4))
    # a sandcastle for a hat
    o.append(p.piece("M 128 316 C 138 250 190 220 290 218 C 390 220 442 250 452 316 C 400 338 180 338 128 316 Z", SAND, 1.0, 40))
    for x, top, w in ((196, 168, 74), (384, 168, 74)):
        o.append(p.piece(f"M {x - w / 2} {top} L {x - w / 2 + 16} {top} L {x - w / 2 + 16} {top + 14} L {x - 8} {top + 14} L {x - 8} {top} L {x + 8} {top} L {x + 8} {top + 14} L {x + w / 2 - 16} {top + 14} L {x + w / 2 - 16} {top} L {x + w / 2} {top} L {x + w / 2 + 6} 272 L {x - w / 2 - 6} 272 Z", SAND, 1.0, 60, slip=.5))
        o.append(p.piece(ellipse(x, top + 50, 10, 15), SAND_DARK, .2, 14))
    o += [p.piece(limb([(290, 110), (290, 34)], 9, 9), "#c98a54", .6), move("flutter", (290, 52), p.piece("M 292 34 L 360 54 L 292 78 Z", "#ff5f7f", .8, 60, slip=.4))]
    o.append(p.piece("M 236 104 L 254 104 L 254 120 L 278 120 L 278 104 L 302 104 L 302 120 L 326 120 L 326 104 L 344 104 L 352 276 L 228 276 Z", "#fbe0a4", 1.1, 60, slip=.5))
    o.append(p.piece("M 268 232 L 268 192 C 268 160 312 160 312 192 L 312 232 Z", SAND_DARK, .3, 40))
    o += [p.flat(ellipse(x, y, 4, 4), SAND_DARK, .8) for x, y in ((252, 148), (326, 156), (250, 220), (332, 212), (160, 290), (420, 284), (186, 250), (396, 246), (290, 146))]
    o.append(p.piece(star(178, 286, 27, 5, .5), "#ff8a5c", .6, 50))
    o.append(p.piece(ellipse(404, 292, 24, 19, -8), "#ffffff", .6, 20))
    o += [p.mark([(404, 306), (404 + d * .7, 292), (404 + d, 278)], "#e8a9bd", 4) for d in (-14, 0, 14)]
    # the bucket, with its wavy stripe
    o.append(p.piece("M 120 314 L 460 314 L 422 552 C 380 566 200 566 158 552 Z", c, 1.3, 60))
    o.append(p.piece("M 148 488 C 168 474 186 474 204 488 C 222 502 240 502 258 488 C 276 474 294 474 312 488 C 330 502 348 502 366 488 C 384 474 408 474 432 488 L 422 552 C 380 566 200 566 158 552 Z", light, .5, 30))
    o.append(p.piece("M 112 302 C 200 318 380 318 468 302 L 470 336 C 380 352 200 352 110 336 Z", dark, 1.0, 50))
    o += [q.shine(-118, -42, 10, 30, 8, .6)]
    o += q.cheeks(94, 22, 21) + q.grin(0, 18, 70, 46)
    return o + q.eyes((-54, -22), (54, -22), r=1.25, iris="#17808f")


def beach_ball():
    p = Paper(229)
    q = Pose(p, 300, 274, 1, 11)
    R = 196

    def side(b):  # the edge of a panel, from the top of the ball to the bottom
        k = .5523
        return [(0, -R), (b * R * k, -R), (b * R, -R * k), (b * R, 0), (b * R, R * k), (b * R * k, R), (0, R)]

    def panel(a, b):
        f = lambda pts: " ".join(f"{x:.1f} {y:.1f}" for x, y in pts)
        one, two = side(a), side(b)[::-1]
        return f"M {f(one[:1])} C {f(one[1:4])} C {f(one[4:])} L {f(two[:1])} C {f(two[1:4])} C {f(two[4:])} Z"

    o = []
    # a wave to bounce on
    wave = "M 52 520 C 92 470 140 470 168 500 C 204 462 256 462 286 498 C 322 460 374 462 402 498 C 440 462 500 466 548 520 C 566 556 520 574 300 574 C 80 574 34 556 52 520 Z"
    o.append(p.piece(place(wave, 0, -22), "#3fb6e8", .9, 30))
    o += [move("wave", (456, 300), p.piece(limb([(462, 300), (528, 276), (548, 210)], 32, 28), "#ff5a5f", .9) + p.piece(ellipse(550, 198, 24, 23), "#ffffff", .8, 18)),
          p.piece(limb([(138, 300), (72, 276), (52, 210)], 32, 28), "#ff5a5f", .9), p.piece(ellipse(50, 198, 24, 23), "#ffffff", .8, 18)]
    o.append(q.piece(ellipse(0, 0, R, R), "#fffdf6", 1.3, 34))
    o += [q.piece(panel(a, b), colour, .4, 40) for a, b, colour in ((-1, -.86, "#4fc36a"), (-.86, -.6, "#ff5a5f"), (.6, .86, "#ffc93c"), (.86, 1, "#4f8ef0"))]
    o.append(q.piece(ellipse(0, -182, 42, 15), "#4f8ef0", .5, 20))
    o.append(q.shine(-64, -128, 12, 30, 56, .9))
    o += q.cheeks(82, 40, 20, "#ff9fb2") + q.grin(0, 36, 84, 58)
    o.append(p.piece(wave, "#63cdf3", 1.1, 30))
    o += [p.mark(pts, FOAM, 10) for pts in ([(80, 516), (118, 494), (154, 516)], [(190, 516), (228, 490), (270, 514)], [(310, 514), (346, 490), (388, 514)], [(426, 516), (468, 492), (516, 520)], [(150, 548), (200, 540), (250, 548)], [(350, 548), (400, 540), (450, 548)])]
    # boing!
    o += bubbles(p, (70, 430, 15), (112, 456, 9), (536, 424, 15), (496, 452, 9))
    o += dashes(p, "#ffb52b", [(122, 92), (104, 76), (94, 56)], [(478, 92), (496, 76), (506, 56)], [(166, 62), (154, 44), (150, 24)], [(434, 62), (446, 44), (450, 24)])
    return o + q.eyes((-50, -10), (50, -10), r=1.34, iris="#2f6fc0")


def clownfish():
    p = Paper(233)
    c, dark, cream, ink = "#ff8527", "#e2641a", "#fff8ee", "#3b2b4a"
    q = Pose(p, 262, 318, 1, -4)
    o = []
    # the tail, swishing
    t = p.piece("M 424 330 C 452 262 502 218 556 222 C 572 256 560 290 540 318 C 566 346 572 384 556 420 C 504 424 454 392 424 344 Z", c, 1.0, 40)
    t += p.piece("M 556 222 C 572 256 560 290 540 318 C 566 346 572 384 556 420 C 544 421 534 420 524 417 C 536 384 530 350 508 320 C 528 290 534 256 526 226 C 536 223 546 221 556 222 Z", ink, .4, 40)
    t += "".join(p.mark(pts, dark, 7) for pts in ([(446, 322), (482, 282), (512, 258)], [(450, 336), (486, 334), (514, 326)], [(446, 350), (480, 374), (508, 390)]))
    o.append(move("flap", (430, 334), t))
    # the fins on top and below
    o.append(p.piece("M 176 158 C 196 92 262 64 336 82 C 388 96 414 132 424 186 C 428 214 420 234 400 250 L 200 250 C 186 230 178 210 176 190 Z", c, 1.0, 36))
    o.append(p.piece("M 176 158 C 196 92 262 64 336 82 C 388 96 414 132 420 182 C 412 181 406 180 400 179 C 390 140 366 116 326 106 C 266 94 212 116 196 166 L 176 176 Z", ink, .4, 36))
    o.append(p.piece("M 224 466 C 232 520 274 546 326 536 C 338 506 332 478 316 452 Z", c, 1.0, 36))
    o.append(p.piece("M 226 484 C 238 522 276 545 326 536 C 332 522 334 510 333 498 C 300 512 262 506 244 476 Z", ink, .4, 30))
    body = "M -6 -176 C 92 -180 176 -106 192 10 C 180 108 100 168 -6 168 C -118 168 -190 98 -190 -4 C -190 -108 -112 -174 -6 -176 Z"
    o.append(q.piece(body, c, 1.3, 40))
    # his two white stripes, with their dark edges
    for line, wide, thin in (([(40, -200), (74, -100), (78, 20), (44, 190)], 74, 52), ([(140, -140), (170, -60), (174, 10), (150, 130)], 46, 28)):
        o.append(p.only(q.piece(limb(line, wide, wide), ink, .3, 40) + q.piece(limb(line, thin, thin), cream, .3, 40), q.path(body)))
    o += q.cheeks(86, 46, 19, "#ff6a5c", x=-74)
    o += discs(q, (-130, -16), (-18, -16), rx=39, ry=45)
    o.append(q.piece("M -116 44 C -94 54 -50 54 -28 44 C -16 86 -46 106 -72 106 C -98 106 -128 86 -116 44 Z", MOUTH, .3, 16))
    o.append(q.flat(ellipse(-72, 91, 21, 11), "#ff8f9c"))
    # a fin for a hand
    fin = p.piece("M 328 378 C 372 356 420 374 436 412 C 430 450 388 466 346 448 C 322 432 314 398 328 378 Z", c, 1.1, 30)
    fin += p.piece("M 436 412 C 430 450 388 466 346 448 C 340 444 336 440 333 435 C 370 446 404 434 414 398 C 424 402 432 406 436 412 Z", ink, .3, 30)
    o.append(move("flap", (332, 404), fin))
    o += bubbles(p, (66, 210, 25), (110, 142, 17), (48, 132, 12), (88, 76, 20), (138, 88, 9))
    return o + q.eyes((-126, -12), (-22, -12), r=1.3, iris="#3f8fd0")


def seagull():
    p = Paper(239)
    c, grey, dark, beak = "#f1f5fb", "#a9b9d0", "#54627f", "#ffab2e"
    h = Pose(p, 292, 206, 1, -3)
    o = []
    # webbed feet
    for x, way in ((250, -1), (338, 1)):
        o.append(p.piece(limb([(x, 490), (x, 544)], 17, 15), "#f08a1f", .8))
        o.append(p.piece(place("M -8 -12 C 14 -12 36 2 52 20 L 30 18 L 16 28 L 2 19 L -20 24 C -24 8 -20 -6 -8 -12 Z", x, 556, 1.0, way), beak, .9, 50))
    # one wing says hello
    wing = [(232, 346, 92, 238, 46), (226, 362, 66, 282, 46), (222, 380, 58, 332, 42), (224, 398, 74, 378, 38)]
    o.append(move("wave", (222, 380), "".join(p.piece(limb([(a, b), ((a + x) / 2, (b + y) / 2 + 12), (x, y)], w + 10, w - 10), colour, .9, 36) for (a, b, x, y, w), colour in zip(wing[::-1], (grey, "#bccadd", grey, dark)))))
    o.append(p.piece("M 190 462 C 150 468 118 490 100 520 C 138 534 186 528 220 504 Z", dark, .9, 40))
    hold = "".join(p.piece(limb(line, 62, 22), colour, .9, 34) for line, colour in (
        ([(372, 356), (436, 384), (456, 432), (428, 482), (366, 506)], dark), ([(372, 356), (428, 384), (450, 430), (420, 474), (344, 487)], grey), ([(372, 356), (420, 384), (438, 424), (406, 454), (334, 456)], "#bccadd")))
    o.append(hold)
    o.append(p.piece("M 292 268 C 372 268 420 340 420 414 C 418 484 364 520 292 520 C 218 520 170 480 170 410 C 170 340 216 268 292 268 Z", c, 1.2, 38))
    o.append(p.piece("M 228 502 C 256 512 330 514 358 500 C 340 516 316 521 292 520 C 268 520 244 514 228 502 Z", "#d8e2f0", .2, 30))
    # the head: a round one, with a tuft
    o += [h.piece(limb(line, 20, 7), c, .8, 24) for line in ([(-10, -110), (-26, -142), (-52, -156)], [(4, -112), (0, -150), (-12, -176)], [(16, -110), (28, -142), (22, -164)])]
    o.append(h.piece("M 0 -124 C 82 -124 130 -72 130 0 C 130 74 78 118 0 118 C -78 118 -130 74 -130 0 C -130 -72 -82 -124 0 -124 Z", c, 1.2, 36))
    o += h.cheeks(92, 32, 21)
    # a beak with a chip in it
    o.append(h.piece("M -38 46 C -18 72 18 72 38 46 C 30 84 14 94 0 94 C -14 94 -30 84 -38 46 Z", "#e07f1a", .7, 24))
    o.append(h.piece("M -62 62 L 64 40 L 68 58 L -58 80 Z", "#ffe27a", .7, 70, slip=.5))
    o.append(h.piece("M 0 14 C 24 14 46 28 54 46 C 34 62 14 68 0 68 C -14 68 -34 62 -54 46 C -46 28 -24 14 0 14 Z", beak, .9, 26))
    o += [h.mark([(w * 12, 32), (w * 14, 36), (w * 13, 41)], "#c96a12", 6) for w in (-1, 1)]
    # a cone of chips, hugged to his tummy, just in case
    k = Pose(p, 374, 446, .86, 7)
    for x, y, a, b in ((-30, -48, -40, -134), (-2, -48, -2, -152), (26, -48, 38, -136), (-16, -44, -22, -158), (14, -44, 22, -120)):
        o.append(k.piece(limb([(x, y), (a, b)], 21, 20), "#ffd75e", .7, 60))
    o.append(k.piece("M -60 -74 C -26 -60 24 -60 60 -74 L 29 50 C 16 56 -16 56 -29 50 Z", "#ff5f6d", 1.1, 50))
    o += [k.flat(d, "#ffffff", .95) for d in ("M -32 -66 L -14 -63 L -5 53 L -16 53 Z", "M 12 -63 L 32 -66 L 19 53 L 8 53 Z")]
    # the same wing again, but only where it comes round in front (the edge runs beside the cone, so no seam shows)
    o.append(p.only(hold, "M 300 446 L 404 444 C 424 434 442 412 450 380 L 600 380 L 600 600 L 300 600 Z"))
    return o + h.eyes((-56, -12), (56, -12), r=1.3, iris="#3f7fb8")


def turtle():
    p = Paper(241)
    c, dark, belly, shell, shell_dark = "#7fd06a", "#54a94c", "#fff0b8", "#3f9f76", "#2c7a5c"
    h = Pose(p, 296, 204, 1, -5)
    o = []
    # the biggest wave of the day, rising behind her and curling over
    o.append(p.piece("M 150 566 C 220 550 300 500 356 420 C 444 330 486 232 420 150 C 408 134 396 124 380 118 C 470 50 628 104 634 280 C 636 390 622 470 646 530 C 656 556 640 566 616 566 Z", "#2f9fdc", 1.1, 44))
    o.append(p.piece("M 250 566 C 400 520 520 400 520 262 C 520 196 490 146 446 122 C 530 112 604 176 606 290 C 608 400 600 500 590 566 Z", "#63c6f2", .5, 44))
    o += [p.mark(pts, FOAM, 12) for pts in ([(420, 520), (510, 430), (546, 310)], [(500, 530), (564, 440), (580, 330)], [(560, 280), (552, 220), (520, 172)])]
    for x, y, r in ((384, 124, 30), (420, 98, 28), (462, 82, 26), (504, 82, 24), (544, 98, 22), (410, 146, 20), (556, 560, 20), (592, 552, 25), (630, 556, 22)):
        o.append(p.piece(ellipse(x, y, r, r * .9), FOAM, .7, 18))
    # her shell, and a stubby tail
    o.append(p.piece("M 296 296 C 404 296 452 366 446 440 C 440 508 376 530 296 530 C 216 530 152 508 146 440 C 140 366 188 296 296 296 Z", shell_dark, 1.1, 36))
    o.append(p.piece("M 296 308 C 394 308 436 372 430 438 C 424 496 370 516 296 516 C 222 516 168 496 162 438 C 156 372 198 308 296 308 Z", shell, .4, 36))
    # arms out for balance
    o.append(move("wave", (190, 370), p.piece(limb([(262, 388), (150, 366), (66, 296)], 64, 26), c, 1.0) + "".join(p.flat(ellipse(x, y, r, r), dark, .7) for x, y, r in ((130, 346, 8), (106, 334, 6), (150, 366, 5)))))
    o.append(p.piece(limb([(330, 388), (446, 378), (532, 318)], 64, 26), c, 1.0))
    o += [p.flat(ellipse(x, y, r, r), dark, .7) for x, y, r in ((466, 370, 8), (490, 358, 6), (446, 384, 5))]
    # the surfboard
    o.append(p.piece("M 62 536 C 130 516 440 510 548 528 C 566 534 566 544 550 552 C 440 580 150 582 66 560 C 48 552 48 542 62 536 Z", "#ff6f8e", 1.3, 44))
    o.append(p.piece("M 92 544 C 200 530 420 526 522 538 C 420 556 200 560 92 548 Z", "#ffe27a", .3, 44))
    # each leg and its foot are one piece, standing on the board; the tummy covers where they start
    leg = "M 296 430 C 344 414 392 432 400 474 C 404 496 400 510 406 520 C 430 524 436 550 412 553 L 340 553 C 322 551 320 532 334 522 C 336 508 326 494 296 488 Z"
    for way in (-1, 1):
        o.append(p.piece(leg if way > 0 else flip(leg, 592), c, 1.0, 26))
        o += [p.flat(ellipse(296 + way * d, 544, 5, 6), "#e4f7c8") for d in (92, 106, 119)]
    o.append(p.piece("M 296 318 C 354 318 384 366 382 426 C 380 486 346 512 296 512 C 246 512 212 486 210 426 C 208 366 238 318 296 318 Z", belly, .8, 32))
    o += [p.mark(pts, "#e3c676", 7) for pts in ([(222, 400), (296, 410), (370, 400)], [(220, 446), (296, 456), (372, 446)], [(296, 350), (298, 430), (296, 500)])]
    # her head, with goggles pushed up
    o.append(h.piece("M 0 -122 C 80 -124 128 -76 130 -6 C 132 64 86 116 0 116 C -86 116 -132 64 -130 -6 C -128 -76 -80 -124 0 -122 Z", c, 1.2, 36))
    o += [h.flat(ellipse(x, y, r, r * .8), dark, .65) for x, y, r in ((-104, -22, 9), (-112, 2, 6), (104, -22, 9), (112, 2, 6))]
    o.append(h.piece("M -126 -44 C -80 -74 80 -74 126 -44 L 128 -22 C 80 -52 -80 -52 -128 -22 Z", "#ff6f8e", .6, 36))
    for way in (-1, 1):
        o.append(h.piece(ellipse(way * 44, -80, 46, 34, way * 8), "#ff6f8e", .9, 26))
        o += [h.piece(ellipse(way * 44, -80, 34, 23, way * 8), "#bdeefc", .3, 22), h.flat(ellipse(way * 44 - 12, -88, 11, 5, -28), "#ffffff", .9)]
    o += h.cheeks(92, 40, 21) + h.grin(0, 38, 84, 54)
    o += [h.mark([(w * 10, 20), (w * 11, 24), (w * 10, 28)], dark, 7) for w in (-1, 1)]
    o += bubbles(p, (70, 200, 15), (46, 240, 9), (104, 168, 9), (62, 440, 12), (36, 470, 8))
    return o + h.eyes((-54, 0), (54, 0), r=1.26, iris="#2f7f4f")


def octopus():
    p = Paper(251)
    c, dark, light = "#8d6cf2", "#6c4bd0", "#d9ccff"
    h = Pose(p, 300, 224, 1, 2)
    o = []

    def arm(pts, wide=58, thin=22, suckers=(), colour=c):
        part = p.piece(limb(pts, wide, thin), colour, 1.0, 34)
        return part + "".join(p.piece(ellipse(x, y, r, r), light, .25, 10) for x, y, r in suckers)

    # eight arms: two high, two wide, two curled on the sand, and two for the hug
    o.append(move("wave", (200, 350), arm([(236, 350), (136, 356), (66, 300), (56, 222), (84, 190)], suckers=((132, 350, 9), (96, 326, 9), (70, 292, 8), (58, 256, 7), (60, 226, 6)), colour=dark)))
    o.append(arm([(364, 350), (464, 356), (534, 300), (544, 222), (516, 190)], suckers=((468, 350, 9), (504, 326, 9), (530, 292, 8), (542, 256, 7), (540, 226, 6)), colour=dark))
    o.append(arm([(232, 384), (140, 420), (62, 410), (38, 366), (62, 344)], suckers=((150, 424, 9), (112, 424, 9), (76, 414, 8), (50, 392, 6))))
    o.append(arm([(368, 384), (460, 420), (538, 410), (562, 366), (538, 344)], suckers=((450, 424, 9), (488, 424, 9), (524, 414, 8), (550, 392, 6))))
    o.append(arm([(250, 410), (196, 500), (116, 530), (72, 502), (88, 472)], suckers=((186, 512, 9), (152, 528, 9), (116, 532, 8), (86, 516, 6)), colour=dark))
    o.append(arm([(350, 410), (404, 500), (484, 530), (528, 502), (512, 472)], suckers=((414, 512, 9), (448, 528, 9), (484, 532, 8), (514, 516, 6)), colour=dark))
    o.append(p.piece("M 300 290 C 372 290 408 340 404 404 C 400 470 360 504 300 504 C 240 504 200 470 196 404 C 192 340 228 290 300 290 Z", c, 1.0, 34))
    # the hug: a little fish who came to say hello
    fish = Pose(p, 292, 448, .96, 4)
    o.append(fish.piece("M 62 0 C 84 -30 108 -40 126 -38 C 122 -18 118 -8 112 2 C 120 14 124 26 126 42 C 104 40 82 28 62 10 Z", "#ffb52b", .9, 30))
    o.append(fish.piece("M -76 2 C -60 -46 0 -60 44 -36 C 64 -24 76 -10 80 4 C 70 34 34 54 -8 52 C -44 50 -70 32 -76 2 Z", "#ffd34d", 1.1, 30))
    o += [fish.mark([(28, -36), (38, 2), (26, 44)], "#ff9a2b", 11), fish.mark([(52, -24), (60, 4), (50, 32)], "#ff9a2b", 9)]
    o += [fish.piece(ellipse(-50, 18, 9, 6), "#ff8fa6", .2, 10), fish.piece(ellipse(14, 20, 9, 6), "#ff8fa6", .2, 10)] + fish.smile(-18, 14, 22, wide=6)
    o += [arm([(252, 336), (190, 440), (220, 506), (284, 506), (318, 490)], 56, 24, ((196, 470, 7), (214, 496, 7), (242, 510, 7))), arm([(352, 336), (420, 440), (404, 516), (350, 536), (300, 528)], 56, 24, ((416, 484, 7), (398, 514, 7), (366, 532, 7)))]
    # his big soft head
    o.append(h.piece("M 0 -172 C 104 -174 162 -104 160 -18 C 158 30 138 62 128 92 C 112 136 62 148 0 148 C -62 148 -112 136 -128 92 C -138 62 -158 30 -160 -18 C -162 -104 -104 -174 0 -172 Z", c, 1.3, 40))
    o += [h.flat(ellipse(x, y, r, r * .86, t), "#a98dfa") for x, y, r, t in ((-92, -104, 20, 20), (-58, -134, 11, 0), (-122, -66, 10, 0), (102, -96, 16, 0), (72, -132, 9, 0), (126, -58, 9, 0))]
    o += h.cheeks(104, 62, 24, "#ff9ac4") + h.grin(0, 60, 74, 46)
    o += bow(p, 300, 376, .6, "#ffcf4a", "#f0a21f", ends=False)
    o.append(move("bob", (452, 96), p.piece(heart(470, 92, 30), "#ff5f8f", .8, 14)))
    o.append(move("bob", (132, 104), p.piece(heart(128, 100, 21), "#ff8fb0", .7, 12), delay=-1.4))
    return o + h.eyes((-62, 12), (62, 12), r=1.5, iris="#4a35a8") + fish.eyes((-38, -6), (4, -6), r=.56, iris="#a35a1a")


def seahorse():
    p = Paper(257)
    c, dark, belly, fin = "#ff7f9f", "#e3557c", "#ffe3c9", "#ffc94d"
    h = Pose(p, 262, 198, .96, -6)
    o = []
    # seaweed to dance round
    for line, colour, k in (([(470, 566), (444, 470), (492, 380), (462, 290), (488, 214)], "#4fb86a", 0), ([(520, 566), (540, 490), (508, 420), (534, 350)], "#7fd06a", 1), ([(424, 566), (408, 520), (430, 470)], "#7fd06a", 2)):
        o.append(move("sway", line[0], p.piece(limb(line, 34, 12), colour, .8, 40), delay=-.9 * k))
    # the fin on her back
    f = p.piece("M 372 318 C 408 288 446 292 466 312 C 456 326 458 336 466 350 C 450 358 448 370 450 384 C 424 390 394 384 372 366 Z", fin, .9, 40)
    f += "".join(p.mark(pts, "#eb9f26", 6) for pts in ([(386, 330), (416, 316), (444, 314)], [(388, 342), (418, 342), (446, 348)], [(386, 354), (412, 364), (434, 374)]))
    o.append(move("flap", (376, 342), f))
    # the curl of her tail, then the body it grows from
    spiral = [(318, 420), (326, 470), (306, 524), (252, 548), (198, 530), (180, 484), (202, 446), (240, 444), (256, 472), (238, 492)]
    curl = p.piece(limb(spiral, 104, 20), c, 1.1, 34) + "".join(p.mark(pts, dark, 8) for pts in ([(352, 500), (332, 498), (314, 506)], [(322, 546), (308, 534), (290, 528)], [(262, 574), (256, 558), (244, 546)], [(196, 554), (204, 540), (202, 526)], [(162, 502), (176, 498), (184, 488)]))
    o.append(move("curl", (322, 428), curl))
    o.append(p.piece("M 268 270 C 340 266 388 312 386 370 C 384 420 362 462 318 480 C 284 486 262 462 252 430 C 226 392 214 340 226 300 C 234 282 250 272 268 270 Z", c, 1.1, 36))
    o.append(p.piece("M 246 304 C 282 300 316 330 320 376 C 322 416 312 448 296 462 C 276 460 262 440 256 420 C 236 388 226 340 246 304 Z", belly, .5, 30))
    o += [p.mark(pts, "#f2b58e", 7) for pts in ([(240, 336), (272, 344), (306, 338)], [(246, 368), (280, 378), (316, 370)], [(256, 400), (284, 410), (316, 404)], [(268, 430), (288, 438), (310, 434)])]
    # a crown of little fins, and her cheeks' frills
    crest = [(-62, -104, -34, 1.0), (-24, -126, -14, 1.15), (22, -126, 8, 1.15), (62, -104, 30, 1.0)]
    o += [Pose(p, *h.at(x, y), s, t).piece("M -18 20 C -26 -12 -14 -42 0 -62 C 14 -42 26 -12 18 20 Z", fin, .9, 26) for x, y, t, s in crest]
    for way in (-1, 1):
        o.append(h.piece(place("M 92 -16 C 126 -52 154 -52 172 -40 C 162 -26 164 -16 174 -4 C 158 2 156 14 160 28 C 136 34 112 28 96 14 Z", way=way), fin, .9, 30))
        o += [h.mark([(way * a, b) for a, b in pts], "#eb9f26", 6) for pts in ([(112, -22), (134, -32), (156, -34)], [(112, -6), (136, -6), (158, -6)], [(112, 8), (132, 16), (148, 20)])]
    o.append(h.piece("M 0 -120 C 76 -122 124 -74 124 -8 C 124 44 96 78 62 92 C 40 102 -40 102 -62 92 C -96 78 -124 44 -124 -8 C -124 -74 -76 -122 0 -120 Z", c, 1.2, 36))
    o += [h.flat(ellipse(x, y, r, r * .8), "#ffa9bd") for x, y, r in ((-44, -88, 9), (-12, -98, 7), (26, -94, 9), (58, -78, 6))]
    o += h.cheeks(88, 36, 20, "#ff4f7f")
    # her nose: a little trumpet, blowing bubbles to one side
    x, y = h.at(4, 34)
    o.append(p.join(h.piece(limb([(14, 28), (-32, 54), (-78, 86)], 62, 34), "#ff9ab3", .9, 24), x, y, 50))
    o.append(h.piece(ellipse(-88, 94, 15, 26, 36), "#ffc0cd", .6, 16))
    o.append(h.piece(ellipse(-91, 96, 8, 16, 36), MOUTH, .25, 12))
    o += bubbles(p, (118, 344, 17), (84, 384, 23), (128, 398, 11), (66, 330, 11))
    return o + h.eyes((-58, -6), (58, -6), r=1.28, iris="#b03a6a")


def jellyfish():
    p = Paper(264)
    h = Pose(p, 300, 222, 1.1)
    o = []
    # two little fish following her light
    for x, y, t, way, colour in ((56, 400, .66, 1, "#ffb52b"), (548, 378, .6, -1, "#5fc9f5")):
        o.append(move("bob", (x, y), p.piece(place("M -46 0 C -24 -28 14 -28 34 -4 L 62 -26 L 58 2 L 62 28 L 34 8 C 14 30 -24 28 -46 0 Z", x, y, t, way), colour, .7, 20) + p.flat(ellipse(x - way * 24 * t, y - 5 * t, 5, 5), "#20213a"), delay=-.5 * way))
    # long ribbons, each drifting in its own time
    ribbons = (([(180, 310), (138, 390), (176, 460), (122, 548)], "#ff9fdc", 34), ([(420, 310), (462, 390), (424, 460), (478, 548)], "#ff9fdc", 34), ([(218, 320), (246, 410), (208, 490), (236, 580)], "#6fe3ee", 32),
               ([(382, 320), (354, 410), (392, 490), (364, 580)], "#6fe3ee", 32), ([(300, 320), (280, 410), (322, 490), (298, 588)], "#ffe07a", 34))
    for k, (line, colour, wide) in enumerate(ribbons):
        o.append(move("sway", line[0], p.piece(limb(line, wide, 9), colour, .9, 34), delay=round(-.8 * k, 2)))
    # frilly arms under the bell
    for x, way in ((266, -1), (334, 1)):
        pts = [(x + way * (13 * math.sin(k * 1.15) + k * .8), 318 + k * 10.5) for k in range(18)]
        o.append(p.piece(limb(pts, 46, 12), "#f9c9ff", .9, 16))
    # her bell, glowing from the inside
    o.append(h.piece("M 0 -166 C 118 -166 180 -76 182 22 C 184 56 176 84 160 98 C 148 116 124 116 112 98 C 100 120 70 122 58 102 C 44 124 14 126 0 106 C -14 126 -44 124 -58 102 C -70 122 -100 120 -112 98 C -124 116 -148 116 -160 98 C -176 84 -184 56 -182 22 C -180 -76 -118 -166 0 -166 Z", "#c58bff", 1.4, 34))
    o.append(h.piece("M 0 -140 C 98 -140 150 -66 152 12 C 154 52 138 74 110 80 C 60 90 -60 90 -110 80 C -138 74 -154 52 -152 12 C -150 -66 -98 -140 0 -140 Z", "#e0b3ff", .4, 34))
    o.append(h.piece("M 0 -108 C 74 -108 118 -52 120 8 C 120 44 104 60 80 64 C 40 72 -40 72 -80 64 C -104 60 -120 44 -120 8 C -118 -52 -74 -108 0 -108 Z", "#fbe3ff", .4, 34))
    o += [h.piece(ellipse(x, y, r, r), colour, .3, 12) for x, y, r, colour in ((-132, 30, 10, "#fff3a8"), (-126, -14, 8, "#9ff5f5"), (-106, -60, 10, "#fff3a8"), (-70, -102, 8, "#9ff5f5"), (-22, -124, 10, "#fff3a8"), (26, -124, 8, "#9ff5f5"), (72, -100, 10, "#fff3a8"), (108, -58, 8, "#9ff5f5"), (128, -12, 10, "#fff3a8"), (134, 32, 8, "#9ff5f5"))]
    o += h.cheeks(80, 30, 20, "#ff9fd8") + h.grin(0, 26, 62, 40)
    o += twinkles(p, (66, 96, 28), (534, 96, 28), (560, 470, 18), (46, 500, 18), (118, 44, 16), (484, 44, 16), colour="#fff3a8")
    return o + h.eyes((-48, -12), (48, -12), r=1.3, iris="#8a3fd0")


def shark():
    p = Paper(269)
    c, dark, belly, navy, gold = "#6f93b8", "#4c6c92", "#f2f7fb", "#2c3358", "#ffcf4a"
    h = Pose(p, 300, 250, 1, -3)
    o = []
    # a tail behind, and a fin on his back
    o.append(move("sway", (200, 480), p.piece(flip("M 372 500 C 436 500 470 474 486 448 C 496 424 514 410 536 406 C 540 424 538 440 530 456 C 556 458 570 476 576 504 C 540 512 512 506 492 492 C 462 532 420 550 372 548 Z"), dark, 1.0, 40)))
    # one fin waves, the other has the map
    o.append(move("wave", (196, 408), p.piece("M 226 378 C 168 372 110 336 74 284 C 62 318 66 360 88 392 C 118 434 174 452 222 446 Z", c, 1.0, 36)))
    # the other fin hugs the map: out from his side, round behind it, and its tip over the front
    hold = p.piece("M 372 356 C 432 358 480 380 490 430 C 496 474 460 506 414 503 C 380 501 352 493 328 472 C 362 474 398 470 420 454 C 440 438 424 424 372 424 Z", c, 1.0, 40)
    o.append(hold)
    o.append(p.piece("M 300 300 C 384 300 426 364 424 440 C 422 510 376 556 300 556 C 224 556 178 510 176 440 C 174 364 216 300 300 300 Z", c, 1.1, 38))
    vest = "M 300 340 C 358 340 386 386 386 444 C 386 508 352 546 300 546 C 248 546 214 508 214 444 C 214 386 242 340 300 340 Z"
    o.append(p.piece(vest, belly, .5, 32))
    o.append(p.only("".join(p.piece(limb([(190, y), (300, y + 12), (410, y)], 22, 22), "#ff5f6d", .2, 40) for y in (404, 452, 500)), vest))
    # the treasure map, flat against his tummy (a fin has no fingers, so it can't pinch)
    m = Pose(p, 390, 436, 1.06, 9)
    o.append(m.piece("M -66 -62 C -40 -70 -20 -54 0 -60 C 22 -68 44 -54 66 -62 L 62 -20 L 68 22 L 62 60 C 40 68 20 54 0 60 C -22 66 -44 54 -66 62 L -62 20 L -68 -20 Z", "#ffe7b0", 1.0, 40))
    o += [m.mark(pts, "#c98a54", 6) for pts in ([(-52, -2), (-45, -10), (-36, -13)], [(-25, -12), (-17, -7), (-11, 0)], [(-3, 0), (5, -6), (10, -14)])]
    o += [m.mark([(20, -42), (31, -30), (43, -18)], "#ff4f5f", 10), m.mark([(43, -42), (31, -30), (20, -18)], "#ff4f5f", 10)]
    o.append(p.only(hold, "M 250 450 L 424 452 C 444 438 458 416 462 388 L 600 392 L 600 600 L 250 600 Z"))
    for x, way in ((246, -1), (354, 1)):
        o.append(p.piece(place("M -26 -14 C 0 -28 34 -18 48 8 C 34 22 -18 24 -32 12 C -36 2 -34 -8 -26 -14 Z", x, 558, 1.0, way), dark, 1.0, 26))
    # his head: a big friendly snout
    head = "M 0 -150 C 88 -152 150 -96 158 -16 C 164 46 136 96 88 118 C 50 132 -50 132 -88 118 C -136 96 -164 46 -158 -16 C -150 -96 -88 -152 0 -150 Z"
    o.append(h.piece(head, c, 1.3, 40))
    o.append(h.piece("M 0 24 C 62 18 124 24 148 34 C 144 74 120 104 88 118 C 50 132 -50 132 -88 118 C -120 104 -144 74 -148 34 C -124 24 -62 18 0 24 Z", belly, .5, 34))
    # all those teeth, and not one bite
    mouth = "M -92 48 C -48 62 48 62 92 48 C 92 92 48 116 0 116 C -48 116 -92 92 -92 48 Z"
    o.append(h.piece(mouth, MOUTH, .4, 20))
    o.append(h.piece(ellipse(0, 100, 36, 14), "#ff8f9c", .2, 14))
    for k in range(7):
        x = -72 + 24 * k
        y = 57 - abs(x) * .06 + 1
        o.append(h.piece(f"M {x - 11} {y - 3:.1f} L {x + 11} {y - 3:.1f} L {x} {y + 19:.1f} Z", "#ffffff", .25, cut=False))
    o += h.cheeks(124, 40, 19)
    # the strap of the eye patch goes round his head and under the hat
    o.append(p.only(h.mark([(-190, -38), (-90, -58), (60, -58)], navy, 11) + h.mark([(70, -48), (120, -44), (190, -16)], navy, 11), h.path(head)))
    # the eye patch, pulled over one eye for fun
    o.append(h.piece("M 30 -58 C 50 -66 84 -68 98 -60 C 104 -22 92 4 66 8 C 40 6 26 -22 30 -58 Z", navy, .8, 24))
    o.append(h.piece(heart(65, -32, 13), "#ff6f8e", .3, 9))
    # the captain's hat, with a fishbone for a badge
    o.append(h.piece("M -104 -92 C -104 -182 -56 -222 0 -222 C 56 -222 104 -182 104 -92 Z", navy, 1.0, 36))
    o.append(h.piece("M -184 -98 C -176 -154 -120 -170 -84 -154 C -50 -184 50 -184 84 -154 C 120 -170 176 -154 184 -98 C 120 -76 60 -66 0 -66 C -60 -66 -120 -76 -184 -98 Z", "#3a4374", 1.2, 40))
    o.append(h.piece("M -184 -98 C -120 -76 -60 -66 0 -66 C 60 -66 120 -76 184 -98 C 184 -90 182 -84 178 -80 C 120 -60 60 -52 0 -52 C -60 -52 -120 -60 -178 -80 C -182 -84 -184 -90 -184 -98 Z", gold, .6, 40))
    o.append(h.piece(ellipse(-34, -118, 20, 18), "#ffffff", .5, 16))
    o.append(h.flat(ellipse(-38, -121, 4, 5), navy))
    o.append(h.mark([(-20, -118), (14, -117), (46, -118)], "#ffffff", 8))
    o += [h.mark([(x, -118 - w), (x + 3, -118), (x, -118 + w)], "#ffffff", 7) for x, w in ((0, 15), (17, 12))]
    o.append(h.piece("M 38 -118 L 60 -134 L 56 -118 L 60 -102 Z", "#ffffff", .4, 40))
    o += twinkles(p, (84, 196, 20), (566, 250, 20), (528, 544, 18), colour="#ffe27a")
    return o + h.eyes((-66, -11), r=1.3, iris="#2f6f9f")


def whale():
    p = Paper(271)
    c, dark, belly, line = "#4a8fe0", "#2f6cc0", "#e4f4ff", "#a9d2f2"
    q = Pose(p, 276, 398)
    o = []
    # a rainbow over her island
    for k, colour in enumerate(("#ff5d6c", "#ff9f3d", "#ffd93d", "#5fd07a", "#a07bf0")):
        r = 220 - 18 * k
        i = r - 22
        o.append(p.piece(f"M {276 - r} 440 L {276 - r} 330 C {276 - r} {330 - r * 1.32:.0f} {276 + r} {330 - r * 1.32:.0f} {276 + r} 330 L {276 + r} 440 L {276 + i} 440 L {276 + i} 330 C {276 + i} {330 - i * 1.32:.0f} {276 - i} {330 - i * 1.32:.0f} {276 - i} 330 L {276 - i} 440 Z", colour, .5, 60))
    # her tail, high out of the water
    t = p.piece("M 420 462 C 506 458 546 410 536 330 L 500 334 C 500 376 480 404 430 410 Z", c, 1.0, 40)
    t += p.piece("M 518 346 C 486 340 448 318 440 272 C 476 262 508 276 522 304 C 534 274 562 256 598 262 C 596 310 560 340 518 346 Z", dark, 1.1, 36)
    o.append(move("sway", (470, 470), t))
    # the island on her back: palms, a lighthouse, a hut
    o.append(p.piece("M 96 318 C 110 262 190 236 276 236 C 362 236 436 262 452 318 C 400 344 150 344 96 318 Z", SAND, 1.0, 40))
    o.append(p.piece("M 132 268 C 164 232 226 218 284 222 C 340 222 396 238 420 268 C 380 282 340 270 300 280 C 250 290 180 288 132 268 Z", "#7fd06a", .7, 34))
    o.append(p.piece("M 318 248 L 330 122 L 372 122 L 386 248 C 364 256 340 256 318 248 Z", "#ffffff", 1.1, 60))
    o += [p.piece(d, "#ff5f6d", .2, 60) for d in ("M 327 152 L 375 152 L 378 178 L 325 178 Z", "M 322 204 L 381 204 L 384 230 L 320 230 Z")]
    o.append(p.piece("M 334 90 L 368 90 L 370 122 L 332 122 Z", "#ffe27a", .7, 40))
    o.append(p.piece("M 324 94 C 330 66 344 56 351 50 C 358 56 372 66 378 94 Z", "#ff5f6d", 1.0, 40))
    o.append(p.piece("M 322 118 L 380 118 L 382 130 L 320 130 Z", "#3a4374", .6, 50))
    o.append(p.piece(limb([(206, 262), (200, 200), (220, 136)], 24, 15), "#b9804a", .9, 30))
    o += [p.mark([(192 + d, y), (202 + d, y + 4), (212 + d, y)], "#8f5d30", 5) for y, d in ((236, 1), (214, 1), (192, 2), (170, 7))]
    leaves = "".join(p.piece(limb([(220, 134), (220 + a * .55, 134 + b * .55 - 16), (220 + a, 134 + b)], 30, 6), colour, .9, 30)
                     for a, b, colour in ((-84, 34, "#3fa65a"), (84, 30, "#3fa65a"), (-70, -18, "#56c070"), (66, -24, "#56c070"), (-22, -56, "#6fd483"), (30, -54, "#6fd483")))
    o.append(move("sway", (220, 134), leaves + p.piece(ellipse(212, 142, 11, 11), "#8f5d30", .7, 14) + p.piece(ellipse(232, 144, 11, 11), "#a56c3a", .7, 14)))
    o.append(p.piece("M 246 270 L 250 236 L 296 236 L 300 270 Z", "#ffb52b", .8, 50))
    o.append(p.piece("M 238 242 L 273 206 L 308 242 Z", "#c98a54", .9, 50))
    o.append(p.piece("M 264 270 L 264 254 C 264 244 282 244 282 254 L 282 270 Z", "#8f5d30", .2, 30))
    # Wanda herself
    body = "M 0 -106 C 126 -108 222 -62 232 16 C 236 84 160 136 0 138 C -160 136 -236 84 -232 16 C -222 -62 -126 -108 0 -106 Z"
    o.append(q.piece(body, c, 1.4, 44))
    tummy = "M -214 52 C -120 72 120 72 214 52 C 186 108 110 136 0 138 C -110 136 -186 108 -214 52 Z"
    o.append(q.piece(tummy, belly, .5, 40))
    o.append(p.only("".join(q.mark([(x, 74), (x * .9, 108), (x * .7, 146)], line, 8) for x in range(-160, 161, 40)), q.path(tummy)))
    o += [q.flat(ellipse(x, y, r, r * .8), "#7fb4f0") for x, y, r in ((-176, -22, 11), (-154, -46, 7), (176, -22, 11), (154, -46, 7), (-192, 4, 6), (192, 4, 6))]
    o += q.cheeks(116, 24, 23) + q.grin(0, 14, 96, 54)
    o.append(move("flap", (440, 444), p.piece("M 430 420 C 478 424 520 452 536 492 C 498 504 448 490 424 462 C 410 446 414 424 430 420 Z", dark, 1.0, 34)))
    o.append(p.piece("M 122 420 C 74 424 32 452 16 492 C 54 504 104 490 128 462 C 142 446 138 424 122 420 Z", dark, 1.0, 34))
    # the sea
    wave = "M 10 556 C 40 508 86 506 116 536 C 146 500 200 500 230 534 C 262 500 316 500 346 534 C 376 500 430 500 460 536 C 492 506 548 508 586 556 C 590 590 540 596 300 596 C 60 596 6 590 10 556 Z"
    o.append(p.piece(place(wave, 0, -14), "#63cdf3", 1.1, 30))
    o += [p.mark([(x, y - 14) for x, y in pts], FOAM, 10) for pts in ([(40, 548), (74, 528), (106, 552)], [(140, 548), (174, 524), (212, 550)], [(256, 548), (290, 524), (328, 550)], [(370, 548), (404, 524), (442, 550)], [(484, 550), (518, 530), (554, 552)])]
    o += twinkles(p, (40, 120, 28), (516, 118, 28), (96, 46, 20), (452, 44, 20), (572, 214, 18), (20, 236, 16), colour="#ffe27a")
    return o + q.eyes((-76, -18), (76, -18), r=1.44, iris="#1f4f9f")


VIEW = {"beach-ball": "-12 -12 624 624", "starfish": "-40 -18 672 672", "crab": "-42 -36 706 706", "bucket": "-22 -4 616 616", "seagull": "-16 0 616 616",
        "turtle": "-2 -28 692 692", "seahorse": "-10 -26 640 640", "octopus": "-20 -18 640 640", "jellyfish": "-24 -10 648 648", "shark": "0 -12 640 640", "whale": "-24 -14 652 652"}
DRAW = {f.__name__.replace("_", "-"): f for f in (crab, starfish, bucket, beach_ball, clownfish, seagull, turtle, octopus, seahorse, jellyfish, shark, whale)}
