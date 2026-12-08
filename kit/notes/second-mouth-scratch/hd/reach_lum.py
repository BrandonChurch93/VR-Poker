# SCRATCH reach_lum.py <still> <all parts painted> <upper teeth painted> <box> <name>: B2790 (1), the readers' way.
# Opening = px the paint of parts 1 to 5 and both tooth nodes changed by over 40; its width = the span on its widest row. Tooth band = the px rows where
# the painted upper teeth are at least half as wide as on their widest row. Lit teeth = px over lum 105 (0.299 r + 0.587 g + 0.114 b) inside the opening in
# that band; a column counts with 3 or more such px. Reach = the lit columns' span over the opening's width; dark at each side = px from the opening's end
# to the first lit column, also as a part of the opening's width. Band over the teeth = in the lit columns, px from the opening's top to the first lit px (median).
import sys, numpy as np
from PIL import Image
x0, y0, x1, y1 = map(int, sys.argv[4].split(','))
cut = lambda p: np.asarray(Image.open(p).convert('RGB')).astype(float)[y0:y1, x0:x1]
a = cut(sys.argv[1]); d = lambda p: np.abs(cut(p) - a).max(2) > 40
op, te = d(sys.argv[2]), d(sys.argv[3]); lum = a @ np.array([0.299, 0.587, 0.114])
wo = [(np.nonzero(op[y])[0].min(), np.nonzero(op[y])[0].max()) if op[y].any() else None for y in range(op.shape[0])]
oy = max((y for y in range(len(wo)) if wo[y]), key=lambda y: wo[y][1] - wo[y][0]); ox0, ox1 = wo[oy]; ow = ox1 - ox0 + 1
tw = te.sum(1); band = np.nonzero(tw >= 0.5 * tw.max())[0]; b0, b1 = band.min(), band.max()
lit = (lum > 105) & op; lit[:b0] = False; lit[b1 + 1:] = False; cols = np.nonzero(lit.sum(0) >= 3)[0]; lx0, lx1 = cols.min(), cols.max(); span = lx1 - lx0 + 1
dl, dr = lx0 - ox0, ox1 - lx1
top = []
for x in cols:
    oc = np.nonzero(op[:, x])[0]; lc = np.nonzero(lit[:, x])[0]
    if len(oc) and len(lc): top.append(int(lc.min() - oc.min()))
hole = [int(x) for x in range(lx0, lx1 + 1) if lit[:, x].sum() < 3]
print(f"{sys.argv[5]}: opening x {ox0}-{ox1} ({ow} px, row y {oy}); band y {b0}-{b1}; lit teeth x {lx0}-{lx1} ({span} px), reach {span/ow:.2f}; dark left {dl} px ({dl/ow:.2f}), right {dr} px ({dr/ow:.2f}); "
      f"band over the teeth median {int(np.median(top))} px, greatest {max(top)}, columns with 2 px or more {sum(1 for t in top if t >= 2)} of {len(top)}; unlit columns inside the row {len(hole)}")
