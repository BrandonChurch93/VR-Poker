# near_sides.py A.png B.png: px that differ near the hem's HAND line (lines400.txt), counted on BOTH sides of it (hem_near.py's distance, no side cut),
# and by the signed distance across the line as the hem tool's strips have it (cuff's side negative).
import sys, numpy as np
from PIL import Image
a = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(int); b = np.asarray(Image.open(sys.argv[2]).convert('RGB')).astype(int); df = np.abs(a - b).max(2)
for l in open('/tmp/wp/thr2/lines400.txt'):
    if ', whole|' not in l: continue
    name, pts = l.strip().split('|'); P = np.array([[float(v) for v in q.split(',')] for q in pts.split(';')]); x0, x1 = int(P[:, 0].min()), int(P[:, 0].max()); y0, y1 = int(P[:, 1].min()) - 70, int(P[:, 1].max()) + 70
    yy, xx = np.mgrid[y0:y1, x0:x1]; dmin = np.full(yy.shape, 1e9); sgn = np.zeros(yy.shape)
    for p, q in zip(P[:-1], P[1:]):
        d = q - p; u = np.clip(((xx - p[0]) * d[0] + (yy - p[1]) * d[1]) / (d @ d), 0, 1); dd = np.hypot(xx - p[0] - u * d[0], yy - p[1] - u * d[1])
        cr = d[0] * (yy - p[1]) - d[1] * (xx - p[0]); m = dd < dmin; sgn[m] = np.sign(cr[m]); dmin = np.minimum(dmin, dd)
    D = df[y0:y1, x0:x1]
    for s, nm in ((-1, 'side A (cross < 0)'), (1, 'side B (cross > 0)')):
        m = (sgn == s) & (D > 0)
        print('%s, %s: px that differ within 60 px: %d; nearest %.1f px; within 3 px: %d, 6 px: %d, 10 px: %d; the greatest step within 6 px: %d' % (name.split(',')[0], nm, (m & (dmin <= 60)).sum(),
              dmin[m].min() if m.any() else float('nan'), (m & (dmin <= 3)).sum(), (m & (dmin <= 6)).sum(), (m & (dmin <= 10)).sum(), D[m & (dmin <= 6)].max() if (m & (dmin <= 6)).any() else 0))
