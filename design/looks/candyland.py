"""Candyland: a mouse who bakes, a biscuit house, an ice lolly and a sweet that flies."""
import math
import paper  # noqa: F401
from kit import Paper, ellipse, group, limb, move, place, smooth, turned
from parts import Pose, cloud, heart, star, swirl, wedges

CHOC, ICE, MINT, PINK, RED = "#7a4426", "#fffaf2", "#5fd0b4", "#ff7db1", "#ee3550"
SWEETS = ["#ffd23f", "#ff7db1", "#5fd0b4", "#7ab8ff", "#b98bff", "#ff9a4d"]


def big_lolly(p, x, y, r, foot):
    """The swirly lolly in the mouse's hand, as tall as they are."""
    o = [p.piece(limb([(x, y + r - 10), (x + 2, (y + foot) / 2), (x, foot)], 20, 18), ICE, .9, 40)]
    o.append(p.piece(ellipse(x, y, r, r), PINK, 1.1, 26))
    return o + [p.piece(w, "#fff0f6", .3, 22) for w in wedges(x, y, 4, r - 3, 7, 80, 10)]


def baker_mouse(asleep=False):
    p = Paper(211)
    h = Pose(p, 280, 300, 1.0, -3)
    F, F2, IN = "#b9a7c4", "#a08cae", "#ffb9cf"
    # the tail starts low on the back and curls up in clear air
    o = [p.piece(limb([(190, 520), (120, 540), (70, 500), (66, 440), (100, 420)], 22, 10), "#f0a5bd", .8)]
    for x, t in ((216, -8), (346, 8)):
        o += [p.piece(ellipse(x, 560, 48, 24, t), "#f0a5bd", .9, 22)]
    for way in (-1, 1):
        o += [h.piece(ellipse(way * 122, -70, 76, 78), F, 1.0, 30), h.piece(ellipse(way * 122, -64, 50, 52), IN, .3, 26)]
    o.append(p.piece("M 280 360 C 344 360 380 404 388 456 C 396 516 382 552 340 562 C 312 568 248 568 220 562 C 178 552 164 516 172 456 C 180 404 216 360 280 360 Z", F, 1.1, 34))
    # the free arm rests on the apron
    o.append(p.piece(limb([(236, 384), (152, 446), (190, 500)], 42, 36), F2, .9))
    # apron with stripes and a pocket
    apron = "M 214 420 C 250 432 312 432 346 420 C 364 460 372 510 360 546 C 330 558 230 558 200 546 C 188 510 196 460 214 420 Z"
    o.append(p.piece(apron, ICE, .8, 34))
    o += [p.only(p.mark([(x, 416), (x + 1, 490), (x, 566)], "#ffb3cf", 11), apron) for x in (214, 244, 316, 346)]
    o.append(p.piece(heart(280, 494, 30), RED, .5, 18))
    o.append(p.piece(ellipse(200, 504, 23, 20), "#f7bfd0", .7, 14))
    o += big_lolly(p, 474, 250, 84, 566)
    # one hand round the stick, with the thumb in front
    o.append(p.piece(limb([(330, 380), (408, 452), (470, 424)], 42, 36), F2, 1.0))
    o.append(p.piece(ellipse(476, 420, 24, 21), "#f7bfd0", .7, 14))
    o.append(h.piece("M 0 -110 C 78 -110 124 -62 124 4 C 124 70 72 104 0 104 C -72 104 -124 70 -124 4 C -124 -62 -78 -110 0 -110 Z", F, 1.2, 34))
    o.append(h.piece("M 0 22 C 40 18 66 42 60 66 C 52 88 24 94 0 90 C -24 94 -52 88 -60 66 C -66 42 -40 18 0 22 Z", "#f3eaf6", .4, 26))
    # a chef's hat, leaning a little
    o.append(h.piece("M -70 -92 C -78 -132 -124 -138 -122 -182 C -120 -220 -78 -232 -54 -212 C -40 -246 34 -250 50 -214 C 78 -232 116 -216 116 -180 C 116 -140 76 -132 70 -92 Z", "#ffffff", 1.1, 34))
    o += [h.mark([(x, -108), (x * 1.15, -140), (x * 1.3, -168)], "#e3dbe9", 7) for x in (-34, 0, 34)]
    o.append(h.piece("M -78 -104 C -30 -122 30 -122 78 -104 L 76 -72 C 30 -90 -30 -90 -76 -72 Z", PINK, .7, 34))
    o += h.cheeks(86, 40, 20)
    for way in (1, -1):
        o += [h.mark([(way * 50, y), (way * 88, y + d / 2), (way * 126, y + d)], F2, 6) for y, d in ((58, -4), (72, 10))]
    o.append(h.piece("M 0 50 C -13 44 -21 32 -15 26 C -8 20 8 20 15 26 C 21 32 13 44 0 50 Z", "#f0718f", .5, 12))
    o += [h.mark([(0, 48), (0, 56), (0, 62)], "#8e2f45", 6), h.mark([(-22, 60), (-11, 69), (0, 62)], "#8e2f45", 6), h.mark([(22, 60), (11, 69), (0, 62)], "#8e2f45", 6)]
    return o + h.eyes((-52, -8), (52, -8), r=1.2, iris="#7d5a9c", asleep=asleep) + (p.zeds((420, 124, 1.1), (470, 58, 1.4)) if asleep else [])


def biscuit_house(asleep=False):
    """A gingerbread house. Its windows light up at night."""
    p = Paper(223)
    B, B2 = "#d18d4c", "#b8733a"
    o = [p.piece("M 392 250 L 392 120 L 452 120 L 452 300 Z", B2, .9, 40, .5), p.piece("M 382 128 C 384 100 400 104 410 98 C 424 88 440 98 452 102 C 468 108 464 130 458 142 C 450 150 446 136 438 136 C 430 138 428 150 420 148 C 412 146 410 134 402 136 C 394 146 380 144 382 128 Z", ICE, .7, 20)]
    o.append(p.piece("M 126 292 L 300 130 L 474 292 L 466 566 L 134 566 Z", B, 1.1, 60, .5))
    # an iced roof, with drips and sweets
    roof = "M 300 74 C 316 74 328 84 342 98 L 536 280 C 552 300 540 328 520 326 C 508 324 508 344 494 340 C 480 336 484 312 470 304 C 456 298 452 322 438 312 C 424 302 432 282 418 270 C 404 262 398 282 386 272 C 374 260 382 246 368 234 C 344 212 322 188 300 170 C 278 188 256 212 232 234 C 218 246 226 260 214 272 C 202 282 196 262 182 270 C 168 282 176 302 162 312 C 148 322 144 298 130 304 C 116 312 120 336 106 340 C 92 344 92 324 80 326 C 60 328 48 300 64 280 L 258 98 C 272 84 284 74 300 74 Z"
    o.append(p.piece(roof, ICE, 1.2, 26, cut=False))
    for k, (x, y) in enumerate(((300, 116), (246, 162), (354, 162), (190, 214), (410, 214), (132, 268), (468, 268))):
        o.append(p.piece(ellipse(x, y, 19, 18), SWEETS[k % 6], .8, 12))
    # the door, with a wafer arch, and a knob
    o.append(p.piece("M 246 566 L 246 452 C 248 384 352 384 354 452 L 354 566 Z", ICE, .6, 34))
    o.append(p.piece("M 260 566 L 260 456 C 262 402 338 402 340 456 L 340 566 Z", CHOC, .5, 34))
    o.append(p.piece(ellipse(322, 494, 9, 9), "#ffd23f", .5, 8))
    o.append(p.piece(heart(300, 452, 17), PINK, .4, 14))
    win = "#ffd84f" if asleep else "#bfe9f5"
    for x in (190, 410):
        if asleep:
            o.append(p.flat(ellipse(x, 430, 62, 62), "#ffe58a", .3))
        o += [p.piece(ellipse(x, 430, 40, 40), ICE, .7, 22), p.piece(ellipse(x, 430, 28, 28), win, .3, 18), p.mark([(x, 402), (x + 1, 430), (x, 458)], ICE, 7), p.mark([(x - 28, 430), (x, 431), (x + 28, 430)], ICE, 7)]
    o.append(p.piece(ellipse(300, 288, 36, 36), ICE, .7, 22))
    o.append(p.piece(ellipse(300, 288, 25, 25), win, .3, 16))
    # icing along the bottom, and a gumdrop hedge
    o.append(p.mark([(140, 536), (164, 548), (188, 534), (212, 548), (236, 536)], ICE, 10))
    o.append(p.mark([(364, 536), (388, 548), (412, 534), (436, 548), (460, 536)], ICE, 10))
    for k, (x, s) in enumerate(((84, 1.0), (150, .84), (450, .84), (516, 1.0))):
        c = SWEETS[(k * 2 + 1) % 6]
        o += [p.piece(place("M -36 8 C -36 -18 -24 -52 0 -52 C 24 -52 36 -18 36 8 C 24 16 -24 16 -36 8 Z", x, 572, s), c, 1.0, 24), p.flat(ellipse(x - 12 * s, 572 - 26 * s, 6 * s, 12 * s, 20), "#ffffff", .6)]
    return o


def ice_lolly(asleep=False):
    p = Paper(227)
    h = Pose(p, 300, 270)
    o = []
    for x, way in ((228, -1), (372, 1)):
        o += [p.piece(limb([(x, 440), (x + 4 * way, 490), (x + 4 * way, 540)], 28, 26), "#ff9a4d", .8), p.piece(ellipse(x + 14 * way, 558, 40, 22), "#5fb0f0", .9, 18)]
    down = lambda way: p.piece(limb([(300 + way * 110, 370), (300 + way * 172, 404), (300 + way * 156, 452)], 28, 26), "#ff9a4d", .9) + p.piece(ellipse(300 + way * 154, 460, 20, 19), "#ffffff", .8, 14)
    o.append(down(-1))
    o.append(down(1) if asleep else move("wave", (412, 366), p.piece(limb([(404, 372), (478, 352), (498, 284)], 28, 26), "#ff9a4d", .9) + p.piece(ellipse(500, 272, 20, 19), "#ffffff", .8, 14)))
    # three flavours, one bite gone
    body = "M 172 446 L 172 196 C 172 96 230 48 300 48 C 340 48 370 62 390 86 C 376 92 372 108 382 118 C 372 130 380 148 396 148 C 396 164 410 176 426 172 C 428 180 428 188 428 196 L 428 446 C 422 462 178 462 172 446 Z"
    o.append(p.piece(body, "#ff6f9f", 1.2, 34))
    o.append(p.only(p.piece("M 450 206 C 420 226 392 190 360 208 C 330 226 300 190 268 208 C 236 226 200 192 150 212 L 150 480 L 450 480 Z", "#ffb03d", .3, 40), body))
    o.append(p.only(p.piece("M 150 372 C 190 352 220 390 256 372 C 290 354 320 392 354 372 C 390 354 420 386 450 368 L 450 480 L 150 480 Z", "#8bd95f", .3, 40), body))
    o += [p.flat(ellipse(208, 150, 11, 44, 8), "#ffffff", .6), p.flat(ellipse(206, 226, 8, 13, 4), "#ffffff", .6)]
    o += h.cheeks(86, 48, 20) + (h.smile(0, 46, 44) if asleep else h.grin(0, 40, 58, 36))
    # the stick shows between the legs
    o.insert(0, p.piece("M 274 440 L 326 440 L 324 488 C 320 502 280 502 276 488 Z", "#e8c48c", .8, 40))
    return o + h.eyes((-54, 10), (54, 10), r=1.2, iris="#b0407a", asleep=asleep)


def sweet_fly(asleep=False):
    """A wrapped sweet with twisted-paper wings. Out by day only."""
    p = Paper(229)
    q = Pose(p, 300, 320, 1, -10)
    o = []
    fan = "M 6 -8 C 40 -80 96 -150 176 -160 L 178 -124 L 210 -112 L 194 -84 L 220 -58 L 192 -40 L 196 -8 C 130 14 60 22 6 8 Z"
    low = "M 6 0 C 50 10 110 26 146 66 L 122 78 L 126 104 L 98 102 L 88 126 C 50 100 20 50 6 0 Z"
    for way, how in ((-1, "flap"), (1, "flapr")):
        x, y = q.at(way * 60, -16)
        f = Pose(p, x, y, 1.0, -10)
        o.append(move(how, (x, y), f.piece(place(low, way=way), "#ffc2dc", .9, 60) + f.piece(place(fan, way=way), "#ffe08a", 1.0, 60)
                      + "".join(f.mark([(way * a, b) for a, b in pts], c, 9) for pts, c in (([(30, -20), (90, -80), (150, -126)], "#f5a623"), ([(36, -8), (110, -50), (176, -74)], "#f5a623"), ([(30, 0), (100, -14), (164, -24)], "#f5a623"), ([(30, 24), (70, 50), (104, 82)], PINK)))))
    for way in (-1, 1):
        o += [q.mark([(way * 22, -92), (way * 34, -132), (way * 62, -152)], CHOC, 9), q.piece(ellipse(way * 66, -156, 14, 14), RED, .7, 10)]
    o.append(q.piece(ellipse(0, 0, 104, 102), "#ff6fa5", 1.2, 28))
    o += [q.piece(w, "#ffd3e4", .3, 18) for w in wedges(0, 0, 40, 101, 9, 58, 6)]
    o.append(q.piece(ellipse(0, 4, 72, 68), "#fff2f7", .6, 24))
    o += q.cheeks(48, 24, 13) + q.grin(0, 18, 38, 24)
    return o + q.eyes((-29, -6), (29, -6), r=.86, iris="#b0407a", asleep=asleep)


CANDY = dict(baker_mouse=baker_mouse, biscuit_house=biscuit_house, ice_lolly=ice_lolly, sweet_fly=sweet_fly)
