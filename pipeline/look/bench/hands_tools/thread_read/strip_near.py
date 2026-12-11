# strip_near.py A.png B.png: the hem tool's OWN strips (lay_steps.py's lay(), hem_rows.py's lines) of two stills: where do their samples differ,
# by the distance across the hand line (cuff's side negative) and by the column along it. A check on hem_near.py, whose box is cut at the
# hand points' x range while the tool's strips lean outside it at the ends.
import sys, numpy as np
src = open('/tmp/wp/thr2/lay_steps.py').read().split('\nfor l in open')[0]; exec(src)
for l in open('/tmp/wp/thr2/lines400.txt'):
    if ', whole|' not in l: continue
    name, pts = l.strip().split('|'); a = lay(sys.argv[1], pts, 225.0); b = lay(sys.argv[2], pts, 225.0); t = a['t']; ds = np.abs(a['S'] - b['S']); n = ds.shape[1]
    out = []
    for lim in (3, 6, 10):
        m = (np.abs(t) <= lim)[:, None] & (ds > 0); cols = np.where(m.any(0))[0]
        out.append('within %d px: %d samples in %d columns%s, greatest step %.2f' % (lim, m.sum(), len(cols), (' (columns %d to %d of %d)' % (cols.min(), cols.max(), n)) if len(cols) else '', ds[m].max() if m.any() else 0))
    mid = np.zeros(n, bool); mid[8:n - 8] = True; m = (ds > 0) & mid[None, :]
    print('%s: %s | leaving out the 8 columns at each end, the nearest sample that differs lies %.1f px off the hand line' % (name.split(',')[0], '; '.join(out), np.abs(t)[m.any(1)].min() if m.any() else float('nan')))
