# twins_mm.py TIER: no picture opened, no draw. From the dump of the two hands' meshes (/tmp/wp/hemr/dump_TIER.json: the model's own corners, uv, part):
# on each cuff, at each u of the hem's ring (v 0.1920), the way along the model in mm from the hem's ring to the first row (v 0.1708) and to the
# second (v 0.1451), laid between the rings beside them by v, corner to corner by u (as proj_read.py lays them); the twins' distance (straight, and
# along the rings); the rings' own distances; the girth at the hem's ring. Control: proj_read.py's two columns of mm at the u's it printed.
import json, sys, numpy as np
tier = sys.argv[1]; D = json.load(open('/tmp/wp/hemr/dump_%s.json' % tier))
for key in sorted(D):
    m = D[key]; P = np.array(m['position']['v']).reshape(-1, 3) * 1000; UV = np.array(m['uv']['v']).reshape(-1, 2)
    s = np.ones(len(P), bool) if not m.get('part') else np.array(m['part']['v']).round() == 1
    U = UV[:, 0]; vs = (1 - UV[:, 1]) if tier == 'film' else (0.9798 - UV[:, 1]) / 0.67; vr = vs.round(4)
    def ring(v):
        q = np.where(s & (np.abs(vr - v) < 0.00015))[0]; q = q[np.argsort(U[q])]; return q[np.concatenate(([True], np.diff(U[q]) > 1e-4))]
    vv = sorted(v for v in np.unique(vr[s]) if len(ring(v)) >= 20 and 0.09 < v < 0.21)
    def at(v, i):   # the ring's corner at corner i's u (the ring nearest v)
        v = min(vv, key=lambda x: abs(x - v)); q = ring(v); return P[q[np.argmin(np.abs(U[q] - U[i]))]]
    def row(v, i):
        va = min(x for x in vv if x >= v and x <= 0.1861); vb = max(x for x in vv if x < v); t = (va - v) / (va - vb); return (1 - t) * at(va, i) + t * at(vb, i)
    q = ring(min(vv, key=lambda x: abs(x - 0.1920))); us = U[q] if tier == 'film' else (U[q] * 1280 - 768) / 512
    girth = float(sum(np.linalg.norm(P[q[j]] - P[q[(j + 1) % len(q)]]) for j in range(len(q))))
    rowsout = []
    for i, u in zip(q, us):
        r1, r2 = row(0.1708, i), row(0.1451, i); a, b, c, d = at(0.1860, i), at(0.1578, i), at(0.1296, i), at(0.1014, i)
        rowsout.append((u, np.linalg.norm(r1 - P[i]), np.linalg.norm(r2 - P[i]), np.linalg.norm(r2 - r1), np.linalg.norm(b - r1) + np.linalg.norm(r2 - b),
                        np.linalg.norm(P[i] - a), np.linalg.norm(a - b), np.linalg.norm(b - c), np.linalg.norm(c - d)))
    R = np.array(rowsout)
    print('%s %s: rings at v %s; %d corners on the hem\'s ring; its girth %.1f mm' % (tier, key, ' '.join('%.4f' % v for v in vv), len(q), girth))
    print('   u of the script | hem to first row, mm | hem to second row, mm | twins apart, straight | twins apart along the rings | rings apart: 0.1920 to 0.1860, 0.1860 to 0.1578, 0.1578 to 0.1296, 0.1296 to 0.1014')
    for r in R: print('   %.3f | %.2f | %.2f | %.2f | %.2f | %.2f, %.2f, %.2f, %.2f' % tuple(r))
    for nm, c in (('twins apart, straight', 3), ('twins apart along the rings', 4), ('rings 0.1860 to 0.1578', 6), ('rings 0.1578 to 0.1296', 7), ('rings 0.1296 to 0.1014', 8), ('hem to first row', 1)):
        x = R[:, c]; print('   %s: least %.2f, median %.2f, greatest %.2f mm; u\'s with 7.4 mm or more: %d of %d' % (nm, x.min(), np.median(x), x.max(), int((x >= 7.4).sum()), len(x)))
