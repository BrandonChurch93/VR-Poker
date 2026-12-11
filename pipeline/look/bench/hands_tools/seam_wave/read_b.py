# read_b.py: read (b), B6158 (4). The seam build's held still read on ONE set of lines: the standing still's found lines (as skew_read.py
# finds them) carried to the build by the corners' own move in the still (the lip's ring v 0.1920 and the foot's ring v 0.1960, the build's
# placed corners less the standing tree's, at the nearest place on each ring's seen line; the mean of the two). Cut in skew_read.py's three
# stretches; read by the old tool (hem_rows.py) and by the one rule (hem_rows_g.py, HEM_ZERO=sub). Arithmetic on held stills and placed corners.
# Control: the standing still read here on its found lines against the held print. Forecast: READ_B_FORECAST.md, pushed before the run.
import json, os, re, subprocess, sys, numpy as np
from PIL import Image
from scipy import ndimage as ndi
T = '/tmp/wp/thr2'; S = '/tmp/wp/seam'
old = {}
for l in open(T + '/lines400.txt'):
    n, p = l.strip().split('|')
    if n.endswith('whole'): old[n.split(',')[0]] = [tuple(float(v) for v in q.split(',')) for q in p.split(';')]
def find(f, side):
    L = np.asarray(Image.open(f).convert('RGB'), dtype=float) @ [0.2126, 0.7152, 0.0722]; g = ndi.gaussian_filter(L, 2); xs = [p[0] for p in old[side]]; ys = [p[1] for p in old[side]]; new = []
    for x0, _ in old[side]:
        c = []
        for xx in range(int(x0) - 4, int(x0) + 5):
            y0 = int(round(np.interp(xx, xs, ys))); col = g[y0 - 12:y0 + 13, xx]; c.append(y0 - 12 + int(np.argmin(np.diff(col))) + 0.5)
        new.append((float(int(x0)), float(np.median(c))))
    return new
def nearest_move(p, A, Bm):          # the move at the nearest place on the ring's seen line A (its corners in order), moves Bm at the corners
    best = (1e9, None)
    for i in range(len(A) - 1):
        a, b = A[i], A[i + 1]; ab = b - a; L2 = (ab ** 2).sum()
        if L2 < 1e-9: continue
        k = min(1, max(0, ((p - a) * ab).sum() / L2)); d = np.linalg.norm(a + k * ab - p)
        if d < best[0]: best = (d, (1 - k) * Bm[i] + k * Bm[i + 1])
    return best[1]
def heads(o):
    out = {}
    for l in o.splitlines():
        m = re.match(r'\S+ (left|right), (\w+): .*rim ([0-9.]+) at .*last 3 px ([0-9.]+);', l)
        if m: out[(m.group(1), m.group(2))] = (float(m.group(3)), float(m.group(4)))
    return out
def run(tool, args, sub):
    return subprocess.run([sys.executable, '%s/%s' % (T, tool)] + args + ['--rows'], capture_output=True, text=True, env=dict(os.environ, PYTHONDONTWRITEBYTECODE='1', **({'HEM_ZERO': 'sub'} if sub else {}))).stdout
def cut(f, pts, side):
    p = ['%.1f,%.1f' % q for q in pts]; k = len(p); m = max(3, (k + 2) // 3)
    return ['%s|as_it_stands %s, %s|%s|225' % (f, side, tag, ';'.join(seg)) for tag, seg in (('first', p[:m]), ('middle', p[(k - m) // 2:(k - m) // 2 + m]), ('last', p[k - m:]))]
ALL = []
for tier, keys in (('rough', (('left', 'left_hand'), ('right', 'right_hand'))), ('film', (('left', 'left_denim_cuff'), ('right', 'right_denim_cuff')))):
    Cs = json.load(open(T + '/op_%s/corners.json' % tier))['meshes']; Cb = json.load(open(S + '/opb_%s/corners.json' % tier))['meshes']; A = json.load(open('/tmp/wp/hemr/dump_%s.json' % tier))
    fs = T + '/of_%s/as_it_stands.png' % tier; fb = S + '/os_%s/as_it_stands.png' % tier; a_st = []; a_bc = []
    for side, key in keys:
        R = np.array(Cs[key]['rows']); Rb = np.array(Cb[key]['rows']); u = R[:, 1]; vf = R[:, 2]; X = R[:, 3:5]; Xb = Rb[:, 3:5]; face = R[:, 6]
        cloth = np.ones(len(R), bool) if not A[key].get('part') else np.array(A[key]['part']['v']).round() == 1
        vs = (1 - vf) if tier == 'film' else (0.9798 - vf) / 0.67
        st = find(fs, side); anew = find(fb, side); car = []
        for p in st:
            mv = []
            for v in (0.192, 0.196):
                q = np.where(cloth & (np.abs(vs - v) < 0.0006))[0]; q = q[np.argsort(u[q])]; q = q[face[q] > 0]; mv.append(nearest_move(np.array(p), X[q], Xb[q] - X[q]))
            car.append(tuple(np.array(p) + np.mean(mv, axis=0)))
        print('%s %s: the carried line less the standing line, px (x, y): %s' % (tier, side, ' '.join('%+.1f,%+.1f' % (c[0] - s[0], c[1] - s[1]) for c, s in zip(car, st))))
        print('%s %s: the line found anew on the build less the carried line, y px: %s' % (tier, side, ' '.join('%+.1f' % (a[1] - c[1]) for a, c in zip(anew, car))))
        a_st += cut(fs, [(int(x), y) for x, y in st], side); a_bc += cut(fb, car, side)
    a_st = [a.replace('.0,', ',') for a in a_st]      # the standing points as skew_read.py writes them (whole x)
    for tool, sub, word, raw in (('hem_rows.py', False, 'by the old tool', 'raw'), ('hem_rows_g.py', True, 'by the one rule', 'rawg')):
        o = run(tool, a_st, sub); held = open('%s/st_%s/%s_as_it_stands.txt' % (S, tier, raw)).read(); ctl = sum(l in held for l in o.splitlines() if re.match(r'\S+ (left|right), ', l))
        hs = heads(held); ha = heads(open('%s/os_%s/%s_as_it_stands.txt' % (S, tier, raw)).read()); ob = run(tool, a_bc, sub); hc = heads(ob); open('/tmp/wp/seam2/rb_%s_%s.txt' % (raw, tier), 'w').write(ob)
        print('%s, %s: control, the standing still read here equals the held print on %d of %d stretches' % (tier, word, ctl, len(hs)))
        for k in sorted(hs):
            for j, nm in ((0, 'rim'), (1, 'last 3 px')):
                ALL.append((tier, k, nm, word, hs[k][j], ha[k][j], hc[k][j]))
                print('   %s %s, %-6s, %-9s %s: standing %.3f | build, line found anew %.3f (%+.3f) | build, line carried %.3f (%+.3f) | carried less anew %+.3f' % (
                    tier, k[0], k[1], nm + ',', word, hs[k][j], ha[k][j], ha[k][j] - hs[k][j], hc[k][j], hc[k][j] - hs[k][j], hc[k][j] - ha[k][j]))
d = np.array([abs(a[6] - a[5]) for a in ALL]); mc = np.array([a[6] - a[4] for a in ALL]); ma = np.array([a[5] - a[4] for a in ALL])
print('of %d build numbers: carried against anew within 0.010 on %d, within 0.030 on %d; the greatest %.3f' % (len(ALL), (d <= 0.0105).sum(), (d <= 0.0305).sum(), d.max()))
print('moves, line found anew: %d fall by over 0.02, %d rise by over 0.02 | line carried: %d fall by over 0.02, %d rise by over 0.02; the moves run %+.3f to %+.3f' % ((ma < -0.0205).sum(), (ma > 0.0205).sum(), (mc < -0.0205).sum(), (mc > 0.0205).sum(), mc.min(), mc.max()))
print('the falls by over 0.02 on carried lines: ' + '; '.join('%s %s %s %s %s %+.3f' % (a[0], a[1][0], a[1][1], a[2], a[3], a[6] - a[4]) for a in ALL if a[6] - a[4] < -0.0205))
