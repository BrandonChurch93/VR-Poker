#!/usr/bin/env python3
"""SCRATCH sim_fine.py <pose.json> <rings.npz> <turnFrom> <turnTo> <mm now> <x0> <x1> <y0> <y1> <mm...>: as sim_back.py, but each px of the box is read at 8 x 8 points (the middles of its cells):
per px, how many of the 64 points have the piece or the teeth nearest (triangles that face the eye; skin front before them hides them). A print, no bar, judges no look."""
import sys, json, base64, numpy as np
J = json.load(open(sys.argv[1])); R = np.load(sys.argv[2]); t0, t1, now = float(sys.argv[3]), float(sys.argv[4]), float(sys.argv[5]); bx0, bx1, by0, by1 = [int(v) for v in sys.argv[6:10]]; vals = [float(v) for v in sys.argv[10:]]
eye, aim, fov, W, H = np.array(J['eye'], float), np.array(J['aim'], float), J['fov'], J['W'], J['H']
f = aim - eye; f /= np.linalg.norm(f); r = np.cross(f, [0, 1, 0]); r /= np.linalg.norm(r); u = np.cross(r, f); t = np.tan(np.radians(fov) / 2)
dec = lambda b, ty: np.frombuffer(base64.b64decode(b), ty); G = 8
heads = [m for m in J['meshes'] if m.get('part')]
def has_piece(m):
    p = dec(m['part'], np.float32).round().astype(int); I = dec(m['index'], np.uint32).reshape(-1, 3); return int((p[I] != 0).all(1).sum())
head = max(heads, key=has_piece); part = dec(head['part'], np.float32).round().astype(int)
P0 = dec(head['world'], np.float32).reshape(-1, 3).astype(float).copy(); nloop = len(R['loop_turn']); first = len(part) - nloop
lt = np.asarray(R['loop_turn'], float); sel = np.nonzero((lt >= t0 - 1e-6) & (lt <= t1 + 1e-6))[0]; partner = np.load('/tmp/g1/partner.npy')
back = (P0[first + sel] - P0[partner[sel]]).mean(0); bdir = back / np.linalg.norm(back) if np.linalg.norm(back) > 0 else back
gx, gy = np.meshgrid(bx0 + (np.arange((bx1 - bx0 + 1) * G) + .5) / G, by0 + (np.arange((by1 - by0 + 1) * G) + .5) / G)
def read(P):
    INF = 1e9; zb = {k: np.full(gx.shape, INF) for k in (0, 1, 2)}; wh = np.full(gx.shape, -1); sign = None
    for m in [head] + [m for m in J['meshes'] if m['name'] in ('teeth_upper', 'teeth_lower')]:
        Q = P if m is head else dec(m['world'], np.float32).reshape(-1, 3).astype(float); I = dec(m['index'], np.uint32).reshape(-1, 3).astype(int)
        d = Q - eye; z = d @ f; q = np.stack([W / 2 + (d @ r) / z / t * (H / 2), H / 2 - (d @ u) / z / t * (H / 2)], 1)
        A, B, C = q[I[:, 0]], q[I[:, 1]], q[I[:, 2]]; area = (B[:, 0] - A[:, 0]) * (C[:, 1] - A[:, 1]) - (B[:, 1] - A[:, 1]) * (C[:, 0] - A[:, 0])
        if m is head:
            pt = part[I]; skin = (pt == 0).all(1); piece = (pt != 0).all(1)
            near = skin & (np.abs(A - np.array([W / 2, H / 2 + 40])).max(1) < 60); sign = 1 if (area[near] > 0).sum() > (area[near] < 0).sum() else -1
            kind = np.where(skin, 2, np.where(piece, 0, -1)); pmax = pt.max(1)
        else: kind = np.full(len(I), 1); pmax = np.full(len(I), 1 if m['name'] == 'teeth_upper' else 2)
        lo = np.minimum(np.minimum(A, B), C); hi = np.maximum(np.maximum(A, B), C)
        ok = (area * sign > 1e-12) & (kind >= 0) & (hi[:, 0] >= bx0) & (lo[:, 0] <= bx1 + 1) & (hi[:, 1] >= by0) & (lo[:, 1] <= by1 + 1)
        for k in np.nonzero(ok)[0]:
            a, b, c = A[k], B[k], C[k]
            w0 = ((b[0] - gx) * (c[1] - gy) - (b[1] - gy) * (c[0] - gx)) / area[k]; w1 = ((c[0] - gx) * (a[1] - gy) - (c[1] - gy) * (a[0] - gx)) / area[k]; w2 = 1 - w0 - w1
            inside = (w0 >= 0) & (w1 >= 0) & (w2 >= 0)
            if not inside.any(): continue
            zz = 1 / (w0 / z[I[k, 0]] + w1 / z[I[k, 1]] + w2 / z[I[k, 2]]); kk = int(kind[k])
            better = inside & (zz < zb[kk]); zb[kk] = np.where(better, zz, zb[kk])
            if kk != 2: bb = better & (zz <= np.minimum(zb[0], zb[1])); wh = np.where(bb, pmax[k], wh)
    zp = np.minimum(zb[0], zb[1]); shows = (zp < zb[2]) & (zp < INF)
    return shows, np.where(shows, wh, -1)
for v in vals:
    P = P0.copy(); P[first + sel] += bdir * (v - now) * 0.001; shows, wh = read(P)
    print(f"{v} mm back: points of 64 per px where the piece or teeth stand nearest (x {bx0} to {bx1} across; . is 0); beside each row the parts seen (1 upper teeth, 2 lower teeth, 3 tongue, 4 gums, 5 hollow)")
    for y in range(by0, by1 + 1):
        row = []; 
        for x in range(bx0, bx1 + 1): n = int(shows[(y - by0) * G:(y - by0 + 1) * G, (x - bx0) * G:(x - bx0 + 1) * G].sum()); row.append(f"{n:2d}" if n else " .")
        seg = wh[(y - by0) * G:(y - by0 + 1) * G]; ps = {int(k): int(c) for k, c in zip(*np.unique(seg[seg >= 0], return_counts=True))}
        print(f"  y {y}: " + " ".join(row) + f"   {ps}")
