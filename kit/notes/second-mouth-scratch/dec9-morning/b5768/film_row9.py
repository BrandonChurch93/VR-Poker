#!/usr/bin/env python3
"""SCRATCH pr1_row9.py (B5813 (2)): the added row R9 for any trial on the rough hold pit. A print with a mark; exit 1 when red. No bar already pushed is moved by it.
<record of the base's hold close still> <base glb> <base still> <trial still>
Reach: the px within 60 px of either corner point of the lip loop (farther off R3 already holds every px at 0 change).
The page's boxes: 10 x 6 px at each corner (hold_pit_lum2.py's, the page row's own).
F9 (i), film alone: px in reach and outside the boxes that are under the floor on the trial's still and not under it on the base's: 0. Floor = the least Lum of this side's wall px on the base's still.
R9 (ii): the wall = px in reach that are the hollow by geometry on the base's file and under Lum 40 on the base's still (40 is the page row's own level).
         level = the wall px' median Lum on the base's still; margin = their own spread on the base's still, most less least; ceiling = level + margin.
         px of the wall that draw over the ceiling on the trial's still: 0.
Lum = 0.2126 R + 0.7152 G + 0.0722 B of the PNG's 8-bit values."""
import sys, numpy as np
from PIL import Image
sys.dont_write_bytecode = True
rec, base_glb, base_png, trial_png = sys.argv[1:5]
SRC = open('/tmp/s110/hold_pit_lum2.py').read().split("\nout = {}")[0]
ns = {}; old = sys.argv; sys.argv = ['x', rec, base_glb]; exec(SRC, ns); sys.argv = old
Lw = np.array([0.2126, 0.7152, 0.0722]); L = lambda p: np.asarray(Image.open(p).convert('RGB')).astype(float) @ Lw
LB, LT = L(base_png), L(trial_png); red = False
for side, cpt, dx0, dx1 in (('pictureRight', ns['b'], -6, 3), ('pictureLeft', ns['a'], -3, 6)):
    c = ns['px'][cpt]; cx, cy = int(round(c[0])), int(round(c[1])); bx = (cx + dx0, cy - 1, cx + dx1 + 1, cy + 5); x0, y0, x1, y1 = cx - 61, cy - 61, cx + 62, cy + 62
    tri, bw = ns['box_read'](x0, y0, x1, y1); hol = (tri >= 0) & (ns['PT'][np.maximum(tri, 0)].max(-1) == 5)
    Y, X = np.mgrid[y0:y1, x0:x1]; reach = np.hypot(X + .5 - c[0], Y + .5 - c[1]) <= 60; inb = (X >= bx[0]) & (X < bx[2]) & (Y >= bx[1]) & (Y < bx[3])
    b = LB[y0:y1, x0:x1]; t = LT[y0:y1, x0:x1]
    wall = reach & hol & (b < 40); v = b[wall]; level = float(np.median(v)); margin = float(v.max() - v.min()); ceil = level + margin; over = wall & (t > ceil); n2 = int(over.sum()); fl = float(v.min())
    new = reach & ~inb & (t < fl) & (b >= fl); n1 = int(new.sum())
    print('%s: corner point px %.1f,%.1f; box x %d to %d, y %d to %d' % (side, c[0], c[1], bx[0], bx[2] - 1, bx[1], bx[3] - 1))
    print('   (i) px outside the box newly under the floor %.1f (the least Lum of the wall of this side on the still of the base): %d%s  %s' % (fl, n1, (' (' + '; '.join('%d,%d %.1f, base %.1f' % (x, y, t[y - y0, x - x0], b[y - y0, x - x0]) for y, x in zip(Y[new], X[new])) + ')') if n1 else '', 'GREEN' if n1 == 0 else 'RED'))
    print('   (ii) the wall on the base: %d px, Lum least %.1f, median %.1f, most %.1f; level %.1f, margin %.1f, ceiling %.1f; wall px over the ceiling on this still: %d%s  %s' % (wall.sum(), v.min(), level, v.max(), level, margin, ceil, n2, (' (Lum %.1f to %.1f; in the box %d, outside %d)' % (t[over].min(), t[over].max(), (over & inb).sum(), (over & ~inb).sum())) if n2 else '', 'GREEN' if n2 == 0 else 'RED'))
    red |= (n1 > 0) or (n2 > 0)
print('F9:', 'RED' if red else 'GREEN'); sys.exit(1 if red else 0)
