#!/usr/bin/env python3
"""SCRATCH trace_b.py <pose.json> <rings.npz> x,y x,y ... : which triangle shows at the middle of each named px of a far still (B5088: the trace of clause (b) at tick 40).
The reading is piece_before_skin.py's own (the px's middle, the triangles that face the eye, by the pose the page gave), printed for every named px whatever stands nearest:
the nearest piece triangle with its parts, the ring and turn of its points by the fit's rings file, how far the teeth and the skin's front stand behind or before it. No bar, judges no look."""
import sys, json, base64, numpy as np
J = json.load(open(sys.argv[1])); R = np.load(sys.argv[2]); eye, aim, fov, W, H = np.array(J['eye'], float), np.array(J['aim'], float), J['fov'], J['W'], J['H']
f = aim - eye; f /= np.linalg.norm(f); r = np.cross(f, [0, 1, 0]); r /= np.linalg.norm(r); u = np.cross(r, f); t = np.tan(np.radians(fov) / 2)
dec = lambda b, ty: np.frombuffer(base64.b64decode(b), ty)
px = np.array([[int(v) for v in a.split(',')] for a in sys.argv[3:]], int)
heads = [m for m in J['meshes'] if m.get('part')]
def has_piece(m):
    p = dec(m['part'], np.float32).round().astype(int); I = dec(m['index'], np.uint32).reshape(-1, 3); return int((p[I] != 0).all(1).sum())
head = max(heads, key=has_piece)
part = dec(head['part'], np.float32).round().astype(int); pv = np.nonzero(part != 0)[0]
keep = np.isin(R['part'], np.unique(part[pv])); rp = R['part'][keep]
same = len(rp) == len(pv) and bool((rp == part[pv]).all())
print(f"pose {sys.argv[1].split('/')[-1]}: meshes {[m['name'] for m in J['meshes']]}; head points {len(part)}, of the piece {len(pv)} (parts {dict(zip(*[x.tolist() for x in np.unique(part[pv], return_counts=True)]))}); rings file points {len(R['part'])}, kept {int(keep.sum())}, order the same as the pose's: {same}")
ring = np.full(len(part), -9); turn = np.full(len(part), np.nan)
if same: ring[pv] = R['ring'][keep]; turn[pv] = R['pturn'][keep]
res = {}
sign = None
for m in [head] + [m for m in J['meshes'] if m['name'] in ('teeth_upper', 'teeth_lower')]:
    P = dec(m['world'], np.float32).reshape(-1, 3).astype(float); I = dec(m['index'], np.uint32).reshape(-1, 3).astype(int)
    d = P - eye; z = d @ f; q = np.stack([W / 2 + (d @ r) / z / t * (H / 2), H / 2 - (d @ u) / z / t * (H / 2)], 1)
    A, B, C = q[I[:, 0]], q[I[:, 1]], q[I[:, 2]]; area = (B[:, 0] - A[:, 0]) * (C[:, 1] - A[:, 1]) - (B[:, 1] - A[:, 1]) * (C[:, 0] - A[:, 0])
    if m is head:
        pt = part[I]; skin = (pt == 0).all(1); piece = (pt != 0).all(1)
        near = skin & (np.abs(A - np.array([W / 2, H / 2 + 40])).max(1) < 60); sign = 1 if (area[near] > 0).sum() > (area[near] < 0).sum() else -1
        kind = np.where(skin, 2, np.where(piece, 0, 3))
    else: kind = np.full(len(I), 1)
    for x, y in px:
        X, Y = x + .5, y + .5
        lo = np.minimum(np.minimum(A, B), C); hi = np.maximum(np.maximum(A, B), C)
        for k in np.nonzero((np.abs(area) > 1e-12) & (hi[:, 0] >= X) & (lo[:, 0] <= X) & (hi[:, 1] >= Y) & (lo[:, 1] <= Y))[0]:
            a, b, c = A[k], B[k], C[k]
            w0 = ((b[0] - X) * (c[1] - Y) - (b[1] - Y) * (c[0] - X)) / area[k]; w1 = ((c[0] - X) * (a[1] - Y) - (c[1] - Y) * (a[0] - X)) / area[k]; w2 = 1 - w0 - w1
            if w0 < 0 or w1 < 0 or w2 < 0: continue
            zz = 1 / (w0 / z[I[k, 0]] + w1 / z[I[k, 1]] + w2 / z[I[k, 2]])
            nm = ('piece', m['name'], 'skin', 'seam')[kind[k]] if m is head else m['name']
            more = ''
            if m is head and kind[k] in (0, 3):
                more = f" parts {part[I[k]].tolist()} rings {ring[I[k]].tolist()} turns {[round(float(v), 3) for v in turn[I[k]]]}"
            res.setdefault((x, y), []).append((float(zz), nm, bool(area[k] * sign > 0), int(k), more))
for (x, y) in [tuple(p) for p in px]:
    hits = sorted(res.get((x, y), []))
    if not hits: print(f"{x},{y}: no triangle at its middle"); continue
    z0 = hits[0][0]
    print(f"{x},{y}: " + "; ".join(f"{nm} {'front' if fr else 'back'} triangle {k} +{round(1000 * (zz - z0), 2)} mm{more}" for zz, nm, fr, k, more in hits[:6]))
