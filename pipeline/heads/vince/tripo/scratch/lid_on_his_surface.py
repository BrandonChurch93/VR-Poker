#!/usr/bin/env python3
"""lid_on_his_surface.py <folder with a pair> <his.npz of fit_head.py's cache> <his file> <out json> <commit> <changes>

The row of the skin over the upper lids against his surface, at rest (lead's B2172 (3), B2255 (2), (5));
lid_on_his_surface.json says what is read and holds the bar. Reads the two head files and his surface's places as
fit_head.py lays them (its cache's his.npz, made from his file, whose sha256 the reading names); nothing is drawn.
Ends 1 where a bound reading stands over its bar.
"""
import hashlib, json, os, subprocess, sys
import numpy as np
from scipy.spatial import cKDTree
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import mouth_read as mr

here = os.path.dirname(os.path.abspath(__file__)); C = json.load(open(os.path.join(here, "lid_on_his_surface.json")))
folder, his, src, out, commit, changes = sys.argv[1:7]
sha = lambda p: hashlib.sha256(open(p, "rb").read()).hexdigest()
z = np.load(his); H, N, kind = z["H"], z["N"], z["kind"]; tree = cKDTree(H)
rows = {}; not_met = []; blobs = {}
for tier in ("film", "rough"):
    p = os.path.join(folder, "vince-head.%s.glb" % tier); g = mr.load(p); h = g["head"]; P = h["P"]; part = h["part"]
    blobs["pipeline/heads/vince/tripo/built/vince-head.%s.glb" % tier] = subprocess.check_output(["git", "hash-object", p]).decode().strip()
    skin = np.where(part == 0)[0]; d_all, _ = tree.query(P[skin]); rows[tier] = {"allSkinPointsMedianFromHisSurfaceMm": round(float(np.median(d_all)) * 1e3, 3), "eyes": {}}
    over_all = 0
    for side, nm in (("left", "eyeball_L"), ("right", "eyeball_R")):
        c = np.array(g[nm]["node"]["translation"], float)
        reg = skin[(np.linalg.norm(P[skin] - c, axis=1) < C["withinM"]) & (P[skin, 1] - c[1] > C["aboveM"])]
        d, nb = tree.query(P[reg]); sd = ((P[reg] - H[nb]) * N[nb]).sum(1); on = (kind[nb] == 1) & (d < C["reachM"]); sel = on & (sd > C["overM"])
        w = np.unique(np.round(P[reg[sel]], 7), axis=0)                    # a place written twice (a seam of the pictures) is one place
        rows[tier]["eyes"][side] = {"skinPointsRead": int(len(reg)), "ofThemWithHisSkinWithinReach": int(on.sum()), "pointsStandingOver": int(sel.sum()), "placesStandingOver": int(len(w)),
                                    "mostBeforeHisSurfaceMm": round(float(sd[sel].max()) * 1e3, 2) if sel.any() else round(float(sd[on].max()) * 1e3, 2),
                                    "standingOverBySizeMm": {"0.5to1": int((sel & (sd <= 0.001)).sum()), "1to1.5": int((sel & (sd > 0.001) & (sd <= 0.0015)).sum()), "over1.5": int((sel & (sd > 0.0015)).sum())}}
        over_all += int(sel.sum())
    bar = C["bar"][tier]; rows[tier]["pointsStandingOver"] = over_all; rows[tier]["bar"] = bar; rows[tier]["bound"] = bar is not None
    rows[tier]["met"] = None if bar is None else over_all <= bar["pointsStandingOver"]
    if bar is not None and over_all > bar["pointsStandingOver"]:
        not_met.append("%s: %d points of the skin over the upper lids stand over %.1f mm before his surface (left %d, right %d; most %.2f mm), bar %d" % (
            tier, over_all, C["overM"] * 1e3, rows[tier]["eyes"]["left"]["pointsStandingOver"], rows[tier]["eyes"]["right"]["pointsStandingOver"],
            max(rows[tier]["eyes"][s]["mostBeforeHisSurfaceMm"] for s in ("left", "right")), bar["pointsStandingOver"]))
json.dump({"what": C["what"], "readAtCommit": commit, "changesInTheTree": int(changes), "headMirrored": False, "pair": blobs,
           "hisSurface": {"file": "his.npz of fit_head.py's cache; not in the tree", "sha256": sha(his), "places": int(len(H)), "ofThemSkin": int((kind == 1).sum()), "madeFromHisFileSha256": sha(src)},
           "numbers": {k: C[k] for k in ("withinM", "aboveM", "reachM", "overM")}, "barNote": C["barNote"], "rows": rows, "notMet": not_met, "met": not not_met}, open(out, "w"), indent=1)
open(out, "a").write("\n")
for tier in rows:
    print("%-5s %s" % (tier, "; ".join("%s: %d of %d read stand over (%d places), most %.2f mm" % (s, v["pointsStandingOver"], v["skinPointsRead"], v["placesStandingOver"], v["mostBeforeHisSurfaceMm"]) for s, v in rows[tier]["eyes"].items())) + ("" if rows[tier]["bound"] else "  (not bound)"))
print("NOT MET: " + " | ".join(not_met) if not_met else "all bound readings met"); sys.exit(1 if not_met else 0)
