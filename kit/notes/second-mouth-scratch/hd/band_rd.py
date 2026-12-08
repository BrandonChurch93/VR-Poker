# SCRATCH band_rd.py <still> <all painted> <teeth painted> <gums painted> <box> <name> [ka7 box x0,y0,x1,y1 in the cell]: B2810 (3). The dark band over the upper teeth
# the readers' way: in each lit column (as reach_rd.py), from the first lit tooth px upward, the px counted until the lip is met (2 px in a row with lum 85 or more);
# each px of that run is told by what it is: upper tooth (paint), gum (paint), other piece (paint: hollow or tongue), or the head's own skin (no paint changed it).
import sys, numpy as np
from PIL import Image
x0, y0, x1, y1 = map(int, sys.argv[5].split(','))
cut = lambda p: np.asarray(Image.open(p).convert('RGB')).astype(float)[y0:y1, x0:x1]
a = cut(sys.argv[1]); d = lambda p: np.abs(cut(p) - a).max(2) > 40
op, te, gu = d(sys.argv[2]), d(sys.argv[3]), d(sys.argv[4]); lum = a @ np.array([0.299, 0.587, 0.114]); mx, mn = a.max(2), a.min(2); sat = np.where(mx > 0, (mx - mn) / np.maximum(mx, 1), 0)
tw = te.sum(1); band = np.nonzero(tw >= 0.5 * tw.max())[0]; b0, b1 = band.min(), band.max()
lit = (lum > 105) & (sat < 0.42) & op; lit[:b0 - 6] = False; lit[b1 + 1:] = False; cols = np.nonzero(lit.sum(0) >= 3)[0]
cls = np.where(te, 1, np.where(gu, 2, np.where(op, 3, 0))); names = ['skin', 'tooth', 'gum', 'other piece']
runs = []; tot = np.zeros(4, int); csum = [np.zeros(3) for _ in range(4)]; mine = []
for x in cols:
    y = int(np.nonzero(lit[:, x])[0].min()); n = 0; k = np.zeros(4, int); yy = y - 1
    while yy > 0 and not (lum[yy, x] >= 85 and lum[yy - 1, x] >= 85) and n < 30:
        k[cls[yy, x]] += 1; csum[cls[yy, x]] += a[yy, x]; n += 1; yy -= 1
    runs.append(n); tot += k; oc = np.nonzero(op[:, x])[0]; mine.append(y - int(oc.min()))
runs = np.array(runs); mid = (cols > cols.min() + 0.25 * (cols.max() - cols.min())) & (cols < cols.min() + 0.75 * (cols.max() - cols.min()))
print(f"{sys.argv[6]}: {len(cols)} lit columns; the readers' band (first lit px up to the lip): median {int(np.median(runs))} px, quarter and three quarters {int(np.percentile(runs,25))} and {int(np.percentile(runs,75))}, greatest {runs.max()}; in the middle half median {int(np.median(runs[mid]))}, at the ends median {int(np.median(runs[~mid]))}; "
      f"reach_rd's count (the paint's top to the first lit px) median {int(np.median(mine))}; the band's px by what they are: " + ', '.join(f"{names[i]} {tot[i]} ({(csum[i]/max(tot[i],1)).round().astype(int).tolist()})" for i in range(4)) + f" of {tot.sum()}")
if len(sys.argv) > 7:
    bx0, by0, bx1, by1 = map(int, sys.argv[7].split(',')); s = (slice(by0, by1 + 1), slice(bx0, bx1 + 1)); dk = lum[s] < 45
    print(f"   ka7's box x {bx0}-{bx1}, y {by0}-{by1}: px with lum under 45: {int(dk.sum())}; of them " + ', '.join(f"{names[i]} {int((dk & (cls[s] == i)).sum())}" for i in range(4)))
