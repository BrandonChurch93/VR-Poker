# proj_thread.py TIER STILL: the still beside the geometry. At each seen corner of the hem's ring at v 0.1920 (proj.mjs's corners.json), the
# still's red less blue is read along the line square to the hem's seen line, into the cuff, 0 to 0.26 W (W 225 px), each step the median of
# 9 px along the hem; the tops (red less blue 8 or more over the line's median) are printed in W in, beside where the geometry lays the first
# and the second row on that same line (the row's own corner to corner line, cut by the line square to the hem).
import json, sys, numpy as np
from PIL import Image
from scipy import ndimage as ndi
tier, still = sys.argv[1], sys.argv[2]; C = json.load(open('/tmp/wp/thr2/op_%s/corners.json' % tier))['meshes']; D = json.load(open('/tmp/wp/hemr/dump_%s.json' % tier)); W = 225.0
im = np.asarray(Image.open(still).convert('RGB'), dtype=float); rb = im[:, :, 0] - im[:, :, 2]
for key in sorted(C):
    R = np.array(C[key]['rows']); m = D[key]; s = np.ones(len(R), bool) if not m.get('part') else np.array(m['part']['v']).round() == 1
    U = R[:, 1]; vs = (1 - R[:, 2]) if tier == 'film' else (0.9798 - R[:, 2]) / 0.67; vr = vs.round(4); xy = R[:, 3:5]; fac = R[:, 6]
    def ring(v):
        q = np.where(s & (np.abs(vr - v) < 0.00015))[0]; q = q[np.argsort(U[q])]; return q[np.concatenate(([True], np.diff(U[q]) > 1e-4))]
    vv = sorted(v for v in np.unique(vr[s]) if len(ring(v)) >= 20 and 0.09 < v < 0.21)
    def rowline(v):
        va = min(x for x in vv if x >= v and x <= 0.1861); vb = max(x for x in vv if x < v); qa, qb = ring(va), ring(vb); t = (va - v) / (va - vb)
        return np.array([(1 - t) * xy[i] + t * xy[qb[np.argmin(np.abs(U[qb] - U[i]))]] for i in qa if fac[i] > -0.2])   # the half that faces the eye
    def cut(P0, n, line):   # where the ray P0 + a n meets the row's line: the least a over 0
        best = None
        for A, B in zip(line[:-1], line[1:]):
            d = B - A; M = np.array([[n[0], -d[0]], [n[1], -d[1]]])
            if abs(np.linalg.det(M)) < 1e-9: continue
            a, b = np.linalg.solve(M, A - P0)
            if a > 0 and -0.02 <= b <= 1.02 and (best is None or a < best): best = a
        return best
    q = ring(0.1920); q0 = ring(0.1860); L1, L2 = rowline(0.1708), rowline(0.1451); print('%s %s: x px | facing | geometry: first row, second row (W in from the ring at v 0.1920) | the still\'s tops (W in) and their red less blue over the line\'s median'.replace("\\'", "'") % (tier, key))
    for j in range(1, len(q) - 1):
        i = q[j]; f = fac[q0[np.argmin(np.abs(U[q0] - U[i]))]]
        if f <= 0.1 or not (0 < xy[i, 0] < im.shape[1] - 1): continue
        t = xy[q[j + 1]] - xy[q[j - 1]]; t = t / (np.linalg.norm(t) + 1e-9); n = np.array([-t[1], t[0]])
        if np.dot(xy[q0[np.argmin(np.abs(U[q0] - U[i]))]] - xy[i], n) < 0: n = -n   # into the cuff: toward the same u on the ring at v 0.1860
        a = np.arange(0, 0.26 * W, 0.5)
        prof = []
        for x in a:
            ys = [xy[i, 1] + x * n[1] + k * t[1] for k in range(-4, 5)]; xs = [xy[i, 0] + x * n[0] + k * t[0] for k in range(-4, 5)]; prof.append(np.median(ndi.map_coordinates(rb, [ys, xs], order=1)))
        prof = np.array(prof); base = np.median(prof); tops = [(a[k] / W, prof[k] - base) for k in range(2, len(a) - 2) if prof[k] - base >= 8 and prof[k] >= prof[k - 1] and prof[k] > prof[k + 1] and prof[k] >= prof[k - 2] and prof[k] >= prof[k + 2]]
        g1, g2 = cut(xy[i], n, L1), cut(xy[i], n, L2)
        print('   %6.0f | %.2f | %s, %s | %s' % (xy[i, 0], f, '%.3f' % (g1 / W) if g1 else 'none', '%.3f' % (g2 / W) if g2 else 'none', '; '.join('%.3f (+%.0f)' % x for x in tops) or 'none'))
