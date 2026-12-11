"""lip_room_read.py -- the read of lip_room_words.txt (pushed before this tool existed). Kept stills alone; writes nothing; no bar. No line is cut."""
import sys
sys.dont_write_bytecode = True
import numpy as np
from PIL import Image
J = "/tmp/vh/joinrest"; W = ("asis", "cap0", "boxz", "both"); NONE = {"asis": 25, "cap0": 25, "boxz": 4, "both": 4}
print("lip_room_read.py: the upper side of the lips' line on the seat stills, columns x 624..651, by lips_rest_outline.py's written recipe; d = peak q less the skin's q.")
bad = []
for t in ("rough", "film"):
    for w in W:
        A = np.asarray(Image.open("%s/V_%s_%s/vince_%s_seat_rest.png" % (J, w, t, t)).convert("RGB")).astype(float); assert A.shape == (720, 1280, 3)
        L = 0.2126 * A[:, :, 0] + 0.7152 * A[:, :, 1] + 0.0722 * A[:, :, 2]; S = A.sum(2); Q = np.where(S > 0, 100 * (A[:, :, 0] - A[:, :, 1]) / np.maximum(S, 1), 0)
        row = min(range(363, 370), key=lambda y: L[y, 637:648].mean()); d = []; rgp = []; rgs = []; need = []
        for x in range(624, 652):
            ys = list(range(row - 2, row + 3)); ly = min(ys, key=lambda y: (L[y, x], y))
            top = [row - 14, row - 13, row - 12]; qs = float(np.mean([Q[y, x] for y in top])); cand = [ly - k for k in range(2, 9)]; py = max(cand, key=lambda y: Q[y, x])
            d.append(float(Q[py, x]) - qs); rgp.append(A[py, x, 0] / max(A[py, x, 1], 1.0))
            Rs, Gs, Bs = [float(np.mean([A[y, x, c] for y in top])) for c in range(3)]; rgs.append(Rs / max(Gs, 1.0))
            Ssum = Rs + Gs + Bs; R2 = ((Rs + Gs) + (qs + 2.0) * Ssum / 100.0) / 2.0; G2 = (Rs + Gs) - R2; need.append(R2 / max(G2, 1.0) - Rs / max(Gs, 1.0))
        d = np.array(d); n = int((d >= 2.0).sum()); ok = n == 28 - NONE[w]
        if not ok: bad.append("%s %s" % (t, w))
        print("   %s %s: the line's row y %d | d: middle %.2f, least %.2f, greatest %.2f | columns with d no less than 2.0: %d (C1: 28 less the tool's %d = %d: %s) | R/G at the peak's px: middle %.2f, greatest %.2f | the skin's R/G: middle %.2f | THE SUM, R/G over the skin's that a q 2.0 over the skin's asks: middle %.3f, greatest %.3f" % (t, w, row, float(np.median(d)), float(d.min()), float(d.max()), n, NONE[w], 28 - NONE[w], "MET" if ok else "NOT MET", float(np.median(rgp)), float(max(rgp)), float(np.median(rgs)), float(np.median(need)), float(max(need))))
print("C1: %s" % ("MET on all eight" if not bad else "NOT MET on: " + "; ".join(bad)))
