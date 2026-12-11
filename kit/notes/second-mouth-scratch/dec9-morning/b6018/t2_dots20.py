#!/usr/bin/env python3
"""SCRATCH t2_dots20.py <glbio dir> <rough glb> <records' file glb> <far_keep dir> <farlog.py print> <dots2.out>
Line 4: 661,384 at tick 71, its sample .625 .125: how far each near triangle of the skin's front stands from covering it, on the source's grid and unrounded. Words first: b6018/dots20.words.txt. No bar. Nothing is written."""
import sys, io, json, contextlib, numpy as np
src = open('/tmp/l30/t2_dots5.py').read(); src = src[src.index('import sys, io, json'):src.index("names = {2: 'skin'")]
ns = {'__name__': 'dots16'}; buf = io.StringIO()
with contextlib.redirect_stdout(buf): exec(compile(src, 't2_dots5.py', 'exec'), ns)
P0, T, kind, FAR, part, dP = (ns[k] for k in ('P0', 'T', 'kind', 'FAR', 'part', 'dP'))
s13 = open('/tmp/l30/t2_dots13.py').read(); exec(s13[s13.index('def cover('):s13.index('def points_to(')], globals())

tick, x, y = 71, 661, 384
grid = lambda v: (int(np.rint(16 * v[0] - 8)) + 8, 11520 - (int(np.rint(16 * (720 - v[1]) - 8)) + 8))
F = FAR[tick]; S = F['px'](F['W'] + dP @ F['M'].T)
def inside(a, b, c, sx, sy):
    """the least of the three signed distances from the point to the edges, in the corners' own units; above 0 inside, under 0 outside by that much"""
    ar = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])
    if ar == 0: return None
    sg = 1 if ar > 0 else -1; out = []
    for p, q in ((a, b), (b, c), (c, a)):
        ln = float(np.hypot(q[0] - p[0], q[1] - p[1]))
        if ln == 0: return None
        out.append(sg * ((q[0] - p[0]) * (sy - p[1]) - (q[1] - p[1]) * (sx - p[0])) / ln)
    return min(out)
A, B, C = S[T[:, 0]], S[T[:, 1]], S[T[:, 2]]; lo = np.minimum(np.minimum(A, B), C)[:, :2]; hi = np.maximum(np.maximum(A, B), C)[:, :2]
near = np.flatnonzero((lo[:, 0] <= x + 3) & (hi[:, 0] >= x - 2) & (lo[:, 1] <= y + 3) & (hi[:, 1] >= y - 2))
for cx, cy in [(2, 0), (1, 3), (3, 2), (0, 1)]:
    Sx, Sy = 16 * x + 4 * cx + 2, 16 * y + 4 * cy + 2; fx, fy = Sx / 16.0, Sy / 16.0; rows = []
    for k in near:
        aI, bI, cI = grid(A[k]), grid(B[k]), grid(C[k]); ar = (bI[0] - aI[0]) * (cI[1] - aI[1]) - (bI[1] - aI[1]) * (cI[0] - aI[0])
        if ar == 0: continue
        front = ar * F['sign'] > 0
        dg = inside(aI, bI, cI, Sx, Sy); du = inside(A[k][:2], B[k][:2], C[k][:2], fx, fy)
        if dg is None or du is None: continue
        cov = bool(cover(aI, bI, cI, np.array([Sx], dtype=np.int64), np.array([Sy], dtype=np.int64), True)[0])
        w3 = (A[k, 2], B[k, 2], C[k, 2]); rows.append((dg / 16.0, du, int(k), int(kind[k]), front, cov, 1000.0 / plane(aI, bI, cI, w3, Sx, Sy) if dg > -32 else float('nan'), ' '.join(str(int(part[q])) for q in T[k])))
    rows.sort(key=lambda r: -r[0])
    print('tick %d, px %d,%d, sample %.3f %.3f (y turned over): the 8 triangles of the head nearest to covering it' % (tick, x, y, (cx + .5) / 4, (cy + .5) / 4))
    for r in rows[:8]:
        print('   head %5d (part %s; %s; %s): inside by %+.4f px on the grid, %+.4f px unrounded; the rule covers it: %s; its plane there stands %.1f mm from the eye' % (r[2], r[7], {2: 'all skin', 0: 'no skin', -1: 'mixed'}[r[3]], 'front' if r[4] else 'back', r[0], r[1], 'yes' if r[5] else 'no', r[6]))
