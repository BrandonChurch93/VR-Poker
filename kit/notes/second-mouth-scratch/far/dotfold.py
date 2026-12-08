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
SAMP = [("middle", 0.5, 0.5), ("s0", 0.375, 0.125), ("s1", 0.875, 0.375), ("s2", 0.125, 0.625), ("s3", 0.625, 0.875)]
allback = {}
for (x, y) in dots:
    print(f"px {x},{y}:")
    for nm, sx, sy in SAMP:
        pt = np.array([x + sx, y + sy]); T = np.arange(len(I)); w0, w1, w2, zz = depth_at(pt, T); cov = np.nonzero((w0 >= 0) & (w1 >= 0) & (w2 >= 0) & (np.abs(area2) > 1e-12))[0]; cov = cov[np.argsort(zz[cov])]
        drawn = [t for t in cov if front[t]]
        if not drawn: print(f"  {nm}: no triangle of the head faces the eye here; {len(cov)} cover it"); continue
        d0 = drawn[0]; before = [t for t in cov if zz[t] < zz[d0] and not front[t]]
        for t in before: allback.setdefault(int(t), set()).add((x, y))
        said = "; ".join(f"{int(t)} (parts {sorted(set(part[I[t]].tolist()))}, points {I[t].tolist()}, {1000 * (zz[d0] - zz[t]):.1f} mm before it)" for t in before) or "none"
        print(f"  {nm} ({sx},{sy}): the first triangle drawn is {int(d0)}, parts {sorted(set(part[I[d0]].tolist()))}, {zz[d0]:.4f} m from the eye; with their backs to the eye before it: {said}")
print("the back-turned triangles before a drawn one, over all the px given:", {t: (sorted(set(part[I[t]].tolist())), len(v)) for t, v in sorted(allback.items())})
