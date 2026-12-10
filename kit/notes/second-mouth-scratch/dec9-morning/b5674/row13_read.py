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
    w, h = x1 - x0, y1 - y0; zb = np.full((h, w), 1e9); tri = np.full((h, w), -1, int); X, Y = np.meshgrid(np.arange(x0, x1) + .5, np.arange(y0, y1) + .5)
    lo = np.minimum(np.minimum(A_, B_), C_); hi = np.maximum(np.maximum(A_, B_), C_)
    for k in np.nonzero((area * sign > 1e-12) & (hi[:, 0] >= x0) & (lo[:, 0] <= x1) & (hi[:, 1] >= y0) & (lo[:, 1] <= y1))[0]:
        p, q, s = A_[k], B_[k], C_[k]; w0 = ((q[0] - X) * (s[1] - Y) - (q[1] - Y) * (s[0] - X)) / area[k]; w1 = ((s[0] - X) * (p[1] - Y) - (s[1] - Y) * (p[0] - X)) / area[k]; w2 = 1 - w0 - w1
        ins = (w0 >= 0) & (w1 >= 0) & (w2 >= 0)
        if not ins.any(): continue
        zz = 1 / (w0 / z[I[k, 0]] + w1 / z[I[k, 1]] + w2 / z[I[k, 2]]); better = ins & (zz < zb); zb[better] = zz[better]; tri[better] = k
    return tri

# SCRATCH row13_read.py (a read, no draw): film page row 13 (corners) on the seat's close still of the laugh's peak: the px between the lip loop's corner
# points that the head's skin does not cover (by geometry), the page's rule on them (lit: Lum over 100, green over 0.7 of red; dark: Lum under 70), by column.
from PIL import Image
im = np.asarray(Image.open([q for q in sys.argv if q.startswith('--still=')][0][8:]).convert('RGB')).astype(float); Lm = im @ np.array([0.2126, 0.7152, 0.0722])
xa, xb = px[a][0], px[b][0]; ys = px[loop][:, 1]; x0, x1, y0, y1 = int(xa) - 4, int(xb) + 5, int(ys.min()) - 3, int(ys.max()) + 4; tri = box_read(x0, y0, x1, y1)
open_ = (tri < 0) | (PT[np.maximum(tri, 0)].max(-1) > 0); sub = im[y0:y1, x0:x1]; L = Lm[y0:y1, x0:x1]
lit = open_ & (L > 100) & (sub[..., 1] > 0.7 * sub[..., 0]); dark = open_ & (L < 70)
cols = np.nonzero(lit.sum(0) >= 1)[0]; ocols = np.nonzero(open_.sum(0) >= 1)[0]
print('loop corners at x %.1f and %.1f; box x %d to %d, y %d to %d; open columns x %d to %d (%d); lit row x %d to %d (%d columns, %d px)' % (xa, xb, x0, x1 - 1, y0, y1 - 1, ocols.min() + x0, ocols.max() + x0, len(ocols), cols.min() + x0, cols.max() + x0, cols.max() - cols.min() + 1, lit.sum()))
print('open px outward of the lit row: left %d columns, right %d columns' % (cols.min() - ocols.min(), ocols.max() - cols.max()))
print('by column at the picture-right end, x: open px | lit px | dark px | Lum of the open px least, mean, most | mean G/R of the lit px')
for c in range(cols.max() - 22, ocols.max() + 1):
    o = open_[:, c]
    if not o.any(): continue
    l = lit[:, c]; v = L[o, c]; gr = (sub[l, c, 1] / sub[l, c, 0]).mean() if l.any() else float('nan')
    print('  x %d: %2d | %2d | %2d | %5.1f %5.1f %5.1f | %.2f' % (c + x0, o.sum(), l.sum(), dark[:, c].sum(), v.min(), v.mean(), v.max(), gr))
print('by column at the picture-left end')
for c in range(ocols.min(), cols.min() + 12):
    o = open_[:, c]
    if not o.any(): continue
    l = lit[:, c]; v = L[o, c]; gr = (sub[l, c, 1] / sub[l, c, 0]).mean() if l.any() else float('nan')
    print('  x %d: %2d | %2d | %2d | %5.1f %5.1f %5.1f | %.2f' % (c + x0, o.sum(), l.sum(), dark[:, c].sum(), v.min(), v.mean(), v.max(), gr))
