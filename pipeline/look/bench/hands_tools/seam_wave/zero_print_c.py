# zero_print_c.py (read (a)): zero_print.py with BUILD_CORNERS=still: the build's rings as proj.mjs placed them in a still, in the arithmetic's place.
# zero_print.py: B6158 (3). The old tool's own zero on each stretch of the two held stills at rest, frame 400 (the standing tree's and
# the seam build be0330db's), against the seen places of the lip's ring (v 0.1920) and the foot's ring (v 0.1960). Arithmetic on held
# stills and corners; nothing drawn. The line is found on each still as skew_read.py finds it and cut as it cuts; the lay is kept by
# hem_rows_f.py (hem_rows.py word for word, the lay kept); each column's zero is set in the still by the tool's own walk (1 px steps, the
# normal from the walk blurred 4 px). The standing corners: proj.mjs's seen places. The build's: placed by arithmetic through the cloth's
# local map (the standing seen place moved by the corner's move on the page), as zero_stretch_b.py. + = the ring lies to the sleeve's
# side of the zero; medians over the stretch's columns. Each still is read twice (pass 1, pass 2). Forecast: ZERO_PRINT_FORECAST.md.
import json, os, re, subprocess, sys, numpy as np
from PIL import Image
from scipy import ndimage as ndi
T = '/tmp/wp/thr2'; W = 225.0; OUT = '/tmp/wp/seam2/zp' + ('s' if os.environ.get('BUILD_CORNERS') == 'still' else ''); os.makedirs(OUT, exist_ok=True)
old = {}
for l in open(T + '/lines400.txt'):
    n, p = l.strip().split('|')
    if n.endswith('whole'): old[n.split(',')[0]] = [tuple(float(v) for v in q.split(',')) for q in p.split(';')]
def cross(p, n, poly):
    best = None
    for a, b in zip(poly[:-1], poly[1:]):
        ab = b - a; den = n[0] * ab[1] - n[1] * ab[0]
        if abs(den) < 1e-9: continue
        ap = a - p; s = (ap[0] * ab[1] - ap[1] * ab[0]) / den; k = (ap[0] * n[1] - ap[1] * n[0]) / den
        if -0.02 <= k <= 1.02 and (best is None or abs(s) < abs(best)): best = s
    return np.nan if best is None else best
STILLS = {'standing': T + '/of_%s/as_it_stands.png', 'build': '/tmp/wp/seam/os_%s/as_it_stands.png'}; HELD = {'standing': '/tmp/wp/seam/st_%s/raw_as_it_stands.txt', 'build': '/tmp/wp/seam/os_%s/raw_as_it_stands.txt'}
res = {}
for tier, keys in (('rough', (('right', 'right_hand'), ('left', 'left_hand'))), ('film', (('right', 'right_denim_cuff'), ('left', 'left_denim_cuff')))):
    C = json.load(open(T + '/op_%s/corners.json' % tier))['meshes']; A = json.load(open('/tmp/wp/hemr/dump_%s.json' % tier)); B = json.load(open('/tmp/wp/seam/dp_build/dump_%s.json' % tier))
    for tree in ('standing', 'build'):
        f = STILLS[tree] % tier; L = np.asarray(Image.open(f).convert('RGB'), dtype=float) @ [0.2126, 0.7152, 0.0722]; g = ndi.gaussian_filter(L, 2); held = open(HELD[tree] % tier).read()
        for side, key in keys:
            xs = [p[0] for p in old[side]]; ys = [p[1] for p in old[side]]; new = []
            for x0, y0_ in old[side]:
                c = []
                for xx in range(int(x0) - 4, int(x0) + 5):
                    y0 = int(round(np.interp(xx, xs, ys))); col = g[y0 - 12:y0 + 13, xx]; c.append(y0 - 12 + int(np.argmin(np.diff(col))) + 0.5)
                new.append((int(x0), float(np.median(c))))
            p = ['%d,%.1f' % q for q in new]; k = len(p); m = max(3, (k + 2) // 3)
            R = np.array(C[key]['rows']); u = R[:, 1]; vf = R[:, 2]; X = R[:, 3:5].copy(); face = R[:, 6]
            cloth = np.ones(len(R), bool) if not A[key].get('part') else np.array(A[key]['part']['v']).round() == 1
            vs = (1 - vf) if tier == 'film' else (0.9798 - vf) / 0.67; vr = vs.round(4)
            if tree == 'build' and os.environ.get('BUILD_CORNERS') == 'still':
                Rb = np.array(json.load(open('/tmp/wp/seam/opb_%s/corners.json' % tier))['meshes'][key]['rows']); assert len(Rb) == len(R) and np.abs(Rb[:, 1:3] - R[:, 1:3]).max() < 1e-6; X = Rb[:, 3:5].copy(); face = Rb[:, 6]
            elif tree == 'build':
                Ga = np.array(A[key]['position']['v']).reshape(-1, 3); Gb = np.array(B[key]['position']['v']).reshape(-1, 3); X0 = X.copy()
                for i in np.where(cloth & (vr > 0.1875) & (vr < 0.1965))[0]:
                    nb = np.where(cloth & (np.linalg.norm(Ga - Ga[i], axis=1) < 0.012))[0]
                    M = np.c_[Ga[nb] - Ga[i], np.ones(len(nb))]; sol, *_ = np.linalg.lstsq(M, X0[nb], rcond=None); X[i] = X0[i] + (Gb[i] - Ga[i]) @ sol[:3]
            def poly(v):
                q = np.where(cloth & (np.abs(vr - v) < 0.0006))[0]; q = q[np.argsort(u[q])]; q = q[face[q] > 0]; return X[q]
            for tag, seg in (('first', p[:m]), ('middle', p[(k - m) // 2:(k - m) // 2 + m]), ('last', p[k - m:])):
                arg = '%s|as_it_stands %s, %s|%s|225' % (f, side, tag, ';'.join(seg)); z = []
                for ps in (1, 2):
                    d = '%s/%s_%s_%s_%d' % (OUT, tree, tier, side, ps); os.makedirs(d, exist_ok=True)
                    o = subprocess.run([sys.executable, T + '/hem_rows_f.py', arg, '--rows'], capture_output=True, text=True, env=dict(os.environ, HEM_FIT_DIR=d, HEM_FIT_MODE='save', PYTHONDONTWRITEBYTECODE='1')).stdout
                    fit = np.load('%s/%s.npy' % (d, tag)); z.append(fit)
                    if ps == 1: same = all(l in held for l in o.splitlines()[:2])
                P = np.array([[float(v) for v in q.split(',')] for q in seg]); sg = np.linalg.norm(np.diff(P, axis=0), axis=1); cum = np.concatenate([[0], np.cumsum(sg)])
                s = np.arange(0, cum[-1], 1.0); x = np.interp(s, cum, P[:, 0]); y = np.interp(s, cum, P[:, 1])
                tx = np.gradient(ndi.gaussian_filter1d(x, 4)); ty = np.gradient(ndi.gaussian_filter1d(y, 4)); n = np.hypot(tx, ty); tx, ty = tx / n, ty / n
                N = np.c_[-ty, tx]; fit = z[0]; assert len(fit) == len(s), (len(fit), len(s)); Z = np.c_[x, y] + fit[:, None] * N
                lip = np.nanmedian([cross(Z[i], N[i], poly(0.192)) for i in range(len(s))]); foot = np.nanmedian([cross(Z[i], N[i], poly(0.196)) for i in range(len(s))])
                oldl = np.median(fit); rep = float(np.abs(z[0] - z[1]).max()); res[(tier, tree, side, tag)] = (lip, foot)
                print('%s %s %s %-6s: %3d columns; zero %+.1f px from the found line; the lip\'s ring %+.1f px, the foot\'s ring %+.1f px from the zero | read twice: differs %.1f px | print equals the held print: %s' % (
                    tier, tree, side, tag, len(s), oldl, lip, foot, rep, 'yes' if same else 'NO'))
            ft = [res[(tier, tree, side, t)][1] for t in ('first', 'middle', 'last')]
            print('   %s %s %s: the foot\'s place from the zero differs between the three stretches by %.1f px = %.4f W; first less middle %+.1f px, last less middle %+.1f px' % (tier, tree, side, max(ft) - min(ft), (max(ft) - min(ft)) / W, ft[0] - ft[1], ft[2] - ft[1]))
print('one stretch across the two stills (the build\'s less the standing tree\'s; the foot\'s place from the zero, px):')
dd = []
for tier in ('rough', 'film'):
    for side in ('right', 'left'):
        r = [res[(tier, 'build', side, t)][1] - res[(tier, 'standing', side, t)][1] for t in ('first', 'middle', 'last')]; dd += r
        print('   %s %s: first %+.1f, middle %+.1f, last %+.1f' % (tier, side, r[0], r[1], r[2]))
print('   greatest %.1f px, median of sizes %.1f px' % (np.abs(dd).max(), np.median(np.abs(dd))))
