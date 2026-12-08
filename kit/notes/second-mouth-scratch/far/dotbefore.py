#!/usr/bin/env python3
"""dotbefore.py <pose.json> x0,y0,x1,y1: B3788 (1). In a box of px that lies outside the mouth's opening (the chin, a corner), every place (the px's middle and
the four sample places of a 4-sample drawer, STATED as the usual ones) where the first triangle the game draws (front to the eye; the head's material is
front-sided) holds a corner of the mouth's piece (parts 1 to 5): which triangle, its parts, the first all-skin front triangle behind it and how many mm behind,
and any skin with its back to the eye before it. Triangle indices are rows of the head's index with the zero-area rows left out, as in dotfold.py.
Printed at the end by triangle of the piece: places, px box, the farthest it stands before the skin, its points with their parts and rest places. Judges nothing."""
import sys, json, base64, numpy as np
J = json.load(open(sys.argv[1])); x0, y0, x1, y1 = [int(v) for v in sys.argv[2].split(",")]
eye, aim, fov, W, H = np.array(J['eye'], float), np.array(J['aim'], float), J['fov'], J['W'], J['H']
f = aim - eye; f /= np.linalg.norm(f); r = np.cross(f, [0, 1, 0]); r /= np.linalg.norm(r); u = np.cross(r, f); t = np.tan(np.radians(fov) / 2)
def proj(P): d = P - eye; z = d @ f; return np.stack([W / 2 + (d @ r) / z / t * (H / 2), H / 2 - (d @ u) / z / t * (H / 2)], 1), z
dec = lambda b, ty: np.frombuffer(base64.b64decode(b), ty)
head = next(m for m in J['pose'] if m['part'])
print('shape weights not 0 on the head:', {k: round(v, 3) for k, v in (head.get('influencesByName') or {}).items()})
Pw = dec(head['world'], np.float32).reshape(-1, 3).astype(float); R = dec(head['rest'], np.float32).reshape(-1, 3); I = dec(head['index'], np.uint32).reshape(-1, 3).astype(int); part = dec(head['part'], np.float32).round().astype(int)
I = I[(I[:, 0] != I[:, 1]) & (I[:, 1] != I[:, 2]) & (I[:, 0] != I[:, 2])]
q, z = proj(Pw); a, b, c = q[I[:, 0]], q[I[:, 1]], q[I[:, 2]]; area2 = (b[:, 0] - a[:, 0]) * (c[:, 1] - a[:, 1]) - (b[:, 1] - a[:, 1]) * (c[:, 0] - a[:, 0])
skin = (part[I] == 0).all(1); near = skin & (np.abs(a - np.array([640, 400])).max(1) < 60); sign = 1 if (area2[near] > 0).sum() > (area2[near] < 0).sum() else -1; front = area2 * sign > 0
lo = np.minimum(np.minimum(a, b), c); hi = np.maximum(np.maximum(a, b), c); T = np.nonzero((hi[:, 0] >= x0) & (lo[:, 0] <= x1 + 1) & (hi[:, 1] >= y0) & (lo[:, 1] <= y1 + 1) & (np.abs(area2) > 1e-12))[0]
A, B, C = q[I[T, 0]], q[I[T, 1]], q[I[T, 2]]; d = area2[T]; zA, zB, zC = z[I[T, 0]], z[I[T, 1]], z[I[T, 2]]
places = [("middle", .5, .5), ("s1", .375, .125), ("s2", .875, .375), ("s3", .125, .625), ("s4", .625, .875)]; by = {}; pxs = {}
for y in range(y0, y1 + 1):
    for x in range(x0, x1 + 1):
        for nm, ox, oy in places:
            px, py = x + ox, y + oy
            w0 = ((B[:, 0] - px) * (C[:, 1] - py) - (B[:, 1] - py) * (C[:, 0] - px)) / d; w1 = ((C[:, 0] - px) * (A[:, 1] - py) - (C[:, 1] - py) * (A[:, 0] - px)) / d; w2 = 1 - w0 - w1
            cov = np.nonzero((w0 >= 0) & (w1 >= 0) & (w2 >= 0))[0]
            if not len(cov): continue
            zz = 1 / (w0[cov] / zA[cov] + w1[cov] / zB[cov] + w2[cov] / zC[cov]); o = np.argsort(zz); cov = cov[o]; zz = zz[o]; fr = front[T[cov]]
            if not fr.any(): continue
            k = int(np.argmax(fr)); t0 = int(T[cov[k]])
            if not (part[I[t0]] > 0).any(): continue
            sk = [j for j in range(k + 1, len(cov)) if fr[j] and skin[T[cov[j]]]]; behind = (int(T[cov[sk[0]]]), round(1000 * float(zz[sk[0]] - zz[k]), 2)) if sk else (None, None)
            backs = [int(T[cov[j]]) for j in range(k) if skin[T[cov[j]]]]
            e = by.setdefault(t0, {"places": 0, "px": set(), "mm": [], "skin": set(), "backs": set()}); e["places"] += 1; e["px"].add((x, y)); e["skin"].add(behind[0]); e["backs"].update(backs)
            if behind[1] is not None: e["mm"].append(behind[1])
            pxs.setdefault((x, y), []).append(nm)
print(f"box {x0},{y0} to {x1},{y1}: {len(pxs)} px with a place whose first drawn triangle is the piece's; by count of places in a px: " + ", ".join(f"{n} places {sum(1 for v in pxs.values() if len(v) == n)} px" for n in range(1, 6)))
print("  px whose middle and all four samples show it:", sorted(p for p, v in pxs.items() if len(v) == 5)[:40])
for t0, e in sorted(by.items()):
    xs = [p[0] for p in e["px"]]; ys = [p[1] for p in e["px"]]
    print(f"triangle {t0}: parts {part[I[t0]].tolist()}, points {I[t0].tolist()}, {e['places']} places in {len(e['px'])} px, x {min(xs)}-{max(xs)}, y {min(ys)}-{max(ys)}; before the skin's front by {min(e['mm']) if e['mm'] else None} to {max(e['mm']) if e['mm'] else None} mm (skin triangles {sorted(s for s in e['skin'] if s is not None)[:8]}{', none behind at some places' if None in e['skin'] else ''}); skin's backs before it {sorted(e['backs'])[:10]}; rest (mm) {np.round(R[I[t0]] * 1000, 1).tolist()}")
