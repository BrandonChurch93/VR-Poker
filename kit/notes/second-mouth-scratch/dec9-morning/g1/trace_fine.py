#!/usr/bin/env python3
"""SCRATCH trace_fine.py <pose.json> x,y ...: per named px, at 8 x 8 points, which triangle that faces the eye stands nearest (skin, piece or teeth), counted by triangle. A print, no bar."""
import sys, json, base64, numpy as np
from collections import Counter
J = json.load(open(sys.argv[1])); eye, aim, fov, W, H = np.array(J['eye'], float), np.array(J['aim'], float), J['fov'], J['W'], J['H']
f = aim - eye; f /= np.linalg.norm(f); r = np.cross(f, [0, 1, 0]); r /= np.linalg.norm(r); u = np.cross(r, f); t = np.tan(np.radians(fov) / 2)
dec = lambda b, ty: np.frombuffer(base64.b64decode(b), ty); G = 8
heads = [m for m in J['meshes'] if m.get('part')]
def has_piece(m):
    p = dec(m['part'], np.float32).round().astype(int); I = dec(m['index'], np.uint32).reshape(-1, 3); return int((p[I] != 0).all(1).sum())
head = max(heads, key=has_piece); part = dec(head['part'], np.float32).round().astype(int)
for a in sys.argv[2:]:
    x, y = [int(v) for v in a.split(',')]; gx, gy = np.meshgrid(x + (np.arange(G) + .5) / G, y + (np.arange(G) + .5) / G)
    zb = np.full(gx.shape, 1e9); who = np.full(gx.shape, '', dtype=object); sign = None
    for m in [head] + [m for m in J['meshes'] if m['name'] in ('teeth_upper', 'teeth_lower')]:
        Q = dec(m['world'], np.float32).reshape(-1, 3).astype(float); I = dec(m['index'], np.uint32).reshape(-1, 3).astype(int)
        d = Q - eye; z = d @ f; q = np.stack([W / 2 + (d @ r) / z / t * (H / 2), H / 2 - (d @ u) / z / t * (H / 2)], 1)
        A, B, C = q[I[:, 0]], q[I[:, 1]], q[I[:, 2]]; area = (B[:, 0] - A[:, 0]) * (C[:, 1] - A[:, 1]) - (B[:, 1] - A[:, 1]) * (C[:, 0] - A[:, 0])
        if m is head:
            pt = part[I]; skin = (pt == 0).all(1); piece = (pt != 0).all(1)
            near = skin & (np.abs(A - np.array([W / 2, H / 2 + 40])).max(1) < 60); sign = 1 if (area[near] > 0).sum() > (area[near] < 0).sum() else -1
            nm = np.where(skin, 'skin', np.where(piece, 'piece', 'seam'))
        else: nm = np.full(len(I), m['name'])
        lo = np.minimum(np.minimum(A, B), C); hi = np.maximum(np.maximum(A, B), C)
        for k in np.nonzero((area * sign > 1e-12) & (hi[:, 0] >= x) & (lo[:, 0] <= x + 1) & (hi[:, 1] >= y) & (lo[:, 1] <= y + 1))[0]:
            a_, b_, c_ = A[k], B[k], C[k]
            w0 = ((b_[0] - gx) * (c_[1] - gy) - (b_[1] - gy) * (c_[0] - gx)) / area[k]; w1 = ((c_[0] - gx) * (a_[1] - gy) - (c_[1] - gy) * (a_[0] - gx)) / area[k]; w2 = 1 - w0 - w1
            ins = (w0 >= 0) & (w1 >= 0) & (w2 >= 0)
            if not ins.any(): continue
            zz = 1 / (w0 / z[I[k, 0]] + w1 / z[I[k, 1]] + w2 / z[I[k, 2]]); bt = ins & (zz < zb); zb = np.where(bt, zz, zb); who[bt] = f"{nm[k]} {k}"
    c = Counter(who.ravel().tolist()); print(f"{x},{y}: " + "; ".join(f"{k or 'none'} {n}" for k, n in c.most_common()))
