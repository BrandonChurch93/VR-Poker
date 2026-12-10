# B5905 (6), a read by files, no bar: the seen upper row's lower edge, how long it runs level, in the same level view as t2_ends.py (0.1 mm px).
# The page's row 4 counts columns of its own px side by side whose lowest row px is the same. Here the 0.1 mm columns are taken 6 and 6 (0.6 mm, near the
# page's px by the row's 125 columns over 75 mm), the lowest y of each, cut to rows of 0.6 mm at each of 6 starts; the longest run of the same row is printed
# for each start. Beside it in mm: the longest stretch of x on which the lower edge stays within 0.3 mm and within 0.6 mm of one level.
# usage: python3 -B t2_level.py <dir of glbio.py> <head.glb> <name=weight,...>
import sys, runpy, io, contextlib, numpy as np
with contextlib.redirect_stdout(io.StringIO()): G = runpy.run_path(__file__.replace('t2_level.py', 't2_ends.py'))
seen, PX, X0, Y0 = G['seen'], G['PX'], G['X0'], G['Y0']
cols = np.nonzero(seen.any(0))[0]; low = np.array([np.nonzero(seen[:, c])[0].min() for c in cols]) * 0.1; x = (X0 + (cols + .5) * PX) * 1000   # low in mm above the picture's foot
runs = []
for ph in range(6):
    g = [low[i:i + 6].min() for i in range(ph, len(low) - 5, 6)]; best = 0; at = 0; i = 0
    for sy in range(6):
        q = np.floor((np.array(g) + sy * 0.1) / 0.6).astype(int); i = 0
        while i < len(q):
            j = i
            while j + 1 < len(q) and q[j + 1] == q[i]: j += 1
            if j - i + 1 > best: best, at = j - i + 1, x[ph + i * 6]
            i = j + 1
    runs.append((best, at))
def stretch(tol):
    best = (0, 0); i = 0
    for i in range(len(low)):
        j = i; lo = hi = low[i]
        while j + 1 < len(low):
            lo2, hi2 = min(lo, low[j + 1]), max(hi, low[j + 1])
            if hi2 - lo2 > tol: break
            lo, hi = lo2, hi2; j += 1
        if j - i + 1 > best[0]: best = (j - i + 1, x[i])
    return best
s3, s6 = stretch(0.3001), stretch(0.6001)
print('%s: the seen row %d columns of 0.1 mm; taken as px of 0.6 mm, the longest level run by the 6 starts across (the most over 6 starts down): %s px; from x (mm): %s' % (sys.argv[2].split('/')[-1], len(cols), ', '.join(str(r[0]) for r in runs), ', '.join('%+.1f' % r[1] for r in runs)))
print('   the lower edge stays within 0.3 mm of one level on %.1f mm at the most (from x %+.1f mm), within 0.6 mm on %.1f mm (from x %+.1f mm)' % (s3[0] * 0.1, s3[1], s6[0] * 0.1, s6[1]))
mid = (x > -11.4) & (x < 11.4); print('   on x -11.4 to +11.4 mm (38 px of 0.6 mm about the middle) the lower edge spans %.2f mm from its lowest to its highest' % (low[mid].max() - low[mid].min()))
