#!/usr/bin/env python3
"""mouth_box.py (no arguments) -- for B5959 (4)(d): where the lips' line's own points stand in px, by the raster's camera sum (shade_sum.py's own
lines), from the seat and from the close view, at the bare rest's pose and at the join's rest's (step C's) pose, both tiers. Prints for each the
least and greatest x and y in px of the line's own points (classes 1 and 3) and of all skin behind the lips. Reads; writes no file; draws nothing.
Run from the clone under ulimit -v 3000000. No line is cut."""
import sys, io, contextlib, numpy as np
SRC = open("/tmp/vh/seam/shade_sum.py").read(); PRE = SRC[SRC.index("import sys, io, json"):SRC.index("for nm, SET in ((")]
CAMS = {"seat": "0,1.25,0.898,-0.859,1.23,0,70", "close": "0,1.25,0.898,-0.827,1.26,0,13.3"}
POSE = {"bare": "/tmp/vh/pw/restb.%s.json", "join": "/tmp/vh/joinrest/L_C_%s/restb.%s.json"}
for tier in ("film", "rough"):
    for pn, pp in POSE.items():
        pw = pp % ((tier,) if pn == "bare" else (tier, tier))
        for cn, cam in CAMS.items():
            ns = {}; old = sys.argv; sys.argv = ["x", "public/assets/men/vince-head.%s.glb" % tier, pw, "t", "0,0,1279,719", "cam=" + cam]
            with contextlib.redirect_stdout(io.StringIO()): exec(PRE, ns)
            sys.argv = old; S = ns["S"]; n = ns["nHead"]; X = (ns["X"][:n] + ns["x0b"]) / S; Y = (ns["Y"][:n] + ns["y0b"]) / S; cls = ns["cls"]
            a = (cls == 1) | (cls == 3); b = cls != 5
            print("%-5s | %s | %-5s | 1 px is %.3f mm at the lips | the line's own points (%d): x %.1f .. %.1f, y %.1f .. %.1f | all skin behind the lips (%d): x %.1f .. %.1f, y %.1f .. %.1f" % (
                tier, pn, cn, ns["mmpx"], int(a.sum()), X[a].min(), X[a].max(), Y[a].min(), Y[a].max(), int(b.sum()), X[b].min(), X[b].max(), Y[b].min(), Y[b].max()))
            del ns
