# way_seen.py: arithmetic on HELD files, nothing run on a page, no picture opened. From the standing tree's corners as the seat sees them at
# rest, frame 400 (proj.mjs's corners.json of op_rough and op_film: each cuff corner's u, v, px, facing), the SEEN way, in px across the hem's own
# seen line, from a ring of the cuff to the first stitch row's place (v 0.1708, between the two rings beside it, by v), at each corner of the
# ring that faces the eye; then the median in each of lines400.txt's three stretches (by x), and the slide of the first and the last stretch
# against the middle one, in W (225 px). Rings: the hem's widest ring v 0.1880 (it holds the wave on the standing tree) and the flat ring
# v 0.1860 (no wave: what the seat's view and the page's own reshaping give with no wave at all), the latter also scaled by the two ways' lengths.
import json, numpy as np
T = '/tmp/wp/thr2'; W = 225.0
L4 = dict(l.strip().split('|') for l in open(T + '/lines400.txt') if '|' in l)
for tier, keys in (('rough', (('right', 'right_hand'), ('left', 'left_hand'))), ('film', (('right', 'right_denim_cuff'), ('left', 'left_denim_cuff')))):
    C = json.load(open(T + '/op_%s/corners.json' % tier))['meshes']
    for side, key in keys:
        R = np.array(C[key]['rows']); u = R[:, 1]; vf = R[:, 2]; X = R[:, 3:5]; face = R[:, 6]
        vs = (1 - vf) if tier == 'film' else (0.9798 - vf) / 0.67; vr = vs.round(4)
        ring = lambda v: np.where(np.abs(vr - v) < 0.00015)[0]
        vv = sorted(v for v in np.unique(vr) if len(ring(v)) >= 20 and 0.10 < v < 0.19); va = min(v for v in vv if v >= 0.1708); vb = max(v for v in vv if v < 0.1708)
        qa, qb = ring(va), ring(vb); t = (va - 0.1708) / (va - vb)
        out = {}
        for v0 in (0.1880, 0.1860):
            q = ring(v0); q = q[np.argsort(u[q])]; q = q[face[q] > 0]
            if len(q) < 6: out[v0] = None; continue
            P = X[q]; tg = np.gradient(P, axis=0); tg /= np.linalg.norm(tg, axis=1)[:, None]; nr = np.c_[-tg[:, 1], tg[:, 0]]
            near = lambda qq, i: X[qq[np.argmin(np.abs(u[qq] - u[i]))]]
            row = np.array([(1 - t) * near(qa, i) + t * near(qb, i) for i in q]); d = np.abs(((row - P) * nr).sum(1))
            med = {}
            for st in ('first', 'middle', 'last'):
                pts = np.array([[float(z) for z in p.split(',')] for p in L4['%s, %s' % (side, st)].split(';')]); m = (P[:, 0] >= pts[:, 0].min()) & (P[:, 0] <= pts[:, 0].max())
                med[st] = (np.median(d[m]) if m.sum() else np.nan, int(m.sum()))
            out[v0] = med
        pr = lambda m: 'first %.2f px (%d corners), middle %.2f (%d), last %.2f (%d) | first against the middle %+.4f W, last against the middle %+.4f W' % (
            m['first'][0], m['first'][1], m['middle'][0], m['middle'][1], m['last'][0], m['last'][1], (m['first'][0] - m['middle'][0]) / W, (m['last'][0] - m['middle'][0]) / W)
        print('%s %s (rings v %.4f, %.4f beside the row):' % (tier, side, va, vb))
        for v0 in (0.1880, 0.1860):
            print('  the ring v %.4f: %s' % (v0, pr(out[v0]) if out[v0] else 'under 6 corners face the eye'))
        if out[0.1880] and out[0.1860]:
            a, b = out[0.1880], out[0.1860]; k = np.nanmedian([a[s][0] for s in a]) / np.nanmedian([b[s][0] for s in b])
            print('  the flat ring\'s slides scaled by the two ways\' lengths (x %.2f): first against the middle %+.4f W, last against the middle %+.4f W' % (k, k * (b['first'][0] - b['middle'][0]) / W, k * (b['last'][0] - b['middle'][0]) / W))
