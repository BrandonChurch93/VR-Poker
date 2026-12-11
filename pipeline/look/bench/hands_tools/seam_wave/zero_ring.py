# zero_ring.py: arithmetic on HELD files, nothing run on a page, no picture opened. Where does the tool's own zero lie against the cloth's rings?
# The kept lay of the standing hem at rest, frame 400 (hem_rows_f.py's fitd_rough and fitd_film: for each 1 px column along lines400.txt's whole
# line, how far along the line's normal, + toward the sleeve, the tool laid its zero), set in the still by the tool's own walk (the same lines of
# hem_rows.py: the line walked in 1 px steps, its normal from the walk blurred 4 px), against the seen places of the standing tree's corners
# (proj.mjs's corners.json). For each column: the distance from the zero's place to each ring's seen line (its corners that face the eye, in
# order round the arm), signed along the tool's normal: + = the ring lies farther toward the sleeve than the zero. Medians over the columns of
# each stretch of lines400.txt (by x), and the seen way from the zero to the first stitch row's place (v 0.1708, between the rings beside it).
import json, numpy as np
from scipy import ndimage as ndi
T = '/tmp/wp/thr2'; W = 225.0
L4 = dict(l.strip().split('|') for l in open(T + '/lines400.txt') if '|' in l)
def cross(p, n, poly):       # the place where the line through p along n meets the ring's seen line: the signed way along n, nearest to p
    best = None
    for a, b in zip(poly[:-1], poly[1:]):
        ab = b - a; den = n[0] * ab[1] - n[1] * ab[0]
        if abs(den) < 1e-9: continue
        ap = a - p; s = (ap[0] * ab[1] - ap[1] * ab[0]) / den; k = (ap[0] * n[1] - ap[1] * n[0]) / den
        if -0.02 <= k <= 1.02 and (best is None or abs(s) < abs(best)): best = s
    return np.nan if best is None else best
for tier, keys in (('rough', (('right', 'right_hand'), ('left', 'left_hand'))), ('film', (('right', 'right_denim_cuff'), ('left', 'left_denim_cuff')))):
    C = json.load(open(T + '/op_%s/corners.json' % tier))['meshes']; A = json.load(open('/tmp/wp/hemr/dump_%s.json' % tier))
    for side, key in keys:
        R = np.array(C[key]['rows']); u = R[:, 1]; vf = R[:, 2]; X = R[:, 3:5]; face = R[:, 6]
        cloth = np.ones(len(R), bool) if not A[key].get('part') else np.array(A[key]['part']['v']).round() == 1
        vs = (1 - vf) if tier == 'film' else (0.9798 - vf) / 0.67; vr = vs.round(4)
        def poly(v):
            q = np.where(cloth & (np.abs(vr - v) < 0.00015))[0]; q = q[np.argsort(u[q])]; q = q[face[q] > 0]; return X[q]
        rv = [v for v in sorted(np.unique(vr[cloth])) if (cloth & (np.abs(vr - v) < 0.00015)).sum() >= 20 and 0.12 < v < 0.206]
        P = np.array([[float(z) for z in p.split(',')] for p in L4['%s, whole' % side].split(';')]); fit = np.load('%s/fitd_%s/%s.npy' % (T, tier, side))
        seg = np.linalg.norm(np.diff(P, axis=0), axis=1); cum = np.concatenate([[0], np.cumsum(seg)])
        s = np.arange(0, cum[-1], 1.0); x = np.interp(s, cum, P[:, 0]); y = np.interp(s, cum, P[:, 1])
        tx = np.gradient(ndi.gaussian_filter1d(x, 4)); ty = np.gradient(ndi.gaussian_filter1d(y, 4)); n = np.hypot(tx, ty); tx, ty = tx / n, ty / n
        N = np.c_[-ty, tx]; assert len(fit) == len(s), (len(fit), len(s)); Z = np.c_[x, y] + fit[:, None] * N
        D = {v: np.array([cross(Z[i], N[i], poly(v)) for i in range(len(s))]) for v in rv}
        va = min(v for v in rv if v >= 0.1708); vb = max(v for v in rv if v < 0.1708); k = (va - 0.1708) / (va - vb); row = (1 - k) * D[va] + k * D[vb]
        print('%s %s: %d columns; the tool laid its zero %+.1f to %+.1f px from lines400.txt\'s line (median %+.1f), + toward the sleeve' % (tier, side, len(s), fit.min(), fit.max(), np.median(fit)))
        way = {}
        for st in ('first', 'middle', 'last'):
            px = np.array([[float(z) for z in p.split(',')] for p in L4['%s, %s' % (side, st)].split(';')])[:, 0]; m = (x >= px.min()) & (x <= px.max())
            way[st] = -np.nanmedian(row[m])
            print('   %-6s (%3d columns): the rings from the zero, px, + toward the sleeve: %s | the first row %.1f px in = %.3f W' % (
                st, m.sum(), '; '.join('v %.4f %+.1f' % (v, np.nanmedian(D[v][m])) for v in rv if v > 0.18), way[st], way[st] / W))
        allm = np.zeros(len(s), bool)
        for st in ('first', 'middle', 'last'):
            px = np.array([[float(z) for z in p.split(',')] for p in L4['%s, %s' % (side, st)].split(';')])[:, 0]; allm |= (x >= px.min()) & (x <= px.max())
        vin = np.array([v for v in rv if v <= 0.1880]); din = np.array([-np.nanmedian(D[v][allm]) for v in vin]); o = np.argsort(din); inv = lambda d: float(np.interp(d, din[o], vin[o]))
        print('   all three stretches: the rows now %.3f and %.3f W in from the zero; seen at the copies\' 0.050 to 0.069 W in: v %.4f to %.4f (%.3f to %.3f of the cuff\'s length); at the copies\' 0.116 to 0.145 W in: v %.4f to %.4f (%.3f to %.3f)' % (
            float(np.interp(0.1708, vin, din)) / W, float(np.interp(0.1451, vin, din)) / W, inv(0.069 * W), inv(0.050 * W), (inv(0.069 * W) - 0.008) / 0.184, (inv(0.050 * W) - 0.008) / 0.184, inv(0.145 * W), inv(0.116 * W), (inv(0.145 * W) - 0.008) / 0.184, (inv(0.116 * W) - 0.008) / 0.184))
        print('   the first row\'s seen way from the tool\'s zero: first against the middle %+.4f W, last against the middle %+.4f W' % ((way['first'] - way['middle']) / W, (way['last'] - way['middle']) / W))
