"""Dresses Sam and the dogs for New Year's Eve.

Sam gets 2027 glasses, a gold jacket, a bow tie and a sparkler (from media/walker/sheet.webp
and wink-head.png); the dogs are cut out of media/facts/dogs.png the same way as at Christmas
and given party hats. Writes walker, wink, cavapoo and dachshund (.webp) to newyear/. The
originals are never touched. Run from the repo root:
    python3 tools/build-newyear-art.py        (needs Pillow, numpy, opencv-python)
"""
from PIL import Image, ImageDraw
import cv2
import numpy as np

W, H, N, S = 220, 320, 14, 6                      # cell size, cells, supersampling
INK, GOLD, GOLD2, PALE = (52, 30, 20), (246, 190, 62), (190, 122, 24), (255, 233, 160)
CORAL, TEAL, CREAM, NAVY = (255, 98, 84), (38, 184, 172), (255, 248, 232), (30, 40, 66)
GLASS = [CORAL, GOLD, TEAL, GOLD]


def curve(*p, n=24):
    """Cubic beziers joined end to end: start, then (c1, c2, end) at a time."""
    out = []
    for k in range(0, len(p) - 1, 3):
        a, b, c, d = (np.array(q, float) for q in p[k:k + 4])
        for i in range(n + 1):
            t = i / n
            out.append(tuple((1 - t) ** 3 * a + 3 * (1 - t) ** 2 * t * b + 3 * (1 - t) * t * t * c + t ** 3 * d))
    return out


class Pen:
    """Draws big and shrinks. `f` bends a point before it's drawn (tilt, squash, move)."""
    def __init__(self, w, h, f=lambda x, y: (x, y), k=1.0):
        self.im = Image.new("RGBA", (int(w * S), int(h * S)))
        self.d, self.f, self.k, self.size = ImageDraw.Draw(self.im), f, k, (int(w), int(h))

    def at(self, pts):
        return [(a * S, b * S) for a, b in (self.f(x, y) for x, y in pts)]

    def fill(self, pts, col, line=2.6):
        q = self.at(pts)
        self.d.polygon(q, fill=col)
        if line:
            self.d.line(q + q[:2], fill=INK, width=int(line * self.k * S), joint="curve")

    def stroke(self, pts, w, col):
        q, r = self.at(pts), w * self.k * S / 2
        self.d.line(q, fill=col, width=int(r * 2), joint="curve")
        for x, y in (q[0], q[-1]):
            self.d.ellipse([x - r, y - r, x + r, y + r], fill=col)

    def done(self):
        return self.im.resize(self.size, Image.LANCZOS)


# ---------- the glasses ----------
# Each number in a box 28 wide and 40 tall, as one line drawn with a fat pen.
NUM = {
    "2": curve((4, 12), (4, -2), (25, -2), (25, 12), (25, 22), (8, 27), (4, 38)) + [(26, 38)],
    "0": curve((14.5, 1), (0, 1), (0, 39), (14.5, 39), (29, 39), (29, 1), (14.5, 1)),
    "7": [(3, 2), (26, 2)] + curve((26, 2), (18, 14), (13, 26), (12, 39)),
}


def numbers(p, x, y, w, h, step):
    """2027 standing on top of the frame, left to right from x, feet on y."""
    for grow, pick in ((6.4, lambda c: INK), (0, lambda c: c), (-5.2, lambda c: tuple(min(255, v + 62) for v in c))):
        for i, (ch, col) in enumerate(zip("2027", GLASS)):
            o = -1.1 if grow < 0 else 0
            p.stroke([(x + i * step + a / 29 * w + o, y - h + b / 40 * h + o) for a, b in NUM[ch]], (8.6 + grow) if grow >= 0 else 2.4, pick(col))


def ring(p, cx, cy, rx, ry):
    a = np.linspace(0, 2 * np.pi, 60)
    pts = [(cx + np.sign(np.cos(t)) * abs(np.cos(t)) ** .8 * rx, cy + np.sign(np.sin(t)) * abs(np.sin(t)) ** .8 * ry) for t in a]
    p.stroke(pts, 10.5, INK)
    p.stroke(pts, 6, GOLD)
    p.stroke([(x - .8, y - 1) for x, y in pts[32:50]], 2, PALE)


def specs_front(p):
    """Centred on the bridge of the nose, looking straight at you."""
    for m in (-1, 1):
        p.fill([(m * 45, -8), (m * 55, -13), (m * 56, -4), (m * 46, 2)], GOLD, 2.4)
    p.stroke([(-7, -5), (0, -8), (7, -5)], 11, INK)
    p.stroke([(-7, -5), (0, -8), (7, -5)], 6, GOLD)
    for m in (-1, 1):
        ring(p, m * 25, 0, 20.5, 18)
        p.stroke([(m * 25 - 9, 6), (m * 25 - 1, -9)], 3, (255, 255, 255, 120))
    p.fill([(-52, -26), (52, -26), (50, -17), (-50, -17)], GOLD, 2.4)
    numbers(p, -57, -29, 25, 42, 29.7)


def specs_side(p):
    """From the side, with the numbers turned a bit towards you or you'd never read them."""
    p.fill([(-44, -9), (8, -9), (8, 0), (-34, 0), (-42, 8), (-49, 4)], GOLD, 2.4)
    ring(p, 11, 0, 10, 18)
    p.fill([(-40, -26), (24, -26), (24, -17), (-40, -17)], GOLD, 2.4)
    numbers(p, -45, -29, 15.5, 35, 18.6)


# ---------- the jacket ----------
FRONT = [[(54, 160), (80, 160), (78, 219), (54, 217)], [(138, 160), (166, 160), (167, 217), (143, 219)]]
SIDE = [[(90, 162), (120, 160), (133, 184), (145, 201), (128, 215), (100, 190)], [(64, 140), (84, 140), (82, 214), (62, 210)]]
IDLE = [[(52, 168), (82, 168), (80, 236), (52, 232)], [(140, 168), (170, 168), (170, 232), (143, 236)]]
TURN = [[(58, 160), (80, 160), (80, 226), (60, 224)], [(138, 162), (164, 162), (164, 226), (140, 226)]]
WAVE = [[(46, 139), (74, 137), (74, 160), (92, 160), (90, 186), (58, 192), (42, 172)], [(142, 168), (180, 168), (184, 232), (150, 238)]]
BOTH = [[(28, 139), (57, 137), (60, 160), (76, 160), (74, 186), (42, 192), (26, 172)], [(140, 160), (156, 168), (163, 150), (186, 154), (194, 176), (176, 200), (146, 190)]]
ARMS = [SIDE] * 6 + [FRONT] * 4 + [IDLE, TURN, WAVE, BOTH]
HEM = [221] * 10 + [231, 221, 231, 231]
TOPS = [20, 17, 14, 14, 14, 17] + [20] * 8
glitter = np.random.default_rng(27)


def tailor(a, i):
    rgb, al = a[..., :3].astype(float), a[..., 3]
    lum = rgb @ [.3, .59, .11]
    dy = TOPS[i] - 20 if i < 6 else 0
    cream = ((lum > 196) & (rgb[..., 2] > 150) & (al > 200)).astype(np.uint8)
    cream[:112 + dy] = 0
    cream[HEM[i] + dy:] = 0
    cream = cv2.morphologyEx(cream, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8))
    n, lab = cv2.connectedComponents(cream)
    shirt = np.zeros(al.shape, bool)
    for k in range(1, n):
        part = lab == k
        # cream is the shirt; pure white is a scrap of the old background
        if part.sum() > 120 and (rgb[part][:, 0] - rgb[part][:, 2]).mean() > 9:
            shirt |= part
    if shirt.sum() < 2000:
        raise SystemExit(f"cell {i}: no shirt found")
    arm = np.zeros(al.shape, np.uint8)
    for poly in ARMS[i]:
        cv2.fillPoly(arm, [np.array(poly) + (0, dy)], 1)
    skin = (arm > 0) & (rgb[..., 0] > rgb[..., 2] + 14) & (al > 60) & ~shirt
    out = rgb.copy()
    # Scraps of the old white background. On a night sky they'd look like he'd been cut out with teeth.
    near = cv2.dilate((al < 40).astype(np.uint8), np.ones((5, 5), np.uint8)) > 0
    scrap = (rgb.min(2) > 176) & (rgb[..., 0] - rgb[..., 2] < 22) & near & ~cv2.erode(shirt.astype(np.uint8), np.ones((3, 3), np.uint8)).astype(bool)
    scrap[292:] = False
    inside = (rgb.min(2) > 226) & (rgb[..., 0] - rgb[..., 2] < 9) & ~shirt
    inside[:140] = inside[284:] = False
    a[..., 3][cv2.dilate((scrap | inside).astype(np.uint8), np.ones((2, 2), np.uint8)) > 0] = 0
    gold = shirt | skin
    soft = cv2.GaussianBlur(gold.astype(np.float32), (3, 3), 0)[..., None]
    shade = np.clip(np.where(skin, lum / 186, lum / 234), 0, 1.05)[..., None]
    # Sequins: a coarse sparkle, some of it catching the light.
    spark = cv2.resize(glitter.random((H // 3, W // 3)), (W, H), interpolation=cv2.INTER_NEAREST)[..., None]
    lame = np.array(GOLD) * (.74 + .3 * spark) + np.array([60, 58, 70]) * (spark > .86)
    out = out * (1 - soft) + lame * shade * soft
    # Evening trousers.
    ys = np.arange(H)[:, None]
    # Skin's pinker than trousers, which is the only way to tell his hands from his legs.
    legs = (ys > HEM[i] + dy - 8) & (ys < (302 if i > 9 else 291 + dy)) & (rgb[..., 0] > rgb[..., 2] + 14) & (rgb[..., 0] - rgb[..., 1] < 44) & (lum > 60) & ~gold
    legs &= ~((ys > 284) & (lum > 205))
    for x, y in HANDS[i]:
        legs &= ~(((np.arange(W)[None] - x) ** 2 + (ys - y) ** 2 < 21 ** 2) & (rgb[..., 0] - rgb[..., 1] > (37 if i > 9 else 33)))
    xs = np.arange(W)[None]
    if 6 <= i <= 9:                                  # the small drawings are too muddy for that: go by where things are
        legs &= ~((ys < 246) & ((xs < 80) | (xs > 142)))
    elif i < 6:
        legs &= ~((ys < 238 + dy) & (xs < 84))
    legs = cv2.morphologyEx(legs.astype(np.uint8), cv2.MORPH_OPEN, np.ones((2, 2), np.uint8))
    ls = cv2.GaussianBlur(legs.astype(np.float32), (3, 3), 0)[..., None]
    out = out * (1 - ls) + np.array([62, 78, 124]) * np.clip(lum / 168, .3, 1.15)[..., None] * ls
    a[..., :3] = np.clip(out, 0, 255).astype(np.uint8)
    return a


def bow(p, x, y, k=1.0):
    for m in (-1, 1):
        p.fill([(x + a * m * k, y + b * k) for a, b in curve((2, 0), (8, -9), (17, -12), (19, -8), (21, -2), (21, 4), (19, 9), (16, 12), (8, 8), (2, 0))], CORAL, 2.2)
    p.fill([(x - 4.5 * k, y - 5 * k), (x + 4.500 * k, y - 5 * k), (x + 4 * k, y + 5.500 * k), (x - 4 * k, y + 5.500 * k)], (214, 62, 56), 2)


def front_of_shirt(p, x, y):
    p.fill([(x - 15, y - 3), (x + 15, y - 3), (x + 3, y + 48), (x - 3, y + 48)], CREAM, 2)
    for m in (-1, 1):
        p.fill([(x + m * 14, y - 5), (x + m * 25, y + 3), (x + m * 20, y + 24), (x + m * 2, y + 51)], NAVY, 2)
    for d in (20, 32):
        p.fill([(x + a, y + d + b) for a, b in ((-1.6, -1.6), (1.6, -1.6), (1.6, 1.6), (-1.6, 1.6))], INK, 0)


def sparkler(p, a, b):
    p.stroke([a, b], 4.6, INK)
    p.stroke([a, b], 2.4, (196, 204, 218))


# The sparkler, from his hand to the end that's lit. newyear.js has the lit ends too (TIPS).
HANDS = [[(142, 224), (71, 222)], [(144, 220), (72, 220)], [(144, 216), (72, 216)], [(144, 216), (72, 216)], [(144, 216), (72, 216)], [(144, 220), (72, 220)],
         [(61, 232), (161, 232)], [(61, 232), (161, 232)], [(61, 232), (161, 232)], [(61, 232), (161, 232)],
         [(63, 244), (160, 244)], [(72, 236), (153, 236)], [(170, 244)], []]
STICK = [((146, 222), (188, 178)), ((148, 219), (190, 175)), ((148, 215), (190, 171)), ((148, 215), (190, 171)), ((148, 215), (190, 171)), ((148, 219), (190, 175)),
         ((164, 230), (198, 186)), ((164, 230), (198, 186)), None, None, ((160, 246), (198, 200)), None, ((54, 118), (36, 58)), ((184, 118), (204, 60))]

sheet = Image.open("media/walker/sheet.webp").convert("RGBA")
new = Image.new("RGBA", sheet.size)
for i in range(N):
    c = Image.fromarray(tailor(np.array(sheet.crop((i * W, 0, i * W + W, H))), i))
    t = TOPS[i] - 20
    p = Pen(W, H)
    if i < 6:
        bow(p, 123, 121 + t, .62)
        q = Pen(W, H, lambda x, y: (142 + x, 75 + t + y))
        specs_side(q)
    elif i in (8, 9, 11):
        q = Pen(W, H)
        if i == 11:                                  # just the corner of them, past his cheek
            q.stroke([(128, 74), (147, 76)], 9, INK); q.stroke([(128, 74), (147, 76)], 5, GOLD)
            q.stroke([(149, 64), (151, 90)], 11, INK); q.stroke([(149, 64), (151, 90)], 6.5, GOLD)
    else:
        x = {6: 110, 7: 110, 10: 110, 12: 126, 13: 109}[i]
        y = 124 if i < 10 else 130
        front_of_shirt(p, x, y)
        bow(p, x, y - 2, .82)
        ex, ey = {6: (110, 79), 7: (110, 79), 10: (110, 81), 12: (127, 80), 13: (108, 80)}[i]
        q = Pen(W, H, lambda a, b: (ex + a * .96, ey + b * .96), .96)
        specs_front(q)
    if STICK[i]:
        sparkler(p, *STICK[i])
    c.alpha_composite(p.done())
    c.alpha_composite(q.done())
    new.paste(c, (i * W, 0))
new.save("newyear/walker.webp", quality=92, method=6)

w = Image.open("media/walker/wink-head.png").convert("RGBA")
tall = Image.new("RGBA", (w.width + 36, w.height + 34))
tall.paste(w, (22, 34), w)
th = np.deg2rad(-4)
p = Pen(*tall.size, lambda x, y: (75 + (x * np.cos(th) - y * np.sin(th)) * 1.06, 111 + (x * np.sin(th) + y * np.cos(th)) * 1.06), 1.06)
specs_front(p)
tall.alpha_composite(p.done())
tall.save("newyear/wink.webp", quality=92, method=6)

# ---------- the dogs ----------
# Rough outlines, in pixels of the crop below; GrabCut finds the real edge from there.
photo = cv2.imread("media/facts/dogs.png")[360:800, 190:680]
POODLE = [(68, 38), (128, 26), (190, 44), (222, 92), (226, 130), (208, 166), (184, 166), (194, 236), (198, 246), (216, 250), (226, 280), (210, 306),
          (184, 318), (188, 372), (180, 404), (140, 416), (122, 398), (106, 382), (104, 412), (70, 424), (42, 412), (46, 380), (40, 370), (30, 306), (42, 276),
          (42, 230), (56, 166), (30, 134), (22, 90), (44, 56)]
SAUSAGE = [(272, 80), (312, 68), (364, 78), (392, 104), (402, 192), (390, 200), (368, 182), (396, 208), (424, 234), (440, 222), (440, 190), (456, 196),
           (450, 236), (440, 250), (456, 290), (460, 316), (432, 326), (422, 300), (398, 292), (374, 304), (366, 320), (384, 352), (382, 376), (344, 378),
           (330, 352), (330, 332), (280, 324), (272, 342), (244, 354), (214, 346), (216, 326), (244, 316), (252, 296), (242, 240), (262, 190), (240, 182),
           (242, 120)]


def cut(poly, holes):
    near = np.zeros(photo.shape[:2], np.uint8)
    cv2.fillPoly(near, [np.array(poly)], 1)
    k = lambda n: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (n, n))
    mask = np.where(cv2.dilate(near, k(15)) > 0, cv2.GC_PR_BGD, cv2.GC_BGD).astype(np.uint8)
    mask[near > 0] = cv2.GC_PR_FGD
    mask[cv2.erode(near, k(19)) > 0] = cv2.GC_FGD
    cv2.grabCut(photo, mask, None, np.zeros((1, 65)), np.zeros((1, 65)), 8, cv2.GC_INIT_WITH_MASK)
    fg = ((mask == cv2.GC_FGD) | (mask == cv2.GC_PR_FGD)).astype(np.uint8)
    fg = cv2.morphologyEx(cv2.morphologyEx(fg, cv2.MORPH_OPEN, k(3)), cv2.MORPH_CLOSE, k(5))
    n, lab, st, _ = cv2.connectedComponentsWithStats(fg)
    fg = (lab == 1 + st[1:, 4].argmax()).astype(np.uint8)
    # Bits of park that are inside the outline: anything green, and the gaps by the legs and tail.
    b, g, r = (photo[..., i].astype(int) for i in range(3))
    gap = ((g > r + 6) & (g > b + 14)).astype(np.uint8)
    for seed in holes:
        m = np.zeros((photo.shape[0] + 2, photo.shape[1] + 2), np.uint8)
        cv2.floodFill(photo.copy(), m, seed, 0, (26,) * 3, (26,) * 3, 4 | cv2.FLOODFILL_FIXED_RANGE | cv2.FLOODFILL_MASK_ONLY | (1 << 8))
        gap |= m[1:-1, 1:-1]
    fg[gap > 0] = 0
    al = cv2.GaussianBlur(fg * 255, (3, 3), 0)
    return Image.fromarray(np.dstack([cv2.cvtColor(photo, cv2.COLOR_BGR2RGB), al]))


def party_hat(p, x, y, k, tilt, cols):
    """A paper cone with stripes and a pom-pom, feet at x, y."""
    a = np.deg2rad(tilt)
    f = p.f
    p.f = lambda u, v: f(x + (u * np.cos(a) - v * np.sin(a)) * k, y + (u * np.sin(a) + v * np.cos(a)) * k)
    cone = [(-34, 0), (0, -92), (34, 0)] + curve((34, 0), (18, 11), (-18, 11), (-34, 0))
    p.fill(cone, cols[0], 0)
    for s in (.16, .5, .84):
        lo, hi = s - .1, s + .1
        q = lambda h, e: ((-34 + 68 * h) * (1 - e), -92 * e + (8 * np.sin(np.pi * h)) * (1 - e))
        p.fill([q(lo, 0), q(lo - .0, .98), q(hi, .98), q(hi, 0)], cols[1], 0)
    p.fill([(16, 5), (0, -92), (34, 0)], tuple(int(v * .8) for v in cols[0]) + (90,), 0)
    p.stroke(cone + [cone[0]], 3, INK)
    for m in range(9):
        c = m * 2 * np.pi / 9
        p.stroke([(0, -94), (np.cos(c) * 13, -94 + np.sin(c) * 13)], 8.5, INK)
    for m in range(9):
        c = m * 2 * np.pi / 9
        p.stroke([(0, -94), (np.cos(c) * 12, -94 + np.sin(c) * 12)], 5, cols[2] if m % 2 else CREAM)
    p.f = f


for name, poly, box, holes in (("cavapoo", POODLE, (14, -58, 236, 432), [(191, 264), (115, 372)]), ("dachshund", SAUSAGE, (208, -58, 470, 384), [(281, 313)])):
    d = Image.new("RGBA", (photo.shape[1], photo.shape[0] + 60))
    c = cut(poly, holes)
    d.paste(c, (0, 60), c)
    p = Pen(*d.size)
    if name == "cavapoo":
        party_hat(p, 124, 60 + 44, .98, -7, (TEAL, CREAM, CORAL))
        bow(p, 128, 60 + 176, 1.5)
    else:
        party_hat(p, 326, 60 + 80, .92, 8, (CORAL, GOLD, GOLD))
        bow(p, 322, 60 + 206, 1.35)
    d.alpha_composite(p.done())
    d.crop((box[0], box[1] + 60, box[2], box[3] + 60)).save(f"newyear/{name}.webp", quality=90, method=6)
print("newyear/: walker, wink, cavapoo, dachshund")
