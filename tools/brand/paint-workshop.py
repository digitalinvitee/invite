#!/usr/bin/env python3
"""Paints the props of the invitations page: the workshop table, the empty heart box, the pencils and the paw prints.

All of them are TEMPORARY, until the illustrator delivers the real scenes. Their files end in "-temp".
What is needed instead: docs/brand/ASSETS.md, "The invitations page". INVI and TÉ are never drawn here.

    python3 -W ignore tools/brand/paint-workshop.py
"""
import importlib.util, math, pathlib
import numpy as np

spec = importlib.util.spec_from_file_location('stories', pathlib.Path(__file__).with_name('paint-stories.py')); T = importlib.util.module_from_spec(spec); spec.loader.exec_module(T)
P, curve, arc, oval, tube, box, ring, band, bow = T.P, T.curve, T.arc, T.oval, T.tube, T.box, T.ring, T.band, T.bow
BUTTER, RED, BLUE, PINK, MINT, CREAM, ORANGE, DARK, NAVY, SAND, GOLD, ROSE = T.BUTTER, T.RED, T.BLUE, T.PINK, T.MINT, T.CREAM, T.ORANGE, T.DARK, T.NAVY, T.SAND, T.GOLD, T.ROSE
P.FLECK.update({'#6FC494': ('#58AE7E', '#86D3A8'), '#E3C79C': ('#D2B384', '#EED9B4'), '#D9589A': ('#C2407F', '#E878B0')})
OUT = P.ROOT / 'workshop'; OUT.mkdir(exist_ok=True)
def save(s, q=82): s.save(None, q, OUT)


def turn(pts, x, y, deg, k=1.0):
    a = math.radians(deg); p = np.asarray(pts, float) * k
    return np.stack([x + p[:, 0] * math.cos(a) - p[:, 1] * math.sin(a), y + p[:, 0] * math.sin(a) + p[:, 1] * math.cos(a)], 1)


def heart(x, y, k, deg=0):
    t = np.linspace(0, 2 * math.pi, 60, endpoint=False)
    return turn(np.stack([16 * np.sin(t) ** 3, -(13 * np.cos(t) - 5 * np.cos(2 * t) - 2 * np.cos(3 * t) - np.cos(4 * t))], 1) * 2.7, x, y, deg, k)


def envelope(s, x, y, deg, colour, line, w=150, h=96, seal=None, k=1.0):
    q = lambda pts: turn(pts, x, y, deg, k); a, b = w / 2, h / 2
    s.paint(q(box(-a, -b, a, b, 6)), colour, deg)
    s.paint([q(tube([(-a + 6, -b + 6), (0, b * .24), (a - 6, -b + 6)], 5)), q(tube([(-a + 7, b - 7), (-a * .3, 0)], 4)), q(tube([(a - 7, b - 7), (a * .3, 0)], 4))], line, deg, .7)
    if seal == 'heart': s.paint(heart(*q([(0, b * .2)])[0], .36 * k, deg), RED, 20, .7)
    elif seal: s.paint(oval(*q([(0, b * .22)])[0], 15 * k, 14 * k), seal, 20, .8)


def pencil(s, x, y, deg, colour, dark, L=170, w=20):
    q = lambda pts: turn(pts, x, y, deg)
    s.paint(q([(0, -w / 2), (L, -w / 2), (L, w / 2), (0, w / 2)]), colour, deg, .7); s.paint(q([(0, w * .12), (L, w * .12), (L, w / 2), (0, w / 2)]), dark, deg, .7)
    s.paint(q([(L, -w / 2), (L + 32, 0), (L, w / 2)]), SAND, deg, .7); s.paint(q([(L + 20, -w * .19), (L + 34, 0), (L + 20, w * .19)]), dark, deg, .6)
    s.paint(q([(-18, -w / 2), (0, -w / 2), (0, w / 2), (-18, w / 2)]), PINK, deg, .7)


def table():
    """1000 units wide; the cats stand behind the far edge, at y = 60"""
    s = P.Sheet('table-temp', (0, 0, 1000, 330), 1.5)
    s.paint(np.array([(34, 62), (966, 60), (1000, 196), (0, 198)]), PINK, 0)
    s.paint(np.array([(0, 192), (1000, 190), (1000, 226), (0, 228)]), ROSE, 0, .8)
    s.paint(np.array([(24, 226), (976, 224), (976, 334), (24, 334)]), RED, 88)
    s.paint([tube([(40, 250), (960, 249)], 5), ring(box(392, 262, 608, 340, 8), 5)], DARK, 0, .7); s.paint(oval(500, 292, 15, 13), GOLD, 0, .7)
    # the work on it
    envelope(s, 98, 142, -9, MINT, '#6FC494', seal=RED)
    envelope(s, 404, 158, 7, CREAM, '#E3C79C', w=170, h=104, seal='heart')
    s.paint(turn(box(-58, -40, 58, 40, 4), 292, 122, -14), BLUE, -14); s.paint([heart(286, 116, .42, -14), turn(tube([(-30, 24), (30, 24)], 4), 292, 122, -14)], BUTTER, 0, .7)
    s.paint(turn(box(-46, -34, 46, 34, 3), 560, 104, 9), BUTTER, 9); s.paint([turn(tube([(-28, -12), (28, -12)], 4), 560, 104, 9), turn(tube([(-28, 4), (14, 4)], 4), 560, 104, 9)], BLUE, 9, .7)
    # a rubber stamp and its pad
    s.paint(box(842, 128, 962, 178, 8), NAVY, 0); s.paint(box(852, 134, 952, 166, 6), RED, 0)
    s.paint(np.vstack([[(866, 144), (934, 144), (930, 116), (912, 104)], arc(900, 62, 23, 23, 60, -240, 24)[::1], [(888, 104), (870, 116)]]), ORANGE, 88); s.paint(tube([(870, 142), (930, 142)], 9), DARK, 0, .6)
    # ribbon, unrolling over the edge
    band(s, [(676, 150), (640, 184), (668, 214), (640, 262), (664, 318)], 24)
    s.paint(oval(716, 134, 52, 44), RED, 30); s.paint(oval(716, 134, 34, 28), DARK, 0, .7); s.paint(oval(716, 134, 17, 14), CREAM, 0, .7)
    pencil(s, 176, 178, 4, GOLD, ORANGE, 110, 15)
    for x, y, k, d, c in ((200, 96, .3, -20, RED), (504, 176, .34, 14, RED), (770, 172, .4, -12, RED), (806, 94, .3, 18, ORANGE), (470, 88, .26, 10, BLUE), (612, 146, .26, -24, BLUE), (20 + 26, 184, .28, 10, ORANGE)): s.paint(heart(x, y, k, d), c, 20, .7)
    save(s)


def small():
    for name, c in (('red', RED), ('pink', PINK), ('blue', BLUE)):
        s = P.Sheet(f'heart-{name}-temp', (0, 0, 100, 100), 1.3); s.paint(heart(50, 52, 1), c, 24, .8); save(s)


def heartbox():
    """an open, empty box in the shape of a heart, with its lid beside it"""
    s = P.Sheet('heartbox-temp', (0, 0, 420, 300), 1.6)
    s.paint(heart(182, 172, 2.9), DARK, 20); s.paint(heart(182, 152, 2.9), RED, 20)
    s.paint(heart(182, 152, 2.42), '#7D1230', 0, .7); s.paint(heart(182, 164, 2.16), '#F77FB6', 10, .8)
    for x, y in ((130, 140), (176, 178), (232, 142)): s.paint(oval(x, y, 20, 14), ROSE, 0, .7); s.paint(ring(oval(x, y, 21, 15), 4), '#D9589A', 0, .6)
    s.paint(heart(344, 232, 1.5, 24), DARK, 20); s.paint(heart(340, 222, 1.5, 24), RED, 20); s.paint(tube(arc(326, 206, 20, 16, 190, 290), 7), CREAM, 20, .7)
    save(s)


def pencils():
    s = P.Sheet('pencils-temp', (0, 0, 420, 420), 1.4)
    s.paint(turn(box(-120, -84, 120, 84, 6), 220, 236, -8), CREAM, -8)                                              # a sketch
    s.paint([ring(turn(box(-66, -42, 66, 42, 4), 214, 236, -8), 5), turn(tube([(-62, -38), (0, 10), (62, -38)], 5), 214, 236, -8)], BLUE, 0, .8); s.paint(heart(216, 246, .34, -8), RED, 20, .7)
    s.paint([turn(tube(curve([(74, -56), (92, -64), (104, -50), (92, -40)], False), 5), 214, 236, -8)], RED, 0, .8)
    pencil(s, 40, 342, -10, RED, DARK, 190, 22); pencil(s, 330, 366, -112, BLUE, NAVY, 180, 22); pencil(s, 60, 104, 14, GOLD, ORANGE, 170, 22)
    save(s)


def paws():
    """a trail of paint, one print each, so the page can place them"""
    for name, c in (('blue', BLUE), ('cherry', RED), ('orange', ORANGE)):
        s = P.Sheet(f'paw-{name}-temp', (0, 0, 100, 100), 1.2)
        s.paint([curve([(50, 48), (72, 60), (76, 80), (58, 88), (42, 88), (24, 80), (28, 60)]), oval(20, 44, 10, 13), oval(39, 25, 10, 14), oval(62, 25, 10, 14), oval(81, 44, 10, 13)], c, 40, 1.1)
        save(s)


if __name__ == '__main__':
    from multiprocessing import Process
    jobs = [Process(target=f) for f in (table, small, heartbox, pencils, paws)]
    for j in jobs: j.start()
    for j in jobs: j.join()
    raise SystemExit(any(j.exitcode for j in jobs))
