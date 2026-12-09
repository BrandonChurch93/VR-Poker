"""B4932 (c) bar 2: the lower row's dark lines at x 440 and x 479 on the film laugh at 13.3 degrees. For each still: the lower row's columns' mean Lum (px with the lower
row's paint in the parts' still), the median of the columns within 8 px (the neighbours; finds.py's own rule), and each column's Lum over that median, for x 436..446 and
x 474..486. A line is deeper than 8 percent where the ratio is under 0.92. Also: the same ratio with the line's own columns left out of the neighbours.
usage: lines.py <still.png> [<still.png> ...]   (each with its .parts.png beside it)"""
import sys, numpy as np
from PIL import Image
for f in sys.argv[1:]:
    L = np.array(Image.open(f).convert('RGB')).astype(float); M = np.array(Image.open(f[:-4] + '.parts.png').convert('RGB')).astype(int); lum = L @ np.array([0.2126, 0.7152, 0.0722])
    low = np.abs(M - np.array((156, 221, 86))).max(2) < 14
    ys, xs = np.nonzero(low); low &= (np.arange(low.shape[0])[:, None] > 500) & (np.arange(low.shape[0])[:, None] < 760)
    cols = np.nonzero(low.any(0))[0]; cm = np.array([lum[:, x][low[:, x]].mean() for x in cols]); loc = np.array([np.median(cm[max(0, i - 8):i + 9]) for i in range(len(cm))])
    print(f"{f.split('/')[-2]}: the lower row's columns x {cols[0]}..{cols[-1]}")
    for name, a, b, line in (('x 440', 436, 446, (440, 441)), ('x 479', 474, 486, (479, 480, 481))):
        ii = [i for i, x in enumerate(cols) if a <= x <= b]
        print(f"  {name}: x, Lum, the neighbours' median, Lum over it: " + '; '.join(f"{cols[i]} {cm[i]:.0f} {loc[i]:.0f} {cm[i] / loc[i]:.3f}" for i in ii))
        for x in line:
            i = list(cols).index(x); nb = [cm[j] for j in range(max(0, i - 8), min(len(cm), i + 9)) if cols[j] not in line]
            print(f"    x {x}: Lum {cm[i]:.1f}; over the median of the neighbours within 8 px without the line's own columns ({np.median(nb):.1f}): {cm[i] / np.median(nb):.3f}; under by {100 * (1 - cm[i] / np.median(nb)):.1f} percent")
