# zero_stretch_c.py (read (a)): as zero_stretch_b.py, with a third line: the build's corners as proj.mjs placed them in a still (/tmp/wp/seam/opb_TIER).
# zero_stretch_b.py: arithmetic on HELD files, nothing run on a page, no picture opened. The seen way from the foot's ring (v 0.1960) to the
# first stitch row's place (v 0.1708) along the tool's normal, its median over the 1 px COLUMNS of each stretch (as the tool weighs them, not
# over the ring's corners as way_seen_e.py did), on the standing tree and on the seam build be0330db. The build's corners are placed by
# arithmetic as in way_seen_e.py: the standing seen place moved by the corner's move on the page (the build's dump less the standing tree's)
# through the cloth's local map (least squares on the cloth corners within 12 mm). Forecast: ZERO_STRETCH_FORECAST.md, pushed before the run.
import json, sys, numpy as np
EDGE = float(sys.argv[1]) if len(sys.argv) > 1 else 0.196; ROW = float(sys.argv[2]) if len(sys.argv) > 2 else 0.1708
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
    C = json.load(open(T + '/op_%s/corners.json' % tier))['meshes']; A = json.load(open('/tmp/wp/hemr/dump_%s.json' % tier)); B = json.load(open('/tmp/wp/seam/dp_build/dump_%s.json' % tier))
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
        vf_ = min(rv, key=lambda q: abs(q - EDGE)); va = min(v for v in rv if v >= ROW); vb = max(v for v in rv if v < ROW); k = (va - ROW) / (va - vb)
        Ga = np.array(A[key]['position']['v']).reshape(-1, 3); Gb = np.array(B[key]['position']['v']).reshape(-1, 3); X0 = X.copy(); Xb = X.copy(); mv = []
        for v in sorted(set([vf_, va, vb] + [q for q in rv if 0.1875 < q < 0.1965])):
            for i in np.where(cloth & (np.abs(vr - v) < 0.00015))[0]:
                nb = np.where(cloth & (np.linalg.norm(Ga - Ga[i], axis=1) < 0.012))[0]
                M = np.c_[Ga[nb] - Ga[i], np.ones(len(nb))]; sol, *_ = np.linalg.lstsq(M, X0[nb], rcond=None); Xb[i] = X0[i] + (Gb[i] - Ga[i]) @ sol[:3]; mv.append(np.linalg.norm(Xb[i] - X0[i]))
        Rb = np.array(json.load(open('/tmp/wp/seam/opb_%s/corners.json' % tier))['meshes'][key]['rows']); assert len(Rb) == len(R) and np.abs(Rb[:, 1:3] - R[:, 1:3]).max() < 1e-6
        Xs = Rb[:, 3:5]; q3 = np.where(cloth & (vr > 0.1875) & (vr < 0.1965))[0]; e = np.linalg.norm(Xs[q3] - Xb[q3], axis=1); mvs = np.linalg.norm(Xs[q3] - X0[q3], axis=1); mva = np.linalg.norm(Xb[q3] - X0[q3], axis=1)
        print('%s %s: %d corners of the rings v 0.1880, 0.1920, 0.1960: the arithmetic\'s place against the still\'s: %.2f px at most, %.2f the median | the build moves them by up to %.2f px by the still (%.2f by arithmetic)' % (tier, side, len(q3), e.max(), np.median(e), mvs.max(), mva.max()))
        out = {}
        for name, XX in (('standing', X0), ('build', Xb), ('build by the still', Xs)):
            X = XX; D = {v: np.array([cross(Z[i], N[i], poly(v)) for i in range(len(s))]) for v in (vf_, va, vb)}; Yc = D[vf_] - ((1 - k) * D[va] + k * D[vb]); Y = {}; G = Ga if name == 'standing' else Gb
            qf = np.where(cloth & (np.abs(vr - vf_) < 0.00015) & (face > 0))[0]; qa_ = np.where(cloth & (np.abs(vr - va) < 0.00015))[0]; qb_ = np.where(cloth & (np.abs(vr - vb) < 0.00015))[0]
            d3 = np.array([np.linalg.norm((1 - k) * G[qa_[np.argmin(np.abs(u[qa_] - u[i]))]] + k * G[qb_[np.argmin(np.abs(u[qb_] - u[i]))]] - G[i]) for i in qf]) * 1000
            d3c = np.array([d3[np.argmin(np.linalg.norm(XX[qf] - (Z[i] + D[vf_][i] * N[i]), axis=1))] if np.isfinite(D[vf_][i]) else np.nan for i in range(len(s))]); M3 = {}
            for st in ('first', 'middle', 'last'):
                px = np.array([[float(z) for z in p.split(',')] for p in L4['%s, %s' % (side, st)].split(';')])[:, 0]; m = (x >= px.min()) & (x <= px.max()); Y[st] = float(np.nanmedian(Yc[m])); M3[st] = float(np.nanmedian(d3c[m]))
            out[name] = Y
            print('%s %s %-18s: on the page, the same way in mm (the nearest corner of the ring to each column): first %.2f, middle %.2f, last %.2f; px a mm: %.2f, %.2f, %.2f' % (tier, side, name, M3['first'], M3['middle'], M3['last'], Y['first'] / M3['first'], Y['middle'] / M3['middle'], Y['last'] / M3['last']))
            print('%s %s %-18s: the row v %.4f from the ring v %.4f, by columns: first %.2f px, middle %.2f, last %.2f | first against the middle %+.4f W, last against the middle %+.4f W' % (
                tier, side, name, ROW, vf_, Y['first'], Y['middle'], Y['last'], (Y['first'] - Y['middle']) / W, (Y['last'] - Y['middle']) / W))
        print('   the build moves these rings\' corners by up to %.2f px in the still; the build by the still less the standing: first against the middle %+.4f W, last against the middle %+.4f W' % (
            max(mv), (out['build by the still']['first'] - out['build by the still']['middle'] - out['standing']['first'] + out['standing']['middle']) / W, (out['build by the still']['last'] - out['build by the still']['middle'] - out['standing']['last'] + out['standing']['middle']) / W))
