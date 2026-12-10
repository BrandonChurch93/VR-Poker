# wide.py: the median profile across the hem at frame 833 as it stands on both tiers, 1 px steps from 0.20 W in (minus) to 0.20 W out (plus),
# the four lines of the right cuff averaged; printed in bands of 0.02 W: rough, film, film less rough (luma of 255). A read.
import subprocess, sys, os, re, numpy as np
LINES = ['1502,1190;1685,1130', '1495,1182;1675,1118', '1498,1186;1680,1124', '1500,1192;1683,1132']
if os.path.exists('/tmp/wp/hemr/line4.txt'): LINES[3] = open('/tmp/wp/hemr/line4.txt').read().strip()
W = 225.0; P = {}
for tier in ('rough', 'film'):
    r = subprocess.run([sys.executable, '/tmp/wp/hemr/hem_bars_wide.py', '--wide'] + ['/tmp/wp/hemr/oq_%s/as_it_stands.png|%s|%s|225' % (tier, tier, l) for l in LINES], capture_output=True, text=True).stdout
    rows = [np.array([float(x) for x in l.split()[1:]]) for l in r.splitlines() if l.strip().startswith('wide')]
    n = min(len(x) for x in rows); P[tier] = np.mean([x[:n] for x in rows], axis=0)
n = min(len(P['rough']), len(P['film'])); t = -0.20 * W + np.arange(n)   # px from the edge, 1 px steps
print('band (W in from the edge, minus; out past it, plus) | px | rough | film | film less rough')
for a in np.arange(-0.20, 0.199, 0.02):
    m = (t >= a * W) & (t < (a + 0.02) * W)
    if m.sum(): print('%+.2f to %+.2f | %+5.1f to %+5.1f | %.1f | %.1f | %+.1f' % (a, a + 0.02, t[m][0], t[m][-1], P['rough'][:n][m].mean(), P['film'][:n][m].mean(), (P['film'][:n][m] - P['rough'][:n][m]).mean()))
print('px by px, rough: ' + ' '.join('%.0f' % v for v in P['rough'][:n]))
print('px by px, film:  ' + ' '.join('%.0f' % v for v in P['film'][:n]))
