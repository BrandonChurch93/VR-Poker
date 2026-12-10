#!/usr/bin/env python3
"""SCRATCH hold_pit.py <still's record.json> <fitted.glb> [--map] : a reckoning, not a row. Donnie's second's corner_pit.py box (10 x 6 px at each corner of the lip
loop, from the loop's corner point as the record's pose puts it) read by geometry alone: at each px middle the nearest triangle of the head's draw that faces the eye
(skin = all three points _PART 0; else the piece by its greatest part) and of the teeth nodes. Prints px by kind and the piece's triangles. No light is read."""
import sys, json, numpy as np
sys.path.insert(0, '/tmp/ds/pipeline/heads/donnie/tripo'); sys.dont_write_bytecode = True
import glbio
rec = json.load(open(sys.argv[1])); glb = sys.argv[2]; J, B = glbio.load(glb)
M4 = lambda e: np.array(e, float).reshape(4, 4).T; W4 = M4(rec['eyeballsInTheRoom']['eyeball_L']['hangsOnWorld']); shapes = (rec.get('face') or {}).get('shapes') or {}
cam = np.array(rec['camera']['placeM'], float); aim = np.array(rec['camera']['aimM'], float); fov = float(rec['camera']['fovDeg']); Wp, Hp = rec['px'] if isinstance(rec.get('px'), list) else rec['pxOfTheStill']
f = aim - cam; f /= np.linalg.norm(f); r = np.cross(f, [0, 1.0, 0]); r /= np.linalg.norm(r); u = np.cross(r, f); t = np.tan(np.radians(fov) / 2)
def posed(m):
    pr = m['primitives'][0]; rest = glbio.acc(J, B, pr['attributes']['POSITION']).astype(float); P = rest.copy(); names = (m.get('extras') or {}).get('targetNames') or []
    for k, w in shapes.items():
        if k in names: P = P + w * glbio.acc(J, B, pr['targets'][names.index(k)]['POSITION']).astype(float)
    P = P @ W4[:3, :3].T + W4[:3, 3]; d = P - cam; z = d @ f
    return pr, rest, np.stack([((d @ r) / z / (t * Wp / Hp) + 1) / 2 * Wp, (1 - (d @ u) / z / t) / 2 * Hp], 1), z
head = [m for m in J['meshes'] if m['name'] == 'head'][0]; pr, rest, px, z = posed(head); part = glbio.acc(J, B, pr['attributes']['_PART']).reshape(-1).round().astype(int)
key = lambda p: tuple(np.round(p * 1e5).astype(int)); piece = set(key(p) for p in rest[part > 0]); skin = np.nonzero(part == 0)[0]; loop = np.array([i for i in skin if key(rest[i]) in piece])
a = loop[np.argmin(rest[loop, 0])]; b = loop[np.argmax(rest[loop, 0])]
I = glbio.acc(J, B, pr['indices']).reshape(-1, 3).astype(int); PT = part[I]
A_, B_, C_ = px[I[:, 0]], px[I[:, 1]], px[I[:, 2]]; area = (B_[:, 0] - A_[:, 0]) * (C_[:, 1] - A_[:, 1]) - (B_[:, 1] - A_[:, 1]) * (C_[:, 0] - A_[:, 0])
sk = (PT == 0).all(1); mid = px[loop].mean(0); near = sk & (np.abs(A_ - mid).max(1) < 90); sign = 1 if (area[near] > 0).sum() > (area[near] < 0).sum() else -1
NAMES = {0: 'skin', 1: 'upper teeth', 2: 'lower teeth', 3: 'tongue', 4: 'gums', 5: 'hollow', 6: 'hair'}
def box_read(x0, y0, x1, y1):
    w, h = x1 - x0, y1 - y0; zb = np.full((h, w), 1e9); tri = np.full((h, w), -1, int); bw = np.zeros((h, w, 3)); X, Y = np.meshgrid(np.arange(x0, x1) + .5, np.arange(y0, y1) + .5)
    lo = np.minimum(np.minimum(A_, B_), C_); hi = np.maximum(np.maximum(A_, B_), C_)
    for k in np.nonzero((area * sign > 1e-12) & (hi[:, 0] >= x0) & (lo[:, 0] <= x1) & (hi[:, 1] >= y0) & (lo[:, 1] <= y1))[0]:
        p, q, s = A_[k], B_[k], C_[k]; w0 = ((q[0] - X) * (s[1] - Y) - (q[1] - Y) * (s[0] - X)) / area[k]; w1 = ((s[0] - X) * (p[1] - Y) - (s[1] - Y) * (p[0] - X)) / area[k]; w2 = 1 - w0 - w1
        ins = (w0 >= 0) & (w1 >= 0) & (w2 >= 0)
        if not ins.any(): continue
        zz = 1 / (w0 / z[I[k, 0]] + w1 / z[I[k, 1]] + w2 / z[I[k, 2]]); better = ins & (zz < zb); zb[better] = zz[better]; tri[better] = k; pw = np.stack([w0 / z[I[k, 0]], w1 / z[I[k, 1]], w2 / z[I[k, 2]]], -1) * zz[..., None]; bw[better] = pw[better]
    return tri, bw

# SCRATCH six_px.py (a read, no draw): which px of the hold's close still the triangles that hold one of the six edgeBack copies (head points 12493 to 12498) draw.
from PIL import Image
STILL = np.asarray(Image.open([q for q in sys.argv if q.startswith('--still=')][0][8:]).convert('RGB')).astype(float) @ np.array([0.2126, 0.7152, 0.0722])
n = len(rest); six = set(range(n - 6, n)); T6 = [k for k in range(len(I)) if six & set(I[k].tolist())]
print('head points', n, 'the six', sorted(six), 'triangles that hold one:', T6)
cx, cy = px[a]; x0, y0, x1, y1 = int(cx) - 20, int(cy) - 20, int(cx) + 40, int(cy) + 25; tri, bw = box_read(x0, y0, x1, y1)
tot = 0
for k in T6:
    ys, xs = np.nonzero(tri == k); v = STILL[ys + y0, xs + x0]
    print(' triangle', k, 'points', I[k].tolist(), 'parts', PT[k].tolist(), 'px drawn in front:', len(v), ('x %d to %d, y %d to %d, Lum %.1f to %.1f, under 40: %d, under 20: %d' % (xs.min() + x0, xs.max() + x0, ys.min() + y0, ys.max() + y0, v.min(), v.max(), (v < 40).sum(), (v < 20).sum())) if len(v) else ''); tot += len(v)
print('box x %d to %d, y %d to %d; px of those triangles together %d; picture-left corner point %d at px %.1f, %.1f' % (x0, x1 - 1, y0, y1 - 1, tot, a, cx, cy))
# the step: each of the six against its skin twin at the hold, in px
for i in sorted(six):
    d = np.abs(rest[skin] - (rest[i] + np.array([0, 0, 0.002]))).max(1); j = skin[np.argmin(d)]
    print('  copy %d at px %.1f, %.1f; its skin point %d (%.3f mm off after +2.0 mm in z) at px %.1f, %.1f' % (i, px[i][0], px[i][1], j, d.min() * 1000, px[j][0], px[j][1]))
