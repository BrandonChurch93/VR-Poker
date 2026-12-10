#!/usr/bin/env python3
"""lp_px.py <tier> <folder of the make's stills> <folder of the held stills of the placed pair>
Trial "line paint", bars (d) and (e5): for every still of the make's folder that the held folder also has under the same name, the px that differ
(any channel, any amount) OUTSIDE and inside the mouth box of line_paint.bars.txt (seat x 606..680, y 350..396; close x 380..815, y 375..655).
On the seat's laugh still also lip_shade_row.py's count: px that differ outside that row's boxes (lip_crest_lit.json). Moves no file. No line is cut."""
import sys, os, json, numpy as np
from PIL import Image
tier, a, b = sys.argv[1:4]; assert "references/approved" not in a + b; BOX = {"seat": (606, 350, 680, 396), "close": (380, 375, 815, 655)}; bad = 0
for f in sorted(os.listdir(a)):
    if not f.endswith(".png"): continue
    if not os.path.exists(os.path.join(b, f)): print("   %s: the held folder has no still of this name -- NOT READ" % f); bad += 1; continue
    v = "seat" if "_seat_" in f else "close"; A = np.asarray(Image.open(os.path.join(a, f)).convert("RGB")).astype(int); B = np.asarray(Image.open(os.path.join(b, f)).convert("RGB")).astype(int); assert A.shape == B.shape == (720, 1280, 3)
    d = np.abs(A - B).max(2); x0, y0, x1, y1 = BOX[v]; m = np.zeros(d.shape, bool); m[y0:y1 + 1, x0:x1 + 1] = True; ys, xs = np.nonzero(d > 0); out = int(((d > 0) & ~m).sum()); bad += out > 0
    print("   (d) %s %s: px that differ OUTSIDE the mouth box x %d..%d, y %d..%d: %d (bar 0: %s); inside it: %d of %d; the greatest difference %d levels; the px that differ span %s" % (
        tier, f, x0, x1, y0, y1, out, "MET" if out == 0 else "NOT MET", int(((d > 0) & m).sum()), int(m.sum()), int(d.max()), ("x %d..%d, y %d..%d" % (xs.min(), xs.max(), ys.min(), ys.max())) if len(xs) else "nothing"))
    if f.endswith("_seat_laugh.png"):
        J = json.load(open("pipeline/heads/vince/tripo/lip_crest_lit.json")); print("   lip_crest_lit.json's words on its boxes: %s" % json.dumps({k: J[k] for k in J if "box" in k.lower()}))
print("lp_px %s: stills with px outside the mouth box, or not read: %d" % (tier, bad))
