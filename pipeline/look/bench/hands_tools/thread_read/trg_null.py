# trg_null.py A B: counts texels that differ between two pictures (a null for the page read)
import sys
import numpy as np
from PIL import Image
a = np.asarray(Image.open(sys.argv[1]).convert("RGB")).astype(int); b = np.asarray(Image.open(sys.argv[2]).convert("RGB")).astype(int)
if a.shape != b.shape: print("shapes differ", a.shape, b.shape); sys.exit(0)
d = np.abs(a - b).max(axis=2); ys = np.nonzero(d.any(axis=1))[0]
print("texels that differ: %d of %d; greatest step %d; rows y %s" % ((d > 0).sum(), d.size, d.max(), ("%d..%d" % (ys[0], ys[-1])) if len(ys) else "-"))
