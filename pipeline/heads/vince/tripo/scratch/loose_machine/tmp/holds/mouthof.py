"""mouthof.py <glb>...: the holds tool's "between the lips" (mean of the points mouthRollUpper / mouthRollLower move over half their most), read over all points and over one point a place."""
import sys, numpy as np
sys.dont_write_bytecode = True
sys.path.insert(0, '/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo')
import pick_seat as ps
for f in sys.argv[1:]:
    head, g = ps.load(f)
    P = head.P
    def lip(nm, one):
        d = np.linalg.norm(head.posed({nm: 1.0}) - P, axis=1); idx = np.where(d > d.max() / 2)[0]
        if one:
            _, u = np.unique(np.round(P[idx] * 1e7).astype(np.int64), axis=0, return_index=True); idx = idx[u]
        return P[idx]
    for one in (False, True):
        up, lo = lip('mouthRollUpper', one), lip('mouthRollLower', one)
        m = (up.mean(0) + lo.mean(0)) / 2
        print(f.split('/')[-3][:9], 'one a place' if one else 'all points ', 'upper', len(up), 'lower', len(lo), 'between the lips mm', np.round(m * 1e3, 2), 'frontmost', np.round(np.r_[up, lo].max(0) * 1e3, 2))
