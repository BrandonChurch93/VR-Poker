# blk.py A B: the count of px that differ at all, by blocks of 136 x 102 px (20 x 15 blocks). A read.
import sys, numpy as np
from PIL import Image
a = np.asarray(Image.open(sys.argv[1]).convert("RGB")).astype(int); b = np.asarray(Image.open(sys.argv[2]).convert("RGB")).astype(int)
d = (np.abs(a - b).max(axis=2) > 0)
for r in range(15):
    print(" ".join("%5d" % d[r*102:(r+1)*102, c*136:(c+1)*136].sum() for c in range(20)))
