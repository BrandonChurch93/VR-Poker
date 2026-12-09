#!/usr/bin/env python3
"""chin_col.py <pair folder> <work> <spec json> <tier> <x,x,...> [<second work, e.g. the still with the shadows off>]: print. Down each named column of the laugh's still from 14 rows over the row of
the steepest climb of Lum under the lower lip to 30 under it: the still's Lum, its step to the next row, the front triangle of the skin that holds the px, and the turn of the stored
normal to the next row; a mark where the px passes into another triangle. Writes nothing."""
import json, sys, numpy as np, importlib.util
from PIL import Image
sys.dont_write_bytecode = True; HERE = '/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo'; sys.path.insert(0, HERE)
import at_still as A, lip_teeth_row as LT
sys.argv, keep = [sys.argv[0], sys.argv[1], sys.argv[2], sys.argv[3], "1,1"], sys.argv
src = open(HERE + "/scratch/chin_strip.py").read().split("REC = {}")[0]; exec(src)
pair, work, specf, tier, xs = keep[1], keep[2], keep[3], keep[4], [int(v) for v in keep[5].split(",")]; work2 = keep[6] if len(keep) > 6 else None
f = "%s/vince-head.%s.glb" % (pair, tier); g = LT.load(f); P, part, tri = g["P"], g["part"], g["tri"]; grp = A.parts(g)["grp"]; Ns = normals(f); Q = A.lay(g, W); p = A.proj(Q, spec["world"], spec["cam"]); T = front(p, tri, part)
lum = lambda w: (lambda a: 0.2126 * a[..., 0] + 0.7152 * a[..., 1] + 0.0722 * a[..., 2])(np.asarray(Image.open("%s/lit/vince_%s_cam_laugh.png" % (w, tier)).convert("RGB")).astype(float))
L = lum(work); L2 = lum(work2) if work2 else None
for X in xs:
    d = L[Y0 + 1:Y1 + 1, X] - L[Y0:Y1, X]; r = Y0 + int(d.argmax()); N, K = column(p, T, Ns, X, r - 14, r + 30); t = turn(N); print("%s x %d: the steepest climb %.1f Lum between rows %d and %d" % (tier, X, d.max(), r, r + 1))
    for j, y in enumerate(range(r - 14, r + 30)):
        print("   row %d: Lum %5.1f step %+5.1f%s | triangle %s%s | normal turns %.2f | depth-facing of the stored normal to the eye %.2f" % (y, L[y, X], L[y + 1, X] - L[y, X], ("  (shadows off: %5.1f step %+5.1f)" % (L2[y, X], L2[y + 1, X] - L2[y, X])) if L2 is not None else "", grp[T[K[j]]].tolist() if K[j] >= 0 else None, "  <- another triangle" if j and K[j] != K[j - 1] else "", t[j], float(N[j] @ np.array(spec["world"]).reshape(4, 4).T[:3, :3].T[:, 2]) if K[j] >= 0 else 0))
