# chinfront.py <F2 tile> <render A>: the chin's bottom from the front by column: the row of the largest fall in brightness
# (mean of R,G,B, 7 px wide, 4 rows apart) between rows 668 and 716, as z under the eye middle
import sys, numpy as np
from PIL import Image
out = []
for c in (540, 560, 580, 600, 620, 640, 660):
    row = []
    for f in sys.argv[1:3]:
        a = np.asarray(Image.open(f).convert('RGB').crop((0, 0, 1200, 896))).astype(float).mean(2)
        g = a[:, c - 3:c + 4].mean(1); d = g[4:] - g[:-4]
        r = 668 + int(np.argmin(d[668:716])) + 2
        row.append((round(-38.666 + (448 - r) * 0.612, 1), int(round(-d[r - 2]))))
    print('  x %+5.1f mm  F2 %.1f (fall %d)  this %.1f (fall %d)  %+.1f' % ((600 - c) * 0.612, row[0][0], row[0][1], row[1][0], row[1][1], row[1][0] - row[0][0]))
