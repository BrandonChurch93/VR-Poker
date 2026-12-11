# zero_stretch.py: arithmetic on HELD files, nothing run on a page, no picture opened. Each stretch's OWN zero against the foot's ring.
# X = the first stitch row's place in px from the stretch's own zero, from the held print of the (SW2) read by the old tool
# (/tmp/wp/seam/st_TIER/raw_as_it_stands.txt: the first top of red less blue at 0.07 W in or more); Y = the seen way from the foot's
# ring (v 0.1960) to the first row's place (v 0.1708) along the tool's normal over the stretch's columns (as zero_ring.py walks them;
# the whole line's kept zero is only the place the way is taken from and drops out of the sum). Y - X = how far the foot's ring lies
# to the sleeve's side of the stretch's own zero. Forecast: ZERO_STRETCH_FORECAST.md, pushed before this was run.
import json, re, numpy as np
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
        raw = open('/tmp/wp/seam/st_%s/raw_as_it_stands.txt' % tier).read().splitlines(); Xr = {}; allp = {}
        for i, l in enumerate(raw):
            mm = re.match(r'\S+ (left|right), (\w+):', l)
            if mm and mm.group(1) == side:
                pk = [(float(a), float(b)) for a, b in re.findall(r'([0-9.]+) px = ([0-9.]+) W in', raw[i + 1])]; allp[mm.group(2)] = pk
                Xr[mm.group(2)] = next(a for a, b in pk if b >= 0.07)
        vf_ = min(v for v in rv if abs(v - 0.196) < 0.0006); Y = {}; out = {}
        for st in ('first', 'middle', 'last'):
            px = np.array([[float(z) for z in p.split(',')] for p in L4['%s, %s' % (side, st)].split(';')])[:, 0]; m = (x >= px.min()) & (x <= px.max())
            Y[st] = float(np.nanmedian(D[vf_][m] - row[m])); out[st] = Y[st] - Xr[st]
            print('%s %s %-6s: X %.1f px (tops read: %s); Y %.1f px; the foot\'s ring lies %+.1f px to the sleeve\'s side of this stretch\'s own zero' % (
                tier, side, st, Xr[st], ', '.join('%.1f' % a for a, b in allp[st]), Y[st], out[st]))
        print('   spread of Y - X over the three: %.1f px = %.4f W | X against the middle\'s: first %+.4f W, last %+.4f W | Y against the middle\'s: first %+.4f W, last %+.4f W' % (
            max(out.values()) - min(out.values()), (max(out.values()) - min(out.values())) / W, (Xr['first'] - Xr['middle']) / W, (Xr['last'] - Xr['middle']) / W, (Y['first'] - Y['middle']) / W, (Y['last'] - Y['middle']) / W))
