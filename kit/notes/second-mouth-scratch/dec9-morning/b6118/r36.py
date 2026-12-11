#!/usr/bin/env python3
"""SCRATCH r36.py: see r36.words.txt (B6118 (3)). By files alone: the tip's film db9ba1f1 beside bcbbbe7c's film 1b847a62 at the places the page's
rows 3, 4 and 6 read. Reads two film files, two fit files and c98.py's own reader; writes nothing. No light, no draw, no bar."""
import sys, json, io, contextlib, numpy as np
sys.path.insert(0, '/tmp/t2d/gl'); import glbio
FILES = [("the tip's film db9ba1f1", '/tmp/s113/tip/donnie-head.film.glb', 2718, 132, 17), ("bcbbbe7c's film 1b847a62", '/tmp/s113/base.film.glb', 2379, 132, 13)]
FITS = [('/tmp/l99/fit.bfa3d3fa.json', '/tmp/l99/fit.bcbbbe7c.json')]
# (a) the fit files: the keys that name the ends' shade and the lower edge on film
a, b = (json.load(open(p)) for p in FITS[0])
def get(d, path):
    for k in path.split('.'):
        if not isinstance(d, dict) or k not in d: return 'no such key'
        d = d[k]
    return json.dumps(d)
print('(a) THE FIT FILES, the tip bfa3d3fa then bcbbbe7c:')
for k in ('teethEndsShade.film.left', 'teethEndsShade.film.right', 'upperRow.edgeByTier.film', 'upperRowWideIn.film', 'upperRow.rootsByTier.film', 'upperShiftMmByTier.film'):
    print('   %s: %s | %s' % (k, get(a, k)[:110], get(b, k)[:150]))
# (b) the paint the files hold on the upper teeth (COLOR_0), at rest, by bands across the row: a sixth of the row's width at each end, the middle third
print("(b) THE PAINT THE FILES HOLD on the upper teeth's points (COLOR_0, Lum 0.2126, 0.7152, 0.0722), at rest, by the points' place across the row:")
P = {}
for lab, glb, *_ in FILES:
    g, bb = glbio.read(glb); D = glbio.read_draw(g, bb, 'teeth_upper'); pos = D['attrs']['POSITION'].reshape(-1, 3); col = D['attrs']['COLOR_0'].reshape(len(pos), -1)[:, :3]
    L = col @ np.array([0.2126, 0.7152, 0.0722]); ax = int(np.argmax(pos.max(0) - pos.min(0))); x = pos[:, ax]; lo, hi = x.min(), x.max(); t = (x - lo) / (hi - lo)
    P[lab] = (pos, L)
    low, mid, high = L[t < 1 / 6].mean(), L[(t >= 1 / 3) & (t <= 2 / 3)].mean(), L[t > 5 / 6].mean()
    lo20, hi20 = L[t < 0.08].mean(), L[t > 0.92].mean()
    print('   %s: %d points, the row %.1f mm wide on axis %d. End sixth at the low side %.3f, middle third %.3f, end sixth at the high side %.3f: %.3f and %.3f of the middle. Outermost 8 in 100: %.3f and %.3f of the middle.'
          % (lab, len(pos), (hi - lo) * 1000, ax, low, mid, high, low / mid, high / mid, lo20 / mid, hi20 / mid))
(p0, L0), (p1, L1) = P[FILES[0][0]], P[FILES[1][0]]
if len(p0) == len(p1):
    d = np.linalg.norm(p0 - p1, axis=1) * 1000
    print('   the two files point by point (the same %d points in the same order, by count alone): moved more than 0.05 mm: %d points, the most %.2f mm; paint differs by more than 0.01: %d points.' % (len(p0), int((d > 0.05).sum()), d.max(), int((np.abs(L0 - L1) > 0.01).sum())))
# (c) the lower edge by files in the page's pose (c98.py's reader, each px at four places, the page's outline rule B: two places or more), the page's own level-run rule
src = open('/tmp/l98/c98.py').read().split('\n'); cut = next(i for i, l in enumerate(src) if l.startswith('R = [(lab, read(glb), pg, pc)'))
G = {}
with contextlib.redirect_stdout(io.StringIO()): exec(compile('\n'.join(src[:cut]), 'c98.py', 'exec'), G)
print("(c) THE LOWER EDGE BY FILES, in the page's pose (c98.py's reader), the page's own rule for the level run (neighbouring columns whose last tooth px stands on one y):")
for lab, glb, pg, pc, run in FILES:
    C = G['cols'](G['read'](glb), 2); s = sum(e - t + 1 for _, t, e, _, _ in C); ok = abs(s - pg) <= 30 and abs(len(C) - pc) <= 1
    best = (0, 0, 0); i = 0
    while i < len(C):
        j = i
        while j + 1 < len(C) and C[j + 1][0] == C[j][0] + 1 and C[j + 1][2] == C[i][2]: j += 1
        if j - i + 1 > best[0]: best = (j - i + 1, C[i][0], C[i][2])
        i = j + 1
    n = len(C); six = round(n / 6); third = round(n / 3); tall = lambda q: np.mean([e - t + 1 for _, t, e, _, _ in q])
    print('   %s: outline %d px in %d columns (the page %d in %d). CHECK %s. Level run %d px from page x %d at y %d (the page: %d px). The ends\' height: %.1f and %.1f px over a middle of %.1f: %.3f and %.3f.'
          % (lab, s, n, pg, pc, 'met' if ok else 'MISSED', best[0], best[1], best[2], run, tall(C[:six]), tall(C[n - six:]), tall(C[third:n - third]), tall(C[:six]) / tall(C[third:n - third]), tall(C[n - six:]) / tall(C[third:n - third])))
