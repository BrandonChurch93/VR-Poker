#!/usr/bin/env python3
"""dotfold.py <pose.json> x,y [x,y ...]: B3788 (2). At each px (its middle and the four sample places of a 4-sample drawer, STATED as the usual ones), every
triangle of the head that covers the place, nearest first, with its parts, whether it faces the eye (drawn: the head's material is front-sided) or shows its
back (not drawn), and its depth. Printed per place: the first triangle the game draws there, and the skin triangles that stand before it with their backs to
the eye (the fold the eye looks through), by index, with how far before it they stand in mm. Triangle indices are rows of the head's index with the
zero-area rows left out, as in dotedges.py. The teeth nodes and the other draws are not read. Judges nothing."""
import sys, json, base64, numpy as np
from PIL import Image
J = json.load(open(sys.argv[1])); dots = [tuple(int(v) for v in a.split(',')) for a in sys.argv[2:]]
eye, aim, fov, W, H = np.array(J['eye'], float), np.array(J['aim'], float), J['fov'], J['W'], J['H']
f = aim - eye; f /= np.linalg.norm(f); r = np.cross(f, [0, 1, 0]); r /= np.linalg.norm(r); u = np.cross(r, f); t = np.tan(np.radians(fov) / 2)
def proj(P): d = P - eye; z = d @ f; return np.stack([W / 2 + (d @ r) / z / t * (H / 2), H / 2 - (d @ u) / z / t * (H / 2)], 1), z
dec = lambda b, ty: np.frombuffer(base64.b64decode(b), ty)
M = {m['name']: m for m in J['pose']}; head = next(m for m in J['pose'] if m['part']); tu = next((m for m in J['pose'] if m['name'] == 'teeth_upper'), None)
print('shapes in the pose file:', [(m['name'], m['points']) for m in J['pose']]); print('shape weights not 0 on the head:', {k: round(v, 3) for k, v in (head.get('influencesByName') or {}).items()})
Pw = dec(head['world'], np.float32).reshape(-1, 3).astype(float); R = dec(head['rest'], np.float32).reshape(-1, 3); I = dec(head['index'], np.uint32).reshape(-1, 3).astype(int); part = dec(head['part'], np.float32).round().astype(int)
I = I[(I[:, 0] != I[:, 1]) & (I[:, 1] != I[:, 2]) & (I[:, 0] != I[:, 2])]
q, z = proj(Pw); a, b, c = q[I[:, 0]], q[I[:, 1]], q[I[:, 2]]; area2 = (b[:, 0] - a[:, 0]) * (c[:, 1] - a[:, 1]) - (b[:, 1] - a[:, 1]) * (c[:, 0] - a[:, 0])
skin = (part[I] == 0).all(1); p5 = (part[I] == 5).any(1)
# which sign of the picture's area faces the eye: the sign most skin triangles near the mouth point hold
near = skin & (np.abs(a - np.array([640, 400])).max(1) < 60); sign = 1 if (area2[near] > 0).sum() > (area2[near] < 0).sum() else -1; front = area2 * sign > 0
print(f"head: {len(Pw)} points, {len(I)} triangles; all-skin {int(skin.sum())}, with a part 5 corner {int(p5.sum())}; facing the eye {int(front.sum())}")
def bary(pt, T):
    A, B, C = q[I[T, 0]], q[I[T, 1]], q[I[T, 2]]; d = area2[T]; d = np.where(d == 0, 1e-30, d); w0 = ((B[:, 0] - pt[0]) * (C[:, 1] - pt[1]) - (B[:, 1] - pt[1]) * (C[:, 0] - pt[0])) / d; w1 = ((C[:, 0] - pt[0]) * (A[:, 1] - pt[1]) - (C[:, 1] - pt[1]) * (A[:, 0] - pt[0])) / d; return w0, w1, 1 - w0 - w1
def depth_at(pt, T):
    w0, w1, w2 = bary(pt, T); zz = 1 / (w0 / z[I[T, 0]] + w1 / z[I[T, 1]] + w2 / z[I[T, 2]]); return w0, w1, w2, zz
# scan: px middles in a box given as x0,y0,x1,y1 in argv[2]; the px whose first drawn triangle holds a part 1 to 5 corner with back-turned skin before it
x0, y0, x1, y1 = [int(v) for v in sys.argv[2].split(",")]; hit = {}; px = []
for y in range(y0, y1 + 1):
    for x in range(x0, x1 + 1):
        pt = np.array([x + 0.5, y + 0.5]); T = np.arange(len(I)); w0, w1, w2, zz = depth_at(pt, T); cov = np.nonzero((w0 >= 0) & (w1 >= 0) & (w2 >= 0) & (np.abs(area2) > 1e-12))[0]; cov = cov[np.argsort(zz[cov])]
        drawn = [t for t in cov if front[t]]
        if not drawn or not (part[I[drawn[0]]] > 0).any(): continue
        d0 = drawn[0]; before = [int(t) for t in cov if zz[t] < zz[d0] and not front[t] and (part[I[t]] == 0).all()]
        if before:
            px.append((x, y, int(d0), sorted(set(part[I[d0]].tolist())), before, round(1000 * float(zz[d0] - zz[before[0]]), 1)))
            for t in before: hit.setdefault(t, []).append((x, y))
print(f"box {x0},{y0} to {x1},{y1}: {len(px)} px whose middle shows a triangle of the piece first with skin's back before it")
for r in px[:60]: print("  px", r[0], r[1], "drawn", r[2], "parts", r[3], "skin's backs before it", r[4], "nearest", r[5], "mm before")
for t, v in sorted(hit.items()): xs = [p[0] for p in v]; ys = [p[1] for p in v]; print(f"skin triangle {t}: points {I[t].tolist()}, over {len(v)} px, x {min(xs)}-{max(xs)}, y {min(ys)}-{max(ys)}; rest place of its points (m): {np.round(R[I[t]], 4).tolist()}")
