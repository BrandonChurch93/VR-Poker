# split_sal.py <dir> (B5872 (3)): reads the four stills only; no draw. For each view it parts the px that differ OUTSIDE the words' mouth box into groups
# of touching px (8 neighbours, groups joined when within 6 px) and prints each group's count, own box and greatest step; and prints the same for the
# groups inside the box. No bar.
import sys, numpy as np
from PIL import Image
from scipy import ndimage
O = sys.argv[1]
rd = lambda k: np.asarray(Image.open(f"{O}/{k}/sal_rough_cam_laugh.png").convert("RGB")).astype(int)
for v, (x0, x1, y0, y1) in (("f13", (535, 745, 290, 465)), ("f70", (622, 658, 348, 378))):
    step = np.abs(rd("tip_" + v) - rd("car_" + v)).max(axis=2); box = np.zeros(step.shape, bool); box[y0:y1 + 1, x0:x1 + 1] = True
    for name, m in (("outside", (step > 0) & ~box), ("inside", (step > 0) & box)):
        lab, n = ndimage.label(ndimage.binary_dilation(m, iterations=3, structure=np.ones((3, 3), bool)))
        print(f"{v} {name} the box: {int(m.sum())} px in {n} groups")
        for g in range(1, n + 1):
            ys, xs = np.nonzero(m & (lab == g))
            print(f"   group {g}: {len(xs)} px, x {xs.min()}..{xs.max()}, y {ys.min()}..{ys.max()}, greatest step {int(step[ys, xs].max())}")
