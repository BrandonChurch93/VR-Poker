"""box_red_read.py -- the read of box_red_words.txt (pushed before this tool existed). Kept stills alone; writes nothing; no bar. No line is cut."""
import sys
sys.dont_write_bytecode = True
import numpy as np
from PIL import Image
J = "/tmp/vh/joinrest"; W = ("asis", "k00", "k15", "k25", "k35"); BOX = {"close": (440, 840, 340, 660), "seat": (600, 691, 340, 396)}
def rd(w, t, v):
    A = np.asarray(Image.open("%s/V_%s_%s/vince_%s_%s_rest.png" % (J, w, t, t, v)).convert("RGB")).astype(np.float64); assert A.shape == (720, 1280, 3), A.shape
    return A
print("box_red_read.py: px with R over 40 and R / G over 2.0 (and over 2.2) in the close still's patch x 440..839, y 340..659 and the seat still's box x 600..690, y 340..395. The light's row's bars (another still; not laid here): mouthRedPx no more than 20, faceRedPx no more than 500.")
for v in ("close", "seat"):
    x0, x1, y0, y1 = BOX[v]
    for t in ("rough", "film"):
        A0 = rd("asis", t, v)[y0:y1, x0:x1]
        for w in W:
            A = rd(w, t, v)[y0:y1, x0:x1]; r = A[..., 0]; g = np.maximum(A[..., 1], 1.0); d = np.abs(A - A0).max(2) > 0
            a = (r > 40) & (r / g > 2.0); b = (r > 40) & (r / g > 2.2); lo = r <= 40
            print("   %s %s %s: px %d | R/G over 2.0: %d (among the px that differ from asis %d) | over 2.2: %d (among those that differ %d) | R no more than 40: %d (among those that differ %d) | px that differ %d | greatest R/G where R over 40: %.2f" % (v, t, w, A.shape[0] * A.shape[1], int(a.sum()), int((a & d).sum()), int(b.sum()), int((b & d).sum()), int(lo.sum()), int((lo & d).sum()), int(d.sum()), float((r / g)[r > 40].max())))
print("ended")
