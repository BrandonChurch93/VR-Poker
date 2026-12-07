"""mktable.py : the 'cards' pose (head level, straight) of both tiers' dumps -> neckMm rows (the two sides' mean, the two tiers' least), angles 30..180 by 15"""
import sys, json, numpy as np
from glbpos import mesh_positions
ANG = list(range(30, 181, 15)); N = '/home/user/workspace/VR-Poker/public/assets/men'
def cut(V, T, y):
    A = V[T]; d = A[:, :, 1] - y; segs = []
    for i, j in ((0, 1), (1, 2), (2, 0)):
        m = (d[:, i] * d[:, j]) < 0; t = d[m, i] / (d[m, i] - d[m, j]); segs.append(A[m, i] + (A[m, j] - A[m, i]) * t[:, None])
    return np.concatenate(segs)
tabs = {}; CZ = float(sys.argv[1])
for tier, rib in (('rough', 'rows:donnie_body:3312:4032'), ('film', 'mesh:donnie_jacket_rib')):
    dump = f'/tmp/gen/ring/now/dump.{tier}'; meta = json.load(open(dump + '/dump.meta.json')); off = 0; D = {}
    for s in meta['sel']:
        n = len(s['pointRows']); D[s['name']] = (off, n, np.array(s['pointRows']), np.array(s['trianglesRowAndCorners']).reshape(-1, 4)); off += n
    if rib.startswith('rows'): _, dn, f, t = rib.split(':')
    else: dn, f, t = rib[5:], 0, 10**9
    o, n, rows, Q = D[dn]; R = mesh_positions(f'{N}/donnie-body.{tier}.glb', dn)[0][rows] * 1000.0
    q = Q[(Q[:, 0] >= int(f)) & (Q[:, 0] < int(t))]; idx = np.unique(q[:, 1:]); Rr = R[idx]; top = Rr[:, 1].max(); keep = Rr[:, 1] > top - 80; idx = idx[keep]; Rr = Rr[keep]
    cz = CZ; y0, y1 = 1080.5, 1132.0; ho, hn, _, HQ = D['head']; HT = HQ[:, 1:]
    P = np.fromfile(f'{dump}/cards.f32', np.float32).reshape(-1, 3).astype(float)
    A = P[o + idx]; ca, cr = A.mean(0), Rr.mean(0); U, S, Vt = np.linalg.svd((A - ca).T @ (Rr - cr)); d = np.sign(np.linalg.det(U @ Vt)); M = U @ np.diag([1, 1, d]) @ Vt
    H = (P[ho:ho + hn] - ca) @ M + cr; tab = []
    for k in range(7):
        c = cut(H, HT, y0 + (y1 - y0) * k / 6); a = np.degrees(np.arctan2(c[:, 0], c[:, 2] - cz)); r = np.hypot(c[:, 0], c[:, 2] - cz); row = []
        for a0 in ANG:
            v = [r[np.abs((a - sg * a0 + 180) % 360 - 180) < 4].max() for sg in (-1, 1) if (np.abs((a - sg * a0 + 180) % 360 - 180) < 4).any()]
            row.append(float(np.mean(v)))
        tab.append(row)
    tabs[tier] = np.array(tab); print(tier, 'collar middle z', round(cz, 2), 'collar y', Rr[:, 1].min().round(1), Rr[:, 1].max().round(1), 'points', len(idx)); print(np.round(tabs[tier], 1))
T = np.fmin(tabs['rough'], tabs['film'])
T[6] = np.minimum(T[6], T[5] + (T[5] - T[4]))            # the top row: the jaw and the hair are not the neck; no wider than the row under it grew
for k in range(7):                                         # a hole in a row: the mean of its neighbours
    for i in range(T.shape[1]):
        if np.isnan(T[k, i]): T[k, i] = np.nanmean([T[k, max(i - 1, 0)], T[k, min(i + 1, T.shape[1] - 1)]])
S = T.copy(); S[:, 1:-1] = (T[:, :-2] + 2 * T[:, 1:-1] + T[:, 2:]) / 4   # smoothed once along the angle (1, 2, 1)
print('raw least of the two tiers'); print(np.round(T, 1)); T = np.round(S * 2) / 2; print('smoothed, rounded to 0.5'); print(T)
json.dump(dict(anglesDeg=ANG, neckMm=T.tolist(), middleZmm=CZ), open('/tmp/gen/ring/neck_table.json', 'w'))
