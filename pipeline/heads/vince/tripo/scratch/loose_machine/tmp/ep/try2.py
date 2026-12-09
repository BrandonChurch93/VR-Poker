import sys, numpy as np
sys.path.insert(0, "/tmp/vh/ep"); from ept import *
gf = LT.load(pair + "/vince-head.film.glb"); gr = LT.load(pair + "/vince-head.rough.glb"); a, b = 1756, 1781
fx, fl, ftop, FQ, FQm = edge(gf); rx, rl, rtop, RQ, RQm = edge(gr); d, xs = over(fx, fl, rx, rl, RQ[1756, 0], RQ[1782, 0])
print("still px of 1756 %s, 1781 %s, 1782 %s, 1764 %s" % tuple(np.round(RQ[i, :2], 1).tolist() for i in (1756, 1781, 1782, 1764)))
print("as it stands: columns %d, over 3 px: %d, greatest %+.2f at x %.1f, least %+.2f" % (len(d), (d > 3).sum(), d.max(), xs[d.argmax()], d.min()))
# the profile along the columns in tenths
print("profile by tenth of the columns:", " ".join("%.1f" % v for v in d[::len(d) // 20]))
ptf = A.parts(gf); showf = (gf["part"] == 0) & ~ptf["sb"]; tf = gf["tri"][showf[gf["tri"]].all(1)]
def trial(t, mode="rest", lift=0.0):
    Pf = gf["P"] if mode == "rest" else FQm; Pr = gr["P"] if mode == "rest" else RQm
    c = (1 - t) * Pr[a] + t * Pr[b]; near = np.nonzero(np.linalg.norm(Pf[tf].mean(1) - c, axis=1) < 0.008)[0]; i, wt, dist = closest(c, Pf[tf[near, 0]], Pf[tf[near, 1]], Pf[tf[near, 2]]); ft = tf[near[i]]; wt = np.array(wt)
    g2 = {"P": np.vstack([gr["P"], wt @ gf["P"][ft]]), "part": np.append(gr["part"], 0), "T": {k: np.vstack([v, wt @ gf["T"][k][ft]]) for k, v in gr["T"].items()}, "extras": gr["extras"]}; n = len(gr["P"]); tri = []
    for q in gr["tri"]:
        q = q.tolist()
        if a in q and b in q:
            k = [j for j in range(3) if {q[j], q[(j + 1) % 3]} == {a, b}][0]; p0, p1, p2 = q[k], q[(k + 1) % 3], q[(k + 2) % 3]; tri += [[p0, n, p2], [n, p1, p2]]
        else: tri.append(q)
    g2["tri"] = np.array(tri); x2, l2, t2, Q2, _ = edge(g2); d2, xs2 = over(fx, fl, x2, l2, RQ[1756, 0], RQ[1782, 0])
    print("%s t %.2f: film triangle %s weights %s, %.2f mm off the chord; new point in the still at x %.1f y %.1f; columns %d, over 3 px: %d, greatest %+.2f at x %.1f, least %+.2f, median %+.2f; under -3: %d" % (mode, t, ft.tolist(), np.round(wt, 2).tolist(), dist * 1000, Q2[n, 0], Q2[n, 1], len(d2), (d2 > 3).sum(), d2.max(), xs2[d2.argmax()], d2.min(), np.median(d2), (d2 < -3).sum())); return d2
for mode in ("rest", "laugh"):
    for t in (0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9): trial(t, mode)
