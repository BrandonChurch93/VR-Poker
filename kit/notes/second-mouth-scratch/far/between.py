#!/usr/bin/env python3
"""between.py <pose json as piece_before_skin.py reads it> : a reckoning beside the row of B3880 (2). For each px the row counts (the piece nearest of the triangles
that face the eye, a skin triangle that faces the eye behind it), whether a skin triangle with its BACK to the eye lies between the piece and that skin's front.
With one between, the line from the eye has left the skin again before it meets that front (the piece is seen through the opening, the front is another part of
the head farther off); with none, the piece stands outside the skin there. Prints both counts by triangle."""
import sys, json, base64, numpy as np, collections
J = json.load(open(sys.argv[1])); eye, aim, fov, W, H = np.array(J['eye'], float), np.array(J['aim'], float), J['fov'], J['W'], J['H']
f = aim - eye; f /= np.linalg.norm(f); r = np.cross(f, [0, 1, 0]); r /= np.linalg.norm(r); u = np.cross(r, f); t = np.tan(np.radians(fov) / 2)
dec = lambda b, ty: np.frombuffer(base64.b64decode(b), ty)
pxs = [tuple(p) for p in J['px']] if len(sys.argv) < 3 else [tuple(int(v) for v in a.split(',')) for a in sys.argv[2:]]
tr = []
for m in J['meshes']:
    P = dec(m['world'], np.float32).reshape(-1, 3).astype(float); I = dec(m['index'], np.uint32).reshape(-1, 3).astype(int)
    d = P - eye; z = d @ f; q = np.stack([W / 2 + (d @ r) / z / t * (H / 2), H / 2 - (d @ u) / z / t * (H / 2)], 1)
    part = dec(m['part'], np.float32).round().astype(int) if m.get('part') else None
    tr.append((m['name'], I, q, z, part))
name, I, q, z, part = [x for x in tr if x[4] is not None][0]
A, B, C = q[I[:, 0]], q[I[:, 1]], q[I[:, 2]]; area = (B[:, 0] - A[:, 0]) * (C[:, 1] - A[:, 1]) - (B[:, 1] - A[:, 1]) * (C[:, 0] - A[:, 0])
skin = (part[I] == 0).all(1); near = skin & (np.abs(A - np.array([W / 2, H / 2 + 40])).max(1) < 60); sign = 1 if (area[near] > 0).sum() > (area[near] < 0).sum() else -1
xs = np.array([p[0] for p in pxs]) + .5; ys = np.array([p[1] for p in pxs]) + .5; n = len(pxs); INF = 1e9
zp = np.full(n, INF); tp = np.full(n, -1); zt = np.full(n, INF); hits = [[] for _ in range(n)]
x0, x1, y0, y1 = xs.min() - 1, xs.max() + 1, ys.min() - 1, ys.max() + 1
for name, I, q, z, part in tr:
    A, B, C = q[I[:, 0]], q[I[:, 1]], q[I[:, 2]]; ar = (B[:, 0] - A[:, 0]) * (C[:, 1] - A[:, 1]) - (B[:, 1] - A[:, 1]) * (C[:, 0] - A[:, 0])
    lo = np.minimum(np.minimum(A, B), C); hi = np.maximum(np.maximum(A, B), C)
    ok = (np.abs(ar) > 1e-12) & (hi[:, 0] >= x0) & (lo[:, 0] <= x1) & (hi[:, 1] >= y0) & (lo[:, 1] <= y1)
    for k in np.nonzero(ok)[0]:
        sel = np.nonzero((xs >= lo[k, 0]) & (xs <= hi[k, 0]) & (ys >= lo[k, 1]) & (ys <= hi[k, 1]))[0]
        if not len(sel): continue
        a, b, c = A[k], B[k], C[k]; X, Y = xs[sel], ys[sel]
        w0 = ((b[0] - X) * (c[1] - Y) - (b[1] - Y) * (c[0] - X)) / ar[k]; w1 = ((c[0] - X) * (a[1] - Y) - (c[1] - Y) * (a[0] - X)) / ar[k]; w2 = 1 - w0 - w1
        ins = (w0 >= 0) & (w1 >= 0) & (w2 >= 0)
        if not ins.any(): continue
        zz = 1 / (w0 / z[I[k, 0]] + w1 / z[I[k, 1]] + w2 / z[I[k, 2]]); fr = ar[k] * sign > 0
        kind = 'teeth' if part is None else ('skin' if (part[I[k]] == 0).all() else ('piece' if (part[I[k]] != 0).all() else None))
        for i_, zv in zip(sel[ins], zz[ins]):
            if kind == 'piece' and fr and zv < zp[i_]: zp[i_] = zv; tp[i_] = k
            elif kind == 'teeth' and fr and zv < zt[i_]: zt[i_] = zv
            elif kind == 'skin': hits[i_].append((zv, bool(fr), int(k)))
wide = collections.defaultdict(list); first = collections.defaultdict(list)
for i_, (x, y) in enumerate(pxs):
    fronts = [h for h in hits[i_] if h[1]]
    if zp[i_] >= INF or not fronts: continue
    zs = min(h[0] for h in fronts)
    if not (zp[i_] < zt[i_] and zp[i_] < zs): continue
    wide[int(tp[i_])].append((x, y, 1000 * (zs - zp[i_])))
    if not any((not h[1]) and zp[i_] < h[0] < zs for h in hits[i_]): first[int(tp[i_])].append((x, y, 1000 * (zs - zp[i_])))
say = lambda c: "; ".join(f"triangle {k}: {len(v)} px (x {min(p[0] for p in v)}-{max(p[0] for p in v)}, y {min(p[1] for p in v)}-{max(p[1] for p in v)}, {min(p[2] for p in v):.2f} to {max(p[2] for p in v):.2f} mm)" for k, v in sorted(c.items())) or "none"
print(f"any skin's front behind the piece: {sum(len(v) for v in wide.values())} px: {say(wide)}")
print(f"of them with no skin's back between: {sum(len(v) for v in first.values())} px: {say(first)}")
