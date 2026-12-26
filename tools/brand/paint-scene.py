#!/usr/bin/env python3
"""Paints the party scene of the homepage hero: TEMPORARY cake, stand and cherry, plus gingham cloth, streamers and confetti.

The cake is a development placeholder until the illustrator delivers the real one. Its files end in "-temp".
How to replace them: docs/brand/ASSETS.md, "The hero scene". INVI and TÉ are never drawn here: their supplied
illustrations are only cropped and resized.

Everything is laid out on one board of 1000 x 1000 units, the same one css/brand/hero.css uses, and gets the waxy
grain of the supplied cats: flat colour, short dry flecks along the stroke, an edge that breaks up a little.

    pip install numpy scipy pillow
    python3 tools/brand/paint-scene.py
"""
import math, pathlib, zlib
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd

ROOT = pathlib.Path(__file__).resolve().parents[2] / 'assets/brand'
OUT = ROOT / 'scene'
rgb = lambda h: np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], float)
BUTTER, RED, BLUE, PINK, MINT, CREAM, INK, ORANGE = '#FFF2A6 #ED2828 #142B92 #FFA9D0 #BDF2D0 #FFF8EA #19171B #FF8A30'.split()
#            darker fleck, lighter fleck
FLECK = {RED: ('#C9151A', '#FF4A3C'), BLUE: ('#0D1F74', '#3450BE'), PINK: ('#F78BBE', '#FFC4DF'), CREAM: ('#F6E4C4', '#FFFFFF'), MINT: ('#93DDB0', '#DDFBE7'),
         ORANGE: ('#EE6A12', '#FFA95A'), BUTTER: ('#F2D55E', '#FFF9CF'), '#7D1230': ('#5F0A22', '#9A1B40'), '#F77FB6': ('#E9639F', '#FF9DC9'), '#F6D9B8': ('#E9C79E', '#FFEBCF'),
         '#B3101A': ('#930A13', '#D01C24'), '#0E2078': ('#0A1859', '#2440B4'), '#2F8F55': ('#1F7241', '#4DB274'), '#FFD84A': ('#F5BE1E', '#FFE88A')}


def curve(points, closed=True, n=14):
    """a smooth line through the points (Catmull-Rom)"""
    P = [np.array(p, float) for p in points]; N = len(P); out = []
    for i in range(N if closed else N - 1):
        a, b, c, d = (P[(i + k) % N] if closed else P[min(max(i + k, 0), N - 1)] for k in (-1, 0, 1, 2))
        for t in np.linspace(0, 1, n, endpoint=False):
            out.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    if not closed: out.append(P[-1])
    return np.array(out)


def arc(cx, cy, rx, ry, a0, a1, n=90):
    t = np.radians(np.linspace(a0, a1, n)); return np.stack([cx + np.cos(t) * rx, cy + np.sin(t) * ry], 1)


def oval(cx, cy, rx, ry, turn=0):
    p = arc(0, 0, rx, ry, 0, 360, 120); a = math.radians(turn); c, s = math.cos(a), math.sin(a)
    return np.stack([cx + p[:, 0] * c - p[:, 1] * s, cy + p[:, 0] * s + p[:, 1] * c], 1)


def tube(line, width, taper=1.0):
    """a stroke with round ends"""
    c = np.array(line, float); t = np.gradient(c, axis=0); t /= np.maximum(np.hypot(*t.T)[:, None], 1e-6); nor = np.stack([-t[:, 1], t[:, 0]], 1)
    w = (width / 2 * (1 - (1 - taper) * np.linspace(0, 1, len(c)) ** 1.4))[:, None]
    end = lambda p, n, r, s: [p + r * (n * math.cos(a) + s * np.array([n[1], -n[0]]) * math.sin(a)) for a in np.linspace(0, math.pi, 9)[1:-1]]
    return np.vstack([c + nor * w, end(c[-1], nor[-1], w[-1], 1), (c - nor * w)[::-1], end(c[0], -nor[0], w[0], 1)])


class Sheet:
    def __init__(self, name, box, scale):
        """box = x, y, w, h on the board"""
        self.name, (self.x, self.y, self.w, self.h), self.s = name, box, scale
        self.size = (round(self.w * scale), round(self.h * scale)); self.rng = np.random.default_rng(zlib.crc32(name.encode()))
        self.c = np.zeros((self.size[1], self.size[0], 3)); self.a = np.zeros((self.size[1], self.size[0])); self.fields = {}

    def noise(self, along, across, angle=0):
        """grain, normalised. Each kind is made once per sheet and then only shifted, which is much faster"""
        key = (along, across, round(angle) % 180)
        if key not in self.fields: self.fields[key] = self.field(along, across, angle)
        return np.roll(self.fields[key], (int(self.rng.integers(self.size[1])), int(self.rng.integers(self.size[0]))), (0, 1))

    def field(self, along, across, angle):
        W, H = self.size; D = int(math.hypot(W, H)) + 8 if angle % 180 else max(W, H) + 8
        f = nd.gaussian_filter(self.rng.normal(size=(D, D)), (across * self.s, along * self.s), mode='wrap')
        if angle % 180: f = nd.rotate(f, -angle, reshape=False, order=1, mode='wrap')
        y, x = (f.shape[0] - H) // 2, (f.shape[1] - W) // 2; f = f[y:y + H, x:x + W]
        return f / f.std()

    def mask(self, shapes, rough=1.0):
        im = Image.new('L', (self.size[0] * 2, self.size[1] * 2)); d = ImageDraw.Draw(im)
        for p in shapes: d.polygon([((x - self.x) * self.s * 2, (y - self.y) * self.s * 2) for x, y in p], fill=255)
        m = np.asarray(im.resize(self.size, Image.BOX), float) / 255
        yy, xx = np.mgrid[:self.size[1], :self.size[0]].astype(float)
        slow = [self.noise(9, 9) * .9 * rough * self.s for _ in 'xy']                                   # the hand
        m = nd.map_coordinates(nd.gaussian_filter(m, .55 * self.s), [yy + slow[0], xx + slow[1]], order=1)
        return np.clip((m - .5 + self.noise(1.1, .6, 20) * .085 * rough) * 4.2 + .5, 0, 1)                # the dry edge

    def paint(self, shapes, colour, angle=-20, rough=1.0, inside=None, grain=1.0, id=None):
        if isinstance(shapes, np.ndarray): shapes = [shapes]
        m = self.mask(shapes, rough)
        if inside is not None: m = m * inside
        lo, hi = (rgb(c) for c in FLECK[colour]); n = self.noise(3.6, .75, angle); slow = self.noise(26, 12, angle)
        k = np.clip((np.abs(n) - 1.0) * .75, 0, .62)[..., None] * grain
        col = rgb(colour) + np.clip(slow, -2, 2)[..., None] * 2.2
        col = np.where((n > 0)[..., None], col * (1 - k) + hi * k, col * (1 - k) + lo * k)
        a = m + self.a * (1 - m); safe = np.maximum(a, 1e-6)[..., None]
        self.c = (col * m[..., None] + self.c * (self.a * (1 - m))[..., None]) / safe; self.a = a
        return m

    def save(self, widths=None, q=82, folder=OUT):
        folder.mkdir(parents=True, exist_ok=True)
        im = Image.fromarray(np.dstack([np.clip(self.c, 0, 255), self.a * 255]).round().astype('uint8'), 'RGBA')
        for w in widths or [self.size[0]]:
            r = im if w == im.width else im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
            f = folder / (f'{self.name}-{w}.webp' if widths else f'{self.name}.webp'); r.save(f, quality=q, method=6, alpha_quality=92)
            print(f'{f.relative_to(ROOT)}  {r.width}x{r.height}  {f.stat().st_size // 1024} KB')


# ── the cake. One centre line, two tiers; each tier: x radius, y radius of its round top, top edge, bottom edge ──
CX, TOP, LOW = 460, (246, 42, 492, 662), (346, 54, 668, 852)
HOLE = (CX, 494, 206, 27)


def drips(s, tier, count, seed, deep=(22, 62)):
    """frosting running over the edge of a tier: one shape, rounded tongues of different length"""
    rx, ry, y, _ = tier; rng = np.random.default_rng(seed); top = arc(CX, y - 6, rx + 3, ry - 2, 180, 0, 80); pts = []
    for i in range(count):
        a0, a1 = 180 - 180 * i / count, 180 - 180 * (i + 1) / count; L = rng.uniform(*deep)
        for f, d in ((.0, .16), (.2, .86), (.5, 1), (.8, .86)):
            a = math.radians(a0 + (a1 - a0) * f); pts.append((CX + math.cos(a) * (rx + 7), y + math.sin(a) * (ry + 5) + 8 + L * d))
    pts.append((CX + rx + 7, y + 10))
    return np.vstack([top[::-1], curve(pts, False, 8)])


def dollop(s, x, y, r):
    """a piped swirl of cream"""
    s.paint(curve([(x - r, y + r * .42), (x - r * .92, y - r * .1), (x - r * .45, y - r * .5), (x + r * .04, y - r * 1.02), (x + r * .3, y - r * .56), (x + r * .9, y - r * .12), (x + r, y + r * .4), (x + r * .4, y + r * .66), (x - r * .45, y + r * .66)]), CREAM, 12, .8)
    s.paint([tube(curve([(x - r * .82, y + r * .28), (x - r * .1, y + r * .42), (x + r * .74, y + r * .06)], False), r * .13, .4), tube(curve([(x - r * .46, y - r * .18), (x, y - r * .1), (x + r * .42, y - r * .36)], False), r * .12, .4)], '#F6D9B8', 0, .7)


def cherry(s, x, y, r, lean=1):
    s.paint(tube(curve([(x + 1, y - r * .7), (x + lean * r * .35, y - r * 1.6), (x + lean * r * 1.05, y - r * 2.25)], False), r * .2, .9), '#2F8F55', 60, .6)
    s.paint(curve([(x - r, y), (x - r * .72, y - r * .76), (x, y - r * .74), (x + r * .74, y - r * .8), (x + r, y - r * .02), (x + r * .66, y + r * .78), (x, y + r * .98), (x - r * .7, y + r * .76)]), RED, 40, .7)
    s.paint(tube(curve([(x - r * .52, y + r * .5), (x + r * .1, y + r * .74), (x + r * .62, y + r * .34)], False), r * .17, .4), '#B3101A', 0, .6)
    s.paint(tube(curve([(x - r * .56, y - r * .12), (x - r * .46, y - r * .4), (x - r * .24, y - r * .5)], False), r * .17, .6), CREAM, 0, .5)


def cake():
    r = Sheet('cake-rear-temp', (200, 420, 520, 120), 1.5)
    for x, y in arc(CX, TOP[2] - 4, TOP[0] - 14, TOP[1] - 4, 196, 344, 11): dollop(r, x, y - 6, 27)
    r.paint(oval(CX, TOP[2], TOP[0] + 4, TOP[1] + 2), CREAM, 4)
    r.paint(oval(*HOLE), '#F77FB6', 4); r.paint(oval(HOLE[0], HOLE[1] + 6, HOLE[2] - 10, HOLE[3] - 4), '#7D1230', 4)
    r.save()

    f = Sheet('cake-front-temp', (65, 400, 790, 530), 1.72)
    def tier(t, colour):
        rx, ry, y0, y1 = t; body = np.vstack([arc(CX, y0, rx, ry, 180, 0, 80), arc(CX, y1, rx - 5, ry, 0, 180, 80)])
        return f.paint(body, colour, 86)
    # lower tier
    low = tier(LOW, PINK)
    f.paint(np.vstack([arc(CX, LOW[2] + 14, LOW[0], LOW[1] + 26, 180, 0, 80), arc(CX, LOW[2], LOW[0], LOW[1], 0, 180, 80)]), '#F77FB6', 4, inside=low)
    rng = np.random.default_rng(12)
    at = lambda deg, y: (CX + math.cos(math.radians(deg)) * (LOW[0] - 6), y + math.sin(math.radians(deg)) * LOW[1])
    for i, deg in enumerate(np.linspace(168, 14, 17)):                                                    # sprinkles
        x, y = at(deg + rng.uniform(-2, 2), 768 + (18, -12, 4)[i % 3]); a = rng.uniform(0, 3.1)
        f.paint(tube([(x - math.cos(a) * 8, y - math.sin(a) * 8), (x, y), (x + math.cos(a) * 8, y + math.sin(a) * 8)], 6.5), (BLUE, RED, CREAM)[i % 3], 0, .6)
    f.paint(oval(CX, LOW[2], LOW[0] + 5, LOW[1] + 3), CREAM, 4)
    f.paint(np.vstack([arc(CX, TOP[3] + 5, TOP[0] + 12, TOP[1] + 6, 180, 0, 60), arc(CX, TOP[3] - 4, TOP[0], TOP[1], 0, 180, 60)]), '#F6D9B8', 0)     # shade under the upper tier
    f.paint(drips(f, LOW, 11, 5, (24, 64)), CREAM, 88)
    for deg in np.linspace(176, 4, 12): x, y = at(deg, LOW[3] - 4); dollop(f, x, y, 33)
    # upper tier
    up = tier(TOP, PINK)
    f.paint(np.vstack([arc(CX, TOP[2] + 16, TOP[0], TOP[1] + 26, 180, 0, 80), arc(CX, TOP[2], TOP[0], TOP[1], 0, 180, 80)]), '#F77FB6', 4, inside=up)
    ring = np.vstack([arc(CX, TOP[2], TOP[0] + 5, TOP[1] + 3, 180, 0, 80), arc(HOLE[0], HOLE[1], HOLE[2], HOLE[3], 0, 180, 80)])
    f.paint(drips(f, TOP, 8, 21, (26, 72)), CREAM, 88)
    # the hole has to stay open, so the front rim is cut back to it
    cut = f.mask([np.vstack([arc(HOLE[0], HOLE[1], HOLE[2], HOLE[3], 180, 0, 80), [(CX + HOLE[2], 430), (CX - HOLE[2], 430)]])], .8)
    f.a = f.a * (1 - cut); yy = np.arange(f.size[1]) / f.s + f.y; f.a[yy < TOP[2] - 6] = 0
    f.paint(ring, CREAM, 4, .7)
    for i, deg in enumerate(np.linspace(172, 8, 9)):
        x, y = CX + math.cos(math.radians(deg)) * (TOP[0] - 12), TOP[2] + math.sin(math.radians(deg)) * (TOP[1] - 6)
        dollop(f, x, y + 3, 30)
        if i % 2 == 0: cherry(f, x + 1, y - 22, 17, 1 if i < 4 else -1)
    f.save([1360, 720])

    s = Sheet('cake-stand-temp', (40, 830, 840, 160), 1.5)
    s.paint(curve([(300, 962), (330, 944), (400, 936), (520, 936), (590, 944), (622, 962), (590, 978), (460, 984), (330, 978)]), '#0E2078', 0)
    s.paint(curve([(404, 880), (418, 908), (398, 936), (340, 958), (460, 968), (580, 958), (522, 936), (502, 908), (516, 880)]), BLUE, 80)
    s.paint(np.vstack([arc(CX, 874, 402, 54, 180, 0, 90), arc(CX, 858, 402, 54, 0, 180, 90)]), '#0E2078', 0)
    s.paint(oval(CX, 858, 404, 52), BLUE, 2)
    edge = arc(CX, 872, 398, 52, 176, 4, 120)
    s.paint([oval(x, y, 7, 6) for x, y in edge[4::7]], CREAM, 0, .7)
    s.save([1260, 720])

    c = Sheet('cherry-temp', (0, 0, 100, 120), 2); cherry(c, 44, 82, 33); c.save()


def cloth():
    """one seamless square of red and pink gingham, drawn by hand: the threads wander"""
    N, cells = 640, 8; q = N // cells; rng = np.random.default_rng(3)
    def wave(k): t = np.arange(N) / N * 2 * np.pi; return sum(rng.uniform(.5, 1.4) * np.sin(w * t + rng.uniform(0, 6.3)) for w in (1, 2, 5)) * k
    g = lambda s0, s1: (lambda f: f / f.std())(nd.gaussian_filter(rng.normal(size=(N, N)), (s0, s1), mode='wrap'))
    yy, xx = np.mgrid[:N, :N].astype(float); bend_x, bend_y = np.stack([wave(1.5)] * N, 1), np.stack([wave(1.5)] * N, 0)
    band = lambda v, n: np.clip((np.abs(((v / q) % 2) - 1) - .5) * -q / 2.4 + .5 + n * .55, 0, 1)
    v, h = band(xx + bend_x, g(2, 1)), band(yy + bend_y, g(1, 2))
    pale, pink, red = rgb('#FFE3EC'), rgb('#FF9BB9'), rgb('#EC3238')
    both = v * h; one = v + h - 2 * both
    col = pale * (1 - both - one)[..., None] + pink * one[..., None] + red * both[..., None]
    n1, n2 = g(1, 6), g(6, 1); col += (np.clip(np.abs(n1) - 1, 0, 1) * np.sign(n1) * h * 16 + np.clip(np.abs(n2) - 1, 0, 1) * np.sign(n2) * v * 16)[..., None] + g(1, 1)[..., None] * 1.8
    OUT.mkdir(parents=True, exist_ok=True); f = OUT / 'gingham-640.webp'
    Image.fromarray(np.clip(col, 0, 255).astype('uint8')).save(f, quality=66, method=6); print('scene/gingham-640.webp', f.stat().st_size // 1024, 'KB')
    # its upper edge, as a mask: 1440 px, repeats
    pts = [(x, 14 + 7 * math.sin(x / 1440 * 2 * math.pi * 2 + .6) + 4 * math.sin(x / 1440 * 2 * math.pi * 5)) for x in range(0, 1441, 24)]
    line = 'M' + 'L'.join(f'{x} {y:.1f}' for x, y in pts)
    (OUT / 'cloth-edge.svg').write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1440 40" width="1440" height="40"><path d="{line}V40H0Z"/></svg>\n')
    (OUT / 'cloth-hem.svg').write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1440 40" width="1440" height="40"><path d="{line}" fill="none" stroke="{RED}" stroke-width="7"/></svg>\n')


def streamer(name, box, pts, width, front, back, turns, scale=1.5):
    """a curled paper ribbon: its face and its back take turns"""
    s = Sheet(name, box, scale); c = curve(pts, False, 60); d = np.r_[0, np.cumsum(np.hypot(*np.diff(c, axis=0).T))]; t = d / d[-1]
    tan = np.gradient(c, axis=0); tan /= np.hypot(*tan.T)[:, None]; nor = np.stack([-tan[:, 1], tan[:, 0]], 1)
    ph = t * turns * 2 * np.pi; amp = width * 1.05 * (.75 + .25 * np.sin(t * 5))
    mid = c + nor * (np.sin(ph) * amp)[:, None] + tan * (np.cos(ph) * amp * .35)[:, None]
    lean = tan * .75 + nor * .25; lean /= np.hypot(*lean.T)[:, None]; W = lean * width / 2
    sign = np.cos(ph) > 0; runs, a = [], 0
    for i in range(1, len(c) + 1):
        if i == len(c) or sign[i] != sign[a]: runs.append((a, min(i + 1, len(c)), sign[a])); a = i
    for want, colour in ((False, back), (True, front)):
        for a, b, face in runs:
            if face == want and b - a > 2: s.paint(np.vstack([mid[a:b] - W[a:b], (mid[a:b] + W[a:b])[::-1]]), colour, 60, .7)
    s.save()


def bits():
    """confetti: 8 pieces on one sheet, 4 x 2 fields of 100"""
    s = Sheet('confetti', (0, 0, 400, 200), 1.6)
    def star(cx, cy, R, r, turn): return np.vstack([[(cx + math.cos(a) * q, cy + math.sin(a) * q)] for i in range(10) for a, q in [(math.radians(turn + i * 36), R if i % 2 == 0 else r)]])
    round_ = lambda p: curve(p, True, 6)
    s.paint(star(50, 52, 43, 21, -84), RED); s.paint(star(150, 52, 42, 21, -98), BLUE)
    s.paint(round_([(250, 88), (212, 52), (214, 24), (236, 17), (251, 33), (268, 15), (288, 24), (288, 52)]), RED, 30)
    s.paint(oval(350, 50, 25, 23), ORANGE, 30)
    s.paint(np.array([(18, 132), (72, 118), (82, 160), (26, 176)]), PINK, 10); s.paint(tube(curve([(118, 160), (128, 130), (146, 128), (150, 152), (162, 172), (182, 144)], False), 15), BLUE, 20)
    s.paint(np.array([(214, 142), (280, 128), (284, 150), (220, 166)]), ORANGE, -10); s.paint(tube(curve([(318, 142), (336, 124), (350, 146), (366, 164), (384, 142)], False), 15), RED, 20)
    s.save()



def ribbons():
    streamer('streamer-blue', (0, 0, 220, 330), [(190, 20), (120, 90), (130, 190), (40, 300)], 26, BLUE, '#0E2078', 4.5)
    streamer('streamer-red', (0, 0, 300, 230), [(20, 40), (110, 60), (180, 150), (280, 170)], 26, RED, '#B3101A', 4.5)


if __name__ == '__main__':
    from multiprocessing import Process
    jobs = [Process(target=f) for f in (cake, cloth, ribbons, bits)]
    for j in jobs: j.start()
    for j in jobs: j.join()
