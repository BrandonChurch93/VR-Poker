# rows_place.py: arithmetic on HELD files (proj.mjs's corners.json of the standing tree, frame 400), nothing run on a page, no picture opened.
# For each corner of the hem's widest ring v 0.1880 that faces the eye: the signed seen distance in px, across the hem's own seen line (+ into
# the cuff, away from the hand), of every ring of the cloth near it at the same place round the arm. Then, by v between rings, where the two
# rows lie now (v 0.1708 and 0.1451) and which v is seen at a given distance. Medians over the middle stretch of lines400.txt and over all three.
import json, numpy as np
T = '/tmp/wp/thr2'; W = 225.0
L4 = dict(l.strip().split('|') for l in open(T + '/lines400.txt') if '|' in l)
for tier, keys in (('rough', (('right', 'right_hand'), ('left', 'left_hand'))), ('film', (('right', 'right_denim_cuff'), ('left', 'left_denim_cuff')))):
    C = json.load(open(T + '/op_%s/corners.json' % tier))['meshes']; A = json.load(open('/tmp/wp/hemr/dump_%s.json' % tier))
    for side, key in keys:
        R = np.array(C[key]['rows']); u = R[:, 1]; vf = R[:, 2]; X = R[:, 3:5]; face = R[:, 6]
        cloth = np.ones(len(R), bool) if not A[key].get('part') else np.array(A[key]['part']['v']).round() == 1
        vs = (1 - vf) if tier == 'film' else (0.9798 - vf) / 0.67; vr = vs.round(4)
        ring = lambda v: np.where(cloth & (np.abs(vr - v) < 0.00015))[0]
        vv = [v for v in sorted(np.unique(vr[cloth])) if len(ring(v)) >= 20 and 0.09 < v < 0.26]
        q = ring(0.1880); q = q[np.argsort(u[q])]; q = q[face[q] > 0]
        P = X[q]; tg = np.gradient(P, axis=0); tg /= (np.linalg.norm(tg, axis=1)[:, None] + 1e-12); nr = np.c_[-tg[:, 1], tg[:, 0]]
        r0 = ring(0.1577 if tier == 'film' else 0.1578); inw = np.array([X[r0[np.argmin(np.abs(u[r0] - u[i]))]] for i in q]) - P
        nr *= np.sign((inw * nr).sum(1))[:, None]
        D = np.array([[((X[rr[np.argmin(np.abs(u[rr] - u[i]))]] - X[i]) * nr[j]).sum() for rr in [ring(v) for v in vv]] for j, i in enumerate(q)])   # corners x rings
        F = np.array([[face[rr[np.argmin(np.abs(u[rr] - u[i]))]] > 0 for rr in [ring(v) for v in vv]] for i in q])
        allx = np.concatenate([np.array([[float(z) for z in p.split(',')] for p in L4['%s, %s' % (side, st)].split(';')])[:, 0] for st in ('first', 'middle', 'last')])
        mx = np.array([[float(z) for z in p.split(',')] for p in L4['%s, middle' % side].split(';')])[:, 0]
        for name, m in (('the middle stretch', (P[:, 0] >= mx.min()) & (P[:, 0] <= mx.max())), ('all three stretches', (P[:, 0] >= allx.min()) & (P[:, 0] <= allx.max()))):
            d = np.median(D[m], axis=0); f = F[m].mean(0); o = np.argsort(vv); va = np.array(vv)[o]; da = d[o]
            at = lambda v: float(np.interp(v, va, da))
            k = (va <= 0.1880) & (va > 0.125); inv = lambda px: float(np.interp(px, da[k][::-1], va[k][::-1]))   # the distance falls as v rises: read it from the hem inward
            print('%s %s, %s (%d corners): rings v and their seen distance from the ring v 0.1880, px, + into the cuff (share of the corners there that face the eye):' % (tier, side, name, m.sum()))
            print('   ' + '; '.join('%.4f %+.1f (%.1f)' % (v, x, s) for v, x, s in zip(va, da, f[o]) if 0.125 < v < 0.23))
            print('   the rows now: v 0.1708 at %+.1f px, v 0.1451 at %+.1f px, apart %.1f px = %.3f W' % (at(0.1708), at(0.1451), at(0.1451) - at(0.1708), (at(0.1451) - at(0.1708)) / W))
            e0 = -at(0.1960)
            for e in (e0 - 2, e0, e0 + 2):
                print('   if the found edge lies %.1f px outside the ring (the ring v 0.1960 lies %.1f px outside): the rows read %.3f and %.3f W in; the copies\' 0.050 to 0.069 W wants v %.4f to %.4f, the copies\' 0.116 to 0.145 W wants v %.4f to %.4f' % (
                    e, e0, (at(0.1708) + e) / W, (at(0.1451) + e) / W, inv(0.050 * W - e), inv(0.069 * W - e), inv(0.116 * W - e), inv(0.145 * W - e)))
