#!/usr/bin/env python3
"""pick_hold.py <folder with the pair> <out json> <commit> <changes>

The row of the toothpick against the rows of teeth at the laugh's peak (lead's B2685 (c), B1859 (5)); pick_hold.json
says what is read and holds the proposed bar. Files only: reads the two head files, draws nothing, writes no head file.
Ends 1 where the bound reading stands over its bar.
"""
import json, os, subprocess, sys
import numpy as np
from scipy.spatial import cKDTree
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import mouth_read as mr

here = os.path.dirname(os.path.abspath(__file__)); C = json.load(open(os.path.join(here, "pick_hold.json"))); K = json.load(open(os.path.join(here, "tripo.json")))["toothpick"]
folder, out, commit, changes = sys.argv[1:5]
faces = {"theLaughsPeak": K["faces"]["laughAtJaw050"], "rest_readNotBound": {}}; rows = {}; not_met = []; blobs = {}; mm = lambda v: round(float(v) * 1000, 2)
for tier in ("film", "rough"):
    p = os.path.join(folder, "vince-head.%s.glb" % tier); g = mr.load(p); h = g["head"]; t = g["toothpick"]; part = h["part"]; nums = g["json"]["meshes"][h["node"]["mesh"]].get("extras", {}).get("partNumbers") or h["node"].get("extras", {}).get("partNumbers")
    blobs["pipeline/heads/vince/tripo/built/vince-head.%s.glb" % tier] = subprocess.check_output(["git", "hash-object", p]).decode().strip(); rows[tier] = {}
    for fn, w in faces.items():
        P = mr.posed(g, w); ride = sum((np.array(t["node"]["extras"]["rideM"].get(k, [0, 0, 0]), float) * v for k, v in w.items()), np.zeros(3)); S = t["P"] + np.array(t["node"]["translation"], float) + ride
        c = S.mean(0); ax = np.linalg.svd(S - c)[2][0]; pr = (S - c) @ ax
        if ax[2] > 0:
            ax = -ax; pr = -pr
        inner = c + ax * pr.max(); U = P[part == nums["teeth_upper"]]; L = P[part == nums["teeth_lower"]]; sk = P[part == nums["skin"]]
        du = cKDTree(U).query(S)[0].min(); dl = cKDTree(L).query(S)[0].min(); ds = cKDTree(sk).query(S)[0].min()
        mu = np.abs(U[:, 0] - inner[0]) < C["besideMm"] / 1000; ml = np.abs(L[:, 0] - inner[0]) < C["besideMm"] / 1000
        e = {"shapes": w, "theRideM": [round(float(v), 6) for v in ride], "theSticksInnerEndM": [round(float(v), 5) for v in inner], "theSticksThickestMm": mm(2 * np.linalg.norm((S - c) - np.outer(pr, ax), axis=1).max()),
             "leastFromAPointOfTheStickMm": {"toTheUpperRow": mm(du), "toTheLowerRow": mm(dl), "toTheSkin": mm(ds)},
             "atTheInnerEndsX": None if not (mu.any() and ml.any()) else {"theUpperRowsLowerEdgeOverTheInnerEndMm": mm(U[mu, 1].min() - inner[1]), "theInnerEndOverTheLowerRowsUpperEdgeMm": mm(inner[1] - L[ml, 1].max()),
                                                                           "theRowsStandApartMm": mm(U[mu, 1].min() - L[ml, 1].max()), "theInnerEndBehindTheUpperRowsFrontMm": mm(U[mu, 2].max() - inner[2]), "theInnerEndBehindTheLowerRowsFrontMm": mm(L[ml, 2].max() - inner[2])}}
        if fn == "theLaughsPeak":
            e["barToTheUpperRowAtMostMm"] = C["bar"]["toTheUpperRowAtMostMm"]; e["met"] = bool(du * 1000 <= C["bar"]["toTheUpperRowAtMostMm"])
            if not e["met"]:
                not_met.append("%s, the laugh's peak: the stick stands %.2f mm from the upper row against %.1f" % (tier, du * 1000, C["bar"]["toTheUpperRowAtMostMm"]))
        rows[tier][fn] = e
res = {"what": C["what"], "commit": commit, "changes": "zero +changes" if str(changes) == "0" else "%s +changes" % changes, "headMirrored": False, "ran": "python3 -B pipeline/heads/vince/tripo/pick_hold.py <folder with the pair> <out json> <commit> <changes>",
       "pair": blobs, "bar": C["bar"], "besideMm": C["besideMm"], "theLaugh": {"startTick": None, "blinkStandsInIt": False, "note": "files only: the laugh's peak is tripo.json's toothpick.faces.laughAtJaw050 laid on the file; no clock runs, so no tick and no blink"},
       "rows": rows, "met": not not_met, "notMet": not_met}
json.dump(res, open(out, "w"), indent=1); open(out, "a").write("\n")
for tier in rows:
    for fn, e in rows[tier].items():
        print(tier, fn, "| least from the stick mm:", e["leastFromAPointOfTheStickMm"], "|", e["atTheInnerEndsX"], "|", "" if "met" not in e else ("MET" if e["met"] else "NOT MET"))
print("pick_hold:", "MET" if not not_met else "NOT MET in %d" % len(not_met))
sys.exit(1 if not_met else 0)
