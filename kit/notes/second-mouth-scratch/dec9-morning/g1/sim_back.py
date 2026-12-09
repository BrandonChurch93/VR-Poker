#!/usr/bin/env python3
"""SCRATCH sim_back.py <pose.json> <rings.npz> <turnFrom> <turnTo> <mm now> <mm...>: a reading off a kept pose, no draw (B5102: before a trial's bars).
The piece's copies of the lip loop's points between the two turns are laid at each <mm> back in the pose (the pose holds them <mm now> back; the way "back" is taken from the pose itself:
the mean step from each moved copy's own skin point, /tmp/g1/partner.npy, to the copy). Each px is read at its middle as piece_before_skin.py reads it (triangles that face the eye; nearest of piece, teeth, skin).
Printed per value: px where the piece or teeth stand nearest; their 4-joined pieces; the px apart from the largest; the px where the piece is nearest with the skin's front behind it on the same
line within 50 mm (before the skin, both classes together). It is a reading at px middles from rounded camera numbers: it differs from the still by a px here and there. No bar, judges no look."""
import sys, json, base64, numpy as np
J = json.load(open(sys.argv[1])); R = np.load(sys.argv[2]); t0, t1, now = float(sys.argv[3]), float(sys.argv[4]), float(sys.argv[5]); vals = [float(v) for v in sys.argv[6:]]
eye, aim, fov, W, H = np.array(J['eye'], float), np.array(J['aim'], float), J['fov'], J['W'], J['H']
f = aim - eye; f /= np.linalg.norm(f); r = np.cross(f, [0, 1, 0]); r /= np.linalg.norm(r); u = np.cross(r, f); t = np.tan(np.radians(fov) / 2)
dec = lambda b, ty: np.frombuffer(base64.b64decode(b), ty)
px = np.array(J['px'], int).reshape(-1, 2); x0, y0 = px.min(0) - 12; x1, y1 = px.max(0) + 12; w, h = x1 - x0 + 1, y1 - y0 + 1
heads = [m for m in J['meshes'] if m.get('part')]
def has_piece(m):
    p = dec(m['part'], np.float32).round().astype(int); I = dec(m['index'], np.uint32).reshape(-1, 3); return int((p[I] != 0).all(1).sum())
head = max(heads, key=has_piece); part = dec(head['part'], np.float32).round().astype(int)
P0 = dec(head['world'], np.float32).reshape(-1, 3).astype(float).copy(); n_old = int(R['n_old']); nloop = len(R['loop_turn']); first = len(part) - nloop
lt = np.asarray(R['loop_turn'], float); sel = np.nonzero((lt >= t0 - 1e-6) & (lt <= t1 + 1e-6))[0]
partner = np.load('/tmp/g1/partner.npy')   # the skin point each copy lies on at rest in the joined head (no edgeBack there), by glbrest.py
steps = P0[first + sel] - P0[partner[sel]]; others = np.delete(P0[first:] - P0[partner], sel, 0)
back = steps.mean(0); L = np.linalg.norm(back)
print(f"copies between turns {t0} and {t1}: {len(sel)} (loop points {sel.tolist()}); each stands {np.round(1000 * np.linalg.norm(steps, axis=1), 2).tolist()} mm from its own skin point in the pose; the other {len(others)} copies at most {round(1000 * float(np.linalg.norm(others, axis=1).max()), 3)} mm; the mean step {round(1000 * L, 3)} mm long (the fit says {now})")
bdir = back / L
def read(P):
    INF = 1e9; zb = {k: np.full((h, w), INF) for k in ('piece', 'teeth', 'skin')}; sign = None
    for m in [head] + [m for m in J['meshes'] if m['name'] in ('teeth_upper', 'teeth_lower')]:
        Q = P if m is head else dec(m['world'], np.float32).reshape(-1, 3).astype(float); I = dec(m['index'], np.uint32).reshape(-1, 3).astype(int)
        d = Q - eye; z = d @ f; q = np.stack([W / 2 + (d @ r) / z / t * (H / 2), H / 2 - (d @ u) / z / t * (H / 2)], 1)
        A, B, C = q[I[:, 0]], q[I[:, 1]], q[I[:, 2]]; area = (B[:, 0] - A[:, 0]) * (C[:, 1] - A[:, 1]) - (B[:, 1] - A[:, 1]) * (C[:, 0] - A[:, 0])
        if m is head:
            pt = part[I]; skin = (pt == 0).all(1); piece = (pt != 0).all(1)
            near = skin & (np.abs(A - np.array([W / 2, H / 2 + 40])).max(1) < 60); sign = 1 if (area[near] > 0).sum() > (area[near] < 0).sum() else -1
            kind = np.where(skin, 2, np.where(piece, 0, -1))
        else: kind = np.full(len(I), 1)
        lo = np.floor(np.minimum(np.minimum(A, B), C)).astype(int); hi = np.ceil(np.maximum(np.maximum(A, B), C)).astype(int)
        ok = (area * sign > 1e-12) & (kind >= 0) & (hi[:, 0] >= x0) & (lo[:, 0] <= x1) & (hi[:, 1] >= y0) & (lo[:, 1] <= y1)
        for k in np.nonzero(ok)[0]:
            ax0, ay0 = max(lo[k, 0], x0), max(lo[k, 1], y0); ax1, ay1 = min(hi[k, 0], x1), min(hi[k, 1], y1)
            if ax1 < ax0 or ay1 < ay0: continue
            X, Y = np.meshgrid(np.arange(ax0, ax1 + 1) + .5, np.arange(ay0, ay1 + 1) + .5); a, b, c = A[k], B[k], C[k]
            w0 = ((b[0] - X) * (c[1] - Y) - (b[1] - Y) * (c[0] - X)) / area[k]; w1 = ((c[0] - X) * (a[1] - Y) - (c[1] - Y) * (a[0] - X)) / area[k]; w2 = 1 - w0 - w1
            inside = (w0 >= 0) & (w1 >= 0) & (w2 >= 0)
            if not inside.any(): continue
            zz = 1 / (w0 / z[I[k, 0]] + w1 / z[I[k, 1]] + w2 / z[I[k, 2]]); name = ('piece', 'teeth', 'skin')[kind[k]]
            sl = (slice(ay0 - y0, ay1 - y0 + 1), slice(ax0 - x0, ax1 - x0 + 1)); better = inside & (zz < zb[name][sl]); zb[name][sl] = np.where(better, zz, zb[name][sl])
    zp, zt, zs = zb['piece'], zb['teeth'], zb['skin']
    shows = (np.minimum(zp, zt) < zs) & (np.minimum(zp, zt) < INF)
    before = (zp < zt) & (zp < zs) & (zs < INF) & (zs - zp < 0.05)
    lab = np.zeros((h, w), int); sizes = [0]
    for i in range(h):
        for j in range(w):
            if shows[i, j] and not lab[i, j]:
                n = 0; st = [(i, j)]; lab[i, j] = len(sizes)
                while st:
                    a_, b_ = st.pop(); n += 1
                    for c_, d_ in ((a_ - 1, b_), (a_ + 1, b_), (a_, b_ - 1), (a_, b_ + 1)):
                        if 0 <= c_ < h and 0 <= d_ < w and shows[c_, d_] and not lab[c_, d_]: lab[c_, d_] = len(sizes); st.append((c_, d_))
                sizes.append(n)
    big = int(np.argmax(sizes)); apart = [(int(x0 + j), int(y0 + i)) for i in range(h) for j in range(w) if lab[i, j] and lab[i, j] != big]
    bef = [(int(x0 + j), int(y0 + i)) for i in range(h) for j in range(w) if before[i, j]]
    return int(shows.sum()), sorted(sizes[1:], reverse=True), apart, bef
for v in vals:
    P = P0.copy(); P[first + sel] += bdir * (v - now) * 0.001
    n, sizes, apart, bef = read(P)
    left = [p for p in bef if p[0] < 520]
    print(f"{v} mm back: shows {n} px in pieces of {sizes[:8]}; apart from the largest {len(apart)} px: {' '.join(f'{x},{y}' for x, y in apart[:24])}; before the skin {len(bef)} px, of them left of x 520: {len(left)}: {' '.join(f'{x},{y}' for x, y in left[:16])}")
