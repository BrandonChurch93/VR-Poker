#!/usr/bin/env python3
"""shellat3.py <trace json of the probe's own draw (trace30.mjs on bake.py --probe's file)> <its png> <first piece row> [n px]: the
shell and the head as the page drew them (both from the page's own scene: the head's points in `xy`, the shell's in other.probe.xy),
compared at the px drawn green: in each such px, at 12 x 12 places, which stands nearest: a front face of the head, or the shell,
and by how much depth. Prints the count of green px where the shell stands before the head at one place or more, and the worst."""
import sys, json, numpy as np
from PIL import Image
T = json.load(open(sys.argv[1])); first = int(sys.argv[3]); lim = int(sys.argv[4]) if len(sys.argv) > 4 else 10 ** 9
a = np.array(Image.open(sys.argv[2]).convert('RGB')).astype(int); g = (a[..., 1] >= 70) & (a[..., 1] >= a[..., 0] + 35) & (a[..., 1] >= a[..., 2] + 35)
H = np.array(T['xy']).reshape(-1, 6)[:, :3]; F = np.array(T['index']).reshape(-1, 3)
pr = T['other']['probe']; w = len(pr['xy']) // (max(pr['index']) + 1); Q = np.array(pr['xy']).reshape(-1, w)[:, :3]; Fq = np.array(pr['index']).reshape(-1, 3)
print('head %d points %d rows; shell %d points (%d numbers a point) %d small triangles; the shell\'s side %s, depth test %s; green px %d' % (len(H), len(F), len(Q), w, len(Fq), pr.get('side'), pr.get('depthTest'), int(g.sum())))
def pre(V, Fx):
    A, B, C = V[Fx[:, 0]], V[Fx[:, 1]], V[Fx[:, 2]]; d = (B[:, 0] - A[:, 0]) * (C[:, 1] - A[:, 1]) - (B[:, 1] - A[:, 1]) * (C[:, 0] - A[:, 0])
    return A, B, C, d, np.minimum(np.minimum(A[:, 0], B[:, 0]), C[:, 0]), np.maximum(np.maximum(A[:, 0], B[:, 0]), C[:, 0]), np.minimum(np.minimum(A[:, 1], B[:, 1]), C[:, 1]), np.maximum(np.maximum(A[:, 1], B[:, 1]), C[:, 1])
PH, PQ = pre(H, F), pre(Q, Fq)
def at(p, P, cand):
    A, B, C, d = P[0][cand], P[1][cand], P[2][cand], P[3][cand]
    with np.errstate(divide='ignore', invalid='ignore'):
        w1 = ((p[0] - A[:, 0]) * (C[:, 1] - A[:, 1]) - (p[1] - A[:, 1]) * (C[:, 0] - A[:, 0])) / d; w2 = ((B[:, 0] - A[:, 0]) * (p[1] - A[:, 1]) - (B[:, 1] - A[:, 1]) * (p[0] - A[:, 0])) / d
    w0 = 1 - w1 - w2; ins = (w0 >= 0) & (w1 >= 0) & (w2 >= 0) & (np.abs(d) > 1e-12)
    return [(int(cand[i]), float(w0[i] * A[i, 2] + w1[i] * B[i, 2] + w2[i] * C[i, 2]), float(d[i])) for i in np.nonzero(ins)[0]]
ys, xs = np.nonzero(g); n_before = 0; n_nohead = 0; worst = None; fr = {}
for y, x in list(zip(ys, xs))[:lim]:
    ch = np.nonzero((PH[4] <= x + 1) & (PH[5] >= x) & (PH[6] <= y + 1) & (PH[7] >= y))[0]; cq = np.nonzero((PQ[4] <= x + 1) & (PQ[5] >= x) & (PQ[6] <= y + 1) & (PQ[7] >= y))[0]
    b = 0; nh = 0
    for iy in range(12):
        for ix in range(12):
            p = (x + (ix + 0.5) / 12, y + (iy + 0.5) / 12); hh = sorted(at(p, PH, ch), key=lambda t: t[1]); ss = sorted(at(p, PQ, cq), key=lambda t: t[1])
            if not ss: continue
            for sgn in (-1, 1):
                hf = [h for h in hh if h[2] * sgn > 0]
                fr.setdefault(sgn, [0, 0, 0])
                if not hf: fr[sgn][1] += 1
                elif ss[0][1] < hf[0][1]: fr[sgn][0] += 1
                else: fr[sgn][2] += 1
            if not hh: nh += 1
            elif ss[0][1] < hh[0][1]:
                b += 1; gap = hh[0][1] - ss[0][1]
                if worst is None or gap > worst[0]: worst = (gap, (int(x), int(y)), hh[0][0], 'piece' if hh[0][0] >= first else 'skin', ss[0][0])
    n_before += b > 0; n_nohead += nh > 0
print('green px where the shell stands before every triangle of the head (either side) at one place or more: %d of %d; with no triangle of the head under the shell at a place: %d; worst (depth, px, head row, kind, shell small): %s' % (n_before, min(len(ys), lim), n_nohead, worst))
for sgn, (bf, no, beh) in fr.items(): print('counting only the head\'s triangles whose picture turns %s: places with the shell before %d, with no such triangle %d, with the shell behind %d' % ('one way (area under 0)' if sgn < 0 else 'the other way (area over 0)', bf, no, beh))
