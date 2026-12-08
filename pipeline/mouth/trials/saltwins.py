#!/usr/bin/env python3
"""saltwins.py <head.glb> <fitted.glb>: B3762 (2), does the fit move a lid's point. For each skin point (_PART 0) of the head in the two eyes' boxes (sallids.py's boxes) and
of the whole skin: is there a skin point of the fitted file with the same rest place and the same step in every shape, to 0.0005 mm; and the other way round. Coincident
points with different steps are thereby told apart, which a nearest-place match cannot do. No draw."""
import sys, numpy as np
sys.path.insert(0, '/tmp/mi'); sys.path.insert(0, 'pipeline/mouth/trials')
from sallids import load
from scipy.spatial import cKDTree
A, B = load(sys.argv[1]), load(sys.argv[2]); names = sorted(set(A[2]) & set(B[2])); print(f"shapes compared {len(names)}; in one file alone: {sorted(set(A[2]) ^ set(B[2]))}")
def vec(H):
    s = np.nonzero(H[1] == 0)[0]; return s, np.concatenate([H[0][s]] + [H[2][n][s] for n in names], axis=1)
sa, va = vec(A); sb, vb = vec(B)
def lone(v1, v2):
    t = cKDTree(v2[:, :3]); out = np.zeros(len(v1), bool); worst = np.zeros(len(v1))
    for i, js in enumerate(t.query_ball_point(v1[:, :3], 5e-7)):
        d = np.abs(v2[js] - v1[i]).max(1) if js else np.array([np.inf]); worst[i] = d.min(); out[i] = d.min() > 5e-7
    return out, worst
la, wa = lone(va, vb); lb, wb = lone(vb, va)
for side in ('L', 'R'):
    ec = A[3]['eyeball_' + side]
    for nm, s, v, l, w in (('head', sa, va, la, wa), ('fitted', sb, vb, lb, wb)):
        sel = (np.abs(v[:, 0] - ec[0]) < 0.022) & (np.abs(v[:, 1] - ec[1]) < 0.016) & (v[:, 2] > ec[2] - 0.015)
        print(f"eye {side}'s lids, the {nm}'s {int(sel.sum())} skin points: without a twin in the other file {int(l[sel].sum())}" + (f" (nearest twin differs by {np.where(np.isfinite(w[sel][l[sel]]), w[sel][l[sel]], -1).max() * 1000:.4f} mm at most; -0.001 = no point at that place)" if l[sel].any() else ""))
print(f"the whole skin: the head's {len(sa)} points, without a twin {int(la.sum())}; the fitted's {len(sb)} points, without a twin {int(lb.sum())}")
