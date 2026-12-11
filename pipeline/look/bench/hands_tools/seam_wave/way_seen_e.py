# way_seen_e.py EDGE: as way_seen_b.py, with the ring v EDGE in the hem's ring's place as the edge (0.1960 is the foot of the hem's step, where rows_place.py's sum puts the edge the tool finds).
# way_seen_b.py: arithmetic on HELD files, nothing run on a page, no picture opened. As way_seen.py (the SEEN way in px from the hem's widest
# ring v 0.1880 to the first stitch row's place v 0.1708, at each corner of the ring that faces the eye, its median in each of lines400.txt's three
# stretches, and the slide of the first and the last stretch against the middle in W = 225 px), on the standing tree AND on the seam build.
# The build's corners were never placed in a still (proj.mjs was not run on it), so each is placed by arithmetic: the standing tree's seen place
# of that corner (proj.mjs's corners.json, frame 400), moved by the corner's move on the page (dump.mjs: the build's dump less the standing
# tree's) through the cloth's own local map from the page's corners to the still (least squares on the cloth corners within 12 mm of it).
# That map takes the cloth near the hem as moving stiffly with the arm's bones at rest; where that does not hold the placing is off.
import json, numpy as np
import sys
T = '/tmp/wp/thr2'; W = 225.0; EDGE = float(sys.argv[1]) if len(sys.argv) > 1 else 0.1880
L4 = dict(l.strip().split('|') for l in open(T + '/lines400.txt') if '|' in l)
for tier, keys in (('rough', (('right', 'right_hand'), ('left', 'left_hand'))), ('film', (('right', 'right_denim_cuff'), ('left', 'left_denim_cuff')))):
    C = json.load(open(T + '/op_%s/corners.json' % tier))['meshes']; A = json.load(open('/tmp/wp/hemr/dump_%s.json' % tier)); B = json.load(open('/tmp/wp/seam/dp_build/dump_%s.json' % tier))
    for side, key in keys:
        R = np.array(C[key]['rows']); u = R[:, 1]; vf = R[:, 2]; X = R[:, 3:5]; face = R[:, 6]
        Ga = np.array(A[key]['position']['v']).reshape(-1, 3); Gb = np.array(B[key]['position']['v']).reshape(-1, 3)
        cloth = np.ones(len(Ga), bool) if not A[key].get('part') else np.array(A[key]['part']['v']).round() == 1
        vs = (1 - vf) if tier == 'film' else (0.9798 - vf) / 0.67; vr = vs.round(4)
        ring = lambda v: np.where(cloth & (np.abs(vr - v) < 0.00015))[0]
        vv = sorted(v for v in np.unique(vr[cloth]) if len(ring(v)) >= 20 and 0.10 < v < 0.19); va = min(v for v in vv if v >= 0.1708); vb = max(v for v in vv if v < 0.1708)
        qa, qb = ring(va), ring(vb); t = (va - 0.1708) / (va - vb)
        q = ring(EDGE); q = q[np.argsort(u[q])]; q = q[face[q] > 0]
        Xb = X.copy(); res = []
        for i in q:
            nb = np.where(cloth & (np.linalg.norm(Ga - Ga[i], axis=1) < 0.012))[0]
            M = np.c_[Ga[nb] - Ga[i], np.ones(len(nb))]; sol, *_ = np.linalg.lstsq(M, X[nb], rcond=None); res.append(np.abs(M @ sol - X[nb]).max())
            Xb[i] = X[i] + (Gb[i] - Ga[i]) @ sol[:3]
        def read(XX):
            P = XX[q]; tg = np.gradient(P, axis=0); tg /= (np.linalg.norm(tg, axis=1)[:, None] + 1e-12); nr = np.c_[-tg[:, 1], tg[:, 0]]
            near = lambda qq, i: XX[qq[np.argmin(np.abs(u[qq] - u[i]))]]
            row = np.array([(1 - t) * near(qa, i) + t * near(qb, i) for i in q]); d = np.abs(((row - P) * nr).sum(1)); med = {}
            for st in ('first', 'middle', 'last'):
                pts = np.array([[float(z) for z in p.split(',')] for p in L4['%s, %s' % (side, st)].split(';')]); m = (P[:, 0] >= pts[:, 0].min()) & (P[:, 0] <= pts[:, 0].max())
                med[st] = (np.median(d[m]) if m.sum() else np.nan, int(m.sum()))
            return med
        pr = lambda m: 'first %.2f px (%d corners), middle %.2f (%d), last %.2f (%d) | first against the middle %+.4f W, last against the middle %+.4f W' % (
            m['first'][0], m['first'][1], m['middle'][0], m['middle'][1], m['last'][0], m['last'][1], (m['first'][0] - m['middle'][0]) / W, (m['last'][0] - m['middle'][0]) / W)
        print('%s %s: %d corners of the ring v %.4f face the eye; the local map misses a neighbour\'s seen place by up to %.2f px; the build moves these corners by up to %.2f px in the still' % (tier, side, len(q), EDGE, max(res), np.linalg.norm(Xb[q] - X[q], axis=1).max()))
        print('  standing: %s' % pr(read(X))); print('  build:    %s' % pr(read(Xb)))
