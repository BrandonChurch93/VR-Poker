#!/usr/bin/env python3
"""SCRATCH t2_sweep.py <glbio dir> <base glb> <part glb> <row> <record.json>...: by files and kept records alone, no build, no draw,
nothing written, no trial. SECOND PART (after "--": name=x,y,z ...): the same count with the point laid 1, 2, 3 and 4 mm along each named
line of the head's own axes (x to his left, y up, z to his front) in place of the part's move. THIRD PART (a second line under every row, added after my first count proved too wide: "before the skin" there also counts px inside
the open mouth where skin lies far behind): the px where SKIN is the nearest triangle at s 0 and a triangle of the point is the nearest
at this s, and the px the other way. FIRST PART: the part moves ONE point <row> of the head's draw from its place on the base. Here the base's draw is taken
and that one point is laid at shares s = 0, 1/8 ... 8/8 of the part's move (a straight line between the two files' places at rest; the
shapes' steps of the point are the base's, and the tool prints first whether the two files' steps for the point are the same). For each
kept still's record (camera and the head's place in the room as in t2_which.py, the record's face shapes laid) and each s it prints: how
many px, in a box of 20 px each way about the point's place, have as the triangle nearest the eye (read at the px's middle, triangles
facing the eye alone) one that holds the point and stands more than 0.05 mm before the nearest skin (_PART 0) under that px; and how
many of those px are new against s = 0. The teeth's draws are not laid."""
import json, sys, numpy as np
sys.path.insert(0, sys.argv[1]); import glbio
row = int(sys.argv[4]); g, b = glbio.load(sys.argv[2]); D = glbio.read_draw(g, b, 'head'); g2, b2 = glbio.load(sys.argv[3]); D2 = glbio.read_draw(g2, b2, 'head')
A = D['attrs']; P0 = A['POSITION'].astype(float); mv = D2['attrs']['POSITION'].astype(float)[row] - P0[row]
other = np.abs(np.delete(D2['attrs']['POSITION'].astype(float) - P0, row, 0)).max()
dt = max(np.abs(D['targets'][i].reshape(-1, 3)[row] - D2['targets'][D2['names'].index(n)].reshape(-1, 3)[row]).max() for i, n in enumerate(D['names']))
print('the move at rest: %.2f mm (%.2f %.2f %.2f); any other point moved at rest by at most %.4f mm; the point\'s shape steps differ between the files by at most %.4f mm' % (np.linalg.norm(mv) * 1000, *(mv * 1000), other * 1000, dt * 1000))
part = np.round(A['_PART'].reshape(len(P0), -1)[:, 0]).astype(int); T = D['idx'].reshape(-1, 3); own = (T == row).any(1); skin = (part[T] == 0).all(1)
args = sys.argv[5:]; dirs = [('the part\'s move', mv, range(9))]
if '--' in args:
    k = args.index('--'); dirs = [(kv.split('=')[0], np.array(kv.split('=')[1].split(','), float) / np.linalg.norm(np.array(kv.split('=')[1].split(','), float)) * 0.004, (0, 2, 4, 6, 8)) for kv in args[k + 1:]]; args = args[:k]
for rp, (dn, mv, steps) in ((rp, d) for rp in args for d in dirs):
    R = json.load(open(rp)); W = np.array(R['eyeballsInTheRoom']['eyeball_L']['hangsOnWorld'], float).reshape(4, 4).T
    cam = np.array(R['camera']['placeM'], float); aim = np.array(R['camera']['aimM'], float); pw, ph = R['px']
    f = aim - cam; f /= np.linalg.norm(f); r = np.cross(f, [0, 1, 0]); r /= np.linalg.norm(r); u = np.cross(r, f); t = np.tan(np.radians(R['camera']['fovDeg']) / 2)
    print('==', dn, '|', R['face'].get('name'), 'at', R['camera']['fovDeg'], 'degrees; the head file in the record', R['head']['sha256'][:8]); base = None
    for s8 in steps:
        P = P0.copy()
        for n, w in R['face']['shapes'].items():
            if n in D['names'] and w: P += w * D['targets'][D['names'].index(n)].reshape(-1, 3)
        P[row] += mv * s8 / 8; Q = (np.c_[P, np.ones(len(P))] @ W.T)[:, :3] - cam; z = Q @ f
        S = np.c_[(1 + (Q @ r) / (z * t * pw / ph)) * pw / 2, (1 - (Q @ u) / (z * t)) * ph / 2, z]
        if s8 == 0: cx, cy = int(S[row, 0]), int(S[row, 1])
        V = S[T]; lo = V[:, :, :2].min(1); hi = V[:, :, :2].max(1); near = (hi[:, 0] >= cx - 21) & (lo[:, 0] <= cx + 21) & (hi[:, 1] >= cy - 21) & (lo[:, 1] <= cy + 21)
        a, bb, c = V[near, 0], V[near, 1], V[near, 2]; o = own[near]; sk = skin[near]
        det = (bb[:, 1] - c[:, 1]) * (a[:, 0] - c[:, 0]) + (c[:, 0] - bb[:, 0]) * (a[:, 1] - c[:, 1]); ok = det > 1e-9; dd = np.where(ok, det, 1); got = set(); mine_ = set(); skin_ = set()
        for y in range(cy - 20, cy + 21):
            for x in range(cx - 20, cx + 21):
                l1 = ((bb[:, 1] - c[:, 1]) * (x + .5 - c[:, 0]) + (c[:, 0] - bb[:, 0]) * (y + .5 - c[:, 1])) / dd; l2 = ((c[:, 1] - a[:, 1]) * (x + .5 - c[:, 0]) + (a[:, 0] - c[:, 0]) * (y + .5 - c[:, 1])) / dd; l3 = 1 - l1 - l2
                m = ok & (l1 >= 0) & (l2 >= 0) & (l3 >= 0)
                if not m.any(): continue
                zz = np.where(m, 1 / (l1 / a[:, 2] + l2 / bb[:, 2] + l3 / c[:, 2]), np.inf); k = int(zz.argmin()); ms = m & sk
                if o[k] and ms.any() and (zz[ms].min() - zz[k]) * 1000 > 0.05: got.add((x, y))
                if o[k]: mine_.add((x, y))
                if sk[k]: skin_.add((x, y))
        if base is None: base = got; bskin = skin_; bmine = mine_
        print('  s %d/8 (%.1f mm): point at px %.1f, %.1f; px where its triangle is nearest and before the skin %3d; new against s 0: %3d; gone against s 0: %3d' % (s8, np.linalg.norm(mv) * 1000 * s8 / 8, S[row, 0], S[row, 1], len(got), len(got - base), len(base - got)))
        print('      THIRD PART: px where skin is nearest at s 0 and a triangle of the point is nearest here: %d; px where a triangle of the point is nearest at s 0 and skin is nearest here: %d' % (len(mine_ & bskin), len(bmine & skin_)))
