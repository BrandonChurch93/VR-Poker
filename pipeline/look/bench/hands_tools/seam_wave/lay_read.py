# lay_read.py: how far the WHOLE line's hem numbers move with the line's lay. The standing stills' lines as skew_read.py finds them, fed
# whole to hem_rows.py (the old tool) and hem_rows_g.py with HEM_ZERO=sub (the one rule): as found, moved whole in y, tilted, wobbled.
# Held stills only; the tools' files are not touched; one process at a time. Forecast: WHOLE_LINE_LAY_FORECAST.md, pushed before the run.
import os, re, subprocess, sys, numpy as np
from PIL import Image
from scipy import ndimage as ndi
T = '/tmp/wp/thr2'; S = '/tmp/wp/seam'
old = {}
for l in open(T + '/lines400.txt'):
    n, p = l.strip().split('|')
    if n.endswith('whole'): old[n.split(',')[0]] = [tuple(float(v) for v in q.split(',')) for q in p.split(';')]
def find(f, side):          # as read_b.py and skew_read.py find the line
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
        if m: out[(m.group(1), m.group(2))] = (float(m.group(3)), float(m.group(4)))
    return out
def run(tool, args, sub):
    return subprocess.run([sys.executable, '%s/%s' % (T, tool)] + args + ['--rows'], capture_output=True, text=True, env=dict(os.environ, PYTHONDONTWRITEBYTECODE='1', **({'HEM_ZERO': 'sub'} if sub else {}))).stdout
def cut(f, pts, side):
    p = ['%.1f,%.1f' % q for q in pts]; k = len(p); m = max(3, (k + 2) // 3)
    return ['%s|as_it_stands %s, %s|%s|225' % (f, side, tag, ';'.join(seg)) for tag, seg in (('first', p[:m]), ('middle', p[(k - m) // 2:(k - m) // 2 + m]), ('last', p[k - m:]))]
def whole(f, pts, side): return '%s|as_it_stands %s, whole|%s|225' % (f, side, ';'.join('%d,%.2f' % (int(x), y) for x, y in pts))
VAR = [('as found', lambda P, k: 0 * P)] + [('moved whole %+.2f px' % d, (lambda d: lambda P, k: 0 * P + d)(d)) for d in (-1.0, -0.75, -0.5, -0.25, 0.25, 0.5, 0.75, 1.0)]
VAR += [('tilted, ends -0.7 and +0.7', lambda P, k: np.linspace(-0.7, 0.7, len(P))), ('tilted, ends +0.7 and -0.7', lambda P, k: np.linspace(0.7, -0.7, len(P)))]
VAR += [('wobbled, seed %d' % s, (lambda s: lambda P, k: np.random.default_rng(s).uniform(-0.7, 0.7, 8)[:len(P)])(s)) for s in range(1, 7)]
ALL = {}
for tier in ('rough', 'film'):
    fs = T + '/of_%s/as_it_stands.png' % tier; st = {side: find(fs, side) for side in ('left', 'right')}
    for tool, sub, word, raw in (('hem_rows.py', False, 'by the old tool', 'raw'), ('hem_rows_g.py', True, 'by the one rule', 'rawg')):
        a = [x.replace('.0,', ',') for side in ('left', 'right') for x in cut(fs, [(int(x), y) for x, y in st[side]], side)]
        o = run(tool, a, sub); held = open('%s/st_%s/%s_as_it_stands.txt' % (S, tier, raw)).read(); ctl = [l in held for l in o.splitlines() if re.match(r'\S+ (left|right), ', l)]
        print('%s, %s: control, the stretches read here equal the held print on %d of %d' % (tier, word, sum(ctl), len(ctl)))
        for name, fn in VAR:
            args = [whole(fs, [(x, y + dy) for (x, y), dy in zip(st[side], fn(np.zeros(len(st[side])), 0))], side) for side in ('left', 'right')]
            h = heads(run(tool, args, sub))
            for side in ('left', 'right'): ALL[(tier, word, side, name)] = h[(side, 'whole')]
        for side in ('left', 'right'):
            b = ALL[(tier, word, side, 'as found')]
            print('   %s %s, whole line (%d points), %s: as found rim %.3f, last 3 px %.3f' % (tier, side, len(st[side]), word, b[0], b[1]))
            for name, _ in VAR[1:]:
                v = ALL[(tier, word, side, name)]; print('      %-28s rim %.3f (%+.3f) | last 3 px %.3f (%+.3f)' % (name, v[0], v[0] - b[0], v[1], v[1] - b[1]))
print()
for word in ('by the old tool', 'by the one rule'):
    for grp, pick in (('moved whole', lambda n: n.startswith('moved')), ('tilted', lambda n: n.startswith('tilted')), ('wobbled', lambda n: n.startswith('wobbled'))):
        for j, nm in ((0, 'rim'), (1, 'last 3 px')):
            d = np.array([ALL[k][j] - ALL[(k[0], k[1], k[2], 'as found')][j] for k in ALL if k[1] == word and pick(k[3])])
            per = {(k[0], k[2]): 0.0 for k in ALL}
            for k in ALL:
                if k[1] == word and pick(k[3]): per[(k[0], k[2])] = max(per[(k[0], k[2])], abs(ALL[k][j] - ALL[(k[0], k[1], k[2], 'as found')][j]))
            print('%s, %s, %s: %d numbers; the moves run %+.3f to %+.3f; median size %.3f; over 0.015: %d; over 0.030: %d; the greatest by cuff: %s' % (word, grp, nm, len(d), d.min(), d.max(), np.median(np.abs(d)), (np.abs(d) > 0.0155).sum(), (np.abs(d) > 0.0305).sum(), ', '.join('%s %s %.3f' % (a, b, per[(a, b)]) for a, b in sorted(per))))
