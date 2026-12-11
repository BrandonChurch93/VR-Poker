# zero_lay.py: where the tool's zero falls in the still under the 17 lays of lay_read.py (as found; moved whole; tilted; wobbled), for the
# whole line and skew_read.py's three stretches, both standing stills, both cuffs. The lay is kept by hem_rows_g.py's own HEM_FIT_DIR and
# HEM_FIT_MODE=save (HEM_ZERO unset: the old tool's zero on the 0.5 px grid; HEM_ZERO=sub: the one rule's). Each column's zero is set in
# the still by the tool's own walk and normal (as zero_print.py); a changed lay's zero line is measured from the as-found lay's zero line
# along that line's normal, 5 columns at each end left out. Held stills only; the tools' files are not touched; one process at a time.
import os, re, subprocess, sys, numpy as np
from PIL import Image
from scipy import ndimage as ndi
T = '/tmp/wp/thr2'; S = '/tmp/wp/seam'; OUT = '/tmp/wp/lay/z'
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
def heads(o):
    out = {}
    for l in o.splitlines():
        m = re.match(r'\S+ (left|right), (\w+): .*rim ([0-9.]+) at .*last 3 px ([0-9.]+);', l)
        if m: out[m.group(2)] = (float(m.group(3)), float(m.group(4)))
    return out
def cross(p, n, poly):
    best = None
    for a, b in zip(poly[:-1], poly[1:]):
        ab = b - a; den = n[0] * ab[1] - n[1] * ab[0]
        if abs(den) < 1e-9: continue
        ap = a - p; s = (ap[0] * ab[1] - ap[1] * ab[0]) / den; k = (ap[0] * n[1] - ap[1] * n[0]) / den
        if -0.02 <= k <= 1.02 and (best is None or abs(s) < abs(best)): best = s
    return np.nan if best is None else best
def zline(P, fit):
    sg = np.linalg.norm(np.diff(P, axis=0), axis=1); cum = np.concatenate([[0], np.cumsum(sg)]); s = np.arange(0, cum[-1], 1.0); x = np.interp(s, cum, P[:, 0]); y = np.interp(s, cum, P[:, 1])
    tx = np.gradient(ndi.gaussian_filter1d(x, 4)); ty = np.gradient(ndi.gaussian_filter1d(y, 4)); n = np.hypot(tx, ty); N = np.c_[-ty / n, tx / n]
    assert len(fit) == len(s), (len(fit), len(s)); return np.c_[x, y] + fit[:, None] * N, N
VAR = [('as found', lambda k: np.zeros(k))] + [('moved whole %+.2f px' % d, (lambda d: lambda k: np.zeros(k) + d)(d)) for d in (-1.0, -0.75, -0.5, -0.25, 0.25, 0.5, 0.75, 1.0)]
VAR += [('tilted, ends -0.7 and +0.7', lambda k: np.linspace(-0.7, 0.7, k)), ('tilted, ends +0.7 and -0.7', lambda k: np.linspace(0.7, -0.7, k))]
VAR += [('wobbled, seed %d' % s, (lambda s: lambda k: np.random.default_rng(s).uniform(-0.7, 0.7, 8)[:k])(s)) for s in range(1, 7)]
TAGS = ('whole', 'first', 'middle', 'last'); R = {}; base_lines = {}
lay = {}
for l in open('/tmp/wp/lay/t_lay_read.txt'):
    m = re.match(r'\s+(rough|film) (left|right), whole line \(\d+ points\), (by the \w+ \w+): as found rim ([0-9.]+), last 3 px ([0-9.]+)', l)
    if m: lay[(m.group(1), m.group(3), m.group(2))] = (float(m.group(4)), float(m.group(5)))
for tier in ('rough', 'film'):
    fs = T + '/of_%s/as_it_stands.png' % tier
    for side in ('left', 'right'):
        st = find(fs, side); k = len(st); m = max(3, (k + 2) // 3); cuts = {'whole': (0, k), 'first': (0, m), 'middle': ((k - m) // 2, (k - m) // 2 + m), 'last': (k - m, k)}
        for word, sub, raw in (('by the old tool', False, 'raw'), ('by the one rule', True, 'rawg')):
            held = open('%s/st_%s/%s_as_it_stands.txt' % (S, tier, raw)).read()
            for vi, (name, fn) in enumerate(VAR):
                pts = np.array([(x, y + dy) for (x, y), dy in zip(st, fn(k))]); d = '%s/%s_%s_%s_%02d' % (OUT, tier, side, raw, vi); os.makedirs(d, exist_ok=True)
                args = ['%s|as_it_stands %s, %s|%s|225' % (fs, side, tag, ';'.join('%d,%.2f' % (int(x), y) for x, y in pts[a:b])) for tag, (a, b) in cuts.items()]
                env = dict(os.environ, HEM_FIT_DIR=d, HEM_FIT_MODE='save', PYTHONDONTWRITEBYTECODE='1'); env.pop('HEM_ZERO', None)
                if sub: env['HEM_ZERO'] = 'sub'
                o = subprocess.run([sys.executable, T + '/hem_rows_g.py'] + args + ['--rows'], capture_output=True, text=True, env=env).stdout; h = heads(o)
                if vi == 0:
                    ctl = sum(l in held for l in o.splitlines() if re.match(r'\S+ (left|right), (first|middle|last): ', l)); same = h['whole'] == lay[(tier, word, side)]
                    print('%s %s, %s: control, stretches equal the held print %d of 3; the whole line equals lay_read.py\'s base: %s' % (tier, side, word, ctl, 'yes' if same else 'NO %s %s' % (h['whole'], lay[(tier, word, side)])))
                for tag, (a, b) in cuts.items():
                    Z, N = zline(pts[a:b], np.load('%s/%s.npy' % (d, tag)))
                    if vi == 0: base_lines[(tier, side, word, tag)] = (Z, N); continue
                    Z0, N0 = base_lines[(tier, side, word, tag)]; sh = np.array([cross(Z0[i], N0[i], Z) for i in range(5, len(Z0) - 5)])
                    R[(tier, side, word, tag, name)] = (float(np.nanmedian(sh)), float(np.nanmax(np.abs(sh))), h[tag][1])
for word in ('by the old tool', 'by the one rule'):
    print('\n== %s: the zero\'s move from the as-found lay\'s zero line, px (+ to the sleeve\'s side): median over the columns [the greatest column]' % word)
    for tier in ('rough', 'film'):
        for side in ('left', 'right'):
            print('  %s %s' % (tier, side))
            for name, _ in VAR[1:]:
                r = [R[(tier, side, word, tag, name)] for tag in TAGS]; sp = max(x[0] for x in r[1:]) - min(x[0] for x in r[1:])
                print('     %-28s whole %+.2f [%.2f] | first %+.2f [%.2f] | middle %+.2f [%.2f] | last %+.2f [%.2f] | the stretches differ by %.2f px' % ((name,) + tuple(v for x in r for v in x[:2]) + (sp,)))
    for grp, pick in (('moved whole', lambda n: n.startswith('moved')), ('tilted', lambda n: n.startswith('tilted')), ('wobbled', lambda n: n.startswith('wobbled')), ('all 16', lambda n: True)):
        w = np.array([R[k][0] for k in R if k[2] == word and k[3] == 'whole' and pick(k[4])]); wg = np.array([R[k][1] for k in R if k[2] == word and k[3] == 'whole' and pick(k[4])])
        s = np.array([R[k][0] for k in R if k[2] == word and k[3] != 'whole' and pick(k[4])])
        sp = np.array([max(R[(t, sd, word, tag, n)][0] for tag in TAGS[1:]) - min(R[(t, sd, word, tag, n)][0] for tag in TAGS[1:]) for t in ('rough', 'film') for sd in ('left', 'right') for n, _ in VAR[1:] if pick(n)])
        print('  %s, %s: whole line, %d lays: median shift %+.2f to %+.2f px, over 0.25 in size on %d; the greatest column %.2f | stretches, %d: %+.2f to %+.2f px, over 0.35 on %d, over 0.6 on %d | a cuff\'s three stretches differ: %d cuff-lays, greatest %.2f px, median %.2f; over 0.45 px on %d, over 0.225 px on %d' % (
            word, grp, len(w), w.min(), w.max(), (np.abs(w) > 0.25).sum(), wg.max(), len(s), s.min(), s.max(), (np.abs(s) > 0.35).sum(), (np.abs(s) > 0.6).sum(), len(sp), sp.max(), np.median(sp), (sp > 0.45).sum(), (sp > 0.225).sum()))
