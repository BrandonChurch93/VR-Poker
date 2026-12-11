# copies_lay.py: the copies' eight slides (skew_lag.py as it stands; each cuff's first and last stretch against its middle) under the line's
# lay. The /tmp copies of the approved pictures (made again, never pushed), the four cuffs of hem_places.txt cut as thr_seg.py cuts them,
# laid 17 ways as lay_read.py lays ours (the same px; in y on H3 and H4, in x on H5 whose line runs up the picture), read by hem_rows.py
# (the old tool) and hem_rows_g.py with HEM_ZERO=sub (the one rule). No draw; the tools' files are not touched; one process at a time; it
# moves no bar and calls nothing. Forecast: COPIES_SW2_LAY_FORECAST.md, pushed before the run.
import os, re, subprocess, sys, numpy as np
T = '/tmp/wp/thr2'; O = '/tmp/wp/lay/c'; os.makedirs(O, exist_ok=True)
src = {'H3': '/tmp/appr/H3.png', 'H4': '/tmp/appr/H4.png', 'H5': '/tmp/appr/H5.png'}; jobs = []
for l in open('/tmp/wp/hem2/hem_places.txt'):
    if l.startswith('#') or l.startswith('ours') or '|' not in l: continue
    name, _, w, pts = l.strip().split('|'); jobs.append((src[name[:2]], name, pts.split(';'), int(w.split()[1])))
def run(tool, args, sub):
    env = dict(os.environ, PYTHONDONTWRITEBYTECODE='1'); env.pop('HEM_ZERO', None); env.pop('HEM_FIT_DIR', None); env.pop('HEM_FIT_MODE', None)
    if sub: env['HEM_ZERO'] = 'sub'
    return subprocess.run([sys.executable, '%s/%s' % (T, tool)] + args + ['--rows'], capture_output=True, text=True, env=env).stdout
def cut(f, name, p, W):
    k = len(p); m = max(3, (k + 2) // 3)
    return ['%s|%s, %s|%s|%d' % (f, name, tag, ';'.join(seg), W) for tag, seg in (('first', p[:m]), ('middle', p[(k - m) // 2:(k - m) // 2 + m]), ('last', p[k - m:]))]
def lay(name, p, d):
    out = []
    for q, dd in zip(p, d):
        x, y = q.split(',')
        out.append(('%.2f,%s' % (float(x) + dd, y)) if name.startswith('H5') else ('%s,%.2f' % (x, float(y) + dd)))
    return out
def lag(path):
    o = subprocess.run([sys.executable, T + '/skew_lag.py', path], capture_output=True, text=True, env=dict(os.environ, PYTHONDONTWRITEBYTECODE='1')).stdout; out = {}
    for l in o.splitlines():
        m = re.match(r'(.{34}) first against the middle: slid ([-+0-9.]+) W \(likeness ([-0-9.]+)\) \| last against the middle: slid ([-+0-9.]+) W \(likeness ([-0-9.]+)\)', l)
        if m: out[m.group(1).strip()] = {'first': (float(m.group(2)), float(m.group(3))), 'last': (float(m.group(4)), float(m.group(5)))}
    return out
VAR = [('as found', lambda n: np.zeros(n))] + [('moved whole %+.2f px' % d, (lambda d: lambda n: np.zeros(n) + d)(d)) for d in (-1.0, -0.75, -0.5, -0.25, 0.25, 0.5, 0.75, 1.0)]
VAR += [('tilted, ends -0.7 and +0.7', lambda n: np.linspace(-0.7, 0.7, n)), ('tilted, ends +0.7 and -0.7', lambda n: np.linspace(0.7, -0.7, n))]
VAR += [('wobbled, seed %d' % s, (lambda s: lambda n: np.random.default_rng(s).uniform(-0.7, 0.7, max(8, n))[:n])(s)) for s in range(1, 7)]
NAMES = [j[1] for j in jobs]; ALL = {}
held = open(T + '/t_thr_seg_rows.txt').read(); hl = lag(T + '/t_thr_seg_rows.txt')
for tool, sub, word, raw in (('hem_rows.py', False, 'old tool', 'raw'), ('hem_rows_g.py', True, 'one rule', 'rawg')):
    o = run(tool, [a for f, name, p, W in jobs for a in cut(f, name, p, W)], sub); p0 = '%s/%s_ctl.txt' % (O, raw); open(p0, 'w').write(o); c = lag(p0); ctl = [l in held for l in o.splitlines() if l.strip()]
    print('%s: control, the print read here on the points as written equals the held noon print on %d of %d lines; the eight here %s | held (old tool) %s' % (word, sum(ctl), len(ctl), ', '.join('%+.3f' % c[n][t][0] for n in NAMES for t in ('first', 'last')), ', '.join('%+.3f' % hl[n][t][0] for n in NAMES for t in ('first', 'last'))))
    for i, (vn, fn) in enumerate(VAR):
        p1 = '%s/%s_%02d.txt' % (O, raw, i); open(p1, 'w').write(run(tool, [a for f, name, p, W in jobs for a in cut(f, name, lay(name, p, fn(len(p))), W)], sub)); r = lag(p1)
        for n in NAMES:
            for t in ('first', 'last'): ALL[(word, n, t, vn)] = r[n][t]
    for n in NAMES:
        for t in ('first', 'last'):
            b = ALL[(word, n, t, 'as found')]; v = [ALL[(word, n, t, vn)] for vn, _ in VAR[1:]]
            print('   %s, %s against the middle, by the %s: on the points as written %+.3f, laid again at 0 move %+.3f W (likeness %.2f) | %s | inside the bar on %d of 16' % (n, t, word, c[n][t][0], b[0], b[1], ' '.join('%+.3f[%.2f]' % x for x in v), sum(abs(x[0]) < 0.0025 for x in v)))
print()
for word in ('old tool', 'one rule'):
    for pick, nm in ((lambda n: True, 'all eight pairs'), (lambda n: not n.startswith('H5'), 'H3 and H4, six pairs'), (lambda n: n.startswith('H5'), 'H5, two pairs')):
        K = [k for k in ALL if k[0] == word and pick(k[1]) and k[3] != 'as found']
        v = np.array([ALL[k][0] for k in K]); d = np.array([ALL[k][0] - ALL[k[:3] + ('as found',)][0] for k in K]); lk = np.array([ALL[k][1] for k in K])
        grp = ' | '.join('%s: off by %.3f at most, outside the bar on %d of %d' % (g, max(abs(ALL[k][0] - ALL[k[:3] + ('as found',)][0]) for k in K if k[3].startswith(g)), sum(abs(ALL[k][0]) > 0.0025 for k in K if k[3].startswith(g)), sum(1 for k in K if k[3].startswith(g))) for g in ('moved', 'tilted', 'wobbled'))
        print('copies, by the %s, %s: %d pair-lays; the slide runs %+.3f to %+.3f W; outside the bar (over 0.002 in size) on %d; 0.009 or over in size on %d; off the as-found slide by %.3f at most, median %.3f, over 0.002 on %d; likeness %.2f to %.2f, 0.85 or over on %d | %s' % (word, nm, len(v), v.min(), v.max(), (np.abs(v) > 0.0025).sum(), (np.abs(v) > 0.0085).sum(), np.abs(d).max(), np.median(np.abs(d)), (np.abs(d) > 0.0025).sum(), lk.min(), lk.max(), (lk >= 0.845).sum(), grp))
