"""The Unicorns: twelve of them, sharing one head and one paper, each with its own coat, mane, pose and story."""
import math

from kit import Paper, ellipse, group, limb, move, place
from parts import BLUSH, Pose, cloud, flower, heart, star, twinkles

HEAD = ("M 0 -118 C 62 -120 108 -78 112 -18 C 114 26 94 52 88 82 C 80 118 42 134 0 134 C -42 134 -80 118 -88 82 "
        "C -94 52 -114 26 -112 -18 C -108 -78 -62 -120 0 -118 Z")
MUZZLE = "M 0 46 C 46 42 80 60 81 86 C 80 117 42 131 0 131 C -42 131 -80 117 -81 86 C -80 60 -46 42 0 46 Z"
EAR = "M -100 -62 C -134 -98 -144 -146 -126 -170 C -94 -162 -60 -132 -48 -100 Z"
EAR_IN = "M -98 -82 C -118 -106 -124 -134 -116 -148 C -96 -140 -76 -120 -68 -102 Z"
HORN = "M -25 -98 C -15 -150 -7 -200 2 -238 C 11 -200 20 -150 27 -98 C 12 -88 -12 -88 -25 -98 Z"
BODY = ("M 300 312 C 356 312 386 356 402 414 C 422 484 416 530 378 544 C 340 554 260 554 222 544 C 184 530 178 484 198 414 C 214 356 244 312 300 312 Z")
GOLD, GOLD_DARK = "#ffcf4a", "#dd9417"


def mirror(pts):
    return [(-x, y) for x, y in pts]


def horn(h: Pose, colour=GOLD, dark=GOLD_DARK):
    o = [h.piece(HORN, colour, 1.0, 40)]
    for y, w in ((-114, 21), (-142, 16), (-168, 11), (-192, 7)):
        o.append(h.mark([(-w, y + 5), (0, y + 1), (w + 2, y - 9)], dark, 6))
    return o


def ears(h: Pose, coat, inner):
    o = []
    for way in (1, -1):
        o += [h.piece(place(EAR, way=way), coat, .9, 30), h.piece(place(EAR_IN, way=way), inner, .3, 24)]
    return o


def face(h: Pose, coat, muzzle, nostril, blush=BLUSH, iris="#565a9c", mouth="smile", asleep=False):
    """The head and its face, without the horn or the hair. The eyes come back apart, to go on last."""
    o = [h.piece(HEAD, coat, 1.2, 34), h.piece(MUZZLE, muzzle, .4, 30)]
    o += h.cheeks(88, 36, 19, blush)
    o += [h.mark([(-27, 70), (-25, 76), (-26, 82)], nostril, 9), h.mark([(27, 70), (25, 76), (26, 82)], nostril, 9)]
    o += h.grin(0, 92, 46, 24) if mouth == "grin" else h.smile(0, 97, 44)
    return o, h.eyes((-56, 0), (56, 0), r=1.16, iris=iris, asleep=asleep)


def locks(h: Pose, colours, lines, wide=54, thin=12, lift=.9):
    """Hair: one tapering lock for each line, the colours taking turns."""
    return [h.piece(limb(line, wide, thin), colours[k % len(colours)], lift, 40) for k, line in enumerate(lines)]


# falling down one side of the head, behind it
SIDE = [[(60, -96), (124, -56), (150, 8), (140, 70), (168, 124)], [(70, -90), (118, -20), (126, 50), (112, 104), (128, 156)],
        [(50, -96), (100, -30), (100, 60), (88, 124), (96, 176)]]
FORELOCK = [[(6, -112), (44, -98), (82, -70), (106, -28)], [(4, -114), (-34, -104), (-74, -78), (-106, -34)], [(4, -114), (-20, -92), (-44, -72), (-74, -58)]]


def tail(p: Paper, colours, way=1, x=392, y=462, lines=None):
    """A tail coming out from behind the body: three locks curling up."""
    lines = lines or [[(0, 0), (52, 6), (92, -24), (98, -74), (74, -112)], [(0, 8), (60, 24), (116, 4), (136, -48), (126, -84)],
                      [(0, 14), (54, 40), (110, 34), (150, 4), (166, -30)]]
    t = Pose(p, x, y)
    return move("sway", (x, y), "".join(t.piece(limb([(way * a, b) for a, b in line], 44, 10), colours[k % len(colours)], .9, 40) for k, line in enumerate(lines)))


def sitting(p: Paper, coat, shade, hoof, belly=None, legs=(262, 338)):
    """Sitting up, front legs together, feet out at the sides."""
    o = []
    for x, way in ((186, -1), (414, 1)):
        o.append(p.piece(ellipse(x, 520, 46, 31, 10 * way), shade, 1.0, 26))
        o.append(p.piece(ellipse(x + 26 * way, 527, 22, 24, 8 * way), hoof, .5, 20))
    o.append(p.piece(BODY, coat, 1.1, 36))
    if belly:
        o.append(p.piece("M 300 350 C 332 350 344 366 342 382 C 338 402 320 412 300 412 C 280 412 262 402 258 382 C 256 366 268 350 300 350 Z", belly, .3, 30))
    for x in legs:
        leg = p.piece(f"M {x - 24} 432 C {x - 26} 470 {x - 27} 500 {x - 30} 540 C {x - 14} 552 {x + 14} 552 {x + 30} 540 C {x + 27} 500 {x + 26} 470 {x + 24} 432 C {x + 14} 420 {x - 14} 420 {x - 24} 432 Z", coat, .9, 30)
        o.append(p.join(leg, x, 428, 46))
        o.append(p.piece(f"M {x - 30} 522 C {x - 12} 529 {x + 12} 529 {x + 30} 522 C {x + 35} 536 {x + 35} 548 {x + 31} 555 C {x + 12} 561 {x - 12} 561 {x - 31} 555 C {x - 35} 548 {x - 35} 536 {x - 30} 522 Z", hoof, .8, 22))
    return o


def daisy():
    p = Paper(11)
    h = Pose(p, 300, 262, .92, -3)
    mane, coat = ["#ffd65c", "#8fd6a0", "#ffe791"], "#fff4e6"
    o = [tail(p, mane)]
    o += locks(h, mane, SIDE) + locks(h, mane[::-1], [mirror(l) for l in SIDE])
    o += sitting(p, coat, "#f0dcc4", "#f2a65a")
    o += ears(h, coat, "#ffc2b8")
    f, e = face(h, coat, "#ffe6d3", "#d59a80")
    o += f + locks(h, mane, FORELOCK, 46) + horn(h)
    for x, y, r, c in ((-92, -76, 27, "#ff9fb8"), (-48, -108, 30, "#ffffff"), (48, -110, 30, "#ffffff"), (94, -78, 27, "#b9a2ff")):
        o += flower(p, *h.at(x, y), r, c, "#f5b02e", 6)
    o += flower(p, 128, 500, 34, "#ffffff", "#f5b02e", 7) + flower(p, 92, 540, 26, "#ff9fb8", "#f5b02e", 6) + flower(p, 160, 548, 22, "#b9a2ff", "#f5b02e", 6)
    return o + e


def puddles():
    p = Paper(23)
    h = Pose(p, 300, 270, .9, 4)
    mane, coat = ["#3f6fd8", "#58c4e8", "#7f8ff0"], "#cfe8fb"
    o = [p.piece("M 70 540 C 84 512 180 506 300 508 C 430 506 520 514 532 540 C 536 566 430 574 300 574 C 170 574 64 566 70 540 Z", "#6cc3f0", .6, 40),
         p.piece("M 130 540 C 150 526 220 522 300 524 C 390 522 450 528 470 542 C 460 556 380 560 300 560 C 210 560 140 554 130 540 Z", "#a9e1fb", .3, 40)]
    o += [tail(p, mane, 1, 396, 470)]
    o += locks(h, mane, SIDE) + locks(h, mane[::-1], [mirror(l) for l in SIDE])
    o.append(p.piece("M 300 312 C 352 312 380 350 394 404 C 408 462 402 496 368 506 C 336 514 264 514 232 506 C 198 496 192 462 206 404 C 220 350 248 312 300 312 Z", coat, 1.1, 36))
    # the raincoat, open at the front
    o.append(p.piece("M 262 330 C 230 340 206 372 194 416 C 184 456 184 482 192 500 C 214 512 244 514 266 508 C 274 452 276 388 262 330 Z", "#ffcb2e", 1.0, 34))
    o.append(p.piece("M 338 330 C 370 340 394 372 406 416 C 416 456 416 482 408 500 C 386 512 356 514 334 508 C 326 452 324 388 338 330 Z", "#ffcb2e", 1.0, 34))
    o += [p.piece(ellipse(266 + (y - 380) * .05, y, 8, 8), "#e8792b", .4, 12) for y in (372,)]
    for x, way in ((258, -1), (342, 1)):
        o.append(p.piece(limb([(x + 14 * way, 372), (x + 10 * way, 430), (x, 494)], 60, 58), "#ffd84f", 1.0, 34))
        o.append(p.piece(f"M {x - 28} 478 C {x - 10} 472 {x + 10} 472 {x + 28} 478 L {x + 28} 520 C {x + 44} 526 {x + 48} 546 {x + 36} 552 C {x + 10} 558 {x - 20} 558 {x - 34} 550 C {x - 40} 530 {x - 30} 510 {x - 28} 478 Z", "#ff9f1c", 1.0, 30))
        o.append(p.piece(f"M {x - 32} 474 C {x - 10} 466 {x + 10} 466 {x + 32} 474 L {x + 32} 490 C {x + 10} 484 {x - 10} 484 {x - 32} 490 Z", "#ffe07a", .7, 24))
    o += ears(h, coat, "#ffc2d4")
    f, e = face(h, coat, "#eef8ff", "#7fa6cc", mouth="grin", iris="#3b6fc4")
    o += f + locks(h, mane, FORELOCK, 44)
    # a rain hat, the horn popping through
    o.append(h.piece("M -142 -58 C -122 -84 -60 -98 0 -98 C 60 -98 122 -84 142 -58 C 150 -42 128 -36 104 -44 C 60 -58 -60 -58 -104 -44 C -128 -36 -150 -42 -142 -58 Z", "#ffb81f", 1.2, 34))
    o.append(h.piece("M -84 -72 C -84 -130 -44 -160 0 -160 C 44 -160 84 -130 84 -72 C 50 -84 -50 -84 -84 -72 Z", "#ffcb2e", 1.0, 34))
    o.append(h.mark([(-82, -86), (-40, -97), (0, -99), (40, -97), (82, -86)], "#e8932b", 8))
    o.append(h.piece("M -19 -150 C -12 -180 -5 -214 2 -244 C 9 -214 15 -180 21 -150 C 10 -143 -9 -143 -19 -150 Z", GOLD, .9, 40))
    o += [h.mark([(-w, y + 5), (0, y + 1), (w + 2, y - 9)], GOLD_DARK, 6) for y, w in ((-166, 13), (-190, 9))]
    drop = "M 0 -24 C 8 -8 17 2 16 12 C 14 26 -14 26 -16 12 C -17 2 -8 -8 0 -24 Z"
    for k, (x, y, s) in enumerate(((108, 470, 1.2), (72, 412, .9), (504, 300, 1.0), (528, 220, .8), (92, 320, .8))):
        o.append(move("bob", (x, y), p.piece(place(drop, x, y, s), "#58b8f0", .6, 16), delay=-.7 * k))
    return o + e


def snooze():
    p = Paper(31)
    mane, coat = ["#b48cf2", "#ff9fd0", "#8fb8ff"], "#e9defc"
    h = Pose(p, 236, 352, .86, -8)
    o = [p.piece(cloud(300, 556, 500, 190), "#ffffff", 1.0, 44),
         p.piece(cloud(330, 560, 400, 90), "#dcebff", .5, 40)]
    t = [[(0, 0), (54, -8), (92, 18), (88, 54), (56, 76)], [(0, 10), (44, 10), (68, 34), (52, 66), (22, 80)], [(0, -8), (66, -30), (120, 4), (118, 56), (92, 92)]]
    o.append(tail(p, mane, 1, 420, 424, t))
    o.append(p.piece("M 226 396 C 262 328 372 316 432 352 C 478 382 492 440 462 480 C 420 508 262 512 210 490 C 188 464 200 424 226 396 Z", coat, 1.1, 36))
    o.append(p.piece("M 384 430 C 426 414 462 434 466 462 C 466 488 430 500 392 496 C 372 484 368 446 384 430 Z", "#dccdf6", .8, 26))
    o.append(p.piece("M 392 474 C 420 468 446 472 454 484 C 452 500 416 506 392 500 C 382 494 382 480 392 474 Z", "#9a7be0", .6, 24))
    o += locks(h, mane, [line[:-1] if k == 0 else line for k, line in enumerate(SIDE)], 50) + locks(h, mane[::-1], [mirror(l) for l in SIDE], 50)
    o += ears(h, coat, "#ffc2dd")
    f, e = face(h, coat, "#f8f2ff", "#a58ad0", asleep=True)
    o += f + locks(h, mane, FORELOCK, 46)
    # a nightcap, its tip hanging down
    o.append(h.piece("M -104 -78 C -96 -138 -42 -172 24 -170 C 96 -166 156 -128 176 -66 C 184 -36 172 -18 158 -22 C 146 -56 120 -78 92 -78 C 40 -100 -46 -100 -104 -78 Z", "#5b7be8", 1.1, 34))
    for x, y, r in ((-34, -128, 13), (30, -138, 11), (92, -112, 12), (140, -78, 9)):
        o.append(h.piece(star(x, y, r), "#ffe27a", .3, cut=False))
    o.append(h.piece("M -116 -70 C -60 -102 52 -104 108 -76 C 118 -64 112 -50 98 -52 C 48 -76 -52 -74 -104 -46 C -120 -46 -124 -60 -116 -70 Z", "#ffffff", .9, 30))
    o.append(h.piece(ellipse(166, -10, 22, 22), "#ffffff", 1.0, 16))
    o.append(h.piece("M -23 -100 C -14 -146 -6 -186 2 -220 C 10 -186 18 -146 25 -100 C 12 -92 -12 -92 -23 -100 Z", GOLD, .9, 40))
    o += [h.mark([(-w, y + 5), (0, y + 1), (w + 2, y - 9)], GOLD_DARK, 6) for y, w in ((-118, 18), (-146, 13), (-172, 8))]
    o.append(p.join(p.piece("M 140 474 C 176 454 260 452 330 462 C 352 474 350 500 326 508 C 262 516 160 514 136 502 C 126 492 128 482 140 474 Z", coat, 1.0, 28), 322, 484, 62))
    o.append(p.piece("M 140 474 C 152 468 166 466 176 468 C 170 482 170 498 176 511 C 160 511 144 508 136 502 C 126 492 128 482 140 474 Z", "#9a7be0", .4, 24))
    return o + e + p.zeds((398, 246, 1.0), (446, 176, 1.3), (500, 96, 1.6))


def strawberry(p, x, y, s, tilt=0):
    b = Pose(p, x, y, s, tilt)
    o = [b.piece("M 0 -40 C 40 -52 62 -24 52 12 C 42 48 14 72 0 74 C -14 72 -42 48 -52 12 C -62 -24 -40 -52 0 -40 Z", "#f0364f", 1.0, 26)]
    o += [b.flat(ellipse(a, c, 4.5, 7), "#ffe08a") for a, c in ((-28, -12), (0, -16), (28, -12), (-16, 12), (16, 12), (-28, 28), (28, 28), (0, 38))]
    o.append(b.piece("M 0 -36 L -18 -14 L -26 -36 L -52 -34 L -34 -52 L -40 -70 L -12 -60 L 0 -80 L 12 -60 L 40 -70 L 34 -52 L 52 -34 L 26 -36 L 18 -14 Z", "#4fb558", .7, 60))
    return o


def berry():
    p = Paper(37)
    h = Pose(p, 300, 272, .92, 3)
    mane, coat = ["#f0364f", "#ff7f9f", "#d92a5a"], "#ffc3d3"
    o = [tail(p, ["#f0364f", "#ff7f9f", "#ff9fb8"])]
    curls = [[(60, -92), (130, -66), (166, -6), (138, 48), (170, 92), (150, 134)], [(66, -84), (126, -24), (112, 40), (146, 96), (122, 156)], [(50, -90), (102, -20), (92, 60), (110, 120), (92, 172)]]
    o += locks(h, mane, curls, 58, 16) + locks(h, mane[::-1], [mirror(l) for l in curls], 58, 16)
    o += sitting(p, coat, "#f7a5bd", "#d92a5a", "#ffe1ea")
    o += ears(h, coat, "#ff8fae")
    f, e = face(h, coat, "#ffe1ea", "#d9718f", "#ff6f8f", iris="#a33a6a", mouth="grin")
    o += f + locks(h, mane, FORELOCK, 48)
    o += [h.flat(ellipse(x, y, 4, 6, t), "#f07f9c") for x, y, t in ((-26, 34, 10), (0, 26, 0), (26, 34, -10), (-12, 46, 4), (14, 46, -4))]
    # a strawberry cap with a leafy brim
    o.append(h.piece("M -92 -76 C -100 -136 -52 -178 0 -178 C 52 -178 100 -136 92 -76 C 50 -96 -50 -96 -92 -76 Z", "#f0364f", 1.1, 34))
    o += [h.flat(ellipse(x, y, 5, 8, t), "#ffe08a") for x, y, t in ((-62, -112, 20), (-38, -140, 12), (62, -112, -20), (40, -140, -12), (-34, -106, 8), (36, -106, -8))]
    o.append(h.piece("M -100 -70 L -84 -44 L -62 -78 L -40 -50 L -20 -86 L 0 -58 L 20 -86 L 40 -50 L 62 -78 L 84 -44 L 100 -70 C 74 -108 -74 -108 -100 -70 Z", "#4fb558", .9, 60))
    o.append(h.piece("M -20 -160 C -13 -188 -5 -222 2 -252 C 9 -222 16 -188 22 -160 C 10 -152 -10 -152 -20 -160 Z", GOLD, 1.0, 40))
    o += [h.mark([(-w, y + 5), (0, y + 1), (w + 2, y - 9)], GOLD_DARK, 6) for y, w in ((-174, 14), (-200, 9))]
    o += strawberry(p, 112, 494, .82, -12) + strawberry(p, 172, 524, .56, 14)
    return o + e


def breezy():
    p = Paper(41)
    h = Pose(p, 250, 318, .8, -4)
    mane, coat = ["#ff8a3d", "#ffc24a", "#ff6f61"], "#cdf3e2"
    # a big balloon on a string, held in his front hooves
    string = p.mark([(436, 250), (428, 300), (410, 350), (380, 400), (344, 434)], "#7d6a9a", 7)
    ball = p.piece("M 440 40 C 502 40 536 86 530 140 C 524 196 480 236 440 240 C 400 236 356 196 350 140 C 344 86 378 40 440 40 Z", "#ff5d73", 1.2, 40)
    ball += p.piece("M 440 236 L 424 258 C 434 264 448 264 458 258 Z", "#e03d5c", .6, 30)
    ball += p.flat(ellipse(396, 100, 16, 32, 24), "#ffffff", .6) + p.flat(ellipse(388, 150, 8, 12, 10), "#ffffff", .5)
    o = []
    wind = [[(0, 0), (-50, -10), (-92, 14), (-124, -4)], [(0, 12), (-48, 24), (-96, 40), (-132, 26)], [(0, 22), (-36, 44), (-78, 66), (-108, 62)]]
    o.append(tail(p, mane, 1, 214, 470, [[(20, 0)] + line for line in wind]))
    blown = [[(-40, -96), (-120, -86), (-172, -50), (-214, -66)], [(-60, -76), (-140, -34), (-186, 4), (-226, -4)], [(-60, -40), (-136, 20), (-176, 62), (-214, 62)], [(-60, 0), (-116, 66), (-150, 112), (-186, 122)]]
    o.append(move("sway", h.at(-60, -40), "".join(locks(h, mane, blown, 56, 14))))
    # hind legs dangling, body, front legs up to the string
    for x, tip in ((214, 200), (272, 276)):
        o.append(p.piece(limb([(x, 480), (x - 6, 520), (tip, 552)], 46, 40), "#aee3cc", .9))
        o.append(p.piece(ellipse(tip - 2, 553, 25, 17, -8), "#ff8a3d", .6, 20))
    o.append(p.piece("M 250 366 C 296 366 318 400 324 440 C 330 492 304 524 248 524 C 194 524 172 492 178 440 C 184 400 206 366 250 366 Z", coat, 1.1, 34))
    o.append(string)
    o.append(p.join(p.piece(limb([(212, 424), (182, 462), (204, 496)], 40, 36), coat, 1.0), 212, 424, 34))
    o.append(p.piece(ellipse(208, 498, 21, 18, 20), "#ff8a3d", .7, 20))
    o.append(p.piece(limb([(292, 414), (326, 446), (352, 428)], 42, 36), coat, 1.0))
    o.append(p.piece(ellipse(356, 422, 22, 20, -40), "#ff8a3d", .7, 20))
    o.append(move("bob", (440, 140), ball))
    o += ears(h, coat, "#ffd0b8")
    f, e = face(h, coat, "#effcf6", "#7dbfa4", mouth="grin", iris="#2f8f78")
    o += f
    o += locks(h, mane, [[(10, -112), (-30, -108), (-76, -84), (-116, -62)], [(10, -110), (56, -100), (90, -74), (104, -40)], [(8, -112), (-14, -94), (-44, -76), (-80, -64)]], 46) + horn(h)
    # a scarf in the wind
    scarf = p.piece("M 206 428 C 160 420 128 440 92 428 L 100 446 L 84 458 C 124 474 170 456 212 452 Z", "#6b7df0", .9, 34)
    o.append(move("flutter", (212, 440), scarf))
    o.append(p.piece("M 186 410 C 220 430 282 430 314 410 C 322 424 320 440 312 448 C 280 464 220 464 188 448 C 180 436 180 422 186 410 Z", "#6b7df0", 1.0, 30))
    o += [p.flat(ellipse(x, y, 5, 5), "#ffe27a") for x, y in ((214, 440), (250, 446), (286, 440))]
    o.append(p.piece(cloud(488, 470, 150, 62), "#ffffff", .8, 30))
    return o + e


def pip():
    p = Paper(43)
    h = Pose(p, 300, 226, .78, 5)
    mane, coat = ["#ff6fa8", "#3fc6c0", "#ffd65c"], "#ffe9cf"
    o = [p.piece("M 104 520 C 104 492 200 484 300 484 C 400 484 496 492 496 520 C 494 548 400 560 300 560 C 200 560 106 548 104 520 Z", "#ffffff", 1.1, 40),
         p.piece("M 160 516 C 164 504 230 498 300 498 C 370 498 436 504 440 516 C 432 530 370 536 300 536 C 230 536 168 530 160 516 Z", "#cfe4ff", .4, 40)]
    # the handle, behind the cup
    o.append(p.piece(limb([(416, 392), (474, 376), (500, 410), (478, 452), (406, 470)], 30, 30), "#5b9cf0", 1.0))
    o += locks(h, mane, SIDE) + locks(h, mane[::-1], [mirror(l) for l in SIDE])
    o.append(p.piece("M 300 300 C 350 300 372 340 376 400 L 224 400 C 228 340 250 300 300 300 Z", coat, .9, 34))
    o.append(p.piece("M 168 372 C 168 360 230 354 300 354 C 370 354 432 360 432 372 C 430 388 370 394 300 394 C 230 394 170 388 168 372 Z", "#3a6fc4", .3, 40))
    o.append(p.piece("M 236 380 C 238 322 260 306 300 306 C 340 306 362 322 364 380 C 340 390 260 390 236 380 Z", coat, .5, 30))
    o += ears(h, coat, "#ffb8a8")
    f, e = face(h, coat, "#fff6ea", "#d9a07a", iris="#2f7f9c")
    cup = [p.piece("M 164 370 C 200 390 400 390 436 370 C 438 440 414 508 360 526 C 330 532 270 532 240 526 C 186 508 162 440 164 370 Z", "#7fb6fa", 1.2, 40)]
    cup.append(p.piece("M 162 366 C 200 388 400 388 438 366 L 438 386 C 400 408 200 408 162 386 Z", "#ffffff", .5, 40))
    for x, y, s in ((232, 452, 1.5), (300, 466, 1.8), (368, 452, 1.5)):
        cup.append(p.piece(heart(x, y, 15 * s), "#ffffff", .3, 20))
    o += cup
    # the head rests above the rim; two hooves hold on to it
    o += f + locks(h, mane, FORELOCK, 48) + horn(h)
    for x in (206, 394):
        o.append(p.piece(f"M {x - 24} 352 C {x - 22} 336 {x + 22} 336 {x + 24} 352 C {x + 28} 380 {x + 24} 402 {x} 404 C {x - 24} 402 {x - 28} 380 {x - 24} 352 Z", coat, 1.1, 22))
        o.append(p.piece(f"M {x - 25} 382 C {x - 8} 388 {x + 8} 388 {x + 25} 382 C {x + 26} 398 {x + 18} 410 {x} 410 C {x - 18} 410 {x - 26} 398 {x - 25} 382 Z", "#ff6fa8", .5, 20))
    return o + e


# one feather lying along the x axis: a slim root at 0 0, widest near its round tip at 100 0
FEATHER = "M 0 -7 C 24 -20 54 -23 76 -19 C 94 -16 103 -8 102 1 C 101 11 92 18 74 20 C 52 23 24 18 0 7 Z"


def wing(p, x, y, way, colours, size=1.0, delay=0):
    """Raised and spread: long flight feathers in a fan, a shorter row over them, then a soft shoulder. Colours: far row, near row, shoulder, quills."""
    parts = []

    def feather(rx, ry, angle, length, wide, colour, quill=True):
        c, n = math.cos(math.radians(angle)), math.sin(math.radians(angle))
        spot = lambda u, v: (x + way * size * (rx + u * length * c - v * wide * n), y + size * (ry + u * length * n + v * wide * c))
        numbers = iter([float(t) for t in FEATHER.replace("M", "").replace("C", "").replace("Z", "").split()])
        points = [spot(u / 100, v / 20) for u, v in zip(numbers, numbers)]
        path = f"M {points[0][0]:.1f} {points[0][1]:.1f} " + " ".join("C " + " ".join(f"{q[0]:.1f} {q[1]:.1f}" for q in points[k:k + 3]) for k in range(1, len(points) - 2, 3)) + " Z"
        parts.append(p.piece(path, colour, .8, 44, .5))
        if quill:
            parts.append(p.mark([spot(.5, 0), spot(.68, -.04), spot(.86, 0)], colours[3], 5 * size))

    # the lowest first, so each feather lies over the one below it
    for k, (angle, length) in enumerate(((34, 104), (17, 130), (0, 156), (-17, 180), (-34, 200), (-51, 208))):
        feather(12 + 5 * k, 24 - 11 * k, angle, length, 27, colours[0])
    for k, (angle, length) in enumerate(((26, 72), (6, 94), (-15, 114), (-36, 130), (-56, 136))):
        feather(8 + 4 * k, 20 - 11 * k, angle, length, 25, colours[1], quill=False)
    for k, (angle, length) in enumerate(((14, 50), (-14, 64), (-42, 76), (-66, 80))):
        feather(4 + 2 * k, 16 - 10 * k, angle, length, 24, colours[2], quill=False)
    return move("flap" if way < 0 else "flapr", (x, y), "".join(parts), delay)


def skye():
    p = Paper(53)
    h = Pose(p, 300, 244, .84, -3)
    mane, coat = ["#58b4f5", "#ffa6cf", "#9fdcff"], "#eaf5ff"
    feathers = ["#6fc0fb", "#a9dbff", "#ffd0e6", "#3f97dc"]
    o = [wing(p, 222, 414, -1, feathers, 1.0), wing(p, 378, 414, 1, feathers, 1.0)]
    o.append(tail(p, ["#ff9fcb", "#ffc6e0", "#ff86bd"], 1, 380, 480, [[(0, 0), (52, 8), (84, -8), (102, -36)], [(0, 10), (54, 28), (100, 18), (128, -8)], [(0, 18), (46, 46), (96, 50), (136, 34)]]))
    o += locks(h, mane, SIDE) + locks(h, mane[::-1], [mirror(l) for l in SIDE])
    o += sitting(p, coat, "#dcecfb", "#58b4f5")
    o.append(p.piece(cloud(300, 572, 420, 74), "#ffffff", 1.0, 40))
    o += ears(h, coat, "#ffc8df")
    f, e = face(h, coat, "#f2f8ff", "#9bbbd8", iris="#2f7fd0", mouth="grin")
    o += f + locks(h, mane, FORELOCK, 48) + horn(h)
    o += twinkles(p, (110, 178, 24), (492, 170, 22), (450, 92, 16), colour="#ffd84a")
    return o + e


def snowflake(p, x, y, r, colour="#ffffff"):
    o = ""
    for k in range(3):
        a = math.radians(60 * k + 90)
        dx, dy = math.cos(a) * r, math.sin(a) * r
        o += p.piece(limb([(x - dx, y - dy), (x, y), (x + dx, y + dy)], r * .2, r * .2), colour, .4, 30)
    for k in range(6):
        a = math.radians(60 * k + 90)
        for side in (-.6, .6):
            sx, sy = x + math.cos(a) * r * .58, y + math.sin(a) * r * .58
            o += p.piece(limb([(sx, sy), (sx + math.cos(a + side) * r * .2, sy + math.sin(a + side) * r * .2), (sx + math.cos(a + side) * r * .36, sy + math.sin(a + side) * r * .36)], r * .15, r * .12), colour, .2, 30)
    return o


def frost():
    p = Paper(59)
    h = Pose(p, 300, 268, .92, 2)
    mane, coat = ["#4fa8ec", "#e4f7ff", "#86d3f7"], "#f1faff"
    o = [tail(p, mane)]
    spiky = [[(56, -96), (128, -70), (180, -50)], [(66, -76), (138, -24), (188, 10)], [(66, -50), (134, 28), (174, 72)], [(56, -30), (116, 70), (142, 132)]]
    o += locks(h, mane, spiky, 62, 4) + locks(h, mane[::-1], [mirror(l) for l in spiky], 62, 4)
    o += sitting(p, coat, "#cbe6f7", "#3f8fd8")
    o += ears(h, coat, "#b9dcf7")
    f, e = face(h, coat, "#ffffff", "#86b6d6", "#ffb3c6", iris="#2a7fc0")
    o += f + locks(h, mane, [[(6, -112), (50, -96), (104, -70)], [(4, -114), (-40, -100), (-104, -72)], [(4, -112), (24, -84), (44, -52)], [(2, -112), (-18, -84), (-36, -50)]], 46, 4)
    # an icicle for a horn, in front of his earmuffs' band
    o.append(h.piece(limb([(-112, -30), (-106, -84), (-64, -126), (0, -142), (64, -126), (106, -84), (112, -30)], 17, 17), "#e9425c", .8))
    o.append(h.piece("M -26 -98 L -14 -160 L 2 -240 L 16 -164 L 28 -98 C 12 -88 -12 -88 -26 -98 Z", "#9fe3fb", 1.0, 60))
    o += [h.flat("M -6 -110 L -4 -168 L 2 -214 L 6 -166 L 6 -110 Z", "#ffffff", .75), h.mark([(16, -106), (12, -140), (8, -176)], "#4fa8ec", 6)]
    # a warm scarf and earmuffs
    for x in (-116, 116):
        o.append(h.piece(ellipse(x, -18, 29, 36), "#ff6f80", 1.1, 16))
        o.append(h.piece(ellipse(x, -18, 15, 20), "#ffb0b8", .3, 16))
    end = p.piece("M 332 402 C 336 440 346 466 344 494 L 358 486 L 370 498 L 380 484 L 394 490 C 394 456 382 424 366 396 Z", "#e9425c", 1.0, 34)
    end += p.mark([(345, 470), (365, 472), (388, 464)], "#ffffff", 8)
    o.append(move("sway", (346, 400), end))
    o.append(p.piece("M 216 374 C 254 398 346 398 384 374 C 398 390 396 408 386 416 C 346 436 254 436 214 416 C 204 404 206 386 216 374 Z", "#e9425c", 1.1, 34))
    o += [p.mark([(x, 388 + d), (x + 3, 402 + d), (x + 1, 418 + d)], "#ffffff", 9) for x, d in ((240, 2), (278, 6), (318, 6), (358, 2))]
    for k, (x, y, r) in enumerate(((86, 180, 34), (516, 200, 30), (98, 420, 26))):
        o.append(move("bob", (x, y), snowflake(p, x, y, r, "#8fd6fa"), delay=-1.1 * k))
    return o + e


def marina():
    p = Paper(61)
    h = Pose(p, 280, 232, .84, -5)
    mane, coat = ["#ff7f8f", "#ffb35c", "#ff9fc4"], "#a9ecdf"
    o = []
    # the tail: scaled, curling to a big fin
    fin = p.piece("M 476 400 C 456 352 414 328 384 334 C 390 366 420 402 462 424 Z", "#c06be8", 1.0, 34)
    fin += p.piece("M 468 400 C 474 344 514 306 552 308 C 558 350 526 402 482 424 Z", "#c06be8", 1.0, 34)
    fin += p.mark([(462, 380), (440, 356), (414, 342)], "#8f45c0", 6) + p.mark([(480, 380), (504, 350), (532, 326)], "#8f45c0", 6)
    o += locks(h, mane, SIDE, 58, 16) + locks(h, mane[::-1], [mirror(l) for l in SIDE], 58, 16)
    o.append(move("wave", (236, 372), p.piece(limb([(250, 372), (176, 392), (112, 356)], 44, 38), coat, 1.0) + p.piece(ellipse(104, 350, 24, 22, 40), "#ff7f8f", .7, 20)))
    o.append(p.piece("M 206 420 C 196 480 220 548 300 556 C 390 562 470 510 492 392 C 484 378 462 376 450 390 C 436 450 400 468 384 440 C 372 420 330 404 280 404 Z", "#7c5fe0", 1.1, 38))
    fin += p.piece(ellipse(472, 402, 25, 17, -6), "#a955d8", .7, 18)
    o.append(move("sway", (470, 400), fin))
    for x, y in ((236, 470), (272, 478), (310, 482), (348, 478), (252, 506), (290, 514), (330, 516), (370, 508), (406, 488), (310, 540), (430, 460), (452, 430)):
        o.append(p.mark([(x - 15, y - 7), (x - 8, y + 5), (x, y + 8), (x + 8, y + 5), (x + 15, y - 7)], "#a893ff", 7))
    o.append(p.piece("M 280 316 C 330 316 352 350 360 396 C 366 428 350 446 320 440 L 300 452 L 280 440 L 258 452 L 238 438 C 208 442 196 424 202 396 C 210 350 232 316 280 316 Z", coat, 1.0, 34))
    # front legs: one waves, one rests
    o.append(p.join(p.piece(limb([(330, 392), (352, 430), (344, 470)], 44, 38), coat, .9), 330, 392, 40))
    o.append(p.piece(ellipse(342, 474, 24, 19, 0), "#ff7f8f", .7, 20))
    o += ears(h, coat, "#ffc2c8")
    f, e = face(h, coat, "#dcfaf2", "#5fb8a4", iris="#1f8f8a", mouth="grin")
    o += f + locks(h, mane, FORELOCK, 50) + horn(h, "#fff0c2", "#e8b04a")
    s = Pose(p, *h.at(-70, -86), .9, -14)
    o.append(s.piece(star(0, 0, 38, 5, .5), "#ff9f3d", .9, 60))
    o += [s.flat(ellipse(a, b, 4, 4), "#ffe0a8") for a, b in ((0, -16), (-14, -3), (14, -3), (0, 3), (-9, 15), (9, 15))]
    for k, (x, y, r) in enumerate(((94, 250, 20), (130, 180, 13), (76, 160, 10), (460, 200, 18), (500, 236, 11))):
        o.append(move("bob", (x, y), p.piece(ellipse(x, y, r, r), "#8fdcf7", .5, 14) + p.flat(ellipse(x - r * .3, y - r * .35, r * .28, r * .2, -30), "#ffffff"), delay=-.8 * k))
    return o + e


def luna():
    p = Paper(67)
    h = Pose(p, 268, 262, .88, -4)
    mane, coat = ["#9a7bff", "#5fd0f5", "#e58bf0"], "#4a4699"
    # the moon she leans on
    o = [p.piece("M 360 66 C 470 74 548 170 544 300 C 540 440 440 548 300 552 C 214 554 132 520 84 462 C 170 500 290 484 362 408 C 446 320 446 170 360 66 Z", "#ffe08a", 1.2, 44)]
    o += [p.flat(ellipse(x, y, r, r * .8, 20), "#f5c65c", .8) for x, y, r in ((500, 250, 18), (470, 380, 24), (400, 470, 15), (508, 316, 9), (330, 510, 11), (455, 160, 11))]
    o += locks(h, mane, SIDE, 58) + locks(h, mane[::-1], [mirror(l) for l in SIDE], 58)
    o.append(tail(p, mane, 1, 356, 474, [[(0, 0), (50, 2), (84, -26), (84, -62)], [(0, 8), (56, 20), (106, -2), (122, -44)], [(0, 14), (50, 40), (104, 30), (142, -4)]]))
    o.append(p.piece("M 268 322 C 320 322 348 364 362 416 C 376 474 372 510 340 522 C 306 532 230 532 196 522 C 164 510 160 474 174 416 C 188 364 216 322 268 322 Z", coat, 1.1, 36))
    for x in (232, 304):
        leg = p.piece(f"M {x - 23} 430 C {x - 26} 466 {x - 27} 486 {x - 29} 520 C {x - 14} 530 {x + 14} 530 {x + 29} 520 C {x + 27} 486 {x + 26} 466 {x + 23} 430 C {x + 14} 418 {x - 14} 418 {x - 23} 430 Z", coat, .9, 30)
        o.append(p.join(leg, x, 426, 46))
        o.append(p.piece(f"M {x - 29} 504 C {x - 12} 511 {x + 12} 511 {x + 29} 504 C {x + 34} 518 {x + 34} 528 {x + 30} 535 C {x + 12} 541 {x - 12} 541 {x - 30} 535 C {x - 34} 528 {x - 34} 518 {x - 29} 504 Z", "#c9d4f5", .8, 22))
    o += ears(h, coat, "#8f7be0")
    # pale discs behind the eyes, or they are lost in the dark coat
    f, e = face(h, coat, "#6f69c4", "#322e74", "#d07be0", iris="#7a5fe0")
    o += f + [h.piece(ellipse(x, 0, 32, 38), "#dcd8ff", .3, 24) for x in (-56, 56)]
    o += h.smile(0, 97, 44, "#efe9ff")
    o += locks(h, mane, FORELOCK, 50) + horn(h, "#dfe8ff", "#8f9fd8")
    o += [h.piece(star(x, y, r, 5), "#fff0b0", .3, cut=False) for x, y, r in ((-88, 46, 8), (-74, 62, 6), (88, 46, 8), (74, 62, 6))]
    o += [p.piece(star(x, y, r, 5), "#fff0b0", .3, cut=False) for x, y, r in ((214, 400, 11), (320, 396, 9), (268, 380, 8), (190, 470, 8), (342, 456, 7))]
    o += twinkles(p, (104, 120, 30), (60, 250, 22), (440, 236, 18), (100, 372, 20), (330, 48, 20), colour="#fff0b0")
    return o + e


def ember():
    p = Paper(71)
    h = Pose(p, 288, 288, .88, 3)
    coat = "#c94a3a"
    o = []
    flame = "M 0 0 C -46 -30 -52 -90 -22 -140 C -22 -112 -8 -104 0 -118 C 10 -146 8 -176 -4 -204 C 44 -170 66 -110 50 -52 C 44 -24 26 -6 0 0 Z"
    # a mane of fire: three colours, each flickering in its own time
    for k, (colour, spots) in enumerate((("#ff6a2b", ((-112, 30, 1.05, -34), (112, 30, 1.05, 34), (-70, -50, 1.0, -16), (72, -50, 1.0, 16), (0, -80, .9, 0), (-92, 104, .9, -58), (92, 104, .9, 58))),
                                         ("#ffa62b", ((-98, 34, .8, -32), (98, 34, .8, 32), (-60, -50, .78, -14), (62, -50, .78, 14), (-88, 102, .68, -56), (88, 102, .68, 56))),
                                         ("#ffe04a", ((-88, 34, .55, -30), (88, 34, .55, 30), (-52, -56, .52, -12), (54, -56, .52, 12))))):
        part = ""
        for x, y, s, tilt in spots:
            q = Pose(p, *h.at(x, y), s * .88, tilt)
            part += q.piece(flame, colour, .8, 40)
        o.append(move("flicker", h.at(0, 60), part, delay=-.5 * k))
    t = ""
    for colour, s in (("#ff6a2b", 1.0), ("#ffa62b", .74), ("#ffe04a", .48)):
        t += Pose(p, 396, 516, s * .9, 48).piece(flame, colour, .8, 40)
    o.append(move("flicker", (396, 516), t, delay=-.3))
    o += sitting(p, coat, "#a83a34", "#5a2430", "#ffb27a", legs=(338,))
    o += ears(h, coat, "#ff9a5c")
    f, e = face(h, coat, "#ffb27a", "#a8503a", "#ff7f5c", iris="#c0521f", mouth="grin")
    o += f + [h.piece(ellipse(x, 0, 31, 37), "#ffd9b0", .3, 24) for x in (-56, 56)]
    o += locks(h, ["#ff6a2b", "#ffa62b", "#ffe04a"], [[(4, -112), (46, -104), (84, -76), (100, -36)], [(2, -114), (-38, -106), (-78, -80), (-100, -38)], [(2, -112), (-14, -88), (-40, -68), (-66, -58)]], 48, 6) + horn(h, "#ffe08a", "#e88a1c")
    # toasting a marshmallow
    o.append(p.piece(limb([(150, 556), (124, 470), (100, 372)], 11, 9), "#8a5a34", .9))
    o.append(p.piece("M 72 318 C 84 308 120 306 132 316 C 138 334 138 358 130 372 C 116 380 86 380 74 372 C 66 356 66 334 72 318 Z", "#fff4e2", 1.0, 26))
    o.append(p.flat("M 72 318 C 84 308 120 306 132 316 C 134 326 134 332 132 336 C 116 326 90 330 70 340 C 68 332 70 324 72 318 Z", "#e0a05c", .9))
    o += [p.mark([(90, 346), (95, 351), (100, 346)], "#8a5a34", 5), p.mark([(108, 346), (113, 351), (118, 346)], "#8a5a34", 5), p.mark([(98, 360), (104, 364), (110, 360)], "#8a5a34", 5)]
    o.append(p.join(p.piece(limb([(250, 414), (190, 466), (126, 452)], 50, 42), coat, 1.0), 250, 414, 50))
    o.append(p.piece(ellipse(118, 448, 25, 23, 10), "#5a2430", .8, 20))
    o += twinkles(p, (530, 250, 16), (70, 216, 16), (500, 150, 13), (536, 372, 13), colour="#ffb52b")
    return o + e


RAINBOW = ["#ff5d6c", "#ff9f3d", "#ffd93d", "#5fd07a", "#4fb0f5", "#a07bf0"]


def aurora():
    p = Paper(79)
    h = Pose(p, 300, 284, .8, 0)
    coat = "#fcefff"
    o = []
    # her rainbow, over her head and down into the cloud
    for k, colour in enumerate(RAINBOW):
        r = 256 - 20 * k
        q = r - 23
        o.append(p.piece(f"M {300 - r} 500 L {300 - r} 330 C {300 - r} {330 - r * 1.3:.0f} {300 + r} {330 - r * 1.3:.0f} {300 + r} 330 L {300 + r} 500 "
                         f"L {300 + q} 500 L {300 + q} 330 C {300 + q} {330 - q * 1.3:.0f} {300 - q} {330 - q * 1.3:.0f} {300 - q} 330 L {300 - q} 500 Z", colour, .5, 60))
    o.append(p.piece(cloud(300, 566, 500, 118), "#ffffff", 1.0, 44))
    feathers = ["#ff9fd0", "#cdb4ff", "#ffe28a", "#e0629f"]
    o += [wing(p, 226, 430, -1, feathers, 1.0), wing(p, 374, 430, 1, feathers, 1.0)]
    left = [[(-46, -100), (-118, -62), (-150, 4), (-138, 74), (-172, 140)], [(-54, -96), (-112, -34), (-126, 42), (-112, 110), (-142, 170)], [(-50, -90), (-98, -10), (-98, 70), (-84, 136), (-108, 194)]]
    o += locks(h, RAINBOW[:3], left, 60, 18) + locks(h, RAINBOW[5:2:-1], [mirror(l) for l in left], 60, 18)
    o += [group([q], "translate(18 22) scale(.94)") for q in sitting(p, coat, "#ead9fb", "#ffc93c")]
    o += ears(h, coat, "#ffb0d6")
    f, e = face(h, coat, "#ffffff", "#cba0c8", iris="#8a4fd0", mouth="grin")
    o += f + locks(h, ["#ff5d6c", "#4fb0f5", "#ffd93d", "#a07bf0"], [[(6, -112), (44, -98), (82, -70), (106, -28)], [(4, -114), (-34, -104), (-74, -78), (-106, -34)], [(6, -114), (30, -88), (58, -70), (86, -60)], [(4, -114), (-20, -92), (-44, -72), (-74, -58)]], 46)
    o.append(h.piece("M -29 -98 C -17 -156 -8 -214 2 -262 C 13 -214 23 -156 31 -98 C 14 -86 -14 -86 -29 -98 Z", GOLD, 1.1, 40))
    o += [h.mark([(-w, y + 5), (0, y + 1), (w + 2, y - 9)], GOLD_DARK, 7) for y, w in ((-154, 17), (-182, 12), (-210, 8))]
    # a crown in front of the horn
    o.append(h.piece("M -76 -82 L -90 -140 L -52 -116 L -30 -156 L 0 -118 L 30 -156 L 52 -116 L 90 -140 L 76 -82 C 40 -100 -40 -100 -76 -82 Z", "#ffb81f", 1.1, 60, slip=.4))
    for x, y, r, c in ((-90, -142, 10, "#ff5d6c"), (-30, -158, 10, "#4fb0f5"), (30, -158, 10, "#5fd07a"), (90, -142, 10, "#a07bf0"), (0, -107, 12, "#ff4fa0"), (-42, -102, 8, "#4fc8f5"), (42, -102, 8, "#4fc8f5")):
        o.append(h.piece(ellipse(x, y, r, r), c, .5, 12))
    o.append(p.piece(heart(300, 424, 27), "#ff5fae", .7, 24))
    o += twinkles(p, (70, 140, 30), (530, 140, 30), (166, 62, 20), (434, 62, 20), (64, 440, 20), (536, 440, 20), colour="#ffe27a")
    return o + e

VIEW = {"puddles": "-15 -8 632 632", "skye": "-25 -20 650 650", "aurora": "-20 -12 640 640"}
DRAW = {f.__name__: f for f in (daisy, puddles, snooze, berry, breezy, pip, skye, frost, marina, luna, ember, aurora)}
