#!/usr/bin/env python3
"""wedge_count.py: a count, no judge. The corner wedge that two readers named on sheet m391 (s84; B4906), by a rule written from their numbers,
with the clause of B4916 (2).

THE RULE (as mailed in Report 144). A px of a row's corner box counts when
  Lum = 0.2126 R + 0.7152 G + 0.0722 B is 40 to 70, R >= 100, G <= 55 (reader x2's "dull red") and G/R < 0.40 (reader y1's "red"),
  it lies in a piece of 5 px or more joined by sides (y1's piece rule) that holds a whole 3 by 3 block of such px (a line of 1 or 2 px along
  the lip's edge y1 counts "as the edge and not as a thing"),
  and the base's still of the same row (BASE.png, the same eye and shapes; fs1 on m391) reads Lum under 40 at that px: the dark that both readers
  name as the base's fill of the corner. The lip's own red rim, which is no dark on the base, is not counted.
THE CLAUSE (B4916 (2), it only adds; the cut of 70 stays in the rule above). A px of the box that passes the same red test and lies on the base's
  dark counts whatever its Lum when it lies in a piece of 5 px or more joined by sides whose Lum spreads 6 or less (the readers' spread of the
  wedge: 3 to 6). So a flat red lighter than 70 or darker than 40 is counted too.
  The red test stays on the clause's px: without it the clause counts the base's own flat dark fill, where both readers saw no wedge
  (--nored prints that reading).
The boxes are the union of the two readers' boxes of the wedge on m391, in tile px; the still's px are the tile's plus the row's cut. At the hold
(row 3) the page's two pit boxes (10 by 6 px) lie inside them; --pit counts in those alone.

    python3 wedge_count.py STILL.png ROW BASE.png [--nored] [--pit]     ROW: 1 laugh close, 2 laugh at 70, 3 hold, 4 spoken
"""
import sys
import numpy as np
from PIL import Image

W = np.array([0.2126, 0.7152, 0.0722])
CUT = {1: (642, 443), 2: (660, 341), 3: (642, 443), 4: (642, 443)}
BOX = {1: ((111, 86, 132, 119), (258, 84, 278, 119)), 2: ((125, 136, 130, 146), (174, 135, 179, 145)),
       3: ((117, 92, 142, 119), (254, 91, 273, 120)), 4: ((136, 109, 157, 137), (244, 114, 260, 139))}
PIT = ((117, 102, 126, 107), (264, 97, 273, 102))    # the hold's pit boxes in tile px (still x 759-768, y 545-550; x 906-915, y 540-545)


def pieces(m):
    """Joined pieces (by sides) of a mask: a list of (list of (y, x), holds a whole 3 by 3 block)."""
    seen = np.zeros(m.shape, bool); out = []
    for y in range(m.shape[0]):
        for x in range(m.shape[1]):
            if not m[y, x] or seen[y, x]:
                continue
            st = [(y, x)]; seen[y, x] = True; px = []; thick = False
            while st:
                py, qx = st.pop(); px.append((py, qx))
                if 0 < py < m.shape[0] - 1 and 0 < qx < m.shape[1] - 1 and m[py - 1:py + 2, qx - 1:qx + 2].all():
                    thick = True
                for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    ny, nx = py + dy, qx + dx
                    if 0 <= ny < m.shape[0] and 0 <= nx < m.shape[1] and m[ny, nx] and not seen[ny, nx]:
                        seen[ny, nx] = True; st.append((ny, nx))
            out.append((px, thick))
    return out


def count(path, row, base, nored=False, pit=False):
    """[(px by the rule with the clause, px by the rule alone, px the clause adds)] for the left and the right box."""
    im = np.asarray(Image.open(path).convert('RGB')).astype(float)
    bs = np.asarray(Image.open(base).convert('RGB')).astype(float) @ W
    cx, cy = CUT[row]; out = []
    for x0, y0, x1, y1 in (PIT if pit else BOX[row]):
        t = im[cy + y0:cy + y1 + 1, cx + x0:cx + x1 + 1]; L = t @ W; dark = bs[cy + y0:cy + y1 + 1, cx + x0:cx + x1 + 1] < 40
        red = (t[..., 0] >= 100) & (t[..., 1] <= 55) & (t[..., 1] < 0.40 * t[..., 0])
        rule = np.zeros(L.shape, bool)
        for px, thick in pieces(red & (L >= 40) & (L <= 70) & dark):
            if len(px) >= 5 and thick:
                for y, x in px: rule[y, x] = True
        cand = (dark if nored else red & dark); flat = np.zeros(L.shape, bool)
        if cand.any():
            for lo in np.arange(np.floor(L[cand].min()), L[cand].max() + 0.5, 0.5):
                for px, _ in pieces(cand & (L >= lo) & (L <= lo + 6.0)):
                    if len(px) >= 5:
                        for y, x in px: flat[y, x] = True
        out.append((int((rule | flat).sum()), int(rule.sum()), int((flat & ~rule).sum())))
    return out


if __name__ == '__main__':
    a = [x for x in sys.argv[1:] if not x.startswith('--')]
    r = count(a[0], int(a[1]), a[2], nored='--nored' in sys.argv, pit='--pit' in sys.argv)
    print('%s row %s%s%s: left %d px (the rule alone %d, the clause adds %d), right %d px (%d, %d)' % (
        a[0].split('/')[-1], a[1], ' pit boxes' if '--pit' in sys.argv else '', ' no red test on the clause' if '--nored' in sys.argv else '', *r[0], *r[1]))
