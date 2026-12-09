#!/usr/bin/env python3
"""scratch print (lead's B4139 (2)): which points hold the opening's outline at the left quarter and at the middle,
on film and on rough, at the laugh's still.
   python3 outline_points.py <pair folder> <work of lip_crest_lit.sh on that pair> <spec json: shapes, world, cam>
opening_form_row.py's outline (the opening's top to its lowest px in a column) reads on the placed pair 62 px over
73 px on film and 60 over 78 on rough (left quarter over middle 0.85 and 0.77; the copy 0.91). For each tier and
each of the two places this prints the top row and the lowest row of the outline in the still, and the points of the
file that stand nearest those two edges inside the place's columns (3 px more each side): the skin's points on the
upper line and on the lower line (extras.skinBehindTheLips' edge, at_still.parts), with their px row, how far each
went from rest in mm (up, forward) and how much of the way up each shape with a weight gave (under 0.2 mm left out).
Then the same edge rows of the two tiers side by side. Writes nothing."""
import json, sys, numpy as np
sys.dont_write_bytecode = True; sys.path.insert(0, '/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo')
import at_still as A, lip_teeth_row as LT, opening_form_row as F, upper_lip_row as U
pair, work, specf = sys.argv[1:4]; spec = json.load(open(specf)); c = U.K["cut"]; rows = {}
for tier in ("film", "rough"):
    g = LT.load("%s/vince-head.%s.glb" % (pair, tier)); pt = A.parts(g); Q = A.lay(g, spec["shapes"]); R = A.lay(g, {}); p = A.proj(Q, spec["world"], spec["cam"])
    o = F.pair(work, tier)["theOutline"]; print("%s: outline %s px over %s px = %s" % (tier, o["heightAtTheLeftQuarterPx"], o["heightAtTheMiddlePx"], o["leftQuarterOverMiddle"]))
    for place, d in o["inThePictureItWasReadOn"].items():
        x0, x1 = d["columns"][0] + c[0], d["columns"][1] + c[0]; top, low = d["topRow"] + c[1], d["lowestRow"] + c[1]; rows[(tier, place)] = (x0, x1, top, low)
        print("  %s, still x %d to %d: top row %.0f, lowest row %.0f (%.0f px)" % (place, x0, x1, top, low, low - top + 1))
        for nm, sel, edge in (("upper line", pt["upLine"], top), ("lower line", pt["loLine"], low)):
            ids = np.nonzero(sel & (p[:, 0] >= x0 - 3) & (p[:, 0] <= x1 + 3))[0]
            if len(ids) == 0: print("    %s: no point of it in these columns" % nm); continue
            for i in sorted(ids, key=lambda i: abs(p[i, 1] - edge))[:3]:
                dd = (Q[i] - R[i]) * 1000; by = []
                for k, w in spec["shapes"].items():
                    if not w: continue
                    dk = (A.lay(g, {k: w})[i] - R[i]) * 1000
                    if abs(dk[1]) >= 0.2: by.append("%s %.2f: %+.2f" % (k, w, dk[1]))
                print("    %s point %d at px (%.0f, %.0f), %+.0f px from the edge; rest (%.1f, %.1f, %.1f) mm; from rest %+.2f mm up, %+.2f forward; %s" % (nm, i, p[i, 0], p[i, 1], p[i, 1] - edge, R[i, 0] * 1000, R[i, 1] * 1000, R[i, 2] * 1000, dd[1], dd[2], "; ".join(by)))
for place in ("leftQuarter", "middle"):
    f, r = rows[("film", place)], rows[("rough", place)]; print("%s: top row film %.0f rough %.0f (%+.0f); lowest row film %.0f rough %.0f (%+.0f)" % (place, f[2], r[2], r[2] - f[2], f[3], r[3], r[3] - f[3]))
