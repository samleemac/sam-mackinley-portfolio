"""Dresses Sam and the dogs for Christmas.

Sam gets a hat, a scarf and a jumper (from media/walker/sheet.webp and wink-head.png);
the dogs are cut out of media/facts/dogs.png and given a hat and some antlers. Writes
walker, wink, cavapoo and dachshund (.webp) to christmas/. The originals are never
touched. Run from the repo root:
    python3 tools/build-christmas-art.py        (needs Pillow, numpy, opencv-python)
"""
from PIL import Image, ImageDraw
import cv2
import numpy as np

W, H, N, S = 220, 320, 14, 6                      # cell size, cells, supersampling
INK, RED, DARK, SNOW, SHADE = (58, 32, 22), (206, 36, 46), (158, 18, 32), (255, 252, 246), (214, 224, 236)
GREEN, GREEN2 = (34, 128, 84), (22, 92, 60)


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
    def __init__(self, w, h, dx=0, dy=0, k=1.0):
        self.im = Image.new("RGBA", (w * S, h * S))
        self.d, self.o, self.k, self.size = ImageDraw.Draw(self.im), (dx, dy), k, (w, h)

    def at(self, pts):
        return [((x * self.k + self.o[0]) * S, (y * self.k + self.o[1]) * S) for x, y in pts]

    def fill(self, pts, col, line=2.6):
        q = self.at(pts)
        self.d.polygon(q, fill=col)
        if line:
            self.d.line(q + q[:2], fill=INK, width=int(line * self.k * S), joint="curve")

    def fluff(self, pts, r, line=2.4):
        """A row of overlapping puffs: ink first, then snow, then a bit of shade."""
        for grow, col, dy in ((line, INK, 0), (0, SHADE, 0), (-1.2, SNOW, -1.3)):
            for x, y in pts:
                (cx, cy), q = self.at([(x, y + dy)])[0], (r + grow) * self.k * S
                self.d.ellipse([cx - q, cy - q, cx + q, cy + q], fill=col)

    def done(self):
        return self.im.resize(self.size, Image.LANCZOS)


def hat_front(p, m=1, y=0):
    f = lambda pts: [(110 + (a - 110) * m, b + y) for a, b in pts]
    p.fill(f(curve((68, 56), (66, 18), (96, 1), (122, 4), (148, 7), (168, 30), (166, 62), (165, 66), (155, 66), (153, 60),
                   (152, 48), (148, 42), (142, 40), (150, 50), (152, 54), (152, 58), (126, 44), (94, 44), (68, 56))), RED)
    p.fill(f(curve((128, 9), (148, 13), (164, 34), (163, 60), (161, 64), (157, 64), (154, 58), (152, 38), (142, 20), (128, 9))), DARK, 0)
    p.fluff(f([(66 + i * 9.8, 57 - 9 * np.sin(np.pi * i / 9)) for i in range(10)]), 8.6)
    p.fluff(f([(161, 70)]), 10)


def hat_side(p, y=0):
    f = lambda pts: [(a, b + y) for a, b in pts]
    p.fill(f(curve((66, 74), (58, 34), (84, 6), (116, 5), (140, 4), (156, 22), (158, 46), (128, 52), (96, 62), (66, 74))), RED)
    p.fill(f(curve((90, 14), (62, 14), (44, 40), (42, 76), (42, 84), (54, 86), (56, 78), (58, 56), (66, 44), (80, 38), (90, 32), (96, 20), (90, 14))), RED)
    p.fill(f(curve((66, 40), (52, 50), (46, 64), (46, 80), (52, 82), (55, 80), (56, 76), (58, 58), (64, 48), (66, 40))), DARK, 0)
    p.fluff(f([(66 + i * 10.4, 75 - i * 3.1 - 2.6 * np.sin(np.pi * i / 9)) for i in range(10)]), 8.4)
    p.fluff(f([(48, 90)]), 10)


def scarf(p, x, y, w, tail=1, back=False):
    p.fill(curve((x - w, y - 4), (x - w * .4, y + 7), (x + w * .4, y + 7), (x + w, y - 4), (x + w + 3, y + 5), (x + w, y + 10), (x + w - 3, y + 12),
                 (x + w * .4, y + 21), (x - w * .4, y + 21), (x - w + 3, y + 12), (x - w, y + 10), (x - w - 3, y + 5), (x - w, y - 4)), GREEN, 2.2)
    for i in (-.55, 0, .55):
        p.fill([(x + i * w - 2.6, y + 3.5), (x + i * w + 2.6, y + 3.5), (x + i * w + 2.2, y + 15.5), (x + i * w - 3, y + 15.5)], SNOW, 0)
    if back:
        return
    a, b = x + w * .34 * tail, y + 10
    p.fill([(a, b), (a + 15 * tail, b - 1), (a + 19 * tail, b + 36), (a + 3 * tail, b + 38)], GREEN, 2.2)
    p.fill([(a + 2 * tail, b + 21), (a + 17.4 * tail, b + 19.5), (a + 18 * tail, b + 26), (a + 2.6 * tail, b + 27.5)], SNOW, 0)


# arms between sleeve and wrist, so the jumper has sleeves; one list of outlines per cell
FRONT = [[(54, 160), (80, 160), (78, 219), (54, 217)], [(138, 160), (166, 160), (167, 217), (143, 219)]]
SIDE = [[(90, 162), (120, 160), (133, 184), (145, 201), (128, 215), (100, 190)], [(64, 140), (84, 140), (82, 214), (62, 210)]]
IDLE = [[(52, 168), (82, 168), (80, 236), (52, 232)], [(140, 168), (170, 168), (170, 232), (143, 236)]]
TURN = [[(58, 160), (80, 160), (80, 226), (60, 224)], [(138, 162), (164, 162), (164, 226), (140, 226)]]
WAVE = [[(46, 139), (74, 137), (74, 160), (92, 160), (90, 186), (58, 192), (42, 172)], [(142, 168), (180, 168), (184, 232), (150, 238)]]
BOTH = [[(28, 139), (57, 137), (60, 160), (76, 160), (74, 186), (42, 192), (26, 172)], [(140, 160), (156, 168), (163, 150), (186, 154), (194, 176), (176, 200), (146, 190)]]
ARMS = [SIDE] * 6 + [FRONT] * 4 + [IDLE, TURN, WAVE, BOTH]
HEM = [221] * 10 + [231, 221, 231, 231]
TOPS = [20, 17, 14, 14, 14, 17] + [20] * 8
BODY = [(108, 175)] * 6 + [(110, 175)] * 4 + [(110, 190), (105, 190), (125, 190), (109, 190)]


def jumper(a, i):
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
    # Scraps of the old white background, between his arms and his legs.
    scrap = (rgb.min(2) > 226) & (rgb[..., 0] - rgb[..., 2] < 9) & ~shirt
    scrap[:140] = scrap[284:] = False
    a[..., 3][cv2.dilate(scrap.astype(np.uint8), np.ones((2, 2), np.uint8)) > 0] = 0
    soft = cv2.GaussianBlur(shirt.astype(np.float32), (3, 3), 0)[..., None]
    wool = np.array(RED) * np.clip(lum / 236, 0, 1.06)[..., None]
    out = out * (1 - soft) + wool * soft
    out[skin] = (np.array(RED) * np.clip(lum / 190, 0, 1.04)[..., None])[skin]
    # Two rows of zigzag and a row of dots, only on the front and back of him.
    ys, xs = np.nonzero(shirt)
    top, low = ys.min(), ys.max()
    pat = Image.new("L", (W * S, H * S))
    d = ImageDraw.Draw(pat)
    cx = BODY[i][0]
    for yy, amp in ((top + (low - top) * .44, 5), (top + (low - top) * .72, 5)):
        d.line([((cx + (k - 12) * 7) * S, (yy + (amp if k % 2 else -amp)) * S) for k in range(25)], fill=255, width=int(4.2 * S), joint="curve")
    for k in range(-8, 9):
        q = [(cx + k * 14) * S, (top + (low - top) * .58) * S]
        d.ellipse([q[0] - 3 * S, q[1] - 3 * S, q[0] + 3 * S, q[1] + 3 * S], fill=255)
    p = np.asarray(pat.resize((W, H), Image.LANCZOS)).astype(float)[..., None] / 255
    out = out * (1 - p * soft) + np.array(SNOW) * np.clip(lum / 240, .6, 1)[..., None] * p * soft
    a[..., :3] = np.clip(out, 0, 255).astype(np.uint8)
    return a


sheet = Image.open("media/walker/sheet.webp").convert("RGBA")
new = Image.new("RGBA", sheet.size)
for i in range(N):
    c = Image.fromarray(jumper(np.array(sheet.crop((i * W, 0, i * W + W, H))), i))
    p = Pen(W, H)
    t = TOPS[i] - 20
    if i < 6:
        scarf(p, 112, 114 + t, 22, -1)
        hat_side(p, t + 2)
    elif i in (8, 9):
        scarf(p, 111, 109, 26, back=True)
        hat_front(p, 1, 2)
    elif i == 11:
        scarf(p, 107, 112, 26, back=True)
        p2 = Pen(W, H)
        hat_side(p2, 0)
        c.alpha_composite(p.done())
        p = p2
    else:
        x = {6: 110, 7: 110, 10: 110, 12: 126, 13: 109}[i]
        scarf(p, x, 116 if i < 10 else 121, 25)
        q = Pen(W, H, (x - 110) * 1.0, 0)
        hat_front(q, 1, 1)
        c.alpha_composite(p.done())
        p = q
    c.alpha_composite(p.done())
    new.paste(c, (i * W, 0))
new.save("christmas/walker.webp", quality=90, method=6)

w = Image.open("media/walker/wink-head.png").convert("RGBA")
k = w.width / 106
tall = Image.new("RGBA", (w.width + 16, w.height + 26))
tall.paste(w, (4, 26), w)
p = Pen(*tall.size, 4 - 58 * k, 26 - 18 * k, k)
hat_front(p, 1, 0)
tall.alpha_composite(p.done())
tall.save("christmas/wink.webp", quality=90, method=6)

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


def antlers(p, x, y, k):
    """Two felt antlers on a headband: thick strokes in ink, the same again thinner in brown."""
    beams = [curve((26, 4), (22, -22), (30, -40), (42, -66)), curve((29, -22), (40, -24), (50, -30), (56, -44)), curve((27, -10), (40, -8), (52, -10), (62, -20))]
    for grow, col in ((5, INK), (0, (166, 108, 58))):
        for m in (-1, 1):
            for n, beam in enumerate(beams):
                r = ((11 if n == 0 else 9) + grow) / 2
                for a, b in beam:
                    (cx, cy), q = p.at([(x + a * m * k, y + b * k)])[0], r * k * S
                    p.d.ellipse([cx - q, cy - q, cx + q, cy + q], fill=col)
    p.fill([(x + a * k, y + b * k) for a, b in curve((-48, 18), (-32, -6), (32, -6), (48, 18), (49, 25), (42, 28), (38, 23), (24, 8), (-24, 8), (-38, 23), (-42, 28), (-49, 25), (-48, 18))], RED, 2.4)


for name, poly, box, holes in (("cavapoo", POODLE, (14, -30, 236, 432), [(191, 264), (115, 372)]), ("dachshund", SAUSAGE, (208, -30, 470, 384), [(281, 313)])):
    d = Image.new("RGBA", (photo.shape[1], photo.shape[0] + 60))
    c = cut(poly, holes)
    d.paste(c, (0, 60), c)
    if name == "cavapoo":
        p = Pen(*d.size, 128 - 110 * 1.22, 60 + 62 - 57 * 1.22, 1.22)
        hat_front(p)
    else:
        p = Pen(*d.size)
        antlers(p, 322, 60 + 76, 1.04)
    d.alpha_composite(p.done())
    d.crop((box[0], box[1] + 60, box[2], box[3] + 60)).save(f"christmas/{name}.webp", quality=90, method=6)
print("christmas/: walker, wink, cavapoo, dachshund")
