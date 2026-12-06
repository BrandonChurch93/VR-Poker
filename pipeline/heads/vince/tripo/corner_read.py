"""corner_read.py <dir with vince-head.film.glb and vince-head.rough.glb> [mouthSmile's weight, 0.98]

Lead's B1438 (2): the rough's corner lift against the film's at the same weight. Read two ways, nothing built:

1. The faces' owner's own rule (tests/faces.laugh-squeeze.test.ts of his branch): on each side the 8 points of largest
   mouthSmile dy (left: rest x over 15 mm; right: under -15 mm); the corner's rise is the mean rise in y of those 8 in the
   pose, every shape of the pose summed; the row is the mean of the two sides over the eyes' distance. Printed with each
   shape's share of it, and how many points of each tier stand over each level of mouthSmile's dy.
2. The surface itself: at each skin point of the FILM within R of the middle of the film's 8 points, the film's rise in
   the pose against the rise of the ROUGH's surface at the same place (the nearest place on the rough's skin triangles,
   its three points' moves by weight). This says how much of the difference is the surface's and how much is the rule's
   count of 8 points on a net of fewer points.

The pose: tripo.json fit.openingShape.poses.laugh (the faces' owner's weights), mouthSmile at the weight given.
"""
import json, os, sys
import numpy as np
sys.dont_write_bytecode = True
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import mouth_read as mr
src = open(os.path.join(HERE, "fit_head.py")).read(); i = src.index("def nearest_on_triangles"); ns = {"np": np}; exec(src[i:src.index("\ndef ", i + 10)], ns); near = ns["nearest_on_triangles"]
B = sys.argv[1]; ms = float(sys.argv[2]) if len(sys.argv) > 2 else 0.98
W = dict(json.load(open(os.path.join(HERE, "tripo.json")))["fit"]["openingShape"]["poses"]["laugh"])
for s in ("Left", "Right"):
    W["mouthSmile" + s] = ms
G = {t: mr.load(os.path.join(B, "vince-head.%s.glb" % t)) for t in ("film", "rough")}; Hd = {t: G[t]["head"] for t in G}
IOD = float(np.linalg.norm(np.array(G["film"]["eyeball_L"]["node"]["translation"]) - np.array(G["film"]["eyeball_R"]["node"]["translation"])) * 1e3) if "eyeball_L" in G["film"] else 100.65
D = {t: {n: G[t]["acc"](Hd[t]["targets"][Hd[t]["names"].index(n)]["POSITION"]).astype(np.float64) for n in W if n in Hd[t]["names"]} for t in G}
SIDES = (("Left", lambda P: P[:, 0] > 0.015), ("Right", lambda P: P[:, 0] < -0.015))
out = {}; top = {}
for t in ("film", "rough"):
    P = Hd[t]["P"]; res = []
    for side, sel in SIDES:
        d = D[t]["mouthSmile" + side][:, 1].copy(); d[~sel(P)] = -1; idx = np.argsort(-d)[:8]; top[t, side] = idx
        rise = sum(D[t][n][idx, 1] * w for n, w in W.items() if n in D[t]) * 1e3
        share = {n: round(float((D[t][n][idx, 1] * w).mean() * 1e3), 2) for n, w in W.items() if n in D[t] and abs((D[t][n][idx, 1] * w).mean()) > 2e-5}
        res.append(rise.mean())
        print("%s %s: the 8 points' mouthSmile dy mm %s; rise in the pose %.2f mm; within %.1f mm of their middle; shares mm %s" % (t, side, np.round(d[idx] * 1e3, 2).tolist(), rise.mean(), np.linalg.norm(P[idx] - P[idx].mean(0), axis=1).max() * 1e3, share))
        print("    points over each level of mouthSmile dy mm: " + ", ".join("%d: %d" % (lv, int((d * 1e3 > lv).sum())) for lv in (24, 22, 20, 18)))
    out[t] = float(np.mean(res)) / IOD
    print("%s: corners' rise by the faces' owner's rule %.4f of the eyes' distance (%.2f mm)" % (t, out[t], np.mean(res)))
print("film less rough by the rule: %.4f of the eyes' distance (%.2f mm)" % (out["film"] - out["rough"], (out["film"] - out["rough"]) * IOD))
Mf = mr.posed(G["film"], W) - Hd["film"]["P"]; Mr = mr.posed(G["rough"], W) - Hd["rough"]["P"]
Tr = Hd["rough"]["T"][(Hd["rough"]["part"][Hd["rough"]["T"]] == 0).all(1)]; a, b, c = (Hd["rough"]["P"][Tr[:, k]] for k in range(3))
for side, sel in SIDES:
    mid = Hd["film"]["P"][top["film", side]].mean(0)
    for R in (0.0025, 0.005, 0.008):
        pts = np.where((np.linalg.norm(Hd["film"]["P"] - mid, axis=1) < R) & (Hd["film"]["part"] == 0))[0]; err = []
        for p in pts:
            w, d2 = near(np.repeat(Hd["film"]["P"][p][None], len(Tr), 0), a, b, c); k = int(np.argmin(d2)); err.append((Mr[Tr[k]] * w[k][:, None]).sum(0)[1] - Mf[p, 1])
        err = np.array(err) * 1e3
        print("the surface, %s, within %.1f mm of the corner: %d film points; the rough's surface's rise less the film's: mean %+.2f mm (least %+.2f, most %+.2f); the film's mean rise %.2f mm" % (side, R * 1e3, len(pts), err.mean(), err.min(), err.max(), Mf[pts, 1].mean() * 1e3))
