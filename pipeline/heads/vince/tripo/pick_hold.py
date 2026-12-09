#!/usr/bin/env python3
"""pick_hold.py <folder with the pair> <out json> <commit> <changes>

The row of the toothpick against the rows of teeth at every pose (lead's B2710 (4), B2752 (4); before them B2685 (c),
B1859 (5)); pick_hold.json says what is read and holds the ruled bar. Files only: reads the two head files, draws
nothing, writes no head file. Ends 1 where a bound reading stands over its bar.
"""
import json, os, subprocess, sys
import numpy as np
from scipy.spatial import cKDTree
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import mouth_read as mr
from pick_seat import tri_dist

here = os.path.dirname(os.path.abspath(__file__)); C = json.load(open(os.path.join(here, "pick_hold.json"))); K = json.load(open(os.path.join(here, "tripo.json")))["toothpick"]
pre = json.load(open(os.path.join(here, "..", "presets.json")))
folder, out, commit, changes = sys.argv[1:5]
faces = {"rest": {}}
faces.update({"preset " + k: v for k, v in pre["faces"].items() if v}); faces.update({"preset " + k: v for k, v in pre.get("more", {}).items()})
for k, v in K["faces"].items():
    for q in K["facesAt"]:
        faces["%s x%s" % (k, q)] = {n: w * q for n, w in v.items()}
rows = {}; not_met = []; blobs = {}; worst = {}; mm = lambda v: round(float(v) * 1000, 2); B = C["bar"]["fromTheRowAtMostMm"]


def on_the_stick(S, T, step):
    """Places all over the stick's surface: its points and, on each of its triangles, a net no wider than step."""
    out = [np.zeros((0, 3))]; w = []
    for a, b, c in T:
        n = int(np.ceil(max(np.linalg.norm(S[b] - S[a]), np.linalg.norm(S[c] - S[a]), np.linalg.norm(S[c] - S[b])) / step)); n = max(n, 1)
        i, j = np.meshgrid(np.arange(n + 1), np.arange(n + 1), indexing="ij"); k = (i + j) <= n; w.append((a, b, c, i[k] / n, j[k] / n))
    return w


def laid(S, w):
    return np.concatenate([S[a][None] + (S[b] - S[a])[None] * u[:, None] + (S[c] - S[a])[None] * v[:, None] for a, b, c, u, v in w])


def gap(Xc, Xf, P, T):
    """The least distance from the stick's surface to the triangles T of the points P (surface to surface, 0 where they cross).
    Xc: places on a wide net over the stick, Xf: on the narrow one. The wide net finds where the least can lie (no place of the
    stick is farther than 0.58 of a net's width from one of its places); the narrow net reads it there."""
    if not len(T):
        return 9.0
    A, B_, C_ = P[T[:, 0]], P[T[:, 1]], P[T[:, 2]]; cen = (A + B_ + C_) / 3; r = np.maximum(np.maximum(np.linalg.norm(A - cen, axis=1), np.linalg.norm(B_ - cen, axis=1)), np.linalg.norm(C_ - cen, axis=1))
    c = 0.58 * C["wideNetOnTheStickMm"] / 1000; ub = float(cKDTree(np.concatenate([A, B_, C_])).query(Xc)[0].min())                    # no farther than the nearest corner

    def least(X, bound):
        keep = cKDTree(X).query(cen)[0] - r <= bound
        if not keep.any():
            return np.full(len(X), 9.0)
        a, b, cc = A[keep], B_[keep], C_[keep]; n = max(1, 300000 // len(a)); return np.concatenate([tri_dist(X[k:k + n], a, b, cc).min(1) for k in range(0, len(X), n)])
    xs = Xc[cKDTree(cen).query(Xc)[0] <= ub + c + r.max()]; dc = least(xs, ub + c); d1 = float(dc.min()); near = xs[dc <= d1 + c]
    xf = Xf[cKDTree(near).query(Xf)[0] <= c]
    return min(d1, float(least(xf, d1).min())) if len(xf) else d1


for tier in ("film", "rough"):
    p = os.path.join(folder, "vince-head.%s.glb" % tier); g = mr.load(p); h = g["head"]; t = g["toothpick"]; part = h["part"]; nums = g["json"]["meshes"][h["node"]["mesh"]].get("extras", {}).get("partNumbers") or h["node"].get("extras", {}).get("partNumbers")
    blobs["pipeline/heads/vince/tripo/built/vince-head.%s.glb" % tier] = subprocess.check_output(["git", "hash-object", p]).decode().strip(); rows[tier] = {}; f = dict(faces)
    f.update({"shape " + n: {n: 1.0} for n in h["names"] if n != "mouthClose"}); f["shapes jawOpen and mouthClose"] = {"jawOpen": 1.0, "mouthClose": 1.0}; rideM = t["node"].get("extras", {}).get("rideM") or {}; P0 = mr.posed(g, {})
    jo = g["acc"](h["targets"][h["names"].index("jawOpen")]["POSITION"]).astype(float); jm = np.linalg.norm(jo, axis=1); upper = jm < 0.5 * jm.max(); behind = np.zeros(len(P0), bool); behind[np.array(h["node"]["extras"]["skinBehindTheLips"], int)] = True
    HT = np.asarray(h["T"]).reshape(-1, 3); tris = {k: HT[(part[HT] == nums[k]).all(1)] for k in ("teeth_upper", "teeth_lower", "skin")}; SP = np.asarray(t["P"], float) + np.array(t["node"]["translation"], float); ST = np.asarray(t["T"]).reshape(-1, 3); Xc0 = laid(SP, on_the_stick(SP, ST, C["wideNetOnTheStickMm"] / 1000)); Xf0 = laid(SP, on_the_stick(SP, ST, C["netOnTheStickMm"] / 1000))
    shows = (part == nums["skin"]) & ~behind; mid = np.array([C["lipsReadAtXMm"]]).ravel() / 1000

    def lips_apart(P):
        """the greatest, over the slices, of the upper lip's lowest showing point's height less the lower lip's highest showing point's"""
        o = []
        for x in mid:
            m = shows & (np.abs(P0[:, 0] - x) < C["lipsSliceMm"] / 2000) & (P0[:, 2] > C["lipsInFrontOfM"]) & (P0[:, 1] < C["lipsUnderM"]) & (P0[:, 1] > C["lipsOverM"])
            o.append(P[m & upper, 1].min() - P[m & ~upper, 1].max())
        return float(max(o))
    apart0 = lips_apart(P0)
    for fn, w in f.items():
        P = mr.posed(g, w); ride = sum((np.array(rideM.get(k, [0, 0, 0]), float) * v for k, v in w.items()), np.zeros(3)); S = t["P"] + np.array(t["node"]["translation"], float) + ride
        c = S.mean(0); ax = np.linalg.svd(S - c)[2][0]; pr = (S - c) @ ax
        if ax[2] > 0:
            ax = -ax; pr = -pr
        inner = c + ax * pr.max(); U = P[part == nums["teeth_upper"]]; L = P[part == nums["teeth_lower"]]; sk = P[part == nums["skin"]]
        Xc = Xc0 + ride; Xf = Xf0 + ride; du = gap(Xc, Xf, P, tris["teeth_upper"]); dl = gap(Xc, Xf, P, tris["teeth_lower"]); ds = gap(Xc, Xf, P, tris["skin"]); apart = lips_apart(P); closed = (apart - apart0) * 1000 <= C["closedWithinMm"]
        mu = np.abs(U[:, 0] - inner[0]) < C["besideMm"] / 1000; ml = np.abs(L[:, 0] - inner[0]) < C["besideMm"] / 1000
        e = {"shapes": w, "theSticksMoveFromItsRestPlaceMm": mm(np.linalg.norm(ride)), "theSticksInnerEndM": [round(float(v), 5) for v in inner], "theLipsStandFartherApartThanAtRestMm": mm(apart - apart0), "theMouthIsClosed": bool(closed),
             "leastFromTheSticksSurfaceMm": {"toTheUpperRow": mm(du), "toTheLowerRow": mm(dl), "toTheSkin": mm(ds)},
             "atTheInnerEndsX": None if not (mu.any() and ml.any()) else {"theUpperRowsLowerEdgeOverTheInnerEndMm": mm(U[mu, 1].min() - inner[1]), "theInnerEndOverTheLowerRowsUpperEdgeMm": mm(inner[1] - L[ml, 1].max()),
                                                                           "theRowsStandApartMm": mm(U[mu, 1].min() - L[ml, 1].max()), "theInnerEndBehindTheUpperRowsFrontMm": mm(U[mu, 2].max() - inner[2]), "theInnerEndBehindTheLowerRowsFrontMm": mm(L[ml, 2].max() - inner[2])}}
        fails = ([] if du * 1000 <= B else ["the stick stands %.2f mm from the upper row against %.1f" % (du * 1000, B)]) + ([] if not closed or dl * 1000 <= B else ["the mouth closed, the stick stands %.2f mm from the lower row against %.1f" % (dl * 1000, B)])
        e["met"] = not fails; e["notMet"] = fails; not_met += ["%s, %s: %s" % (tier, fn, x) for x in fails]; rows[tier][fn] = e
    worst[tier] = {"posesRead": len(f), "ofThemWithTheMouthClosed": sum(e["theMouthIsClosed"] for e in rows[tier].values()), "posesNotMet": sum(not e["met"] for e in rows[tier].values()),
                   "farthestFromTheUpperRow": max(((e["leastFromTheSticksSurfaceMm"]["toTheUpperRow"], fn) for fn, e in rows[tier].items())),
                   "farthestFromTheLowerRowWithTheMouthClosed": max(((e["leastFromTheSticksSurfaceMm"]["toTheLowerRow"], fn) for fn, e in rows[tier].items() if e["theMouthIsClosed"])),
                   "theSticksGreatestMoveFromItsRestPlace": max(((e["theSticksMoveFromItsRestPlaceMm"], fn) for fn, e in rows[tier].items())), "shapesTheFileGivesARide": len(rideM)}
res = {"what": C["what"], "commit": commit, "changes": "zero +changes" if str(changes) == "0" else "%s +changes" % changes, "headMirrored": False, "ran": "python3 -B pipeline/heads/vince/tripo/pick_hold.py <folder with the pair> <out json> <commit> <changes>",
       "pair": blobs, "bar": C["bar"], "barNote": C["barNote"], "besideMm": C["besideMm"], "netOnTheStickMm": C["netOnTheStickMm"], "wideNetOnTheStickMm": C["wideNetOnTheStickMm"], "howTheDistanceIsRead": C["howTheDistanceIsRead"], "closedWithinMm": C["closedWithinMm"], "theLipsAreRead": {k: C[k] for k in ("lipsReadAtXMm", "lipsSliceMm", "lipsInFrontOfM", "lipsUnderM", "lipsOverM")}, "f2": C["f2"],
       "theLaugh": {"startTick": None, "blinkStandsInIt": False, "note": "files only: the laugh is tripo.json's toothpick.faces.laughAtJaw050 laid on the file at each share of facesAt; no clock runs, so no tick and no blink"},
       "theWorst": worst, "rows": rows, "met": not not_met, "notMet": not_met}
json.dump(res, open(out, "w"), indent=1); open(out, "a").write("\n")
for tier in rows:
    for fn, e in rows[tier].items():
        if not fn.startswith("shape") or not e["met"]:
            print("%-5s %-34s %s | least from the stick mm: %s | the stick's move %s mm | %s" % (tier, fn, "closed" if e["theMouthIsClosed"] else "open  ", e["leastFromTheSticksSurfaceMm"], e["theSticksMoveFromItsRestPlaceMm"], "MET" if e["met"] else "NOT MET"))
    print(tier, worst[tier])
print("pick_hold:", "MET" if not not_met else "NOT MET in %d" % len(not_met))
sys.exit(1 if not_met else 0)
