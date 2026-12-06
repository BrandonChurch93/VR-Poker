"""Which of the head's triangles that go are NOT covered by the reduced piece: they stay, so the eye does not look through the head there.

    python3 -B ear_cover.py --head <head.glb> --tier film --work <folder of ear_cut.* and ear_low.*> [--within 0.05]

A triangle of the head that goes (ear_cut.py's `goes`) is covered if, for each of seven places inside it (its middle and six places between the middle
and its corners and sides; --need: how many of the seven, default all), the nearest place on the reduced piece (its welded points at the head's own places)
is not on the piece's rim: it lies at least --within mm from every rim edge. The others are written into ear_low.<tier>.<side>.npz as `stays` (the head's triangle
numbers); ear_in_head.py leaves them in the head. They are the head's own old net at the piece's edge under his hair, where the piece's lap falls short.
"""
import sys, os, json, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import ear_glbio as g
from ear_surf import Surf
a = sys.argv[1:]; arg = dict(zip(a[0::2], a[1::2])); W = arg['--work']; tier = arg['--tier']; within = float(arg.get('--within', 0.05))
BW = np.array([[1, 1, 1], [3, 1, 1], [1, 3, 1], [1, 1, 3], [2, 2, 1], [2, 1, 2], [1, 2, 2]], np.float64); BW /= BW.sum(1, keepdims=True); need = int(arg.get('--need', len(BW)))
J, B = g.load(arg['--head']); M = g.read_mesh(J, B, 'head'); Q = M['P'] * 1000.0; HT = M['T']; out = {}
for nm in ('hisLeft', 'hisRight'):
    Z = np.load('%s/ear_cut.%s.%s.npz' % (W, tier, nm)); f = '%s/ear_low.%s.%s.npz' % (W, tier, nm); L = dict(np.load(f)); co = L['co'].astype(np.float64).copy(); w = L['weld']; co[w >= 0] = Q[w[w >= 0]]; tri = L['tri'].astype(np.int64)
    tu = tri[np.unique(np.sort(tri, 1), axis=0, return_index=True)[1]]      # a triangle and its twin (ear_reduce.py --twin) are one for the rim
    e = np.sort(np.r_[tu[:, [0, 1]], tu[:, [1, 2]], tu[:, [2, 0]]], 1); u, c = np.unique(e, axis=0, return_counts=True); rim = u[c == 1]; A = co[rim[:, 0]]; D = co[rim[:, 1]] - A; L2 = np.maximum((D * D).sum(1), 1e-12)
    S = Surf(co, tri, 12); goes = Z['goes']; p = Q[HT[goes]]; smp = np.einsum('sk,tkc->tsc', BW, p).reshape(-1, 3); d, cp, _ = S.closest(smp)
    dr = np.full(len(cp), 1e9)
    for i0 in range(0, len(cp), 2000):
        V = cp[i0:i0 + 2000]; t = np.clip(((V[:, None] - A[None]) * D[None]).sum(2) / L2[None], 0, 1); dr[i0:i0 + 2000] = np.linalg.norm(V[:, None] - (A[None] + t[:, :, None] * D[None]), axis=2).min(1)
    cov = (dr > within).reshape(-1, len(BW)).sum(1) >= need; stays = goes[~cov]; L['stays'] = stays.astype(np.int64); np.savez(f, **L)
    out[nm] = dict(headTrianglesThatWent=int(len(goes)), ofThoseNotCoveredByThePieceThatStay=int(len(stays)), theirAreaMm2=round(float(np.linalg.norm(np.cross(p[~cov][:, 1] - p[~cov][:, 0], p[~cov][:, 2] - p[~cov][:, 0]), axis=1).sum() / 2), 1))
print(json.dumps(dict(tool='ear_cover.py', tier=tier, withinMm=within, sides=out)))
