"""B5098, the print's read: the refit's parts picture against the same view drawn with one pair of lower teeth painted cyan (toothpaint.sh): the px that
differ, where they stand, their paint; and what the refit's row px past the joined row (endpieces.py) read in the painted picture.
usage: toothread.py <refit parts png> <painted parts png> <refit lit png> <painted lit png>"""
import sys, numpy as np
from PIL import Image
from scipy import ndimage
from collections import Counter
a = np.array(Image.open(sys.argv[1]).convert('RGB')).astype(int); b = np.array(Image.open(sys.argv[2]).convert('RGB')).astype(int)
la = np.array(Image.open(sys.argv[3]).convert('RGB')).astype(int); lb = np.array(Image.open(sys.argv[4]).convert('RGB')).astype(int)
print(f"the lit stills: px that differ at all {int((la != lb).any(2).sum())}")
d = (a != b).any(2); print(f"the parts pictures: px that differ at all {int(d.sum())}")
if d.any():
    ys, xs = np.nonzero(d); print(f"  they stand at x {xs.min()}..{xs.max()}, y {ys.min()}..{ys.max()}; their paint in the painted picture, the commonest: {Counter(map(tuple, b[d].tolist())).most_common(3)}")
    lab, n = ndimage.label(d, np.ones((3, 3), bool))
    for k in range(1, n + 1):
        ys, xs = np.nonzero(lab == k); print(f"  piece {k}: {len(ys)} px, x {xs.min()}..{xs.max()}, y {ys.min()}..{ys.max()}")
lo = np.abs(a - np.array((156, 221, 86))).sum(2) <= 6; lab, n = ndimage.label(lo, np.ones((3, 3), bool)); sz = ndimage.sum(lo, lab, range(1, n + 1)); big = 1 + int(np.argmax(sz)); out = lo & (lab != big)
ys, xs = np.nonzero(out); print(f"the refit's row px past the joined row: {int(out.sum())}; in the painted picture they read: {Counter(map(tuple, b[out].tolist())).most_common(4)}; of them changed {int((d & out).sum())}")
row = lo & (lab == big); print(f"the refit's joined row: {int(row.sum())} px; of them changed in the painted picture {int((d & row).sum())}")
