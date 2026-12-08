#!/usr/bin/env python3
"""dotedges.py <pose.json> <mask still.png> x,y [x,y ...]: B3766 (2)(b). At each dot px, the nearest skin edge in the picture (the head's triangles whose
three corners are part 0, facing the eye, within 10 mm of the front skin's depth at the px): do the triangles on its two sides use the same two corner points
BY INDEX, or two pairs of points standing at one place (same rest position, other index); if two pairs, how far apart they stand at the tick after the shapes
and the bones (the page's own getVertexPosition and matrixWorld, written by far_frame_j.mjs --pose), in mm. Printed first: a check of the pose against the
still (the teeth_upper mesh's points' box against the flat red's box). Printed last: the head's part 5 triangles that face the eye and stand at or within
0.25 px of one of the four sample places of each dot px (the places STATED as the usual ones of a 4-sample drawer, not measured), with how thin each is."""
import sys, json, base64, numpy as np
from PIL import Image
J = json.load(open(sys.argv[1])); still = np.asarray(Image.open(sys.argv[2]).convert('RGB')).astype(int); dots = [tuple(int(v) for v in a.split(',')) for a in sys.argv[3:]]
eye, aim, fov, W, H = np.array(J['eye'], float), np.array(J['aim'], float), J['fov'], J['W'], J['H']
f = aim - eye; f /= np.linalg.norm(f); r = np.cross(f, [0, 1, 0]); r /= np.linalg.norm(r); u = np.cross(r, f); t = np.tan(np.radians(fov) / 2)
def proj(P): d = P - eye; z = d @ f; return np.stack([W / 2 + (d @ r) / z / t * (H / 2), H / 2 - (d @ u) / z / t * (H / 2)], 1), z
dec = lambda b, ty: np.frombuffer(base64.b64decode(b), ty)
M = {m['name']: m for m in J['pose']}; head = next(m for m in J['pose'] if m['part']); tu = next((m for m in J['pose'] if m['name'] == 'teeth_upper'), None)
print('shapes in the pose file:', [(m['name'], m['points']) for m in J['pose']]); print('shape weights not 0 on the head:', {k: round(v, 3) for k, v in (head.get('influencesByName') or {}).items()})
if tu is not None:
    q, _ = proj(dec(tu['world'], np.float32).reshape(-1, 3).astype(float)); red = (still[..., 0] > 200) & (still[..., 1] < 60) & (still[..., 2] < 60); ys, xs = np.nonzero(red)
    print(f"check of the pose: teeth_upper's points' box x {q[:,0].min():.1f} to {q[:,0].max():.1f}, y {q[:,1].min():.1f} to {q[:,1].max():.1f}; the flat red in the still x {xs.min()} to {xs.max() + 1}, y {ys.min()} to {ys.max() + 1} ({len(xs)} px; the red is hidden where lips cover it)")
Pw = dec(head['world'], np.float32).reshape(-1, 3).astype(float); R = dec(head['rest'], np.float32).reshape(-1, 3); I = dec(head['index'], np.uint32).reshape(-1, 3).astype(int); part = dec(head['part'], np.float32).round().astype(int)
I = I[(I[:, 0] != I[:, 1]) & (I[:, 1] != I[:, 2]) & (I[:, 0] != I[:, 2])]
q, z = proj(Pw); a, b, c = q[I[:, 0]], q[I[:, 1]], q[I[:, 2]]; area2 = (b[:, 0] - a[:, 0]) * (c[:, 1] - a[:, 1]) - (b[:, 1] - a[:, 1]) * (c[:, 0] - a[:, 0])
skin = (part[I] == 0).all(1); p5 = (part[I] == 5).any(1)
# which sign of the picture's area faces the eye: the sign most skin triangles near the mouth point hold
near = skin & (np.abs(a - np.array([640, 400])).max(1) < 60); sign = 1 if (area2[near] > 0).sum() > (area2[near] < 0).sum() else -1; front = area2 * sign > 0
print(f"head: {len(Pw)} points, {len(I)} triangles; all-skin {int(skin.sum())}, with a part 5 corner {int(p5.sum())}; facing the eye {int(front.sum())}")
def bary(pt, T):
    A, B, C = q[I[T, 0]], q[I[T, 1]], q[I[T, 2]]; d = area2[T]; w0 = ((B[:, 0] - pt[0]) * (C[:, 1] - pt[1]) - (B[:, 1] - pt[1]) * (C[:, 0] - pt[0])) / d; w1 = ((C[:, 0] - pt[0]) * (A[:, 1] - pt[1]) - (C[:, 1] - pt[1]) * (A[:, 0] - pt[0])) / d; return w0, w1, 1 - w0 - w1
def depth_at(pt, T):
    w0, w1, w2 = bary(pt, T); zz = 1 / (w0 / z[I[T, 0]] + w1 / z[I[T, 1]] + w2 / z[I[T, 2]]); return w0, w1, w2, zz
def segd(pt, A, B):
    AB = B - A; tt = np.clip(((pt - A) * AB).sum(1) / np.maximum((AB * AB).sum(1), 1e-12), 0, 1); return np.linalg.norm(A + AB * tt[:, None] - pt, axis=1)
key = {};
for ti, tri in enumerate(I):
    for k in range(3): e = (min(tri[k], tri[(k + 1) % 3]), max(tri[k], tri[(k + 1) % 3])); key.setdefault(e, []).append(ti)
place = {};
for vi, p in enumerate(R): place.setdefault(p.tobytes(), []).append(vi)
twins = lambda v: [w for w in place[R[v].tobytes()] if w != v]
SAMP = [(0.375, 0.125), (0.875, 0.375), (0.125, 0.625), (0.625, 0.875)]
sk = np.nonzero(skin & front)[0]
for (x, y) in dots:
    pt = np.array([x + 0.5, y + 0.5]); w0, w1, w2, zz = depth_at(pt, sk); ins = (w0 >= 0) & (w1 >= 0) & (w2 >= 0)
    if not ins.any(): print(f"dot {x},{y}: no all-skin triangle facing the eye holds the px's middle"); zf = None
    else: zf = zz[ins].min()
    cand = sk if zf is None else sk[np.abs(z[I[sk]].mean(1) - zf) < 0.010]
    best = None
    for k in range(3):
        A, B = q[I[cand, k]], q[I[cand, (k + 1) % 3]]; d = segd(pt, A, B); j = int(np.argmin(d))
        if best is None or d[j] < best[0]: best = (float(d[j]), int(cand[j]), k)
    d, ti, k = best; i0, i1 = int(I[ti, k]), int(I[ti, (k + 1) % 3]); e = (min(i0, i1), max(i0, i1)); users = key[e]
    line = f"dot {x},{y}: front skin {('%.4f m' % zf) if zf else '-'} from the eye; nearest skin edge {d:.2f} px from the px's middle, points {i0} and {i1}, used BY INDEX by {len(users)} triangle(s) {users} (parts {[sorted(set(part[I[t]].tolist())) for t in users]})"
    t0, t1 = twins(i0), twins(i1)
    if len(users) >= 2: line += "; the triangles on its two sides use the same two corner points by index"
    pairs = [(a2, b2) for a2 in t0 for b2 in t1 if (min(a2, b2), max(a2, b2)) in key]
    if pairs:
        for a2, b2 in pairs: line += f"; a second pair at the same place: points {a2} and {b2} (triangles {key[(min(a2, b2), max(a2, b2))]}), standing {np.linalg.norm(Pw[a2] - Pw[i0]) * 1000:.4f} mm and {np.linalg.norm(Pw[b2] - Pw[i1]) * 1000:.4f} mm from the first pair at the tick"
    elif len(users) < 2: line += f"; no second pair of points at the same place holds an edge (points at {i0}'s place: {len(t0)} more; at {i1}'s: {len(t1)} more): an open border"
    print(line)
    # part 5 at the sample places
    T5 = np.nonzero(p5 & front)[0]; seen = []
    for si, s in enumerate(SAMP):
        sp = np.array([x + s[0], y + s[1]]); w0, w1, w2, zz5 = depth_at(sp, T5); A, B, C = q[I[T5, 0]], q[I[T5, 1]], q[I[T5, 2]]
        dist = np.where((w0 >= 0) & (w1 >= 0) & (w2 >= 0), 0, np.minimum(np.minimum(segd(sp, A, B), segd(sp, B, C)), segd(sp, C, A)))
        ws0, ws1, ws2, zs = depth_at(sp, sk); inn = (ws0 >= 0) & (ws1 >= 0) & (ws2 >= 0); zskin = zs[inn].min() if inn.any() else float('nan')
        for j in np.nonzero(dist < 0.25)[0]:
            T = T5[j]; L = max(np.linalg.norm(q[I[T, m]] - q[I[T, (m + 1) % 3]]) for m in range(3)); thin = abs(area2[T]) / L
            seen.append(f"sample {si} ({s[0]},{s[1]}): part 5 triangle {int(T)} {dist[j]:.2f} px away, {L:.1f} px long, {thin:.3f} px thin, its plane {('%.1f' % ((zz5[j] - zskin) * 1000)) if zskin == zskin else '?'} mm behind the skin at the sample's place")
    print("   part 5 at the px's four sample places: " + ("; ".join(seen) if seen else "none within 0.25 px"))
# the whole head: borders and twins
one = [e for e, us in key.items() if len(us) == 1 and skin[us[0]]]; tw = 0; far = []
for (i0, i1) in one:
    for a2 in twins(i0):
        for b2 in twins(i1):
            if (min(a2, b2), max(a2, b2)) in key: tw += 1; far.append(max(np.linalg.norm(Pw[a2] - Pw[i0]), np.linalg.norm(Pw[b2] - Pw[i1])) * 1000)
print(f"the whole head's all-skin edges used by one triangle by index: {len(one)}; of them with a second pair of points at the same place: {tw}; the farthest such pair stands {max(far) if far else 0:.4f} mm apart at the tick; pairs farther than 0.01 mm: {sum(1 for v in far if v > 0.01)}")
