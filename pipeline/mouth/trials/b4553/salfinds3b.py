#!/usr/bin/env python3
"""salfinds3b.py <label=still.png> ...: salfinds3.py's (2) and (3) read again after the stills were looked at (the upper row is one joined strip by part, so the
readers' pieces are not parted by empty columns). No draw. Same px classes as salfinds3.py.
 (2) the upper row's lower edge e(c) = the row of its lowest px in column c. LEVEL PIECES = runs of 6 columns or more in which e stays within 1 px of the run's
     first six columns' median; printed with each run's level and the step to the next. NOTCHES FROM BELOW = columns where e stands 5 px or more above both
     e(c - 4) and e(c + 4) (a narrow cut up into the row): their count, how far up, and what part stands in the cut.
 (3) DIPS FROM ABOVE = px above the row's top px of a column and at or below the least top of the columns within 20 either side (something standing down into
     the row's own band from above), by part, with their lit colour and how many are dark red (R over 1.3 G and Lum under 110); the largest joined patch."""
import sys, numpy as np
from PIL import Image
from scipy import ndimage as ndi
PAL = {'skin': (208, 191, 191), 'upper row': (255, 15, 19), 'lower row': (156, 221, 86), 'tongue': (242, 219, 102), 'gum': (255, 39, 221), 'lining': (239, 219, 219), 'part 6': (245, 192, 61), 'part 7': (217, 0, 221), 'skin from behind': (90, 221, 221)}
NAMES = list(PAL) + ['mix', 'itself']
def by(k, m): return ", ".join("%s %d" % (NAMES[i], n) for i, n in sorted(zip(*np.unique(k[m], return_counts=True)), key=lambda t: -t[1])) or "nothing"
for a in sys.argv[1:]:
    lab, p = a.split('=', 1); lit = np.asarray(Image.open(p).convert('RGB')).astype(int); pa = np.asarray(Image.open(p[:-4] + '.parts.png').convert('RGB')).astype(int)
    d = np.stack([np.sqrt(((pa - np.array(c)) ** 2).sum(-1)) for c in PAL.values()], -1); k = d.argmin(-1)
    k = np.where(abs(lit - pa).max(-1) <= 12, len(PAL) + 1, np.where(d.min(-1) > 60, len(PAL), k)); lum = 0.2126 * lit[..., 0] + 0.7152 * lit[..., 1] + 0.0722 * lit[..., 2]
    lb, n = ndi.label(k == 1); U = lb == (int(np.argmax(ndi.sum(k == 1, lb, range(1, n + 1)))) + 1); uc = np.nonzero(U.any(0))[0]; x0, x1 = uc.min(), uc.max(); W = x1 - x0 + 1
    cols = np.arange(x0, x1 + 1); e = np.array([np.nonzero(U[:, c])[0].max() if U[:, c].any() else -1 for c in cols]); t = np.array([np.nonzero(U[:, c])[0].min() if U[:, c].any() else 10 ** 6 for c in cols])
    runs = []; i = 0
    while i < len(cols):
        lvl = np.median(e[i:i + 6]); j = i
        while j < len(cols) and abs(e[j] - lvl) <= 1: j += 1
        if j - i >= 6: runs.append((cols[i], cols[j - 1], lvl)); i = j
        else: i += 1
    print("%s: the upper row's joined strip: x %d to %d (%d columns); (2) level pieces of its lower edge (6 columns or more within 1 px): %d, holding %d of the %d columns" % (lab, x0, x1, W, len(runs), sum(r[1] - r[0] + 1 for r in runs), W))
    print("      " + "; ".join("x %d to %d at row %.0f%s" % (r[0], r[1], r[2], "" if q == len(runs) - 1 else " (step %+.0f)" % (runs[q + 1][2] - r[2])) for q, r in enumerate(runs)))
    cut = np.zeros_like(U); nc = []
    for q in range(4, len(cols) - 4):
        dep = min(e[q - 4], e[q + 4]) - e[q]
        if dep >= 5: nc.append((cols[q], dep)); cut[e[q] + 1:min(e[q - 4], e[q + 4]) + 1, cols[q]] = True
    if nc:
        xs = [c for c, _ in nc]; groups = np.split(np.array(xs), np.nonzero(np.diff(xs) > 1)[0] + 1)
        print("      notches from below (5 px or more up, narrower than 8 columns): %d column(s) in %d place(s): %s; in the cuts by part: %s; their Lum in the lit still median %.0f" % (len(nc), len(groups), "; ".join("x %d to %d, up to %d px up" % (g[0], g[-1], max(dp for c, dp in nc if g[0] <= c <= g[-1])) for g in groups), by(k, cut), np.median(lum[cut])))
    else: print("      notches from below: 0")
    env = np.array([t[max(0, q - 20):q + 21].min() for q in range(len(cols))]); dip = np.zeros_like(U)
    for q, c in enumerate(cols):
        if t[q] < 10 ** 6 and t[q] > env[q]: dip[env[q]:t[q], c] = True
    dr = dip & (lit[..., 0] > 1.3 * lit[..., 1]) & (lum < 110)
    print("  (3) dips from above into the row's band: %d px, by part: %s; dark red among them (R over 1.3 G, Lum under 110): %d, by part: %s" % (dip.sum(), by(k, dip), dr.sum(), by(k, dr)))
    l2, n2 = ndi.label(dr, structure=np.ones((3, 3)))
    if n2:
        sz = ndi.sum(dr, l2, range(1, n2 + 1))
        for j in np.argsort(-sz)[:3]:
            yy, xx = np.nonzero(l2 == j + 1); print("      dark red patch: %d px, x %d to %d (%.2f to %.2f of the row's width), y %d to %d, up to %d px tall; by part: %s; lit median R, G, B %s" % (sz[j], xx.min(), xx.max(), (xx.min() - x0) / W, (xx.max() + 1 - x0) / W, yy.min(), yy.max(), (l2 == j + 1).sum(0).max(), by(k, l2 == j + 1), np.median(lit[l2 == j + 1], 0).astype(int).tolist()))
