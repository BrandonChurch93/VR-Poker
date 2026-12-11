#!/usr/bin/env python3
"""SCRATCH t2_which.py <glbio dir> <still's record.json> <glb> <row> <x0> <y0> <x1> <y1>: by files and a kept record alone, no build, no
draw, nothing written. Lays the camera the still's own record names (place, aim, fovDeg taken as the upright angle, px) and the head
node's place in the room from the same record (eyeballsInTheRoom.eyeball_L.hangsOnWorld; the draw 'head' hangs on donnie_head with no
turn of its own), lays the record's face shapes on the head's draw, and for each px of the box (the still's own px) prints the nearest
triangle that faces the eye and covers the px's middle: its number, its _PART, whether it holds the point <row>, and how far before the
nearest skin triangle (_PART 0) under the same px it stands, in mm. A check of the camera is printed first: the left eyeball's middle by
my laying beside the record's own. The print tells a sheet's lot when it names a still; it is pushed nowhere."""
import json, sys, numpy as np
sys.path.insert(0, sys.argv[1]); import glbio
R = json.load(open(sys.argv[2])); glb = sys.argv[3]; row = int(sys.argv[4]); x0, y0, x1, y1 = map(int, sys.argv[5:9])
W = np.array(R['eyeballsInTheRoom']['eyeball_L']['hangsOnWorld'], float).reshape(4, 4).T
g, b = glbio.load(glb); D = glbio.read_draw(g, b, 'head'); A = D['attrs']; P = A['POSITION'].astype(float).copy()
for n, w in R['face']['shapes'].items():
    if n in D['names'] and w: P += w * D['targets'][D['names'].index(n)].reshape(-1, 3)
part = np.round(A['_PART'].reshape(len(P), -1)[:, 0]).astype(int); T = D['idx'].reshape(-1, 3)
cam = np.array(R['camera']['placeM'], float); aim = np.array(R['camera']['aimM'], float); pw, ph = R['px']
f = aim - cam; f /= np.linalg.norm(f); r = np.cross(f, [0, 1, 0]); r /= np.linalg.norm(r); u = np.cross(r, f); t = np.tan(np.radians(R['camera']['fovDeg']) / 2)
def px(Q):
    d = Q - cam; z = d @ f; return np.c_[(1 + (d @ r) / (z * t * pw / ph)) * pw / 2, (1 - (d @ u) / (z * t)) * ph / 2, z]
eL = next(n for n in g['nodes'] if n.get('name') == 'eyeball_L')['translation']
print('check: left eyeball by my laying', np.round((W @ np.r_[eL, 1])[:3], 5), 'the record', R['eyeballsMiddlesInTheRoomM']['eyeball_L'])
S = px((np.c_[P, np.ones(len(P))] @ W.T)[:, :3]); print('point %d (part %d) lies at px x %.1f y %.1f of the still, %.1f mm from the eye' % (row, part[row], S[row, 0], S[row, 1], S[row, 2] * 1000))
V = S[T]; lo = V[:, :, :2].min(1); hi = V[:, :, :2].max(1); near = (hi[:, 0] >= x0 - 1) & (lo[:, 0] <= x1 + 1) & (hi[:, 1] >= y0 - 1) & (lo[:, 1] <= y1 + 1)
a, bb, c = V[near, 0], V[near, 1], V[near, 2]; Tn = T[near]; num = np.flatnonzero(near)
det = (bb[:, 1] - c[:, 1]) * (a[:, 0] - c[:, 0]) + (c[:, 0] - bb[:, 0]) * (a[:, 1] - c[:, 1]); faces = det > 0   # y runs down in px: a draw wound against the clock in the room reads det > 0 here
print('triangles near the box %d, facing the eye %d; of the point\'s own %d, facing the eye %d' % (len(Tn), faces.sum(), (Tn == row).any(1).sum(), ((Tn == row).any(1) & faces).sum()))
for y in range(y0, y1):
    for x in range(x0, x1):
        q = (x + 0.5, y + 0.5); ok = faces & (np.abs(det) > 1e-9); dd = np.where(ok, det, 1)
        l1 = ((bb[:, 1] - c[:, 1]) * (q[0] - c[:, 0]) + (c[:, 0] - bb[:, 0]) * (q[1] - c[:, 1])) / dd; l2 = ((c[:, 1] - a[:, 1]) * (q[0] - c[:, 0]) + (a[:, 0] - c[:, 0]) * (q[1] - c[:, 1])) / dd; l3 = 1 - l1 - l2
        m = ok & (l1 >= 0) & (l2 >= 0) & (l3 >= 0)
        if not m.any(): print('x %4d y %4d: no triangle' % (x, y)); continue
        z = np.where(m, 1 / (l1 / a[:, 2] + l2 / bb[:, 2] + l3 / c[:, 2]), np.inf); k = int(z.argmin()); own = (Tn == row).any(1); skin = m & (part[Tn] == 0).all(1)
        zs = z[skin].min() if skin.any() else np.nan; mine = m & own
        print('x %4d y %4d: nearest triangle %5d part %s%s, %.2f mm before the nearest skin; the point\'s own under this px: %s' % (x, y, num[k], sorted(set(part[Tn[k]])), ' HOLDS the point' if own[k] else '', (zs - z[k]) * 1000, ', '.join('%d (%.2f mm %s the skin)' % (num[i], abs(zs - z[i]) * 1000, 'before' if z[i] < zs else 'behind') for i in np.flatnonzero(mine)) or 'none'))
