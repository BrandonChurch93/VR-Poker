#!/usr/bin/env python3
"""lid_nose_end.py <folder with a pair> <out json> <commit> <changes>

The row of the near upper lid's reach at the nose end at his cards (lead's B2172 (4)); lid_nose_end.json says what is read
and holds the bar. Reads the two head files alone; nothing is drawn. Ends 1 where a reading stands under its bar.
"""
import json, os, subprocess, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import mouth_read as mr

here = os.path.dirname(os.path.abspath(__file__)); C = json.load(open(os.path.join(here, "lid_nose_end.json")))
folder, out, commit, changes = sys.argv[1:5]
ax = np.array(C["lensRightInTheHeadsFrame"], float); ax = ax / np.linalg.norm(ax)
rows = {}; not_met = []; blobs = {}
for tier in ("film", "rough"):
    p = os.path.join(folder, "vince-head.%s.glb" % tier); g = mr.load(p); h = g["head"]; P = h["P"]; part = h["part"]
    blobs["pipeline/heads/vince/tripo/built/vince-head.%s.glb" % tier] = subprocess.check_output(["git", "hash-object", p]).decode().strip()
    c = np.array(g["eyeball_R"]["node"]["translation"], float); other = np.array(g["eyeball_L"]["node"]["translation"], float)
    blink = mr.posed(g, {"eyeBlinkRight": 1.0}) - P
    # the upper lid's body on the nose's side of the ball's middle: skin the blink carries down by lidBodyBlinkDownM or more
    body = (part == 0) & (blink[:, 1] <= -C["lidBodyBlinkDownM"]) & (((P - c) @ (other - c)) > 0) & (np.linalg.norm(P - c, axis=1) < C["withinM"])
    corner = float(((P[body] - c) @ ax).max()); rows[tier] = {"lidBodyPoints": int(body.sum()), "noseCornerAlongTheLensRightFromTheBallsMiddleMm": round(corner * 1e3, 2), "faces": {}}
    for face, shapes in C["faces"].items():
        Q = mr.posed(g, shapes); along = (Q[body] - c) @ ax; reach = round((float(along.max()) - corner) * 1e3, 2); bar = C["bar"][tier][face]
        rows[tier]["faces"][face] = {"reachPastTheNoseCornerMm": reach, "barMm": bar, "met": reach >= bar}
        if reach < bar:
            not_met.append("%s %s: the lid's end %.2f mm past the nose corner, bar %.2f (the pair of %s)" % (tier, face, reach, bar, C["barIsThePairOf"][:8]))
json.dump({"what": C["what"], "readAtCommit": commit, "changesInTheTree": int(changes), "headMirrored": False, "pair": blobs, "barIsThePairOf": C["barIsThePairOf"],
           "standsForBothAngles": C["standsForBothAngles"], "rows": rows, "notMet": not_met, "met": not not_met}, open(out, "w"), indent=1)
open(out, "a").write("\n")
for tier in rows:
    print("%-5s lid body %d points; nose corner %.2f mm along the lens's right from the ball's middle; %s" % (tier, rows[tier]["lidBodyPoints"], rows[tier]["noseCornerAlongTheLensRightFromTheBallsMiddleMm"],
          "; ".join("%s reach %.2f mm (bar %.2f)" % (f, v["reachPastTheNoseCornerMm"], v["barMm"]) for f, v in rows[tier]["faces"].items())))
print("NOT MET: " + " | ".join(not_met) if not_met else "all met"); sys.exit(1 if not_met else 0)
