# prof_parts.py: prof.py's own walk (hem_bars_prof.py as it stands, the frame-400 lines and W 225 as prof.py has them) on the held
# frame-400 stills of thr2/oh_TIER (turn.png, shade.png, both.png) and the standing still. It opens no copy of the approved pictures:
# the copies' least and most at each of the 22 steps are read from the print /tmp/wp/hemr/t_prof.txt (Dec 10) and not measured again.
import subprocess, sys, re
import numpy as np
F = np.arange(-0.070, 0.0351, 0.005); H = '/tmp/wp/hemr/'
def rd(f, pts, W):
    o = subprocess.run([sys.executable, 'hem_bars_prof.py', '%s|x|%s|%s' % (f, pts, W), '--prof'], capture_output=True, text=True, cwd=H).stdout.split('\n')
    cuff = float(re.search(r'cuff lum ([\d.]+)', o[0]).group(1)); p = np.array([float(v) for v in o[1].split()]); t = -26 + 0.5 * np.arange(len(p))
    return np.interp(F * float(W), t, p) / cuff, cuff
L400 = {'left': '923,1188.0;950,1173.5;978,1167.0;1005,1169.0;1033,1179.5;1060,1188.0;1088,1204.0;1115,1229.5', 'right': '1603,1228.0;1630,1207.0;1657,1195.0;1684,1181.0;1712,1177.0;1739,1178.0;1766,1178.0;1793,1186.5'}
PR = {}
for l in open(H + 't_prof.txt'):
    m = re.match(r"(the copies' least|the copies' most|ours \w+ 400 \w+, as_it_stands)\s+(?:W 225 cuff\s+[\d.]+ )?\| ([\d. ]+)$", l.rstrip())
    if m and m.group(1) not in PR: PR[m.group(1)] = np.array([float(v) for v in m.group(2).split()])
lo, hi = PR["the copies' least"], PR["the copies' most"]; assert len(lo) == len(hi) == 22
print('steps of W: ' + ' '.join('%+.3f' % v for v in F))
print('%-34s | ' % "the copies' least (the print)" + ' '.join('%.2f' % v for v in lo)); print('%-34s | ' % "the copies' most (the print)" + ' '.join('%.2f' % v for v in hi)); print()
ctl = 0; R = {}
for tier in ('rough', 'film'):
    for still, f in (('as it stands', '/tmp/wp/thr2/of_%s/as_it_stands.png' % tier), ('turn off', '/tmp/wp/thr2/oh_%s/turn.png' % tier), ('shade off', '/tmp/wp/thr2/oh_%s/shade.png' % tier), ('both off', '/tmp/wp/thr2/oh_%s/both.png' % tier)):
        for side in ('left', 'right'):
            p, cuff = rd(f, L400[side], '225'); R[(tier, still, side)] = p
            print('%-34s | ' % ('%s %s, %s, cuff %.1f' % (tier, side, still, cuff)) + ' '.join('%.2f' % v for v in p))
            if still == 'as it stands':
                q = PR['ours %s 400 %s, as_it_stands' % (tier, side)]; n = int((np.abs(np.round(p, 2) - q) < 0.005).sum()); ctl += n
                print('   control: equal to the print\'s row at %d of 22 steps (greatest off %.2f)' % (n, np.abs(np.round(p, 2) - q).max()))
print('\ncontrol in all: %d of 88' % ctl); print()
def out(p): return [(k, p[k] - lo[k] if p[k] < lo[k] else p[k] - hi[k]) for k in range(22) if p[k] < lo[k] - 0.005 or p[k] > hi[k] + 0.005]
for (tier, still, side), p in R.items():
    o = out(p); near = [d for k, d in o if 8 <= k <= 14]; past = [d for k, d in o if k >= 15]; far = [d for k, d in o if k <= 4]
    print('%-30s | outside on %2d of 22 | 0.030 W in to the edge: under on %d of 7, worst %+.2f, over on %d | past the edge: over on %d of 7 (most %+.2f), under on %d | 0.070 to 0.050 in: over on %d of 5 (most %+.2f) | 0.045 to 0.035 in: outside on %d of 3' % (
        '%s %s, %s' % (tier, side, still), len(o), sum(1 for d in near if d < 0), min(near + [0]), sum(1 for d in near if d > 0), sum(1 for d in past if d > 0), max(past + [0]), sum(1 for d in past if d < 0), sum(1 for d in far if d > 0), max(far + [0]), sum(1 for k, d in o if 5 <= k <= 7)))
print()
for (tier, still, side), p in R.items():
    if still != 'as it stands': print('%-30s | the 5 farthest in, less as it stands: %s' % ('%s %s, %s' % (tier, side, still), ' '.join('%+.2f' % v for v in (p - R[(tier, 'as it stands', side)])[:5])))
