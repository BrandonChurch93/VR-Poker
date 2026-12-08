#!/usr/bin/env python3
"""look_side_turned.py <folder with a pair> <out json> <commit> <changes>

The row of the skin's triangles that eyeLookIn and eyeLookOut turn over (lead's B2063 (4)); look_side_turned.json says what
is read. Reads the two head files alone. Ends 1 where a counted shape turns a triangle over at a weight.
"""
import json, os, subprocess, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import mouth_read as mr

here = os.path.dirname(os.path.abspath(__file__)); C = json.load(open(os.path.join(here, "look_side_turned.json")))
folder, out, commit, changes = sys.argv[1:5]
rows = {}; not_met = []; blobs = {}
for tier in ("film", "rough"):
    p = os.path.join(folder, "vince-head.%s.glb" % tier); g = mr.load(p); h = g["head"]; P = h["P"]; T = h["T"]; T = T[(h["part"][T] == 0).all(1)]
    blobs["pipeline/heads/vince/tripo/built/vince-head.%s.glb" % tier] = subprocess.check_output(["git", "hash-object", p]).decode().strip()
    n0 = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]); a0 = np.linalg.norm(n0, axis=1); rows[tier] = {}
    for nm in C["counted"] + C["printed"]:
        side = "Left" if nm.endswith("Left") else "Right"; c = np.array(g["eyeball_" + side[0]]["node"]["translation"], float)
        tm = P[T].mean(1) - c; near = (np.linalg.norm(tm, axis=1) < C["withinM"]) & (tm[:, 2] > 0) & (a0 > 0); rows[tier][nm] = {"trianglesRead": int(near.sum()), "counted": nm in C["counted"], "atWeight": {}}
        for w in C["weights"]:
            Q = mr.posed(g, {nm: w}); n1 = np.cross(Q[T[:, 1]] - Q[T[:, 0]], Q[T[:, 2]] - Q[T[:, 0]]); cs = (n0 * n1).sum(1) / np.maximum(a0 * np.linalg.norm(n1, axis=1), 1e-30)
            ang = np.degrees(np.arccos(np.clip(cs[near], -1, 1))); over = int((ang > C["turnedOverDeg"]).sum())
            rows[tier][nm]["atWeight"][str(w)] = {"turnedOver": over, "turnedOverDeg%d" % C["alsoToldOverDeg"]: int((ang > C["alsoToldOverDeg"]).sum()), "mostDeg": round(float(ang.max()), 1)}
            if nm in C["counted"] and over > C["bar"]:
                not_met.append("%s %s at %g: %d triangles turned over, bar %d" % (tier, nm, w, over, C["bar"]))
json.dump({"what": C["what"], "readAtCommit": commit, "changesInTheTree": int(changes), "headMirrored": False, "pair": blobs, "bar": C["bar"], "rows": rows, "notMet": not_met}, open(out, "w"), indent=1)
for tier in rows:
    for nm, r in rows[tier].items():
        print("%-5s %-16s %s" % (tier, nm, "  ".join("at %s: %d over 90, %d over 60, most %.1f" % (w, v["turnedOver"], v["turnedOverDeg60"], v["mostDeg"]) for w, v in r["atWeight"].items())))
print("\n".join(not_met) or "all met"); sys.exit(1 if not_met else 0)
