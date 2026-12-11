# sw2_lay.py: (SW2)'s own number, the rows' slide against the hem's edge between a cuff's stretches by skew_lag.py as it stands, under the
# line's lay. Four held stills (the standing tree's of_rough, of_film; the seam build's os_rough, os_film; frame 400), the line found as
# skew_read.py finds it, laid 17 ways as lay_read.py lays it, cut to skew_read.py's three stretches, read by hem_rows.py (the old tool) and
# hem_rows_g.py with HEM_ZERO=sub (the one rule). Held stills only; the tools' files are not touched; one process at a time; calls no bar.
# Forecast: SW2_UNDER_LAY_FORECAST.md, pushed before the run.
import os, re, subprocess, sys, numpy as np
from PIL import Image
from scipy import ndimage as ndi
T = '/tmp/wp/thr2'; S = '/tmp/wp/seam'; O = '/tmp/wp/lay/s'; os.makedirs(O, exist_ok=True)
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
def run(tool, args, sub):
    env = dict(os.environ, PYTHONDONTWRITEBYTECODE='1'); env.pop('HEM_ZERO', None); env.pop('HEM_FIT_DIR', None); env.pop('HEM_FIT_MODE', None)
    if sub: env['HEM_ZERO'] = 'sub'
    return subprocess.run([sys.executable, '%s/%s' % (T, tool)] + args + ['--rows'], capture_output=True, text=True, env=env).stdout
def cut(f, pts, side, fmt):
    p = [fmt % (int(x), y) for x, y in pts]; k = len(p); m = max(3, (k + 2) // 3)
    return ['%s|as_it_stands %s, %s|%s|225' % (f, side, tag, ';'.join(seg)) for tag, seg in (('first', p[:m]), ('middle', p[(k - m) // 2:(k - m) // 2 + m]), ('last', p[k - m:]))]
def lag(path):
    o = subprocess.run([sys.executable, T + '/skew_lag.py', path], capture_output=True, text=True, env=dict(os.environ, PYTHONDONTWRITEBYTECODE='1')).stdout; out = {}
    for l in o.splitlines():
        m = re.match(r'as_it_stands (left|right)\s+first against the middle: slid ([-+0-9.]+) W \(likeness ([-0-9.]+)\) \| last against the middle: slid ([-+0-9.]+) W \(likeness ([-0-9.]+)\)', l)
        if m: out[m.group(1)] = {'first': (float(m.group(2)), float(m.group(3))), 'last': (float(m.group(4)), float(m.group(5)))}
    return out
VAR = [('as found', lambda P, k: 0 * P)] + [('moved whole %+.2f px' % d, (lambda d: lambda P, k: 0 * P + d)(d)) for d in (-1.0, -0.75, -0.5, -0.25, 0.25, 0.5, 0.75, 1.0)]
VAR += [('tilted, ends -0.7 and +0.7', lambda P, k: np.linspace(-0.7, 0.7, len(P))), ('tilted, ends +0.7 and -0.7', lambda P, k: np.linspace(0.7, -0.7, len(P)))]
VAR += [('wobbled, seed %d' % s, (lambda s: lambda P, k: np.random.default_rng(s).uniform(-0.7, 0.7, 8)[:len(P)])(s)) for s in range(1, 7)]
PAIR = {'right': 'first', 'left': 'last'}; ALL = {}
for tree, dirs, hd in (('standing', T + '/of_%s', S + '/st_%s'), ('build', S + '/os_%s', S + '/os_%s')):
    for tier in ('rough', 'film'):
        fs = (dirs % tier) + '/as_it_stands.png'; st = {side: find(fs, side) for side in ('left', 'right')}
        for tool, sub, word, raw in (('hem_rows.py', False, 'old tool', 'raw'), ('hem_rows_g.py', True, 'one rule', 'rawg')):
            a = [x for side in ('left', 'right') for x in cut(fs, st[side], side, '%d,%.1f')]
            o = run(tool, a, sub); held = open('%s/%s_as_it_stands.txt' % (hd % tier, raw)).read(); ctl = [l in held for l in o.splitlines() if l.strip()]
            p = '%s/%s_%s_%s_ctl.txt' % (O, tree, tier, raw); open(p, 'w').write(o); c = lag(p); h = lag('%s/%s_as_it_stands.txt' % (hd % tier, raw))
            print('%s, %s, %s: control, the print read here equals the held print on %d of %d lines; the bar\'s pairs here %s, held %s' % (tree, tier, word, sum(ctl), len(ctl), ', '.join('%s %+.3f' % (s, c[s][PAIR[s]][0]) for s in ('right', 'left')), ', '.join('%s %+.3f' % (s, h[s][PAIR[s]][0]) for s in ('right', 'left'))))
            for i, (name, fn) in enumerate(VAR):
                a = [x for side in ('left', 'right') for x in cut(fs, [(x, y + dy) for (x, y), dy in zip(st[side], fn(np.zeros(len(st[side])), 0))], side, '%d,%.2f')]
                p = '%s/%s_%s_%s_%02d.txt' % (O, tree, tier, raw, i); open(p, 'w').write(run(tool, a, sub)); r = lag(p)
                for side in ('left', 'right'):
                    for tag in ('first', 'last'): ALL[(tree, tier, word, side, tag, name)] = r[side][tag]
            for side in ('right', 'left'):
                tag = PAIR[side]; b = ALL[(tree, tier, word, side, tag, 'as found')]
                print('   %s %s %s, %s against the middle, by the %s: as found %+.3f W (likeness %.2f) | %s' % (tree, tier, side, tag, word, b[0], b[1], ' '.join('%+.3f[%.2f]' % ALL[(tree, tier, word, side, tag, n)] for n, _ in VAR[1:])))
print()
for tree in ('standing', 'build'):
    for word in ('old tool', 'one rule'):
        for sides, nm in ((('right',), 'right cuffs'), (('left',), 'left cuffs'), (('right', 'left'), 'all four pairs')):
            K = [k for k in ALL if k[0] == tree and k[2] == word and k[3] in sides and k[4] == PAIR[k[3]] and k[5] != 'as found']
            v = np.array([ALL[k][0] for k in K]); d = np.array([ALL[k][0] - ALL[k[:5] + ('as found',)][0] for k in K]); lk = np.array([ALL[k][1] for k in K])
            grp = ' | '.join('%s: off the as-found by %.3f at most' % (g, max(abs(ALL[k][0] - ALL[k[:5] + ('as found',)][0]) for k in K if k[5].startswith(g))) for g in ('moved', 'tilted', 'wobbled'))
            print('%s, by the %s, %s: %d pair-lays; the slide runs %+.3f to %+.3f W; inside the bar (0.002 or under in size) on %d; at 0 or over on %d; at +0.009 or over on %d; off the as-found slide by %.3f at most, median %.3f, over 0.002 on %d, over 0.005 on %d; likeness %.2f to %.2f, 0.70 or over on %d | %s' % (tree, word, nm, len(v), v.min(), v.max(), (np.abs(v) < 0.0025).sum(), (v > -0.0005).sum(), (v > 0.0085).sum(), np.abs(d).max(), np.median(np.abs(d)), (np.abs(d) > 0.0025).sum(), (np.abs(d) > 0.0055).sum(), lk.min(), lk.max(), (lk >= 0.695).sum(), grp))
print()
for tree in ('standing', 'build'):
    for word in ('old tool', 'one rule'):
        K = [k for k in ALL if k[0] == tree and k[2] == word and k[4] != PAIR[k[3]] and k[5] != 'as found']
        v = np.array([ALL[k][0] for k in K]); d = np.array([ALL[k][0] - ALL[k[:5] + ('as found',)][0] for k in K]); lk = np.array([ALL[k][1] for k in K])
        print('%s, by the %s, the four pairs the bar leaves out: %d pair-lays; the slide runs %+.3f to %+.3f W; off the as-found by %.3f at most, median %.3f; likeness %.2f to %.2f' % (tree, word, len(v), v.min(), v.max(), np.abs(d).max(), np.median(np.abs(d)), lk.min(), lk.max()))
