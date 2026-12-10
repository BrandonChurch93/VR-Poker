#!/usr/bin/env python3
"""band_each_shape.py: line 15 of the head's NOT MET list: the band under the lower lip's line (row A's band and sides, read as
rough_fold_point.py reads them, points of one place taken as one), each of the file's shapes ALONE at weight 1: sides over 90 degrees
and the greatest. A sum by files; writes nothing.   python3 -B band_each_shape.py <glb> [<glb> ...]"""
import sys, numpy as np
sys.dont_write_bytecode = True; sys.path.insert(0, '/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo')
import at_still as A, lip_teeth_row as LT
unit = lambda v: v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-12)
for src in sys.argv[1:]:
    g = LT.load(src); P, T, tri, part = g["P"], g["T"], g["tri"], g["part"]; pt = A.parts(g); grp = pt["grp"]; lo = np.nonzero(pt["loLine"])[0]; inb = np.zeros(len(P), bool)
    for i in np.nonzero((part == 0) & ~pt["sb"] & ~pt["line"] & (np.abs(P[:, 0]) <= 0.030) & (P[:, 2] > 0.02))[0]:
        m = np.abs(P[lo, 0] - P[i, 0]) < 0.003; t = (P[lo[m], 1].min() if m.any() else P[lo[np.abs(P[lo, 0] - P[i, 0]).argmin()], 1]) - P[i, 1]; inb[i] = 0 <= t < 0.010
    ed = {}
    for k in np.nonzero(inb[tri].all(1))[0]:
        G = grp[tri[k]]
        for i, j in ((0, 1), (1, 2), (2, 0)): ed.setdefault((min(G[i], G[j]), max(G[i], G[j])), []).append(int(k))
    prs = np.array([v for v in ed.values() if len(v) == 2])
    def ang(X): f = unit(np.cross(X[tri[:, 1]] - X[tri[:, 0]], X[tri[:, 2]] - X[tri[:, 0]])); return np.degrees(np.arccos(np.clip((f[prs[:, 0]] * f[prs[:, 1]]).sum(1), -1, 1)))
    a0 = ang(P); rows = []
    for name in sorted(T):
        a = ang(P + T[name]); w = int(a.argmax()); rows.append((float(a[w]), name, int((a > 90).sum()), prs[w]))
    rows.sort(reverse=True, key=lambda r: r[0]); over = [r for r in rows if r[2]]
    print("%s: the band %d points, %d sides; at rest the greatest %.1f; of %d shapes each alone at 1: with a side over 90 degrees %d%s; the next four under 90: %s" % (src.split("/tmp/vh/")[-1], int(inb.sum()), len(prs), a0.max(), len(rows), len(over), "".join("; %s %.1f (%d side%s, between triangles %d and %d)" % (r[1], r[0], r[2], "" if r[2] == 1 else "s", *r[3]) for r in over), "; ".join("%s %.1f" % (r[1], r[0]) for r in [r for r in rows if not r[2]][:4])))
