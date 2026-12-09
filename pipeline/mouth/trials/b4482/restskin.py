#!/usr/bin/env python3
"""restskin.py <pair x head.glb> <label=fitted head.glb> ...: the lead's B4500 (2): "the fit leaves every skin, hair and brow point at rest where pair x holds it
(to 0.01 mm)". No draw. Read from each file's draw "head" at rest: in the fitted file every point that is not of the mouth's piece (_PART 0, and any part over 5);
for each, the distance to the nearest point of pair x (all of pair x's points, k-d tree). Printed: how many stand farther than 0.01 mm, the farthest, their box,
and their rows; and the same the other way (points of pair x's parts 0 and over 5 with no point of the fitted file within 0.01 mm = points the fit took out or
moved). The head's builder's row is his own; this is my count of the same thing."""
import sys, numpy as np
from scipy.spatial import cKDTree
sys.path.insert(0, 'pipeline/mouth'); import glbio
def rd(p):
    g, b = glbio.load(p); d = glbio.read_draw(g, b, 'head'); return d['attrs']['POSITION'].astype(float) * 1000.0, np.round(d['attrs']['_PART'][:, 0]).astype(int)
X, xp = rd(sys.argv[1]); tx = cKDTree(X); print("pair x %s: %d points; parts 0 and over 5: %d" % (sys.argv[1], len(X), ((xp == 0) | (xp > 5)).sum()))
for a in sys.argv[2:]:
    lab, p = a.split('=', 1); P, pp = rd(p); m = (pp == 0) | (pp > 5); dist, _ = tx.query(P[m]); far = dist > 0.01; rows = np.nonzero(m)[0][far]
    print("%s: %d points; not of the piece (parts 0 and over 5): %d; farther than 0.01 mm from every point of pair x: %d" % (lab, len(P), m.sum(), far.sum()) + ("; 0.01 mm: MET" if not far.any() else "; farthest %.3f mm, median %.3f; box x %.1f to %.1f, y %.1f to %.1f, z %.1f to %.1f; rows %s; NOT MET" % (dist[far].max(), np.median(dist[far]), *np.stack([P[rows].min(0), P[rows].max(0)], 1).ravel(), rows.tolist()[:40])))
    tp = cKDTree(P[m]); mx = (xp == 0) | (xp > 5); d2, _ = tp.query(X[mx]); gone = d2 > 0.01
    print("   the other way: points of pair x (parts 0 and over 5) with no such point of the fitted file within 0.01 mm: %d of %d%s" % (gone.sum(), mx.sum(), "" if not gone.any() else "; box x %.1f to %.1f, y %.1f to %.1f, z %.1f to %.1f" % tuple(np.stack([X[mx][gone].min(0), X[mx][gone].max(0)], 1).ravel())))
