# hem_near.py A.png B.png: do two stills differ NEAR the hem's seen line? For each cuff (the hem's 8 points of lines400.txt, frame 400): of the px
# within 60 px of the hem's line on the cuff's side, how many differ at all, by their distance from the line (px): the nearest that differs, and
# the counts within 3, 6, 10, 15 px. A control for (RF6): the hem's last 3 px can only move in the picture if px there differ.
import sys, numpy as np
from PIL import Image
a = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(int); b = np.asarray(Image.open(sys.argv[2]).convert('RGB')).astype(int); df = np.abs(a - b).max(2)
for l in open('/tmp/wp/thr2/lines400.txt'):
    if ', whole|' not in l: continue
    name, pts = l.strip().split('|'); P = np.array([[float(v) for v in q.split(',')] for q in pts.split(';')]); x0, x1 = int(P[:, 0].min()), int(P[:, 0].max()); y0, y1 = int(P[:, 1].min()) - 70, int(P[:, 1].max()) + 70
    yy, xx = np.mgrid[y0:y1, x0:x1]; dmin = np.full(yy.shape, 1e9)
    for p, q in zip(P[:-1], P[1:]):
        d = q - p; u = np.clip(((xx - p[0]) * d[0] + (yy - p[1]) * d[1]) / (d @ d), 0, 1); dmin = np.minimum(dmin, np.hypot(xx - p[0] - u * d[0], yy - p[1] - u * d[1]))
    D = df[y0:y1, x0:x1] > 0; n = D.sum()
    print('%s: px that differ within 60 px of the hem\'s line: %d; the nearest lies %s px from it; within 3 px: %d, 6 px: %d, 10 px: %d, 15 px: %d; the greatest step within 10 px: %d'
          % (name.split(',')[0], (D & (dmin <= 60)).sum(), ('%.1f' % dmin[D].min()) if n else 'none', (D & (dmin <= 3)).sum(), (D & (dmin <= 6)).sum(), (D & (dmin <= 10)).sum(), (D & (dmin <= 15)).sum(), df[y0:y1, x0:x1][dmin <= 10].max()))
