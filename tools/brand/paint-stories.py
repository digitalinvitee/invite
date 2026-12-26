#!/usr/bin/env python3
"""Paints the props of the three service scenes on the homepage: mailbox, shop front, ribbon, scissors, computer, curtain.

All of them are TEMPORARY, until the illustrator delivers the real scenes. Their files end in "-temp".
Boxes and how to replace them: docs/brand/ASSETS.md, "The three service scenes". INVI and TÉ are never drawn here.

Each scene is a board of 1000 x 920 units, the same one css/brand/services.css uses.

    python3 -W ignore tools/brand/paint-stories.py
"""
import importlib.util, math, pathlib
import numpy as np

spec = importlib.util.spec_from_file_location('scene', pathlib.Path(__file__).with_name('paint-scene.py')); P = importlib.util.module_from_spec(spec); spec.loader.exec_module(P)
from types import SimpleNamespace
curve, arc, oval, tube = P.curve, P.arc, P.oval, P.tube
BUTTER, RED, BLUE, PINK, MINT, CREAM, INK, ORANGE = P.BUTTER, P.RED, P.BLUE, P.PINK, P.MINT, P.CREAM, P.INK, P.ORANGE
DARK, WINE, NAVY, SAND, GOLD, ROSE = '#B3101A', '#7D1230', '#0E2078', '#F6D9B8', '#FFD84A', '#F77FB6'
P.FLECK[INK] = ('#0B0A0C', '#3A3640'); LIGHT = '#F9453C'; P.FLECK[LIGHT] = ('#ED2828', '#FF6A5C')
OUT = P.ROOT / 'services'


def box(x0, y0, x1, y1, r=14):
    q = lambda cx, cy, a: arc(cx, cy, r, r, a, a + 90, 10)
    return np.vstack([q(x1 - r, y0 + r, -90), q(x1 - r, y1 - r, 0), q(x0 + r, y1 - r, 90), q(x0 + r, y0 + r, 180)])


def ring(pts, w): p = np.vstack([pts, pts[:2]]); return tube(p, w)
def sheet(name, b, scale=1.4): return P.Sheet(name, b, scale)
def save(s, q=82): s.save(None, q, OUT)
def hole(s, shape, rough=.8): s.a = s.a * (1 - s.mask([shape], rough))


# ── 01 invitations ──
def mailbox():
    p = sheet('mailbox-post-temp', (560, 680, 260, 235))
    p.paint(curve([(590, 892), (640, 874), (740, 874), (790, 892), (740, 908), (640, 908)]), NAVY, 0)
    p.paint(box(646, 676, 734, 890, 8), BLUE, 88); p.paint(box(714, 676, 736, 888, 6), NAVY, 88)
    save(p)

    X, Y, R = 680, 580, 218
    arch = lambda r, dx=0, dy=0, low=690: np.vstack([arc(X + dx, Y + dy, r, r, 180, 360), [(X + dx + r, low + dy), (X + dx - r, low + dy)]])
    m = sheet('mailbox-temp', (450, 320, 500, 385))
    m.paint(arch(R, 40, -26), DARK, 88)                                                                     # the side of the box
    m.paint(np.array([(X + R, 690), (X + R + 40, 664), (X + R + 40, 560), (X + R, 560)]), DARK, 88)
    m.paint(arch(R), RED, 60)
    m.paint(tube(np.vstack([arc(X, Y, R - 17, R - 17, 180, 360), [(X + R - 17, 676)]]), 7), '#B3101A', 60, .7)
    m.paint(tube(arc(X, Y, R - 7, R - 7, 200, 262), 8, .5), CREAM, 60, .8)                                   # a dry highlight
    m.paint(arch(186, low=652), WINE, 0)
    save(m)

    l = sheet('mailbox-lip-temp', (455, 640, 450, 60))
    l.paint(np.array([(X - R, 648), (X + R, 648), (X + R, 690), (X - R, 690)]), RED, 0, .8)
    l.paint(tube([(X - 186, 652), (X, 653), (X + 186, 652)], 7), DARK, 0, .7)
    l.paint([oval(X - 200, 670, 6, 6), oval(X + 200, 670, 6, 6)], CREAM, 0, .6)
    save(l)

    d = sheet('mailbox-door-temp', (485, 652, 390, 250))
    flap = lambda r, top: np.vstack([[(X - r, top), (X + r, top)], [(X + r, 710)], arc(X, 710, r, r, 0, 180)])
    d.paint(flap(184, 656), RED, 30); d.paint(ring(flap(158, 680), 8), DARK, 30, .7)
    d.paint(oval(X, 850, 20, 13), CREAM, 0, .7)
    save(d)

    f = sheet('mailbox-flag-temp', (900, 350, 100, 260))
    f.paint(tube([(922, 590), (922, 480), (922, 372)], 15), NAVY, 88, .7)
    f.paint(np.array([(916, 362), (988, 366), (984, 430), (918, 428)]), BLUE, 10); f.paint(oval(922, 588, 17, 17), ORANGE, 20, .7)
    save(f)


# ── 02 campaigns ──
def shop():
    s = sheet('shop-temp', (205, 110, 530, 810))
    s.paint(box(212, 872, 728, 912, 10), NAVY, 0); s.paint(box(222, 868, 718, 894, 8), BLUE, 0)              # the step
    s.paint(box(246, 130, 694, 884, 10), BLUE, 88)
    s.paint(box(276, 180, 664, 878, 4), BUTTER, 40); s.paint(np.array([(276, 800), (664, 800), (664, 878), (276, 878)]), GOLD, 0)
    for x0, x1 in ((290, 372), (430, 512), (570, 652)): s.paint(tube([(x0, 214), ((x0 + x1) / 2, 236), (x1, 214)], 6), RED, 0, .6)
    save(s)

    for side, x0 in (('left', 276), ('right', 470)):
        d = sheet(f'shop-door-{side}-temp', (x0 - 4, 176, 202, 708)); x1 = x0 + 194; k = 1 if side == 'left' else -1
        d.paint(box(x0, 180, x1, 880, 5), CREAM, 88)
        d.paint(ring(box(x0 + 5, 185, x1 - 5, 875, 5), 7), BLUE, 88, .7)
        pane = np.vstack([arc((x0 + x1) / 2, 300, 68, 68, 180, 360), [(x1 - 29, 588), (x0 + 29, 588)]])
        d.paint(ring(pane, 20), BLUE, 60, .7); hole(d, pane)
        d.paint(ring(box(x0 + 30, 716, x1 - 30, 846, 6), 6), SAND, 40, .7)
        for a, b in ((0, 62), (26, 40)): d.paint(tube([(x0 + 48 + a, 330 + a), (x0 + 48 + a + b * .62, 330 + a - b)], 7), CREAM, 60, .8)
        gx = x1 - 20 if side == 'left' else x0 + 20
        d.paint(tube([(gx, 612), (gx, 650)], 13), ORANGE, 88, .7)
        save(d)

    a = sheet('shop-awning-temp', (190, 40, 560, 190)); n = 8; X0, X1, T0, T1 = 200, 740, 262, 678
    for i in range(n):
        f = lambda t, lo, hi: lo + (hi - lo) * t
        l, r = i / n, (i + 1) / n; bx0, bx1 = f(l, X0, X1), f(r, X0, X1)
        a.paint(np.vstack([[(f(l, T0, T1), 52), (f(r, T0, T1), 52), (bx1, 176)], arc((bx0 + bx1) / 2, 176, (bx1 - bx0) / 2, 38, 0, 180, 30)]), RED if i % 2 == 0 else CREAM, 80, .8)
    a.paint(tube([(X0 + 4, 176), (470, 178), (X1 - 4, 176)], 6), DARK, 0, .7)
    a.paint(box(256, 44, 684, 62, 6), BLUE, 0)
    save(a)


def band(s, pts, w=42, colour=RED, line=True, taper=1.0):
    """flat ribbon with a printed edge"""
    c = curve(pts, False, 24); t = np.gradient(c, axis=0); t /= np.hypot(*t.T)[:, None]; n = np.stack([-t[:, 1], t[:, 0]], 1); h = w / 2
    s.paint(np.vstack([c + n * h, (c - n * h)[::-1]]), colour, 10, .8)
    if line:
        for k in (-.62, .62): s.paint(tube(c + n * h * k, 4), CREAM if colour == RED else RED, 10, .6)


def bow(s, x, y, k=1.0, turn=0):
    q = lambda pts: curve([(x + a * k, y + b * k) for a, b in pts])
    s.paint(q([(-8, 8), (-62, 92), (-32, 104), (-14, 92), (14, 20)]), DARK, 60); s.paint(q([(8, 8), (54, 96), (24, 108), (6, 90), (-14, 20)]), RED, 60)
    for m in (-1, 1):
        s.paint(q([(0, 0), (m * 48, -52), (m * 104, -54), (m * 112, 0), (m * 100, 46), (m * 46, 34)]), RED, 20)
        s.paint(q([(m * 34, -4), (m * 66, -26), (m * 90, -20), (m * 88, 8), (m * 62, 14)]), DARK, 20)
    s.paint(q([(-24, -22), (22, -24), (26, 0), (22, 24), (-22, 24), (-26, 0)]), RED, 70); s.paint(tube([(x - 8 * k, y - 14 * k), (x - 10 * k, y + 12 * k)], 5 * k), DARK, 80, .6)


CUT = (186, 640)
def ribbon():
    l = sheet('ribbon-left-temp', (-60, 580, 260, 90)); band(l, [(-60, 606), (60, 622), CUT]); save(l)
    r = sheet('ribbon-right-temp', (180, 600, 500, 260)); band(r, [CUT, (330, 664), (480, 694), (674, 742)]); bow(r, 470, 694, .98); save(r)
    f = sheet('ribbon-fallen-temp', (-20, 770, 700, 150))
    band(f, [(-20, 886), (40, 868), (100, 892), (150, 884)]); band(f, [(250, 896), (300, 872), (350, 896), (430, 886)]); band(f, [(520, 888), (580, 900), (630, 862), (674, 800)]); bow(f, 476, 836, .74); save(f)
    # loops behind and in front of TÉ: x 655, y 435, 330 wide
    b = sheet('ribbon-behind-temp', (640, 430, 360, 480))
    band(b, [(690, 758), (662, 790), (648, 832), (690, 850)], colour=DARK, line=False); band(b, [(846, 744), (960, 716), (992, 660), (984, 606)], colour=DARK, line=False); save(b)
    t = sheet('ribbon-front-temp', (640, 430, 360, 480))
    band(t, [(658, 738), (720, 768), (800, 776), (876, 742)]); band(t, [(664, 838), (730, 860), (800, 856), (868, 822)])
    band(t, [(984, 612), (962, 536), (912, 490), (872, 488)], 32); band(t, [(894, 850), (936, 820), (966, 842), (984, 900)], 34); save(t)


def scissors():
    x, y = 170, 690
    for side, m in (('a', 1), ('b', -1)):
        s = sheet(f'scissors-{side}-temp', (40, 440, 260, 470), 1.5)
        p = lambda pts: np.array([(x + m * a, y + b) for a, b in pts], float)
        s.paint(curve(p([(-22, 14), (-28, -90), (-10, -240), (8, -120), (20, 12)])), CREAM, 88, .8)
        s.paint(tube(curve(p([(8, -4), (0, -120), (-9, -228)]), False), 7, .5), SAND, 88, .6)
        s.paint(tube(curve(p([(-6, 0), (12, 56), (40, 96)]), False), 34, 1), BLUE, 70, .8)
        s.paint(ring(curve(p([(28, 92), (70, 84), (96, 128), (84, 182), (44, 194), (16, 158)])), 30), BLUE, 40, .8)
        if m < 0: s.paint(oval(x, y, 17, 17), ORANGE, 20, .7); s.paint(tube([(x - 8, y + 5), (x + 8, y - 5)], 5), DARK, 0, .6)
        save(s)


# ── 03 websites ──
def computer():
    c = sheet('computer-temp', (258, 310, 740, 600), 1.45)
    c.paint(np.array([(330, 806), (926, 806), (960, 896), (296, 896)]), SAND, 0); c.paint(box(292, 878, 964, 902, 8), '#F6D9B8', 0)
    c.paint(tube([(300, 880), (630, 884), (956, 880)], 5), CREAM, 0, .6)
    c.paint(box(292, 320, 992, 822, 34), SAND, 88)                                                          # its side
    c.paint(box(268, 322, 974, 820, 34), CREAM, 86)
    c.paint(box(312, 362, 932, 744, 26), SAND, 0); screen = box(330, 380, 914, 728, 20)
    c.paint(ring(screen, 14), BLUE, 0, .7); hole(c, screen, .7)
    c.paint(oval(916, 784, 17, 17), PINK, 30); c.paint(oval(870, 784, 9, 9), RED, 30, .6)
    for i in range(4): c.paint(tube([(740 + i * 24, 774), (740 + i * 24, 794)], 8), SAND, 88, .6)
    save(c)
    k = sheet('cursor-temp', (0, 0, 90, 110), 1.6)
    a = np.array([(14, 8), (14, 84), (33, 68), (46, 100), (62, 93), (48, 62), (74, 60)], float)
    k.paint(ring(a, 13), INK, 40, .6); k.paint(a, CREAM, 40, .5); save(k)


# ── the curtain between the services and the work ──
def curtain():
    W, H, LAP = 720, 170, 50; s = sheet('curtain-temp', (0, 0, W + LAP, H), 1.6); rng = np.random.default_rng(8)
    s.paint(np.array([(-20, -20), (W + 90, -20), (W + 90, H + 20), (-20, H + 20)]), DARK, 88, 0)
    n = 6; folds = [(rng.uniform(-7, 7), rng.uniform(.9, 1.1)) for _ in range(n)]
    # each fold is a rounded column that swells towards the hem, with a lit side
    for i in range(-1, n + 1):
        d, k = folds[i % n]; x = (i + .5) * W / n + d; t = 34 * k; w = 50 * k
        s.paint(np.vstack([curve([(x - t, -14), (x - t - 2, 60), (x - w, 180)], False), curve([(x + w - 4, 180), (x + t + 3, 70), (x + t, -14)], False)]), RED, 88)
        s.paint(np.vstack([curve([(x - t * .55, -14), (x - t * .6, 60), (x - w * .62, 180)], False), curve([(x - w * .18, 180), (x - t * .2, 70), (x - t * .2, -14)], False)]), LIGHT, 88, .9, grain=.8)
    s.paint(np.array([(-20, 134), (W + 90, 134), (W + 90, 146), (-20, 146)]), GOLD, 0, .6)
    for i in range(-1, 68): x = i * 12 + 6; s.paint(tube(curve([(x, 142), (x + rng.uniform(-1.5, 1.5), 163)], False), 7.5, .8), GOLD, 88, .5)
    # the overhang on the right is blended into the left edge, so the tile has no seam
    k = round(LAP * s.s); wide = round(W * s.s); t = np.linspace(0, 1, k)[None, :, None]
    s.c[:, :k] = s.c[:, wide:wide + k] * (1 - t) + s.c[:, :k] * t; s.c = s.c[:, :wide]; s.a = np.ones(s.c.shape[:2]); s.size = (wide, s.size[1])
    s.save(None, 74, OUT)


if __name__ == '__main__':
    from multiprocessing import Process
    jobs = [Process(target=f) for f in (mailbox, shop, ribbon, scissors, computer, curtain)]
    for j in jobs: j.start()
    for j in jobs: j.join()
    raise SystemExit(any(j.exitcode for j in jobs))
