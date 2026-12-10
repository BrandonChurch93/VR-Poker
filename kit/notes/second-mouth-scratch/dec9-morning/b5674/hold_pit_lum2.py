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
out = {}
from PIL import Image
STILL = None
for q in sys.argv:
    if q.startswith('--still='): STILL = np.asarray(Image.open(q[8:]).convert('RGB')).astype(float) @ np.array([0.2126, 0.7152, 0.0722])
for side, c, dx0, dx1 in (('pictureRight', b, -6, 3), ('pictureLeft', a, -3, 6)):
    cx, cy = int(round(px[c][0])), int(round(px[c][1])); x0, y0, x1, y1 = cx + dx0, cy - 1, cx + dx1 + 1, cy + 5; tri, bw = box_read(x0, y0, x1, y1)
    kinds = {}; tris = {}
    for k in tri.ravel():
        n = 'nothing' if k < 0 else NAMES.get(int(PT[k].max()), str(PT[k].max())); kinds[n] = kinds.get(n, 0) + 1
        if k >= 0 and PT[k].max() > 0: tris[int(k)] = tris.get(int(k), 0) + 1
    print(f"{side}: corner point {c} at px {px[c][0]:.1f},{px[c][1]:.1f}; box {x0},{y0} to {x1},{y1}; px by kind {kinds}; piece triangles {dict(sorted(tris.items(), key=lambda kv: -kv[1]))}")
    if '--map' in sys.argv:
        for row in tri: print('    ' + ''.join('.' if k < 0 else ('s' if PT[k].max() == 0 else str(PT[k].max())) for k in row))
    if '--tris' in sys.argv:
        for k in tris: print('    triangle', k, 'points', I[k].tolist(), 'rest mm', np.round(rest[I[k]] * 1000, 1).tolist())

    if STILL is not None:
        for k in tris:
            vals=[STILL[y0+j, x0+i] for j in range(tri.shape[0]) for i in range(tri.shape[1]) if tri[j,i]==k]
            print('    triangle %d: %d px, Lum %.1f to %.1f, under 40: %d, under 20: %d' % (k, len(vals), min(vals), max(vals), sum(v<40 for v in vals), sum(v<20 for v in vals)))
        col = glbio.acc(J, B, pr['attributes']['COLOR_0']).astype(float)[:, :3]
        if col.max() > 1.5: col = col / (65535 if col.max() > 255 else 255)
        ll = col @ np.array([0.2126, 0.7152, 0.0722]); h, w = tri.shape
        print('    drawn Lum of the still / reckoned linear Lum x1000 of the vertex colours, px of the piece (skin: --)')
        for j in range(h):
            print('    ' + ' '.join(('%3.0f/%3.0f' % (STILL[y0 + j, x0 + i], 1000 * float(bw[j, i] @ ll[I[tri[j, i]]]))) if tri[j, i] >= 0 and PT[tri[j, i]].max() > 0 else ('s%3.0f   ' % STILL[y0 + j, x0 + i]) for i in range(w)))
