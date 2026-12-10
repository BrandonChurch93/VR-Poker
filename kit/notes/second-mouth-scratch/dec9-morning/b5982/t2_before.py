#!/usr/bin/env python3
"""SCRATCH t2_before.py <glbio dir> <row> <label=glb> <label=glb> -- <pose=shapes.json>...: beside the first reading of sheet m519, by files alone,
no build, no draw, nothing written. The rough part moves ONE point of the head's draw (row 6714, 4.0 mm; b5965 true.out). The question: in a
pose, do the triangles that hold that point stand BEFORE the skin, seen from his front (down the head's own z; the seat's eye stands near it
but is not laid here: no camera)? Each such triangle that faces the front (the head's material is one-sided) is read at 66 places inside
it; a place is "before the skin" when no skin triangle (_PART 0) covers it in x, y with a greater z. Printed: the moved point's place in the
pose, and the area in mm2 of those triangles' front that no skin covers, with how far before the nearest skin behind it stands (mm).
Head-file mm."""
import json, sys, numpy as np
sys.path.insert(0, sys.argv[1]); import glbio
row = int(sys.argv[2]); k = sys.argv.index('--'); files = sys.argv[3:k]; poses = sys.argv[k + 1:]
bc = np.array([(i + 0.33, j + 0.33) for i in range(11) for j in range(11 - i)]) / 11.0; bc = np.c_[1 - bc.sum(1), bc]
def cover(Q, tri):   # for each place of Q: the greatest z of the triangles tri (n,3,3) over it in x, y; -inf where none
    best = np.full(len(Q), -np.inf); a, b, c = tri[:, 0], tri[:, 1], tri[:, 2]
    d = (b[:, 1] - c[:, 1]) * (a[:, 0] - c[:, 0]) + (c[:, 0] - b[:, 0]) * (a[:, 1] - c[:, 1]); ok = np.abs(d) > 1e-12
    for i, q in enumerate(Q):
        l1 = ((b[:, 1] - c[:, 1]) * (q[0] - c[:, 0]) + (c[:, 0] - b[:, 0]) * (q[1] - c[:, 1])) / np.where(ok, d, 1); l2 = ((c[:, 1] - a[:, 1]) * (q[0] - c[:, 0]) + (a[:, 0] - c[:, 0]) * (q[1] - c[:, 1])) / np.where(ok, d, 1); l3 = 1 - l1 - l2
        m = ok & (l1 >= 0) & (l2 >= 0) & (l3 >= 0)
        if m.any(): best[i] = (l1[m] * a[m, 2] + l2[m] * b[m, 2] + l3[m] * c[m, 2]).max()
    return best
for pz in poses:
    pn, pp = pz.split('=', 1); S = json.load(open(pp)); S = S.get('shapes', S)
    for kv in files:
        lab, p = kv.split('=', 1); g, b = glbio.load(p); D = glbio.read_draw(g, b, 'head'); A = D['attrs']; P = A['POSITION'].astype(float).copy()
        for n, w in S.items():
            if n in D['names'] and w: P += w * D['targets'][D['names'].index(n)].reshape(-1, 3)
        P *= 1000; part = np.round(A['_PART'].reshape(len(P), -1)[:, 0]).astype(int); T = D['idx'].reshape(-1, 3)
        mine = T[(T == row).any(axis=1)]; skinT = T[(part[T] == 0).all(axis=1)]; c = P[row]
        near = skinT[(np.abs(P[skinT][:, :, 0] - c[0]).min(axis=1) < 12) & (np.abs(P[skinT][:, :, 1] - c[1]).min(axis=1) < 12)]; tri = P[near]
        area = 0.0; front = 0; deep = []; tot = 0.0
        for t in mine:
            v = P[t]; nrm = np.cross(v[1] - v[0], v[2] - v[0]); ar = 0.5 * abs(nrm[2])
            if nrm[2] <= 0: continue
            front += 1; tot += ar; Q = bc @ v; z = cover(Q, tri); out = Q[:, 2] > z; area += ar * out.mean(); deep += list((Q[:, 2] - z)[out & np.isfinite(z)])
        print('%s, %s: row %d at x %.2f y %.2f z %.2f (part %d); its triangles %d, facing the front %d (%.2f mm2 seen from the front); before the skin %.2f mm2%s' % (pn, lab, row, c[0], c[1], c[2], part[row], len(mine), front, tot, area, (', by %.2f mm at the most over the skin behind' % max(deep)) if deep else ''))
