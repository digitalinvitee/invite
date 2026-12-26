#!/usr/bin/env python3
"""Paints the INVITÉ STUDIO decor and the temporary wordmark as SVG files.

Every shape starts as a plain path, then gets an uneven edge and visible brush strokes, so the set looks
painted by one hand. The numbers are seeded: running the script again gives the same files.

    pip install svgpathtools shapely numpy pillow
    python3 tools/brand/draw.py

Output: assets/brand/decor/*.svg, assets/brand/logo/*.svg, assets/brand/texture/*.webp
The mascots are NOT drawn here. They come from the illustrator (see docs/brand/CHARACTERS.md).
"""
import math, pathlib, re, zlib
import numpy as np
from svgpathtools import parse_path
from shapely.geometry import Polygon, MultiPolygon
from shapely.ops import unary_union

ROOT = pathlib.Path(__file__).resolve().parents[2] / 'assets/brand'
BUTTER, RED, BLUE, PINK, MINT, CREAM, INK, ORANGE = '#FFF2A6 #ED2828 #142B92 #FFA9D0 #BDF2D0 #FFF9ED #19171B #FF8A30'.split()
# the second tone of each paint: what the brush leaves where it was wetter
TONE = {BUTTER: '#FFE67A', RED: '#D61C1C', BLUE: '#2440B4', PINK: '#FF8FC1', MINT: '#9CE5B8', CREAM: '#F6EBD3', INK: '#2C2930', ORANGE: '#F2741A'}


def seed(name): return np.random.default_rng(zlib.crc32(name.encode()))


def wobble(n, waves, rng):
    """smooth closed noise in -1..1, made of a few sine waves"""
    t = np.linspace(0, 2 * np.pi, n, endpoint=False)
    out = np.zeros(n)
    for w, size in zip(waves, (1, .5, .16)):                   # long waves lead, the shortest only takes the ruler away
        out += np.sin(w * t + rng.uniform(0, 6.28)) * rng.uniform(.6, 1) * size
    return out


def sample(d, step=3.0):
    """a path string as closed rings of points"""
    rings = []
    for sub in parse_path(d).continuous_subpaths():
        pts = []
        for seg in sub:
            n = max(2, int(seg.length() / step))
            pts += [seg.point(i / n) for i in range(n)]
        rings.append(np.array([[p.real, p.imag] for p in pts]))
    return rings


def roughen(ring, amp, rng):
    n = len(ring)
    nxt, prv = np.roll(ring, -1, 0), np.roll(ring, 1, 0)
    tan = nxt - prv
    ln = np.hypot(*tan.T)[:, None]; ln[ln == 0] = 1
    nor = np.stack([-tan[:, 1], tan[:, 0]], 1) / ln
    size = n * 3 / 95
    waves = [max(2, int(size)), max(3, int(size * 2.3)), max(5, int(size * 5.1))]
    return ring + nor * (wobble(n, waves, rng) * amp)[:, None]


def out(rings):
    """points to a smooth path: quadratic curves through the midpoints"""
    d = ''
    for r in rings:
        mid = (r + np.roll(r, -1, 0)) / 2
        d += f'M{mid[-1][0]:.1f} {mid[-1][1]:.1f}'
        d += ''.join(f'Q{p[0]:.1f} {p[1]:.1f} {m[0]:.1f} {m[1]:.1f}' for p, m in zip(r, mid)) + 'Z'
    return re.sub(r'\.0(?=[ QMZ-])', '', d)


class Art:
    def __init__(self, name, w=200, h=200):
        self.name, self.w, self.h, self.rng, self.body, self.defs, self.k, self.fit = name, w, h, seed(name), [], [], 0, ''

    def paint(self, d, colour, amp=1.3, strokes=14, angle=None, tone=None, id=None):
        """a filled shape with an uneven edge and streaks of its second tone"""
        rings = [roughen(r, amp, self.rng) for r in (sample(d) if isinstance(d, str) else d)]
        path = out(rings)
        self.k += 1
        cid = f'{self.name}-{self.k}'
        pts = np.vstack(rings); lo, hi = pts.min(0), pts.max(0); c = (lo + hi) / 2; R = np.hypot(*(hi - lo)) / 2
        a = math.radians(self.rng.uniform(-35, -15) if angle is None else angle)
        u, v = np.array([math.cos(a), math.sin(a)]), np.array([-math.sin(a), math.cos(a)])
        streaks = ''
        for _ in range(strokes):
            o = c + v * self.rng.uniform(-R, R) + u * self.rng.uniform(-R * .8, R * .5)
            L, W = self.rng.uniform(.35, 1.0) * R, self.rng.uniform(.012, .05) * R
            p = [o, o + u * L * .3 - v * W, o + u * L + v * W * self.rng.uniform(-.5, .5), o + u * L * .4 + v * W]
            streaks += 'M{:.1f} {:.1f}Q{:.1f} {:.1f} {:.1f} {:.1f}Q{:.1f} {:.1f} {:.1f} {:.1f}Z'.format(*p[0], *p[1], *p[2], *p[3], *p[0])
        g = f' id="{id}"' if id else ''
        if strokes:
            self.defs.append(f'<clipPath id="{cid}"><path d="{path}"/></clipPath>')
            self.body.append(f'<g{g}><path fill="{colour}" d="{path}"/><path clip-path="url(#{cid})" fill="{tone or TONE[colour]}" d="{streaks}"/></g>')
        else:
            self.body.append(f'<path{g} fill="{colour}" d="{path}"/>')
        return self

    def brush(self, d, colour, width=9, taper=.55, dry=True, amp=.6):
        """one stroke of a loaded brush: round start, thinner end, bristles that run dry"""
        self.body.append(f'<path fill="{colour}" d="{out(self.stroke(d, width, taper, dry, amp))}"/>')
        return self

    def stroke(self, d, width, taper=.55, dry=True, amp=.6):
        rng, parts = self.rng, []
        for sub in parse_path(d).continuous_subpaths():
            n = max(8, int(sub.length() / 4))
            c = np.array([[sub.point(t).real, sub.point(t).imag] for t in np.linspace(0, 1, n)])
            t = np.linspace(0, 1, n)
            w = width / 2 * (1 - (1 - taper) * t ** 1.6) * (1 + .13 * np.sin(t * rng.uniform(5, 9) + rng.uniform(0, 6)))
            parts.append(self.ribbon(c, w, True))
            if dry:
                tan = c[-1] - c[-3]; tan = tan / np.hypot(*tan); nor = np.array([-tan[1], tan[0]])
                for o in np.linspace(-.75, .75, 4):
                    L = rng.uniform(.5, 2.0) * width; a = c[-1] + nor * o * w[-1] - tan * width * .5
                    parts.append(self.ribbon(np.array([a, a + tan * L * .6, a + tan * (L + width * .5) + nor * rng.uniform(-1, 1)]), np.array([w[-1] * .28, w[-1] * .2, .3]), False))
        shape = unary_union([p.buffer(0) for p in parts])
        return self.rings(shape, amp, 6 if self.w > 2000 else 3)

    def ribbon(self, c, w, caps):
        tan = np.gradient(c, axis=0); tan /= np.maximum(np.hypot(*tan.T)[:, None], 1e-6)
        nor = np.stack([-tan[:, 1], tan[:, 0]], 1)
        a, b = c + nor * w[:, None], c - nor * w[:, None]
        poly = Polygon(np.vstack([a, b[::-1]])).buffer(0)
        if caps:
            from shapely.geometry import Point
            poly = unary_union([poly, Point(c[0]).buffer(w[0]), Point(c[-1]).buffer(w[-1])])
        return poly

    def rings(self, shape, amp, step=3.0):
        polys = list(shape.geoms) if isinstance(shape, MultiPolygon) else [shape]
        res = []
        for p in polys:
            for ring in [p.exterior, *p.interiors]:
                if ring.length < 6: continue
                n = max(8, int(ring.length / step))
                pts = np.array([ring.interpolate(i / n, normalized=True).coords[0] for i in range(n)])
                res.append(roughen(pts, amp, self.rng))
        return res

    def raw(self, s): self.body.append(s); return self

    def save(self, folder='decor', title=None):
        defs = f'<defs>{"".join(self.defs)}</defs>' if self.defs else ''
        t = f'<title>{title}</title>' if title else ''
        path = ROOT / folder / f'{self.name}.svg'
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {self.w} {self.h}"{self.fit}>{t}{defs}{"".join(self.body)}</svg>\n', encoding='utf-8')


def soft(points, r=.28):
    """a polygon with rounded corners"""
    P = [np.array(p, float) for p in points]; n = len(P); d = ''
    for i in range(n):
        a, b, c = P[i - 1], P[i], P[(i + 1) % n]
        s, e = b + (a - b) * r, b + (c - b) * r
        d += f'{"M" if i == 0 else "L"}{s[0]} {s[1]}Q{b[0]} {b[1]} {e[0]} {e[1]}'
    return d + 'Z'


def star(cx, cy, R, r, n=5, turn=-90, skew=()):
    pts = []
    for i in range(n * 2):
        a = math.radians(turn + i * 180 / n); q = (R if i % 2 == 0 else r) * (1 + (skew[i % len(skew)] if skew else 0))
        pts.append((cx + math.cos(a) * q, cy + math.sin(a) * q))
    return soft(pts, .22)


def circle(x, y, r, q=1): return f'M{x - r} {y}A{r} {r * q} 0 1 1 {x + r} {y}A{r} {r * q} 0 1 1 {x - r} {y}Z'


HEART = 'M100 172C60 140 20 108 24 68C27 36 72 26 100 62C126 24 172 34 177 68C181 108 138 142 100 172Z'


def shifted(d, s, dx, dy, rot=0):
    """scale around the middle of a 200 box, then move"""
    p = parse_path(d).translated(-100 - 100j).scaled(s).rotated(rot, 0j).translated(complex(dx, dy))
    return p.d()


def decor():
    for name, colour in (('star-red', RED), ('star-blue', BLUE), ('star-butter', BUTTER), ('star-pink', PINK), ('star-orange', ORANGE)):
        Art(name).paint(star(100, 106, 92, 47, skew=(0, .05, -.05, 0, .04, -.03)), colour).save()
    for name, colour in (('sparkle-blue', BLUE), ('sparkle-red', RED), ('sparkle-cream', CREAM)):
        Art(name).paint('M103 8Q112 86 192 98Q114 112 98 192Q90 114 8 103Q88 88 103 8Z', colour, strokes=8).save()
    Art('heart').paint(HEART, RED).save()

    e = Art('envelope', 240, 180)
    e.paint(soft([(14, 26), (226, 18), (229, 160), (18, 166)], .05), PINK, strokes=22)
    e.paint('M16 26L228 19Q176 78 128 106Q117 110 106 105Q62 72 16 26Z', '#FF8FC1', tone='#F877AF')
    e.brush('M18 164Q62 128 92 100', BLUE, 4.5, .5, False).brush('M227 158Q186 124 146 98', BLUE, 4.5, .5, False)
    e.brush('M16 27Q70 80 107 105Q118 112 130 104Q180 72 228 20', BLUE, 5.5, .8, False)
    e.paint(shifted(HEART, .33, 118, 106, 4), RED, .8, 6).save()

    o = Art('envelope-open', 240, 260)
    o.paint('M22 118Q70 62 112 30Q122 24 133 31Q180 66 220 112L218 142L24 146Z', '#FF8FC1', tone='#F877AF')
    o.paint(soft([(44, 44), (198, 36), (202, 200), (46, 204)], .05), CREAM, strokes=12)
    o.paint(shifted(HEART, .26, 121, 78, -5), RED, .8, 6)
    for y, a, b in ((112, 78, 168), (128, 70, 172), (144, 84, 160)): o.brush(f'M{a} {y}Q{(a + b) / 2} {y - 4} {b} {y - 1}', BLUE, 4, .7, False, .4)
    o.paint('M20 116Q70 156 106 178Q120 186 136 177Q176 150 222 110L224 236L22 240Z', PINK, strokes=22)
    o.brush('M23 238Q66 206 98 182', BLUE, 4.5, .5, False).brush('M223 234Q180 200 146 178', BLUE, 4.5, .5, False)
    o.brush('M20 117Q70 156 107 179Q120 186 136 177Q178 149 222 111', BLUE, 5.5, .8, False).save()

    cone = 'M104 34Q140 104 166 170Q104 196 38 174Q72 100 104 34Z'
    h = Art('party-hat')
    h.paint(cone, RED)
    h.defs.append(f'<clipPath id="cone"><path d="{cone}"/></clipPath>')
    h.raw('<g clip-path="url(#cone)">')
    for d in ('M70 62Q108 76 140 60L148 82Q110 98 62 84Z', 'M44 112Q106 136 164 108L174 132Q106 164 34 138Z'): h.paint(d, CREAM, 1, 8, 4)
    h.raw('</g>')
    h.paint(star(103, 32, 27, 21, 11, -80), BLUE, 1, 8).save()

    b = Art('bow', 240, 170)
    b.paint('M112 92Q92 128 62 156L52 138L34 140Q72 112 100 80Z', '#D61C1C', tone='#B81219', strokes=8)
    b.paint('M126 92Q150 130 184 152L190 134L208 134Q170 110 138 80Z', '#D61C1C', tone='#B81219', strokes=8)
    b.paint('M116 78Q70 24 28 22Q10 24 14 60Q16 112 30 118Q58 122 116 92Z', RED).paint('M124 78Q168 22 212 20Q230 24 226 60Q224 110 210 116Q180 120 124 92Z', RED)
    b.brush('M104 82Q70 62 46 62', '#B81219', 6, .3).brush('M136 82Q170 60 194 60', '#B81219', 6, .3)
    b.paint(soft([(100, 62), (140, 60), (143, 106), (99, 108)], .3), RED, strokes=6, tone='#B81219').save()

    r = Art('ribbon', 420, 120)
    r.paint('M8 44L84 36L86 104L10 112L34 76Z', '#D61C1C', tone='#B81219', strokes=8).paint('M412 40L336 34L334 102L412 108L388 74Z', '#D61C1C', tone='#B81219', strokes=8)
    r.paint('M56 22Q210 4 364 20L366 84Q210 68 56 88Z', RED, strokes=26, angle=-3).save()

    m = Art('megaphone', 240, 200)
    m.paint('M86 122L122 116L134 172Q118 184 104 176Z', BLUE, strokes=8)
    m.paint('M52 70Q112 62 186 18L204 158Q124 126 62 130Z', RED, strokes=22, angle=-12)
    m.paint('M30 74Q42 66 60 68L70 130Q50 136 38 130Q22 100 30 74Z', BLUE, strokes=8)
    m.paint('M186 16Q198 12 204 30Q222 90 216 150Q212 166 202 160Q180 90 186 16Z', CREAM, strokes=8)
    m.brush('M222 58L238 46', BLUE, 7, .6, False).brush('M228 90L240 89', BLUE, 7, .6, False).brush('M225 122L238 131', BLUE, 7, .6, False).save()

    w = Art('window', 240, 200)
    w.paint(soft([(12, 22), (226, 14), (230, 178), (16, 184)], .06), BLUE, strokes=20)
    w.paint(soft([(22, 58), (219, 51), (221, 168), (25, 174)], .04), CREAM, .9, 12)
    w.paint(circle(168, 88, 21), BUTTER, 1, 8, tone='#FFD84A')
    w.paint('M26 172Q26 140 66 122Q104 106 134 138Q160 118 190 130Q218 142 220 168Q120 176 26 173Z', PINK, 1, 12)
    for x, c in ((34, RED), (54, BUTTER), (74, MINT)): w.paint(circle(x, 38 - x * .02, 6.5), c, .5, 0)
    w.paint('M121 90L200 156L170 160L182 188L156 199L142 170L121 190Z', CREAM, .8, 0).paint('M128 104L186 152L160 155L172 184L158 190L146 160L128 176Z', RED, .8, 8).save()

    Art('confetti').paint('M22 40L44 24L52 40L32 56Z', RED, .8, 4).paint(circle(92, 34, 11), BLUE, .8, 4).paint('M140 20Q160 16 158 34Q150 50 168 54L160 66Q134 58 144 34Z', ORANGE, .8, 4)\
        .paint(star(40, 108, 20, 10), BLUE, .8, 4).paint('M96 92L122 100L118 116L92 108Z', PINK, .8, 4).paint(circle(170, 108, 9), RED, .8, 4)\
        .paint('M22 160Q34 148 46 160Q56 170 70 160L74 172Q58 186 42 174Q34 166 26 174Z', MINT, .8, 4).paint('M110 154L130 146L138 168L118 176Z', BUTTER, .8, 4, tone='#FFD84A').paint(star(172, 166, 18, 9), RED, .8, 4).save()

    Art('arrow-curl', 200, 160).brush('M14 36Q70 4 96 46Q112 82 76 90Q46 88 62 58Q86 26 168 108', BLUE, 9, .7, False).brush('M132 122Q156 124 178 118Q178 92 170 72', BLUE, 9, .7).save()
    Art('arrow-swoop', 200, 120).brush('M10 26Q88 116 176 66', RED, 10, .7, False).brush('M136 48Q160 56 184 62Q174 84 158 104', RED, 10, .7).save()
    Art('arrow-down', 90, 160).brush('M50 8Q30 66 46 136', BLUE, 10, .75, False).brush('M12 104Q30 124 46 146Q60 122 80 100', BLUE, 10, .7).save()

    # one-colour shapes: used as CSS masks, so any theme can tint them
    for name, W, H, strokes in (
        ('mask-swatch', 420, 240, [(f'M{16 + (i * 37) % 22} {30 + i * 36}Q200 {24 + i * 36} {352 - (i * 53) % 34} {27 + i * 36}', 46) for i in range(6)]),
        ('mask-underline', 400, 34, [('M8 20Q120 8 210 15Q300 21 372 11', 11)]),
        ('mask-underline-double', 400, 48, [('M8 17Q150 6 372 13', 10), ('M60 36Q190 26 330 33', 7)]),
        ('mask-divider-wave', 3000, 44, [('M10 22' + ''.join(f'Q{45 + i * 80} {2 if i % 2 else 42} {85 + i * 80} 22' for i in range(37)), 9)]),
        ('mask-divider-line', 1200, 26, [('M8 14Q300 5 620 12Q900 19 1160 10', 8)]),
        ('mask-scribble', 2600, 60, [('M10 30' + ''.join(f'C{34 + i * 60} -6 {64 + i * 60} 4 {48 + i * 60} 32C{38 + i * 60} 58 {22 + i * 60} 40 {70 + i * 60} 30' for i in range(42)), 6)]),
        ('mask-loop', 220, 110, [('M150 14Q60 0 20 40Q0 84 90 98Q190 104 206 58Q206 14 104 12', 7)]),
        ('mask-plus', 60, 60, [('M9 31Q30 28 50 30', 9), ('M31 9Q28 30 31 50', 9)]),
        ('mask-tick', 70, 60, [('M10 32Q20 40 27 48Q40 24 58 10', 10)]),
        ('mask-cross', 60, 60, [('M12 12Q30 30 47 47', 9), ('M47 13Q30 28 12 47', 9)]),
        ('mask-arrow', 90, 60, [('M8 32Q40 26 76 30', 9), ('M54 10Q68 20 78 30Q66 42 56 52', 9)]),
    ):
        a = Art(name, W, H)
        if 'underline' in name or 'line' in name: a.fit = ' preserveAspectRatio="none"'
        for i, (d, width) in enumerate(strokes): a.brush(d, INK, width, .95 if 'swatch' in name else .65, 'swatch' in name or i == len(strokes) - 1 and 'plus' not in name, .5)
        a.save()


def wordmark():
    """The temporary wordmark. Each letter is one closed path in its own group, so it can be edited in Figma or Illustrator."""
    letters = [
        ('I-1', [('M46 62Q40 132 48 208', 54, .98)]),
        ('N', [('M122 210Q114 140 120 68', 49, 1), ('M122 72Q156 132 200 200', 50, .98), ('M204 206Q208 132 200 62', 48, 1.02)]),
        ('V', [('M268 66Q290 140 318 198', 53, .95), ('M322 198Q346 138 362 60', 49, 1.1)]),
        ('I-2', [('M430 66Q436 134 429 208', 54, 1.03)]),
        ('T', [('M494 80Q560 68 632 76', 48, 1.0), ('M563 82Q557 142 564 212', 53, 1)]),
        ('E', [('M688 68Q681 136 690 204', 52, 1), ('M692 74Q742 70 780 70', 44, .98), ('M692 138Q730 134 762 136', 42, .96), ('M694 206Q744 208 788 199', 46, .98)]),
    ]
    tilt = {'I-1': -3, 'N': 1.5, 'V': -1, 'I-2': 3, 'T': -2, 'E': 1.5}
    for name, red, blue in (('invite-wordmark-temp', RED, BLUE), ('invite-wordmark-temp-cream', CREAM, BUTTER), ('invite-wordmark-temp-ink', INK, INK)):
        a = Art('wordmark', 830, 252); a.name = name
        for id, strokes in letters:
            shape = unary_union([Polygon(r).buffer(0) for d, w, t in strokes for r in a.stroke(d, w, t, False, .3)])
            shape = shape.buffer(-5).buffer(9).buffer(-4)      # paint pools a little in the corners
            from shapely import affinity
            shape = affinity.rotate(shape, tilt[id], origin='centroid')
            a.paint(a.rings(shape, 0, 5), red, 1.5, 12, id=id, angle=-72 if id[0] == 'I' else None)
        a.paint('M714 32Q726 8 766 1Q783 1 779 16Q762 34 728 41Q712 42 714 32Z', blue, 1, 5, id='accent')
        a.save('logo', 'INVITÉ')


def navigation():
    """Drawings of the site header. nav-lines.json goes into every page as inline SVG (tools/build-nav.mjs), so it is kept small."""
    import json
    lines = {}
    def line(id, d, width, taper=.7, dry=False, step=5.0):
        a = Art('nav-' + id, 200, 14)
        shape = unary_union([Polygon(r).buffer(0) for r in a.stroke(d, width, taper, dry, .25)])
        lines[id] = re.sub(r'(\d)\.0(?=\D)', r'\1', out(a.rings(shape, .15, step)))
    line('u1', 'M4 8Q50 3 98 7Q150 11 196 5', 5.5, .5, step=7)
    line('u2', 'M4 5Q40 11 92 8Q146 4 195 9', 5.5, .55, step=7)
    line('u3', 'M5 9Q38 4 84 6Q128 9 162 6Q182 5 196 8', 5.5, .5, step=7)
    line('down', 'M3 4Q6 8 9.5 11Q13 8 17 3.5', 3.4, .85, step=2.2)
    line('go', 'M4.5 20Q11 12 19 5.5M8 5Q14 4 20 4.5Q20.5 10 19.5 16.5', 3.6, .85, step=2.6)
    line('b1', 'M5 10Q14 8 32 10.5', 4.4, .8, step=3.5)
    line('b2', 'M6 18.5Q18 20 30 18', 4.4, .8, step=3.5)
    line('b3', 'M4.5 27Q18 25.5 31 27.5', 4.4, .8, step=3.5)
    path = ROOT / 'decor/nav-lines.json'
    path.write_text(json.dumps(lines, indent=1) + '\n', encoding='utf-8')

    a = Art('header-line', 2880, 12)                           # the edge of the header: one long stroke, wider than any screen
    pts = np.arange(0, 2881, 160); y = a.rng.uniform(4.6, 7.4, len(pts))
    d = f'M-10 {y[0]:.1f}' + ''.join(f'Q{pts[i] + 80} {y[i] + a.rng.uniform(-1.6, 1.6):.1f} {pts[i + 1]} {y[i + 1]:.1f}' for i in range(len(pts) - 1))
    a.brush(d, BLUE, 5, .92, False, .5); a.save()

    a = Art('sheet', 480, 320); a.fit = ' width="480" height="320"'                                 # a card of cream paper with a painted outline, cut in nine by border-image
    edge = Polygon(sample('M9 13Q120 7 240 10T471 8Q474 90 470 160T473 311Q350 313 240 309T8 313Q11 230 7 160T9 13Z', 4)[0]).buffer(0)
    a.paint(a.rings(edge.buffer(2.5), .5, 6), BLUE, 0, 0); a.paint(a.rings(edge.buffer(-1), .5, 6), CREAM, 0, 0); a.save()


def paper():
    """a seamless sheet of paper grain, neutral grey, meant for mix-blend-mode: multiply"""
    from PIL import Image
    rng = seed('paper'); n = 320
    f = np.fft.fft2(rng.normal(size=(n, n))); k = np.hypot(*np.meshgrid(np.fft.fftfreq(n) * n, np.fft.fftfreq(n) * n))
    layer = lambda lo, hi: (lambda g: g / np.abs(g).max())(np.real(np.fft.ifft2(f * np.exp(-((k - lo) / hi) ** 2))))
    g = 253 + layer(12, 12) * 3 + layer(70, 40) * 8 + layer(150, 60) * 7
    for _ in range(90):                                        # a few pressed fibres
        x, y, a, L = *rng.uniform(0, n, 2), rng.uniform(0, 6.28), rng.uniform(5, 16); s = rng.choice([-11, 7])
        for t in np.linspace(0, L, int(L * 2)):
            g[int(y + math.sin(a + t * .05) * t) % n, int(x + math.cos(a + t * .05) * t) % n] += s
    (ROOT / 'texture').mkdir(parents=True, exist_ok=True)
    Image.fromarray(np.clip(g, 0, 255).astype('uint8')).save(ROOT / 'texture/paper.webp', quality=70)


if __name__ == '__main__':
    decor(); wordmark(); navigation(); paper()
    files = sorted(ROOT.rglob('*.svg')) + sorted(ROOT.rglob('*.webp'))
    print(len(files), 'files,', sum(f.stat().st_size for f in files) // 1024, 'KB')
