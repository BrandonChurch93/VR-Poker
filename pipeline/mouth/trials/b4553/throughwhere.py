#!/usr/bin/env python3
"""throughwhere.py <glb> <face json> [label]: for the points through.py counts through (lower teeth not pushed) in one face: where each stands and behind what.
No draw. through.py's own rule and rays (a hard point of part 1, 2 or 3 from which the straight ray along +z and one of its two tilted rays cross the soft surface,
skin 0 or lining 5, an odd number of times). Printed for each such point: its row, part and place in the face; along the straight ray every soft triangle it
crosses ahead (how far ahead, the triangle's part by its first corner, the parts of its three corners); the nearest soft point to it and how far; how far the
point stands from its rest place and which shapes of the face carry it (each shape's weight times its delta at that row, the largest four); and the least
move along z, back, that would leave no crossing ahead (the farthest crossing's distance)."""
import sys, json, numpy as np
from scipy.spatial import cKDTree
sys.path.insert(0, 'pipeline/mouth'); import glbio
g, b = glbio.load(sys.argv[1]); d = glbio.read_draw(g, b, 'head'); A = d['attrs']; R = A['POSITION'].astype(float).copy(); F = d['idx']; P = R.copy()
part = np.round(A['_PART'][:, 0]).astype(int); face = json.loads(sys.argv[2]); lab = sys.argv[3] if len(sys.argv) > 3 else sys.argv[1]
for k, v in face.items(): P += v * d['targets'][d['names'].index(k)]
soft = F[np.isin(part[F[:, 0]], (0, 5))]; hard = np.nonzero(np.isin(part, (1, 2, 3)))[0]
_, first = np.unique(np.c_[part[hard], P[hard]], axis=0, return_index=True); hard = hard[np.sort(first)]
def cross(i, dx, dy):
    S = np.c_[P[:, 0] - dx * P[:, 2], P[:, 1] - dy * P[:, 2]]; a, b_, c = S[soft[:, 0]], S[soft[:, 1]], S[soft[:, 2]]
    area = (b_[:, 0] - a[:, 0]) * (c[:, 1] - a[:, 1]) - (c[:, 0] - a[:, 0]) * (b_[:, 1] - a[:, 1]); ok = area != 0; p = S[i]
    w0 = ((b_[:, 0] - p[0]) * (c[:, 1] - p[1]) - (c[:, 0] - p[0]) * (b_[:, 1] - p[1])) / np.where(ok, area, 1)
    w1 = ((c[:, 0] - p[0]) * (a[:, 1] - p[1]) - (a[:, 0] - p[0]) * (c[:, 1] - p[1])) / np.where(ok, area, 1); w2 = 1 - w0 - w1
    m = np.nonzero(ok & (w0 >= 0) & (w1 >= 0) & (w2 >= 0))[0]; z = w0[m] * P[soft[m, 0], 2] + w1[m] * P[soft[m, 1], 2] + w2[m] * P[soft[m, 2], 2]; h = z > P[i, 2]
    return m[h], (z[h] - P[i, 2]) * 1000
tree = cKDTree(P[np.unique(soft)]); su = np.unique(soft); n = 0
print("%s, face %s: hard points %d" % (lab, json.dumps(face)[:160], len(hard)))
for i in hard:
    s = 1 if P[i, 0] >= 0 else -1; t0, z0 = cross(i, 0, 0)
    if len(t0) % 2 == 0: continue
    t1, _ = cross(i, 0.05 * s, 0.07); t2, _ = cross(i, -0.05 * s, -0.07)
    if len(t1) % 2 + len(t2) % 2 < 1: continue
    n += 1; dist, j = tree.query(P[i]); mv = (P[i] - R[i]) * 1000
    car = sorted(((float(np.linalg.norm(v * d['targets'][d['names'].index(k)][i])) * 1000, k, (v * d['targets'][d['names'].index(k)][i] * 1000).round(2).tolist()) for k, v in face.items()), reverse=True)[:4]
    print("  row %d, part %d, at x %.2f, y %.2f, z %.2f mm (rest %.2f, %.2f, %.2f; moved %.2f mm in this face)" % (i, part[i], *(P[i] * 1000), *(R[i] * 1000), np.linalg.norm(mv)))
    for tt, zz in sorted(zip(t0, z0), key=lambda q: q[1]):
        tri = soft[tt]; print("     crosses ahead at %.2f mm: a triangle of part %d (corners' parts %s), corners' rows %s, its middle at %s mm" % (zz, part[tri[0]], part[tri].tolist(), tri.tolist(), (P[tri].mean(0) * 1000).round(1).tolist()))
    print("     tilted rays: %d and %d crossings; the nearest soft point: row %d of part %d, %.2f mm off; back along z by more than %.2f mm leaves the straight ray no crossing" % (len(t1), len(t2), su[j], part[su[j]], dist * 1000, z0.max()))
    print("     carried by: " + "; ".join("%s %.2f mm %s" % (k, l, v) for l, k, v in car))
print("  counted through: %d" % n)
