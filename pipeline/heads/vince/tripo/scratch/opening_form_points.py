#!/usr/bin/env python3
"""scratch print (lead's B4122 (2)): which shapes move what stands in the laugh's opening at its middle and at its
left quarter.   python3 opening_form_points.py <pair folder> <spec json: shapes, world, cam>
For each tier: the file is laid with the still's weights (at_still.py). In a strip of the still 5 px each side of the
opening's middle column, and the same at 0.23 of its width from the left end, the px row of: the upper teeth's lowest
point, the tongue's highest point, the lower teeth's highest point, the lower gums' highest point (gums under the
upper teeth's lowest point), and the lower lip's line (skin points on the lower line) highest point; in mm (head's
own up axis) how far each went from rest, and of that how much each shape with a weight gave (shapes giving under
0.2 mm left out). Writes nothing."""
import json, sys, numpy as np
sys.dont_write_bytecode = True; sys.path.insert(0, '/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo')
import at_still as A, lip_teeth_row as LT
pair, specf = sys.argv[1:3]; spec = json.load(open(specf))
for tier in ("film", "rough"):
    g = LT.load("%s/vince-head.%s.glb" % (pair, tier)); part = g["part"]; num = g["extras"]["partNumbers"]; pt = A.parts(g)
    Q = A.lay(g, spec["shapes"]); R = A.lay(g, {}); p = A.proj(Q, spec["world"], spec["cam"]); up = 1
    ut = part == num["teeth_upper"]; ux = p[ut, 0]; x0, x1 = ux.min(), ux.max()
    lo = pt["loLine"]; lx = p[lo, 0]; e0, e1 = lx.min(), lx.max(); print("%s: the lower line's points span x %.0f to %.0f px in the still" % (tier, e0, e1))
    for nm, s in (("the middle", 0.5), ("the left quarter (0.23)", 0.23)):
        xc = e0 + s * (e1 - e0); strip = abs(p[:, 0] - xc) <= 5; print("  %s, x %.0f:" % (nm, xc))
        utlow = None
        for what, sel, hi in (("upper teeth's lowest", ut, False), ("tongue's highest", part == num["tongue"], True), ("lower teeth's highest", part == num["teeth_lower"], True), ("lower gums' highest", part == num["gums"], True), ("lower lip's line, highest", lo, True)):
            m = sel & strip
            if what.startswith("lower gums") and utlow is not None: m = m & (p[:, 1] > utlow + 8)
            if not m.any(): print("    %s: no point in the strip" % what); continue
            ids = np.nonzero(m)[0]; i = ids[np.argmin(p[ids, 1])] if hi else ids[np.argmax(p[ids, 1])]
            if what.startswith("upper teeth"): utlow = p[i, 1]
            d = (Q[i] - R[i]) * 1000; by = []
            for k, w in spec["shapes"].items():
                if not w: continue
                dk = (A.lay(g, {k: w})[i] - R[i]) * 1000
                if abs(dk[up]) >= 0.2: by.append("%s %.2f: %+.2f" % (k, w, dk[up]))
            print("    %s: point %d, px row %.0f; from rest %+.2f mm up (%+.2f forward); %s" % (what, i, p[i, 1], d[up], d[2], "; ".join(by)))
