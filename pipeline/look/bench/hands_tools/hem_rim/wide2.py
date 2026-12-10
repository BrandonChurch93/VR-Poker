# wide2.py: frame 833 as it stands, right cuff, four lines, both tiers: the cuff's median as the bar's tool takes it (0.06 to 0.18 W in, the
# stitch rows inside it) and with the two stitch rows left out (px -40.5 to -33.5 and -24.5 to -18.5 from the edge left out; what is kept is
# -33 to -25 and -18 to -13.5 px), and the rim over each. A read: the bar's own number is the first; the second is beside it, moves no row.
import subprocess, sys, os, re, numpy as np
LINES = ['1502,1190;1685,1130', '1495,1182;1675,1118', '1498,1186;1680,1124', '1500,1192;1683,1132']
if os.path.exists('/tmp/wp/hemr/line4.txt'): LINES[3] = open('/tmp/wp/hemr/line4.txt').read().strip()
W = 225.0; out = {}
for tier in ('rough', 'film'):
    r = subprocess.run([sys.executable, '/tmp/wp/hemr/hem_bars_wide.py', '--wide'] + ['/tmp/wp/hemr/oq_%s/as_it_stands.png|%s|%s|225' % (tier, tier, l) for l in LINES], capture_output=True, text=True).stdout
    L = r.splitlines(); res = []
    for i in range(0, len(L), 2):
        m = re.search(r'cuff lum ([0-9.]+), sleeve ([0-9.]+); rim ([0-9.]+)', L[i]); cuff, rim = float(m.group(1)), float(m.group(3)) * float(m.group(1))
        p = np.array([float(x) for x in L[i + 1].split()[1:]]); t = -0.20 * W + np.arange(len(p))
        keep = ((t >= -33) & (t <= -25)) | ((t >= -18) & (t <= -13.5)); rows = ((t >= -40.5) & (t <= -33.5)) | ((t >= -24.5) & (t <= -18.5))
        res.append((cuff, rim, np.median(p[keep]), np.median(p[rows]), p[(t >= -24.5) & (t <= -18.5)].max(), p[(t >= -40.5) & (t <= -33.5)].max()))
    out[tier] = np.array(res)
    f = lambda v, d=1: ', '.join(('%.' + str(d) + 'f') % x for x in v)
    a = out[tier]
    print('%s | cuff as the tool takes it %s | cloth between the rows %s | the rows %s | first row at its most %s | second row at its most %s' % (tier, f(a[:, 0]), f(a[:, 2]), f(a[:, 3]), f(a[:, 4]), f(a[:, 5])))
    print('   rim over cuff %s | rim over the cloth between the rows %s' % (f(a[:, 1] / a[:, 0], 3), f(a[:, 1] / a[:, 2], 3)))
R, F = out['rough'], out['film']
g1 = R[:, 1] / R[:, 0] - F[:, 1] / F[:, 0]; g2 = R[:, 1] / R[:, 2] - F[:, 1] / F[:, 2]
print('rough less film, rim over cuff: %s | rim over the cloth between the rows: %s' % (', '.join('%.3f' % x for x in g1), ', '.join('%.3f' % x for x in g2)))
print('film less rough: cuff %s | cloth between the rows %s | first row at its most %s | second row at its most %s' % tuple(', '.join('%+.1f' % x for x in (F[:, k] - R[:, k])) for k in (0, 2, 4, 5)))
