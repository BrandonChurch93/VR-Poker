"""box_dark_read.py -- the read of box_dark_words.txt (pushed before this tool existed). Kept stills alone; writes nothing; no bar. No line is cut."""
import sys
sys.dont_write_bytecode = True
import numpy as np
from PIL import Image
J = "/tmp/vh/joinrest"; W = ("asis", "k00", "k15", "k25", "k35")
def lum(p):
    A = np.asarray(Image.open(p).convert("RGB")).astype(np.float64); assert A.shape == (720, 1280, 3), A.shape
    return 0.2126 * A[..., 0] + 0.7152 * A[..., 1] + 0.0722 * A[..., 2], A
print("box_dark_read.py: px of the patch x 440..839, y 340..659 (128,000 px) with lum under 25, on the close rest stills of part_fall. The row's bars (not laid here): outside the mouth's inside no more than 2,411 rough, 2,196 film.")
for t in ("rough", "film"):
    L0, A0 = lum("%s/V_asis_%s/vince_%s_close_rest.png" % (J, t, t))
    for w in W:
        L, A = lum("%s/V_%s_%s/vince_%s_close_rest.png" % (J, w, t, t)); P = np.zeros((720, 1280), bool); P[340:660, 440:840] = True
        dk = (L < 25) & P; d = (np.abs(A - A0).max(2) > 0) & P; ys, xs = np.nonzero(d)
        box = "none" if not len(ys) else "x %d..%d, y %d..%d" % (xs.min(), xs.max(), ys.min(), ys.max())
        print("   %s %s: total dark %d | px of the patch that differ from asis %d (%s) | dark among those %d, dark among the others %d | dark in asis at the px that differ %d | least lum of the patch %.1f" % (t, w, int(dk.sum()), int(d.sum()), box, int((dk & d).sum()), int((dk & ~d).sum()), int(((L0 < 25) & d).sum()), float(L[P].min())))
print("ended")
