#!/usr/bin/env python3
"""vdotwho.py <vince-head.rough.glb> x,y [x,y ...]: B3571 (5), which triangle of the piece stands behind each dot of the far frame. vsliver.py's pose and
eye (the frame's facts STATED by Vince's head's builder: seed 2, tick 3,998, night.open; the head's world matrix and the shapes not 0), drawn by this file,
not by the page: in each px named, an 8 by 8 grid of points; at each, the nearest triangle whose front faces the eye (the page's material is one-sided).
Printed for each px: how many of the 64 points fall on skin, on each part of the piece, on nothing; and each triangle of the piece that wins a point, with
its part, its longest edge at rest (the file's units x 1000) and how far it stands behind the nearest skin of either side at that point."""
import sys, numpy as np
src = open('/tmp/mi/vsliver.py').read().rsplit('\nmain()', 1)[0].split('\ndef main():')[0]; argv = sys.argv; sys.argv = argv[:2]; exec(src)
P, part, F, miss = read(argv[1]); print(f"{argv[1]}: {len(P)} points, {len(F)} triangles; shapes named that the file lacks: {miss}")
P0 = P  # posed by the shapes; the rest length is read off the posed points (the shapes move them little)
Pw = (M @ np.c_[P, np.ones(len(P))].T).T[:, :3]
f = AIM - EYE; f /= np.linalg.norm(f); r = np.cross(f, [0, 1, 0]); r /= np.linalg.norm(r); u = np.cross(r, f)
V = np.c_[(Pw - EYE) @ r, (Pw - EYE) @ u, (Pw - EYE) @ f]; k = 1 / np.tan(np.radians(FOV / 2)); S = np.c_[(V[:, 0] * k / (W / H) / V[:, 2] + 1) / 2 * W, (1 - V[:, 1] * k / V[:, 2]) / 2 * H]; depth = V[:, 2]
A, B, C = S[F[:, 0]], S[F[:, 1]], S[F[:, 2]]; area = 0.5 * ((B[:, 0] - A[:, 0]) * (C[:, 1] - A[:, 1]) - (C[:, 0] - A[:, 0]) * (B[:, 1] - A[:, 1])); front = area < 0
lo = np.minimum(np.minimum(A, B), C); hi = np.maximum(np.maximum(A, B), C); tp = part[F].max(1)
edge = np.stack([np.linalg.norm(P0[F[:, j]] - P0[F[:, (j + 1) % 3]], axis=1) for j in range(3)], 1).max(1) * 1000
NAME = {0: 'skin', 1: 'upper row', 2: 'lower row', 3: 'tongue', 4: 'gum', 5: 'hollow', 6: 'part 6', 7: 'part 7'}
for a in argv[2:]:
    x, y = [int(v) for v in a.split(',')]; g = (np.arange(8) + 0.5) / 8; gx, gy = np.meshgrid(x + g, y + g); cand = np.nonzero((hi[:, 0] > x) & (lo[:, 0] < x + 1) & (hi[:, 1] > y) & (lo[:, 1] < y + 1))[0]
    zf = np.full(gx.shape, 1e9); tf = np.full(gx.shape, -1); zs = np.full(gx.shape, 1e9)
    for t in cand:
        p, q, s = S[F[t]]; d = (q[1] - s[1]) * (p[0] - s[0]) + (s[0] - q[0]) * (p[1] - s[1])
        if abs(d) < 1e-12: continue
        w0 = ((q[1] - s[1]) * (gx - s[0]) + (s[0] - q[0]) * (gy - s[1])) / d; w1 = ((s[1] - p[1]) * (gx - s[0]) + (p[0] - s[0]) * (gy - s[1])) / d; w2 = 1 - w0 - w1; ins = (w0 >= 0) & (w1 >= 0) & (w2 >= 0)
        if not ins.any(): continue
        z = 1 / np.where(ins, w0 / depth[F[t, 0]] + w1 / depth[F[t, 1]] + w2 / depth[F[t, 2]], 1)
        if tp[t] == 0: win = ins & (z < zs); zs[win] = z[win]
        if front[t]: win = ins & (z < zf); zf[win] = z[win]; tf[win] = t
    near = {}
    for t in cand:  # the piece's triangles facing the eye that cover a point of the px, whatever stands before them: how far behind the nearest skin facing the eye
        if tp[t] == 0 or not front[t]: continue
        p, q, s = S[F[t]]; d = (q[1] - s[1]) * (p[0] - s[0]) + (s[0] - q[0]) * (p[1] - s[1])
        if abs(d) < 1e-12: continue
        w0 = ((q[1] - s[1]) * (gx - s[0]) + (s[0] - q[0]) * (gy - s[1])) / d; w1 = ((s[1] - p[1]) * (gx - s[0]) + (p[0] - s[0]) * (gy - s[1])) / d; w2 = 1 - w0 - w1; ins = (w0 >= 0) & (w1 >= 0) & (w2 >= 0)
        if not ins.any(): continue
        z = 1 / np.where(ins, w0 / depth[F[t, 0]] + w1 / depth[F[t, 1]] + w2 / depth[F[t, 2]], 1); near[t] = (int(ins.sum()), float(((z - zf)[ins]).min() * 1000), float(((z - zf)[ins]).max() * 1000))
    for t, (n, g0, g1) in sorted(near.items(), key=lambda kv: kv[1][1])[:4]: print(f"   covers {n} points: triangle {t} ({NAME[int(tp[t])]}; longest edge {edge[t]:.1f}; points {F[t].tolist()}), {g0:.2f} to {g1:.2f} mm behind the nearest front-facing thing")
    kinds = {}
    for t in tf.ravel(): kinds[NAME[int(tp[t])] if t >= 0 else 'nothing'] = kinds.get(NAME[int(tp[t])] if t >= 0 else 'nothing', 0) + 1
    print(f"px {x},{y}: of 64 points " + ', '.join(f"{k} {v}" for k, v in sorted(kinds.items(), key=lambda kv: -kv[1])))
    for t in sorted(set(tf.ravel().tolist())):
        if t < 0 or tp[t] == 0: continue
        m = tf == t; gap = (zf[m] - zs[m]) * 1000; nos = int((zs[m] > 1e8).sum())
        print(f"   triangle {t} ({NAME[int(tp[t])]}; longest edge {edge[t]:.1f}): {int(m.sum())} points; behind the nearest skin of either side by {np.nanmin(np.where(zs[m] > 1e8, np.nan, gap)) if nos < m.sum() else float('nan'):.2f} to {np.nanmax(np.where(zs[m] > 1e8, np.nan, gap)) if nos < m.sum() else float('nan'):.2f} mm; points with no skin at all on their line {nos}")
