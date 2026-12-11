"""cap_under_read.py -- the read of cap_under_words.txt (pushed before this tool existed). Kept stills alone; writes nothing; no bar. No line is cut."""
import sys
sys.dont_write_bytecode = True
import numpy as np
from PIL import Image
J = "/tmp/vh/joinrest"
def lum(w, t):
    A = np.asarray(Image.open("%s/V_%s_%s/vince_%s_close_rest.png" % (J, w, t, t)).convert("RGB")).astype(np.float64); assert A.shape == (720, 1280, 3)
    return 0.2126 * A[..., 0] + 0.7152 * A[..., 1] + 0.0722 * A[..., 2]
print("cap_under_read.py: close rest stills, columns x 488..657, the line's row taken as y 470; bands of 8 rows; 8-bit lum after the page's curve (not a light's share).")
for t in ("rough", "film"):
    A = lum("asis", t); C = lum("cap0", t)
    print("== %s: band (rows from the line; minus is over it) | lum middle asis | lum middle cap0 | middle of the px's ratio asis / cap0 | px left out (cap0 lum under 1) | px of the band that differ" % t)
    for r0 in range(-88, 160, 8):
        a = A[470 + r0:470 + r0 + 8, 488:658]; c = C[470 + r0:470 + r0 + 8, 488:658]; ok = c >= 1.0
        print("   rows %4d to %4d | %6.1f | %6.1f | %.3f | %d | %d of %d" % (r0, r0 + 7, float(np.median(a)), float(np.median(c)), float(np.median(a[ok] / c[ok])), int((~ok).sum()), int((np.abs(a - c) > 0).sum()), a.size))
print("ended")
